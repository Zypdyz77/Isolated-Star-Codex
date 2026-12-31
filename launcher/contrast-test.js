// Only evaluated by --isolated-test on a disposable app profile.
// Synthetic markup, styled by the installed app's own stylesheet plus Astra.
(() => {
  if (location.protocol !== 'app:' || location.host !== '-') return 'wrong host';
  const sample = document.createElement('section');
  sample.style.cssText='position:fixed;left:-4000px;top:0;width:1100px;pointer-events:none';
  sample.setAttribute('aria-hidden','true');
  sample.innerHTML=`
    <div data-app-shell-application-menu-bar><div role="menubar"><button role="menuitem" class="text-secondary" data-check="menu">文件</button></div></div>
    <div data-app-shell-leading-sidebar><div data-sidebar-navigation-root class="sidebar-navigation" style="width:256px">
      <div data-sidebar-primary-navigation class="flex flex-col px-row-x">
        <div class="@container/navigation-header flex items-center">
          <button aria-haspopup="menu" aria-label="切换模式，当前模式为 Codex" class="min-w-max text-default flex items-center">
            <span class="shrink-0 text-heading-sm leading-6 font-semibold">
              <span class="flex h-lh w-max items-center font-sans"><span class="sr-only">Codex</span><svg class="w-auto overflow-visible h-3.5" aria-hidden="true" data-no-autosize></svg></span>
            </span><svg width="12" height="12" class="text-tertiary"></svg>
          </button>
          <div class="ms-auto" style="width:64px;flex:none"></div>
        </div>
        <div data-sidebar-nav-list><span class="text-token-foreground" data-check="top">新聊天</span></div>
      </div>
      <div data-app-action-sidebar-scroll>
        <div><div data-sidebar-primary-navigation><div data-sidebar-nav-list>资料空间</div></div></div>
        <div data-app-action-sidebar-project-row><span style="color:var(--app-color-icon-primary)" data-check="folder">项目</span></div>
        <div data-app-action-sidebar-thread-row data-app-action-sidebar-thread-selected="true" class="sidebar-item bg-secondary-ghost-hover"><span class="text-primary" data-check="active">已选中</span></div>
        <div data-app-action-sidebar-thread-row class="sidebar-item" style="background:white;box-shadow:inset 0 0 0 1px gray"><span class="text-secondary" data-check="row">会话</span></div>
      </div>
      <div data-sidebar-profile><span style="color:var(--app-color-text-foreground-tertiary)" data-check="profile">账户</span></div>
    </div></div>
    <div data-app-shell-header-toolbar><span style="color:var(--color-text)" data-check="title">标题</span>
      <div style="background:var(--aa-elev)">
        <button type="button" data-check="renew" class="bg-transparent text-text-header-upgrade data-[state=open]:bg-background-header-upgrade-hover">
          <svg aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M10 1 12 8 19 10 12 12 10 19 8 12 1 10 8 8Z"/></svg>续订
        </button>
      </div>
      <div class="aa-unit"><button class="aa-switch"><i class="aa-dot"></i><span data-check="badge">RL</span></button></div>
    </div>
    <main data-app-shell-main-surface>
    <div data-user-message-bubble><span style="color:var(--color-text-user-message)" data-check="user">发送</span></div>
    <div data-response-annotation-target>
      <div class="markdown" style="color:var(--color-text-prose)"><p data-check="p">回答</p>
      <table><tbody><tr><th data-check="th">表头</th><td data-check="td">单元格</td></tr></tbody></table>
      <strong data-check="bold">强调</strong><pre><code data-check="code">print(1)</code></pre>
      <div class="bg-surface-elevated"><span class="text-text" data-check="files">已编辑</span></div>
      <div class="bg-surface-secondary"><span class="text-secondary" data-check="file">文件名</span></div>
      <div class="bg-surface-elevated [--resource-card-row-padding-x:1rem]">
        <div class="group/turn-diff-header"><span class="text-default" data-check="edits">文件变更</span></div>
        <div class="desktop:dark:bg-surface-elevated-secondary/50"><span class="text-default" data-check="path">main.js</span>
          <span style="color:var(--color-codex-git-added)" data-check="add">+12</span>
          <span style="color:var(--color-codex-git-deleted)" data-check="del">−4</span></div>
      </div>
      <pre><code id="astra-test-tokens"></code></pre>
      <span style="color:var(--color-token-text-link-foreground)" data-check="link">链接</span></div>
    </div>
    <div data-codex-composer-root><div data-composer-surface-variant="default" data-composer-dark>
      <div class="ProseMirror" contenteditable="true" data-check="editor">输入</div>
      <div data-composer-footer-responsive><span style="color:var(--app-color-text-foreground-secondary)" data-check="footer">模型</span></div>
    </div></div></main>
    <main data-app-shell-main-surface style="padding:0 170px 0 280px">
      <div class="thread-scroll-container" style="height:300px">
        <div data-thread-scroll-footer><div data-codex-composer-root data-composer-placement="thread">
          <div data-composer-surface-variant="default"></div>
        </div></div>
      </div>
    </main>`;
  for(const role of ['name','keyword','literal','comment','variable','attribute','string']){
    const span=document.createElement('span');
    span.dataset.check=role;span.style.color='var(--color-codex-syntax-'+role+')';
    span.textContent=role;sample.querySelector('#astra-test-tokens').append(span);
  }
  document.body.appendChild(sample);
  const rgb = c => c.match(/[\d.]+/g).map(Number);
  const luminance = color => rgb(color).slice(0,3).map(v=>v/255)
    .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
  function background(el){
    for(let n=el;n&&n!==sample;n=n.parentElement){
      const c=getComputedStyle(n).backgroundColor;
      if(rgb(c)[3]===undefined||rgb(c)[3]===1)return c;
    }
    throw Error('no-surface '+el.dataset.check);
  }
  let count=0,min=99,weak='';
  try{
    const panel=document.querySelector('dialog.aa-panel');
    panel.showModal();
    if(!panel.querySelector('[data-phase-motion=off][aria-pressed=true]')||
       panel.querySelectorAll('[data-phase-motion]').length!==3)throw Error('phase motion controls');
    const toggles=panel.querySelectorAll('input[type=checkbox]');
    const slider=panel.querySelector('input[type=range]');
    if(toggles.length!==5||!panel.querySelector('[name=parallax]')||panel.querySelector('select,[type=time],[name=auto]'))throw Error('unexpected panel controls');
    if(document.querySelector('.aa-home,[data-astra-slot="home.above"]'))throw Error('home banner');
    if(getComputedStyle(slider).appearance!=='auto'||slider.offsetWidth<110)throw Error('range track');
    for(const t of toggles){
      const initial=t.name!=='parallax';
      if(getComputedStyle(t).appearance!=='auto'||t.offsetWidth!==16||t.offsetHeight!==16||t.checked!==initial)throw Error('checkbox '+t.name);
      t.click();
      if(t.checked===initial)throw Error('toggle '+t.name);
      t.click();
    }
    slider.value=67;
    slider.dispatchEvent(new Event('input',{bubbles:true}));
    if(panel.querySelector('output').textContent!=='67%')throw Error('slider value');
    panel.querySelector('[data-reset]').click();
    if(slider.value!=='55'||[...toggles].some(t=>t.checked!==(t.name!=='parallax')))throw Error('control reset');
    panel.close();
    for(const mode of ['light','dark']){
      sample.dataset.theme=mode;
      const ink=mode==='dark'?'white':'black',bg=mode==='dark'?'#191919':'white';
      for(const name of ['--app-color-text-foreground','--color-text','--color-text-prose','--color-token-foreground','--app-color-icon-primary'])sample.style.setProperty(name,ink);
      for(const name of ['--color-surface','--app-color-background-surface','--color-background-composer-surface'])sample.style.setProperty(name,bg);
      sample.style.colorScheme=mode;
      for(const button of document.querySelectorAll('dialog.aa-panel [data-phase]')){
        button.click();
        const menu=sample.querySelector('[data-check=menu]'),badge=sample.querySelector('.aa-switch');
        if(getComputedStyle(menu).color!=='rgb(31, 31, 31)')throw Error('native caption mismatch');
        const skin=getComputedStyle(badge);
        if(skin.backgroundColor!==getComputedStyle(sample.querySelector('[data-app-shell-header-toolbar]')).backgroundColor||
           skin.borderBottomColor!==getComputedStyle(badge.querySelector('.aa-dot')).backgroundColor)throw Error('badge '+button.dataset.phase);
        const renew=sample.querySelector('[data-check=renew]');
        if(getComputedStyle(renew).color!==skin.color||getComputedStyle(renew.querySelector('path')).fill!==skin.color)
          throw Error('renew label or icon '+button.dataset.phase);
        renew.dataset.state='open';
        if(getComputedStyle(renew).backgroundColor!==getComputedStyle(renew).getPropertyValue('--aa-accentSoft').trim())
          throw Error('renew interactive background '+button.dataset.phase);
        delete renew.dataset.state;
        const viewport=sample.querySelector('.thread-scroll-container'),field=getComputedStyle(viewport);
        if(field.backgroundAttachment!=='scroll'||field.backgroundPosition!=='50% 50%'||
           field.backgroundSize!=='100% 100%'||!field.backgroundImage.includes('svg')||
           getComputedStyle(viewport.parentElement).backgroundImage!=='none')throw Error('thread center '+button.dataset.phase);
        const overlay=viewport.querySelector('[data-composer-surface-variant]');
        if(getComputedStyle(overlay).backgroundImage!==field.backgroundImage)throw Error('composer field '+button.dataset.phase);
        const plate=viewport.querySelector(':scope > canvas.aa-orbit');
        const view=viewport.getBoundingClientRect(),bounds=plate?.getBoundingClientRect();
        if(!plate||!overlay.querySelector('canvas.aa-orbit-crop')||getComputedStyle(plate).pointerEvents!=='none'||
           ['x','y','width','height'].some(key=>Math.abs(bounds[key]-view[key])>=1))
          throw Error('orbit placement '+button.dataset.phase);
        const rgba=plate.getContext('2d').getImageData(0,0,plate.width,plate.height).data;
        if(!rgba.some((value,i)=>i%4===3&&value>75))throw Error('empty orbit '+button.dataset.phase);
        const original=sample.querySelector('svg[data-no-autosize]'),mark=original.parentElement;
        const trigger=original.closest('button');
        if(getComputedStyle(original).display!=='none'||!getComputedStyle(mark).backgroundImage.includes('svg')||
           !getComputedStyle(mark,'::before').content.includes('Isolated Star')||
           trigger.getBoundingClientRect().right>trigger.nextElementSibling.getBoundingClientRect().left||
           sample.querySelector('.aa-side'))throw Error('wordmark '+button.dataset.phase);
        for(const row of sample.querySelectorAll('[data-app-action-sidebar-thread-row]')){
          const style=getComputedStyle(row);
          if(rgb(style.backgroundColor)[3]!==0||style.boxShadow!=='none')throw Error('thread surface '+button.dataset.phase);
        }
        for(const el of sample.querySelectorAll('[data-user-message-bubble],[data-response-annotation-target],[data-composer-surface-variant]:not([data-thread-scroll-footer] *),.ProseMirror')){
          if(rgb(getComputedStyle(el).backgroundColor)[3]!==0)throw Error('opaque '+el.outerHTML.slice(0,55));
        }
        if(document.querySelector('.aa-meter,[data-astra-slot="composer.above"]'))throw Error('composer decoration');
        for(const el of sample.querySelectorAll('[data-check]')){
          const fg=luminance(getComputedStyle(el).color),surface=luminance(background(el));
          const ratio=(Math.max(fg,surface)+.05)/(Math.min(fg,surface)+.05);
          if(ratio<min){min=ratio;weak=mode+'/'+button.dataset.phase+'/'+el.dataset.check;}
          if(!Number.isFinite(ratio))throw Error(el.dataset.check);
          count++;
        }
      }
    }
    // Leave the next fixture on the default card so selecting monochrome is a real change.
    panel.querySelector('[data-reset]').click();
    return (count===186&&min>=4.5?'PASS':'FAIL')+' '+count+' min='+min.toFixed(2)+' '+weak;
  } catch(e){return String(e);}
  finally{sample.remove();}
})()
