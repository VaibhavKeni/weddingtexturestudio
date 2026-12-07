import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import xss from 'xss'
import validator from 'validator'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import pool from './db.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: join(__dirname, '.env') })

const app = express()
const PORT = process.env.PORT || 3001

// ── Security headers ─────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow proxied images
  contentSecurityPolicy: false, // managed by frontend
}))

// ── CORS ─────────────────────────────────────────────────
const allowedOrigins = [process.env.FRONTEND_URL, 'http://localhost:5173'].filter(Boolean)
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) cb(null, true)
    else cb(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))

// ── Rate limiting ─────────────────────────────────────────
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false })
const enquiryLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: { status: 'error', message: 'Too many enquiries, try again later.' } })
app.use('/api/', apiLimiter)

app.use(express.json({ limit: '10kb' }))

// ── Drive ID helpers ──────────────────────────────────────
// Extract Drive file ID — never expose raw IDs to clients
function extractDriveId(url) {
  if (!url) return null
  const clean = url.replace(/&amp;/g, '&')
  return clean.match(/[?&]id=([a-zA-Z0-9_-]+)/)?.[1] ||
         clean.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] ||
         null
}

// All Drive images are served through the proxy so IDs stay server-side
function driveIdToProxied(id, size = 'w800') {
  if (!id) return null
  const encoded = encodeURIComponent(`https://lh3.googleusercontent.com/d/${id}=${size}`)
  return `/api/img?url=${encoded}`
}

function fixCoverUrl(url) {
  const id = extractDriveId(url)
  return id ? driveIdToProxied(id, 'w800') : url
}

function proxyPhotos(raw, size = 'w1200') {
  if (!raw) return []
  return JSON.parse(raw).map(p => driveIdToProxied(extractDriveId(p), size) || p)
}

// ── SSRF allowlist ────────────────────────────────────────
const ALLOWED_HOSTS = ['lh3.googleusercontent.com', 'www.googleapis.com']

function assertAllowedUrl(rawUrl) {
  const parsed = new URL(decodeURIComponent(rawUrl))
  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.includes(parsed.hostname))
    throw new Error('URL not allowed')
  return parsed.href
}

// ── CSRF: reject non-AJAX on state-changing endpoints ─────
function requireXHR(req, res, next) {
  const origin = req.headers.origin || ''
  const xhr = req.headers['x-requested-with'] === 'XMLHttpRequest'
  if (!xhr && !allowedOrigins.includes(origin))
    return res.status(403).json({ status: 'error', message: 'Forbidden' })
  next()
}

// ── Image Proxy ───────────────────────────────────────────
app.get('/api/img', async (req, res) => {
  const { url } = req.query
  if (!url) return res.status(400).end()
  try {
    const safeUrl = assertAllowedUrl(url)
    const r = await fetch(safeUrl, {
      headers: { Referer: '', 'Referrer-Policy': 'no-referrer' },
    })
    if (!r.ok) return res.status(r.status).end()
    const ct = r.headers.get('content-type') || ''
    const safeContentType = /^image\/(jpeg|png|webp|gif|svg\+xml)/.test(ct) ? ct : 'image/jpeg'
    res.set('Content-Type', safeContentType)
    res.set('Cache-Control', 'public, max-age=86400')
    res.set('Content-Disposition', 'inline')
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('X-Frame-Options', 'DENY')
    res.send(Buffer.from(await r.arrayBuffer()))
  } catch { res.status(400).end() }
})

