/** Shared by the contact form and the route that sends it. */
export const PROBLEM = "Report a problem";
export const TYPES = ["Job or internship", "Research", "Build project", PROBLEM, "Just saying hi"];

/**
 * Products I made myself, for "Report a problem". Team projects have their own contact.
 * An app links to /contact?app=<key> and can add its own version with &v=; /contact?app only opens the choice.
 * Icons: public/images/apps/<key>.webp.
 */
export const APPS: Record<string, { name: string; note: string }> = {
  transight: { name: "Transight", note: "Translator" },
  runiyomi: { name: "Runiyomi", note: "Manga reader" },
  verifirm: { name: "Verifirm", note: "Plagiarism and AI check" },
  olopa: { name: "Olopa", note: "Game" },
  rubiks: { name: "This website", note: "rubiks.website" },
};
export const VERSION_RE = /^\d[\w.-]{0,19}$/;
