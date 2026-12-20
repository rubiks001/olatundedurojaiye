import { motionCubes } from "@/lib/mark";
import { SkipIntro } from "./SkipIntro";

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Loading animation: the approved logo motion (Brand Guidelines p.16, matched to the MP4), drawn in 3D by
 * public/rubiks-motion.js. It floats over the page on a veil, so the page fills in underneath.
 * introScript picks the variant and ends it:
 *   html[data-intro="full"]    first load of a visit · Scatter 0 → Orbit 1.4 → locked 2.8 → Lockup 4.5 → 6.5 s
 *   html[data-intro="reload"]  every later load (reloads) · the small cubes keep circling, the core turns the other way, no name
 *   html[data-intro-out]       fading out (only once the page has fully loaded)
 *   html[data-intro="skip"]    reduced motion, skipped, or finished
 * While it's up, the header logo holds its first frame; it assembles once the loader has gone.
 * 404 and error pages hide it and play their own version (CubeScene).
 */
export function IntroLoader() {
  const ON = 'html[data-intro="full"]:not(:has(.rb-broken)),html[data-intro="reload"]:not(:has(.rb-broken))';

  const css = `
/* Inline so the loader looks right even before the stylesheet arrives. */
.rb-mark-rev{display:none}[data-theme="dark"] .rb-mark-std{display:none}[data-theme="dark"] .rb-mark-rev{display:block}
#rb-loader{display:none;position:fixed;inset:0;z-index:100;place-items:center;overflow:hidden;background:rgb(255 255 255 / .55);background:color-mix(in srgb,var(--bg) 55%,transparent);-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px);pointer-events:none;transition:opacity .4s ${EASE_OUT}}
html[data-intro="full"] #rb-loader,html[data-intro="reload"] #rb-loader{display:grid}
/* The full intro sits on near-plain paper, like the film, so the name stays readable. Reloads keep the faint veil. */
html[data-intro="full"] #rb-loader{background:rgb(255 255 255 / .93);background:color-mix(in srgb,var(--bg) 93%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
/* Weak devices: blurring the whole page again on every frame is the costly part, so a slightly thicker veil replaces it. */
html[data-lite] #rb-loader{background:rgb(255 255 255 / .75);background:color-mix(in srgb,var(--bg) 75%,transparent);-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html[data-lite][data-intro="full"] #rb-loader{background:var(--bg)}
html[data-intro-out] #rb-loader{opacity:0!important}
html:has(.rb-broken) #rb-loader{display:none!important}
#rb-loader canvas{position:absolute;inset:0;width:100%;height:100%}
#rb-loader .rbl-lockup{display:flex;align-items:center}
#rb-loader .rbl-mark{width:13rem;height:9rem;flex:none}
#rb-loader .rbl-text{white-space:nowrap;padding-left:1.25rem}
#rb-loader .rbl-name{margin:0;opacity:0;font:800 3.5rem/1 var(--font-sans,system-ui,sans-serif);letter-spacing:-.03em;color:var(--heading)}
#rb-loader .rbl-desc{margin:.6rem 0 0;opacity:0;font:500 1rem/1.4 var(--font-sans,system-ui,sans-serif);color:var(--muted)}
#rb-loader .rbl-skip{position:absolute;right:1.5rem;bottom:1.5rem;pointer-events:auto;background:none;border:0;cursor:pointer;color:var(--muted);font:500 .75rem/1.4 var(--font-mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;padding:.5rem .75rem}
@media (max-width:639px){#rb-loader .rbl-mark{width:7.5rem;height:5.25rem}#rb-loader .rbl-name{font-size:2.25rem}#rb-loader .rbl-desc{font-size:.75rem}#rb-loader .rbl-text{padding-left:.75rem}}
@media (max-width:339px){#rb-loader .rbl-mark{width:6rem;height:4.2rem}#rb-loader .rbl-name{font-size:1.9rem}#rb-loader .rbl-desc{font-size:.65rem}}
html[data-intro="reload"] #rb-loader .rbl-text{display:none}

/* The header logo waits under the loader, holding its first frame. */
:is(${ON}) .rb-head *{animation-play-state:paused!important}
@media (prefers-reduced-motion: reduce){#rb-loader{display:none!important}}
`;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div id="rb-loader" role="status" aria-label="Loading Rubiks">
        {/* rubiks-motion.js sizes the canvas before React hydrates, so its width and height differ by design */}
        <canvas aria-hidden="true" data-cubes={motionCubes()} suppressHydrationWarning />
        {/* Empty boxes the script measures: where the mark ends up, with the name beside it */}
        <div className="rbl-lockup" aria-hidden="true">
          <div className="rbl-mark" />
          <div className="rbl-text">
            <p className="rbl-name" suppressHydrationWarning>Rubiks</p>
            <p className="rbl-desc" suppressHydrationWarning>Hardware · Software · AI</p>
          </div>
        </div>
        <SkipIntro />
      </div>
    </>
  );
}
