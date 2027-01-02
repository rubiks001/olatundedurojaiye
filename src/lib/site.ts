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

/** The games have their own site; /games here is the overview. */
export const gamesUrl = "https://games.rubiks.website";

export const nav = [
  { href: "/work", label: "Work" },
  { href: "/tools", label: "Tools" },
  { href: "/games", label: "Games" },
  { href: "/brand", label: "Brand" },
  { href: "/research", label: "Research" },
  { href: "/achievements", label: "Achievements" },
  { href: "/the-solve", label: "The Solve" },
  { href: "/about", label: "About" },
];

/** Sites that are up, in the order shown, then what is coming (`soon` says where). `page` is the page here about how it was made. Pictures: public/images/sites/<shot>.webp and <shot>-phone.webp. */
export const liveSites: { name: string; note: string; by: string; url?: string; page?: string; shot?: string; cover?: string; soon?: string }[] = [
  { name: "UniSchedule", note: "Lecture and exam timetables for every UNILAG faculty, with the clashes caught. I work on the database, imports, exports, speed and the public site.", by: "Team project at CITS", url: "https://www.unilagtimetable.com", page: "/work/unischedule", shot: "unischedule" },
  { name: "Project Dock", note: "The home for student projects: every draft checked, reviewed, graded and signed in one place. I lead the project and wrote most of the code.", by: "SevenNode Labs", url: "https://www.projectdock.live", page: "/brand/project-dock", shot: "project-dock" },
  { name: "Project Dock Learn", note: "Bite-sized courses, quizzes and certificates anyone can check. I built the first version and keep adding to it with a teammate.", by: "SevenNode Labs", url: "https://learn.projectdock.live", page: "/brand/project-dock", shot: "project-dock-learn" },
  { name: "Transight", note: "Translates text, documents, speech and manga, free on Windows, Mac, Linux, iPhone, Android and Chrome. An optional AI mode explains what people meant.", by: "Translation app · By Rubiks", url: "https://transight.rubiks.website", page: "/brand/transight", shot: "transight" },
  { name: "Runiyomi", note: "A manga reader for Android, built on Mihon and Tachiyomi. Translate the pages as you read, edit your own files, add extensions, and keep one library on all your phones.", by: "Android app · By Rubiks", url: "https://runiyomi.rubiks.website", page: "/brand/runiyomi", shot: "runiyomi" },
  { name: "Rubiks", note: "This site: cubes you can push, spin and break.", by: "Personal site", url: "https://rubiks.website", shot: "rubiks" },
  { name: "Verifirm", note: "Checks documents for plagiarism and AI writing, and shows the evidence. The Android app is coming soon to Google Play.", by: "Web and Android app · By Rubiks", url: "https://verifirm.rubiks.website", page: "/brand/verifirm", shot: "verifirm" },
  { name: "Rubiks Games", note: "Free browser games for you and your friends. Start with Olopa, the police catch thief paper game from school.", by: "Games · By Rubiks", url: "https://games.rubiks.website", page: "/brand/olopa", shot: "rubiks-games" },
];

export const achievementsStrip = [
  "1st place · IEEE IES Hackathon",
  "Treasurer · IEEE PES UNILAG",
  "CITS · UniSchedule",
  "10 brand identities",
];
