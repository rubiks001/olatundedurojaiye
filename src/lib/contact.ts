/** Shared by the contact form and the route that sends it. */
export const PROBLEM = "Problem with an app";
export const TYPES = ["Job or internship", "Research", "Build project", PROBLEM, "Just saying hi"];

/** Apps whose "Report a problem" link opens /contact?app=<key>. An app can add its own version with &v=. */
export const APPS: Record<string, string> = { runiyomi: "Runiyomi", transight: "Transight" };
export const VERSION_RE = /^\d[\w.-]{0,19}$/;
