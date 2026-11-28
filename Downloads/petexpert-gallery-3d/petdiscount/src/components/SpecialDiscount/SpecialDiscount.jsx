import { useEffect, useRef, useState } from 'react'
import {
  LuBadgePercent, LuArrowRight, LuCalendarDays, LuCheck, LuChevronLeft, LuChevronRight, LuCopy, LuGift,
  LuMessageCircle, LuPause, LuPawPrint, LuPercent, LuPlay, LuSparkles, LuSyringe, LuTag, LuZap,
} from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { useAppointment } from '../BookAppointment/BookAppointment'
import { stagger } from '../../hooks/useInView'
import { SITE, hideBroken } from '../../config/site'
import { FEATURED_SALE, OFFERS, OFFERS_CTA, TICKER } from '../../config/offers'

// A banner-style offers section: one big rotating hero banner (Black Friday first, then the festival,
// national-day and seasonal offers) and a swipeable row of voucher tickets for the always-on offers.
// All text, codes, dates and pictures live in src/config/offers.js. The moving background is pure CSS
// (see "Special Discount" in src/index.css).
const CONFIG = {
  title: 'Special Discounts',
  subtitle: 'Festival, seasonal and everyday offers for you and your pet.',
  slideSeconds: 7, // how long each banner stays before the next one slides in
  voucherTitle: 'Everyday vouchers',
  voucherHint: 'Tap a code to copy it, then show it at the clinic or mention it when you book.',
  ended: 'This sale has ended. Our next offer is coming soon.',
}

// Floating symbols in the background. Positions and timings are fixed so every visit looks the same.
const SHAPES = [
  { k: 'pct', x: 4, s: 30, d: 19, t: 0 }, { k: 'paw', x: 11, s: 26, d: 24, t: 6 }, { k: 'star', x: 18, s: 20, d: 17, t: 3 },
  { k: 'tag', x: 26, s: 32, d: 26, t: 10 }, { k: 'pct', x: 34, s: 22, d: 21, t: 8 }, { k: 'gift', x: 42, s: 28, d: 23, t: 1 },
  { k: 'paw', x: 50, s: 34, d: 28, t: 12 }, { k: 'star', x: 58, s: 18, d: 16, t: 5 }, { k: 'pct', x: 65, s: 36, d: 25, t: 14 },
  { k: 'tag', x: 72, s: 24, d: 20, t: 2 }, { k: 'paw', x: 79, s: 28, d: 22, t: 9 }, { k: 'gift', x: 86, s: 26, d: 27, t: 4 },
  { k: 'star', x: 92, s: 22, d: 18, t: 11 }, { k: 'pct', x: 97, s: 26, d: 24, t: 7 },
]
const SHAPE_ICON = { pct: LuPercent, paw: LuPawPrint, star: LuSparkles, tag: LuTag, gift: LuGift }

function Background() {
  return (
    <div className="sd-bg" aria-hidden="true">
      <span className="sd-blob sd-blob-1" />
      <span className="sd-blob sd-blob-2" />
      <span className="sd-blob sd-blob-3" />
      <span className="sd-grid" />
      <span className="sd-beam" />
      {SHAPES.map(({ k, x, s, d, t }, i) => {
        const Icon = SHAPE_ICON[k]
        return (
          <span key={i} className="sd-shape" style={{ left: `${x}%`, '--dur': `${d}s`, '--delay': `-${t}s`, '--sway': i % 2 ? '28px' : '-28px' }}>
            <Icon size={s} strokeWidth={1.6} />
          </span>
        )
      })}
    </div>
  )
}

// Ticks once a second while the sale is running
function useCountdown(endIso) {
  const end = new Date(endIso).getTime()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const left = Math.max(0, end - now)
  return {
    over: left === 0,
    parts: [
      ['Days', Math.floor(left / 86400000)],
      ['Hours', Math.floor(left / 3600000) % 24],
      ['Mins', Math.floor(left / 60000) % 60],
      ['Secs', Math.floor(left / 1000) % 60],
    ],
  }
}

// Copy button for a coupon code. Shows a tick for two seconds after copying.
function CopyCode({ code, className = '' }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      /* clipboard blocked – the code is still shown so it can be typed in */
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button type="button" onClick={copy} aria-label={`Copy code ${code}`} className={`sd-code ${className}`}>
      <span className="font-mono text-[0.8rem] font-semibold tracking-wider">{code}</span>
      {copied ? <LuCheck size={15} className="animate-check-pop" aria-hidden="true" /> : <LuCopy size={15} aria-hidden="true" />}
      <span className="sr-only" role="status">{copied ? 'Copied' : ''}</span>
    </button>
  )
}

// Hero banners: the featured sale first, then every festival / national-day / seasonal offer
const slides = [
  { id: 'featured', featured: true, label: 'Black Friday', icon: LuZap, accent: '224 70 107', motion: 'sd-m-pulse', amount: '40%', ...FEATURED_SALE },
  ...OFFERS.filter((o) => o.type !== 'always').map((o) => ({ ...o, label: o.title.replace(/ (Special|Offer|Sale)$/, '') })),
]
const vouchers = OFFERS.filter((o) => o.type === 'always')

