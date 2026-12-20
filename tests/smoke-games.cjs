/* Mock DOM and Canvas regression smoke tests. Run: node tests/smoke-games.cjs */

'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..');
function makeRuntime(file,html,loadArt=true,storage=new Map()){
 const ids=new Map(),elements=[],raf=[],timers=[],errors=[],drawStats={sprites:0,draws:0},events={};
 function classes(el){const read=()=>new Set(el.className.split(/\s+/).filter(Boolean));const write=s=>el.className=[...s].join(' ');return {add(...a){const s=read();a.forEach(v=>s.add(v));write(s)},remove(...a){const s=read();a.forEach(v=>s.delete(v));write(s)},contains(x){return read().has(x)},toggle(x,v){const s=read();const next=v===undefined?!s.has(x):v;next?s.add(x):s.delete(x);write(s);return next}}}
 const valid=(...a)=>{for(const n of a)if(typeof n==='number'&&!Number.isFinite(n))throw new Error('Nonfinite canvas coordinate '+n);};
 const gradient={addColorStop(a,c){valid(a);if(a<0||a>1)throw new Error('bad color stop');}};
 function canvas(){
  const c={globalAlpha:1,save(){},restore(){},createLinearGradient(...a){valid(...a);return gradient},createRadialGradient(...a){valid(...a);if(a[2]<0||a[5]<0)throw Error('negative gradient radius');return gradient},measureText(s){return {width:String(s).length*6}},getImageData(x,y,w,h){return {data:new Uint8ClampedArray(Math.max(0,w*h*4))}},putImageData(){},createPattern(){return 'pattern'},
  drawImage(...a){drawStats.draws++;if(a[0]?.tagName==='CANVAS')drawStats.sprites++;valid(...a.slice(1));},arc(...a){valid(...a);if(a[2]<0)throw Error('negative arc')},ellipse(...a){valid(...a);if(a[2]<0||a[3]<0)throw Error('negative ellipse')}};
  return new Proxy(c,{get(t,k){if(k in t)return t[k];return (...a)=>valid(...a)}});
 }
 function node(tag='div',id=''){
  const e={tagName:tag.toUpperCase(),className:'',style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}},dataset:{},children:[],hidden:false,width:800,height:650,clientWidth:900,clientHeight:560,offsetWidth:300,offsetHeight:100,scrollHeight:300,scrollTop:0,disabled:false,isConnected:true,attributes:{},textContent:'',value:'',parentElement:null,onclick:null,
   insertBefore(n,ref){this.children.unshift(n);n.parentElement=this;return n},appendChild(n){this.children.push(n);n.parentElement=this;return n},append(...ns){ns.forEach(n=>this.appendChild(n))},remove(){this.isConnected=false},insertAdjacentElement(_,n){this.appendChild(n)},setAttribute(k,v){this.attributes[k]=String(v);if(k==='class')this.className=String(v);if(k==='id')this.id=String(v)},getAttribute(k){return this.attributes[k]??null},addEventListener(){},removeEventListener(){},focus(){doc.activeElement=this},blur(){},contains(n){return n===this||this.children.includes(n)},getBoundingClientRect(){return {left:0,top:0,right:900,bottom:560,width:900,height:560}},querySelector(){return this.children.find(c=>c.tagName==='BUTTON')||node('button')},querySelectorAll(){return this.children},closest(){return null},scrollIntoView(){},getContext(){return this.ctx||(this.ctx=canvas())}};
  Object.defineProperty(e,'id',{get(){return id},set(v){id=String(v);ids.set(id,e)}});
  Object.defineProperty(e,'innerHTML',{get(){return this._html||''},set(v){this._html=String(v);this.children=[];for(const m of this._html.matchAll(/<([a-z]+)[^>]*\bid=["']([^"']+)["']/gi)){const n=node(m[1],m[2]);this.children.push(n)}}});
  e.classList=classes(e);if(id)ids.set(id,e);elements.push(e);return e;
 }
 const body=node('body'); body.className=html.match(/<body class="([^"]+)"/)?.[1]||'';
 for(const m of html.matchAll(/<([a-zA-Z0-9]+)([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=node(m[1],m[3]);n.className=m[2].match(/\bclass="([^"]*)"/)?.[1]||'';body.appendChild(n);}
 const doc={body,documentElement:node('html'),activeElement:body,currentScript:null,hidden:false,getElementById:id=>ids.get(id)||node('div',id),createElement:tag=>node(tag),createElementNS:(ns,tag)=>node(tag),querySelector(sel){if(sel.startsWith('#'))return this.getElementById(sel.slice(1));return elements.find(e=>e.classList.contains(sel.slice(1)))||node('div')},querySelectorAll(sel){if(sel.startsWith('.'))return elements.filter(e=>e.classList.contains(sel.slice(1).split(/[\s\[]/)[0]));return []},addEventListener(type,f){(events[type]??=[]).push(f)},removeEventListener(){},hasFocus:()=>true};
 class Audio {constructor(){this.state='running';this.currentTime=0;this.sampleRate=44100;this.destination={};}createOscillator(){return {type:'sine',frequency:{value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){},stop(){}}}createGain(){return {gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}},connect(){},disconnect(){}}}createBuffer(ch,n){return{getChannelData(){return new Float32Array(n)}}}createBufferSource(){return {connect(){},start(){},stop(){},disconnect(){}}}createBiquadFilter(){return {frequency:{value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},Q:{value:1},connect(){}}}suspend(){this.state='suspended';return Promise.resolve()}resume(){this.state='running';return Promise.resolve()}}
 class Img{constructor(){this.naturalWidth=1000;this.naturalHeight=988;}set src(v){this._src=v;if(loadArt)this.onload?.();}get src(){return this._src}}
 const context={document:doc,console,URL,Image:Img,AudioContext:Audio,webkitAudioContext:Audio,location:{pathname:'/aahistory-games/'+file,href:'https://example.invalid/aahistory-games/'+file,reload(){}},localStorage:{getItem(k){return storage.get(k)??null},setItem(k,v){storage.set(k,v)},removeItem(k){storage.delete(k)}},navigator:{},performance:{now:()=>1000},innerWidth:1000,innerHeight:700,devicePixelRatio:2,requestAnimationFrame:f=>(raf.push(f),raf.length),cancelAnimationFrame(){},setTimeout:(f,d)=>(timers.push([f,d]),timers.length),clearTimeout(){},setInterval:()=>1,clearInterval(){},alert(){},confirm(){return true},addEventListener(type,f){(events[type]??=[]).push(f)},removeEventListener(){},scrollTo(){},focus(){},matchMedia:()=>({matches:false,addListener(){},addEventListener(){}}),getComputedStyle:()=>({display:'flex'}),Uint8ClampedArray,Math};
 context.window=context;context.self=context;
 const ctx=vm.createContext(context);
 const run=(s,label='test')=>new vm.Script(s,{filename:file+':'+label}).runInContext(ctx,{timeout:4500});
 for(const m of html.matchAll(/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/gi)){
  doc.currentScript={src:'https://example.invalid/aahistory-games/'+(m[1]||file)};
  run(m[1]?fs.readFileSync(path.join(root,m[1]),'utf8'):m[2],m[1]||'inline');
 }
 for(const f of events.DOMContentLoaded||[])f();
 return {run,raf,drawStats,errors,doc};
}
const scenarios={
 'charles_ball.html':[
  "showChap();beginStage();step();render(); if(lastErr)throw Error(lastErr)",
  "HistoryPlay.sync();HistoryPlay.pause();if(!HistoryPlay.isPaused())throw Error('pause'); let before=tick;loop(1001);if(tick!==before)throw Error('pause advanced');HistoryPlay.resume();if(HistoryPlay.isPaused())throw Error('resume')",
  "for(let i=0;i<STAGES.length;i++){loadStage(i,true);state='play';step();render();}"
 ],
 'freedom_quest.html':[
  "document.getElementById('game').style.display='flex';resizeCvs();resetState();buildHearts();updHUD();stepGame();render()",
  "HistoryPlay.sync();HistoryPlay.pause();if(!HistoryPlay.isPaused())throw Error('pause');let before=tick;gameLoop(1001);if(tick!==before)throw Error('pause advanced');HistoryPlay.resume()",
  "for(let i=0;i<MAPS.length;i++){zone=i;render();}"
 ],
 'miles_to_go.html':[
  "showLeg();beginLeg('hwy');step();render()",
  "HistoryPlay.sync();HistoryPlay.pause();if(!HistoryPlay.isPaused())throw Error('pause');let before=tick;loop(1001);if(tick!==before)throw Error('pause advanced');HistoryPlay.resume()",
  "for(let i=0;i<LEGS.length;i++){leg=i;genLeg(i);state='drive';step();render();nightDrive=true;render();nightDrive=false;}"
 ],
 'parrish_street.html':[
  "startGame();closeBrief();uiState='roam';frame(1100)",
  "HistoryPlay.sync();HistoryPlay.pause();if(!HistoryPlay.isPaused())throw Error('pause');let before=nowT;frame(1117);if(nowT!==before)throw Error('pause advanced');HistoryPlay.resume()",
  "for(let i=0;i<TIMELINE.length;i++){S.turn=i;camX=1300+(i%3)*800;frame(1200+i*17);}"
 ],
 'sit_down.html':["startGame();refresh();runWeek();"],
 'forgery_file.html':["chooseMode(1);pickSeries(0);chooseCount(10);chooseClock(0);pick(0);rule();nextCase();if(S.i!==1)throw Error('case did not advance')"],
 'against_the_grain.html':["openShelf();openCase(0);renderHUD();renderPhases();renderBoard(document.createElement('div'));"],
 'index.html':["if(!HistoryPlay)throw Error('library utilities not loaded')"]
};
let fail=0,pass=0;
for(const [file,actions] of Object.entries(scenarios)){
 for(const art of (file.match(/charles_ball|freedom_quest|miles_to_go|parrish_street/)?[true,false]:[true])){
  try{
   const html=fs.readFileSync(path.join(root,file),'utf8'),r=makeRuntime(file,html,art);
   for(const [i,a] of actions.entries())r.run(a,'scenario-'+i);
   if(art&&file.match(/charles_ball|freedom_quest|miles_to_go|parrish_street/))assert(r.drawStats.sprites>0,'no sprite drawings');
   console.log('PASS',file,art?'art':'fallback',JSON.stringify(r.drawStats));pass++;
  }catch(e){console.log('FAIL',file,art?'art':'fallback',String(e.stack).split('\n').slice(0,8).join('\n'));fail++;}
 }
}
// Reload into a fresh VM using the same device-local storage, and restore the checkpoint.
const resumes={
 'charles_ball.html':["stage=3;food=73;corn=2;nights=4;showChap();","restoreChapter(HistoryStudio.load().data);if(stage!==3||food!==73||corn!==2||nights!==4)throw Error('chapter data lost')"],
 'miles_to_go.html':["leg=2;cash=54;fuel=83;gasCans=1;showLeg();","restoreLeg(HistoryStudio.load().data);if(leg!==2||cash!==54||fuel!==83||gasCans!==1)throw Error('leg data lost')"],
 'freedom_quest.html':["document.getElementById('game').style.display='flex';resizeCvs();resetState();zone=3;score=140;php=3;shield=2;shieldMax=2;saveZone()","document.getElementById('game').style.display='flex';resizeCvs();resetState();restoreZone(HistoryStudio.load().data);if(zone!==3||score!==140||php!==3||shield!==2)throw Error('zone data lost');render()"],
 'parrish_street.html':["S.turn=4;S.cap=12;S.trust=65;ledger(1907,'Checkpoint test');saveSeason();","restoreSeason(HistoryStudio.load().data);if(S.turn!==4||studioLedger[0].text!=='Checkpoint test')throw Error('season data lost')"],
 'sit_down.html':["startGame();S.week=3;S.bail=125;ROSTER[1].trained=true;log('Checkpoint test');saveWeek()","restoreWeek(HistoryStudio.load().data);if(S.week!==3||S.bail!==125||!ROSTER[1].trained||studioBulletin[0].msg!=='Checkpoint test')throw Error('campaign data lost')"],
 'forgery_file.html':["chooseMode(1);pickSeries(0);chooseCount(10);chooseClock(0);pick(0);rule();nextCase();","restoreShift(HistoryStudio.load().data);if(S.i!==1||S.cases.length!==10||S.results.length!==1)throw Error('shift data lost')"],
 'against_the_grain.html':["openShelf();openCase(0);S.cs.leads=3;S.cs.phase=1;saveEvidence()","restoreEvidence(HistoryStudio.load().data);if(S.ci!==0||S.cs.leads!==3||S.cs.phase!==1)throw Error('evidence data lost')"]
};
for(const [file,[save,restore]] of Object.entries(resumes)){
 try {
   const html=fs.readFileSync(path.join(root,file),'utf8'),storage=new Map();
   makeRuntime(file,html,true,storage).run(save,'save');
   makeRuntime(file,html,true,storage).run(restore,'reload');
   console.log('PASS checkpoint round trip',file);pass++;
 }catch(e){console.log('FAIL checkpoint round trip',file,String(e.stack).split('\n').slice(0,9).join('\n'));fail++}
}
console.log(pass+' passed, '+fail+' failed');process.exitCode=fail?1:0;
