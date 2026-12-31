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
    const plate=()=>find('main > canvas.aa-orbit');
    const boxes=[...document.querySelectorAll('dialog input[type=checkbox]')];
    check(boxes.map(b=>b.name).join(',')==='grid,orbit,parallax,hud,motion','鼠标视差有独立开关');
    check(!astraRead({orbit:true}).parallax&&!astraRead({parallax:'true'}).parallax,'旧版或无效偏好默认关闭视差');
    for(const p of astraPhases){
      click('[data-phase="'+p.id+'"]');
      check(active()===p.id && getComputedStyle(root).getPropertyValue('--aa-bg').trim()===p.colors.bg,p.id);
      check(getComputedStyle(find('main')).backgroundImage.includes('svg'),'静态背景');
      check(plate()?.getContext('2d')&&plate().getAttribute('aria-hidden')==='true'&&
        getComputedStyle(plate()).pointerEvents==='none',p.id+' 星轨不拦截输入');
      check(document.querySelectorAll('canvas.aa-orbit').length===1,p.id+' 不重复挂载星轨');
      check(!find('.aa-home,.aa-quote,.aa-tag,[data-astra-slot="home.above"]')&&!find('#home [data-codex-plus-ext]'),p.id+' 首页无额外文字和占位');
      check(boxes.every(b=>b.checked===(b.name!=='parallax')&&getComputedStyle(b).appearance==='auto'&&b.offsetWidth===16),p.id+' 复选框绘制及默认状态');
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
    // 用已知时刻的两颗卫星位置验证方向、角速度及半径，不依赖显示器帧率。
    const fixture=document.createElement('canvas');
    fixture.width=1000;fixture.height=600;
    const ctx=fixture.getContext('2d',{willReadFrequently:true});
    for(const phase of astraPhases){
      for(const seconds of [0,4]){
        astraDrawOrbit(ctx,1000,600,phase,seconds,0,0,1,true,55);
        const corner=ctx.getImageData(12,564,360,24).data;
        check(!corner.some((v,i)=>i%4===3&&v>32),phase.id+' 输入框左下角无定位文字或十字标');
        for(const [rx,ry,tilt,angle] of [[300,75,-.29,.34*seconds],[360,94.2,.10,2.4-.26*seconds]]){
          const u=rx*Math.cos(angle),v=ry*Math.sin(angle);
          const x=Math.floor(500+u*Math.cos(tilt)-v*Math.sin(tilt));
          const y=Math.floor(300+u*Math.sin(tilt)+v*Math.cos(tilt));
          check(ctx.getImageData(x,y,1,1).data[3]>75,phase.id+' 卫星位置 '+seconds+'s / '+rx);
        }
      }
    }
    click('dialog [name=parallax]');
    check(find('section.aa-panel [name=parallax]').checked,'视差开关同步到设置面板');
    click('[data-phase=rhine]');check(active()==='rhine','手动选择');
    check(find('dialog [name=parallax]').checked,'切换配色保留视差设置');
    check(find('section.aa-panel [data-phase=rhine]').getAttribute('aria-pressed')==='true','设置面板同步');
    click('#view');check(!find('#thread').hidden&&getComputedStyle(find('[data-user-message-bubble]')).boxShadow==='none','对话样式');
    const pane=getComputedStyle(find('.thread-scroll-container'));
    check(pane.backgroundAttachment==='scroll'&&pane.backgroundPosition==='50% 50%'&&pane.backgroundSize==='100% 100%','星轨相对对话窗格居中');
    unload();mount();
    const view=find('.thread-scroll-container').getBoundingClientRect(),surface=find('[data-composer-surface-variant]');
    const box=surface.getBoundingClientRect(),crop=getComputedStyle(surface);
    const sameRect=(a,b)=>['x','y','width','height'].every(key=>Math.abs(a[key]-b[key])<1);
    check(sameRect(plate().getBoundingClientRect(),view),'动态星轨对齐窗格');
    check(sameRect(surface.querySelector('canvas.aa-orbit-crop').getBoundingClientRect(),box),'动态裁剪对齐输入框');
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
      check(!!plate()===(value>0),'透明度为零时释放画布 '+value);
      check(slider.getBoundingClientRect().left===left&&find('dialog output').textContent===value+'%','滑轨稳定 '+value);
    }
    click('[name=hud]');check(!field().includes('instruments')&&plate(),'仅关闭首页仪表');
    click('#view');check(field().includes('instruments'),'不影响对话背景');
    click('#view');click('[name=hud]');check(field().includes('instruments')&&!find('.aa-home'),'恢复仪表不恢复题词');
    click('[name=motion]');check(!find('.aa-blink')&&plate(),'指示灯开关不隐藏星轨');
    check(find('dialog [data-playback=play]').getAttribute('aria-pressed')==='true','星轨默认播放');
    click('[data-playback=system]');
    check(find('section.aa-panel [data-playback=system]').getAttribute('aria-pressed')==='true','星轨模式同步');
    check(astraRead({motion:false}).orbitMotion==='play'&&astraRead({orbitMotion:'invalid'}).orbitMotion==='play','兼容旧版偏好');
    click('[name=orbit]');check(!plate()&&field().includes('instruments'),'关闭轨道保留仪表');
    check(find('dialog [data-playback=play]').disabled,'隐藏星轨时禁用播放控制');
    click('[name=grid]');check(!decodeURIComponent(getComputedStyle(find('main')).backgroundImage).includes('url(#grid)'),'关闭网格');
    check(astraRead({strength:122,phase:'invalid'}).phase==='lunar','偏好校验');
    const old=astraRead({phase:'rhine',night:'monochrome',auto:true,strength:67});
    check(old.phase==='rhine'&&old.strength===67&&!('auto' in old)&&!('night' in old),'旧定时设置失效并保留手动偏好');
    for(let n=0;n<3;n++){
      unload();check(!active()&&!find('[data-codex-plus-ext]')&&!cleanup.length,'卸载');
      check(getComputedStyle(find('#mode [data-no-autosize]')).display!=='none','恢复原生标志');
      mount();check(active()==='rhine'&&document.querySelectorAll('.aa-switch').length===1,'重载');
      check(find('dialog [name=parallax]').checked,'重载保留视差偏好');
      check(find('dialog [data-playback=system]').getAttribute('aria-pressed')==='true','重载保留星轨模式');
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
    check(!find('dialog [name=parallax]').checked,'恢复默认后视差关闭');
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
      // 实际播放、系统减少动态效果和手动暂停分别检查。
      const snapshot=()=>{
        const c=plate(),pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        let signature=0;
        for(let i=3;i<pixels.length;i+=4)signature=(Math.imul(signature,31)+pixels[i])|0;
        return signature;
      };
      const pause=()=>new Promise(resolve=>setTimeout(resolve,360));
      async function verifyMotion(expected,label){
        const first=snapshot();
        await pause();
        if(!expected || (document.hasFocus()&&!document.hidden)){
          check((first!==snapshot())===expected,label);
        }
      }
      click('[name=motion]');
      await verifyMotion(true,'关闭指示灯仍默认播放星轨');
      click('[data-playback=system]');
      await verifyMotion(!matchMedia('(prefers-reduced-motion: reduce)').matches,'跟随系统动画偏好');
      click('[data-playback=still]');
      await verifyMotion(false,'静止时画布不变');
      click('[data-playback=play]');
      await verifyMotion(true,'手动播放与系统偏好无关');
      // 统计实际绘制次数，连续滚动时也应接近 60 帧或当前屏幕的刷新上限。
      if(document.hasFocus()&&!document.hidden){
        const canvas=plate(),context=canvas.getContext('2d'),clear=context.clearRect;
        let draws=0,ticks=0,id;
        const start=performance.now();
        function scroll(){
          ticks++;
          canvas.parentNode.dispatchEvent(new Event('scroll'));
          id=requestAnimationFrame(scroll);
        }
        context.clearRect=function(...args){draws++;return clear.apply(this,args);};
        id=requestAnimationFrame(scroll);
        try{
          await new Promise(resolve=>setTimeout(resolve,1000));
          const target=Math.min(60*(performance.now()-start)/1000,ticks);
          if(document.hasFocus()&&!document.hidden&&target>0){
            check(draws>=target*.75&&draws<=target+3,'滚动时星轨刷新频率');
          }
        }finally{
          cancelAnimationFrame(id);
          delete context.clearRect;
        }
      }
      click('[data-reset]');
      // Only changing the selected card can play a wave. The modal must keep focus and accept clicks.
      const wave=()=>find('#aa-phase-wave');
      const choose=id=>click('dialog [data-phase="'+id+'"]');
      const mode=value=>click('dialog [data-phase-motion="'+value+'"]');
      async function waitFor(test,label){
        const end=performance.now()+2400;
        while(!test()&&performance.now()<end)await new Promise(resolve=>setTimeout(resolve,16));
        check(test(),label);
      }
      click('.aa-switch');
      check(astraRead({}).phaseMotion==='off'&&astraRead({phaseMotion:'invalid'}).phaseMotion==='off','旧配置默认关闭切换动画');
      choose('rhine');
      check(active()==='rhine'&&!wave(),'默认直接换色');
      mode('on');
      check(!wave()&&find('section.aa-panel [data-phase-motion=on]').getAttribute('aria-pressed')==='true','切换动画开关独立同步');
      unload();mount();click('.aa-switch');
      check(!wave()&&find('dialog [data-phase-motion=on]').getAttribute('aria-pressed')==='true','重载保留偏好但不播放');
      if(!document.hidden){
        for(const [theme,part] of [['monochrome','crt-band'],['lunar','ring-2'],['rhine','reticle']]){
          const btn=find('dialog [data-phase="'+theme+'"]');
          btn.focus();choose(theme);
          await waitFor(()=>active()===theme&&!!wave(),theme+' 显示切换动画');
          const layer=wave(),effect=layer.querySelector('.aa-pw-'+part);
          check(layer.getAttribute('aria-hidden')==='true'&&getComputedStyle(layer).pointerEvents==='none'&&
            document.activeElement===btn,theme+' 动画保留焦点且不拦截操作');
          check(effect?.getAnimations().some(a=>a.playState==='running')&&!layer.textContent.trim(),theme+' 专属动画正在播放且无角标');
          choose(theme);
          check(wave()===layer,theme+' 重复点击不重播');
          await waitFor(()=>!wave(),theme+' 动画自动清理');
        }
        choose('lunar');choose('monochrome');
        await waitFor(()=>active()==='monochrome'&&!!wave()?.querySelector('.aa-pw-crt-band'),'快速切换以最后一次为准');
        check(document.querySelectorAll('#aa-phase-wave').length===1,'连点不叠加动画');
        mode('off');
        check(!wave(),'关闭时立即清除动画');
        mode('on');choose('rhine');unload();
        await pause();
        check(!wave()&&!active(),'卸载取消待播放的切换动画');
        mount();click('.aa-switch');
      }
      click('dialog [data-reset]');
      check(active()==='lunar'&&find('dialog [data-phase-motion=off]').getAttribute('aria-pressed')==='true'&&!wave(),'重置不播动画');
      click('dialog [data-close]');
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
