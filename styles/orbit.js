// 网格、色晕和首页仪表留在静态背景里，滚动和动画都不必重新生成 SVG。
function astraField(phase, strength, grid, instruments) {
  const {ink, horizon, glowSecondary, gridMinor, gridMajor} = phase.colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
    <defs>
      <pattern id="grid" width="144" height="144" patternUnits="userSpaceOnUse">
        <path d="M24 0v144M48 0v144M72 0v144M96 0v144M120 0v144M0 24h144M0 48h144M0 72h144M0 96h144M0 120h144" stroke="${gridMinor}"/>
        <path d="M144 .5H.5V144" stroke="${gridMajor}" fill="none"/>
      </pattern>
      <radialGradient id="h"><stop stop-color="${horizon}"/><stop offset="1" stop-color="${horizon}" stop-opacity="0"/></radialGradient>
      <radialGradient id="g"><stop stop-color="${glowSecondary}"/><stop offset="1" stop-color="${glowSecondary}" stop-opacity="0"/></radialGradient>
    </defs>
    <g opacity="${strength/100}">
      <ellipse cx="74%" cy="8%" rx="59.4%" ry="31.68%" fill="url(#h)"/>
      <ellipse cx="14%" cy="88%" rx="45%" ry="55%" fill="url(#g)"/>
      ${grid?'<rect width="100%" height="100%" fill="url(#grid)"/>':''}
      ${instruments?`<svg id="instruments" viewBox="0 0 1200 800" preserveAspectRatio="none">
      <path fill="none" stroke="${ink}" opacity=".21" d="M80 165h36m-18-18v36m985 430h36m-18-18v36"/>
      <g fill="${ink}" opacity=".32" font-family="monospace" font-size="10" letter-spacing="1.5">
        <text x="64" y="423">SEC-01</text><text x="64" y="439">ARC-09</text>
        <text x="1075" y="355">TRM-04</text><text x="1075" y="371">ORB-12</text>
      </g></svg>`:''}
    </g></svg>`;
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}

// 改编自 Apollyonin / Ad Astra，MIT，见 LICENSE。
// packages/host-overlay/src/effects/canvas-fx.ts @ f20024b，保留三套浅色仪表盘。
// 使用原版 Canvas 调色值，和文字、按钮的配色分开。
const astraPlates = {
  lunar: ['190,70,55', '223,159,75', '117,102,87', 'SELENE // SURVEY GRID'],
  rhine: ['221,101,40', '233,157,62', '107,87,66', 'RHINE // DATUM 08'],
  monochrome: ['82,84,89', '143,145,148', '56,59,61', 'SMPTE // 525i · LUMA']
};

function astraDrawOrbit(ctx, w, h, phase, sec, pxOff, pyOff, streamBoost, moving, strength) {
  const presetId = phase.id;
  const [primary, alternate, mote, legend] = astraPlates[presetId];
  // 默认 55% 对应原版线条透明度，滑轨仍可向两侧调节。
  const gain = strength / 55;
  const rgba = (rgb, alpha) => `rgba(${rgb},${(alpha * gain).toFixed(3)})`;
  const accent = rgba(primary, .46);
  const secondary = rgba(alternate, .34);
  const ink = rgba(mote, .28);
  const muted = rgba(mote, .14);
  ctx.clearRect(0, 0, w, h);

  const cx = w * 0.50 + pxOff;
  const cy = h * 0.50 + pyOff;
  const haloR = Math.min(w, h) * 0.56;
  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, haloR);
  halo.addColorStop(0, rgba(primary, 0.055 * streamBoost));
  halo.addColorStop(0.45, rgba(alternate, 0.03 * streamBoost));
  halo.addColorStop(1, rgba(alternate, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  ctx.strokeStyle = muted;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let x = 24; x < w - 24; x += 28) {
    const major = (x - 24) % 140 === 0;
    const len = major ? 9 : 4.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, len);
    ctx.moveTo(x, h);
    ctx.lineTo(x, h - len);
  }
  for (let y = 24; y < h - 24; y += 28) {
    const major = (y - 24) % 140 === 0;
    const len = major ? 9 : 4.5;
    ctx.moveTo(0, y);
    ctx.lineTo(len, y);
    ctx.moveTo(w, y);
    ctx.lineTo(w - len, y);
  }
  ctx.stroke();

  ctx.strokeStyle = secondary;
  ctx.lineWidth = 1;
  ctx.beginPath();
  // 左下角留给输入框工具栏。
  for (const [fx, fy] of [[22, 22], [w - 22, 22], [w - 22, h - 22]]) {
    ctx.moveTo(fx - 7, fy);
    ctx.lineTo(fx + 7, fy);
    ctx.moveTo(fx, fy - 7);
    ctx.lineTo(fx, fy + 7);
  }
  ctx.stroke();

  // 雷达扇面和 48 个方位刻度各自匀速旋转。
  const colR = Math.min(w, h) * 0.29;
  const sweepA = sec * 0.16;
  ctx.save();
  ctx.translate(cx, cy);
  const fanGrad = ctx.createRadialGradient(0, 0, colR * 0.15, 0, 0, colR);
  fanGrad.addColorStop(0, rgba(primary, 0));
  fanGrad.addColorStop(0.7, rgba(primary, 0.045 * streamBoost));
  fanGrad.addColorStop(1, rgba(alternate, 0));
  ctx.fillStyle = fanGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, colR, sweepA - 0.55, sweepA);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = muted;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let t = 0; t < 48; t += 1) {
    const ang = (t / 48) * Math.PI * 2 + sec * 0.012;
    const major = t % 12 === 0;
    const r0 = colR * (major ? 0.94 : 0.975);
    const r1 = colR * (major ? 1.04 : 1.01);
    ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
    ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
  }
  ctx.stroke();

  ctx.save();
  ctx.lineWidth = 1;
  if (presetId === 'lunar' || presetId === 'rhine') {
    const pitch = colR / (presetId === 'rhine' ? 8 : 5);
    ctx.beginPath();
    ctx.arc(0, 0, colR * .92, 0, Math.PI * 2);
    ctx.clip();
    ctx.beginPath();
    for (let i = -8; i <= 8; i++) {
      ctx.moveTo(i * pitch, -colR);
      ctx.lineTo(i * pitch, colR);
      ctx.moveTo(-colR, i * pitch);
      ctx.lineTo(colR, i * pitch);
    }
    ctx.setLineDash(presetId === 'lunar' ? [2, 5] : [9, 3]);
    ctx.stroke();
  } else {
    // 保存者的七级灰阶测试条。
    const step = Math.max(5, Math.round(colR / 9));
    ctx.translate(-3.5 * step, -colR * .72);
    ctx.fillStyle = ink;
    for (let i = 0; i < 7; i++) {
      ctx.globalAlpha = 1 - i / 8;
      ctx.fillRect(i * step, 0, step - 1, step * 1.4);
      ctx.globalAlpha = (i + 1) / 8;
      ctx.fillRect(i * step, step * 1.4 + 2, step - 1, 3);
    }
  }
  ctx.restore();

  // 以对话窗格为中心，分别绘制两条倾斜的椭圆轨道。
  ctx.rotate(-0.18);
  for (let i = 0; i < 2; i += 1) {
    const rx = w * (0.30 + i * 0.06);
    const ry = h * (0.125 + i * 0.032);
    const rot = i ? 0.28 : -0.11;
    ctx.save();
    ctx.rotate(rot);
    ctx.strokeStyle = i === 0 ? accent : secondary;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = i === 0 ? 1.05 : 0.8;
    ctx.setLineDash(i === 0 ? [] : [5, 7]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 角速度按秒计算，反向轨道的尾弧也要反转。
    const a = sec * (i ? -0.26 : 0.34) + i * 2.4;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, a - (i ? -0.35 : 0.35), a, i === 1);
    ctx.stroke();

    const px = Math.cos(a) * rx;
    const py = Math.sin(a) * ry;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = i === 0 ? accent : secondary;
    ctx.fillRect(px - 2.2, py - 2.2, 4.4, 4.4);
    ctx.restore();
  }
  ctx.restore();

  if (presetId === 'monochrome') {
    ctx.strokeStyle = rgba(mote, 0.045);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 2; y < h; y += 4) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  ctx.font = '600 10px "JetBrains Mono Variable", "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = ink;
  ctx.fillText(legend, Math.min(w - 180, cx + w * 0.18), Math.max(42, cy - h * 0.16));
  ctx.fillText('RHINE LAB · TRM-01 // ORBITAL PLATE', Math.max(24, cx - w * 0.30), Math.min(h - 46, cy + h * 0.22));

  // 原版舞台的 14 秒扫描线，和星轨共用时钟，浮动输入框里也能连续显示。
  if (moving) {
    const t = sec % 14 / 14;
    const strip = ctx.createLinearGradient(0, 0, w, 0);
    strip.addColorStop(0, 'transparent');
    strip.addColorStop(.24, phase.colors.teal);
    strip.addColorStop(.5, phase.colors.ochre);
    strip.addColorStop(.76, phase.colors.accent);
    strip.addColorStop(1, 'transparent');
    ctx.globalAlpha = .09 * gain * Math.min(1, t / .08, (1 - t) / .08);
    ctx.fillStyle = strip;
    ctx.fillRect(0, t * h, w, 2);
    ctx.globalAlpha = 1;
  }
}

// 窗格绘制一帧，浮动输入区从同一帧裁取，避免两套动画相位不同。
// 在布局变化时测量，正常播放期间不读取布局，也不订阅流式消息的 DOM 更新。
function astraOrbit(node) {
  const panes = new Map(), crops = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const options = {passive:true, signal:events.signal};
  const paneSelector = 'main[data-app-shell-main-surface]:not(:has(.thread-scroll-container)),.thread-scroll-container';
  const surfaceSelector = '[data-thread-scroll-footer] [data-codex-composer-root]:not([data-composer-placement=home]) [data-composer-surface-variant]';
  let state, phase, enabled, moving, streaming = false;
  const frameMs = 1000 / 60;
  let focused = true, frame = 0, nextDraw = 0, lastDraw = 0, scrolled = false;
  let mouseX = 0, mouseY = 0, dx = 0, dy = 0, boost = 1;

  function layer(host, cls) {
    const item = {host, w:0, h:0};
    if (!enabled) return item;
    const canvas = node('canvas', cls);
    canvas.setAttribute('aria-hidden','true');
    const ctx = canvas.getContext('2d', {alpha:true});
    if (!ctx) return item;
    if (cls === 'aa-orbit-crop' && getComputedStyle(host).position === 'static') {
      canvas.classList.add('aa-crop-static');
    }
    host.append(canvas);
    return {...item, canvas, ctx};
  }

  function size(item, rect) {
    const zoom = item.host.currentCSSZoom || 1;
    item.w = rect.width / zoom;
    item.h = rect.height / zoom;
    if (!item.ctx || !item.w || !item.h) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(item.w * dpr));
    const h = Math.max(1, Math.floor(item.h * dpr));
    if (item.canvas.width !== w) item.canvas.width = w;
    if (item.canvas.height !== h) item.canvas.height = h;
    item.ctx.setTransform(w/item.w, 0, 0, h/item.h, 0, 0);
  }

  function copy(crop) {
    const {ctx, w, h, pane} = crop;
    if (!ctx || !w || !h) return;
    ctx.clearRect(0, 0, w, h);
    if (pane.ctx && pane.w && pane.h && crop.width && crop.height) {
      // 只取输入框覆盖的像素，避免为小画布缩放整个对话窗格。
      const sx = pane.canvas.width / crop.width, sy = pane.canvas.height / crop.height;
      ctx.drawImage(pane.canvas, -crop.x*sx, -crop.y*sy, w*sx, h*sy, 0, 0, w, h);
    }
  }

  // 如果容器本身创建了 fixed 定位的包含块，补偿滚动产生的位移也会计入
  // scrollHeight。内容缩短时先撤销补偿，让浏览器按真实内容限制滚动范围。
  function watchContent(pane) {
    if (pane.content) return;
    const observer = new ResizeObserver(() => {
      if (!pane.y || pane.host.scrollHeight > pane.host.clientHeight + pane.y + 1) return;
      pane.canvas.style.removeProperty('translate');
      pane.x = pane.y = 0;
      align();
      for (const crop of crops.values()) if (crop.pane === pane) copy(crop);
    });
    const observe = () => {
      observer.disconnect();
      for (const child of pane.host.children) {
        if (child !== pane.canvas) observer.observe(child);
      }
    };
    const children = new MutationObserver(observe);
    children.observe(pane.host, {childList:true});
    observe();
    pane.content = () => { children.disconnect(); observer.disconnect(); };
  }

  function align(scrollOnly = false) {
    for (const pane of panes.values()) {
      const view = pane.host.getBoundingClientRect();
      pane.rect = view;
      if (!scrollOnly) size(pane, view);
      // 变换或布局隔离可能使 fixed 相对滚动容器定位，而非相对窗口。
      if (pane.canvas && view.width) {
        const box = pane.canvas.getBoundingClientRect();
        const zoom = pane.host.currentCSSZoom || 1;
        const x = (pane.x || 0) + (view.left - box.left) / zoom;
        const y = (pane.y || 0) + (view.top - box.top) / zoom;
        if (Math.abs(view.left-box.left) > .1 || Math.abs(view.top-box.top) > .1) {
          pane.x = x;
          pane.y = y;
          pane.canvas.style.translate = x+'px '+y+'px';
          if (y > 0) watchContent(pane);
        }
      }
    }
    for (const crop of crops.values()) {
      const box = crop.host.getBoundingClientRect(), view = crop.pane.rect;
      if (!scrollOnly) size(crop, box);
      if (!view.width || !box.width) continue;
      const zoom = crop.host.currentCSSZoom || 1;
      const x = (view.left-box.left)/zoom, y = (view.top-box.top)/zoom;
      // 浮动输入框通常不随正文滚动，此时无需更新裁剪或额外拷贝画布。
      if (scrollOnly && x === crop.x && y === crop.y) continue;
      crop.x = x;
      crop.y = y;
      crop.width = view.width/zoom;
      crop.height = view.height/zoom;
      const px = n => n.toFixed(3)+'px';
      const value = px(crop.x)+' '+px(crop.y)+' / '+px(crop.width)+' '+px(crop.height);
      if (crop.host.style.getPropertyValue('--aa-crop') !== value) {
        crop.host.style.setProperty('--aa-crop', value);
      }
      if (scrollOnly) copy(crop);
    }
  }

  function draw(now) {
    if (moving) {
      // 换算为原先 30 帧下的时间步长，帧率提高时视差和辉光仍以原速度过渡。
      const dt = lastDraw ? Math.min(100, Math.max(0, now-lastDraw)) : frameMs;
      const follow = 1 - Math.pow(.92, dt * .03);
      dx += (mouseX - dx) * follow;
      dy += (mouseY - dy) * follow;
      boost += ((streaming ? 1.75 : 1) - boost) * (1 - Math.pow(.9, dt * .03));
      lastDraw = now;
    }
    for (const {ctx, w, h} of panes.values()) {
      if (ctx && w && h) astraDrawOrbit(ctx, w, h, phase, moving ? now/1000 : 0, dx, dy, boost, moving, state.strength);
    }
    for (const crop of crops.values()) copy(crop);
  }

  function cancel() {
    cancelAnimationFrame(frame);
    frame = nextDraw = lastDraw = 0;
  }
  function schedule() {
    if (frame || !moving || !focused || document.hidden) return;
    for (const pane of panes.values()) {
      if (pane.ctx && pane.w && pane.h) {
        frame = requestAnimationFrame(tick);
        return;
      }
    }
  }
  function tick(time) {
    frame = 0;
    const due = time + .5 >= nextDraw;
    if (scrolled) align(!due);
    // 用累积的目标时间限帧，保留高刷屏的余量，长帧之后不补画过期帧。
    if (due) {
      nextDraw = (time - nextDraw >= frameMs ? time : nextDraw) + frameMs;
      draw(time);
    }
    scrolled = false;
    schedule();
  }
  function layout() {
    align();
    draw(performance.now());
    schedule();
  }
  const resize = new ResizeObserver(layout);

  function detach(map, item) {
    resize.unobserve(item.host);
    item.content?.();
    item.canvas?.remove();
    if (item.footer) {
      resize.unobserve(item.footer);
      item.host.style.removeProperty('--aa-crop');
    }
    map.delete(item.host);
  }
  function clear() {
    for (const crop of crops.values()) detach(crops, crop);
    for (const pane of panes.values()) detach(panes, pane);
  }
  function attach(force = false) {
    const live = new Set(document.querySelectorAll(paneSelector));
    for (const item of panes.values()) {
      if (!live.has(item.host) || (item.canvas && item.canvas.parentNode !== item.host)) {
        detach(panes, item);
        force = true;
      }
    }
    for (const host of live) {
      if (panes.has(host)) continue;
      panes.set(host, layer(host, 'aa-orbit'));
      resize.observe(host);
      force = true;
    }
    const surfaces = new Set(document.querySelectorAll(surfaceSelector));
    for (const crop of crops.values()) {
      if (surfaces.has(crop.host) && panes.get(crop.pane.host) === crop.pane &&
          crop.footer.contains(crop.host) && (!crop.canvas || crop.canvas.parentNode === crop.host)) continue;
      detach(crops, crop);
      force = true;
    }
    for (const host of surfaces) {
      if (crops.has(host)) continue;
      const footer = host.closest('[data-thread-scroll-footer]');
      const pane = panes.get(footer.closest('.thread-scroll-container') ??
        footer.closest(':has(> .thread-scroll-container)')?.querySelector(':scope > .thread-scroll-container') ??
        footer.closest('main[data-app-shell-main-surface]'));
      if (!pane) continue;
      crops.set(host, {...layer(host, 'aa-orbit-crop'), pane, footer});
      resize.observe(footer);
      resize.observe(host);
      force = true;
    }
    streaming = moving && !!document.querySelector('[data-is-streaming=true],[data-streaming=true],[data-codex-composer-root] :is([data-testid="stop-button"],button[aria-label="停止"],button[aria-label="Stop"])');
    if (force) layout();
  }

  function update(next, preset) {
    state = next;
    phase = preset;
    const visible = state.orbit && state.strength > 0;
    if (visible !== enabled) clear();
    enabled = visible;
    // 星轨播放独立于指示灯。只有“跟随系统”才使用宿主的减少动态效果偏好。
    moving = enabled && (state.orbitMotion === 'play' ||
      (state.orbitMotion === 'system' && !reduced.matches));
    if (moving && state.parallax) {
      window.addEventListener('mousemove', trackPointer, options);
    } else {
      window.removeEventListener('mousemove', trackPointer);
      mouseX = mouseY = dx = dy = 0;
    }
    if (!moving) {
      cancel();
      boost = 1;
    }
    attach(true);
  }

  function trackPointer(e) {
    mouseX = (e.clientX / Math.max(1, innerWidth) - .5) * 14;
    mouseY = (e.clientY / Math.max(1, innerHeight) - .5) * 10;
  }
  window.addEventListener('blur', () => { focused = false; cancel(); }, options);
  window.addEventListener('focus', () => { focused = true; schedule(); }, options);
  document.addEventListener('visibilitychange', () => document.hidden ? cancel() : schedule(), options);
  document.addEventListener('scroll', e => {
    if (!panes.has(e.target)) return;
    // 同一刷新周期内合并滚动事件。静止模式下仍需同步输入框裁剪。
    if (frame) { scrolled = true; return; }
    align(true);
  }, {...options, capture:true});
  window.addEventListener('resize', layout, options);
  reduced.addEventListener('change', () => {
    if (state.orbitMotion === 'system') update(state, phase);
  }, options);
  const poll = setInterval(attach, 1000);
  return {update, stop() {
    cancel();
    clearInterval(poll);
    events.abort();
    resize.disconnect();
    clear();
  }};
}
