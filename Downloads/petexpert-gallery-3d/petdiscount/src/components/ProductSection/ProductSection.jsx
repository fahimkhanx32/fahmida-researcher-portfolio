import { useEffect, useState } from 'react'
import { LuCircleCheck, LuLayoutGrid, LuPackageSearch, LuChevronUp, LuX } from 'react-icons/lu'
import Container from '../Container/Container'
import ProductCard from '../ProductCard/ProductCard'
import RevealGroup from '../Reveal/Reveal'
import { stagger } from '../../hooks/useInView'

// A heading + responsive grid of ProductCards. Used for products, medicines and vaccines.
//   items          – the cards to show (see src/config/shop.js)
//   initialCount   – how many show before "View All" is pressed
//   filter         – optional { label, onClear } shown as a chip when a category is chosen
//   tinted         – gives the section a soft band behind it
//   introClass     – the short move the heading icon plays when it appears (intro-wiggle, intro-tilt, intro-inject)
const CONFIG = {
  // Shown after Add to Cart / Buy now until the backend exists. Replace with real handling below.
  notConnectedNotice: 'Checkout is not connected to the backend yet, so nothing was ordered. Please call the clinic to place your order.',
  emptyTitle: 'No items in this category yet',
  emptyHint: 'Clear the filter to see everything in this section.',
}

const pillButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:border-zinc-300 dark:hover:text-white'

export default function ProductSection({ id, icon: Icon, title, subtitle, items, initialCount = 8, viewAllLabel, filter, tinted = false, introClass = 'intro-wiggle' }) {
  const [expanded, setExpanded] = useState(false)
  const [notice, setNotice] = useState('')

  // The notice hides itself after a few seconds
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  // TODO(backend): replace these two with the real cart and checkout calls, e.g.
  //   onAddToCart = (item) => api('/cart', { id: item.id })
  //   onBuyNow    = (item) => navigate(`/checkout/${item.id}`)
  const onAddToCart = () => {}
  const onBuyNow = () => setNotice(CONFIG.notConnectedNotice)

  const canExpand = !filter && items.length > initialCount
  const visible = expanded || filter ? items : items.slice(0, initialCount)

  return (
    <section id={id} className={`py-14 sm:py-20 ${tinted ? 'bg-surface-2/60 dark:bg-white/[0.03]' : ''}`}>
      <Container>
        <RevealGroup className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div style={stagger(0)} className="reveal-item flex items-center gap-3 sm:gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:size-14 dark:bg-zinc-200 dark:text-night">
              <Icon size={26} className={introClass} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink sm:text-4xl dark:text-white">{title}</h2>
              <p className="text-sm text-muted sm:text-base dark:text-slate-400">{subtitle}</p>
            </div>
          </div>

          {canExpand && (
            <button type="button" style={stagger(2)} onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} className={`reveal-item ${pillButton}`}>
              {expanded ? <LuChevronUp size={18} aria-hidden="true" /> : <LuLayoutGrid size={18} aria-hidden="true" />}
              {expanded ? 'Show fewer' : viewAllLabel}
            </button>
          )}
        </RevealGroup>

        {filter && (
          <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted dark:text-slate-400">
            Showing
            <span className="inline-flex items-center gap-1 rounded-full bg-sage py-1 pl-3 pr-1 font-semibold text-ink dark:bg-white/10 dark:text-white">
              {filter.label}
              <button type="button" onClick={filter.onClear} aria-label={`Clear ${filter.label} filter`} className="flex size-6 items-center justify-center rounded-full hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-gold-ink dark:hover:bg-white/10">
                <LuX size={14} aria-hidden="true" />
              </button>
            </span>
          </p>
        )}

        {notice && (
          <p role="status" className="mt-5 flex items-start gap-2 rounded-xl border border-gold/50 bg-sage px-4 py-3 text-sm text-ink dark:border-white/20 dark:bg-white/5 dark:text-slate-200">
            <LuCircleCheck size={18} className="mt-0.5 shrink-0 text-gold-ink dark:text-zinc-300" aria-hidden="true" />
            {notice}
          </p>
        )}

        {visible.length === 0 ? (
          <div role="status" className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-12 text-center dark:border-white/20">
            <LuPackageSearch size={34} className="text-gold-ink dark:text-zinc-300" aria-hidden="true" />
            <p className="mt-3 font-display text-lg font-semibold text-ink dark:text-white">{CONFIG.emptyTitle}</p>
            <p className="mt-1 text-sm text-muted dark:text-slate-400">{CONFIG.emptyHint}</p>
          </div>
        ) : (
          <RevealGroup as="ul" key={filter?.label ?? 'all'} className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((item, i) => (
              <ProductCard key={item.id} item={item} index={i} onAddToCart={onAddToCart} onBuyNow={onBuyNow} />
            ))}
          </RevealGroup>
        )}
      </Container>
    </section>
  )
}
