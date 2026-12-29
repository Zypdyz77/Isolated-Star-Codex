// 仅装饰原生模式按钮里的字标。保留控件、无障碍名称、焦点、箭头及原生菜单。
const astraModeButton = '[data-sidebar-navigation-root] :is(button,[role=button])[aria-haspopup=menu]:is([aria-label*="Codex" i],[aria-label*="ChatGPT" i])';
const astraWordmark = 'span:has(> .sr-only + svg[data-no-autosize])';
const astraBrand = 'html[data-ad-astra] '+astraModeButton+' '+astraWordmark;
const astraSidebarCSS = `
${astraBrand} {
  display:flex!important;flex-direction:column;align-items:flex-start!important;justify-content:center;
  height:28px!important;padding-inline-start:33px;white-space:nowrap;text-align:start;
  background:var(--aa-emblem) left center/27px 27px no-repeat;
  color:var(--aa-ink);cursor:pointer;
}
${astraBrand} > .sr-only + svg {display:none!important}
${astraBrand}::before {
  content:"AD ASTRA";font:700 12px/15px var(--aa-mono);letter-spacing:.12em;
}
${astraBrand}::after {
  content:"RHINE LAB / " var(--aa-phase);font:9px/12px var(--aa-mono);
  letter-spacing:.055em;color:var(--aa-ink2);
}
@container navigation-header (width < 222px) {
  ${astraBrand} {padding-inline-start:29px;background-size:24px 24px}
  ${astraBrand}::before {font-size:11px;letter-spacing:.08em}
  ${astraBrand}::after {display:none}
}
@container navigation-header (width < 192px) {
  ${astraBrand} {padding-inline-start:24px}
  ${astraBrand}::before {display:none}
}

/* 导航共用侧栏底色。内层不再重复绘制右边线或分隔条。 */
html[data-ad-astra] [data-sidebar-navigation-root] :is([data-sidebar-primary-navigation],[data-app-action-sidebar-scroll],[data-sidebar-profile]) {
  box-shadow:none!important;
}
html[data-ad-astra] [data-sidebar-navigation-root] [data-app-action-sidebar-scroll]:has(> div > [data-sidebar-primary-navigation]:first-child) {
  padding-top:var(--spacing-nav-row-gap,1px)!important;
}
html[data-ad-astra] [data-sidebar-navigation-root] [data-sidebar-primary-navigation]:has([data-sidebar-nav-list])::after {
  content:none!important;
}
html[data-ad-astra] [data-sidebar-primary-navigation] [data-sidebar-nav-list] {
  row-gap:var(--spacing-nav-row-gap,1px)!important;
  --color-codex-icon:var(--aa-ink)!important;
  --color-text-secondary:var(--aa-ink)!important;
}
html[data-ad-astra] [data-app-action-sidebar-thread-row] {
  background:transparent!important;color:var(--aa-ink2)!important;
  border-color:transparent!important;box-shadow:none!important;
}
html[data-ad-astra] [data-app-action-sidebar-thread-row]:is([data-app-action-sidebar-thread-selected=true],[data-app-action-sidebar-thread-active=true],[aria-selected=true],[aria-current=page],[aria-current=true],[data-active=true],[data-selected=true],[data-state=active],:has([aria-current=page])) {
  color:var(--aa-ink)!important;font-weight:600;
  background:linear-gradient(var(--aa-accent) 0 100%) left 4px center / 3px 56% no-repeat!important;
}
html[data-ad-astra] [data-app-action-sidebar-thread-row]:is(:hover,:focus-visible,[data-file-drop-active=true],[data-tab-drop]) {
  background-color:var(--aa-sideHover)!important;
}
html[data-ad-astra] [data-aa-usage] {
  height:auto!important;flex-wrap:wrap;row-gap:0!important;
}
html[data-ad-astra] [data-aa-usage]::before {
  content:attr(data-aa-usage);box-sizing:border-box;flex:0 0 100%;min-width:0;
  padding:8px var(--padding-row-cell-x,8px) 3px;border-top:1px solid var(--aa-sideSep);
  color:var(--aa-ink2);font:12px/1.45 var(--aa-ui);font-variant-numeric:tabular-nums;
  white-space:pre-wrap;overflow-wrap:anywhere;pointer-events:none;
}
html[data-ad-astra] [data-aa-usage] :is(button,[role=button]) {
  --color-usage-meter-track:var(--aa-sideBorder);
  --color-usage-meter-symbol:var(--aa-ink2);
  --color-usage-meter-fill:var(--aa-ink);
  --color-usage-plan:var(--aa-accentStrong);
}
`;