// Big icon (or the sale badge) in a ring with little symbols orbiting it
function BannerArt({ slide }) {
  const Icon = slide.icon
  return (
    <div className="sd-stage" aria-hidden="true">
      <span className="sd-stage-ring" />
      <span className="sd-stage-ring sd-stage-ring-2" />
      <div className="sd-stage-core">
        <Icon size={96} strokeWidth={1.4} className={slide.motion} />
      </div>
      {[LuSparkles, LuPawPrint, LuTag, LuGift].map((Orbiter, i) => (
        <span key={i} className="sd-orbit-arm" style={{ '--a': `${i * 90}deg` }}>
          <span className="sd-orbit-item"><Orbiter size={18} /></span>
        </span>
      ))}
    </div>
  )
}

function Banner({ slide, onBook }) {
  const { over, parts } = useCountdown(FEATURED_SALE.ends)
  const f = slide.featured

  return (
    <article className="sd-banner" style={{ '--accent': slide.accent }}>
      <img src={slide.image} alt="" onError={hideBroken} className="sd-banner-img" />
      <span className="sd-banner-shade" aria-hidden="true" />
      <span className="sd-banner-sweep" aria-hidden="true" />

      <div className="relative z-10 grid w-full items-center gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white ring-1 ring-white/25 backdrop-blur-sm">
            {f ? <span className="sd-live-dot" aria-hidden="true" /> : <LuCalendarDays size={13} aria-hidden="true" />}
            {f ? slide.eyebrow : slide.period}
          </span>

          <p className="sd-gradient-text sd-big mt-3 font-display font-bold leading-none">
            {f ? 'Up to 40%' : slide.amount}
            <span className="ml-2 align-middle text-xl font-semibold uppercase tracking-widest sm:text-3xl">{slide.free ? 'treat' : 'off'}</span>
          </p>
          <h3 className="mt-3 font-display text-2xl font-bold leading-tight text-white sm:text-4xl">{slide.title}</h3>
          <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">{slide.text}</p>

          {f ? (
            over ? (
              <p role="status" className="mt-4 inline-flex rounded-xl bg-white/10 px-4 py-3 text-sm text-white ring-1 ring-white/20">{CONFIG.ended}</p>
            ) : (
              <div className="mt-4 grid max-w-sm grid-cols-4 gap-2" role="timer" aria-label="Time left in the sale">
                {parts.map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-black/30 px-1 py-2 text-center ring-1 ring-white/25 backdrop-blur-sm">
                    <span key={value} className="sd-tick block font-display text-2xl font-bold tabular-nums text-white">{String(value).padStart(2, '0')}</span>
                    <span className="text-[0.62rem] font-medium uppercase tracking-wider text-white/75">{label}</span>
                  </div>
                ))}
              </div>
            )
          ) : (
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {slide.covers.map((c) => (
                <li key={c} className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur-sm">{c}</li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {f ? (
              <a href={slide.primary.href} className="sd-btn-light">
                <LuZap size={18} className="motion-safe:animate-zap" aria-hidden="true" />
                {slide.primary.label}
              </a>
            ) : (
              <button type="button" onClick={onBook} className="sd-btn-light">
                Claim this offer
                <LuArrowRight size={18} aria-hidden="true" />
              </button>
            )}
            {f && (
              <button type="button" onClick={onBook} className="sd-btn-ghost">
                {slide.secondary.label}
                <LuArrowRight size={18} aria-hidden="true" />
              </button>
            )}
            <CopyCode code={slide.code} className="sd-code-on-dark" />
          </div>
        </div>

        <div className="hidden justify-self-center lg:block">
          <BannerArt slide={slide} />
        </div>
      </div>
    </article>
  )
}

// Rotating hero banner. Moves on by itself, and holds still on hover, keyboard focus or the pause button.
function Carousel({ onBook }) {
  const [index, setIndex] = useState(0)
  const [hold, setHold] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const running = !hold && !paused && !reduced

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), CONFIG.slideSeconds * 1000)
    return () => clearTimeout(timer)
  }, [running, index])

  const go = (i) => setIndex((i + slides.length) % slides.length)
  const slide = slides[index]

  return (
    <div onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} role="region" aria-roledescription="carousel" aria-label="Featured offers">
      <div className="relative">
        <div key={slide.id} className="sd-slide-in" aria-live={running ? 'off' : 'polite'}>
          <Banner slide={slide} onBook={onBook} />
        </div>
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 sm:bottom-5 sm:right-5">
          {!reduced && (
            <button type="button" onClick={() => setPaused((v) => !v)} aria-label={paused ? 'Play offers' : 'Pause offers'} className="sd-arrow">
              {paused ? <LuPlay size={16} aria-hidden="true" /> : <LuPause size={16} aria-hidden="true" />}
            </button>
          )}
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous offer" className="sd-arrow"><LuChevronLeft size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next offer" className="sd-arrow"><LuChevronRight size={18} aria-hidden="true" /></button>
        </div>
      </div>

      
    </div>
  )
}

