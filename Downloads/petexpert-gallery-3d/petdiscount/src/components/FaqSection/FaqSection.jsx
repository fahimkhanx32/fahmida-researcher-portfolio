import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LuCalendarPlus, LuCircleHelp, LuLayoutGrid, LuMessageCircle, LuMessageCircleQuestion, LuPawPrint, LuPhoneCall, LuPlus, LuSearch, LuSearchX, LuX } from 'react-icons/lu'
import { FaWhatsapp } from 'react-icons/fa6'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { useAppointment } from '../BookAppointment/BookAppointment'
import { FAQ_GROUPS } from '../../config/faqs'
import { HOURS } from '../../config/hours'
import { SITE } from '../../config/site'
import { stagger } from '../../hooks/useInView'

// "Frequently Asked Questions": search, four question groups and an accordion. The questions are in src/config/faqs.js
// Motion (see "FAQ motion" in src/index.css): question marks, chat bubbles and paws float up behind the section, and
// opening a question shows a short "typing" indicator before the answer appears, like a reply in a chat.
const CONFIG = {
  eyebrow: 'Got questions?',
  title: 'Frequently Asked Questions',
  subtitle: 'Quick answers about visiting us, your pet’s health and shopping with us.',
  searchLabel: 'Search the questions',
  searchPlaceholder: 'Search questions…',
  allLabel: 'All',
  helpTitle: 'Still have questions?',
  helpText: 'Our team is happy to help. Call, message us on WhatsApp, or book a visit.',
}

const ALL = 'all'

// Things drifting up behind the section: glyph (a "?" or an icon), position, size and timing
const FLOATERS = [
  { char: '?', left: '5%', top: '70%', size: 64, dur: '11s', delay: '0s', rot: '-10deg', hideSmall: false },
  { Icon: LuMessageCircle, left: '90%', top: '14%', size: 38, dur: '10s', delay: '-4s', rot: '8deg', hideSmall: false },
  { char: '?', left: '82%', top: '66%', size: 84, dur: '13s', delay: '-7s', rot: '12deg', hideSmall: true },
  { Icon: LuPawPrint, left: '16%', top: '12%', size: 28, dur: '9s', delay: '-3s', rot: '-12deg', hideSmall: true },
  { Icon: LuCircleHelp, left: '44%', top: '88%', size: 34, dur: '12s', delay: '-6s', rot: '6deg', hideSmall: false },
  { char: '?', left: '60%', top: '6%', size: 52, dur: '10.5s', delay: '-9s', rot: '-6deg', hideSmall: true },
  { Icon: LuMessageCircleQuestion, left: '28%', top: '46%', size: 30, dur: '14s', delay: '-2s', rot: '10deg', hideSmall: true },
]

function FaqBackground() {
  return (
    <RevealGroup aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="faq-glow absolute inset-0" />
      {FLOATERS.map(({ char, Icon, left, top, size, dur, delay, rot, hideSmall }, i) => {
        const style = { left, top, '--dur': dur, '--dl': delay, '--r': rot }
        return Icon ? (
          <Icon key={i} size={size} className={`faq-float absolute ${hideSmall ? 'hidden sm:block' : ''}`} style={style} />
        ) : (
          <span key={i} className={`faq-float absolute font-display font-bold leading-none ${hideSmall ? 'hidden sm:block' : ''}`} style={{ ...style, fontSize: size }}>
            {char}
          </span>
        )
      })}
    </RevealGroup>
  )
}

const linkClass = 'mt-2 inline-block text-sm font-semibold text-gold-ink hover:underline focus-visible:outline-2 focus-visible:outline-gold-ink dark:text-zinc-300'

// Other pages open through the router (no page reload); "#section" links scroll within this page
function AnswerLink({ to, children }) {
  return to.startsWith('/') ? (
    <Link to={to} className={linkClass}>
      {children} →
    </Link>
  ) : (
    <a href={to} className={linkClass}>
      {children} →
    </a>
  )
}

const pillBase = 'inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink'

