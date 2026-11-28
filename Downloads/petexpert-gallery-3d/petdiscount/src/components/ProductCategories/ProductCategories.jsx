import { useRef, useState, useSyncExternalStore } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { A11y, Keyboard } from 'swiper/modules'
import 'swiper/css'
import { LuChevronLeft, LuChevronRight, LuLayoutGrid, LuPawPrint, LuSearch, LuSearchX, LuX } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { stagger } from '../../hooks/useInView'
import { CATEGORIES } from '../../config/shop'
import { hideBroken } from '../../config/site'

// Text and carousel settings for the "Product Categories" section.
// The categories themselves are listed in src/config/shop.js
const CONFIG = {
  title: 'Product Categories',
  subtitle: 'Shop by categories',
  searchLabel: 'Search product categories',
  searchPlaceholder: 'Search product category here…',
  searchPlaceholderShort: 'Search categories…', // used on phones, where the long text would be cut off
  searchButton: 'Search',
  viewAll: 'View All Categories',
  viewAllShort: 'View all',
  showLess: 'Show carousel',
  emptyTitle: 'No category matches your search',
  emptyHint: 'Check the spelling or clear the search to see every category.',
  // How many cards show at each screen width (the number after a point means a peek of the next card)
  breakpoints: {
    0: { slidesPerView: 1.35, spaceBetween: 12 },
    480: { slidesPerView: 2.15, spaceBetween: 14 },
    640: { slidesPerView: 3, spaceBetween: 16 },
    1024: { slidesPerView: 4, spaceBetween: 16 },
    1280: { slidesPerView: 6, spaceBetween: 18 },
  },
}

// true when the screen is at least 640px wide (re-checked when the window is resized)
const subscribeWide = (callback) => {
  const media = window.matchMedia('(min-width: 640px)')
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}
const useIsWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia('(min-width: 640px)').matches, () => true)

const pillButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300 dark:hover:text-white'

const arrowButton =
  'absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-md transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-gold-ink disabled:pointer-events-none disabled:opacity-0 dark:border-white/20 dark:bg-night-card dark:text-white dark:hover:border-zinc-300'

