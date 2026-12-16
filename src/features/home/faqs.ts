export const faqGroups = [
  {
    id: "booking",
    title: "Booking a consultation",
    items: [
      { q: "How do I book a consultation?", a: "Choose a doctor, select online or in-clinic care, and pick an available time. Sign in to send your request. UHC will notify you when the clinic confirms it." },
      { q: "Where can I see consultation fees?", a: "Open a doctor's profile to see the fee for each consultation mode they offer." },
      { q: "How can I reschedule an appointment?", a: "Open the appointment in your patient dashboard to see whether you can request a new time. Your existing time stays booked until the clinic approves the change." },
    ],
  },
  {
    id: "online",
    title: "Online appointments",
    items: [
      { q: "Where do I find the link for my video visit?", a: "Open the appointment in your patient dashboard. The join link appears before the consultation once the doctor has shared it." },
      { q: "What device can I use?", a: "You can join from a phone, tablet or computer with a camera, microphone and stable internet connection." },
    ],
  },
  {
    id: "visiting",
    title: "Visiting UHC",
    items: [
      { q: "Where is the UHC clinic?", a: "Find us at C-02, DLF Alameda Central, Sector 73, Gurugram." },
      { q: "Where do I check in?", a: "Check the visit details in your dashboard before leaving and speak to reception when you arrive." },
    ],
  },
  {
    id: "renting",
    title: "Renting a clinic",
    items: [
      { q: "Can I see a clinic room before renting?", a: "Yes. Open Work with us and request a visit. The team will contact you to arrange a tour and discuss your practice needs." },
      { q: "How do I compare Beginner and Advanced clinic features?", a: "Use the clinic type switch on Work with us. Both include the listed practice support, and Advanced adds a dedicated clinic phone number." },
    ],
  },
];

export const homeFaqs = faqGroups.map(({ items }) => items[0]);