// One voucher ticket: coloured stub with the amount, notched edge, dashed tear line, code on the right
function Voucher({ offer, onBook }) {
  const { icon: Icon, accent, motion, amount, free, title, text, period, code } = offer
  return (
    <li className="sd-voucher-wrap" style={{ '--accent': accent }}>
      <div className="sd-voucher">
        <div className="sd-voucher-stub">
          <Icon size={22} className={motion} aria-hidden="true" />
          <span className="font-display text-3xl font-bold leading-none">{amount}</span>
          <span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em]">{free ? 'treat' : 'off'}</span>
        </div>
        <div className="sd-voucher-body">
          <h4 className="font-display text-lg font-semibold leading-snug text-ink dark:text-white">{title}</h4>
          <p className="mt-1 line-clamp-2 text-sm text-muted dark:text-slate-300">{text}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted dark:text-slate-400">
            <LuCalendarDays size={14} aria-hidden="true" />
            {period}
          </span>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
            <CopyCode code={code} className="sd-code-voucher" />
            <button type="button" onClick={onBook} className="sd-link-arrow">
              Claim
              <LuArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}

function VoucherStrip({ onBook }) {
  const rail = useRef(null)
  const scroll = (dir) => rail.current?.scrollBy({ left: dir * Math.min(rail.current.clientWidth * 0.85, 700), behavior: 'smooth' })

  return (
    <RevealGroup className="mt-10">
      <div style={stagger(0)} className="reveal-item flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl dark:text-white">{CONFIG.voucherTitle}</h3>
          <p className="text-sm text-muted dark:text-slate-400">{CONFIG.voucherHint}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll vouchers left" className="sd-arrow sd-arrow-themed"><LuChevronLeft size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll vouchers right" className="sd-arrow sd-arrow-themed"><LuChevronRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
      <ul ref={rail} style={stagger(1)} className="reveal-item sd-rail mt-4">
        {vouchers.map((offer) => (
          <Voucher key={offer.id} offer={offer} onBook={onBook} />
        ))}
      </ul>
    </RevealGroup>
  )
}

export default function SpecialDiscount() {
  const { openAppointment } = useAppointment()
  const whatsappHref = `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(OFFERS_CTA.whatsappText)}`
  const CtaIcon = OFFERS_CTA.icon

  return (
    <section id="special-discount" className="sd-section relative isolate overflow-hidden py-14 sm:py-20">
      <Background />

      <Container>
        <RevealGroup className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div style={stagger(0)} className="reveal-item flex items-center gap-3 sm:gap-4">
            <span className="sd-title-icon flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:size-14 dark:bg-zinc-200 dark:text-night">
              <LuBadgePercent size={26} className="intro-heartbeat" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink sm:text-4xl dark:text-white">{CONFIG.title}</h2>
              <p className="text-sm text-muted sm:text-base dark:text-slate-400">{CONFIG.subtitle}</p>
            </div>
          </div>
        </RevealGroup>

        {/* Scrolling ticker of the current offers; the second copy is hidden from screen readers */}
        <div className="sd-ticker mt-6" aria-label={`Current offers: ${TICKER.join(', ')}`}>
          <div className="sd-ticker-track" aria-hidden="true">
            {[0, 1].map((copy) => (
              <ul key={copy} className="sd-ticker-set">
                {TICKER.map((item) => (
                  <li key={item} className="inline-flex items-center gap-3">
                    <LuSparkles size={15} />
                    {item}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <RevealGroup className="mt-6">
          <div style={stagger(0)} data-reveal="pop" className="reveal-item min-w-0">
            <Carousel onBook={openAppointment} />
          </div>
        </RevealGroup>

        <VoucherStrip onBook={openAppointment} />

        {/* Promotional call to action */}
        <RevealGroup className="mt-10">
          <div style={stagger(0)} className="reveal-item sd-cta">
            <span className="sd-cta-shine" aria-hidden="true" />
            <div className="relative z-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white dark:bg-zinc-200 dark:text-night">
                  <CtaIcon size={24} className="motion-safe:animate-swing" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl dark:text-white">{OFFERS_CTA.title}</h3>
                  <p className="mt-1 max-w-xl text-sm text-muted sm:text-base dark:text-slate-300">{OFFERS_CTA.text}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href={whatsappHref} target="_blank" rel="noreferrer" className="sd-btn-solid">
                  <LuMessageCircle size={18} aria-hidden="true" />
                  Get offers on WhatsApp
                </a>
                <button type="button" onClick={openAppointment} className="sd-btn-outline">
                  <LuSyringe size={18} aria-hidden="true" />
                  Book a visit
                </button>
              </div>
            </div>
          </div>
          <p style={stagger(1)} className="reveal-item mt-4 text-center text-xs text-muted dark:text-slate-400">{OFFERS_CTA.terms}</p>
        </RevealGroup>
      </Container>
    </section>
  )
}
