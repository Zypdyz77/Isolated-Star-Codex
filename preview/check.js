// Run by opening the preview with ?test. These checks use the actual renderer.
if(location.search==='?test'||location.hash==='#test'){
  let count=0;
  function check(ok,what){if(!ok)throw new Error(what);count++;}
  try{
    const root=document.documentElement;
    const active=()=>root.dataset.adAstra;
    const click=s=>find(s).click();
    click('.aa-switch');check(find('dialog').open,'打开设置');
    check(astraPhases.length===3&&astraPhases.every(p=>p.polarity==='light'),'只保留三款浅色主题');
    check(document.querySelectorAll('dialog [data-phase]').length===3&&!find('.aa-panel :is(select,[type=time],[name=auto])'),'三款手动配色');
    const field=()=>decodeURIComponent(getComputedStyle(find('main')).backgroundImage);
    const boxes=[...document.querySelectorAll('dialog input[type=checkbox]')];
    check(boxes.map(b=>b.name).join(',')==='grid,orbit,hud,motion','保留四个开关');
    for(const p of astraPhases){
      click('[data-phase="'+p.id+'"]');
      check(active()===p.id && getComputedStyle(root).getPropertyValue('--aa-bg').trim()===p.colors.bg,p.id);
      check(getComputedStyle(find('main')).backgroundImage.includes('svg'),'背景');
      check(!find('.aa-home,.aa-quote,.aa-tag,[data-astra-slot="home.above"]')&&!find('#home [data-codex-plus-ext]'),p.id+' 首页无额外文字和占位');
      check(boxes.every(b=>b.checked&&getComputedStyle(b).appearance==='auto'&&b.offsetWidth===16),p.id+' 复选框绘制');
      check(getComputedStyle(find('[name=strength]')).appearance==='auto',p.id+' 原生滑轨');
      const rgb=hex=>'rgb('+hex.slice(1).match(/../g).map(v=>parseInt(v,16)).join(', ')+')';
      const badge=getComputedStyle(find('.aa-switch'));
      check(badge.backgroundColor===rgb(p.colors.side)&&badge.color===rgb(p.colors.accentStrong),p.id+' 相位底色与文字');
      check(badge.borderBottomColor===rgb(p.colors.accent)&&getComputedStyle(find('.aa-dot')).backgroundColor===rgb(p.colors.accent),p.id+' 相位装饰');
      for(const [selector,key] of [
        ['[data-app-action-sidebar-scroll]','side'],
        ['#thread pre','codeBg'],
        ['#thread code:not(pre code)','codeBg'],['#actions button','bg2']
      ]) check(getComputedStyle(find(selector)).backgroundColor===rgb(p.colors[key]),p.id+' '+selector);
      for(const selector of ['[data-user-message-bubble]','[data-response-annotation-target]','[data-codex-composer-root]','textarea']){
        const style=getComputedStyle(find(selector));
        check(style.backgroundColor==='rgba(0, 0, 0, 0)'&&style.backgroundImage==='none',p.id+' 透明 '+selector);
        check(style.color===rgb(p.colors.ink),p.id+' 文字 '+selector);
      }
      for(const row of document.querySelectorAll('[data-app-action-sidebar-thread-row]')){
        const style=getComputedStyle(row);
        check(style.backgroundColor==='rgba(0, 0, 0, 0)',p.id+' 会话透明底');
        check(style.boxShadow==='none'&&(row.hasAttribute('aria-current')?style.backgroundImage.includes(rgb(p.colors.accent)):style.backgroundImage==='none'),p.id+' 会话标记');
      }
      const mark=find(astraWordmark);
      check(getComputedStyle(mark).backgroundImage.includes('svg')&&getComputedStyle(find('#mode [data-no-autosize]')).display==='none',p.id+' 替换字标');
      check(getComputedStyle(mark,'::before').content.includes('Isolated Star')&&getComputedStyle(mark,'::after').content.includes(p.code.slice(0,5)),p.id+' 侧栏相位');
      check(getComputedStyle(find('#mode .chevron')).display!=='none'&&!find('.aa-side'),p.id+' 保留原生菜单箭头');
      check(getComputedStyle(find('#thread pre code')).color===rgb(p.colors.ink),p.id+' 代码文字');
    }
    click('[data-phase=rhine]');check(active()==='rhine','手动选择');
    check(find('section.aa-panel [data-phase=rhine]').getAttribute('aria-pressed')==='true','设置面板同步');
    click('#view');check(!find('#thread').hidden&&getComputedStyle(find('[data-user-message-bubble]')).boxShadow==='none','对话样式');
    const pane=getComputedStyle(find('.thread-scroll-container'));
    check(pane.backgroundAttachment==='scroll'&&pane.backgroundPosition==='50% 50%'&&pane.backgroundSize==='100% 100%','星轨相对对话窗格居中');
    unload();mount();
    const view=find('.thread-scroll-container').getBoundingClientRect(),surface=find('[data-composer-surface-variant]');
    const box=surface.getBoundingClientRect(),crop=getComputedStyle(surface);
    const pair=prop=>prop.split(' ').map(parseFloat);
    const [dx,dy]=pair(crop.backgroundPosition),[w,h]=pair(crop.backgroundSize);
    check(Math.abs(box.left+dx-view.left)<1&&Math.abs(box.top+dy-view.top)<1,'输入区与星轨对齐');
    check(Math.abs(view.width-w)<1&&Math.abs(view.height-h)<1&&crop.backgroundImage===pane.backgroundImage,'输入区沿用对话星轨尺寸');
    unload();check(!surface.style.getPropertyValue('--aa-crop'),'停用后移除背景坐标');mount();
    click('#view');
    const slider=find('[name=strength]');slider.value=32;slider.dispatchEvent(new Event('input',{bubbles:true}));
    check(find('.aa-panel output').textContent==='32%','滑块');
    const left=slider.getBoundingClientRect().left;
    for(const value of [0,100,67]){
      slider.value=value;slider.dispatchEvent(new Event('input',{bubbles:true}));
      check(slider.getBoundingClientRect().left===left&&find('dialog output').textContent===value+'%','滑轨稳定 '+value);
    }
    click('[name=hud]');check(!field().includes('instruments')&&field().includes('<ellipse'),'仅关闭首页仪表');
    click('#view');check(field().includes('instruments'),'不影响对话背景');
    click('#view');click('[name=hud]');check(field().includes('instruments')&&!find('.aa-home'),'恢复仪表不恢复题词');
    click('[name=motion]');check(!find('.aa-blink'),'动画关闭');
    click('[name=orbit]');check(!field().includes('rotate(-17')&&field().includes('instruments'),'关闭轨道保留仪表');
    click('[name=grid]');check(!decodeURIComponent(getComputedStyle(find('main')).backgroundImage).includes('url(#grid)'),'关闭网格');
    check(astraRead({strength:122,phase:'invalid'}).phase==='lunar','偏好校验');
    const old=astraRead({phase:'rhine',night:'monochrome',auto:true,strength:67});
    check(old.phase==='rhine'&&old.strength===67&&!('auto' in old)&&!('night' in old),'旧定时设置失效并保留手动偏好');
    for(let n=0;n<3;n++){
      unload();check(!active()&&!find('[data-codex-plus-ext]')&&!cleanup.length,'卸载');
      check(getComputedStyle(find('#mode [data-no-autosize]')).display!=='none','恢复原生标志');
      mount();check(active()==='rhine'&&document.querySelectorAll('.aa-switch').length===1,'重载');
    }
    const currentMode=()=>find('#mode .sr-only').textContent;
    const menuOpen=()=>!modes.hidden&&modeButton.getAttribute('aria-expanded')==='true';
    click(astraWordmark);
    check(menuOpen()&&currentMode()==='Codex'&&!find('dialog').open,'点击字标仅打开菜单');
    check([...modes.querySelectorAll('[role=menuitem] span')].map(el=>el.textContent).sort().join(',')==='ChatGPT,Codex','显示两种模式');
    modes.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    check(modes.hidden&&currentMode()==='Codex','取消选择保持 Codex');
    click('#mode');
    click('#modes button');check(currentMode()==='ChatGPT'&&modes.hidden,'手动选择 ChatGPT');
    click(astraWordmark);check(menuOpen()&&currentMode()==='ChatGPT','再次点击保持 ChatGPT');
    click('#modes button:last-child');check(currentMode()==='Codex'&&modes.hidden,'手动选择 Codex');
    click('.aa-switch');click('[data-reset]');click('[data-close]');
    check(!find('dialog').open&&active()==='lunar','重置');
    // 仅在测试页模拟原生额度变更，不为实际窗口或普通预览提供数值。
    (async()=>{
      const footer=document.createElement('div');
      footer.className='h-toolbar px-row-x';
      footer.innerHTML='<button data-sidebar-profile></button><button aria-haspopup="menu" title="5 小时剩余 81%，每周剩余 47%"><svg viewBox="2.5 2.5 27 27"></svg></button>';
      find('aside').append(footer);
      unload();mount();
      const meter=footer.lastElementChild;
      check(footer.dataset.aaUsage==='剩余　5 小时 81%　每周 47%','首次额度');
      meter.title='5 小时剩余 0%，每周剩余 45%';
      await Promise.resolve();
      check(footer.dataset.aaUsage==='剩余　5 小时 0%　每周 45%','实时额度及零值');
      meter.removeAttribute('title');
      await Promise.resolve();
      check(!footer.hasAttribute('data-aa-usage'),'清除失效额度');
      footer.firstElementChild.remove();
      meter.setAttribute('aria-description','5-hour usage: 92% left. Weekly usage: 52% left');
      unload();mount();
      check(footer.dataset.aaUsage==='剩余　5 小时 92%　每周 52%','替代布局');
      meter.setAttribute('aria-description','每周剩余 86%');
      await Promise.resolve();
      check(footer.dataset.aaUsage==='每周剩余 86%','仅有周额度');
      meter.remove();
      await Promise.resolve();
      check(!footer.hasAttribute('data-aa-usage'),'切换账号时清除额度');
      footer.append(meter);
      await Promise.resolve();
      check(footer.dataset.aaUsage==='每周剩余 86%','恢复原生额度');
      unload();
      check(!footer.hasAttribute('data-aa-usage'),'停用后清理额度');
      footer.remove();mount();
      find('#report').textContent='PASS '+count;
    })().catch(e=>{find('#report').textContent='FAIL '+e.message;});
  }catch(e){find('#report').textContent='FAIL '+e.message;}
}else if(location.search.startsWith('?thread')){
  const theme=location.search.slice('?thread-'.length);
  if(astraPhases.some(p=>p.id===theme))find('[data-phase="'+theme+'"]').click();
  find('#view').click();
}else if(location.search==='?settings'){
  find('.aa-switch').click();
}
