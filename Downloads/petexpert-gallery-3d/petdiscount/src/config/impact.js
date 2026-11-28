// ---------------------------------------------------------------------------
// "Our Impact in Numbers" strip and the "Your Pet. Our Support." panel.
// TODO: confirm every figure below – they come from the design and must be true for the clinic.
//   value  – shown as written; a leading number counts up when the strip appears
//   count  – false keeps the value still (used for "24/7")
// ---------------------------------------------------------------------------
import { LuApple, LuBug, LuClock, LuHeartPulse, LuPawPrint, LuShieldCheck, LuStar, LuSyringe, LuTrophy, LuUsers } from 'react-icons/lu'

export const IMPACT_STATS = [
  { icon: LuTrophy, value: '15+', label: 'Years of Excellence' },
  { icon: LuUsers, value: '10K+', label: 'Happy Pet Parents' },
  { icon: LuPawPrint, value: '25K+', label: 'Pets Treated' },
  { icon: LuStar, value: '4.9/5', label: 'Client Satisfaction' },
  { icon: LuShieldCheck, value: '100%', label: 'Safe & Hygienic Environment' },
  { icon: LuClock, value: '24/7', label: 'Emergency Support', count: false },
]

export const SUPPORT = {
  image: '/images/support/dog-and-cat.webp', // TODO: add the photo to /public/images/support
  imageAlt: 'A golden retriever and a kitten resting together',
  // Each line is a list of words; gold: true colours a word with the accent colour
  headingLines: [
    [{ w: 'Your' }, { w: 'Pet.' }, { w: 'Our', gold: true }, { w: 'Support.', gold: true }],
    [{ w: 'Together' }, { w: 'Every' }, { w: 'Step' }, { w: 'of' }, { w: 'the' }, { w: 'Way.' }],
  ],
  text: 'Whether you’re welcoming a new puppy or kitten, managing a long-term condition, or caring for a senior pet, we’re here to guide and support you with expert care.',
  button: 'Book a Visit',
  // `to` opens the matching page of the site
  topics: [
    { icon: LuSyringe, label: 'Vaccination Schedules', to: '/services#vaccinations' },
    { icon: LuBug, label: 'Parasite Control', to: '/pet-health#parasite-prevention' },
    { icon: LuApple, label: 'Nutrition & Wellness', to: '/pet-health#nutrition-tips' },
    { icon: LuHeartPulse, label: 'Senior Pet Support', to: '/pet-health#senior-pet-care' },
  ],
}
