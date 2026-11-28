import { useEffect, useId, useState } from 'react'
import { LuBuilding2, LuCalendarPlus, LuCheck, LuClock, LuCopy, LuExternalLink, LuMail, LuMap, LuMapPin, LuNavigation, LuPhoneCall } from 'react-icons/lu'
import { FaWhatsapp } from 'react-icons/fa6'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { useAppointment } from '../BookAppointment/BookAppointment'
import { BRANCHES, SITE, mapLink } from '../../config/site'
import { DHAKA_POINT, WORLD_DOTS } from '../../config/worldDots'
import useInView, { stagger } from '../../hooks/useInView'
import useMediaQuery from '../../hooks/useMediaQuery'

// "Our Clinics & Branches": clinic locations, branch details, contact information and a location map,
// over an animated dotted world map. The branches, phone numbers, hours and email come from src/config/site.js
// Motion (see "Branch motion" in src/index.css): a light scans across the world map, the view zooms toward Dhaka
// where the pin ripples, panels focus in from the sides, and the map shows a radar while it loads.
const CONFIG = {
  eyebrow: 'Find us',
  title: 'Our Clinics & Branches',
  subtitle: `${BRANCHES.length} branches in Mohammadpur, Dhaka. Choose a branch to see its details, contact numbers and map.`,
  copyLabel: 'Copy address',
  copiedLabel: 'Copied',
}

const directionsLink = (address) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
const embedLink = (address) => `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=16&output=embed`

const outlineButton =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300 dark:hover:text-white'
const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night dark:hover:from-white dark:hover:to-zinc-300'

// Dotted world map behind the section. Wide screens see the whole world; phones see Asia so Dhaka stays in view.
function WorldMapBackground({ pulseKey }) {
  const wide = useMediaQuery('(min-width: 768px)')
  const id = `br${useId().replace(/\W/g, '')}`

  return (
    <RevealGroup aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_85%,transparent)]">
      <svg viewBox={wide ? '0 16 1000 396' : '575 70 360 340'} preserveAspectRatio="xMidYMid meet" className="absolute inset-x-0 top-28 h-auto w-full sm:top-32 lg:top-6">
        <defs>
          <linearGradient id={`${id}-fade`}>
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id={`${id}-scan`} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="500">
            <rect className="br-scan" x="0" y="0" width="300" height="500" fill={`url(#${id}-fade)`} />
          </mask>
        </defs>

        {/* The whole map slowly zooms toward Dhaka */}
        <g className="br-zoom" style={{ transformOrigin: `${DHAKA_POINT.x}px ${DHAKA_POINT.y}px`, '--br-zoom': wide ? 1.4 : 1.15 }}>
          <path className="br-dots" d={WORLD_DOTS} />
          {/* The same dots again in the accent colour, only visible where the scanning band passes */}
          <g mask={`url(#${id}-scan)`}>
            <path className="br-dots-lit" d={WORLD_DOTS} />
          </g>

          {/* Dhaka pin: re-keyed so the ripples restart whenever another branch is chosen */}
          <g key={pulseKey} transform={`translate(${DHAKA_POINT.x} ${DHAKA_POINT.y})`}>
            {[0, 1, 2].map((i) => (
              <circle key={i} className="br-ripple" r="40" style={{ animationDelay: `${i * 1.1}s` }} />
            ))}
            <circle className="br-pin-ring" r="7.5" />
            <circle className="br-pin" r="3.6" />
          </g>
        </g>
      </svg>
    </RevealGroup>
  )
}

function Panel({ icon: Icon, title, side = 'left', index = 0, className = '', children }) {
  return (
    <section
      data-side={side}
      style={stagger(index, 150)}
      className={`br-focus min-w-0 rounded-2xl border border-line bg-surface/80 p-5 shadow-card backdrop-blur-[3px] sm:p-6 dark:border-white/10 dark:bg-night-card/80 dark:shadow-none ${className}`}
    >
      <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-ink dark:text-white">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage text-gold-ink dark:bg-white/10 dark:text-zinc-200">
          <Icon size={18} aria-hidden="true" />
        </span>
        {title}
      </h3>
      {children}
    </section>
  )
}

