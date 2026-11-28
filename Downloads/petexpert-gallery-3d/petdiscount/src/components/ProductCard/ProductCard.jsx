import { useEffect, useState } from 'react'
import { LuCheck, LuHeart, LuShoppingCart, LuStar, LuZap } from 'react-icons/lu'
import { BADGES, formatPrice } from '../../config/shop'
import { hideBroken } from '../../config/site'
import { stagger } from '../../hooks/useInView'

// Five grey stars with gold stars on top, clipped to the rating (so 4.7 shows 94% filled).
function Stars({ rating }) {
  const percent = Math.max(0, Math.min(100, (rating / 5) * 100))
  const row = (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <LuStar key={i} size={15} className="shrink-0 fill-current" aria-hidden="true" />
      ))}
    </>
  )
  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className="relative inline-flex">
      <span className="flex text-slate-300 dark:text-white/20">{row}</span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-amber-500" style={{ width: `${percent}%` }}>
        {row}
      </span>
    </span>
  )
}

const buyButton =
  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night dark:hover:from-white dark:hover:to-zinc-300'

const cartButton =
  'mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/25 dark:text-white dark:hover:border-zinc-300 dark:hover:text-white'

// One card, used for products, medicines and vaccines.
// onAddToCart(item) and onBuyNow(item) are supplied by the section that shows the card.
export default function ProductCard({ item, index = 0, onAddToCart, onBuyNow }) {
  const { name, note, rating, reviews, price, oldPrice, badge, icon: Icon, image } = item
  const [liked, setLiked] = useState(false)
  const [added, setAdded] = useState(false)
  const tag = badge ? BADGES[badge] : null

  // "Added" confirmation goes back to "Add to Cart" after two seconds
  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), 2000)
    return () => clearTimeout(timer)
  }, [added])

  const addToCart = () => {
    setAdded(true)
    onAddToCart?.(item)
  }

  return (
    <li style={stagger(index)} className="reveal-item group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-shadow hover:shadow-lg dark:border-white/10 dark:bg-night-card dark:shadow-none">
      <div className="relative aspect-4/3 bg-sage dark:bg-white/5">
        {/* Icon shows while there is no photo yet; the photo covers it when it exists */}
        <span className="absolute inset-0 flex items-center justify-center text-gold-ink/35 dark:text-white/20" aria-hidden="true">
          <Icon size={64} />
        </span>
        <img src={image} alt={name} onError={hideBroken} loading="lazy" className="absolute inset-0 size-full object-contain p-5 transition-transform duration-500 motion-safe:group-hover:scale-105" />

        {tag && (
          <span className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${tag.className}`}>
            <tag.icon size={13} className={tag.fill ? 'fill-current' : ''} aria-hidden="true" />
            {tag.label}
          </span>
        )}

        <button
          type="button"
          onClick={() => setLiked((v) => !v)}
          aria-pressed={liked}
          aria-label={liked ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-surface/90 text-ink shadow-xs transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-gold-ink dark:bg-night/80 dark:text-white dark:hover:text-red-400"
        >
          <LuHeart size={20} className={liked ? 'fill-red-600 text-red-600 motion-safe:animate-heart-pop dark:fill-red-400 dark:text-red-400' : ''} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-semibold leading-snug text-ink dark:text-white">{name}</h3>
        {note && <p className="mt-0.5 text-sm text-muted dark:text-slate-400">{note}</p>}

        <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-muted dark:text-slate-400">
          <Stars rating={rating} />
          <span>
            <span className="font-semibold text-ink dark:text-white">{rating}</span> ({reviews} reviews)
          </span>
        </p>

        {/* Price on the left, Buy now beside it */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="flex flex-col leading-tight">
            <span className="font-display text-2xl font-bold text-ink dark:text-white">{formatPrice(price)}</span>
            {oldPrice ? (
              <span className="text-sm text-muted dark:text-slate-400">
                <span className="sr-only">Was </span>
                <del>{formatPrice(oldPrice)}</del>
              </span>
            ) : (
              <span className="h-5" aria-hidden="true" />
            )}
          </p>
          <button type="button" onClick={() => onBuyNow?.(item)} aria-label={`Buy ${name} now`} className={`group/buy ${buyButton}`}>
            <LuZap size={17} className="motion-safe:group-hover/buy:animate-zap" aria-hidden="true" />
            Buy now
          </button>
        </div>

        <button type="button" onClick={addToCart} className={`group/cart ${cartButton}`}>
          {added ? <LuCheck size={18} className="motion-safe:animate-check-pop" aria-hidden="true" /> : <LuShoppingCart size={18} className="motion-safe:group-hover/cart:animate-cart-nudge" aria-hidden="true" />}
          <span aria-live="polite">{added ? 'Added to cart' : 'Add to Cart'}</span>
        </button>
      </div>
    </li>
  )
}
