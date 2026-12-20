/* Non-invasive play utilities: pause is explicit, and only available when the game's
   own game state says simulation is active. Does not change scoring or progression. */
(() => {
  'use strict';
  let config=null,paused=false,button=null,overlay=null,previousFocus=null;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
  const active=()=>!!config&&!!config.active();
  const storage={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}}};
  function markPlayed(){const key=location.pathname.split('/').pop();if(key&&key!=='index.html')storage.set('historyGames.lastPlayed',key);}
  function initLibrary(){
    const key=storage.get('historyGames.lastPlayed');if(!key)return;
    const card=[...document.querySelectorAll('.card[href]')].find(a=>a.getAttribute('href')===key);
    if(!card)return;const name=card.querySelector('.title')?.textContent;if(!name)return;
    const link=el('a','last-played','Last opened: '+name+' →');link.href=key;
    const explore=document.querySelector('.explore');if(explore)explore.insertAdjacentElement('afterend',link);
  }
  function sync(){if(!button)return;button.hidden=!active()||paused;}
  function resume(){
    if(!paused)return;paused=false;
    overlay.hidden=true;document.body.classList.remove('history-paused');
    config.clearInput?.();config.resumeAudio?.();window.HistoryStudio?.pauseAtmosphere(false);sync();
    if(previousFocus&&previousFocus.isConnected)previousFocus.focus();else button.focus();
  }
  function pause(){
    if(paused||!active())return;
    paused=true;previousFocus=document.activeElement;config.clearInput?.();config.pauseAudio?.();window.HistoryStudio?.pauseAtmosphere(true);
    document.body.classList.add('history-paused');overlay.hidden=false;sync();
    overlay.querySelector('button').focus();
  }
  function configure(o){
    if(config)return;config=o;
    button=el('button','history-pause','Ⅱ');button.type='button';
    button.title='Pause (Esc)';button.setAttribute('aria-label','Pause game');button.hidden=true;button.onclick=pause;
    // The adventure HUDs have an open middle or a dedicated toolbar; no content is replaced.
    const mount=document.querySelector(o.mount||'#hud');(mount||document.body).appendChild(button);
    overlay=el('div','history-pause-layer');overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Game paused');
    const box=el('div','history-pause-card');overlay.appendChild(box);
    box.appendChild(el('p','pause-kicker','Game paused'));
    box.appendChild(el('h2','',o.title));
    const list=el('dl','pause-controls');
    for(const [key,action] of o.controls){list.appendChild(el('dt','',key));list.appendChild(el('dd','',action));}
    box.appendChild(list);
    const go=el('button','resume-game','Resume game');go.type='button';go.onclick=resume;box.appendChild(go);
    const back=el('a','pause-library','Return to game library');back.href='index.html';
    back.onclick=e=>{if(!confirm('Return to the library? You can continue from the last checkpoint; any play since that checkpoint may be lost.'))e.preventDefault();};box.appendChild(back);
    document.body.appendChild(overlay);
    // Capture controls while paused so a movement or attack cannot fire underneath the menu.
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&(!e.repeat)&&(paused||active())){
        e.preventDefault();e.stopImmediatePropagation();paused?resume():pause();return;
      }
      if(paused){
        if(e.key==='Tab'){
          const focus=[...overlay.querySelectorAll('button,a')];const i=focus.indexOf(document.activeElement);
          e.preventDefault();focus[(i+(e.shiftKey?-1:1)+focus.length)%focus.length].focus();return;
        }
        e.stopImmediatePropagation();
        if(!(['Enter',' '].includes(e.key)&&overlay.contains(e.target)))e.preventDefault();
      }
    },true);
    window.addEventListener('keyup',e=>{if(paused)e.stopImmediatePropagation();},true);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())pause();});
    window.addEventListener('blur',()=>{if(active()&&!paused)pause();});
    sync();
  }
  document.addEventListener('DOMContentLoaded',()=>{if(document.body.classList.contains('history-library'))initLibrary();else markPlayed();});
  window.HistoryPlay={configure,sync,isPaused:()=>paused,pause,resume};
})();
