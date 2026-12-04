import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import pool from './backend/db.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: resolve(__dirname, '.env') })

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({
  origin: (origin, cb) => {
    const allowed = [process.env.FRONTEND_URL, 'http://localhost:5173'].filter(Boolean)
    if (!origin || allowed.includes(origin)) cb(null, true)
    else cb(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))
app.use(express.json())

function fixCoverUrl(url) {
  if (!url) return url
  const clean = url.replace(/&amp;/g, '&')
  const id = clean.match(/[?&]id=([^&]+)/)?.[1] || clean.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1]
  if (id) return `https://lh3.googleusercontent.com/d/${id}=w800`
  return url
}

// ── Image Proxy ──────────────────────────────────────────
app.get('/api/img', async (req, res) => {
  const { url } = req.query
  if (!url) return res.status(400).end()
  try {
    const r = await fetch(decodeURIComponent(url))
    if (!r.ok) return res.status(r.status).end()
    res.set('Content-Type', r.headers.get('content-type') || 'image/jpeg')
    res.set('Cache-Control', 'public, max-age=86400')
    const buf = await r.arrayBuffer()
    res.send(Buffer.from(buf))
  } catch (err) { res.status(500).end() }
})

// ── Health check ─────────────────────────────────────────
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
  if (!/^[a-zA-Z0-9_-]+$/.test(folderId))
    return res.status(400).json({ status: 'error', message: 'Invalid folderId' })
  try {
    const [rows] = await pool.query('SELECT `value` FROM settings WHERE `key` = ?', ['google_drive_api_key'])
    const apiKey = rows[0]?.value || process.env.GOOGLE_DRIVE_API_KEY
    if (!apiKey) return res.status(400).json({ status: 'error', message: 'API key not configured' })
    const url = `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+mimeType+contains+'image/'+and+trashed=false&fields=files(id,name)&orderBy=name&pageSize=1000&key=${apiKey}`
    const r = await fetch(url)
    const data = await r.json()
    if (data.error) throw new Error(data.error.message)
    const photos = (data.files || []).map(f => ({
      thumb: `https://lh3.googleusercontent.com/d/${f.id}=w300`,
      full: `https://lh3.googleusercontent.com/d/${f.id}=w1200`,
      id: f.id
    }))
    res.json({ status: 'success', photos })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

// ── Enquiries (public POST) ───────────────────────────────
app.post('/api/enquiries', async (req, res) => {
  const { name, email, phone, date, service, message } = req.body
  if (!name || !email || !message)
    return res.status(400).json({ status: 'error', message: 'name, email and message are required' })
  try {
    const [result] = await pool.query(
      'INSERT INTO enquiries (name, email, phone, event_date, service, message) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone || null, date || null, service || null, message]
    )
    res.status(201).json({ status: 'success', message: 'Enquiry saved!', id: result.insertId })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

// ── Weddings (public) ─────────────────────────────────────
app.get('/api/weddings/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM weddings ORDER BY created_at DESC')
    rows.forEach(r => { r.photos = r.photos ? JSON.parse(r.photos) : []; r.cover = fixCoverUrl(r.cover || r.photos[0] || null) })
    res.json({ status: 'success', data: rows })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

app.get('/api/weddings/:slug', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM weddings WHERE slug = ?', [req.params.slug])
    if (!rows.length) return res.status(404).json({ status: 'error', message: 'Not found' })
    const row = rows[0]
    row.photos = row.photos ? JSON.parse(row.photos) : []
    row.cover = fixCoverUrl(row.cover || row.photos[0] || null)
    res.json({ status: 'success', data: row })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

// ── Couple Shoots (public) ────────────────────────────────
app.get('/api/couple-shoots/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM couple_shoots ORDER BY created_at DESC')
    rows.forEach(r => { r.photos = r.photos ? JSON.parse(r.photos) : []; r.cover = fixCoverUrl(r.cover || r.photos[0] || null) })
    res.json({ status: 'success', data: rows })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

app.get('/api/couple-shoots/:slug', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM couple_shoots WHERE slug = ?', [req.params.slug])
    if (!rows.length) return res.status(404).json({ status: 'error', message: 'Not found' })
    const row = rows[0]
    row.photos = row.photos ? JSON.parse(row.photos) : []
    row.cover = fixCoverUrl(row.cover || row.photos[0] || null)
    res.json({ status: 'success', data: row })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

// ── Wedding Films (public) ────────────────────────────────
app.get('/api/wedding-films/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM wedding_films ORDER BY created_at DESC')
    rows.forEach(r => { r.photos = r.photos ? JSON.parse(r.photos) : []; r.films = r.films ? JSON.parse(r.films) : [] })
    res.json({ status: 'success', data: rows })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

app.get('/api/wedding-films/:slug', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM wedding_films WHERE slug = ?', [req.params.slug])
    if (!rows.length) return res.status(404).json({ status: 'error', message: 'Not found' })
    const row = rows[0]
    row.photos = row.photos ? JSON.parse(row.photos) : []
    row.films = row.films ? JSON.parse(row.films) : []
    res.json({ status: 'success', data: row })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

// ── Testimonials (public GET) ─────────────────────────────
app.get('/api/testimonials/public', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM testimonials ORDER BY created_at DESC')
    res.json({ status: 'success', data: rows })
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }) }
})

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => console.log(`✅ Website API running at http://localhost:${PORT}`))
}

export default app
