import { Link } from 'react-router-dom'
import { LuCalendarPlus, LuChevronRight, LuPawPrint } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import CountUp from '../Reveal/CountUp'
import { useAppointment } from '../BookAppointment/BookAppointment'
import { IMPACT_STATS, SUPPORT } from '../../config/impact'
import { hideBroken } from '../../config/site'
import { stagger } from '../../hooks/useInView'

// Two blocks on the home page: the "Our Impact in Numbers" strip and the "Your Pet. Our Support." panel.
// Figures, words, topics and photo are set in src/config/impact.js
// Motion (see "Impact motion" in src/index.css): a light travels around the strip border, number cells flip down
// into place, the heading is revealed word by word, the photo opens like an iris and the topic tiles spring up.
const CONFIG = {
  stripTitle: 'Our Impact',
  stripTitleAccent: 'in Numbers',
}

// Divider lines between the strip cells, for 2, 3 and 6 columns (written out in full so Tailwind can see them)
const cellBorders = [
  '',
  'border-l',
  'border-t sm:border-t-0 sm:border-l',
  'border-t border-l sm:border-l-0 lg:border-t-0 lg:border-l',
  'border-t sm:border-l lg:border-t-0',
  'border-t border-l lg:border-t-0',
]

function ImpactStrip() {
  return (
    <RevealGroup className="relative">
      <h2 style={stagger(0)} className="reveal-item absolute -top-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap bg-canvas px-4 font-display text-lg font-semibold text-ink sm:text-2xl dark:bg-night dark:text-white">
        {CONFIG.stripTitle} <span className="text-gold-ink dark:text-zinc-300">{CONFIG.stripTitleAccent}</span>
      </h2>

      <div className="is-strip rounded-3xl shadow-card dark:shadow-none">
        <ul className="grid grid-cols-2 overflow-hidden rounded-[inherit] pt-2 sm:grid-cols-3 lg:grid-cols-6">
          {IMPACT_STATS.map(({ icon: Icon, value, label, count = true }, i) => (
            <li key={label} style={{ ...stagger(i, 120), '--d2': `${600 + i * 120}ms` }} className={`is-flip flex items-center gap-3 border-line px-4 py-5 lg:flex-col lg:gap-2 lg:text-center xl:flex-row xl:text-left dark:border-white/10 ${cellBorders[i]}`}>
              <span className="is-icon flex size-12 shrink-0 items-center justify-center rounded-full bg-sage text-gold-ink dark:bg-white/10 dark:text-zinc-200">
                <Icon size={24} aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-2xl font-bold leading-none text-ink dark:text-white">{count ? <CountUp value={value} /> : value}</span>
                <span className="mt-1 block text-xs leading-snug text-muted dark:text-slate-400">{label}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </RevealGroup>
  )
}

function SupportPanel() {
  const { openAppointment } = useAppointment()
  let wordIndex = 0

  return (
    <RevealGroup className="relative mt-12 overflow-hidden rounded-3xl border border-line bg-surface-2 shadow-card lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-stretch dark:border-white/10 dark:bg-night-card dark:shadow-none">
      {/* Photo: opens like an iris from the left, with a gold arc that draws itself along its curved edge */}
      <div className="relative min-h-64 overflow-hidden bg-sage aspect-16/10 lg:aspect-auto lg:min-h-[26rem] lg:[border-radius:0_30%_30%_0/0_50%_50%_0] dark:bg-white/5">
        <div className="is-iris absolute inset-0">
          <span className="absolute inset-0 flex items-center justify-center text-gold-ink/35 dark:text-white/20" aria-hidden="true">
            <LuPawPrint size={72} />
          </span>
          <img src={SUPPORT.image} alt={SUPPORT.imageAlt} onError={hideBroken} loading="lazy" className="absolute inset-0 size-full object-cover" />
        </div>
        <span className="is-arc pointer-events-none absolute inset-y-0 right-0 hidden w-[30%] border-2 border-l-0 border-gold [border-radius:0_100%_100%_0/0_50%_50%_0] lg:block dark:border-zinc-300" aria-hidden="true" />
      </div>

      {/* Words */}
      <div className="relative p-6 sm:p-8 lg:p-10 xl:p-12">
        <LuPawPrint size={44} className="pointer-events-none absolute right-6 top-5 text-gold/30 motion-safe:animate-float dark:text-white/10" aria-hidden="true" />
        <LuPawPrint size={28} className="pointer-events-none absolute right-24 top-24 hidden rotate-12 text-gold/25 motion-safe:animate-float sm:block dark:text-white/10" style={{ animationDelay: '-3s' }} aria-hidden="true" />

        <h2 aria-label={SUPPORT.headingLines.map((l) => l.map((x) => x.w).join(' ')).join(' ')} className="relative font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl xl:text-[2.6rem] dark:text-white">
          {SUPPORT.headingLines.map((line, li) => (
            <span key={li} aria-hidden="true" className={`block text-balance ${li === 1 ? 'text-[0.82em] font-normal text-ink/90 dark:text-slate-200' : ''}`}>
              {line.map(({ w, gold }) => (
                <span key={`${li}-${w}-${wordIndex}`} className="is-word mr-[0.28em]">
                  <span style={{ '--i': wordIndex++ }} className={gold ? 'text-gold-ink dark:text-zinc-300' : ''}>
                    {w}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h2>

        <span className="eyebrow-line mt-4 block h-0.5 w-28 bg-linear-to-r from-gold to-transparent dark:from-zinc-400" aria-hidden="true" />

        <p style={stagger(5, 90)} className="reveal-item relative mt-5 max-w-xl text-muted sm:text-base dark:text-slate-300">
          {SUPPORT.text}
        </p>

        <button
          type="button"
          onClick={openAppointment}
          style={stagger(6, 90)}
          className="reveal-item is-sheen group/book relative mt-6 inline-flex items-center gap-2.5 rounded-full bg-primary px-6 py-3 font-semibold text-white shadow-md transition-all hover:brightness-110 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night"
        >
          <LuCalendarPlus size={20} className="motion-safe:group-hover/book:animate-swing" aria-hidden="true" />
          {SUPPORT.button}
          <LuChevronRight size={18} className="transition-transform motion-safe:group-hover/book:translate-x-1" aria-hidden="true" />
        </button>

        {/* Topic tiles: each springs up with a small overshoot */}
        <ul className="relative mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SUPPORT.topics.map(({ icon: Icon, label, to }, i) => (
            <li key={label} style={stagger(i, 110)} className="is-spring">
              <Link to={to} className="group/tile flex h-full flex-col items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-4 text-center text-sm font-medium text-ink transition-all hover:border-gold hover:shadow-lg motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/15 dark:bg-night dark:text-white dark:hover:border-zinc-300">
                <Icon size={26} className="text-gold-ink motion-safe:group-hover/tile:animate-hop dark:text-zinc-300" aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </RevealGroup>
  )
}

export default function ImpactSupport() {
  return (
    <section id="impact" className="py-14 sm:py-20">
      <Container>
        <ImpactStrip />
        <SupportPanel />
      </Container>
    </section>
  )
}
