import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LuArrowRight, LuCamera, LuChevronLeft, LuChevronRight, LuLayoutGrid, LuMaximize2, LuPawPrint, LuX } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { GALLERY, GALLERY_CATEGORIES, SIZE_CLASS } from '../../config/gallery'
import { hideBroken } from '../../config/site'
import PhotoGlobe from './PhotoGlobe'
import { useTheme } from '../ThemeChanger/Theme'
import { stagger } from '../../hooks/useInView'
import useMediaQuery from '../../hooks/useMediaQuery'

// "Our Gallery": filter tabs, a mosaic of photos and a lightbox. The photos are listed in src/config/gallery.js
// Motion (see "Gallery motion" in src/index.css): each photo "develops" from a blurred black-and-white print,
// and behind the section paw prints walk across, photo frames drift and camera flashes glow.
const CONFIG = {
  eyebrow: 'Moments',
  title: 'Our Gallery',
  subtitle: 'A look inside our clinic and the pets we care for.',
  allLabel: 'All photos',
  viewAll: 'View all',
  viewAllPath: '/gallery', // the full-screen 3D gallery
}
const ALL = 'all'
// The globe turns every photo in the gallery (a missing file shows a themed colour card)
const GLOBE_PHOTOS = GALLERY.map((g) => g.image)

// Soft colour cards shown until a real photo is added
const TONES = [
  'from-sage to-surface-2 dark:from-white/10 dark:to-white/5',
  'from-gold/30 to-sage dark:from-white/15 dark:to-white/5',
  'from-surface-2 to-gold/25 dark:from-white/5 dark:to-white/15',
]

// Paw prints along two curved trails, one walking each way
function trail(from, ctrl, to, count) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count
    const x = (1 - t) ** 2 * from[0] + 2 * (1 - t) * t * ctrl[0] + t ** 2 * to[0]
    const y = (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * ctrl[1] + t ** 2 * to[1]
    const dx = 2 * (1 - t) * (ctrl[0] - from[0]) + 2 * t * (to[0] - ctrl[0])
    const dy = 2 * (1 - t) * (ctrl[1] - from[1]) + 2 * t * (to[1] - ctrl[1])
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    const side = i % 2 ? 1 : -1 // left foot, right foot
    const len = Math.hypot(dx, dy)
    return { x: x + (-dy / len) * 15 * side, y: y + (dx / len) * 15 * side, angle }
  })
}
const TRAILS = [trail([-30, 430], [520, -60], [1230, 330], 15), trail([1230, 90], [650, 560], [-30, 40], 15)]

const FRAMES = [
  { left: '4%', top: '18%', rot: '-9deg', dur: '13s', delay: '0s', hideSmall: false },
  { left: '88%', top: '62%', rot: '8deg', dur: '15s', delay: '-5s', hideSmall: false },
  { left: '72%', top: '8%', rot: '-5deg', dur: '12s', delay: '-8s', hideSmall: true },
  { left: '12%', top: '74%', rot: '11deg', dur: '14s', delay: '-3s', hideSmall: true },
]
const FLASHES = [
  { left: '20%', top: '30%', delay: '0s' },
  { left: '78%', top: '24%', delay: '-2.2s' },
  { left: '55%', top: '78%', delay: '-4.4s' },
]

function GalleryBackground() {
  const wide = useMediaQuery('(min-width: 768px)')
  return (
    <RevealGroup aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {FLASHES.map((f, i) => (
        <span key={i} className="gl-flash absolute size-64 rounded-full" style={{ left: f.left, top: f.top, animationDelay: f.delay }} />
      ))}

      <svg viewBox={wide ? '0 0 1200 500' : '330 60 540 380'} preserveAspectRatio="xMidYMid slice" className="absolute inset-x-0 top-0 h-[34rem] w-full md:h-full">
        <defs>
          <symbol id="gl-paw" viewBox="-14 -16 28 32" overflow="visible">
            <ellipse cx="0" cy="6" rx="9" ry="7.5" />
            <circle cx="-10" cy="-3" r="4.2" />
            <circle cx="-4" cy="-10.5" r="4.4" />
            <circle cx="4" cy="-10.5" r="4.4" />
            <circle cx="10" cy="-3" r="4.2" />
          </symbol>
        </defs>
        {TRAILS.map((paws, ti) =>
          paws.map((p, i) => (
            <g key={`${ti}-${i}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)})`}>
              <use href="#gl-paw" className="gl-paw" width="28" height="32" x="-14" y="-16" style={{ animationDelay: `${(ti * 4.2 + i * 0.6).toFixed(1)}s` }} />
            </g>
          )),
        )}
      </svg>

      {FRAMES.map((f, i) => (
        <span key={i} className={`gl-frame absolute h-24 w-20 rounded-sm border-[5px] border-white bg-sage shadow-lg dark:border-zinc-200/80 dark:bg-white/10 ${f.hideSmall ? 'hidden sm:block' : ''}`} style={{ left: f.left, top: f.top, '--r': f.rot, '--dur': f.dur, '--dl': f.delay }}>
          <LuPawPrint size={22} className="m-auto mt-8 text-gold-ink/50 dark:text-white/30" />
        </span>
      ))}
    </RevealGroup>
  )
}

