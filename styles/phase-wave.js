// Ad Astra v1.3.2 · Apollyonin · MIT (see LICENSE)
// Port of shockwave.ts and stage-and-effects.css. Only a manual change of palette starts a wave.
const astraPhaseCSS = `
#aa-phase-wave {
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;
  margin:0;padding:0;border:none;background:transparent;box-shadow:none;
  z-index:9999997;pointer-events:none;overflow:hidden;contain:strict;
  display:flex;align-items:center;justify-content:center;
}
#aa-phase-wave::backdrop {background:transparent;pointer-events:none}
#aa-phase-wave > * {box-sizing:border-box;pointer-events:none;will-change:transform,opacity}
html:active-view-transition-type(aa-phase)::view-transition-group(root) {
  animation-duration:300ms;
}
html:active-view-transition-type(aa-phase)::view-transition-old(root) {
  animation:aaPhaseOut 300ms ease-in-out both;mix-blend-mode:normal;z-index:1;
}
html:active-view-transition-type(aa-phase)::view-transition-new(root) {
  animation:none;mix-blend-mode:normal;
}
html:active-view-transition-type(aa-phase)::view-transition { pointer-events: none; }
html[data-ad-astra]:active-view-transition-type(aa-phase) { transition: none; }
@keyframes aaPhaseOut { from { opacity: 1; } to { opacity: 0; } }
#aa-phase-wave .aa-pw-ring {
  position:relative;width:60px;height:60px;border-radius:50%;border:2px solid var(--aa-accent);
  box-shadow:0 0 28px var(--aa-ochre), inset 0 0 20px var(--aa-teal);
  animation:aaShockwave 660ms ease-in-out both;
}
#aa-phase-wave .aa-pw-ring-2 {
  position:absolute;width:44px;height:44px;border-width:1.5px;border-color:var(--aa-teal);
  box-shadow:0 0 18px var(--aa-teal);
  animation:aaPwRing2 710ms ease-in-out 55ms both;
}
#aa-phase-wave.aa-rhine .aa-pw-ring {
  border-color:var(--aa-accent);box-shadow:0 0 26px var(--aa-ochre), inset 0 0 18px var(--aa-ochre);
}
#aa-phase-wave .aa-pw-reticle {
  position:absolute;width:196px;height:196px;color:var(--aa-ochre);opacity:0;
  animation:aaPwReticleLock 760ms ease-in-out both;
}
#aa-phase-wave .aa-pw-beam {
  position:absolute;left:0;right:0;top:0;height:3px;
  background:linear-gradient(90deg, var(--aa-accent), var(--aa-ochre), var(--aa-teal));
  box-shadow:0 0 22px var(--aa-ochre);
  animation:aaBeamSweep 610ms ease-in-out both;
}
#aa-phase-wave.aa-rhine .aa-pw-beam {
  background:linear-gradient(90deg, transparent 0%, var(--aa-ochre) 30%, var(--aa-accent) 70%, transparent 100%);
}
#aa-phase-wave .aa-pw-crt-flash {
  position:absolute;inset:0;
  background:radial-gradient(ellipse 84% 72% at 50% 48%, rgba(240, 240, 240, 0.14) 0%, rgba(20, 20, 20, 0.22) 100%);
  opacity:0;
  animation:aaPwCrtFlash 530ms ease-in-out both;
}
#aa-phase-wave .aa-pw-crt-band {
  position:absolute;left:0;right:0;top:0;height:44px;
  background:linear-gradient(180deg, transparent 0%, rgba(240, 240, 240, 0.26) 45%, rgba(240, 240, 240, 0.48) 50%, rgba(240, 240, 240, 0.18) 60%, transparent 100%);
  border-top:1px solid rgba(240, 240, 240, 0.45);border-bottom:1px solid rgba(240, 240, 240, 0.35);
  opacity:0;
  animation:aaPwCrtBand 600ms ease-in-out both;
}
@keyframes aaShockwave {
  0% { transform: scale(.55); opacity: 0; }
  20% { opacity: .74; }
  100% { transform: scale(24); opacity: 0; }
}
@keyframes aaPwRing2 {
  0% { transform: scale(.65); opacity: 0; }
  22% { opacity: .62; }
  100% { transform: scale(18); opacity: 0; }
}
@keyframes aaPwReticleLock {
  0% { opacity: 0; transform: scale(1.38) rotate(-32deg); }
  28% { opacity: 0.94; transform: scale(1) rotate(0deg); }
  75% { opacity: 0.72; transform: scale(1.06) rotate(12deg); }
  100% { opacity: 0; transform: scale(1.25) rotate(24deg); }
}
@keyframes aaPwCrtFlash {
  0% { opacity: 0; }
  30% { opacity: 0.54; }
  100% { opacity: 0; }
}
@keyframes aaPwCrtBand {
  0% { transform: translate3d(0, 48vh, 0) scaleY(1.8); opacity: 0; }
  18% { opacity: 0.92; }
  78% { transform: translate3d(0, 12vh, 0) scaleY(0.75); opacity: 0.55; }
  100% { transform: translate3d(0, -48px, 0) scaleY(0.4); opacity: 0; }
}
@keyframes aaBeamSweep { 0% { transform: translate3d(0, -6px, 0); opacity: 0; } 18% { opacity: 1; } 100% { transform: translate3d(0, 100vh, 0); opacity: 0; } }
`;