export default function BranchesMap() {
  const { openAppointment } = useAppointment()
  const [selectedId, setSelectedId] = useState(BRANCHES[0].id)
  const [loadedFor, setLoadedFor] = useState('') // id of the branch whose map has finished loading
  const [copied, setCopied] = useState(false)
  const [mapRef, mapSeen] = useInView() // the map only loads once it is near the screen

  const branch = BRANCHES.find((b) => b.id === selectedId) ?? BRANCHES[0]
  const mapLoaded = loadedFor === branch.id

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const choose = (id) => {
    setSelectedId(id)
    setCopied(false)
  }

  const copyAddress = () => {
    navigator.clipboard?.writeText(branch.address).then(() => setCopied(true)).catch(() => {})
  }

  const whatsapp = `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(`Hello Pet Expert, I would like to visit your ${branch.name}.`)}`

  return (
    <section id="branches" className="relative overflow-hidden py-14 sm:py-20">
      <WorldMapBackground pulseKey={branch.id} />

      <Container className="relative">
        <RevealGroup className="pb-20 text-center lg:pb-24">
          <p style={stagger(0)} className="reveal-item flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-ink dark:font-medium dark:tracking-[0.2em] dark:text-zinc-400">
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
            {CONFIG.eyebrow}
            <span className="eyebrow-line h-px w-8 shrink-0 bg-gold dark:bg-zinc-500" aria-hidden="true" />
          </p>
          <h2 style={stagger(1)} className="reveal-item mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl dark:text-white">{CONFIG.title}</h2>
          <p style={stagger(2)} className="reveal-item mx-auto mt-3 max-w-xl text-muted dark:text-slate-300">{CONFIG.subtitle}</p>
        </RevealGroup>

        <RevealGroup className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-stretch">
          <div className="flex min-w-0 flex-col gap-5">
            {/* 1. Clinic locations: pick a branch */}
            <Panel icon={LuBuilding2} title="Clinic Locations" index={0}>
              <ul className="mt-4 space-y-2.5">
                {BRANCHES.map((b, i) => {
                  const active = b.id === branch.id
                  return (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => choose(b.id)}
                        aria-pressed={active}
                        className={`relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink ${
                          active ? 'border-gold-ink bg-sage/70 shadow-md dark:border-zinc-300 dark:bg-white/10' : 'border-line bg-surface hover:border-gold dark:border-white/15 dark:bg-transparent dark:hover:border-zinc-400'
                        }`}
                      >
                        {active && <span className="br-bar absolute inset-y-2 left-0 w-1 rounded-full bg-gold-ink dark:bg-zinc-200" aria-hidden="true" />}
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-white dark:bg-zinc-200 dark:text-night">
                          {active ? <LuMapPin size={18} className="motion-safe:animate-hop" aria-hidden="true" /> : i + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display font-semibold text-ink dark:text-white">{b.name}</span>
                          <span className="block truncate text-sm text-muted dark:text-slate-400">{b.address}</span>
                        </span>
                        {active && <LuCheck size={20} className="shrink-0 text-gold-ink motion-safe:animate-check-pop dark:text-zinc-200" aria-hidden="true" />}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Panel>

            {/* 2. Branch details */}
            <Panel icon={LuMapPin} title="Branch Details" index={1}>
              <div key={branch.id} className="mt-4 space-y-4 motion-safe:animate-fade-in">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-slate-400">{branch.name}</p>
                  <p className="mt-1 flex items-start gap-2 text-ink dark:text-slate-200">
                    <LuMapPin size={18} className="mt-0.5 shrink-0 text-gold-ink dark:text-zinc-300" aria-hidden="true" />
                    <span>{branch.address}</span>
                  </p>
                  <button type="button" onClick={copyAddress} className="mt-2 inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-sm font-semibold text-gold-ink hover:underline focus-visible:outline-2 focus-visible:outline-gold-ink dark:text-zinc-300">
                    {copied ? <LuCheck size={16} className="motion-safe:animate-check-pop" aria-hidden="true" /> : <LuCopy size={16} aria-hidden="true" />}
                    <span aria-live="polite">{copied ? CONFIG.copiedLabel : CONFIG.copyLabel}</span>
                  </button>
                </div>
                <div className="flex items-start gap-2 text-ink dark:text-slate-200">
                  <LuClock size={18} className="mt-0.5 shrink-0 text-gold-ink dark:text-zinc-300" aria-hidden="true" />
                  <p>
                    {SITE.hours.map((h) => (
                      <span key={h} className="block">{h}</span>
                    ))}
                  </p>
                </div>
              </div>
            </Panel>

            {/* 3. Contact information */}
            <Panel icon={LuPhoneCall} title="Contact Information" index={2}>
              <div key={branch.id} className="mt-4 motion-safe:animate-fade-in">
                <ul className="grid gap-2 sm:grid-cols-2">
                  {branch.phones.map((phone) => (
                    <li key={phone.href}>
                      <a href={phone.href} className="group/ph flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-gold hover:text-gold-ink dark:border-white/15 dark:bg-transparent dark:text-slate-200 dark:hover:border-zinc-300">
                        <LuPhoneCall size={18} className="shrink-0 text-gold-ink motion-safe:group-hover/ph:animate-wiggle dark:text-zinc-300" aria-hidden="true" />
                        {phone.label}
                      </a>
                    </li>
                  ))}
                  <li className="sm:col-span-2">
                    <a href={`mailto:${SITE.email}`} className="group/ph flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-gold hover:text-gold-ink dark:border-white/15 dark:bg-transparent dark:text-slate-200 dark:hover:border-zinc-300">
                      <LuMail size={18} className="shrink-0 text-gold-ink motion-safe:group-hover/ph:animate-swing dark:text-zinc-300" aria-hidden="true" />
                      <span className="break-all">{SITE.email}</span>
                    </a>
                  </li>
                </ul>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button type="button" onClick={openAppointment} className={`group/book ${primaryButton}`}>
                    <LuCalendarPlus size={18} className="motion-safe:group-hover/book:animate-swing" aria-hidden="true" />
                    Book Appointment
                  </button>
                  <a href={whatsapp} target="_blank" rel="noreferrer" className="group/wa inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700">
                    <FaWhatsapp size={18} className="motion-safe:group-hover/wa:animate-wiggle" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </Panel>
          </div>

          {/* 4. Location map */}
          <Panel icon={LuMap} title="Location Map" side="right" index={1} className="flex flex-col">
            <div ref={mapRef} className="relative mt-4 aspect-4/3 min-h-72 flex-1 overflow-hidden rounded-xl bg-sage lg:aspect-auto dark:bg-night">
              {mapSeen && (
                <iframe
                  key={branch.id}
                  src={embedLink(branch.address)}
                  title={`Map of the ${branch.name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  onLoad={() => setLoadedFor(branch.id)}
                  className="absolute inset-0 size-full border-0 dark:[filter:invert(92%)_hue-rotate(180deg)_contrast(0.9)]"
                />
              )}

              {/* Radar shown while the map loads */}
              <div className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-sage px-6 text-center transition-opacity duration-700 dark:bg-night ${mapLoaded ? 'pointer-events-none opacity-0' : 'opacity-100'}`} aria-hidden={mapLoaded}>
                <span className="relative flex size-24 items-center justify-center">
                  <span className="br-radar absolute inset-0 rounded-full" />
                  <span className="absolute inset-3 rounded-full border border-gold-ink/40 dark:border-zinc-300/40" />
                  <LuMapPin size={30} className="br-pinbounce relative text-gold-ink dark:text-zinc-200" />
                </span>
                <p className="text-sm font-medium text-ink dark:text-slate-200">Locating {branch.name}…</p>
              </div>

              {/* Corner brackets draw in around the map */}
              {['left-2 top-2 border-l-2 border-t-2', 'right-2 top-2 border-r-2 border-t-2', 'bottom-2 left-2 border-b-2 border-l-2', 'bottom-2 right-2 border-b-2 border-r-2'].map((pos) => (
                <span key={pos} className={`br-bracket pointer-events-none absolute z-20 size-6 border-gold-ink dark:border-zinc-200 ${pos}`} aria-hidden="true" />
              ))}
            </div>

            <div key={branch.id} className="mt-4 flex flex-wrap items-center justify-between gap-3 motion-safe:animate-fade-in">
              <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-ink dark:text-slate-200">
                <LuMapPin size={16} className="shrink-0 text-gold-ink dark:text-zinc-300" aria-hidden="true" />
                <span className="truncate">{branch.name}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <a href={directionsLink(branch.address)} target="_blank" rel="noreferrer" className={`group/dir ${outlineButton}`}>
                  <LuNavigation size={16} className="motion-safe:group-hover/dir:animate-hop" aria-hidden="true" />
                  Get directions
                </a>
                <a href={mapLink(branch.address)} target="_blank" rel="noreferrer" className={outlineButton}>
                  <LuExternalLink size={16} aria-hidden="true" />
                  Open in Google Maps
                </a>
              </div>
            </div>
          </Panel>
        </RevealGroup>
      </Container>
    </section>
  )
}
