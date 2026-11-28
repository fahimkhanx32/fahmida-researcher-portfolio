import { useEffect, useState } from 'react'
import { LuCalendarOff, LuCheck, LuPhoneCall, LuSiren, LuSunrise, LuSunset } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { EID_VACATION, HOURS } from '../../config/hours'
import { SITE } from '../../config/site'
import { stagger } from '../../hooks/useInView'

// "Working Hours": opening hours, closing hours, emergency support and the Eid vacation notice.
// Hours are set in src/config/hours.js (and SITE.hours in src/config/site.js for the footer and other pages).
// Background (see "Hours motion" in src/index.css): a large analog clock shows the real time in Dhaka with a
// sweeping second hand, a dashed ring slowly turns around it, and the glow changes when the clinic is open or closed.
const CONFIG = {
  eyebrow: 'Visit us',
  title: 'Working Hours',
  subtitle: 'Open every day of the week, so there is always a good time to bring your pet in.',
  emergencyTitle: 'Emergency Support',
  emergencyText: 'If your pet is injured or suddenly unwell, call us straight away so the team can get ready for you.',
  eidTitle: 'Eid vacation',
  eidText: 'We are closed only during the Eid vacation, and open on every other day of the year.',
}

const pad = (n) => String(n).padStart(2, '0')

// The current date and time in Dhaka, whatever the visitor's own time zone is
function getDhakaNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: HOURS.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short',
  }).formatToParts(new Date())
  const get = (type) => parts.find((p) => p.type === type)?.value
  return { hour: Number(get('hour')), minute: Number(get('minute')), second: Number(get('second')), weekday: get('weekday'), dateISO: `${get('year')}-${get('month')}-${get('day')}` }
}

const formatClock = ({ hour, minute, second }) => `${hour % 12 || 12}:${pad(minute)}:${pad(second)}`
const meridiem = ({ hour }) => (hour < 12 ? 'AM' : 'PM')

function getStatus(now) {
  const vacation = EID_VACATION.find((v) => now.dateISO >= v.from && now.dateISO <= v.to)
  if (vacation) return { open: false, text: `Closed for ${vacation.label ?? 'Eid'} vacation`, detail: 'We will be back soon.' }
  const t = now.hour + now.minute / 60
  if (t >= HOURS.openHour && t < HOURS.closeHour) return { open: true, text: 'Open now', detail: `Open until ${HOURS.closeLabel} today` }
  if (t < HOURS.openHour) return { open: false, text: 'Closed now', detail: `Opens today at ${HOURS.openLabel}` }
  return { open: false, text: 'Closed now', detail: `Opens tomorrow at ${HOURS.openLabel}` }
}

// Minute and hour tick marks for the background clock, as one path each
const tick = (angle, r1, r2) => {
  const a = (angle * Math.PI) / 180
  return `M${(300 + r1 * Math.sin(a)).toFixed(1)} ${(300 - r1 * Math.cos(a)).toFixed(1)}L${(300 + r2 * Math.sin(a)).toFixed(1)} ${(300 - r2 * Math.cos(a)).toFixed(1)}`
}
const MINUTE_TICKS = Array.from({ length: 60 }, (_, i) => (i % 5 ? tick(i * 6, 236, 246) : '')).join('')
const HOUR_TICKS = Array.from({ length: 12 }, (_, i) => tick(i * 30, 224, 246)).join('')
const NUMERALS = Array.from({ length: 12 }, (_, i) => {
  const n = i + 1
  const a = (n * 30 * Math.PI) / 180
  return { n, x: 300 + 196 * Math.sin(a), y: 300 - 196 * Math.cos(a) }
})

