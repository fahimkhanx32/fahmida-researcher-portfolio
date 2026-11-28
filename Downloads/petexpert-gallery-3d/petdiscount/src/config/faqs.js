// ---------------------------------------------------------------------------
// Frequently Asked Questions, in four groups. Answers reuse the clinic's own details (hours, branches,
// services, phone numbers) from src/config/site.js and src/config/hours.js, so they stay correct when those change.
// TODO: check every answer with the clinic. In particular the delivery, return and ordering answers, which
// follow the "Shopping Benefits" cards in src/config/benefits.js.
// `link` (optional) adds a small link under an answer.
// ---------------------------------------------------------------------------
import { LuCalendarCheck, LuHeartPulse, LuInfo, LuShoppingBag } from 'react-icons/lu'
import { BRANCHES, SERVICES, SITE } from './site'
import { HOURS } from './hours'

const phones = SITE.phones.map((p) => p.label).join(' or ')
const branchNames = BRANCHES.map((b) => b.name).join(' and ')
const serviceNames = SERVICES.map((s) => s.title.toLowerCase()).join(', ')

export const FAQ_GROUPS = [
  {
    id: 'general', label: 'General', icon: LuInfo,
    items: [
      { q: 'Where are your clinics located?', a: `We have ${BRANCHES.length} branches in Mohammadpur, Dhaka: ${branchNames}. Full addresses, phone numbers and a map are in the "Our Clinics & Branches" section.`, link: { to: '#branches', label: 'See our branches' } },
      { q: 'What are your opening hours?', a: `We are open every day of the week, from ${HOURS.openLabel} to ${HOURS.closeLabel}. We close only during the Eid vacation.`, link: { to: '#working-hours', label: 'See working hours' } },
      { q: 'Which animals do you treat?', a: 'We care for dogs, cats, birds and other pets. If you are not sure we can treat your pet, call us and we will tell you.' },
      { q: 'What services do you offer?', a: `Our services are ${serviceNames}.`, link: { to: '/services', label: 'View all services' } },
    ],
  },
  {
    id: 'appointments', label: 'Appointments', icon: LuCalendarCheck,
    items: [
      { q: 'How do I book an appointment?', a: `Press any "Book Appointment" button on the website and fill in the short form. You can also call us on ${phones}, or message us on WhatsApp.` },
      { q: 'Can I choose the branch, service and time?', a: `Yes. The booking form lets you pick the branch, the service, the date and a time slot between ${HOURS.openLabel} and ${HOURS.closeLabel}.` },
      { q: 'Do I need to book before I come?', a: 'We recommend booking ahead so the team can prepare for your visit. If your pet is injured or suddenly unwell, call us straight away instead.' },
      { q: 'What should I bring to the visit?', a: 'Bring any vaccination or medical records, the medicines your pet is taking, and a note of the symptoms you have seen. Please bring small pets in a carrier and dogs on a lead, for everyone’s safety.' },
      { q: 'How do I change or cancel my appointment?', a: `Call us on ${phones} or message us on WhatsApp as early as you can, and we will help you choose a new time.` },
    ],
  },
  {
    id: 'pet-health', label: 'Pet Health', icon: LuHeartPulse,
    items: [
      { q: 'When should my puppy or kitten be vaccinated?', a: 'Puppies and kittens start a course of vaccines when they are a few weeks old. Our vets will set the exact dates for your pet, then plan rabies vaccination and yearly boosters.', link: { to: '/pet-health#health-library', label: 'Read the pet health library' } },
      { q: 'How often does my pet need a checkup?', a: 'A wellness exam once a year suits most adult pets. Senior pets are best seen every six months, because small changes can be caught early.' },
      { q: 'What should I do in an emergency?', a: `Call us straight away on ${phones} so the team can get ready for you. Call for accidents and injuries, poisoning, sudden illness and breathing trouble.`, link: { to: '/services#emergency-care', label: 'About emergency care' } },
      { q: 'How can I protect my pet from fleas, ticks and worms?', a: 'Use regular flea and tick prevention, deworm on the schedule your vet gives you, wash your pet’s bedding often, and check the coat after walks.', link: { to: '/pet-health#parasite-prevention', label: 'Parasite prevention tips' } },
      { q: 'What should I feed my pet?', a: 'Choose food made for your pet’s age and size, measure the portions, and keep fresh water available all day. Never give chocolate, grapes, onion or cooked bones.', link: { to: '/pet-health#nutrition-tips', label: 'Nutrition tips' } },
    ],
  },
  {
    id: 'shopping', label: 'Shopping & Delivery', icon: LuShoppingBag,
    items: [
      { q: 'Do you offer free delivery?', a: 'Yes. Free delivery and free home delivery & service are part of our shopping benefits.', link: { to: '#shopping-benefits', label: 'See shopping benefits' } },
      { q: 'Can I return or exchange a product?', a: 'Yes. You can return or exchange a product within 7 days, free of charge.' },
      { q: 'Do you have offers and discounts?', a: 'Yes. We run festival sales, seasonal deals and everyday vouchers. The current offers are shown in our Special Discount section.', link: { to: '#special-discount', label: 'See current offers' } },
      { q: 'Can I buy medicines and vaccines from the shop?', a: 'Our shop lists medicines and vaccines, but the right product and dose depend on your pet. Please ask our vets first if you are not sure.' },
      { q: 'How do I place an order?', a: `Choose a product in our shop and press "Buy now". If you would like help, call us on ${phones} or message us on WhatsApp and our team will place the order with you.` },
    ],
  },
]
