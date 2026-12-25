/* core: store, helpers, data loader */
const _ap=Element.prototype.append;Element.prototype.append=function(...a){return _ap.apply(this,a.filter(x=>x!=null&&x!==false))};
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function h(tag,attrs={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs||{})){if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===false||v==null){}else e.setAttribute(k,v===true?'':v)}for(const k of kids.flat())if(k!=null&&k!==false)e.append(k.nodeType?k:document.createTextNode(k));return e}
const KEY='ss1_v1';
const Store={
  d:null,
  load(){try{this.d=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){this.d={}}
    const D=this.d;D.settings=D.settings||{examDate:'',order:[],hard:{}};D.attempts=D.attempts||{};D.confused=D.confused||{};D.concConf=D.concConf||{};
    D.prog=D.prog||{};D.sessions=D.sessions||[];D.mocks=D.mocks||[];D.flash=D.flash||{};D.notes=D.notes||{};return D},
  save(){try{localStorage.setItem(KEY,JSON.stringify(this.d))}catch(e){}},
  export(){return JSON.stringify(this.d)},
  import(s){this.d=JSON.parse(s);this.save()}
};
const DAY=864e5;
const fmtDate=t=>new Date(t).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
const today0=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
/* data loading via script injection (works from file://) */
const loading={};
function loadData(name){if(window.DATA&&window.DATA[name])return Promise.resolve(window.DATA[name]);
  if(loading[name])return loading[name];
  return loading[name]=new Promise((res,rej)=>{const s=document.createElement('script');s.src='data/'+name+'.js';s.onload=()=>res(window.DATA[name]);s.onerror=()=>rej(new Error('تعذر تحميل '+name));document.head.append(s)})}
const M=()=>window.DATA.manifest;
const allLessons=()=>M().chapters.flatMap(c=>c.lessons);
const readyLessons=()=>allLessons().filter(l=>l.ready);
const lessonMeta=id=>allLessons().find(l=>l.id===id);
/* mastery */
function frac(q){const a=Store.d.attempts[q.id];if(!a||!a.length)return null;const l=a[a.length-1];return l.s/l.m}
function mastery(lid,qs){ // qs: questions of lesson (loaded) — المقام = عدد أسئلة الدرس نفسه
  if(!qs||!qs.length)return null;const att=qs.map(frac).filter(x=>x!=null);if(!att.length)return null;
  const avg=att.reduce((a,b)=>a+b,0)/att.length;const cov=Math.min(1,att.length/qs.length);return avg*cov}
/* عدد النقاط المعتمد في التصحيح = عدد نقاط التصحيح الفعلية (ونفس الرقم يظهر في الشيب) */
const marksOf=q=>q.kind==='essay'?(q.points&&q.points.length?q.points.length:(q.marks||1)):1;
const marksLabel=q=>{const n=marksOf(q);return n===1?'التصحيح: نقطة واحدة':(n===2?'التصحيح: نقطتان':'التصحيح: '+n+' نقاط')};
/* نص فيه **تشديد** يتحوّل لعناصر */
/* رقم أو مدى صفحات: يتعرض LTR جوه نص عربي عشان الترتيب ما ينعكسش */
const LTR=s=>h('bdi',{dir:'ltr'},String(s??''));
function rich(t){const ps=String(t??'').split(/\*\*(.+?)\*\*/g);return ps.map((x,i)=>i%2?h('b',{},x):x).filter(x=>x!=='')}
const mClass=m=>m==null?'m0':m<.4?'m1':m<.7?'m2':m<.85?'m3':'m4';
const mLabel=m=>m==null?'لم تبدأ':m<.4?'ضعيف':m<.7?'متوسط':m<.85?'جيد':'متقن';
const pct=x=>Math.round(x*100)+'%';
function logAttempt(q,s,m){const A=Store.d.attempts;(A[q.id]=A[q.id]||[]).push({t:Date.now(),s,m});Store.save();updateHigh(q.lesson)}
const QCACHE={};
async function lessonQs(lid){if(!QCACHE[lid])QCACHE[lid]=await loadData('q-'+lid);return QCACHE[lid]}
function updateHigh(lid){const qs=QCACHE[lid];if(!qs)return;const m=mastery(lid,qs);const p=(Store.d.prog[lid]=Store.d.prog[lid]||{});
  if(m!=null&&m>=.8&&!p.highAt){p.highAt=Date.now();p.rev=0}if(m!=null&&m<.6&&p.highAt&&!p.rev){p.highAt=null}Store.save()}
function dueReviews(){const out=[];for(const[lid,p]of Object.entries(Store.d.prog)){if(!p.highAt||p.rev>=3)continue;const gap=[7,14,30][p.rev];const due=(p.lastRev||p.highAt)+gap*DAY;if(due<=Date.now()+DAY/2)out.push({lid,due,n:p.rev+1,late:Math.floor((Date.now()-due)/DAY)})}return out}
function sessionsLowLoad(){return Store.d.sessions.filter(s=>s.load&&s.load<3).length}
