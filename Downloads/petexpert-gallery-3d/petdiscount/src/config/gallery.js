// ---------------------------------------------------------------------------
// Gallery photos. TODO: replace the titles and captions with real ones and add the photos to
// /public/images/gallery (until a photo exists, the tile shows a coloured card with an icon).
//   category – the filter tab it belongs to (see GALLERY_CATEGORIES)
//   size     – tile shape in the "All" view: 'big' (2x2), 'wide' (2x1), 'tall' (1x2) or '' (1x1)
// ---------------------------------------------------------------------------
import { LuBath, LuCalendarHeart, LuCat, LuDog, LuGift, LuHeartPulse, LuHouse, LuHousePlus, LuMicroscope, LuScissors, LuStethoscope, LuSyringe, LuUsers } from 'react-icons/lu'

export const GALLERY_CATEGORIES = [
  { id: 'clinic', label: 'Our Clinic' },
  { id: 'care', label: 'Pets & Care' },
  { id: 'adoption', label: 'Adoption' },
  { id: 'events', label: 'Events' },
]

export const GALLERY = [
  { id: 'g01', category: 'clinic', size: 'big', icon: LuHouse, title: 'Reception & waiting area', caption: 'A calm, clean welcome for you and your pet.', image: '/images/gallery/gallery-01.webp' },
  { id: 'g02', category: 'care', size: '', icon: LuDog, title: 'A happy patient', caption: 'Every visit ends with a wagging tail.', image: '/images/gallery/gallery-02.webp' },
  { id: 'g03', category: 'clinic', size: 'tall', icon: LuStethoscope, title: 'Consultation room', caption: 'Unhurried check-ups with our vets.', image: '/images/gallery/gallery-03.webp' },
  { id: 'g04', category: 'care', size: '', icon: LuSyringe, title: 'Vaccination day', caption: 'Gentle handling, from the first shot.', image: '/images/gallery/gallery-04.webp' },
  { id: 'g05', category: 'adoption', size: 'wide', icon: LuHousePlus, title: 'Finding a forever home', caption: 'Adoption day at the clinic.', image: '/images/gallery/gallery-05.webp' },
  { id: 'g06', category: 'clinic', size: '', icon: LuMicroscope, title: 'Diagnostic lab', caption: 'On-site tests for faster answers.', image: '/images/gallery/gallery-06.webp' },
  { id: 'g07', category: 'care', size: '', icon: LuBath, title: 'Grooming & wellness', caption: 'Clean, comfortable and cared for.', image: '/images/gallery/gallery-07.webp' },
  { id: 'g08', category: 'events', size: 'tall', icon: LuUsers, title: 'Pet owners’ meet-up', caption: 'Tips, treats and new friends.', image: '/images/gallery/gallery-08.webp' },
  { id: 'g09', category: 'adoption', size: 'wide', icon: LuCat, title: 'Kittens looking for a home', caption: 'Small paws, big personalities.', image: '/images/gallery/gallery-09.webp' },
  { id: 'g10', category: 'clinic', size: '', icon: LuScissors, title: 'Surgery theatre', caption: 'Careful, monitored surgical care.', image: '/images/gallery/gallery-10.webp' },
  { id: 'g11', category: 'events', size: '', icon: LuGift, title: 'Festival offers day', caption: 'Seasonal gifts for our regulars.', image: '/images/gallery/gallery-11.webp' },
  { id: 'g12', category: 'care', size: '', icon: LuHeartPulse, title: 'Recovery & aftercare', caption: 'Rest, comfort and close watching.', image: '/images/gallery/gallery-12.webp' },
  { id: 'g13', category: 'events', size: '', icon: LuCalendarHeart, title: 'Awareness camp', caption: 'Free advice for the community.', image: '/images/gallery/gallery-13.webp' },
]

// Tile shapes (for 2 columns on phones and 4 from small screens up)
export const SIZE_CLASS = {
  big: 'col-span-2 row-span-2',
  wide: 'col-span-2',
  tall: 'row-span-2',
  '': '',
}
