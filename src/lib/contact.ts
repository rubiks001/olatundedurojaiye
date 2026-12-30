/** Shared by the contact form and the route that sends it. */
export const PROBLEM = "Problem with an app";
export const TYPES = ["Job or internship", "Research", "Build project", PROBLEM, "Just saying hi"];

/** Apps whose "Report a problem" link opens /contact?app=<key>. */
export const APPS: Record<string, string> = { transight: "Transight" };