export default function FaqSection() {
  const { openAppointment } = useAppointment()
  const [group, setGroup] = useState(FAQ_GROUPS[0].id) // starts on the first group so the list is short; "All" shows everything
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState(null)

  const term = query.trim().toLowerCase()
  // Every question, tagged with its group and a stable id
  const all = FAQ_GROUPS.flatMap((g) => g.items.map((item, i) => ({ ...item, groupId: g.id, id: `${g.id}-${i}` })))
  const matching = all.filter((f) => !term || `${f.q} ${f.a}`.toLowerCase().includes(term))
  const visible = group === ALL ? matching : matching.filter((f) => f.groupId === group)
  const countFor = (id) => (id === ALL ? matching.length : matching.filter((f) => f.groupId === id).length)

  const pickGroup = (id) => {
    setGroup(id)
    setOpenId(null)
  }
  const onSearch = (e) => {
    setQuery(e.target.value)
    setOpenId(null)
    if (e.target.value.trim()) setGroup(ALL) // searching looks through every group
  }
  const reset = () => {
    setQuery('')
    setGroup(ALL)
    setOpenId(null)
  }

  const whatsapp = `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent('Hello Pet Expert, I have a question.')}`

  return (
    <section id="faq" className="relative overflow-hidden bg-surface-2/60 py-14 sm:py-20 dark:bg-white/[0.03]">
      <FaqBackground />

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

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-8">
          <div className="min-w-0">
            <RevealGroup>
              {/* Search */}
              <div style={stagger(0)} className="reveal-item relative">
                <label htmlFor="faq-search" className="sr-only">{CONFIG.searchLabel}</label>
                <LuSearch size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted dark:text-slate-400" aria-hidden="true" />
                <input
                  id="faq-search"
                  type="search"
                  value={query}
                  onChange={onSearch}
                  placeholder={CONFIG.searchPlaceholder}
                  autoComplete="off"
                  className="h-12 w-full rounded-full border border-line bg-surface pl-12 pr-12 text-[0.95rem] text-ink shadow-xs outline-hidden placeholder:text-slate-400 focus:border-gold-ink focus:ring-2 focus:ring-gold/40 dark:border-white/20 dark:bg-night-card dark:text-white dark:focus:border-zinc-300 dark:focus:ring-zinc-300/25 [&::-webkit-search-cancel-button]:appearance-none"
                />
                {query && (
                  <button type="button" onClick={() => { setQuery(''); setOpenId(null) }} aria-label="Clear search" className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-sage/70 focus-visible:outline-2 focus-visible:outline-gold-ink dark:text-slate-400 dark:hover:bg-white/10">
                    <LuX size={18} aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Group tabs: scroll sideways on narrow screens */}
              <div style={stagger(1)} className="reveal-item -mx-4 mt-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
                  {[{ id: ALL, label: CONFIG.allLabel, icon: LuLayoutGrid }, ...FAQ_GROUPS].map(({ id, label, icon: Icon }) => {
                    const active = group === id
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => pickGroup(id)}
                          aria-pressed={active}
                          className={`${pillBase} ${active ? 'border-primary bg-primary text-white dark:border-zinc-200 dark:bg-zinc-200 dark:text-night' : 'border-line bg-surface text-ink hover:border-gold hover:text-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300'}`}
                        >
                          <Icon size={16} aria-hidden="true" />
                          {label}
                          <span className={`rounded-full px-2 text-xs ${active ? 'bg-white/20 dark:bg-night/15' : 'bg-sage text-ink dark:bg-white/10 dark:text-slate-200'}`}>{countFor(id)}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </RevealGroup>

            {visible.length === 0 ? (
              <div role="status" className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface/80 px-6 py-12 text-center dark:border-white/20 dark:bg-night-card/80">
                <LuSearchX size={34} className="text-gold-ink dark:text-zinc-300" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-semibold text-ink dark:text-white">No question matches your search</p>
                <p className="mt-1 max-w-md text-sm text-muted dark:text-slate-400">Try different words, or ask our team directly. We are happy to help.</p>
                <button type="button" onClick={reset} className={`${pillBase} mt-4 border-line bg-surface text-ink hover:border-gold hover:text-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white`}>
                  Clear search
                </button>
              </div>
            ) : (
              // key restarts the entrance whenever the list changes (group or search)
              <RevealGroup as="ul" key={`${group}|${term}`} className="mt-5 space-y-3">
                {visible.map((f, i) => {
                  const open = openId === f.id
                  return (
                    <li key={f.id} style={stagger(i, 70)} className={`reveal-item rounded-2xl border bg-surface/90 shadow-card backdrop-blur-[3px] transition-colors dark:bg-night-card/90 dark:shadow-none ${open ? 'border-gold-ink dark:border-zinc-300' : 'border-line dark:border-white/10'}`}>
                      <h3>
                        <button
                          type="button"
                          id={`${f.id}-q`}
                          aria-expanded={open}
                          aria-controls={`${f.id}-a`}
                          onClick={() => setOpenId(open ? null : f.id)}
                          className="group/q flex w-full items-center gap-3 rounded-2xl p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-ink sm:gap-4 sm:p-5"
                        >
                          <span className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${open ? 'bg-primary text-white dark:bg-zinc-200 dark:text-night' : 'bg-sage text-gold-ink dark:bg-white/10 dark:text-zinc-200'}`}>
                            <LuCircleHelp size={19} className={open ? 'motion-safe:animate-hop' : 'motion-safe:group-hover/q:animate-wiggle'} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1 font-display text-base font-semibold text-ink sm:text-lg dark:text-white">{f.q}</span>
                          <LuPlus size={22} className={`shrink-0 text-gold-ink transition-transform duration-300 dark:text-zinc-300 ${open ? 'rotate-45' : ''}`} aria-hidden="true" />
                        </button>
                      </h3>

                      {/* The answer opens smoothly; a short "typing" indicator plays first, like a chat reply */}
                      <div id={`${f.id}-a`} role="region" aria-labelledby={`${f.id}-q`} data-open={open} inert={!open} className={`faq-answer grid transition-[grid-template-rows] duration-500 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                        <div className="overflow-hidden">
                          <div className="relative px-4 pb-5 sm:pl-[4.25rem] sm:pr-5">
                            <span className="faq-dots absolute left-4 top-1 flex items-center gap-1.5 text-gold-ink sm:left-[4.25rem]" aria-hidden="true">
                              <i /><i /><i />
                            </span>
                            <div className="faq-text text-muted dark:text-slate-300">
                              <p>{f.a}</p>
                              {f.link && <AnswerLink to={f.link.to}>{f.link.label}</AnswerLink>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </RevealGroup>
            )}
          </div>

          {/* Still have questions? */}
          <RevealGroup className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <aside data-reveal="pop" style={stagger(1, 150)} className="reveal-item rounded-2xl border border-line bg-surface/90 p-6 shadow-card backdrop-blur-[3px] dark:border-white/10 dark:bg-night-card/90 dark:shadow-none">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary text-white dark:bg-zinc-200 dark:text-night">
                <LuMessageCircleQuestion size={24} className="intro-wiggle" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink dark:text-white">{CONFIG.helpTitle}</h3>
              <p className="mt-2 text-sm text-muted dark:text-slate-300">{CONFIG.helpText}</p>

              <div className="mt-5 flex flex-col gap-2.5">
                <button type="button" onClick={openAppointment} className="group/book inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night">
                  <LuCalendarPlus size={18} className="motion-safe:group-hover/book:animate-swing" aria-hidden="true" />
                  Book Appointment
                </button>
                <a href={whatsapp} target="_blank" rel="noreferrer" className="group/wa inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700">
                  <FaWhatsapp size={18} className="motion-safe:group-hover/wa:animate-wiggle" aria-hidden="true" />
                  WhatsApp us
                </a>
                {SITE.phones.map((phone) => (
                  <a key={phone.href} href={phone.href} className="group/ph inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300">
                    <LuPhoneCall size={17} className="motion-safe:group-hover/ph:animate-wiggle" aria-hidden="true" />
                    {phone.label}
                  </a>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted dark:text-slate-400">
                Open every day, {HOURS.openLabel} – {HOURS.closeLabel}.
              </p>
            </aside>
          </RevealGroup>
        </div>
      </Container>
    </section>
  )
}
