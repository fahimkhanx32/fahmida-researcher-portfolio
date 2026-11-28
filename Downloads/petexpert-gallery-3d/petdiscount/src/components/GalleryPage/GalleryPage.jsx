import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LuArrowLeft, LuCalendarPlus, LuChevronLeft, LuChevronRight, LuPlus, LuX } from 'react-icons/lu'
import { FaWhatsapp } from 'react-icons/fa6'
import { useAppointment } from '../BookAppointment/BookAppointment'
import { ThemeToggle, useTheme } from '../ThemeChanger/Theme'
import { BRANCHES, SITE, hideBroken } from '../../config/site'
import { GALLERY, GALLERY_CATEGORIES } from '../../config/gallery'

// The full-screen walk-through gallery at /gallery: a curved passage with photos on both walls (three.js).
// Scroll or drag to walk, click a photo to glide up to it, click it again to open it. LIST shows every photo as cards.
// The photos are listed in src/config/gallery.js. The 3D drawing is in ../GallerySection/gallery3d.js (loaded only on this page).
// Layout and motion styles: "Gallery page" in src/index.css.
const CONFIG = {
  kicker: 'You are walking past',
  headline: 'Our Gallery',
  enter: 'View all photos',
  listTitle: 'Our Gallery — all photos',
  pill: 'Open the photo',
  moreTitle: 'More from the gallery',
}

const pad = (n) => String(n).padStart(2, '0')
const labelOf = (group) => GALLERY_CATEGORIES.find((c) => c.id === group)?.label ?? ''
const ITEMS = GALLERY.map((g, i) => ({ ...g, index: i, groupLabel: labelOf(g.category), counter: `PHOTO ${pad(i + 1)} / ${pad(GALLERY.length)}` }))

// Colours for the 3D room in each theme. The wall colour is the page colour, so the scene blends into the page.
function buildPalette(isDark) {
  const css = getComputedStyle(document.documentElement)
  const wall = css.getPropertyValue(isDark ? '--color-night' : '--color-canvas').trim() || (isDark ? '#0e1217' : '#f4f5f2')
  return isDark
    ? {
        wall, ink: '#e4e4e7', frame: '#8f949d', ceiling: '#0f1318', paw: 'rgba(228,228,231,0.32)',
        outer: [[0, '#12161c'], [0.2, '#1a2029'], [0.6, '#1a2029'], [0.86, '#161b23'], [1, '#10141a']],
        inner: [[0, '#141920'], [0.3, '#1f2630'], [0.8, '#1b222b'], [1, '#12171d']],
        floor: [[0, '#1b212a'], [0.55, '#212833'], [1, '#181d25']],
        halo: '148,163,184', haloA: 0.14, shadow: '0,0,0', shadowA: 0.5,
        tones: [['#262d38', '#171c24'], ['#323843', '#1a2029'], ['#1a2029', '#2c333f']],
      }
    : {
        wall, ink: '#10243b', frame: '#C9A15B', ceiling: '#F7F0E1', paw: 'rgba(126,99,56,0.5)',
        outer: [[0, '#EFE7D6'], [0.2, '#F7F1E3'], [0.6, '#F7F1E3'], [0.86, '#F2E9D7'], [1, '#E8DBC1']],
        inner: [[0, '#F1E9D8'], [0.3, '#FBF6EA'], [0.8, '#F8F1E2'], [1, '#EBDDC3']],
        floor: [[0, '#E9D7B5'], [0.55, '#F0E1C7'], [1, '#EBD9B9']],
        halo: '255,255,255', haloA: 0.9, shadow: '110,80,40', shadowA: 0.26,
        tones: [['#dce8e7', '#e9efee'], ['#e3d6bd', '#dce8e7'], ['#e9efee', '#e0cfae']],
      }
}

const TONES = [
  'from-sage to-surface-2 dark:from-white/10 dark:to-white/5',
  'from-gold/30 to-sage dark:from-white/15 dark:to-white/5',
  'from-surface-2 to-gold/25 dark:from-white/5 dark:to-white/15',
]