// The clock keeps real time with CSS alone: each hand's animation starts part-way through its turn
function ClockBackground({ start, open }) {
  const secs = start.second
  const mins = start.minute * 60 + start.second
  const hours = (start.hour % 12) * 3600 + start.minute * 60 + start.second

  return (
    <RevealGroup aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Warm glow while open, cool glow while closed */}
      <div className={`wh-glow absolute inset-0 transition-opacity duration-1000 ${open ? 'opacity-100' : 'opacity-0'}`} data-tone="open" />
      <div className={`wh-glow absolute inset-0 transition-opacity duration-1000 ${open ? 'opacity-0' : 'opacity-100'}`} data-tone="closed" />

      <svg viewBox="0 0 600 600" className="wh-clock absolute left-1/2 top-24 w-[44rem] max-w-none -translate-x-1/2 sm:top-16 sm:w-[52rem] lg:left-auto lg:right-[-10rem] lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0">
        <circle className="wh-line" cx="300" cy="300" r="270" fill="none" strokeWidth="2" />
        <circle className="wh-orbit" cx="300" cy="300" r="256" fill="none" strokeWidth="1.5" strokeDasharray="2 12" strokeLinecap="round" />
        <path className="wh-line" d={MINUTE_TICKS} strokeWidth="1.5" strokeLinecap="round" />
        <path className="wh-line" d={HOUR_TICKS} strokeWidth="3.5" strokeLinecap="round" />
        {NUMERALS.map(({ n, x, y }) => (
          <text key={n} x={x} y={y} className="wh-numeral" textAnchor="middle" dominantBaseline="central" fontSize="30">
            {n}
          </text>
        ))}
        <g className="wh-hand" style={{ animationDuration: '43200s', animationDelay: `-${hours}s` }}>
          <line x1="300" y1="318" x2="300" y2="190" strokeWidth="9" strokeLinecap="round" />
        </g>
        <g className="wh-hand" style={{ animationDuration: '3600s', animationDelay: `-${mins}s` }}>
          <line x1="300" y1="322" x2="300" y2="120" strokeWidth="6" strokeLinecap="round" />
        </g>
        <g className="wh-hand wh-second" style={{ animationDuration: '60s', animationDelay: `-${secs}s` }}>
          <line x1="300" y1="340" x2="300" y2="86" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <circle className="wh-pivot" cx="300" cy="300" r="9" />
      </svg>
    </RevealGroup>
  )
}

const infoCard =
  'reveal-item rounded-2xl border border-line bg-surface/85 p-5 shadow-card backdrop-blur-[3px] sm:p-6 dark:border-white/10 dark:bg-night-card/85 dark:shadow-none'

