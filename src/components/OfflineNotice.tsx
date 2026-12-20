"use client";
import { useEffect, useState } from "react";
import { MotionClip } from "./MotionClip";

/**
 * Says when the connection drops, and when it is back. Also registers public/sw.js, which shows /offline.html
 * instead of the browser's own error when a page is opened with no connection.
 */
export function OfflineNotice() {
  const [state, setState] = useState<"online" | "offline" | "back">("online");
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const lost = () => { setClosed(false); setState("offline"); };
    const found = () => setState((s) => (s === "offline" ? "back" : s));
    if (!navigator.onLine) lost();
    window.addEventListener("offline", lost);
    window.addEventListener("online", found);
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return () => {
      window.removeEventListener("offline", lost);
      window.removeEventListener("online", found);
    };
  }, []);

  useEffect(() => {
    if (state !== "back") return;
    const t = setTimeout(() => setState("online"), 3200);
    return () => clearTimeout(t);
  }, [state]);

  const open = state !== "online" && !closed;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 print:hidden">
      {open && (
        <div className="notice-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-line bg-bg py-2 pl-2 pr-3 shadow-lg">
          <MotionClip kind="offline" mended={state === "back"} className="h-20 w-24 shrink-0" markClassName="h-11 w-16" />
          <p className="flex-1 text-sm text-muted">
            <b className="block text-base text-heading">{state === "back" ? "You're back online" : "No internet"}</b>
            {state === "back" ? "Everything works again." : "New pages won't open until you're connected."}
          </p>
          {state === "offline" && (
            <button type="button" onClick={() => setClosed(true)} aria-label="Close" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl text-muted hover:text-heading">×</button>
          )}
        </div>
      )}
    </div>
  );
}