function CategoryCard({ category, active, onSelect }) {
  const { title, tagline, icon: Icon, image } = category
  return (
    <button
      type="button"
      onClick={() => onSelect(category.id)}
      aria-pressed={active}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-surface text-left shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-night-card dark:shadow-none ${
        active ? 'border-gold-ink ring-2 ring-gold/50 dark:border-zinc-300 dark:ring-zinc-300/30' : 'border-line dark:border-white/10'
      }`}
    >
      <span className="relative block aspect-4/3 bg-sage dark:bg-white/5">
        <span className="absolute inset-0 flex items-center justify-center text-gold-ink/35 dark:text-white/20" aria-hidden="true">
          <Icon size={56} />
        </span>
        <img src={image} alt="" onError={hideBroken} loading="lazy" className="absolute inset-0 size-full object-contain p-4 transition-transform duration-500 motion-safe:group-hover:scale-105" />
      </span>
      <span className="flex flex-1 flex-col px-4 pb-4 pt-3">
        <Icon size={22} className="text-gold-ink motion-safe:group-hover:animate-wiggle dark:text-zinc-300" aria-hidden="true" />
        <span className="mt-1.5 font-display text-lg font-semibold text-ink dark:text-white">{title}</span>
        <span className="text-sm text-muted dark:text-slate-400">{tagline}</span>
      </span>
    </button>
  )
}

// activeCategory / onSelectCategory let the products below filter by the chosen card.
export default function ProductCategories({ activeCategory, onSelectCategory }) {
  const swiperRef = useRef(null)
  const isWide = useIsWide()
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [nav, setNav] = useState({ canPrev: false, canNext: false, locked: true })

  const term = query.trim().toLowerCase()
  const visible = term ? CATEGORIES.filter((c) => `${c.title} ${c.tagline}`.toLowerCase().includes(term)) : CATEGORIES

  const syncNav = (swiper) => setNav({ canPrev: !swiper.isBeginning, canNext: !swiper.isEnd, locked: swiper.isLocked })
  const select = (id) => onSelectCategory(activeCategory === id ? null : id)

  return (
    <section id="categories" className="py-14 sm:py-20">
      <Container>
        <RevealGroup className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-8">
          {/* Title */}
          <div style={stagger(0)} className="reveal-item flex items-center gap-3 sm:gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:size-14 dark:bg-zinc-200 dark:text-night">
              <LuPawPrint size={26} className="intro-wiggle" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink sm:text-4xl dark:text-white">{CONFIG.title}</h2>
              <p className="text-sm text-muted sm:text-base dark:text-slate-400">{CONFIG.subtitle}</p>
            </div>
          </div>

          {/* Search: magnifier icon in the field and a Search button with icon + label */}
          <form
            role="search"
            style={stagger(1)}
            onSubmit={(e) => e.preventDefault()}
            className="reveal-item col-span-2 row-start-2 flex w-full items-center gap-1 rounded-full border border-line bg-surface p-1 shadow-xs focus-within:border-gold-ink focus-within:ring-2 focus-within:ring-gold/40 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mx-auto lg:max-w-xl dark:border-white/20 dark:bg-night-card dark:focus-within:border-zinc-300 dark:focus-within:ring-zinc-300/25"
          >
            <label htmlFor="category-search" className="sr-only">
              {CONFIG.searchLabel}
            </label>
            <LuSearch size={20} className="ml-3 shrink-0 text-muted dark:text-slate-400" aria-hidden="true" />
            <input
              id="category-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isWide ? CONFIG.searchPlaceholder : CONFIG.searchPlaceholderShort}
              autoComplete="off"
              className="h-10 min-w-0 flex-1 bg-transparent px-2 text-[0.95rem] text-ink outline-hidden placeholder:text-slate-400 dark:text-white [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-sage/70 focus-visible:outline-2 focus-visible:outline-gold-ink dark:text-slate-400 dark:hover:bg-white/10">
                <LuX size={18} aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              className="group/search flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night dark:hover:from-white dark:hover:to-zinc-300"
            >
              <LuSearch size={18} className="motion-safe:group-hover/search:animate-swing" aria-hidden="true" />
              {CONFIG.searchButton}
            </button>
          </form>

          {/* View all: swaps the carousel for a grid of every category */}
          <button type="button" style={stagger(2)} onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className={`${pillButton} reveal-item col-start-2 row-start-1 lg:col-start-3`}>
            <LuLayoutGrid size={18} aria-hidden="true" />
            <span className="sm:hidden">{showAll ? 'Carousel' : CONFIG.viewAllShort}</span>
            <span className="hidden sm:inline">{showAll ? CONFIG.showLess : CONFIG.viewAll}</span>
          </button>
        </RevealGroup>

        {visible.length === 0 ? (
          <div role="status" className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-12 text-center dark:border-white/20">
            <LuSearchX size={34} className="text-gold-ink dark:text-zinc-300" aria-hidden="true" />
            <p className="mt-3 font-display text-lg font-semibold text-ink dark:text-white">{CONFIG.emptyTitle}</p>
            <p className="mt-1 text-sm text-muted dark:text-slate-400">{CONFIG.emptyHint}</p>
            <button type="button" onClick={() => setQuery('')} className={`${pillButton} mt-4`}>
              Clear search
            </button>
          </div>
        ) : showAll ? (
          <RevealGroup as="ul" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
            {visible.map((category, i) => (
              <li key={category.id} data-reveal="pop" style={stagger(i)} className="reveal-item">
                <CategoryCard category={category} active={activeCategory === category.id} onSelect={select} />
              </li>
            ))}
          </RevealGroup>
        ) : (
          <RevealGroup className="relative mt-6">
            {/* key remounts the carousel when the search result changes, so it starts from the first card */}
            <Swiper
              key={visible.map((c) => c.id).join('-')}
              modules={[A11y, Keyboard]}
              keyboard
              breakpoints={CONFIG.breakpoints}
              onSwiper={(swiper) => {
                swiperRef.current = swiper
                syncNav(swiper)
              }}
              onSlideChange={syncNav}
              onResize={syncNav}
              onBreakpoint={syncNav}
              onLock={syncNav}
              onUnlock={syncNav}
              className="py-3"
            >
              {visible.map((category, i) => (
                <SwiperSlide key={category.id} data-reveal="pop" style={stagger(i)} className="reveal-item h-auto!">
                  <CategoryCard category={category} active={activeCategory === category.id} onSelect={select} />
                </SwiperSlide>
              ))}
            </Swiper>

            {!nav.locked && (
              <>
                <button type="button" onClick={() => swiperRef.current?.slidePrev()} disabled={!nav.canPrev} aria-label="Previous categories" className={`${arrowButton} -left-2 lg:-left-4`}>
                  <LuChevronLeft size={22} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => swiperRef.current?.slideNext()} disabled={!nav.canNext} aria-label="Next categories" className={`${arrowButton} -right-2 lg:-right-4`}>
                  <LuChevronRight size={22} aria-hidden="true" />
                </button>
              </>
            )}
          </RevealGroup>
        )}
      </Container>
    </section>
  )
}