export default function WorkingHours() {
  const [start] = useState(getDhakaNow) // fixed: the background clock keeps time by itself after this
  const [now, setNow] = useState(start)

  useEffect(() => {
    const timer = setInterval(() => setNow(getDhakaNow()), 1000)
    return () => clearInterval(timer)
  }, [])

  const status = getStatus(now)
  const openPct = (HOURS.openHour / 24) * 100
  const widthPct = ((HOURS.closeHour - HOURS.openHour) / 24) * 100
  const nowPct = ((now.hour + now.minute / 60 + now.second / 3600) / 24) * 100

  return (
    <section id="working-hours" className="relative overflow-hidden py-14 sm:py-20">
      <ClockBackground start={start} open={status.open} />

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

        <RevealGroup className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {/* Live status, 24-hour timeline and the week */}
          <div style={stagger(0, 150)} className={`${infoCard} min-w-0 lg:self-center`}>
            <p className="flex items-center gap-2.5 text-sm font-semibold text-ink dark:text-white" role="status">
              <span className="relative flex size-3">
                <span className={`absolute inline-flex size-full rounded-full motion-safe:animate-ping ${status.open ? 'bg-emerald-500' : 'bg-red-500'} opacity-70`} />
                <span className={`relative inline-flex size-3 rounded-full ${status.open ? 'bg-emerald-500' : 'bg-red-500'}`} />
              </span>
              {status.text}
            </p>

            <p className="mt-3 font-display text-5xl font-bold tabular-nums text-ink sm:text-6xl dark:text-white" aria-hidden="true">
              {formatClock(now)}
              <span className="ml-2 text-2xl font-semibold text-gold-ink sm:text-3xl dark:text-zinc-300">{meridiem(now)}</span>
            </p>
            <p className="mt-1 text-sm text-muted dark:text-slate-400">Dhaka time · {status.detail}</p>

            {/* 24-hour timeline: the gold part is when we are open, the marker is "now" */}
            <div className="mt-7" aria-hidden="true">
              <div className="relative h-3 rounded-full bg-sage dark:bg-white/10">
                <span className="wh-open-bar absolute inset-y-0 rounded-full bg-gold dark:bg-zinc-300" style={{ left: `${openPct}%`, width: `${widthPct}%` }} />
                <span className="wh-marker absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-canvas bg-primary shadow-md dark:border-night dark:bg-white" style={{ '--wh-left': `${nowPct}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-xs text-muted dark:text-slate-400">
                <span>12 AM</span>
                <span>6 AM</span>
                <span>12 PM</span>
                <span>6 PM</span>
                <span>12 AM</span>
              </div>
            </div>
            <p className="mt-4 text-sm font-medium text-ink dark:text-slate-200">
              Open {HOURS.openLabel} – {HOURS.closeLabel}, every day
            </p>

            {/* Seven days, all open: they light up one after another, today is ringed */}
            <ul className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Open all seven days">
              {HOURS.days.map(({ short, long }, i) => {
                const today = short === now.weekday
                return (
                  <li key={short} style={{ '--d': `${700 + i * 130}ms` }} title={long} className={`wh-day flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-xs font-semibold ${today ? 'border-gold-ink bg-sage text-ink ring-2 ring-gold/50 dark:border-zinc-300 dark:bg-white/10 dark:text-white dark:ring-zinc-300/30' : 'border-line bg-surface text-ink dark:border-white/15 dark:bg-transparent dark:text-slate-200'}`}>
                    {short}
                    <LuCheck size={14} className="text-gold-ink dark:text-zinc-300" aria-hidden="true" />
                    {today && <span className="sr-only">(today)</span>}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="grid min-w-0 gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div style={stagger(1, 150)} className={infoCard}>
                <LuSunrise size={26} className="text-gold-ink motion-safe:animate-hop dark:text-zinc-300" aria-hidden="true" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted dark:text-slate-400">Opening hours</p>
                <p className="mt-1 font-display text-3xl font-bold text-ink dark:text-white">{HOURS.openLabel}</p>
                <p className="mt-1 text-sm text-muted dark:text-slate-400">Every day of the week</p>
              </div>
              <div style={stagger(2, 150)} className={infoCard}>
                <LuSunset size={26} className="text-gold-ink dark:text-zinc-300" aria-hidden="true" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted dark:text-slate-400">Closing hours</p>
                <p className="mt-1 font-display text-3xl font-bold text-ink dark:text-white">{HOURS.closeLabel}</p>
                <p className="mt-1 text-sm text-muted dark:text-slate-400">Every day of the week</p>
              </div>
            </div>

            <div style={stagger(3, 150)} className={infoCard}>
              <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-ink dark:text-white">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300">
                  <LuSiren size={18} className="motion-safe:animate-siren" aria-hidden="true" />
                </span>
                {CONFIG.emergencyTitle}
              </h3>
              <p className="mt-3 text-sm text-muted dark:text-slate-300">{CONFIG.emergencyText}</p>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {SITE.phones.map((phone) => (
                  <li key={phone.href}>
                    <a href={phone.href} className="group/ph inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night">
                      <LuPhoneCall size={17} className="motion-safe:group-hover/ph:animate-wiggle" aria-hidden="true" />
                      {phone.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div style={stagger(4, 150)} className={infoCard}>
              <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-ink dark:text-white">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage text-gold-ink dark:bg-white/10 dark:text-zinc-200">
                  <LuCalendarOff size={18} aria-hidden="true" />
                </span>
                {CONFIG.eidTitle}
              </h3>
              <p className="mt-3 text-sm text-muted dark:text-slate-300">{CONFIG.eidText}</p>
              {EID_VACATION.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-ink dark:text-slate-200">
                  {EID_VACATION.map((v) => (
                    <li key={v.from} className="rounded-full bg-sage px-3 py-1 dark:bg-white/10">
                      {v.label}: {v.from} to {v.to}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </RevealGroup>
      </Container>
    </section>
  )
}
