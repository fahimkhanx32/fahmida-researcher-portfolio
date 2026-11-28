import { LuArrowRight, LuGift, LuPackage, LuPawPrint, LuShoppingBag } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { BENEFITS } from '../../config/benefits'
import { stagger } from '../../hooks/useInView'
import useMediaQuery from '../../hooks/useMediaQuery'

// "Shopping Benefits": free delivery, home delivery & service, 7-day return, offers, gifts & advice.
// The five cards are listed in src/config/benefits.js
// Background (see "Benefit motion" in src/index.css): dashed delivery routes keep flowing across the section,
// small vans and a parcel drive along them, drop-off pins send out ripples, and parcels drift upward.
const CONFIG = {
  eyebrow: 'Why shop with us',
  title: 'Shopping Benefits',
  subtitle: 'Everything your pet needs, with a little extra care on every order.',
}

// The two delivery routes, drawn on a 1200 x 400 canvas
const ROUTES = [
  'M-20 300 C 200 110, 430 380, 650 210 S 1010 110, 1220 250',
  'M-20 110 C 240 270, 520 30, 780 170 S 1050 310, 1220 130',
]

// Drifting parcels: position, size and timing of each one
const FLOATERS = [
  { Icon: LuPackage, left: '6%', top: '62%', size: 30, dur: '9s', delay: '0s', hideSmall: false },
  { Icon: LuGift, left: '88%', top: '20%', size: 28, dur: '11s', delay: '-3s', hideSmall: false },
  { Icon: LuPawPrint, left: '20%', top: '14%', size: 24, dur: '10s', delay: '-6s', hideSmall: true },
  { Icon: LuShoppingBag, left: '76%', top: '72%', size: 30, dur: '12s', delay: '-2s', hideSmall: true },
  { Icon: LuPackage, left: '48%', top: '6%', size: 22, dur: '13s', delay: '-8s', hideSmall: true },
  { Icon: LuPawPrint, left: '94%', top: '58%', size: 22, dur: '9.5s', delay: '-5s', hideSmall: false },
]

function Van({ className = '' }) {
  return (
    <g className={`sb-van ${className}`}>
      <rect x="-15" y="-9" width="19" height="13" rx="2" />
      <rect x="5" y="-5" width="11" height="9" rx="2" />
      <circle cx="-8" cy="6" r="3.2" />
      <circle cx="9" cy="6" r="3.2" />
    </g>
  )
}

function DeliveryBackground() {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)', false)
  const wide = useMediaQuery('(min-width: 768px)')

  return (
    <RevealGroup aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox={wide ? '0 0 1200 400' : '400 70 440 280'} preserveAspectRatio="xMidYMid slice" className="absolute inset-x-0 top-24 h-[34rem] w-full md:inset-0 md:top-0 md:h-full">
        {ROUTES.map((d, i) => (
          <path key={d} d={d} className="sb-route" style={{ animationDuration: i ? '3.6s' : '2.8s' }} fill="none" />
        ))}

        {/* Drop-off pins where the routes meet the customer */}
        {[
          { x: 650, y: 210 },
          { x: 780, y: 170 },
        ].map(({ x, y }, i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle className="sb-ripple" r="34" style={{ animationDelay: `${i * 1.4}s` }} />
            <circle className="sb-ripple" r="34" style={{ animationDelay: `${i * 1.4 + 1.5}s` }} />
            <circle className="sb-pin" r="5" />
          </g>
        ))}

        {/* Vans and a parcel travelling along the routes (not drawn for visitors who prefer reduced motion) */}
        {!reduceMotion && (
          <>
            <g>
              <animateMotion dur="18s" repeatCount="indefinite" rotate="auto" path={ROUTES[0]} />
              <Van />
            </g>
            <g>
              <animateMotion dur="24s" begin="-9s" repeatCount="indefinite" rotate="auto" path={ROUTES[1]} />
              <Van />
            </g>
            <g>
              <animateMotion dur="30s" begin="-15s" repeatCount="indefinite" path={ROUTES[0]} />
              <rect className="sb-parcel" x="-6" y="-6" width="12" height="12" rx="1.5" />
              <path className="sb-parcel-tape" d="M-6 0h12M0 -6v12" />
            </g>
          </>
        )}
      </svg>

      {FLOATERS.map(({ Icon, left, top, size, dur, delay, hideSmall }, i) => (
        <Icon key={i} size={size} className={`sb-float absolute ${hideSmall ? 'hidden sm:block' : ''}`} style={{ left, top, '--dur': dur, '--dl': delay }} />
      ))}
    </RevealGroup>
  )
}

export default function ShoppingBenefits() {
  return (
    <section id="shopping-benefits" className="relative overflow-hidden bg-surface-2/60 py-14 sm:py-20 dark:bg-white/[0.03]">
      <DeliveryBackground />

      <Container className="relative">
        <RevealGroup className="text-center">
          <p style={stagger(0)} className="reveal-item flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-ink dark:font-medium dark:tracking-[0.2em] dark:text-zinc-400">
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
            {CONFIG.eyebrow}
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
          </p>
          <h2 style={stagger(1)} className="reveal-item mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl dark:text-white">{CONFIG.title}</h2>
          <p style={stagger(2)} className="reveal-item mx-auto mt-3 max-w-xl text-muted dark:text-slate-300">{CONFIG.subtitle}</p>
        </RevealGroup>

        <RevealGroup as="ul" className="mt-10 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-5 lg:gap-5">
          {BENEFITS.map(({ id, icon: Icon, title, text, motion, hover, to, toLabel }, i) => (
            <li
              key={id}
              data-reveal="pop"
              style={stagger(i, 130)}
              className="reveal-item group/b flex flex-col items-center rounded-2xl border border-line bg-surface/90 p-5 text-center shadow-card backdrop-blur-[3px] transition-all hover:shadow-lg motion-safe:hover:-translate-y-1 dark:border-white/10 dark:bg-night-card/90 dark:shadow-none"
            >
              <span className="flex size-14 items-center justify-center overflow-hidden rounded-full bg-primary text-white dark:bg-zinc-200 dark:text-night">
                <Icon size={26} className={`${motion} ${hover}`} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-ink dark:text-white">{title}</h3>
              <p className="mt-2 text-sm text-muted dark:text-slate-400">{text}</p>
              {to && (
                <a href={to} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gold-ink hover:underline focus-visible:outline-2 focus-visible:outline-gold-ink dark:text-zinc-300">
                  {toLabel}
                  <LuArrowRight size={15} className="transition-transform motion-safe:group-hover/b:translate-x-1" aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </RevealGroup>
      </Container>
    </section>
  )
}
