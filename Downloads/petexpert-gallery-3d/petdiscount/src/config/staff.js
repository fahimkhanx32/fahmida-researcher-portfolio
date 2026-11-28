// ---------------------------------------------------------------------------
// Professional Staff cards. TODO: replace every placeholder below with the clinic's real people.
//   group        – the filter tab the person appears under
//   specialties  – up to 3 short tags shown when the card is opened
//   experience   – shown under the role, e.g. '12+ years'
//   available    – true shows the pulsing "Available today" dot
//   photo        – file in /public/images/team (a missing photo is hidden and an icon shows instead)
// ---------------------------------------------------------------------------
export const STAFF = [
  { id: 'vet-1', name: 'Dr. Full Name', role: 'Senior Veterinarian', group: 'Veterinarians', experience: '15+ years', specialties: ['Internal medicine', 'Dogs & cats', 'Wellness plans'], available: true, photo: '/images/team/staff-1.webp' },
  { id: 'vet-2', name: 'Dr. Full Name', role: 'Veterinary Physician', group: 'Veterinarians', experience: '9+ years', specialties: ['Skin care', 'Vaccination', 'Birds & small pets'], available: true, photo: '/images/team/staff-2.webp' },
  { id: 'vet-3', name: 'Dr. Full Name', role: 'Emergency Veterinarian', group: 'Veterinarians', experience: '7+ years', specialties: ['Emergency care', 'Trauma', 'Critical care'], available: false, photo: '/images/team/staff-3.webp' },
  { id: 'surg-1', name: 'Dr. Full Name', role: 'Veterinary Surgeon', group: 'Surgery & Dental', experience: '12+ years', specialties: ['Soft tissue surgery', 'Spay & neuter', 'Orthopaedics'], available: true, photo: '/images/team/staff-4.webp' },
  { id: 'dent-1', name: 'Dr. Full Name', role: 'Dental Specialist', group: 'Surgery & Dental', experience: '8+ years', specialties: ['Scaling & polishing', 'Gum disease', 'Dental X-ray'], available: false, photo: '/images/team/staff-5.webp' },
  { id: 'nurse-1', name: 'Full Name', role: 'Head Veterinary Nurse', group: 'Nursing & Care', experience: '10+ years', specialties: ['Patient care', 'Anaesthesia support', 'Aftercare'], available: true, photo: '/images/team/staff-6.webp' },
  { id: 'nurse-2', name: 'Full Name', role: 'Veterinary Nurse', group: 'Nursing & Care', experience: '5+ years', specialties: ['Vaccinations', 'Lab tests', 'Gentle handling'], available: true, photo: '/images/team/staff-7.webp' },
  { id: 'care-1', name: 'Full Name', role: 'Grooming & Welfare Lead', group: 'Nursing & Care', experience: '6+ years', specialties: ['Grooming', 'Pet welfare', 'Boarding'], available: false, photo: '/images/team/staff-8.webp' },
]