function astraPhaseWave(node) {
  let wave, timer, transition;
  function clearWave() {
    clearTimeout(timer);
    wave?.remove();
    wave = null;
  }
  function stop() {
    transition?.skipTransition();
    transition = null;
    clearWave();
  }
  function show(id) {
    const layer = node('div','aa-'+id);
    layer.id = 'aa-phase-wave';
    layer.setAttribute('aria-hidden','true');
    // A manual popover keeps the effect above the modal without moving focus or closing the controls.
    if (layer.showPopover) layer.popover = 'manual';
    if (id === 'monochrome') {
      // Keep the rolling band, omit the channel label over the workspace.
      layer.innerHTML = '<div class="aa-pw-crt-flash"></div><div class="aa-pw-crt-band"></div>';
    } else {
      const center = id === 'rhine' ? `<svg class="aa-pw-reticle" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <circle cx="90" cy="90" r="74" stroke="currentColor" stroke-width="1.2" stroke-dasharray="8 5" opacity="0.65"/>
      <circle cx="90" cy="90" r="52" stroke="currentColor" stroke-width="1.6" opacity="0.9"/>
      <circle cx="90" cy="90" r="28" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
      <line x1="6" y1="90" x2="34" y2="90" stroke="currentColor" stroke-width="1.5"/>
      <line x1="146" y1="90" x2="174" y2="90" stroke="currentColor" stroke-width="1.5"/>
      <line x1="90" y1="6" x2="90" y2="34" stroke="currentColor" stroke-width="1.5"/>
      <line x1="90" y1="146" x2="90" y2="174" stroke="currentColor" stroke-width="1.5"/>
      </svg>` : '<div class="aa-pw-ring aa-pw-ring-2"></div>';
      layer.innerHTML = '<div class="aa-pw-ring"></div>'+center+'<div class="aa-pw-beam"></div>';
    }
    wave = layer;
    document.body.append(layer);
    try { layer.showPopover?.(); } catch { layer.removeAttribute('popover'); }
    // Only the longest animation owns cleanup. A cancelled wave must never remove its successor.
    layer.querySelector('.aa-pw-ring-2,.aa-pw-reticle,.aa-pw-crt-band').addEventListener('animationend',()=>{
      if (wave === layer) clearWave();
    }, {once:true});
    timer = setTimeout(clearWave,1500);
  }
  function play(id,mode,apply) {
    stop();
    if (mode === 'off' || document.hidden ||
        (mode === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      apply();
      return;
    }
    const update = () => { apply(); show(id); };
    // Never interrupt a transition owned by Codex. Older renderers still get the wave.
    if (!document.startViewTransition || !CSS.supports('selector(:active-view-transition-type(aa-phase))') ||
        document.documentElement.matches(':active-view-transition')) {
      update();
      return;
    }
    try {
      const tx = document.startViewTransition({types:['aa-phase'], update:()=>{
        if (transition === tx) update();
      }});
      transition = tx;
      tx.ready.catch(()=>{}); // A second click can skip the first snapshot.
      const release = () => { if (transition === tx) transition = null; };
      tx.finished.then(release,release);
    } catch { update(); }
  }
  return {play,stop};
}
