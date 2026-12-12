// Production builds hide fill-ins from visitors; dev (and SHOW_FILLS=1) keeps them highlighted.
export const hideFills = process.env.NODE_ENV === "production" && process.env.SHOW_FILLS !== "1";

export const FILL_RE = /\[(?:ADD|CHECK)[^\]]*\]/g;
