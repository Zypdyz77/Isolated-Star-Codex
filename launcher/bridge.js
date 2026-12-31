// 在启动器自己创建的 Codex 主页面内运行。此函数不依赖 Codex++。
(() => {
  'use strict';
  if (window !== top || location.protocol !== 'app:' || location.host !== '-' ||
      !document.body || !document.head) return 'skip';
  const key = Symbol.for('ad-astra.private-launcher.v1');
  if (window[key]) return window[key].status();
  if (document.querySelector('#codex-plus-ext-ad-astra-codex')) return 'conflict';
  const cleanup = [];
  const slots = new Map();
  const dispose = () => {
    for (const stop of cleanup.splice(0).reverse()) { try { stop(); } catch {} }
    delete window[key];
  };
  const query = s => document.querySelector(s);
  function refresh() {
    const host=slots.get('titlebar')?.host;
    if (!host) return;
    const bar=query('[data-app-shell-header-toolbar]') || query('[data-app-shell-titlebar-content]');
    const parent=bar?.querySelector(':scope > .ms-auto') || bar;
    if (!parent) host.remove();
    else if (host.parentNode!==parent) parent.prepend(host);
  }
  function status() {
    if (!document.querySelector('#codex-plus-ext-ad-astra-codex') ||
      !getComputedStyle(document.documentElement).getPropertyValue('--aa-bg').trim()) return 'style-error';
    return query('main[data-app-shell-main-surface],[data-app-action-sidebar-scroll],[data-codex-composer-root]') ? 'ready':'waiting';
  }
  function extension(setup) {
    const storageKey = 'ad-astra.launcher.preferences.v1';
    setup({
      storage:{
        get(k,d){try{return JSON.parse(localStorage.getItem(storageKey))??d;}catch{return d;}},
        set(k,v){localStorage.setItem(storageKey,JSON.stringify(v));}
      },
      toast(message){console.warn('[Isolated Star]',message);},
      effect(fn){const stop=fn();if(typeof stop==='function')cleanup.push(stop);},
      registerSlot({slot,render}){
        const host=document.createElement('div');
        host.dataset.astraSlot=slot;
        host.setAttribute('data-codex-plus-ext','ad-astra-codex');
        if(slot==='titlebar')host.style.cssText='display:flex;align-items:center;flex:none;margin-inline:6px;-webkit-app-region:no-drag';
        const stop=render({container:host});
        slots.set(slot,{host});
        cleanup.push(()=>{host.remove();stop();slots.delete(slot);});
      }
    });
    refresh();
    // Avoid observing the stream of message mutations.
    const timer=setInterval(refresh,1200);
    cleanup.push(()=>clearInterval(timer));
    function settings(){
      const box=query('dialog.aa-panel');
      if(box&&!box.open)box.showModal();
    }
    function shortcut(e){
      if(e.ctrlKey&&e.altKey&&!e.shiftKey&&e.code==='KeyJ'&&!e.repeat){e.preventDefault();settings();}
    }
    window.addEventListener('keydown',shortcut);
    cleanup.push(()=>window.removeEventListener('keydown',shortcut));
    window[key]={dispose,status,settings};
  }
  try {
    /* THEME_BUNDLE */
    return status();
  } catch(e) {
    dispose();
    return 'load-error';
  }
})()
