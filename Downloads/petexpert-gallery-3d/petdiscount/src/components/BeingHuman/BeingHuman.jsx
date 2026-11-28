import { Link } from 'react-router-dom'
import { LuHeartHandshake } from 'react-icons/lu'
import Container from '../Container/Container'
import RevealGroup from '../Reveal/Reveal'
import { stagger } from '../../hooks/useInView'
import { BEING_HUMAN } from '../../config/adoption'
import { hideBroken } from '../../config/site'

// Volunteer, rescuer and donation cards. The cards themselves (text, buttons, pages they open,
// photos) are listed in src/config/adoption.js
const CONFIG = {
  title: 'Being Human',
  subtitle: 'Give your time, your hands or your support to animals who need it.',
}

export default function BeingHuman() {
  return (
    <section id="being-human" className="py-14 sm:py-20">
      <Container>
        <RevealGroup className="flex items-center gap-3 sm:gap-4">
          <span style={stagger(0)} className="reveal-item flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:size-14 dark:bg-zinc-200 dark:text-night">
            <LuHeartHandshake size={26} className="intro-heartbeat" aria-hidden="true" />
          </span>
          <div style={stagger(1)} className="reveal-item">
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-4xl dark:text-white">{CONFIG.title}</h2>
            <p className="text-sm text-muted sm:text-base dark:text-slate-400">{CONFIG.subtitle}</p>
          </div>
        </RevealGroup>

        {/* One column until the screen is wide enough for three cards side by side */}
        <RevealGroup as="ul" className="mt-8 grid gap-4 sm:gap-5 xl:grid-cols-3">
          {BEING_HUMAN.map(({ id, icon: Icon, buttonIcon: ButtonIcon, title, text, button, to, image, tone, inverse, motion, buttonMotion }, i) => (
            <li key={id} style={stagger(i, 120)} className={`reveal-item relative flex min-h-60 overflow-hidden rounded-3xl p-6 sm:p-8 dark:border dark:border-white/10 ${tone}`}>
              {/* Icon watermark; the photo covers it on wider screens once the file exists */}
              <Icon size={150} className={`absolute -bottom-4 -right-4 opacity-10 ${motion}`} aria-hidden="true" />
              <img src={image} alt="" onError={hideBroken} loading="lazy" className="absolute bottom-0 right-0 hidden h-[85%] w-2/5 object-contain object-bottom sm:block" />

              <div className="relative z-10 flex flex-col items-start">
                <h3 className="font-display text-2xl font-semibold leading-tight sm:max-w-64">{title}</h3>
                <p className={`mt-2 text-sm sm:max-w-64 sm:text-base ${inverse ? 'text-on-primary/80 dark:text-slate-400' : 'text-muted dark:text-slate-400'}`}>{text}</p>
                <Link
                  to={to}
                  className="group/btn mt-6 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-surface px-5 py-3 text-sm font-semibold text-ink shadow-xs transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night dark:hover:from-white dark:hover:to-zinc-300"
                >
                  <ButtonIcon size={18} className={buttonMotion} aria-hidden="true" />
                  {button}
                </Link>
              </div>
            </li>
          ))}
        </RevealGroup>
      </Container>
    </section>
  )
}