// ── Health check ──────────────────────────────────────────
app.get('/api/test', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result')
    res.json({ status: 'success', message: '✅ API & DB working!', db_result: rows[0].result })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

// ── Drive Photos (public) ─────────────────────────────────
app.get('/api/drive-photos/public', async (req, res) => {
  const { folderId } = req.query
  if (!folderId) return res.status(400).json({ status: 'error', message: 'folderId required' })
  if (!/^[a-zA-Z0-9_\-]+$/.test(folderId))
    return res.status(400).json({ status: 'error', message: 'Invalid folderId' })
  try {
    const [rows] = await pool.query('SELECT `value` FROM settings WHERE `key` = ?', ['google_drive_api_key'])
    const apiKey = rows[0]?.value || process.env.GOOGLE_DRIVE_API_KEY
    if (!apiKey) return res.status(400).json({ status: 'error', message: 'API key not configured' })
    const driveUrl = assertAllowedUrl(
      `https://www.googleapis.com/drive/v3/files?q=%27${folderId}%27+in+parents+and+mimeType+contains+%27image/%27+and+trashed%3Dfalse&fields=files(id%2Cname)&orderBy=name&pageSize=1000&key=${encodeURIComponent(apiKey)}`
    )
    const r = await fetch(driveUrl)
    const data = await r.json()
    if (data.error) throw new Error(data.error.message)
    // id intentionally omitted — never expose raw Drive IDs to clients
    const photos = (data.files || []).map(f => ({
      thumb: driveIdToProxied(f.id, 'w300'),
      full: driveIdToProxied(f.id, 'w1200'),
    }))
    res.json({ status: 'success', photos })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load photos' }) }
})

// ── Enquiries (public POST) ───────────────────────────────
app.post('/api/enquiries', enquiryLimiter, requireXHR, async (req, res) => {
  const { name, email, phone, date, service, message } = req.body
  if (!name || !email || !message)
    return res.status(400).json({ status: 'error', message: 'name, email and message are required' })
  if (!validator.isEmail(email))
    return res.status(400).json({ status: 'error', message: 'Invalid email address' })
  if (phone && !validator.isMobilePhone(phone, 'any'))
    return res.status(400).json({ status: 'error', message: 'Invalid phone number' })
  const safe = {
    name:    xss(String(name).trim().slice(0, 100)),
    email:   validator.normalizeEmail(email),
    phone:   phone ? xss(String(phone).trim().slice(0, 20)) : null,
    date:    date || null,
    service: service ? xss(String(service).trim().slice(0, 100)) : null,
    message: xss(String(message).trim().slice(0, 2000)),
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO enquiries (name, email, phone, event_date, service, message) VALUES (?, ?, ?, ?, ?, ?)',
      [safe.name, safe.email, safe.phone, safe.date, safe.service, safe.message]
    )
    res.status(201).json({ status: 'success', message: 'Enquiry saved!', id: result.insertId })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to save enquiry' }) }
})

// ── Weddings (public) ─────────────────────────────────────
app.get('/api/weddings/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM weddings ORDER BY created_at DESC')
    rows.forEach(r => {
      r.photos = proxyPhotos(r.photos)
      r.cover = fixCoverUrl(r.cover || r.photos[0] || null)
    })
    res.json({ status: 'success', data: rows })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load weddings' }) }
})

app.get('/api/weddings/:slug', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM weddings WHERE slug = ?', [req.params.slug])
    if (!rows.length) return res.status(404).json({ status: 'error', message: 'Not found' })
    const row = rows[0]
    row.photos = proxyPhotos(row.photos)
    row.cover = fixCoverUrl(row.cover || row.photos[0] || null)
    res.json({ status: 'success', data: row })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load wedding' }) }
})

// ── Couple Shoots (public) ────────────────────────────────
app.get('/api/couple-shoots/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM couple_shoots ORDER BY created_at DESC')
    rows.forEach(r => {
      r.photos = proxyPhotos(r.photos)
      r.cover = fixCoverUrl(r.cover || r.photos[0] || null)
    })
    res.json({ status: 'success', data: rows })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load couple shoots' }) }
})

app.get('/api/couple-shoots/:slug', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM couple_shoots WHERE slug = ?', [req.params.slug])
    if (!rows.length) return res.status(404).json({ status: 'error', message: 'Not found' })
    const row = rows[0]
    row.photos = proxyPhotos(row.photos)
    row.cover = fixCoverUrl(row.cover || row.photos[0] || null)
    res.json({ status: 'success', data: row })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load couple shoot' }) }
})

// ── Wedding Films (public) ────────────────────────────────
app.get('/api/wedding-films/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM wedding_films ORDER BY created_at DESC')
    rows.forEach(r => {
      r.photos = proxyPhotos(r.photos)
      r.films = r.films ? JSON.parse(r.films) : []
    })
    res.json({ status: 'success', data: rows })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load wedding films' }) }
})

