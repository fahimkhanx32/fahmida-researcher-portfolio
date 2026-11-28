// ---------------------------------------------------------------------------
// Working hours: open every day, 10:00 AM to 10:00 PM, closed only during the Eid vacation.
// The text shown in the footer, branch section and Contact page is SITE.hours in src/config/site.js.
// ---------------------------------------------------------------------------
export const HOURS = {
  timeZone: 'Asia/Dhaka', // the "open now" status always uses Dhaka time, wherever the visitor is
  openHour: 10, // 24-hour clock
  closeHour: 22,
  openLabel: '10:00 AM',
  closeLabel: '10:00 PM',
  // Bangladesh week order. `index` matches JavaScript's getDay() (0 = Sunday).
  days: [
    { short: 'Sat', long: 'Saturday', index: 6 },
    { short: 'Sun', long: 'Sunday', index: 0 },
    { short: 'Mon', long: 'Monday', index: 1 },
    { short: 'Tue', long: 'Tuesday', index: 2 },
    { short: 'Wed', long: 'Wednesday', index: 3 },
    { short: 'Thu', long: 'Thursday', index: 4 },
    { short: 'Fri', long: 'Friday', index: 5 },
  ],
}

// TODO: add the Eid vacation dates each year, e.g. { from: '2027-03-09', to: '2027-03-12', label: 'Eid-ul-Fitr' }
// While today (Dhaka time) falls inside one of these ranges, the section shows "Closed for Eid vacation".
export const EID_VACATION = []
