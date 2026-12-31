// The Codex++ loader concatenates renderer files in manifest order.
const astraDefaults = {
  phase:'lunar', phaseMotion:'off', strength:55, grid:true, orbit:true, orbitMotion:'play', parallax:false, motion:true, hud:true
};
function astraRead(saved) {
  const state = {...astraDefaults};
  for (const key of Object.keys(state)) {
    const value = saved?.[key];
    if (typeof value !== typeof state[key]) continue;
    if (key==='phase' && !astraPhases.some(p=>p.id===value)) continue;
    if (key==='phaseMotion' && !['on','system','off'].includes(value)) continue;
    if (key==='orbitMotion' && !['play','system','still'].includes(value)) continue;
    if (key==='strength' && (!Number.isInteger(value)||value<0||value>100)) continue;
    state[key]=value;
  }
  return state;
}

window.codexPlus.extension(ctx=>{
  const root=document.documentElement;
  const logo=`<svg xmlns="http://www.w3.org/2000/svg" class="aa-logo" viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 2 36 36 20 24 4 36Z"/><ellipse cx="20" cy="22" rx="21" ry="5" stroke="currentColor" transform="rotate(-24 20 22)" fill="none"/></svg>`;
  const node=(tag,cls)=>{
    const el=document.createElement(tag);
    el.className=cls;
    el.setAttribute('data-codex-plus-ext','ad-astra-codex');
    return el;
  };
  const style=node('style','');
  style.id='codex-plus-ext-ad-astra-codex';
  const dialog=node('dialog','aa-panel');
  dialog.setAttribute('aria-label','孤星主题控制台');
  const panels=new Set(), widgets=new Set();
  let state=astraRead(ctx.storage.get('preferences',{}));
  let phase;
  ctx.effect(()=>{
    const prior=root.getAttribute('data-ad-astra');
    document.head.append(style);
    document.body.append(dialog);
    return ()=>{
      if(dialog.open) dialog.close();
      dialog.remove();style.remove();
      if(prior===null) root.removeAttribute('data-ad-astra');
      else root.setAttribute('data-ad-astra',prior);
      panels.clear();widgets.clear();
    };
  });
  const orbit = astraOrbit(node);
  ctx.effect(()=>orbit.stop);
  const phaseWave=astraPhaseWave(node);
  ctx.effect(()=>phaseWave.stop);
  function apply(){
    phase=astraPhases.find(p=>p.id===state.phase);
    const vars=Object.entries(phase.colors).map(([key,v])=>'--aa-'+key+':'+v+';').join('');
    const field=astraField(phase,state.strength,state.grid,state.orbit);
    const home=state.hud===state.orbit?'var(--aa-field)':astraField(phase,state.strength,state.grid,state.hud);
    const icon=encodeURIComponent(logo.replaceAll('currentColor',phase.colors.accent));
    style.textContent=`html[data-ad-astra]{${vars}--aa-mode:${phase.polarity};--aa-field:${field};
      --aa-home-field:${home};--aa-emblem:url("data:image/svg+xml,${icon}");--aa-phase:"${phase.code.slice(0,5)}";}`+astraCSS+astraSidebarCSS+astraPhaseCSS;
    root.setAttribute('data-ad-astra',phase.id);
    orbit.update(state,phase);
    widgets.forEach(draw=>draw());
    panels.forEach(sync=>sync());
  }
  function save(patch){
    const before=state.phase;
    state=astraRead({...state,...patch});
    if(before!==state.phase) phaseWave.play(state.phase,state.phaseMotion,apply);
    else {
      phaseWave.stop();
      apply();
    }
    try {ctx.storage.set('preferences',state);}
    catch {ctx.toast('当前窗口已应用，偏好保存失败。',{type:'error'});}
  }
  function controls(box,modal){
    const cards=astraPhases.map(p=>{
      const c=p.colors;
      return `<button type="button" data-phase="${p.id}" style="--sw-bg:${c.bg};--sw-fg:${c.ink};--sw-bar:linear-gradient(90deg,${c.accent} 55%,${c.ochre} 55% 78%,${c.teal} 78%)">
        <small>${p.code.slice(0,5)} / ${p.id.toUpperCase()}</small><b>${p.short}</b><i></i></button>`;
    }).join('');
    const toggle=(key,label)=>`<label class="aa-row">${label}<input name="${key}" type="checkbox"></label>`;
    // Only bundled strings are used to build markup. Stored values go through DOM properties.
    box.innerHTML=`<div class="aa-inner">
      <div class="aa-row"><div><span class="aa-micro">RHINE LAB　 /　 Isolated Star</span><h2>孤星 · 主题控制台</h2></div>
      ${modal?'<button type="button" data-close aria-label="关闭">✕</button>':''}</div>
      <div class="aa-options">${cards}</div>
      <p class="aa-micro" aria-live="polite" data-status></p>
      <div class="aa-row aa-playback">主题切换动画
        <div role="group" aria-label="主题切换动画">
          <button type="button" data-phase-motion="on">开启</button>
          <button type="button" data-phase-motion="system">跟随系统</button>
          <button type="button" data-phase-motion="off">关闭</button>
        </div>
      </div>
      <label class="aa-row">背景图层不透明度<input name="strength" type="range" min="0" max="100" step="1"><output></output></label>
      ${toggle('grid','测绘网格')}${toggle('orbit','星轨与刻度')}
      <div class="aa-row aa-playback">星轨动画
        <div role="group" aria-label="星轨动画">
          <button type="button" data-playback="play">播放</button>
          <button type="button" data-playback="system">跟随系统</button>
          <button type="button" data-playback="still">静止</button>
        </div>
      </div>
      ${toggle('parallax','鼠标视差')}${toggle('hud','首页仪表')}${toggle('motion','指示灯呼吸效果')}
      <footer class="aa-row"><span class="aa-micro">LONE TRAIL　 /　 1.2.5</span><button type="button" data-reset>恢复默认</button></footer>
    </div>`;
    const sync=()=>{
      for(const button of box.querySelectorAll('[data-phase]')) button.setAttribute('aria-pressed',String(phase.id===button.dataset.phase));
      for(const button of box.querySelectorAll('[data-phase-motion]')){
        button.setAttribute('aria-pressed',String(state.phaseMotion===button.dataset.phaseMotion));
      }
      for(const button of box.querySelectorAll('[data-playback]')){
        button.setAttribute('aria-pressed',String(state.orbitMotion===button.dataset.playback));
        button.disabled=!state.orbit || state.strength===0;
      }
      for(const el of box.querySelectorAll('[name]')){
        if(el.type==='checkbox') el.checked=state[el.name];
        else if(el.value!==String(state[el.name])) el.value=state[el.name];
      }
      box.querySelector('output').textContent=state.strength+'%';
      box.querySelector('[data-status]').textContent=phase.name+'　·　手动';
    };
    const click=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      if(button.dataset.playback) save({orbitMotion:button.dataset.playback});
      if(button.dataset.phaseMotion) save({phaseMotion:button.dataset.phaseMotion});
      if(button.dataset.phase && button.dataset.phase!==state.phase) save({phase:button.dataset.phase});
      if(button.hasAttribute('data-reset'))save(astraDefaults);
      if(button.hasAttribute('data-close'))dialog.close();
    };
    const change=e=>{
      const el=e.target;
      if(!el.name || (e.type==='input')!==(el.type==='range'))return;
      save({[el.name]:el.type==='checkbox'?el.checked:el.valueAsNumber});
    };
    box.addEventListener('click',click);box.addEventListener('input',change);box.addEventListener('change',change);
    panels.add(sync);sync();
    return ()=>{
      panels.delete(sync);box.removeEventListener('click',click);
      box.removeEventListener('input',change);box.removeEventListener('change',change);
    };
  }
  apply();
  ctx.effect(astraUsage);
  ctx.effect(()=>controls(dialog,true));
  if(typeof ctx.registerSettingsPanel==='function')ctx.registerSettingsPanel({render({container}){
    const box=node('section','aa-panel');container.append(box);
    const stop=controls(box,false);
    return ()=>{stop();box.remove();};
  }});
  ctx.registerSlot({slot:'titlebar',render({container}){
    const el=node('div','aa-unit aa-title');
    el.innerHTML='<button type="button" title="孤星主题控制台" aria-label="打开孤星主题控制台" class="aa-switch"><i class="aa-dot"></i><span></span><span></span></button>';
    const [dot,code,name]=el.firstElementChild.children;
    function draw(){
      dot.classList.toggle('aa-blink',state.motion);
      code.textContent=phase.code.slice(0,5);
      name.textContent=phase.short;
    }
    el.firstElementChild.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();});
    widgets.add(draw);draw();container.append(el);
    return ()=>{widgets.delete(draw);el.remove();};
  }});
});
