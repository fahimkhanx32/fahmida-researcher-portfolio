import { useState } from 'react'
import { LuArrowRight, LuCat, LuChevronUp, LuDog, LuHeart, LuHousePlus, LuRabbit, LuSearch, LuSearchX, LuX } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { stagger } from '../../hooks/useInView'
import { ADOPT_CATEGORIES, ADOPT_FILTERS, PETS, ageGroup, ageLabel } from '../../config/adoption'
import { hideBroken } from '../../config/site'

// Find-my-match filters, adoption categories and the pet cards.
// The pets, categories and filter choices are listed in src/config/adoption.js
const CONFIG = {
  title: 'Adopt a Pet',
  subtitle: 'Tell us what suits your home and we will show the pets that match.',
  findButton: 'Find My Match',
  categoriesTitle: 'Adoption Categories',
  petsTitle: 'Meet Our Friends',
  viewAll: 'View all pets',
  showFewer: 'Show fewer',
  initialCount: 5,
  emptyTitle: 'No pets match these filters yet',
  emptyHint: 'Try a different age, size or branch, or clear the filters to see every pet.',
}

const emptyFilters = { type: '', age: '', size: '', location: '' }
const typeIcon = { Dog: LuDog, Cat: LuCat, 'Small pet': LuRabbit }

const selectClass =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[0.95rem] text-ink outline-hidden transition-colors focus:border-gold-ink focus:ring-2 focus:ring-gold/40 dark:border-white/20 dark:bg-night dark:text-white dark:focus:border-zinc-300 dark:focus:ring-zinc-300/25'

const pillButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300 dark:hover:text-white'

function PetCard({ pet, index }) {
  const [liked, setLiked] = useState(false)
  const Icon = typeIcon[pet.type] ?? LuDog
  return (
    <li style={stagger(index)} className="reveal-item group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-shadow hover:shadow-lg dark:border-white/10 dark:bg-night-card dark:shadow-none">
      <div className="relative aspect-4/3 bg-sage dark:bg-white/5">
        <span className="absolute inset-0 flex items-center justify-center text-gold-ink/35 dark:text-white/20" aria-hidden="true">
          <Icon size={56} />
        </span>
        <img src={pet.image} alt={`${pet.name}, ${pet.breed}`} onError={hideBroken} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        <button
          type="button"
          onClick={() => setLiked((v) => !v)}
          aria-pressed={liked}
          aria-label={liked ? `Remove ${pet.name} from favourites` : `Add ${pet.name} to favourites`}
          className="absolute right-2.5 top-2.5 flex size-10 items-center justify-center rounded-xl bg-surface/90 text-ink shadow-xs transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-gold-ink dark:bg-night/80 dark:text-white dark:hover:text-red-400"
        >
          <LuHeart size={20} className={liked ? 'fill-red-600 text-red-600 motion-safe:animate-heart-pop dark:fill-red-400 dark:text-red-400' : ''} aria-hidden="true" />
        </button>
      </div>
      <div className="p-4">
        <h4 className="font-display text-lg font-semibold text-ink dark:text-white">{pet.name}</h4>
        <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-medium text-ink dark:text-slate-200">
          <span className="rounded-full bg-sage px-2.5 py-1 dark:bg-white/10">{ageLabel(pet.ageMonths)}</span>
          <span className="rounded-full bg-sage px-2.5 py-1 dark:bg-white/10">{pet.gender}</span>
        </p>
        <p className="mt-2 text-sm text-muted dark:text-slate-400">{pet.breed}</p>
      </div>
    </li>
  )
}

