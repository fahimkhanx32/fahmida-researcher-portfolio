// ---------------------------------------------------------------------------
// Special Discount section: the featured sale, the filter tabs, the scrolling ticker
// and every offer card. Everything marked TODO is placeholder content – replace the
// percentages, codes, dates and wording with the clinic's real offers.
// ---------------------------------------------------------------------------
import {
  LuMoonStar, LuMoon, LuFlame, LuSun, LuFlag, LuSnowflake, LuCloudRain, LuPartyPopper,
  LuShieldCheck, LuGift, LuPawPrint, LuUsers, LuCake, LuPackage, LuHeartHandshake, LuBadgePercent,
} from 'react-icons/lu'

// ---------------------------- Featured sale (big card with countdown) ----------------------------
// `ends` is when the countdown reaches zero. TODO: set the real end of the sale.
// After it passes, the card shows "This sale has ended" instead of the timer.
export const FEATURED_SALE = {
  image: '/images/offers/featured.svg',
  eyebrow: 'Limited time',
  title: 'Black Friday Mega Sale',
  highlight: 'Up to 40% OFF',
  text: 'Our biggest sale of the year: food, medicines, vaccines, grooming and checkups for your best friend.',
  ends: '2026-11-30T23:59:59+06:00',
  code: 'BLACKFRIDAY',
  primary: { label: 'Shop the sale', href: '#products' },
  secondary: { label: 'Book with discount', action: 'book' },
}

// ---------------------------- Filter tabs ----------------------------
export const OFFER_FILTERS = [
  { id: 'all', label: 'All offers' },
  { id: 'festival', label: 'Festivals' },
  { id: 'national', label: 'National days' },
  { id: 'seasonal', label: 'Seasonal' },
  { id: 'always', label: 'Always on' },
]

