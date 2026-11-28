import { useState } from 'react'
import { LuChevronLeft, LuChevronRight, LuHeart, LuLeaf, LuPawPrint } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { stagger } from '../../hooks/useInView'
import { STORIES } from '../../config/adoption'
import { hideBroken } from '../../config/site'

// Adoption stories with family photos. The stories are listed in src/config/adoption.js
const CONFIG = {
  title: 'Happy Tails',
}

// Slight tilts so the three photos look like prints laid on a table
const tilts = ['-rotate-3', 'rotate-2 translate-y-3', '-rotate-2']

const arrow =
  'flex size-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-gold hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:border-zinc-300'

export default function HappyTails() {
  const [index, setIndex] = useState(0)
  const story = STORIES[index]
  const go = (step) => setIndex((i) => (i + step + STORIES.length) % STORIES.length)

  return (
    <section id="happy-tails" className="py-14 sm:py-20">
      <Container>
        <RevealGroup>
        <div className="reveal-item relative overflow-hidden rounded-[2rem] bg-surface-2 p-6 sm:p-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-10 lg:p-14 dark:border dark:border-white/10 dark:bg-night-card">
          <LuLeaf size={150} className="pointer-events-none absolute -bottom-6 -left-8 rotate-12 text-gold/30 motion-safe:animate-sway dark:text-white/5" aria-hidden="true" />
          <LuHeart size={90} className="pointer-events-none absolute -bottom-4 right-2 text-gold/25 motion-safe:animate-float dark:text-white/5" aria-hidden="true" />

          <div className="relative">
            <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-ink sm:text-4xl dark:text-white">
              {CONFIG.title}
              <LuHeart size={26} className="intro-heartbeat text-gold-ink dark:text-zinc-300" aria-hidden="true" />
            </h2>

            <figure key={story.id} className="mt-5 motion-safe:animate-fade-in">
              <blockquote className="max-w-md font-display text-xl leading-relaxed text-ink sm:text-2xl dark:text-slate-100">
                <p>“{story.quote}”</p>
              </blockquote>
              <figcaption className="mt-4 text-sm text-muted dark:text-slate-400">– {story.family}</figcaption>
            </figure>

            {STORIES.length > 1 && (
              <div className="mt-6 flex items-center gap-3">
                <button type="button" onClick={() => go(-1)} aria-label="Previous story" className={arrow}>
                  <LuChevronLeft size={20} aria-hidden="true" />
                </button>
                <ul className="flex items-center gap-1" aria-label="Choose a story">
                  {STORIES.map((s, i) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => setIndex(i)} aria-label={`Story ${i + 1} of ${STORIES.length}`} aria-current={i === index} className="group flex size-6 items-center justify-center focus-visible:outline-2 focus-visible:outline-gold-ink">
                        <span className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-gold-ink dark:bg-zinc-200' : 'w-2 bg-gold-ink/30 group-hover:bg-gold-ink/60 dark:bg-white/25'}`} />
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => go(1)} aria-label="Next story" className={arrow}>
                  <LuChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Three family photos, shown like prints */}
          <RevealGroup as="ul" key={`${story.id}-photos`} className="relative mt-10 flex items-start justify-center gap-3 pb-4 sm:gap-5 lg:mt-0">
            {story.photos.map((src, i) => (
              <li key={src} data-reveal="drop" style={stagger(i, 160)} className={`reveal-item w-1/3 max-w-44 bg-white p-1.5 pb-5 shadow-lg transition-transform duration-300 sm:p-2 sm:pb-8 motion-safe:hover:-translate-y-1.5 motion-safe:hover:rotate-0 motion-safe:hover:scale-105 dark:bg-zinc-100 ${tilts[i % tilts.length]}`}>
                <div className="relative aspect-4/5 overflow-hidden bg-sage">
                  <span className="absolute inset-0 flex items-center justify-center text-gold-ink/35" aria-hidden="true">
                    <LuPawPrint size={36} />
                  </span>
                  <img src={src} alt={`Photo of ${story.family} with their adopted pet`} onError={hideBroken} loading="lazy" className="absolute inset-0 size-full object-cover" />
                </div>
              </li>
            ))}
          </RevealGroup>
        </div>
        </RevealGroup>
      </Container>
    </section>
  )
}