export default function Adoption() {
  const [draft, setDraft] = useState(emptyFilters) // what the selects show
  const [applied, setApplied] = useState(emptyFilters) // what the pet list uses (after Find My Match)
  const [category, setCategory] = useState(null)
  const [expanded, setExpanded] = useState(false)

  const activeCategory = ADOPT_CATEGORIES.find((c) => c.id === category)
  const filtersOn = Object.values(applied).some(Boolean) || Boolean(category)

  const matches = PETS.filter(
    (pet) =>
      (!activeCategory || activeCategory.match(pet)) &&
      (!applied.type || pet.type === applied.type) &&
      (!applied.age || ageGroup(pet.ageMonths) === applied.age) &&
      (!applied.size || pet.size === applied.size) &&
      (!applied.location || pet.location === applied.location),
  )
  const visible = expanded || filtersOn ? matches : matches.slice(0, CONFIG.initialCount)
  const canExpand = !filtersOn && matches.length > CONFIG.initialCount

  const scrollToPets = () => document.getElementById('meet-our-friends')?.scrollIntoView({ block: 'start' })

  const onFind = (e) => {
    e.preventDefault()
    setApplied(draft)
    scrollToPets()
  }
  const clearAll = () => {
    setDraft(emptyFilters)
    setApplied(emptyFilters)
    setCategory(null)
  }
  const pickCategory = (id) => {
    setCategory((current) => (current === id ? null : id))
    scrollToPets()
  }

  return (
    <section id="adoption" className="bg-surface-2/60 py-14 sm:py-20 dark:bg-white/[0.03]">
      <Container>
        <RevealGroup className="flex items-center gap-3 sm:gap-4">
          <span style={stagger(0)} className="reveal-item flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:size-14 dark:bg-zinc-200 dark:text-night">
            <LuHousePlus size={26} className="intro-hop" aria-hidden="true" />
          </span>
          <div style={stagger(1)} className="reveal-item">
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-4xl dark:text-white">{CONFIG.title}</h2>
            <p className="text-sm text-muted sm:text-base dark:text-slate-400">{CONFIG.subtitle}</p>
          </div>
        </RevealGroup>

        {/* Find my match */}
        <RevealGroup className="mt-8">
        <form onSubmit={onFind} className="reveal-item grid grid-cols-2 gap-3 rounded-3xl border border-line bg-surface p-4 shadow-card sm:gap-4 sm:p-6 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end dark:border-white/10 dark:bg-night-card dark:shadow-none">
          {ADOPT_FILTERS.map(({ key, label, any, options }) => (
            <div key={key} className="flex flex-col gap-1.5">
              <label htmlFor={`adopt-${key}`} className="text-sm font-medium text-ink dark:text-slate-200">
                {label}
              </label>
              <select id={`adopt-${key}`} className={selectClass} value={draft[key]} onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}>
                <option value="">{any}</option>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
          ))}
          <button
            type="submit"
            className="group/find flex h-[2.8rem] items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink col-span-2 lg:col-span-1 dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night dark:hover:from-white dark:hover:to-zinc-300"
          >
            <LuSearch size={18} className="motion-safe:group-hover/find:animate-swing" aria-hidden="true" />
            {CONFIG.findButton}
          </button>
        </form>
        </RevealGroup>

        {/* Categories */}
        <h3 className="mt-12 font-display text-2xl font-semibold text-ink dark:text-white">{CONFIG.categoriesTitle}</h3>
        <RevealGroup as="ul" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {ADOPT_CATEGORIES.map(({ id, title, count, icon: Icon, image, tone }, i) => {
            const active = category === id
            return (
              <li key={id} data-reveal="pop" style={stagger(i)} className="reveal-item">
                <button
                  type="button"
                  onClick={() => pickCategory(id)}
                  aria-pressed={active}
                  className={`group flex h-full w-full flex-col items-center rounded-3xl px-3 pb-4 pt-5 text-center transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border ${tone} ${
                    active ? 'ring-2 ring-gold-ink dark:border-zinc-300 dark:ring-zinc-300/40' : 'ring-1 ring-line dark:border-white/10 dark:ring-0'
                  }`}
                >
                  <span className="relative flex size-20 items-center justify-center text-gold-ink dark:text-zinc-300 sm:size-24">
                    <Icon size={54} className="motion-safe:group-hover:animate-hop" aria-hidden="true" />
                    <img src={image} alt="" onError={hideBroken} loading="lazy" className="absolute inset-0 size-full bg-transparent object-contain" />
                  </span>
                  <span className="mt-2 font-display text-lg font-semibold text-ink dark:text-white">{title}</span>
                  <span className="text-sm text-muted dark:text-slate-400">{count}</span>
                </button>
              </li>
            )
          })}
        </RevealGroup>

        {/* Pets */}
        <div id="meet-our-friends" className="mt-14 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink dark:text-white">
              {CONFIG.petsTitle}
              <LuHeart size={22} className="text-gold-ink dark:text-zinc-300" aria-hidden="true" />
            </h3>
            {canExpand && (
              <button type="button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} className={pillButton}>
                {expanded ? CONFIG.showFewer : CONFIG.viewAll}
                {expanded ? <LuChevronUp size={18} aria-hidden="true" /> : <LuArrowRight size={18} aria-hidden="true" />}
              </button>
            )}
          </div>

          {filtersOn && (
            <p role="status" className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted dark:text-slate-400">
              Showing {matches.length} {matches.length === 1 ? 'pet' : 'pets'}
              {activeCategory && <span className="rounded-full bg-sage px-3 py-1 font-semibold text-ink dark:bg-white/10 dark:text-white">{activeCategory.title}</span>}
              <button type="button" onClick={clearAll} className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-gold-ink hover:underline focus-visible:outline-2 focus-visible:outline-gold-ink dark:text-zinc-300">
                <LuX size={14} aria-hidden="true" />
                Clear filters
              </button>
            </p>
          )}

          {matches.length === 0 ? (
            <div role="status" className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-12 text-center dark:border-white/20">
              <LuSearchX size={34} className="text-gold-ink dark:text-zinc-300" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold text-ink dark:text-white">{CONFIG.emptyTitle}</p>
              <p className="mt-1 max-w-md text-sm text-muted dark:text-slate-400">{CONFIG.emptyHint}</p>
              <button type="button" onClick={clearAll} className={`${pillButton} mt-4`}>
                Clear filters
              </button>
            </div>
          ) : (
            <RevealGroup as="ul" key={`${category}|${Object.values(applied).join('|')}`} className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
              {visible.map((pet, i) => (
                <PetCard key={pet.id} pet={pet} index={i} />
              ))}
            </RevealGroup>
          )}
        </div>
      </Container>
    </section>
  )
}
