export const CONCERNS = [
  { title: "Cough, cold or fever", spec: "general-medicine" },
  { title: "Skin, hair or acne", spec: "dermatology" },
  { title: "Child not feeling well", spec: "paediatrics" },
  { title: "Periods or pregnancy", spec: "gynaecology" },
  { title: "Stress, anxiety or sleep", spec: "psychiatry" },
  { title: "BP or heart check-up", spec: "cardiology" },
  { title: "Back or joint pain", spec: "orthopaedics" },
  { title: "Ear, nose or throat", spec: "ent" },
  { title: "Eye or vision problems", spec: "ophthalmology" },
] as const;

export type Concern = (typeof CONCERNS)[number];

export const RENT_FAQS = [
  { q: "What support does UHC provide?", a: "UHC offers ready-to-use clinic spaces, appointment coordination and administrative support. Ask the leasing team what is included in the room and rental agreement you are considering." },
  { q: "How long is the agreement?", a: "Clinics are rented monthly. The leasing team explains the minimum term and notice period during your visit." },
  { q: "Can patients book me online?", a: "Yes. Once your profile is verified, patients can find you in the UHC directory and request online or in-clinic appointments." },
  { q: "Can I visit before deciding?", a: "Yes. Send an enquiry and the leasing team will arrange a visit to the available clinics and shared facilities." },
];