// 只读原生额度控件。两段圆环依次为 5 小时、本周；标题已经是剩余量。
// 仅监听页脚，账户切换或用量控件消失后不缓存旧值。
function astraUsage(){
  const ring='svg[viewBox="2.5 2.5 27 27"]';
  let footer;
  function sync(){
    const meter=footer.querySelector(ring)?.closest('button,[role=button]');
    const label=(meter?.getAttribute('aria-description')||meter?.title)?.trim();
    if(!label||!meter.isConnected||!footer.contains(meter)){
      footer.removeAttribute('data-aa-usage');
      return;
    }
    const amounts=label.match(/\d+(?:[.,]\d+)?\s*[%％]/g);
    const text=amounts?.length===2&&/5\s*(小时|[- ]?hour)/i.test(label)
      ?'剩余　5 小时 '+amounts[0]+'　每周 '+amounts[1]:label;
    if(footer.dataset.aaUsage!==text)footer.dataset.aaUsage=text;
  }
  const observer=new MutationObserver(sync);
  function attach(){
    // 客户端有两种页脚布局，分别使用 title 和 aria-description。
    const next=document.querySelector('[data-sidebar-navigation-root] [data-sidebar-profile]')?.parentElement
      ?? document.querySelector('[data-sidebar-navigation-root] .h-toolbar.px-row-x:has('+ring+')');
    if(footer===next)return;
    observer.disconnect();
    footer?.removeAttribute('data-aa-usage');
    footer=next;
    if(!footer)return;
    observer.observe(footer,{subtree:true,childList:true,attributeFilter:['title','aria-description','aria-describedby']});
    sync();
  }
  attach();
  const timer=setInterval(attach,1200);
  return ()=>{
    clearInterval(timer);
    observer.disconnect();
    footer?.removeAttribute('data-aa-usage');
  };
}

// 点击字标时使用刚刚打开的原生菜单；箭头、键盘和不可用的选项交回客户端。
function astraModeSwitch() {
  let press,frame;
  function cancel(){
    press=null;
    cancelAnimationFrame(frame);
  }
  function down(e){
    cancel();
    if(!e.isTrusted||!e.isPrimary||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    const button=e.target.closest?.(astraModeButton);
    if(!button||button.matches(':disabled,[aria-disabled=true],[aria-expanded=true]'))return;
    const mark=button.querySelector(astraWordmark);
    if(!mark)return;
    const rect=mark.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
    const mode=mark.querySelector('.sr-only').textContent.trim();
    if(/^(Codex|ChatGPT(?: Work)?)$/.test(mode))press={button,mode,id:e.pointerId,x:e.clientX,y:e.clientY};
  }
  function up(e){
    const start=press;
    cancel();
    if(!start||!e.isTrusted||e.pointerId!==start.id||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)return;
    const {button,mode}=start;
    frame=requestAnimationFrame(()=>{
      if(!button.isConnected||button.getAttribute('aria-expanded')!=='true')return;
      const menuId=button.getAttribute('aria-controls');
      if(!menuId)return;
      const menu=document.getElementById(menuId);
      if(!menu?.matches('[role=menu]')||!menu.getClientRects().length)return;
      const items=[...menu.querySelectorAll('[role=menuitem]')];
      if(items.length!==2)return;
      const named=name=>items.find(item=>item.innerText.trim().split('\n')[0].trim()===name);
      const codex=named('Codex'),gpt=named('ChatGPT')||named('ChatGPT Work');
      if(!codex||!gpt)return;
      const target=mode==='Codex'?gpt:codex;
      if(!target.matches(':disabled,[aria-disabled=true],[data-disabled]')&&target.getClientRects().length)target.click();
    });
  }
  const events={pointerdown:down,pointerup:up,pointercancel:cancel,keydown:cancel};
  window.addEventListener('blur',cancel);
  for(const [type,handler] of Object.entries(events))window.addEventListener(type,handler,true);
  return ()=>{
    cancel();
    window.removeEventListener('blur',cancel);
    for(const [type,handler] of Object.entries(events))window.removeEventListener(type,handler,true);
  };
}
