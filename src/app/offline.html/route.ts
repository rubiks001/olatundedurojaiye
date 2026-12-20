import { liteScript, themeScript } from "@/lib/inline-scripts";
import { motionCubes } from "@/lib/mark";

export const dynamic = "force-static";

/**
 * The page shown when there is no connection. public/sw.js saves it ahead of time, so everything it needs is in here,
 * apart from rubiks-motion.js, which is saved with it. It opens the page that was asked for once the site answers again.
 */
export function GET() {
  const cubes = motionCubes().replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const html = `<!doctype html>
<html lang="en" data-intro="skip">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>No internet · Rubiks</title>
<script>${themeScript}${liteScript}</script>
<style>
:root{--bg:#fff;--panel:#f3effd;--heading:#1a1033;--muted:#5b5470;--accent:#7c3aed}
[data-theme=dark]{--bg:#140b2b;--panel:#211543;--heading:#f3effd;--muted:#b8afd6;--accent:#a78bfa;color-scheme:dark}
*{box-sizing:border-box;margin:0}
body{min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:1.5rem;background:var(--bg);color:var(--heading);font:400 1.125rem/1.6 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
main{width:100%;max-width:34rem}
.art{position:relative;display:grid;place-items:center;height:min(18rem,42vh);border-radius:1.5rem;background:var(--panel)}
canvas{position:absolute;inset:0;width:100%;height:100%}
.mark{width:min(14rem,60%);height:55%}
.label{margin-top:2rem;font:500 .8rem/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}
h1{margin-top:.75rem;font-size:clamp(2rem,8vw,3.25rem);font-weight:800;line-height:1.05;letter-spacing:-.03em}
p.note{margin-top:1rem;color:var(--muted)}
button{margin-top:1.75rem;min-height:3rem;padding:0 1.5rem;border:0;border-radius:.75rem;background:#7c3aed;color:#fff;font:600 1rem/1 inherit;font-family:inherit;cursor:pointer}
button:hover{background:#4c1d95}
button:focus-visible{outline:3px solid #0a5cff;outline-offset:3px}
</style>
</head>
<body>
<main>
<div class="art"><canvas data-cubes="${cubes}" aria-hidden="true"></canvas><div class="mark"></div></div>
<p class="label">No internet</p>
<h1>Can't quite connect.</h1>
<p class="note" role="status">This page will open by itself when your connection is back.</p>
<button type="button">Try again</button>
</main>
<script>
(function(){
  var clip,done=0,busy=0,note=document.querySelector('.note'),button=document.querySelector('button');
  function start(){if(clip||!window.RubiksMotion)return;clip=RubiksMotion.clip({canvas:document.querySelector('canvas'),mark:document.querySelector('.mark'),full:false,kind:'offline'});clip.play()}
  function check(asked){
    if(done||busy)return;busy=1;if(asked)note.textContent='Checking…';
    fetch('/robots.txt',{method:'HEAD',cache:'no-store'}).then(function(r){if(!r.ok)throw 0;done=1;note.textContent="You're back. Opening the page…";if(clip)clip.mend();setTimeout(function(){location.reload()},1400)})
      .catch(function(){if(asked)note.textContent='Still no connection. This page will open by itself when you are back.'}).then(function(){busy=0});
  }
  addEventListener('rubiks-motion',start);start();
  addEventListener('online',function(){check()});
  button.addEventListener('click',function(){check(1)});
  setInterval(function(){if(!document.hidden)check()},8000);
})();
</script>
<script async src="/rubiks-motion.js"></script>
</body>
</html>
`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" } });
}
