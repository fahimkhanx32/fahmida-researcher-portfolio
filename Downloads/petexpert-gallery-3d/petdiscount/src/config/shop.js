// ---------------------------------------------------------------------------
// Shop data: categories, products, medicines and vaccines.
// Everything marked TODO is placeholder content – replace the names, prices,
// ratings and photos with the clinic's real stock. Photos go in /public/images/...
// (a missing photo is hidden automatically and the card shows its icon instead).
// ---------------------------------------------------------------------------
import {
  LuPawPrint, LuBone, LuBed, LuScissors, LuTag, LuCookie, LuBackpack, LuSparkles,
  LuStar, LuLeaf, LuFlame, LuTrendingUp, LuBadgePercent, LuBadgeCheck, LuShieldCheck,
  LuPill, LuSyringe, LuDroplets, LuEar, LuEye, LuBandage, LuBug, LuHeartPulse, LuFlaskConical, LuVolleyball, LuUtensils,
} from 'react-icons/lu'

export const CURRENCY = '$' // TODO: change to '৳' if prices should show in taka
export const formatPrice = (value) => `${CURRENCY}${value.toFixed(2)}`

// The small coloured tag in the top-left corner of a card. `key` is used in the lists below.
export const BADGES = {
  bestseller: { label: 'Best Seller', icon: LuStar, fill: true, className: 'bg-gold/25 text-gold-ink dark:bg-amber-400/15 dark:text-amber-300' },
  new: { label: 'New', icon: LuLeaf, className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300' },
  popular: { label: 'Popular', icon: LuFlame, className: 'bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300' },
  trending: { label: 'Trending', icon: LuTrendingUp, className: 'bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-300' },
  sale: { label: 'Sale', icon: LuTag, className: 'bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300' },
  vet: { label: 'Vet pick', icon: LuBadgeCheck, className: 'bg-sage text-ink dark:bg-white/10 dark:text-zinc-200' },
  core: { label: 'Core vaccine', icon: LuShieldCheck, className: 'bg-sage text-ink dark:bg-white/10 dark:text-zinc-200' },
  discount: { label: 'Offer', icon: LuBadgePercent, className: 'bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300' },
}

// ---------------------------- Categories ----------------------------
export const CATEGORIES = [
  { id: 'food', title: 'Food', tagline: 'Nutritious & Healthy', icon: LuPawPrint, image: '/images/categories/food.webp' },
  { id: 'toys', title: 'Toys', tagline: 'Fun & Interactive', icon: LuBone, image: '/images/categories/toys.webp' },
  { id: 'beds', title: 'Beds', tagline: 'Cozy & Comfortable', icon: LuBed, image: '/images/categories/beds.webp' },
  { id: 'grooming', title: 'Grooming', tagline: 'Clean & Care', icon: LuScissors, image: '/images/categories/grooming.webp' },
  { id: 'accessories', title: 'Accessories', tagline: 'Stylish & Safe', icon: LuTag, image: '/images/categories/accessories.webp' },
  { id: 'treats', title: 'Treats', tagline: 'Tasty & Healthy', icon: LuCookie, image: '/images/categories/treats.webp' },
  { id: 'carriers', title: 'Carriers', tagline: 'Safe & Portable', icon: LuBackpack, image: '/images/categories/carriers.webp' },
  { id: 'litter', title: 'Litter', tagline: 'Fresh & Clean', icon: LuSparkles, image: '/images/categories/litter.webp' },
]

// ---------------------------- Products (TODO: real stock) ----------------------------
// category must match a CATEGORIES id. oldPrice is optional (shows a struck-through price).
export const PRODUCTS = [
  { id: 'dry-dog-food', category: 'food', name: 'Premium Dry Dog Food', rating: 4.8, reviews: '1.2k', price: 24.99, oldPrice: 32.99, badge: 'bestseller', icon: LuPawPrint, image: '/images/products/dry-dog-food.webp' },
  { id: 'plush-bone-toy', category: 'toys', name: 'Soft Plush Bone Toy', rating: 4.7, reviews: '856', price: 9.99, oldPrice: 14.99, badge: 'new', icon: LuBone, image: '/images/products/plush-bone-toy.webp' },
  { id: 'luxury-pet-bed', category: 'beds', name: 'Luxury Pet Bed', rating: 4.9, reviews: '2.3k', price: 49.99, oldPrice: 69.99, badge: 'popular', icon: LuBed, image: '/images/products/luxury-pet-bed.webp' },
  { id: 'grooming-brush', category: 'grooming', name: 'Professional Grooming Brush', rating: 4.8, reviews: '1.1k', price: 14.99, oldPrice: 19.99, icon: LuScissors, image: '/images/products/grooming-brush.webp' },
  { id: 'pet-collar', category: 'accessories', name: 'Premium Pet Collar', rating: 4.7, reviews: '720', price: 16.99, oldPrice: 22.99, badge: 'trending', icon: LuTag, image: '/images/products/pet-collar.webp' },
  { id: 'dog-treats', category: 'treats', name: 'Healthy Dog Treats', rating: 4.8, reviews: '980', price: 8.99, oldPrice: 12.99, badge: 'sale', icon: LuCookie, image: '/images/products/dog-treats.webp' },
  { id: 'pet-shampoo', category: 'grooming', name: 'Gentle Pet Shampoo', rating: 4.8, reviews: '640', price: 12.99, oldPrice: 16.99, icon: LuDroplets, image: '/images/products/pet-shampoo.webp' },
  { id: 'interactive-ball', category: 'toys', name: 'Interactive Pet Ball', rating: 4.7, reviews: '530', price: 11.99, oldPrice: 15.99, icon: LuVolleyball, image: '/images/products/interactive-ball.webp' },
  { id: 'slow-feeder-bowl', category: 'food', name: 'Slow Feeder Bowl', rating: 4.6, reviews: '410', price: 13.49, icon: LuUtensils, image: '/images/products/slow-feeder-bowl.webp' },
  { id: 'cozy-blanket', category: 'beds', name: 'Cozy Fleece Blanket', rating: 4.7, reviews: '388', price: 18.99, oldPrice: 24.99, badge: 'sale', icon: LuBed, image: '/images/products/cozy-blanket.webp' },
  { id: 'travel-carrier', category: 'carriers', name: 'Soft Travel Carrier', rating: 4.8, reviews: '295', price: 39.99, icon: LuBackpack, image: '/images/products/travel-carrier.webp' },
  { id: 'cat-litter', category: 'litter', name: 'Clumping Cat Litter', rating: 4.6, reviews: '760', price: 15.99, oldPrice: 18.99, badge: 'popular', icon: LuSparkles, image: '/images/products/cat-litter.webp' },
]

// ---------------------------- Medicines (TODO: real stock) ----------------------------
export const MEDICINES = [
  { id: 'dewormer', name: 'Broad-Spectrum Dewormer', note: 'Dogs and cats', rating: 4.8, reviews: '640', price: 7.99, oldPrice: 9.99, badge: 'vet', icon: LuPill, image: '/images/medicines/dewormer.webp' },
  { id: 'flea-tick', name: 'Flea & Tick Spot-On', note: 'Dogs and cats', rating: 4.7, reviews: '910', price: 14.99, oldPrice: 18.99, badge: 'bestseller', icon: LuBug, image: '/images/medicines/flea-tick.webp' },
  { id: 'joint-care', name: 'Joint Support Chews', note: 'Adult and senior dogs', rating: 4.7, reviews: '350', price: 19.99, oldPrice: 24.99, badge: 'popular', icon: LuHeartPulse, image: '/images/medicines/joint-care.webp' },
  { id: 'ear-cleaner', name: 'Gentle Ear Cleaner', note: 'Dogs and cats', rating: 4.6, reviews: '280', price: 8.49, icon: LuEar, image: '/images/medicines/ear-cleaner.webp' },
  { id: 'eye-drops', name: 'Soothing Eye Drops', note: 'Dogs and cats', rating: 4.7, reviews: '215', price: 9.99, oldPrice: 12.49, badge: 'new', icon: LuEye, image: '/images/medicines/eye-drops.webp' },
  { id: 'skin-ointment', name: 'Skin & Coat Ointment', note: 'Dogs and cats', rating: 4.8, reviews: '430', price: 11.49, badge: 'vet', icon: LuBandage, image: '/images/medicines/skin-ointment.webp' },
  { id: 'probiotic-paste', name: 'Probiotic Digestive Paste', note: 'Dogs and cats', rating: 4.6, reviews: '190', price: 12.99, oldPrice: 15.99, badge: 'sale', icon: LuFlaskConical, image: '/images/medicines/probiotic-paste.webp' },
  { id: 'multivitamin', name: 'Daily Multivitamin Syrup', note: 'Puppies and kittens', rating: 4.7, reviews: '325', price: 10.99, icon: LuDroplets, image: '/images/medicines/multivitamin.webp' },
]

// ---------------------------- Vaccines (TODO: real stock) ----------------------------
export const VACCINES = [
  { id: 'rabies', name: 'Rabies Vaccine', note: 'Dogs and cats', rating: 4.9, reviews: '1.4k', price: 12.99, badge: 'core', icon: LuSyringe, image: '/images/vaccines/rabies.webp' },
  { id: 'puppy-core', name: 'Puppy Core Vaccine', note: 'Puppies from 6 weeks', rating: 4.9, reviews: '980', price: 18.99, oldPrice: 22.99, badge: 'core', icon: LuSyringe, image: '/images/vaccines/puppy-core.webp' },
  { id: 'kitten-core', name: 'Kitten Core Vaccine', note: 'Kittens from 8 weeks', rating: 4.8, reviews: '720', price: 18.99, badge: 'core', icon: LuSyringe, image: '/images/vaccines/kitten-core.webp' },
  { id: 'kennel-cough', name: 'Kennel Cough Vaccine', note: 'Dogs', rating: 4.7, reviews: '340', price: 15.49, badge: 'popular', icon: LuShieldCheck, image: '/images/vaccines/kennel-cough.webp' },
  { id: 'lepto', name: 'Leptospirosis Vaccine', note: 'Dogs', rating: 4.7, reviews: '260', price: 14.49, oldPrice: 17.99, badge: 'sale', icon: LuShieldCheck, image: '/images/vaccines/lepto.webp' },
  { id: 'felv', name: 'Feline Leukaemia Vaccine', note: 'Cats', rating: 4.8, reviews: '205', price: 16.99, badge: 'new', icon: LuShieldCheck, image: '/images/vaccines/felv.webp' },
]
