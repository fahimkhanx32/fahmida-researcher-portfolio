import { LuCalendarPlus, LuPawPrint } from 'react-icons/lu'
import Container from '../Container/Container'
import { useAppointment } from '../BookAppointment/BookAppointment'
import { hideBroken } from '../../config/site'
import RevealGroup from '../Reveal/Reveal'
import { stagger } from '../../hooks/useInView'

const CONFIG = {
  title: 'New to Pet Expert?',
  text: 'We can’t wait to meet you and your furry family member.',
  buttonLabel: 'Book Appointment',
  image: '/images/cta-dog.webp', // optional photo, shows on large screens
}

export default function CtaBanner() {
  const { openAppointment } = useAppointment()

  return (
    <section className="pb-14 sm:pb-20">
      <Container>
        <RevealGroup>
        <div className="reveal-item relative flex flex-col items-start gap-5 overflow-hidden rounded-3xl bg-primary px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10 dark:bg-linear-to-r dark:from-zinc-500 dark:via-zinc-700 dark:to-night-card dark:ring-1 dark:ring-white/15">
          <div className="flex items-center gap-4">
            <LuPawPrint size={40} className="intro-wiggle shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl font-semibold">{CONFIG.title}</h2>
              <p className="text-white/90">{CONFIG.text}</p>
            </div>
          </div>
          <img src={CONFIG.image} alt="" onError={hideBroken} style={stagger(3)} className="reveal-item absolute bottom-0 right-64 hidden h-28 xl:block" />
          <button
            type="button"
            onClick={openAppointment}
            className="group/btn flex items-center gap-2 rounded-lg bg-canvas px-5 py-3 font-semibold text-ink transition-colors hover:bg-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:bg-linear-to-b dark:from-zinc-100 dark:to-zinc-400 dark:text-night dark:hover:from-white dark:hover:to-zinc-300"
          >
            <LuCalendarPlus size={20} className="motion-safe:group-hover/btn:animate-swing" aria-hidden="true" />
            {CONFIG.buttonLabel}
          </button>
        </div>
        </RevealGroup>
      </Container>
    </section>
  )
}
