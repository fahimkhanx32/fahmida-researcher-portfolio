// ---------------------------------------------------------------------------
// Adoption data: the "Being Human" cards, adoption filters, categories, pets and
// Happy Tails stories. Everything marked TODO is placeholder content – replace the
// names, numbers, photos and quotes with the clinic's real ones.
// Photos go in /public/images/... (a missing photo is hidden and an icon shows instead).
// ---------------------------------------------------------------------------
import { BRANCHES } from './site'
import { LuCat, LuDog, LuBone, LuHourglass, LuRabbit, LuLifeBuoy, LuHandCoins, LuPawPrint, LuHeart, LuSiren } from 'react-icons/lu'

// The two branch names come from src/config/site.js, so renaming a branch there updates the pets and filter here
const [BRANCH_1, BRANCH_2] = BRANCHES.map((b) => b.name)

// ---------------------------- Being Human (3 cards) ----------------------------
// `to` is the page the button opens. TODO: point each one at a real form or page.
export const BEING_HUMAN = [
  {
    id: 'volunteer', icon: LuPawPrint, buttonIcon: LuPawPrint,
    title: 'Make an Impact',
    text: 'Every hour of your time can change a life. Join our amazing volunteer community.',
    button: 'Become a Volunteer', to: '/contact',
    image: '/images/being-human/volunteer.webp',
    tone: 'bg-sage text-ink dark:bg-night-card dark:text-white',
    motion: 'motion-safe:animate-float', // watermark icon: gentle bob
    buttonMotion: 'motion-safe:group-hover/btn:animate-wiggle', // icon on the button when hovered
  },
  {
    id: 'rescuer', icon: LuLifeBuoy, buttonIcon: LuSiren,
    title: 'Rescue a Life',
    text: 'Be there for strays and injured animals when they need help most. Join our rescue team.',
    button: 'Become a Rescuer', to: '/contact',
    image: '/images/being-human/rescuer.webp',
    tone: 'bg-primary text-on-primary dark:bg-night-card dark:text-white',
    inverse: true,
    motion: 'motion-safe:animate-slow-spin', // lifebuoy slowly turning
    buttonMotion: 'motion-safe:group-hover/btn:animate-siren', // siren light flashes
  },
  {
    id: 'donate', icon: LuHandCoins, buttonIcon: LuHeart,
    title: 'Help Us Save More Lives',
    text: 'Your donation provides food, shelter, medical care and love to pets in need.',
    button: 'Donate Now', to: '/contact',
    image: '/images/being-human/donate.webp',
    tone: 'bg-gold/20 text-ink dark:bg-night-card dark:text-white',
    motion: 'motion-safe:animate-float',
    buttonMotion: 'motion-safe:group-hover/btn:animate-heartbeat', // heart beats
  },
]

// ---------------------------- Find my match (filters) ----------------------------
export const ADOPT_FILTERS = [
  { key: 'type', label: 'Animal Type', any: 'Any Type', options: ['Dog', 'Cat', 'Small pet'] },
  { key: 'age', label: 'Age', any: 'Any Age', options: ['Baby (under 1 yr)', 'Young (1 – 3 yrs)', 'Adult (3 – 8 yrs)', 'Senior (8+ yrs)'] },
  { key: 'size', label: 'Size', any: 'Any Size', options: ['Small', 'Medium', 'Large'] },
  { key: 'location', label: 'Location', any: 'Any Location', options: BRANCHES.map((b) => b.name) },
]

// Age in months -> the age group names used by the filter
export const ageGroup = (months) => {
  if (months < 12) return 'Baby (under 1 yr)'
  if (months < 36) return 'Young (1 – 3 yrs)'
  if (months < 96) return 'Adult (3 – 8 yrs)'
  return 'Senior (8+ yrs)'
}

export const ageLabel = (months) => (months < 12 ? `${months} mos` : `${Math.floor(months / 12)} ${months < 24 ? 'yr' : 'yrs'}`)