// ---------------------------- Offer cards ----------------------------
// image   – the card's background picture (/public/images/offers). Swap in a real photo with the same name
// type    – which filter tab the card belongs to
// accent  – "r g b" colour of the glow, badge and background tint (works on light and dark)
// motion  – the icon animation: sd-m-sway, sd-m-flicker, sd-m-spin, sd-m-wave, sd-m-fall,
//           sd-m-bounce, sd-m-pulse, sd-m-twinkle, sd-m-float
// cta     – action 'book' opens the booking form, otherwise href is followed
// TODO: confirm every date, code and the services each offer covers.
export const OFFERS = [
  {
    id: 'eid-fitr', image: '/images/offers/eid-fitr.svg', type: 'festival', icon: LuMoonStar, motion: 'sd-m-twinkle', accent: '16 150 120',
    amount: '20%', title: 'Eid-ul-Fitr Special', text: 'Celebrate Eid with a fresh, healthy pet. Grooming and wellness exams at a festive price.',
    covers: ['Grooming', 'Wellness exam', 'Treats'], period: 'Around Eid-ul-Fitr', code: 'EID20', hot: true,
  },
  {
    id: 'eid-adha', image: '/images/offers/eid-adha.svg', type: 'festival', icon: LuMoon, motion: 'sd-m-sway', accent: '34 139 190',
    amount: '15%', title: 'Eid-ul-Adha Offer', text: 'Festival season means visitors and rich food. Keep tummies safe with parasite and digestive care.',
    covers: ['Deworming', 'Parasite care', 'Diet advice'], period: 'Around Eid-ul-Adha', code: 'ADHA15',
  },
  {
    id: 'puja', image: '/images/offers/puja.svg', type: 'festival', icon: LuFlame, motion: 'sd-m-flicker', accent: '230 120 30',
    amount: '15%', title: 'Durga Puja Offer', text: 'Shubho Puja! Safe boarding and dental care while you celebrate with family.',
    covers: ['Pet boarding', 'Dental care'], period: 'During Durga Puja', code: 'PUJA15',
  },
  {
    id: 'boishakh', image: '/images/offers/boishakh.svg', type: 'festival', icon: LuSun, motion: 'sd-m-spin', accent: '225 70 70',
    amount: '14%', title: 'Pohela Boishakh', text: 'Shubho Noboborsho! Start the Bengali new year with 14% off on 14 April.',
    covers: ['All services', 'Pet food'], period: '14 April', code: 'BOISHAKH14',
  },
  {
    id: 'victory', image: '/images/offers/victory.svg', type: 'national', icon: LuFlag, motion: 'sd-m-wave', accent: '30 150 80',
    amount: '16%', title: 'Victory Day Offer', text: 'Celebrate 16 December with 16% off vaccines and health checkups for your pet.',
    covers: ['Vaccines', 'Health checkup'], period: '16 December', code: 'VICTORY16', hot: true,
  },
  {
    id: 'independence', image: '/images/offers/independence.svg', type: 'national', icon: LuFlag, motion: 'sd-m-wave', accent: '220 60 60',
    amount: '26%', title: 'Independence Day', text: 'Honour 26 March with 26% off pet medicines and essentials.',
    covers: ['Medicines', 'Essentials'], period: '26 March', code: 'FREEDOM26',
  },
  {
    id: 'winter', image: '/images/offers/winter.svg', type: 'seasonal', icon: LuSnowflake, motion: 'sd-m-spin', accent: '60 130 220',
    amount: '20%', title: 'Winter Care Sale', text: 'Warm beds, coats and a skin and coat checkup to keep pets cosy through the cold months.',
    covers: ['Coats & beds', 'Skin & coat check'], period: 'Dec – Feb', code: 'WINTER20',
  },
  {
    id: 'monsoon', image: '/images/offers/monsoon.svg', type: 'seasonal', icon: LuCloudRain, motion: 'sd-m-fall', accent: '70 120 200',
    amount: '15%', title: 'Monsoon Tick & Flea Shield', text: 'Rain brings fleas, ticks and skin trouble. Stock up on prevention before the downpour.',
    covers: ['Flea & tick', 'Skin care'], period: 'Jun – Sep', code: 'RAIN15',
  },
  {
    id: 'rabies-day', image: '/images/offers/rabies-day.svg', type: 'seasonal', icon: LuShieldCheck, motion: 'sd-m-pulse', accent: '150 90 210',
    amount: '25%', title: 'World Rabies Day', text: 'Protect your pet and your family. Special price on rabies vaccination every 28 September.',
    covers: ['Rabies vaccine', 'Record book'], period: '28 September', code: 'RABIES25',
  },
  {
    id: 'new-year', image: '/images/offers/new-year.svg', type: 'seasonal', icon: LuPartyPopper, motion: 'sd-m-bounce', accent: '210 150 30',
    amount: '10%', title: 'New Year Fresh Start', text: 'Begin the year with a full health plan for your pet and 10% off your first booking.',
    covers: ['Health plan', 'Wellness exam'], period: '1 – 15 January', code: 'NEWYEAR10',
  },
  {
    id: 'first-visit', image: '/images/offers/first-visit.svg', type: 'always', icon: LuGift, motion: 'sd-m-bounce', accent: '200 90 160',
    amount: '10%', title: 'First Visit Welcome', text: 'New to Pet Expert? Enjoy 10% off your first consultation at either branch.',
    covers: ['Consultation'], period: 'Always on', code: 'WELCOME10',
  },
  {
    id: 'multi-pet', image: '/images/offers/multi-pet.svg', type: 'always', icon: LuPawPrint, motion: 'sd-m-float', accent: '182 154 112',
    amount: '15%', title: 'Multi-Pet Family', text: 'More paws, more savings. Bring two or more pets in one visit and save on every extra pet.',
    covers: ['Checkups', 'Vaccines'], period: 'Always on', code: 'PAWS15',
  },
  {
    id: 'refer', image: '/images/offers/refer.svg', type: 'always', icon: LuUsers, motion: 'sd-m-pulse', accent: '20 160 170',
    amount: '12%', title: 'Refer a Friend', text: 'You and your friend both save when they mention your name on their first visit.',
    covers: ['You and a friend'], period: 'Always on', code: 'FRIEND12',
  },
  {
    id: 'birthday', image: '/images/offers/birthday.svg', type: 'always', icon: LuCake, motion: 'sd-m-bounce', accent: '235 110 120',
    amount: 'FREE', title: 'Birthday Month Treat', text: 'It is your pet’s birthday month. Enjoy a free nail trim and a goodie bag with any visit.',
    covers: ['Nail trim', 'Goodie bag'], period: 'Pet’s birthday month', code: 'BDAY', free: true,
  },
  {
    id: 'starter', image: '/images/offers/starter.svg', type: 'always', icon: LuPackage, motion: 'sd-m-float', accent: '90 150 90',
    amount: '18%', title: 'Puppy & Kitten Starter Pack', text: 'Vaccines, deworming, a health check and a welcome kit bundled at one low price.',
    covers: ['Vaccines', 'Deworming', 'Welcome kit'], period: 'Always on', code: 'STARTER18',
  },
  {
    id: 'rescuer', image: '/images/offers/rescuer.svg', type: 'always', icon: LuHeartHandshake, motion: 'sd-m-pulse', accent: '220 80 100',
    amount: '20%', title: 'Rescuer Hero Discount', text: 'Thank you for saving lives. Registered rescuers get a discount on treatment for rescued animals.',
    covers: ['Rescue treatment'], period: 'Always on', code: 'HERO20',
  },
]

// ---------------------------- Scrolling ticker ----------------------------
export const TICKER = ['Black Friday up to 40% off', 'Eid offers', 'Puja offers', 'Victory Day 16% off', 'Winter care sale', 'First visit 10% off', 'Multi-pet savings', 'Refer a friend']

// ---------------------------- Bottom call to action ----------------------------
export const OFFERS_CTA = {
  icon: LuBadgePercent,
  title: 'Never miss an offer',
  text: 'Message us on WhatsApp and we will tell you about every new festival and seasonal deal.',
  whatsappText: 'Hello Pet Expert, please send me your latest offers.',
  terms: 'Offers cannot be combined. Show the code at the clinic or mention it when you book. Dates and terms may change.',
}
