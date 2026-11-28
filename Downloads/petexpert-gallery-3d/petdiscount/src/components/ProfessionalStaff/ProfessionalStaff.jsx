import { useState } from 'react'
import { LuAward, LuCalendarPlus, LuUser } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { useAppointment } from '../BookAppointment/BookAppointment'
import { STAFF } from '../../config/staff'
import { hideBroken } from '../../config/site'
import { stagger } from '../../hooks/useInView'

// The "Professional Staff" section. The people are listed in src/config/staff.js
// Its own motion (see "Staff motion" in src/index.css): photos are revealed by a curtain wipe,
// a heartbeat line draws itself under the title, and each card opens like a drawer on hover, focus or tap.
const CONFIG = {
  eyebrow: 'Our team',
  title: 'Professional Staff',
  subtitle: 'Experienced, caring specialists who treat every pet like family.',
  allLabel: 'All staff',
  bookLabel: 'Book',
  availableLabel: 'Available today',
}

const GROUPS = [CONFIG.allLabel, ...new Set(STAFF.map((s) => s.group))]

function StaffCard({ person, index, open, onToggle }) {
  const { openAppointment } = useAppointment()
  const { name, role, experience, specialties, available, photo } = person
  // Photos wipe in from the bottom, left to right; the text follows a moment later
  const wipeDelay = stagger(index, 110)
  const textDelay = { '--d': `${450 + Math.min(index, 8) * 110}ms` }

  return (
    <li data-open={open} className="group/card overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-shadow hover:shadow-lg dark:border-white/10 dark:bg-night-card dark:shadow-none">
      <div className="relative aspect-4/5 overflow-hidden bg-sage dark:bg-white/5">
        <div style={wipeDelay} className="staff-wipe absolute inset-0">
          <span className="absolute inset-0 flex items-center justify-center text-gold-ink/35 dark:text-white/20" aria-hidden="true">
            <LuUser size={64} />
          </span>
          <img src={photo} alt={`${name}, ${role}`} onError={hideBroken} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 motion-safe:group-hover/card:scale-105" />
        </div>

        {available && (
          <span style={textDelay} className="reveal-item absolute left-2.5 top-2.5 z-10 flex items-center gap-1.5 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-ink shadow-xs dark:bg-night/85 dark:text-white">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full rounded-full bg-emerald-500 opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>
            {CONFIG.availableLabel}
          </span>
        )}

        {/* Tap target that opens the card on phones and tablets (hover and keyboard focus open it too) */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={`${open ? 'Hide' : 'Show'} details for ${name}, ${role}`}
          className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-ink"
        />

        {/* Drawer: slides up over the photo */}
        <div className="absolute inset-x-0 bottom-0 z-20 translate-y-full bg-primary/92 p-3 text-white backdrop-blur-sm transition-transform duration-500 ease-out group-hover/card:translate-y-0 group-focus-within/card:translate-y-0 group-data-[open=true]/card:translate-y-0 motion-reduce:transition-none sm:p-4 dark:bg-night/92">
          <ul className="flex flex-wrap gap-1.5">
            {specialties.map((tag, i) => (
              <li
                key={tag}
                style={{ transitionDelay: `${150 + i * 90}ms` }}
                className="translate-y-2 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium opacity-0 transition-all duration-500 group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 group-data-[open=true]/card:translate-y-0 group-data-[open=true]/card:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none"
              >
                {tag}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={openAppointment}
            style={{ transitionDelay: `${150 + specialties.length * 90}ms` }}
            className="group/book mt-3 flex w-full translate-y-2 items-center justify-center gap-2 rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink opacity-0 transition-all duration-500 hover:bg-sage group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 group-data-[open=true]/card:translate-y-0 group-data-[open=true]/card:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night"
          >
            <LuCalendarPlus size={16} className="motion-safe:group-hover/book:animate-swing" aria-hidden="true" />
            {CONFIG.bookLabel}
            <span className="sr-only"> an appointment with {name}</span>
          </button>
        </div>
      </div>

      <div style={textDelay} className="reveal-item p-3 sm:p-4">
        <h3 className="font-display text-base font-semibold leading-snug text-ink sm:text-lg dark:text-white">{name}</h3>
        <span className="eyebrow-line mt-1.5 block h-0.5 w-8 bg-gold transition-all duration-500 group-hover/card:w-16 dark:bg-zinc-400" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-gold-ink dark:text-zinc-300">{role}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted dark:text-slate-400">
          <LuAward size={14} aria-hidden="true" />
          {experience}
        </p>
      </div>
    </li>
  )
}

export default function ProfessionalStaff() {
  const [group, setGroup] = useState(CONFIG.allLabel)
  const [openId, setOpenId] = useState(null)

  const people = group === CONFIG.allLabel ? STAFF : STAFF.filter((s) => s.group === group)

  const pick = (next) => {
    setGroup(next)
    setOpenId(null)
  }

  return (
    <section id="staff" className="bg-surface-2/60 py-14 sm:py-20 dark:bg-white/[0.03]">
      <Container>
        <RevealGroup className="text-center">
          <p style={stagger(0)} className="reveal-item flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-ink dark:font-medium dark:tracking-[0.2em] dark:text-zinc-400">
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
            {CONFIG.eyebrow}
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
          </p>
          <h2 style={stagger(1)} className="reveal-item mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl dark:text-white">{CONFIG.title}</h2>

          {/* Heartbeat line: draws itself once, a nod to veterinary care */}
          <svg viewBox="0 0 240 40" className="mx-auto mt-3 h-8 w-56 text-gold-ink dark:text-zinc-300" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path className="ecg-line" pathLength="1" d="M0 22 H66 L76 22 L84 8 L94 34 L104 3 L113 22 H146 L153 22 L159 15 L165 22 H240" />
          </svg>

          <p style={stagger(2)} className="reveal-item mx-auto mt-3 max-w-xl text-muted dark:text-slate-300">{CONFIG.subtitle}</p>

          {/* Filter tabs: scroll sideways on narrow screens */}
          <div style={stagger(3)} className="reveal-item -mx-4 mt-7 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul className="mx-auto flex w-max gap-2">
              {GROUPS.map((g) => {
                const active = g === group
                return (
                  <li key={g}>
                    <button
                      type="button"
                      onClick={() => pick(g)}
                      aria-pressed={active}
                      className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink ${
                        active
                          ? 'border-primary bg-primary text-white dark:border-zinc-200 dark:bg-zinc-200 dark:text-night'
                          : 'border-line bg-surface text-ink hover:border-gold hover:text-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300'
                      }`}
                    >
                      {g}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </RevealGroup>

        {/* key restarts the curtain wipe whenever the filter changes */}
        <RevealGroup as="ul" key={group} className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {people.map((person, i) => (
            <StaffCard key={person.id} person={person} index={i} open={openId === person.id} onToggle={() => setOpenId((id) => (id === person.id ? null : person.id))} />
          ))}
        </RevealGroup>
      </Container>
    </section>
  )
}