app.get('/api/wedding-films/:slug', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM wedding_films WHERE slug = ?', [req.params.slug])
    if (!rows.length) return res.status(404).json({ status: 'error', message: 'Not found' })
    const row = rows[0]
    row.photos = proxyPhotos(row.photos)
    row.films = row.films ? JSON.parse(row.films) : []
    res.json({ status: 'success', data: row })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load wedding film' }) }
})

// ── Homepage photos (public) ─────────────────────────────
app.get('/api/homepage/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT drive_folder_link FROM homepage ORDER BY id ASC LIMIT 1')
    if (!rows.length) return res.json({ status: 'success', photos: [] })
    const folderId = rows[0].drive_folder_link.match(/folders\/([a-zA-Z0-9_-]+)/)?.[1]
    if (!folderId) return res.json({ status: 'success', photos: [] })
    const [keyRows] = await pool.query('SELECT `value` FROM settings WHERE `key` = ?', ['google_drive_api_key'])
    const apiKey = keyRows[0]?.value || process.env.GOOGLE_DRIVE_API_KEY
    if (!apiKey) return res.status(400).json({ status: 'error', message: 'API key not configured' })
    const driveUrl = assertAllowedUrl(
      `https://www.googleapis.com/drive/v3/files?q=%27${folderId}%27+in+parents+and+mimeType+contains+%27image/%27+and+trashed%3Dfalse&fields=files(id%2Cname)&orderBy=name&pageSize=1000&key=${encodeURIComponent(apiKey)}`
    )
    const r = await fetch(driveUrl)
    const data = await r.json()
    if (data.error) throw new Error(data.error.message)
    const photos = (data.files || []).map(f => ({ src: driveIdToProxied(f.id, 'w800'), name: f.name }))
    res.json({ status: 'success', photos })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load homepage photos' }) }
})

// ── Gallery (public) ─────────────────────────────────────
app.get('/api/gallery/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT drive_folder_link FROM gallery ORDER BY id ASC LIMIT 1')
    if (!rows.length) return res.json({ status: 'success', photos: [] })

    const folderUrl = rows[0].drive_folder_link
    const folderId = folderUrl.match(/folders\/([a-zA-Z0-9_-]+)/)?.[1]
    if (!folderId) return res.json({ status: 'success', photos: [] })

    const [keyRows] = await pool.query('SELECT `value` FROM settings WHERE `key` = ?', ['google_drive_api_key'])
    const apiKey = keyRows[0]?.value || process.env.GOOGLE_DRIVE_API_KEY
    if (!apiKey) return res.status(400).json({ status: 'error', message: 'API key not configured' })

    const driveUrl = assertAllowedUrl(
      `https://www.googleapis.com/drive/v3/files?q=%27${folderId}%27+in+parents+and+mimeType+contains+%27image/%27+and+trashed%3Dfalse&fields=files(id%2Cname%2CimageMediaMetadata)&orderBy=name&pageSize=1000&key=${encodeURIComponent(apiKey)}`
    )
    const r = await fetch(driveUrl)
    const data = await r.json()
    if (data.error) throw new Error(data.error.message)

    const photos = (data.files || []).map(f => {
      const w = f.imageMediaMetadata?.width || 1
      const h = f.imageMediaMetadata?.height || 1
      const ratio = w / h
      // portrait (<0.8): tall | landscape (>1.4): wide | square: normal
      const span = ratio < 0.8 ? 'tall' : ratio > 1.4 ? 'wide' : ''
      return {
        thumb: driveIdToProxied(f.id, 'w600'),
        full:  driveIdToProxied(f.id, 'w1600'),
        name:  f.name,
        width: w,
        height: h,
        span,
      }
    })
    res.json({ status: 'success', photos })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load gallery' }) }
})

// ── Testimonials (public GET) ─────────────────────────────
app.get('/api/testimonials/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM testimonials ORDER BY created_at DESC')
    res.json({ status: 'success', data: rows })
  } catch { res.status(500).json({ status: 'error', message: 'Failed to load testimonials' }) }
})

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => console.log(`✅ Website API running at http://localhost:${PORT}`))
}

export default app
