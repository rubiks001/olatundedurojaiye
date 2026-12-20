/**
 * Site-wide settings. Values in [ADD: ...] / [CHECK: ...] are fill-ins from the
 * Content Document v1.1 — run `npm run check:content` before launch.
 * Never put a phone number, home address or student ID here.
 */
export const site = {
  name: "Rubiks",
  person: "Olatunde David Durojaiye",
  tagline: "Beautiful chaos, engineered.",
  descriptor: "Hardware · Software · AI",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://rubiks.website",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "olat.duro@gmail.com",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "https://www.linkedin.com/in/olatunde-david-durojaiye-bb5985207",
  github: "https://github.com/rubiks001", // [CHECK] handle
  cv: "/cv/rubiks-cv-olatunde-durojaiye.pdf",
  replyTime: "2 working days", // [ADD] confirm
  location: "Lagos, Nigeria",
};

/** Search title and description of the home page, and the fallback for any page without its own. */
export const home = {
  title: "Olatunde David Durojaiye (Rubiks) · R&D Engineer, Lagos",
  description: "Olatunde David Durojaiye, known as Rubiks, is an R&D engineer in Lagos building hardware, software, AI and brand identities. See projects and case studies.",
};

export const nav = [
  { href: "/work", label: "Work" },
  { href: "/brand", label: "Brand" },
  { href: "/products", label: "Products" },
  { href: "/research", label: "Research" },
  { href: "/achievements", label: "Achievements" },
  { href: "/the-solve", label: "The Solve" },
  { href: "/about", label: "About" },
];

export const achievementsStrip = [
  "1st place · IEEE IES Hackathon",
  "Treasurer · IEEE PES UNILAG",
  "CITS · UniSchedule",
  "7 brand identities",
];
