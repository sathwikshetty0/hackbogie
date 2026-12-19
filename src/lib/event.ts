import briefs from "./briefs.json";
export const event = {
  date: "12–13 March 2027",
  departure: "2027-03-12T23:35:00+05:30",
  report: "SSSE, Tumakuru",
  teams: 35,
  fee: 1000,
  contact:
    "mailto:Sathwik.shetty@inunity.in?subject=Hack%20Bogie%20sponsorship",
  duration: "≈15 hours",
};
export const tracks = [
  "Railway Innovation",
  "Sustainability",
  "Western Ghats Geotourism",
];
export const topics = [
  "Improve passenger experience, infrastructure and railway operations.",
  "Reduce waste and protect the places along the line.",
  "Connect local communities, landscapes and geological heritage.",
];
export const cases = briefs.map((c) => ({
  ...c,
  track: tracks["RSG".indexOf(c.id[0])],
}));
export const awards = [
  ["Overall winner", 20000],
  ["First runner-up", 12000],
  ["Second runner-up", 7000],
  ...tracks.map((t) => [t + " winner", 5000]),
  ["Special Bogie Awards", 6000],
] as [string, number][];
export const times = [
  ["25 Jan", "Applications open and cases published"],
  ["15 Feb", "Idea submissions close"],
  [
    "16–24 Feb",
    "Online screening · relevance 30%, originality 25%, feasibility 25%, team skills 20%",
  ],
  ["01 Mar", "Selection results announced"],
  ["05 Mar", "Confirmations, consent and any fee due"],
  ["Fri 19:30", "Report at SSSE · ID check and welcome goodies"],
  ["Fri 20:00", "Welcome from SSSE, InUnity and RezonX"],
  ["Fri 20:30", "Briefing and Q&A · no building yet"],
  ["Fri 21:15", "Dinner and coach allotment"],
  ["Fri 22:30", "Safety briefing and transfer"],
  ["Fri 23:05", "Reach Tumakuru station"],
  ["Fri 23:20", "Board · the clock starts"],
  ["Fri 23:35", "16555 departs · product thinking and ideation"],
  ["Sat 00:30", "Mentoring 1 · shape the idea"],
  ["Sat 01:45", "Evaluation 1 · idea pitch"],
  ["Sat 02:45", "Sprint 1 · build in shifts"],
  ["Sat 05:30", "Talaguppa · freshen up and breakfast"],
  ["Sat 05:45", "Optional Jog Falls visit"],
  [
    "Sat 08:00",
    "Ghats data quest · validate with stakeholders and refine the prototype",
  ],
  ["Sat 08:45", "Mentoring 2 · build and break"],
  ["Sat 10:00", "16556 departs · Sprint 3"],
  ["Sat 10:30", "Evaluation 2 · progress check"],
  ["Sat 11:45", "Mentoring 3 · pitch and polish"],
  ["Sat 12:30", "Code and submissions freeze"],
  ["Sat 12:45", "Evaluation 3 · final demonstrations"],
  ["Sat 14:00", "Judges confer · onboard results if needed"],
  ["Sat 14:45", "Expected arrival at Tumakuru"],
  ["Sat 15:30", "Results and prizes at SSSE if feasible"],
];
export const stops = [
  "Tumakuru",
  "Tiptur",
  "Arsikere",
  "Birur",
  "Shivamogga",
  "Sagara",
  "Talaguppa",
  "Tumakuru",
];
export const faq = [
  [
    "Who can apply?",
    "Teams of 3–4 engineering students. Everyone starts on the waiting list. Organisers confirm 30–35 teams after screening. Check your dashboard for your status and event pass.",
  ],
  [
    "Can we start building before boarding?",
    "Apply with a presentation on a listed problem or your own. You can share a prototype link for context. The event build starts after boarding.",
  ],
  [
    "What does it cost?",
    "The proposed fee is ₹" +
      event.fee.toLocaleString("en-IN") +
      " per selected team. Applying is free and does not reserve a railway seat.",
  ],
  [
    "What should we pack?",
    "Bring college ID, signed consent, a laptop, charger, extension board, power bank, water, cap, sunscreen and light jacket. Hardware must run on power banks. Plan for offline use between Birur and Shivamogga.",
  ],
  [
    "How do we test with passengers?",
    "Ask permission first, respect refusals and keep aisles clear. Stay away from open doors and the tracks. Follow the faculty safety briefing.",
  ],
];
export const initial = {
  cases,
  times,
  announcements: "",
  mentors: "",
  judges: "",
  sponsors: [] as { name: string; logo: string }[],
  results: "",
};