// A photo, or a colour card with an icon until the photo file exists
function PhotoTile({ item, className = '' }) {
  const Icon = item.icon
  return (
    <span className={`relative block size-full overflow-hidden bg-surface bg-linear-to-br dark:bg-night-card ${TONES[item.index % TONES.length]} ${className}`}>
      <span className="absolute inset-0 flex items-center justify-center text-gold-ink/45 dark:text-white/25" aria-hidden="true">
        <Icon className="size-1/4" />
      </span>
      <img src={item.image} alt="" onError={hideBroken} loading="lazy" className="absolute inset-0 size-full object-cover" />
    </span>
  )
}

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The photo page: the photo flies in from where it was clicked, then the details fade in
function Detail({ item, rect, onClose, onGo }) {
  const { openAppointment } = useAppointment()
  const scroller = useRef(null)
  const box = useRef(null)
  const flyer = useRef(null)
  const instant = !rect || prefersReduced() // no flight (opened from the keyboard, or reduced motion)
  const [shown, setShown] = useState(false)
  const [landed, setLanded] = useState(instant)
  const [details, setDetails] = useState(instant)
  const [openRow, setOpenRow] = useState(null)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  // The component is remounted for every photo (see key below), so this runs once per photo
  useEffect(() => {
    if (instant) return undefined
    const target = box.current?.getBoundingClientRect()
    const el = flyer.current
    if (!target || !el) return undefined
    el.style.cssText = `position:fixed;left:0;top:0;width:${target.width}px;height:${target.height}px;transform-origin:0 0;z-index:70;pointer-events:none`
    const anim = el.animate(
      [
        { transform: `translate(${rect.left}px,${rect.top}px) scale(${rect.width / target.width},${rect.height / target.height})` },
        { transform: `translate(${target.left}px,${target.top}px) scale(1)` },
      ],
      { duration: 300, easing: 'cubic-bezier(.25,.75,.25,1)', fill: 'forwards' },
    )
    anim.onfinish = () => setLanded(true)
    const timer = setTimeout(() => setDetails(true), 1000)
    return () => {
      anim.cancel()
      clearTimeout(timer)
    }
  }, [instant, rect])

  const more = [1, 2, 3].map((d) => ITEMS[(item.index + d) % ITEMS.length])
  const whatsapp = `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(`Hello Pet Expert, I saw "${item.title}" in your gallery.`)}`
  const rows = [
    { id: 'visit', title: 'Visit us', body: BRANCHES.map((b) => `${b.name}: ${b.address}`).join('\n') },
    { id: 'hours', title: 'Opening hours', body: SITE.hours.join('\n') },
  ]

  return (
    <section role="dialog" aria-modal="true" aria-label={item.title} className={`g3-page ${shown ? 'is-shown' : ''}`} ref={scroller}>
      <div className="g3-page-grid">
        <div className="g3-page-left">
          <div ref={box} className="g3-page-photo" style={{ visibility: landed ? 'visible' : 'hidden' }}>
            <PhotoTile item={item} />
          </div>
          <div className="g3-page-meta">
            <span>{item.counter}</span>
            <span>{item.groupLabel}</span>
          </div>
        </div>

        <div className={`g3-page-right ${details ? 'is-on' : ''}`}>
          <p className="g3-mono">{item.groupLabel}</p>
          <h2 className="g3-page-title">{item.title}</h2>
          <p className="g3-page-text">{item.caption}</p>

          <div className="g3-page-buy">
            <button type="button" onClick={openAppointment} className="g3-btn g3-btn-solid">
              <LuCalendarPlus size={18} aria-hidden="true" />
              Book Appointment
            </button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="g3-btn g3-btn-line">
              <FaWhatsapp size={18} aria-hidden="true" />
              WhatsApp
            </a>
          </div>

          <ul className="g3-acc">
            {rows.map((r) => (
              <li key={r.id}>
                <button type="button" aria-expanded={openRow === r.id} onClick={() => setOpenRow(openRow === r.id ? null : r.id)} className="g3-acc-row">
                  {r.title}
                  <LuPlus size={16} className={openRow === r.id ? 'is-open' : ''} aria-hidden="true" />
                </button>
                <div className={`g3-acc-body ${openRow === r.id ? 'is-open' : ''}`}>
                  <p>{r.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`g3-more ${details ? 'is-on' : ''}`}>
        <h3 className="g3-more-title">{CONFIG.moreTitle}</h3>
        <ul className="g3-more-row">
          {more.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={(e) => onGo(m.index, e.currentTarget.querySelector('.g3-card-img').getBoundingClientRect())}
                className="g3-card"
              >
                <span className="g3-card-img">
                  <PhotoTile item={m} />
                </span>
                <span className="g3-card-title">{m.title}</span>
                <span className="g3-card-sub">{m.groupLabel}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button type="button" onClick={onClose} aria-label="Close photo" className="g3-close">
        <LuX size={22} aria-hidden="true" />
      </button>
      <div ref={flyer} className="g3-flyer" aria-hidden="true" style={{ display: landed ? 'none' : 'block' }}>
        <PhotoTile item={item} />
      </div>
    </section>
  )
}

export default function GalleryPage() {
  const { theme } = useTheme()
  const { openAppointment } = useAppointment()
  const hostRef = useRef(null)
  const pillRef = useRef(null)
  const engineRef = useRef(null)
  const savedTarget = useRef(null)
  const [view, setView] = useState('room') // 'room' | 'list'
  const [detail, setDetail] = useState(null) // { index, rect, from }
  const [focusIdx, setFocusIdx] = useState(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [group, setGroup] = useState('all')
  const [lastOpened, setLastOpened] = useState(null)

  const detailRef = useRef(null)
  const viewRef = useRef('room')
  detailRef.current = detail
  viewRef.current = view

  const openDetail = useCallback((index, rect, from) => {
    setLastOpened(index)
    setDetail({ index, rect, from })
  }, [])

  // Build the 3D room (again when the theme changes, so the colours follow it)
  useEffect(() => {
    let cancelled = false
    let engine = null
    const host = hostRef.current
    ;(async () => {
      await (document.fonts?.ready ?? Promise.resolve())
      if (cancelled || !host) return
      const { createGallery } = await import('../GallerySection/gallery3d.js')
      if (cancelled) return
      const css = getComputedStyle(document.documentElement)
      const fonts = { display: css.getPropertyValue('--font-display').trim() || 'serif', body: css.getPropertyValue('--font-body').trim() || 'sans-serif', mono: 'ui-monospace, Menlo, monospace' }
      try {
        engine = createGallery({
          host,
          items: ITEMS,
          palette: buildPalette(theme === 'dark'),
          fonts,
          reduceMotion: prefersReduced(),
          wheelAllowed: () => !detailRef.current && viewRef.current === 'room',
          startTarget: savedTarget.current,
          callbacks: {
            onFocus: (i) => setFocusIdx(i),
            onHover: ({ over, x, y }) => {
              const pill = pillRef.current
              if (!pill) return
              pill.style.opacity = over ? '1' : '0'
              if (over) pill.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
            },
            onOpen: (index, rect) => {
              if (pillRef.current) pillRef.current.style.opacity = '0'
              openDetail(index, rect, 'room')
            },
            onReady: () => setReady(true),
          },
        })
        engineRef.current = engine
      } catch {
        setFailed(true)
        setView('list')
      }
    })()
    return () => {
      cancelled = true
      if (engine) {
        savedTarget.current = engine.getTarget()
        engine.dispose()
      }
      engineRef.current = null
    }
  }, [theme, openDetail])

  // Only draw the room while it is on screen
  useEffect(() => {
    engineRef.current?.setVisible(view === 'room' && !detail)
  }, [view, detail, ready, theme])

  const closeDetail = useCallback(() => {
    setDetail(null)
  }, [])

  const showRoom = useCallback(() => {
    setDetail(null)
    setView('room')
    if (lastOpened !== null) setTimeout(() => engineRef.current?.focusIndex(lastOpened), 50)
  }, [lastOpened])

  // Esc: close the photo, then the list, then step back from a focused photo
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (detailRef.current) setDetail(null)
      else if (viewRef.current === 'list' && !failed) setView('room')
      else engineRef.current?.stepBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [failed])

  // The page itself never scrolls
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const focused = focusIdx !== null
  const pageOpen = !!detail || view === 'list'
  const listItems = group === 'all' ? ITEMS : ITEMS.filter((g) => g.category === group)
  const current = detail ? ITEMS[detail.index] : null

  return (
    <div className="g3" data-ready={ready || failed} data-page={pageOpen ? 'open' : 'closed'} data-focus={focused}>
      <title>Our Gallery · Pet Expert</title>

      <header className="g3-nav">
        <Link to="/" className="g3-logo" aria-label="Pet Expert home">
          <img src={SITE.logo} alt="" />
          Pet Expert
        </Link>
        <nav className="g3-links" aria-label="Main">
          <button type="button" onClick={showRoom} disabled={failed} aria-current={view === 'room' && !detail ? 'page' : undefined}>Gallery</button>
          <button type="button" onClick={() => { setDetail(null); setView('list') }} aria-current={view === 'list' || detail ? 'page' : undefined}>List</button>
          <Link to="/services">Services</Link>
          <Link to="/pet-health">Pet Health</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <div className="g3-nav-right">
          <Link to="/" className="g3-back">
            <LuArrowLeft size={16} aria-hidden="true" />
            <span>Back to site</span>
          </Link>
          <ThemeToggle className="g3-theme" />
          <button type="button" onClick={openAppointment} className="g3-book">
            <LuCalendarPlus size={16} aria-hidden="true" />
            <span>Book</span>
          </button>
        </div>
      </header>

      {/* The 3D room */}
      <main id="gallery3d" ref={hostRef} className="g3-stage" tabIndex={0} aria-label="3D photo gallery. Use the arrow keys to walk, Enter or click to open a photo." />
      <div className="g3-veil" aria-hidden="true" />

      {/* Controls and text over the room */}
      <div className="g3-gui">
        <div className="g3-arrows">
          <button type="button" aria-label="Previous photo" onClick={() => engineRef.current?.prev()} className="g3-arrow">
            <LuChevronLeft size={22} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next photo" onClick={() => engineRef.current?.next()} className="g3-arrow">
            <LuChevronRight size={22} aria-hidden="true" />
          </button>
        </div>

        <p className="g3-hint" aria-live="polite">
          <span className="g3-mask"><span className="g3-rise" style={{ '--i': 0 }}>{focused ? 'Click the photo to open it' : 'Scroll or drag to walk round'}</span></span>
          <span className="g3-mask"><span className="g3-rise" style={{ '--i': 1 }}>{focused ? 'Esc or click away to step back' : 'Click a photo to look closer'}</span></span>
        </p>

        <div className="g3-toggle" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'room'} onClick={showRoom} disabled={failed}>Gallery</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => { setDetail(null); setView('list') }}>List</button>
        </div>

        <div className="g3-caption">
          <p className="g3-kicker g3-mask"><span className="g3-rise" style={{ '--i': 2 }}>{CONFIG.kicker}</span></p>
          <div className="g3-headline-row">
            <h1 className="g3-headline g3-mask"><span className="g3-rise" style={{ '--i': 3 }}>{CONFIG.headline}</span></h1>
            <button type="button" onClick={() => setView('list')} className="g3-enter g3-mask">
              <span className="g3-rise" style={{ '--i': 4 }}>{CONFIG.enter} →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Follows the cursor over the focused photo (on phones it shows by itself) */}
      <div ref={pillRef} className={`g3-pill ${focused ? 'is-auto' : ''}`} aria-hidden="true">{CONFIG.pill}</div>

      {/* List view */}
      <section className={`g3-list ${view === 'list' ? 'is-open' : ''}`} aria-label="All photos" inert={view !== 'list'}>
        <div className="g3-list-inner">
          <h2 className="g3-list-title">{CONFIG.listTitle}</h2>
          <ul className="g3-chips">
            {[{ id: 'all', label: 'All photos' }, ...GALLERY_CATEGORIES].map((c) => (
              <li key={c.id}>
                <button type="button" aria-pressed={group === c.id} onClick={() => setGroup(c.id)} className="g3-chip">
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
          <ul className="g3-grid">
            {listItems.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={(e) => openDetail(m.index, e.currentTarget.querySelector('.g3-card-img').getBoundingClientRect(), 'list')} className="g3-card">
                  <span className="g3-card-img">
                    <PhotoTile item={m} />
                  </span>
                  <span className="g3-card-title">{m.title}</span>
                  <span className="g3-card-sub">{m.groupLabel}</span>
                </button>
              </li>
            ))}
          </ul>
          {failed && <p className="g3-note">The 3D gallery needs WebGL, which is not available in this browser, so the list is shown instead.</p>}
        </div>
      </section>

      {current && <Detail key={`${detail.index}-${detail.rect ? 'f' : 'i'}`} item={current} rect={detail.rect} onClose={closeDetail} onGo={(i, rect) => openDetail(i, rect, detail.from)} />}
    </div>
  )
}

