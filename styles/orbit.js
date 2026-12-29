// Static vector layer. Only palette literals and validated numeric values enter the SVG.
function astraField(phase, strength, orbit, grid, instruments=orbit) {
  const {ink,accent,teal,ochre} = phase.colors;
  const stars = Array.from({length:42},(_,i) =>
    `<circle cx="${(i*731+i*i*13)%1201}" cy="${(i*127+i*i*3)%797}" r="${i%7===0?1.5:.8}" opacity="${.12+(i%9)*.025}"/>`).join('');
  const ticks = Array.from({length:120},(_,i) =>
    `<path transform="rotate(${i*3} 600 400)" d="M600 94v${i%10===0?15:i%5===0?9:4}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" preserveAspectRatio="none">
    <defs>
      <pattern id="grid" width="120" height="120" patternUnits="userSpaceOnUse">
        <path d="M24 0v120M48 0v120M72 0v120M96 0v120M0 24h120M0 48h120M0 72h120M0 96h120" stroke="${ink}" opacity=".085" stroke-width=".8"/>
        <path d="M120 0H0V120" stroke="${ink}" opacity=".24" fill="none"/>
      </pattern>
      <radialGradient id="h"><stop stop-color="${teal}" stop-opacity=".32"/><stop offset="1" stop-color="${teal}" stop-opacity="0"/></radialGradient>
      <radialGradient id="g"><stop stop-color="${ochre}" stop-opacity=".22"/><stop offset="1" stop-color="${ochre}" stop-opacity="0"/></radialGradient>
    </defs>
    <g opacity="${strength/100}">
      <ellipse cx="820" cy="40" rx="630" ry="420" fill="url(#h)"/>
      <ellipse cx="230" cy="710" rx="520" ry="460" fill="url(#g)"/>
      ${grid?'<rect width="1200" height="800" fill="url(#grid)"/>':''}
      ${orbit?`<g fill="${ink}">${stars}</g>
      <g fill="none" stroke="${ink}" opacity=".21">${ticks}
        <circle cx="600" cy="400" r="280" stroke-dasharray="1 8"/>
        <path d="M600 65v670M265 400h670" stroke-dasharray="2 7"/>
      </g>
      <g fill="none" stroke-width="1.4" transform="rotate(-17 600 400)" stroke="${accent}">
        <ellipse cx="600" cy="400" rx="495" ry="135" opacity=".36"/>
        <circle cx="996" cy="481" r="10" opacity=".48"/><circle cx="996" cy="481" r="3" fill="${accent}"/>
        <path d="M105 400a495 135 0 0 1 128-91" opacity=".38"/>
      </g>
      <g transform="rotate(11 600 400)" stroke="${ochre}" fill="none">
        <ellipse cx="600" cy="400" rx="550" ry="156" stroke-dasharray="6 8" opacity=".46"/>
        <circle cx="160" cy="306.4" r="5" fill="${ochre}"/>
      </g>`:''}
      ${instruments?`<g id="instruments">
      <path fill="none" stroke="${ink}" opacity=".21" d="M80 165h36m-18-18v36m985 430h36m-18-18v36"/>
      <g fill="${ink}" opacity=".32" font-family="monospace" font-size="10" letter-spacing="1.5">
        <text x="64" y="423">SEC-01</text><text x="64" y="439">ARC-09</text>
        <text x="1075" y="355">TRM-04</text><text x="1075" y="371">ORB-12</text>
      </g></g>`:''}
    </g></svg>`;
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}

// 浮动输入框覆盖正文，需要与所在对话窗格使用同一套背景坐标。
// 标题栏、侧栏和分屏宽度都由客户端决定，不能用整个窗口宽度推算。
function astraComposerField(){
  const surfaces=new Map();
  const selector='[data-thread-scroll-footer] [data-codex-composer-root]:not([data-composer-placement=home]) [data-composer-surface-variant]';
  function attach(){
    const live=new Set(document.querySelectorAll(selector));
    for(const [surface,binding] of surfaces){
      if(live.has(surface)&&binding.pane.isConnected&&binding.footer.contains(surface))continue;
      binding.stop();
      surfaces.delete(surface);
    }
    for(const surface of live){
      if(surfaces.has(surface))continue;
      const footer=surface.closest('[data-thread-scroll-footer]');
      // 有的布局将页脚放在滚动区内，有的将二者作为相邻元素。
      const pane=footer.closest('.thread-scroll-container') ??
        footer.closest(':has(> .thread-scroll-container)')?.querySelector(':scope > .thread-scroll-container');
      if(!pane)continue;
      function align(){
        const view=pane.getBoundingClientRect(), box=surface.getBoundingClientRect();
        if(!view.width||!box.width)return;
        const zoom=surface.currentCSSZoom||1;
        const px=n=>(n/zoom).toFixed(3)+'px';
        const crop=px(view.left-box.left)+' '+px(view.top-box.top)+' / '+px(view.width)+' '+px(view.height);
        if(surface.style.getPropertyValue('--aa-crop')!==crop)surface.style.setProperty('--aa-crop',crop);
      }
      const observer=new ResizeObserver(align);
      for(const el of [pane,footer,surface])observer.observe(el);
      pane.addEventListener('scroll',align,{passive:true});
      align();
      surfaces.set(surface,{pane,footer,stop(){
        observer.disconnect();
        pane.removeEventListener('scroll',align);
        surface.style.removeProperty('--aa-crop');
      }});
    }
  }
  attach();
  // 只跟踪输入框挂载与替换，不订阅流式消息的每次变化。
  const timer=setInterval(attach,1000);
  return ()=>{
    clearInterval(timer);
    for(const binding of surfaces.values())binding.stop();
    surfaces.clear();
  };
}
