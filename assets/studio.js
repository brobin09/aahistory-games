/* History Games studio edition — shared, local-only campaign checkpoints and collection UI. */
(() => {
  'use strict';
  const prefix='history-studio:v1:', key=(location.pathname.split('/').pop()||'index.html');
  const games={
    'charles_ball.html':{name:'Charles Ball',type:'Adventure',total:8},
    'freedom_quest.html':{name:'Freedom Quest',type:'Adventure',total:6},
    'miles_to_go.html':{name:'Miles to Go',type:'Adventure',total:5},
    'parrish_street.html':{name:'Parrish Street',type:'Strategy',total:15},
    'sit_down.html':{name:'Sit Down',type:'Strategy',total:14},
    'forgery_file.html':{name:'The Forgery File',type:'Investigation',total:0},
    'against_the_grain.html':{name:'Against the Grain',type:'Investigation',total:4}
  };
  function read(k){try{return JSON.parse(localStorage.getItem(prefix+k)||'null')}catch(e){return null}}
  function write(k,v){try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}catch(e){return false}}
  function remove(k){try{localStorage.removeItem(prefix+k)}catch(e){}}
  function record(k){return read('record:'+k)||{sessions:0,step:0,total:games[k]?.total||0,complete:false}}
  function progress(step,total,label,complete=false){
    const old=record(key); const change=step>old.step||complete&&!old.complete;
    const next={...old,step:Math.max(step,old.step||0),total:total||old.total,label:change||!old.label?label:old.label,complete:old.complete||complete,updated:Date.now()};
    write('record:'+key,next);return next;
  }
  function checkpoint(data,label,step,total){
    // Only game-authored serializable state at a safe boundary, not arbitrary DOM.
    const ok=write('save:'+key,{version:1,data,label,updated:Date.now()});
    progress(step,total,label);return ok;
  }
  function load(){const s=read('save:'+key);return s?.version===1&&s.data?s:null}
  function complete(label,total){remove('save:'+key);progress(total,total,label,true)}
  function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n}
  function resumeButton(mount,restore){
    const s=load();if(!mount||!s)return;
    if(key!=='against_the_grain.html'){
      if(mount.tagName==='BUTTON')mount.textContent='Start new game';
      mount.addEventListener('click',e=>{
        if(load()&&!confirm('Start a new game? Your existing checkpoint will be replaced when the new game begins.')){e.preventDefault();e.stopImmediatePropagation();}
      },true);
    }
    const b=make('button','studio-continue','Continue · '+s.label);
    b.type='button';b.addEventListener('click',()=>{const latest=load();if(latest)restore(latest.data)});
    mount.insertAdjacentElement('afterend',b);
    const note=make('p','studio-save-note','Continues from your last saved checkpoint on this device.');
    b.insertAdjacentElement('afterend',note);
  }
  // Optional original, restrained synthesized score. No historical recordings or autoplay.
  const profiles={
    'charles_ball.html':{root:110,notes:[0,3,7,10],wave:'sine',pace:3200},
    'freedom_quest.html':{root:130.81,notes:[0,7,12,15],wave:'triangle',pace:2050},
    'miles_to_go.html':{root:98,notes:[0,4,7,9],wave:'triangle',pace:2850},
    'parrish_street.html':{root:110,notes:[0,4,7,11],wave:'sine',pace:2800},
    'sit_down.html':{root:130.81,notes:[0,5,7,12],wave:'triangle',pace:2900},
    'forgery_file.html':{root:98,notes:[0,3,7,14],wave:'sine',pace:3000},
    'against_the_grain.html':{root:92.5,notes:[0,7,10,14],wave:'sine',pace:3400}
  };
  let ac=null,master=null,music=false,musicTimer=null,musicBeat=0,musicPaused=false;
  const musicButtons=[];
  function note(freq,duration,level,wave){
    if(!ac||!master)return;const start=ac.currentTime;
    const osc=ac.createOscillator(),gain=ac.createGain();
    osc.type=wave;osc.frequency.value=freq;
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(level,start+.5);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+duration+.04);
  }
  function musicTick(){
    if(!music||musicPaused||document.hidden||!ac||ac.state!=='running')return;
    const p=profiles[key],i=musicBeat++%8;
    if(i%4===0){note(p.root*.5,6.4,.08,'sine');note(p.root,5.4,.028,'sine')}
    note(p.root*Math.pow(2,p.notes[i%p.notes.length]/12),3.7,.022,p.wave);
  }
  function updateMusic(){
    musicButtons.forEach(b=>{b.textContent=music?'Atmosphere: on':'Atmosphere: off';b.setAttribute('aria-pressed',String(music))});
  }
  function pauseAtmosphere(v){
    musicPaused=!!v;
    if(!ac)return;
    if(musicPaused||document.hidden||!music){if(ac.state==='running')ac.suspend().catch(()=>{})}
    else if(ac.state==='suspended')ac.resume().catch(()=>{});
  }
  function toggleMusic(){
    if(!profiles[key])return;
    if(!music){
      try{
        if(!ac){const Audio=window.AudioContext||window.webkitAudioContext;ac=new Audio();master=ac.createGain();master.gain.value=.24;master.connect(ac.destination)}
        music=true;ac.resume().then(()=>musicTick()).catch(()=>{});musicTimer=setInterval(musicTick,profiles[key].pace);
      }catch(e){music=false}
    }else{music=false;clearInterval(musicTimer);musicTimer=null;pauseAtmosphere(musicPaused)}
    updateMusic();
  }
  function mountMusic(){
    if(!profiles[key])return;
    const title=document.querySelector('.ball-game #ovTitle,.miles-game #ovTitle,.freedom-game #title,.parrish-game #title,.grain-game .tfolder,.paper-game #intro .studio-intro');
    const places=[title,document.querySelector('.history-pause-card'),document.querySelector('.paper-game header'),document.querySelector('.grain-game .hudrow'),document.querySelector('.grain-game #shelf')].filter(Boolean);
    places.forEach(mount=>{
      const b=make('button','studio-sound','Atmosphere: off');b.type='button';b.setAttribute('aria-pressed','false');b.title='Optional original ambient score';b.onclick=toggleMusic;
      mount.appendChild(b);musicButtons.push(b);
    });
    document.addEventListener('visibilitychange',()=>pauseAtmosphere(musicPaused));
  }
  function newSession(){const r=record(key);write('record:'+key,{...r,sessions:(r.sessions||0)+1,updated:Date.now()})}
  function library(){
    const cards=[...document.querySelectorAll('.card[href]')];
    if(!cards.length)return;
    const wrap=document.querySelector('.history-library .wrap');
    const title=document.getElementById('games');
    const filters=make('div','studio-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter games');
    const search=make('input','studio-search');search.type='search';search.placeholder='Find a game';search.setAttribute('aria-label','Find a game');
    let selected='All';
    const buttons=[];
    const apply=()=>{
      const query=search.value.trim().toLowerCase();
      cards.forEach(card=>{const f=card.getAttribute('href'),g=games[f];card.hidden=!(g&&(selected==='All'||selected===g.type)&&(!query||card.textContent.toLowerCase().includes(query)));});
      document.querySelectorAll('.studio-group').forEach(group=>{group.hidden=![...group.querySelectorAll('a.card')].some(a=>!a.hidden)});
      const count=cards.filter(a=>!a.hidden).length; status.textContent=count?count+' game'+(count===1?'':'s'):'No matching games';
    };
    ['All','Adventure','Strategy','Investigation'].forEach(type=>{
      const b=make('button','studio-filter',type);b.type='button';b.setAttribute('aria-pressed',String(type==='All'));
      b.onclick=()=>{selected=type;buttons.forEach(({b,type})=>b.setAttribute('aria-pressed',String(type===selected)));apply()};buttons.push({b,type});filters.appendChild(b);
    });
    filters.appendChild(search);const status=make('span','studio-filter-status','7 games');status.setAttribute('aria-live','polite');filters.appendChild(status);
    if(title)title.insertAdjacentElement('afterend',filters);
    search.addEventListener('input',apply);
    cards.forEach(card=>{
      const f=card.getAttribute('href'),r=record(f),s=read('save:'+f);
      if(!games[f])return;
      const meta=make('div','studio-card-progress');
      const label=s?'Checkpoint saved · '+s.label:r.complete?'Completed':r.step?'Reached '+(r.label||'checkpoint'):'';
      if(label){meta.appendChild(make('span','',label));if(r.total){const meter=make('div','studio-meter');const fill=make('i');fill.style.width=Math.min(100,r.step/r.total*100)+'%';meter.appendChild(fill);meta.appendChild(meter)}card.appendChild(meta)}
      if(s)card.classList.add('has-save');
    });
    const saves=Object.keys(games).map(f=>({f,s:read('save:'+f)})).filter(x=>x.s?.data).sort((a,b)=>b.s.updated-a.s.updated);
    const explore=document.querySelector('.explore');
    if(saves.length&&explore){const {f,s}=saves[0];const link=make('a','studio-continue studio-home-continue','Continue '+games[f].name+' · '+s.label);link.href=f;explore.insertAdjacentElement('afterend',link)}
    const finished=Object.keys(games).filter(f=>record(f).complete).length;
    if(finished&&wrap){const note=make('p','collection-record',finished+' of 7 games completed on this device');filters.appendChild(note)}
  }
  document.addEventListener('DOMContentLoaded',()=>{if(document.body.classList.contains('history-library'))library();else {newSession();mountMusic()}});
  window.HistoryStudio={checkpoint,load,complete,progress,resumeButton,record,read,write,remove,games,pauseAtmosphere};
})();
