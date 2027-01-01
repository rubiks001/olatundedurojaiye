"use client";
import { useSyncExternalStore } from "react";

const never = () => () => {};

/** This year, by the reader's own calendar. Pages are drawn when the site is built, so until then it's the year of that. */
export function Year({ built }: { built: number }) {
  return useSyncExternalStore(never, () => Math.max(built, new Date().getFullYear()), () => built);
}
