/* Render-blocking scripts for <head>. Kept out of client files so they stay plain strings. */

/** Inline, render-blocking script so the saved theme applies before first paint. */
export const themeScript = `try{var t=localStorage.getItem('rb-theme');if(t==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`;

/**
 * Marks weak devices (html[data-lite]) before first paint: little memory or few cores, data saver, a slow-refresh
 * screen, or a device rubiks-motion.js found too slow earlier in this visit. Lite drops blur and draws fewer pixels.
 */
export const liteScript = `try{var n=navigator,m=n.deviceMemory||8,c=n.hardwareConcurrency||8;if(m<=2||c<=2||(m<=4&&c<=4)||(n.connection&&n.connection.saveData)||matchMedia('(update: slow)').matches||sessionStorage.getItem('rb-lite'))document.documentElement.dataset.lite=''}catch(e){}`;

/**
 * Runs before first paint: picks the loader variant and ends it.
 * First load of a visit plays the full 6.5 s logo animation; later loads (reloads) show the
 * small cubes circling without a stop. It leaves only once the page has fully loaded (window "load") and the animation
 * has had its time, counted from its first frame (rubiks-motion.js sets __rbIntroStart), then the header
 * logo plays. If the animation hasn't started by then (script blocked or very slow), it leaves at once.
 * Hard caps clear it regardless. Reduced motion skips it.
 */
export const introScript = `try{var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='skip'}else{var v=sessionStorage.getItem('rb-intro')?'reload':'full';sessionStorage.setItem('rb-intro','1');d.dataset.intro=v;var min=v==='full'?6100:1550,done=0;var end=function(){if(done)return;done=1;if(d.dataset.intro==='skip')return;d.setAttribute('data-intro-out','');setTimeout(function(){d.dataset.intro='skip';d.removeAttribute('data-intro-out')},400)};var ready=function(){var s=window.__rbIntroStart;if(!s){setTimeout(function(){window.__rbIntroStart?ready():end()},300);return}setTimeout(end,Math.max(0,min-(Date.now()-s)))};if(document.readyState==='complete')ready();else addEventListener('load',ready);setTimeout(end,v==='full'?9000:5000);document.addEventListener('DOMContentLoaded',function(){if(document.querySelector('.rb-broken'))d.dataset.intro='skip'})}}catch(e){document.documentElement.dataset.intro='skip'}`;
