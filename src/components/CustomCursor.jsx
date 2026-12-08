import { useEffect, useRef, useState } from 'react'

export default function CustomCursor() {
  const cursorRef = useRef(null)
  const [hovered, setHovered] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    setVisible(true)

    const move = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + 'px'
        cursorRef.current.style.top = e.clientY + 'px'
      }
    }
    const onEnter = (e) => {
      if (e.target.closest('a, button, [role="button"], input, textarea, select, label'))
        setHovered(true)
    }
    const onLeave = () => setHovered(false)

    window.addEventListener('mousemove', move)
    window.addEventListener('mouseover', onEnter)
    window.addEventListener('mouseout', onLeave)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', onEnter)
      window.removeEventListener('mouseout', onLeave)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      ref={cursorRef}
      style={{
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: 99999,
        transform: `translate(-50%, -50%) scale(${hovered ? 1.8 : 1})`,
        transition: 'transform 0.2s ease',
        width: 32,
        height: 32,
        mixBlendMode: 'difference',
      }}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
        <rect x="2" y="10" width="28" height="19" rx="3" stroke="white" strokeWidth="1.8"/>
        <path d="M11 10 L13 6 L19 6 L21 10" stroke="white" strokeWidth="1.8" strokeLinejoin="round" fill="none"/>
        <circle cx="16" cy="19" r="6" stroke="white" strokeWidth="1.8"/>
        <circle cx="16" cy="19" r="3.5" stroke="white" strokeWidth="1.2"/>
        <circle cx="16" cy="19" r="1.2" fill="white"/>
        <circle cx="13.8" cy="17" r="0.8" fill="white" opacity="0.5"/>
        <rect x="3" y="6" width="7" height="4" rx="1.5" stroke="white" strokeWidth="1.2" fill="none"/>
        <line x1="3" y1="10" x2="10" y2="10" stroke="white" strokeWidth="1"/>
        <rect x="23" y="13" width="4" height="2.5" rx="1" stroke="white" strokeWidth="1.2"/>
      </svg>
    </div>
  )
}
