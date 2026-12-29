// Offline fixture only. No Codex APIs, persistence or external dependencies.
const find=selector=>document.querySelector(selector);
const targets={titlebar:'titlebar'};
const memory=new Map();
let mount,cleanup=[];
function unload(){cleanup.splice(0).reverse().forEach(fn=>fn());}
window.codexPlus={extension(callback){
  mount=()=>callback({
    storage:{get:(k,d)=>memory.get(k)??d,set:(k,v)=>memory.set(k,structuredClone(v))},
    effect(fn){cleanup.push(fn());},
    registerSlot({slot,render}){cleanup.push(render({container:find('#'+targets[slot])}));},
    registerSettingsPanel({render}){
      const container=document.createElement('div');
      container.hidden=true;
      document.body.append(container);
      const stop=render({container});
      cleanup.push(()=>{stop();container.remove();});
    },
    toast:message=>{find('#report').textContent=message;}
  });
  mount();
}};
find('#power').onclick=()=>{
  if(cleanup.length)unload();else mount();
  find('#power').textContent=cleanup.length?'停用主题':'启用主题';
};
find('#view').onclick=find('#actions button').onclick=()=>{
  find('#home').hidden=!find('#home').hidden;
  find('#thread').hidden=!find('#home').hidden;
  find('main').classList.toggle('thread-scroll-container',find('#home').hidden);
  find('[data-codex-composer-root]').dataset.composerPlacement=find('#home').hidden?'thread':'home';
  find('#view').textContent=find('#home').hidden?'预览首页':'预览对话';
};

// 模拟客户端的模式菜单，预览只改变本页标识，不会切换实际工作区。
const modeButton=find('#mode'),modes=find('#modes');
function showModes(open){
  modes.hidden=!open;
  modeButton.setAttribute('aria-expanded',String(open));
  if(open){
    modeButton.setAttribute('aria-controls',modes.id);
    modes.querySelector('[aria-current=true]').focus();
  }else{
    modeButton.removeAttribute('aria-controls');
  }
}
modeButton.onpointerdown=e=>{
  if(e.button!==0||e.ctrlKey)return;
  e.preventDefault();
  showModes(modes.hidden);
};
modeButton.onclick=e=>{if(!e.detail)showModes(modes.hidden);};
document.addEventListener('pointerdown',e=>{
  if(!modes.hidden&&!e.target.closest('#mode,#modes'))showModes(false);
});
modes.onkeydown=e=>{
  if(e.key==='Escape'){showModes(false);modeButton.focus();}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    modes.querySelector('button:not(:focus)').focus();
  }
};
modes.onclick=e=>{
  const item=e.target.closest('[role=menuitem]');
  if(!item||item.getAttribute('aria-disabled')==='true')return;
  modes.querySelector('[aria-current]').removeAttribute('aria-current');
  item.setAttribute('aria-current','true');
  const value=item.querySelector('span').textContent;
  modeButton.setAttribute('aria-label','切换模式，当前模式为 '+value);
  find('#mode .sr-only').textContent=find('#mode text').textContent=value;
  find('#mode svg').setAttribute('width',value==='Codex'?62:85);
  find('header b').textContent=value.toUpperCase()+'　 /　 离线预览';
  showModes(false);
  modeButton.focus();
};
