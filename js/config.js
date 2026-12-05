/* EDIT THIS FILE to update names, dates, venues, event schedules and livestream. */
const haldiAndMehendiDate = '19 Dec 2026';

window.WEDDING_CONFIG = {
  couple: { bride: 'Geethika', groom: 'Kishore Kumar' },
  wedding: {
    dateISO: '2026-12-21T09:00:00+05:30',
    dateLabel: 'Monday, 21 December 2026',
    dateShort: '21 Dec 2026',
    time: '9:00 AM onwards',
    lunch: '12:00 PM onwards',
    venue: 'S.V. Function Hall',
    address: 'Jawaharlal Nehru Road, Venkateshwara Nagar, Rajahmundry, Andhra Pradesh',
    mapsURL: 'https://www.google.com/maps/search/?api=1&query=S.V.+Function+Hall+Jawaharlal+Nehru+Road+Rajahmundry'
  },
  reception: {
    dateISO: '2026-12-21T09:00:00+05:30',
    dateLabel: 'Monday, 21 December 2026',
    dateShort: '21 Dec 2026',
    time: '12:00 PM onwards',
    venue: 'S.V. Function Hall',
    address: 'Jawaharlal Nehru Road, Venkateshwara Nagar, Rajahmundry, Andhra Pradesh',
    mapsURL: 'https://www.google.com/maps/search/?api=1&query=S.V.+Function+Hall+Jawaharlal+Nehru+Road+Rajahmundry'
  },
  events: {
    haldi: { name: 'Haldi', when: `${haldiAndMehendiDate} · 10:00 AM`, venue: 'Venue to be announced' },
    mehendi: { name: 'Mehendi', icon: '❀', description: 'A celebration of colour, joy and beautiful beginnings.', when: `${haldiAndMehendiDate} · 2:00 PM`, venue: 'Venue to be announced' },
    sangeet: { name: 'Sangeet', icon: '♫', description: 'An evening of music, dance and memories.', when: '19 Dec 2026: 5:00 PM', venue: 'Venue to be announced' },
    wedding: { name: 'Wedding', icon: '✝', description: 'Join us as we celebrate our Christian wedding ceremony.' },
    reception: { name: 'Reception', icon: '✧', description: 'Celebrate the beginning of our new chapter together.', when: 'Monday, 21 December 2026 12:00 PM Onwards', venue: 'Venue to be announced' }
  },
  livestream: { youtubeURL: 'https://youtube.com/live/ii-iFdDaSoI?feature=share',videoId: "WeddingVideoLive", startISO: '2026-12-21T09:00:00+05:30' }
};