// ---------------------------- Adoption categories ----------------------------
// `match` decides which pets belong to the category. `count` is the number shown on the card (TODO: real numbers).
export const ADOPT_CATEGORIES = [
  { id: 'dogs', title: 'Dogs', count: '120+ pets', icon: LuDog, image: '/images/adoption/dogs.webp', match: (p) => p.type === 'Dog', tone: 'bg-gold/20 dark:bg-amber-400/10' },
  { id: 'cats', title: 'Cats', count: '85+ pets', icon: LuCat, image: '/images/adoption/cats.webp', match: (p) => p.type === 'Cat', tone: 'bg-sage dark:bg-white/5' },
  { id: 'puppies', title: 'Puppies', count: '45+ pets', icon: LuBone, image: '/images/adoption/puppies.webp', match: (p) => p.type === 'Dog' && p.ageMonths < 12, tone: 'bg-gold/20 dark:bg-amber-400/10' },
  { id: 'kittens', title: 'Kittens', count: '60+ pets', icon: LuCat, image: '/images/adoption/kittens.webp', match: (p) => p.type === 'Cat' && p.ageMonths < 12, tone: 'bg-surface-2 dark:bg-white/5' },
  { id: 'small-pets', title: 'Small Pets', count: '30+ pets', icon: LuRabbit, image: '/images/adoption/small-pets.webp', match: (p) => p.type === 'Small pet', tone: 'bg-gold/20 dark:bg-amber-400/10' },
  { id: 'seniors', title: 'Seniors', count: '25+ pets', icon: LuHourglass, image: '/images/adoption/seniors.webp', match: (p) => p.ageMonths >= 96, tone: 'bg-sage dark:bg-white/5' },
]

// ---------------------------- Pets (TODO: real animals) ----------------------------
export const PETS = [
  { id: 'buddy', name: 'Buddy', type: 'Dog', ageMonths: 24, gender: 'Male', breed: 'Golden Retriever', size: 'Large', location: BRANCH_1, image: '/images/pets/buddy.webp' },
  { id: 'luna', name: 'Luna', type: 'Cat', ageMonths: 12, gender: 'Female', breed: 'Domestic Shorthair', size: 'Small', location: BRANCH_2, image: '/images/pets/luna.webp' },
  { id: 'max', name: 'Max', type: 'Dog', ageMonths: 36, gender: 'Male', breed: 'Border Collie Mix', size: 'Medium', location: BRANCH_1, image: '/images/pets/max.webp' },
  { id: 'mochi', name: 'Mochi', type: 'Cat', ageMonths: 6, gender: 'Female', breed: 'Domestic Shorthair', size: 'Small', location: BRANCH_2, image: '/images/pets/mochi.webp' },
  { id: 'bella', name: 'Bella', type: 'Dog', ageMonths: 12, gender: 'Female', breed: 'Shepherd Mix', size: 'Medium', location: BRANCH_1, image: '/images/pets/bella.webp' },
  { id: 'coco', name: 'Coco', type: 'Dog', ageMonths: 4, gender: 'Female', breed: 'Beagle Mix', size: 'Small', location: BRANCH_2, image: '/images/pets/coco.webp' },
  { id: 'simba', name: 'Simba', type: 'Cat', ageMonths: 5, gender: 'Male', breed: 'Orange Tabby', size: 'Small', location: BRANCH_1, image: '/images/pets/simba.webp' },
  { id: 'daisy', name: 'Daisy', type: 'Small pet', ageMonths: 18, gender: 'Female', breed: 'Holland Lop Rabbit', size: 'Small', location: BRANCH_2, image: '/images/pets/daisy.webp' },
  { id: 'rocky', name: 'Rocky', type: 'Dog', ageMonths: 108, gender: 'Male', breed: 'Labrador Mix', size: 'Large', location: BRANCH_1, image: '/images/pets/rocky.webp' },
  { id: 'whiskers', name: 'Whiskers', type: 'Cat', ageMonths: 96, gender: 'Female', breed: 'Persian Mix', size: 'Small', location: BRANCH_2, image: '/images/pets/whiskers.webp' },
]

// ---------------------------- Happy Tails (TODO: real stories and family photos) ----------------------------
export const STORIES = [
  {
    id: 'johnson', quote: 'Adopting Bella was the best decision we ever made. She filled our home with joy and endless love.', family: 'The Johnson Family',
    photos: ['/images/happy-tails/johnson-1.webp', '/images/happy-tails/johnson-2.webp', '/images/happy-tails/johnson-3.webp'],
  },
  {
    id: 'rahman', quote: 'Luna was shy at first. Now she greets us at the door every evening and sleeps on our bed.', family: 'The Rahman Family',
    photos: ['/images/happy-tails/rahman-1.webp', '/images/happy-tails/rahman-2.webp', '/images/happy-tails/rahman-3.webp'],
  },
  {
    id: 'akter', quote: 'The team matched us with Max so carefully. He is exactly the friend our kids were hoping for.', family: 'The Akter Family',
    photos: ['/images/happy-tails/akter-1.webp', '/images/happy-tails/akter-2.webp', '/images/happy-tails/akter-3.webp'],
  },
]
