// ---------------------------------------------------------------------------
// "Shopping Benefits" cards. TODO: confirm the exact terms with the clinic before launch
// (delivery areas, minimum order, what the gifts are) and add them to the text below.
//   motion – the one-time move the icon plays when the card appears (see "Benefit motion" in src/index.css)
//   hover  – the move the icon plays on hover
//   to     – optional: the card gets a small link to this place on the page
// ---------------------------------------------------------------------------
import { LuBadgePercent, LuGift, LuHouse, LuRotateCcw, LuTruck } from 'react-icons/lu'

export const BENEFITS = [
  { id: 'delivery', icon: LuTruck, title: 'Free Delivery', text: 'Pet food, toys and care products delivered to you at no extra cost.', motion: 'sb-i-truck', hover: 'motion-safe:group-hover/b:animate-wiggle' },
  { id: 'home', icon: LuHouse, title: 'Free Home Delivery & Service', text: 'We bring your order to your door, with friendly help from our team.', motion: 'sb-i-heart', hover: 'motion-safe:group-hover/b:animate-heartbeat' },
  { id: 'returns', icon: LuRotateCcw, title: '7 Days Free Return & Exchange', text: 'Not the right fit? Return or exchange within 7 days, free of charge.', motion: 'sb-i-spin', hover: 'motion-safe:group-hover/b:animate-hop' },
  { id: 'offers', icon: LuBadgePercent, title: 'Offers & Discounts', text: 'Festival sales, seasonal deals and everyday vouchers for your pet.', motion: 'sb-i-swing', hover: 'motion-safe:group-hover/b:animate-swing', to: '#special-discount', toLabel: 'See offers' },
  { id: 'gifts', icon: LuGift, title: 'Gifts & Advice', text: 'Small gifts with your order and honest advice on the best choice for your pet.', motion: 'sb-i-hop', hover: 'motion-safe:group-hover/b:animate-hop' },
]