// A photo, or a colour card with an icon until the photo file exists
function Photo({ item, tone, className = '', fit = 'cover', iconSize = 48 }) {
  const Icon = item.icon
  return (
    <span className={`relative block size-full overflow-hidden bg-surface bg-linear-to-br dark:bg-night-card ${TONES[tone % TONES.length]} ${className}`}>
      <span className="absolute inset-0 flex items-center justify-center text-gold-ink/45 dark:text-white/25" aria-hidden="true">
        <Icon size={iconSize} />
      </span>
      <img src={item.image} alt="" onError={hideBroken} loading="lazy" className={`absolute inset-0 size-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} />
    </span>
  )
}

const pillBase = 'inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink'
const navButton = 'absolute z-10 flex size-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-white'

export default function GallerySection() {
  const { theme } = useTheme()
  const [group, setGroup] = useState(ALL)
  const [index, setIndex] = useState(null) // which photo (in the list being shown) is open in the lightbox
  const [dir, setDir] = useState('next')
  const dialogRef = useRef(null)
  const touchX = useRef(null)

  const visible = group === ALL ? GALLERY : GALLERY.filter((g) => g.category === group)
  const countFor = (id) => (id === ALL ? GALLERY.length : GALLERY.filter((g) => g.category === id).length)
  const current = index === null ? null : visible[index]

  // Open and close the native dialog (it handles Escape and keeps focus inside)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (index !== null && !dialog.open) {
      dialog.showModal()
      document.body.style.overflow = 'hidden'
    }
    if (index === null && dialog.open) dialog.close()
    if (index === null) document.body.style.overflow = ''
  }, [index])

  const step = (delta) => {
    setDir(delta > 0 ? 'next' : 'prev')
    setIndex((i) => (i + delta + visible.length) % visible.length)
  }
  const close = () => setIndex(null)

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }
  const onTouchEnd = (e) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
  }

  return (
    <section id="gallery" className="relative overflow-clip py-14 sm:py-20">
      <GalleryBackground />

      <Container className="relative">
        <RevealGroup className="text-center">
          <p style={stagger(0)} className="reveal-item flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-ink dark:font-medium dark:tracking-[0.2em] dark:text-zinc-400">
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
            {CONFIG.eyebrow}
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
          </p>
          <h2 style={stagger(1)} className="reveal-item mt-2 flex items-center justify-center gap-3 font-display text-3xl font-semibold text-ink sm:text-4xl dark:text-white">
            <LuCamera size={30} className="intro-wiggle text-gold-ink dark:text-zinc-300" aria-hidden="true" />
            {CONFIG.title}
          </h2>
          <p style={stagger(2)} className="reveal-item mx-auto mt-3 max-w-xl text-muted dark:text-slate-300">{CONFIG.subtitle}</p>

          <div style={stagger(3)} className="reveal-item -mx-4 mt-7 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul className="mx-auto flex w-max gap-2">
              {[{ id: ALL, label: CONFIG.allLabel, icon: LuLayoutGrid }, ...GALLERY_CATEGORIES].map(({ id, label, icon: Icon }) => {
                const active = group === id
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setGroup(id)}
                      aria-pressed={active}
                      className={`${pillBase} ${active ? 'border-primary bg-primary text-white dark:border-zinc-200 dark:bg-zinc-200 dark:text-night' : 'border-line bg-surface text-ink hover:border-gold hover:text-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300'}`}
                    >
                      {Icon && <Icon size={16} aria-hidden="true" />}
                      {label}
                      <span className={`rounded-full px-2 text-xs ${active ? 'bg-white/20 dark:bg-night/15' : 'bg-sage text-ink dark:bg-white/10 dark:text-slate-200'}`}>{countFor(id)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </RevealGroup>

        {/* Photo globe on the left (stays in view while the grid scrolls), photo grid on the right */}
        <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
          <div className="mx-auto w-full max-w-md lg:sticky lg:top-24 lg:max-w-none">
            <PhotoGlobe photos={GLOBE_PHOTOS} theme={theme} label="A slowly turning globe of the clinic's photo gallery. Drag to spin it." />
          </div>

        {/* Mosaic: key restarts the "developing" reveal whenever the filter changes */}
        <RevealGroup as="ul" key={group} className="grid auto-rows-[9rem] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[10.5rem] sm:grid-cols-4 sm:gap-4 lg:auto-rows-[10.5rem] lg:grid-cols-3 xl:auto-rows-[11.5rem]">
          {visible.map((item, i) => (
            <li key={item.id} className={group === ALL ? SIZE_CLASS[item.size] : ''}>
              <button
                type="button"
                onClick={() => {
                  setDir('next')
                  setIndex(i)
                }}
                aria-label={`Open photo: ${item.title}`}
                className="group/t relative block size-full overflow-hidden rounded-2xl shadow-card transition-all duration-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink motion-safe:hover:-translate-y-1 dark:shadow-none"
              >
                <span style={stagger(i, 110)} className="gl-develop block size-full">
                  <Photo item={item} tone={i} className="transition-transform duration-700 motion-safe:group-hover/t:scale-110" />
                </span>
                <span className="pointer-events-none absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover/t:opacity-100 group-focus-visible/t:opacity-100" aria-hidden="true">
                  <LuMaximize2 size={15} />
                </span>
                {/* Caption: always shown on phones, slides up on hover or focus elsewhere */}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-0 bg-linear-to-t from-black/75 via-black/40 to-transparent px-3 pb-3 pt-8 text-left text-white transition-transform duration-500 sm:translate-y-full sm:group-hover/t:translate-y-0 sm:group-focus-visible/t:translate-y-0 motion-reduce:transition-none">
                  <span className="block font-display text-sm font-semibold leading-snug sm:text-base">{item.title}</span>
                  <span className="mt-0.5 hidden text-xs text-white/85 sm:block">{item.caption}</span>
                </span>
              </button>
            </li>
          ))}
        </RevealGroup>
        </div>

        {/* View all: opens the full-screen 3D gallery page */}
        <RevealGroup className="mt-10 flex justify-center">
          <Link
            to={CONFIG.viewAllPath}
            aria-label="View all photos in the 3D gallery"
            className="reveal-item group/va inline-flex items-center gap-2.5 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-110 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night"
          >
            <LuCamera size={18} className="motion-safe:group-hover/va:animate-wiggle" aria-hidden="true" />
            {CONFIG.viewAll}
            <LuArrowRight size={18} className="transition-transform motion-safe:group-hover/va:translate-x-1" aria-hidden="true" />
          </Link>
        </RevealGroup>
      </Container>

      {/* Lightbox */}
      <dialog
        ref={dialogRef}
        onClose={close}
        onKeyDown={onKeyDown}
        onClick={(e) => e.target === e.currentTarget && close()}
        aria-label="Photo viewer"
        className="m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/90 backdrop:backdrop-blur-sm"
      >
        {current && (
          <div
            className="relative flex size-full flex-col items-center justify-center px-4 py-16 sm:px-20"
            onClick={(e) => e.target === e.currentTarget && close()}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={onTouchEnd}
          >
            <p className="absolute left-4 top-4 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold tabular-nums text-white sm:left-6 sm:top-6">
              {index + 1} / {visible.length}
            </p>
            <button type="button" onClick={close} aria-label="Close photo viewer" className={`${navButton} right-4 top-4 sm:right-6 sm:top-6`}>
              <LuX size={22} aria-hidden="true" />
            </button>
            {visible.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${navButton} left-3 top-1/2 -translate-y-1/2 sm:left-6`}>
                  <LuChevronLeft size={24} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${navButton} right-3 top-1/2 -translate-y-1/2 sm:right-6`}>
                  <LuChevronRight size={24} aria-hidden="true" />
                </button>
              </>
            )}

            <figure key={current.id} className={`gl-slide-${dir} flex max-h-full w-full max-w-4xl flex-col items-center`}>
              <div className="aspect-4/3 max-h-[68vh] w-full overflow-hidden rounded-2xl shadow-2xl">
                <Photo item={current} tone={index} fit="contain" iconSize={96} className="bg-neutral-900/40" />
              </div>
              <figcaption className="mt-4 text-center text-white">
                <p className="font-display text-xl font-semibold">{current.title}</p>
                <p className="mt-1 text-sm text-white/80">{current.caption}</p>
              </figcaption>
            </figure>
          </div>
        )}
      </dialog>
    </section>
  )
}
