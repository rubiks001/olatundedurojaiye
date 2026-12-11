import { EASE_OUT, FULL, pieceKeyframes, pieceRules } from "@/lib/mark";
import { Mark } from "./Mark";
import { SkipIntro } from "./SkipIntro";

/**
 * Loading animation: the approved logo motion (Brand Guidelines p.16, checked against the MP4).
 * It floats over the page on a faint veil (55% background + slight blur), so the page fills in underneath (as in Project Dock).
 * Pure CSS, so it starts on first paint. introScript picks the variant and ends it:
 *   html[data-intro="full"]    first load of a visit · Scatter 0 → Orbit 1.4 → locked 2.8 → Lockup 4.5 → 6.5 s
 *   html[data-intro="reload"]  every later load (reloads) · Settle only, mark alone, ~1.3 s
 *   html[data-intro-out]       fading out (only once the page has fully loaded)
 *   html[data-intro="skip"]    reduced motion, skipped, or finished
 * While it's up, the header logo holds its first frame; it assembles once the loader has gone.
 * 404 and error pages hide it and play their own "broken" variant instead.
 */
export function IntroLoader() {
  const F = 'html[data-intro="full"] #rb-loader';
  const R = 'html[data-intro="reload"] #rb-loader';
  const ON = 'html[data-intro="full"]:not(:has(.rb-broken)),html[data-intro="reload"]:not(:has(.rb-broken))';
  const reveal = FULL.lockup - 0.8; // the wordmark opens out over 0.8 s, complete at 4.5 s

  const css = `
${pieceKeyframes("rbf", "full")}
${pieceKeyframes("rbr", "reload")}
${pieceRules(F, "rbf", "full", 0, 0.015)}
${pieceRules(R, "rbr", "reload", 0, 0.015)}
/* Critical styles, inline so the loader looks right even before the stylesheet arrives. */
.rb-mark-rev{display:none}[data-theme="dark"] .rb-mark-std{display:none}[data-theme="dark"] .rb-mark-rev{display:block}
#rb-loader{display:none;position:fixed;inset:0;z-index:100;place-items:center;overflow:hidden;background:rgb(255 255 255 / .55);background:color-mix(in srgb,var(--bg) 55%,transparent);-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px);pointer-events:none;transition:opacity .4s ${EASE_OUT}}
html[data-intro="full"] #rb-loader,html[data-intro="reload"] #rb-loader{display:grid}
html[data-intro-out] #rb-loader{opacity:0}
html:has(.rb-broken) #rb-loader{display:none!important}
#rb-loader .rbl-lockup{display:flex;align-items:center}
#rb-loader .rbl-mark{width:13rem;height:9rem;flex:none}
#rb-loader .rbl-text{overflow:hidden;white-space:nowrap;max-width:18rem;padding-left:1.25rem}
#rb-loader .rbl-name{margin:0;font:800 3.5rem/1 var(--font-sans,system-ui,sans-serif);letter-spacing:-.03em;color:var(--heading)}
#rb-loader .rbl-desc{margin:.6rem 0 0;font:500 .8rem/1.4 var(--font-mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
#rb-loader .rbl-skip{position:absolute;right:1.5rem;bottom:1.5rem;pointer-events:auto;background:none;border:0;cursor:pointer;color:var(--muted);font:500 .75rem/1.4 var(--font-mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;padding:.5rem .75rem}
@media (max-width:639px){#rb-loader .rbl-mark{width:7rem;height:5rem}#rb-loader .rbl-name{font-size:2.25rem}#rb-loader .rbl-desc{font-size:.62rem}#rb-loader .rbl-text{padding-left:.75rem;max-width:12rem}}

/* The header logo waits under the loader, holding its first frame. */
:is(${ON}) .rb-head *{animation-play-state:paused!important}

/* Full. The core turns gently into place while the blocks orbit (it never spins). */
${F} .rb-core{animation:rbf-core 1.8s ${EASE_OUT} both}
@keyframes rbf-core{0%{opacity:0;transform:rotate(-24deg) scale(.7)}30%{opacity:1}100%{opacity:1;transform:none}}
/* Lockup: the mark slides left as the wordmark opens out beside it. */
${F} .rbl-text{animation:rbl-open .8s ${EASE_OUT} ${reveal}s both}
${F} .rbl-name{animation:rbl-in .6s ${EASE_OUT} ${reveal + 0.1}s both}
${F} .rbl-desc{animation:rbl-in .6s ${EASE_OUT} ${reveal + 0.35}s both}
@keyframes rbl-open{from{max-width:0;padding-left:0}}
@keyframes rbl-in{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}

/* Reload: the Settle beat only, mark alone (no wordmark). */
${R} .rb-core{animation:rbl-fade .3s ${EASE_OUT} both}
${R} .rbl-text{display:none}
@keyframes rbl-fade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion: reduce){#rb-loader{display:none!important}}
`;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div id="rb-loader" role="status" aria-label="Loading Rubiks">
        <div className="rbl-lockup">
          <Mark className="rbl-mark" label="" />
          <div className="rbl-text">
            <p className="rbl-name">Rubiks</p>
            <p className="rbl-desc">Hardware · Software · AI</p>
          </div>
        </div>
        <SkipIntro />
      </div>
    </>
  );
}
