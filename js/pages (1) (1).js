/* pages + router */
const app=()=>$('#app');
const chIds=()=>M().chapters.map(c=>c.id);
const chTerms=()=>M().terms||[{id:1,title:'الفصول',chapters:chIds()}];
function setTop(active){const t=$('#top');t.innerHTML='';const cm=location.hash.match(/#\/(?:chapter\/|lesson\/|qs\/ch?)(\d)/);
  const lk=(u,n,on,cls)=>h('a',{class:'nav'+(cls?' '+cls:'')+(on?' on':''),href:u,...(on?{'aria-current':'page'}:{})},n);
  const chs=h('div',{class:'chgroups'},...chTerms().map(t=>h('div',{class:'chgroup',role:'group','aria-label':t.title},h('span',{class:'chlabel'},t.title),...t.chapters.map(n=>lk('#/chapter/'+n,String(n),active==='chapter'&&cm&&cm[1]==String(n),'chn')))));
  t.append(h('a',{class:'brand',href:'#/'},'📘 مذاكرة البرمجة والذكاء الاصطناعي'),
   h('nav',{class:'navs','aria-label':'التنقل الرئيسي'},lk('#/','النهارده',active==='home'),chs,lk('#/qs/ch1','الأسئلة',active==='qs'),lk('#/mock','اختبار تجريبي',active==='mock'),lk('#/mine','أسئلتي',active==='mine'),lk('#/plan','الخطة',active==='plan')));
  const on=t.querySelector('a.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'nearest',block:'nearest'})}
const lessonOrder=()=>{const rl=readyLessons().map(l=>l.id);let o=(Store.d.settings.order||[]).filter(x=>rl.includes(x));rl.forEach(x=>{if(!o.includes(x))o.push(x)});return o};
async function loadAllQs(){const o={};for(const l of readyLessons())o[l.id]=await lessonQs(l.id);return o}
async function masteryMap(){const all=await loadAllQs();const m={};for(const l of readyLessons())m[l.id]=mastery(l.id,all[l.id]);return m}
function weakPatterns(all){const agg={};for(const qs of Object.values(all))for(const q of qs){const f=frac(q);if(f==null)continue;const a=(agg[q.pattern]=agg[q.pattern]||{s:0,n:0});a.s+=f;a.n++}
  return Object.entries(agg).filter(([k,v])=>v.n>=2).map(([k,v])=>({p:k,m:v.s/v.n,n:v.n})).sort((a,b)=>a.m-b.m).slice(0,3)}
function masteryBar(m){return h('div',{},h('span',{class:'dot '+mClass(m)}),h('b',{},m==null?'لم تبدأ':mLabel(m)+' '+pct(m)),h('div',{class:'bar'},h('i',{style:`width:${m==null?0:Math.round(m*100)}%;background:${m==null?'#d7d2c3':'var(--pri)'}`})))}

/* ---------- HOME ---------- */
async function pHome(){setTop('home');const el=app();el.innerHTML='';const all=await loadAllQs();const mm=await masteryMap();const order=lessonOrder();
  const pending=order.filter(id=>(mm[id]??0)<.8);const todayL=pending[0]||order[0];const tomorrowL=pending[1]||null;
  el.append(h('h1',{},'النهارده — '+fmtDate(Date.now())));
  const ex=Store.d.settings.examDate;if(ex){const dl=Math.ceil((new Date(ex)-today0())/DAY);el.append(h('div',{class:'card hl'},'⏳ باقي على الامتحان ',h('b',{},dl>0?dl+' يوم':dl===0?'النهارده!':'(عدّى الموعد)')))}else el.append(h('div',{class:'note'},'حدّد ميعاد الامتحان من صفحة ',h('a',{href:'#/plan'},'الخطة'),' علشان الجدول يتظبط.'));
  if(sessionsLowLoad()>=2)el.append(h('div',{class:'warnbox'},'⚠️ قيّمت حملك المعرفي أقل من 3 في أكتر من جلسة — ده معناه إن مذاكرتك بقت «سلبية» (قراءة وتكرار). زوّد الحل والمقارنة والتفسير بصوتك، وقلّل القراءة.'));
  const L=lessonMeta(todayL);
  el.append(h('div',{class:'card hl'},h('h2',{style:'margin-top:0'},'📌 درس النهارده'),h('b',{},L.id+' — '+L.title),masteryBar(mm[todayL]),h('div',{class:'row',style:'margin-top:8px'},h('a',{class:'btn',href:'#/lesson/'+todayL},'ابدأ الدرس'),h('a',{class:'btn sec',href:'#/qs/'+todayL},'أسئلة الدرس'),h('a',{class:'btn warn',href:'#/focus/'+todayL},'وضع التركيز'))));
  if(tomorrowL){const T=lessonMeta(tomorrowL);el.append(h('div',{class:'card'},h('h2',{style:'margin-top:0'},'🌙 تحضير بكرة (Priming — 10 دقايق)'),'بكرة هتذاكر: ',h('b',{},T.id+' — '+T.title),h('div',{class:'small'},'النهارده بس اقرا «نظرة عامة» وسؤال الدرس من غير ما تحفظ. ده بيحضّر عقلك.'),h('div',{class:'row',style:'margin-top:8px'},h('a',{class:'btn sec',href:'#/focus/'+tomorrowL+'?prime=1'},'ابدأ التحضير (تايمر 10 دقايق)'))))}
  const dr=dueReviews();el.append(h('div',{class:'card'},h('h2',{style:'margin-top:0'},'🔁 مراجعات مستحقة'),dr.length?dr.map(r=>h('div',{class:'row'},h('span',{},r.lid+' — المراجعة رقم '+r.n+(r.late>0?' (متأخرة '+r.late+' يوم)':'')),h('a',{class:'btn sm',href:'#/review/'+r.lid},'راجع'))):h('span',{class:'mut'},'مفيش مراجعات مستحقة. المراجعة بتفتح بعد 7 أيام من وصولك لدرجة عالية (≥80%) في الدرس، وبعدين 14 وبعدين 30 يوم.')));
  /* dashboard */
  const wp=weakPatterns(all);
  el.append(h('h2',{},'📊 لوحة التقدّم (بالنتيجة مش بالساعات)'),h('div',{class:'grid'},...order.map(id=>{const l=lessonMeta(id);const hard=Store.d.settings.hard[id];return h('a',{class:'card',href:'#/lesson/'+id,style:'color:inherit;text-decoration:none'},h('b',{},id+' '+l.title),hard&&h('span',{class:'chip'},'🔥 صعب'),masteryBar(mm[id]))})));
  el.append(h('div',{class:'card'},h('b',{},'أضعف 3 أنماط أسئلة عندك'),wp.length?h('ol',{},...wp.map(w=>h('li',{},w.p+' — '+pct(w.m)+' (من '+w.n+' محاولة)'))):h('div',{class:'mut small'},'لسه مفيش بيانات كفاية — حل شوية أسئلة وهتظهر هنا.')));
  el.append(h('div',{class:'card'},h('b',{},'روابط سريعة'),h('div',{class:'row'},...chIds().map(n=>h('a',{class:'btn sec sm',href:'#/chapter/'+n},'الفصل '+n)),...chIds().map(n=>h('a',{class:'btn sec sm',href:'#/qs/ch'+n},'أسئلة ف'+n)),h('a',{class:'btn sec sm',href:'#/mock'},'اختبار تجريبي'),h('a',{class:'btn sec sm',href:'#/mine'},'أسئلتي'),h('a',{class:'btn sec sm',href:'#/plan'},'الخطة والجدول'))));
  el.append(h('div',{class:'small mut'},'المنهج كامل: '+chIds().length+' فصول في ترمين — الترم الأول 1-4 والترم الثاني 5-7.'))}

/* ---------- CHAPTER ---------- */
async function pChapter(id){setTop('chapter');const c=M().chapters.find(x=>String(x.id)===id);const el=app();el.innerHTML='';const mm=await masteryMap();
  el.append(h('h1',{},'الفصل '+c.id+': '+c.title),h('div',{class:'small'},'صفحات الكتاب ',LTR(c.pages)));
  el.append(h('div',{class:'grid'},...c.lessons.map(l=>h('div',{class:'card'},h('b',{},l.id+' — '+l.title),h('div',{class:'small'},'ص ',LTR(l.pages)),l.ready?[masteryBar(mm[l.id]),h('div',{class:'row',style:'margin-top:8px'},h('a',{class:'btn sm',href:'#/lesson/'+l.id},'الشرح'),h('a',{class:'btn sec sm',href:'#/qs/'+l.id},'الأسئلة'))]:h('div',{class:'chip'},'قريبًا بعد مراجعة الفصل 1')))));
  if(c.ready)el.append(h('div',{class:'row'},h('a',{class:'btn warn',href:'#/qs/ch'+c.id},'أسئلة الفصل كله'),h('a',{class:'btn sec',href:'#/mock'},'اختبار تجريبي على الفصل')))}

/* ---------- LESSON ---------- */
async function pLesson(id,tab){setTop('chapter');const el=app();el.innerHTML='';const L=await loadData('lesson-'+id);const qs=await lessonQs(id);const m=mastery(id,qs);
  const prog=(Store.d.prog[id]=Store.d.prog[id]||{});
  el.append(h('div',{class:'small'},h('a',{href:'#/chapter/'+id.split('-')[0]},'← الفصل '+id.split('-')[0])),h('h1',{},id+' — '+L.title),h('div',{class:'row'},h('span',{class:'chip pg'},'صفحات الكتاب ',LTR(L.pages)),h('button',{class:'btn sec sm',onclick:()=>{const hd=Store.d.settings.hard;if(hd[id])delete hd[id];else hd[id]=1;Store.save();pLesson(id,tab)}},Store.d.settings.hard[id]?'🔥 درس صعب (إلغاء)':'علّم إنه درس صعب'),h('a',{class:'btn warn sm',href:'#/focus/'+id},'وضع التركيز')),masteryBar(m));
  const tabs=[['over','نظرة عامة'],['expl','الشرح'],['terms','المصطلحات'],['qs','الأسئلة']];tab=tab||'over';if(!tabs.some(t=>t[0]===tab))tab='over';
  el.append(h('div',{class:'tabs'},...tabs.map(([k,n])=>h('button',{class:'tab'+(tab===k?' on':''),onclick:()=>{location.hash='#/lesson/'+id+'?tab='+k}},n))));
  const body=h('div');el.append(body);
  if(tab==='over'){
    body.append(h('div',{class:'card hl'},h('b',{},'الفكرة الأساسية: '),...rich(L.bigIdea)),
      h('div',{class:'card'},h('b',{},'السؤال الرئيسي: '),...rich(L.mainQuestion)),
      h('div',{class:'card'},h('b',{},'🗺️ خريطة الدرس في 60 ثانية'),...(L.why||[]).map(x=>h('p',{},...rich(x)))),
      h('h2',{},'🎯 أهداف التعلم'),h('ul',{},...L.objectives.map(x=>h('li',{},...rich(x)))));
    (L.svg||[]).forEach(sv=>body.append(h('div',{class:'fig',html:sv})));
  }
  if(tab==='expl'){const done=prog.chunks=prog.chunks||{};
    L.chunks.forEach((c,i)=>{
      const bd=h('div',{class:'bd'},...c.body.map(t=>h('p',{},...rich(t))));
      if(c.example)bd.append(h('div',{class:'ex'},'💡 ',...rich(c.example)));
      if(c.mistake)bd.append(h('p',{class:'mist'},'⚠️ ',...rich(c.mistake)));
      if(c.pause)bd.append(h('div',{class:'pausebox'},h('b',{},'🛑 توقف وفكر'),h('p',{},...rich(c.pause))));
      bd.append(h('div',{style:'margin-top:8px'},h('button',{class:'btn sm '+(done[i]?'sec':'warn'),onclick:()=>{if(done[i])delete done[i];else done[i]=1;Store.save();pLesson(id,'expl')}},done[i]?'✓ خلّصت الجزء ده':'خلّصت الجزء ده')));
      body.append(h('div',{class:'chunk'},h('h3',{},(done[i]?'✅ ':'')+c.title+' ',pgChip(c.page)),bd));
    });
    if(L.worked&&L.worked.steps&&L.worked.steps.length)body.append(h('div',{class:'chunk'},h('h3',{},'🧩 مثال محلول'),h('div',{class:'bd'},...L.worked.intro.map(t=>h('p',{},...rich(t))),h('ol',{},...L.worked.steps.map(x=>h('li',{},...rich(x)))),L.worked.decision&&h('div',{class:'okbox'},...rich(L.worked.decision)))));
    if(L.summary&&L.summary.length)body.append(h('div',{class:'card'},h('b',{},'📌 الخلاصة'),h('ul',{},...L.summary.map(x=>h('li',{},...rich(x))))));
  }
  if(tab==='terms'){
    body.append(h('div',{class:'small'},'كل مصطلح: عربي + الاسم الإنجليزي + التعريف + رقم صفحة الكتاب.'));
    L.terms.forEach(t=>body.append(h('div',{class:'card'},h('div',{class:'row'},h('b',{},t.ar),t.en&&h('span',{class:'term-en'},'('+t.en+')'),pgChip(t.page)),h('div',{style:'margin-top:4px'},...rich(t.def)))));
  }
  if(tab==='qs'){const ex=qs.filter(q=>q.group==='exam');
    body.append(h('div',{class:'small'},'أسئلة على نمط الامتحان. الإجابة النموذجية ونقاط التصحيح جوه «الإجابة» المقفولة، ودرجتك بتتحسب لما تصحّح نفسك.'));
    ex.forEach((q,i)=>body.append(renderExamQuestion(q,i+1)));
    body.append(h('div',{class:'row',style:'margin-top:10px'},h('a',{class:'btn sec sm',href:'#/qs/'+id},'بنك الأسئلة الكامل ('+qs.length+')')));
    body.append(h('p',{class:'src'},...rich(L.sources)));
  }
}

/* ---------- QUESTIONS ---------- */
async function pQs(id,query){setTop('qs');const el=app();el.innerHTML='';const isCh=id.startsWith('ch');let qs=[];
  const lids=isCh?readyLessons().filter(l=>l.id.startsWith(id.slice(2)+'-')).map(l=>l.id):[id];
  for(const l of lids)qs=qs.concat(await lessonQs(l));
  const f=query.f||'all';const les=query.l||'all';
  el.append(h('h1',{},isCh?'أسئلة الفصل '+id.slice(2):'أسئلة الدرس '+id+' — '+lessonMeta(id).title),
    h('div',{class:'small'},'القسم 1 = أسئلة وزارة/تقييمات بنصها. القسم 2 = «تدريب» من تأليفنا (أنماط نفس الوزارة، بمرجع الكتاب). زر الإجابة بيتفتح بعد ما تكتب أو تختار.'));
  const chips=h('div',{class:'row'});
  if(isCh)chips.append(h('select',{onchange:e=>{location.hash='#/qs/'+id+'?l='+e.target.value+'&f='+f}},h('option',{value:'all'},'كل الدروس'),...lids.map(l=>h('option',{value:l,selected:les===l},l))));
  chips.append(...[['all','الكل'],['weekly','تقييمات أسبوعية'],['perf','مهام أدائية'],['home','أداء منزلي'],['essay','مقالي'],['mcq','اختيار']].map(([k,n])=>h('a',{class:'btn sm '+(f===k?'':'sec'),href:'#/qs/'+id+'?f='+k+'&l='+les},n)));el.append(chips);
  let list=qs.filter(q=>les==='all'||q.lesson===les);const pass=q=>f==='all'||q.group===f||q.kind===f;
  const sec1=list.filter(q=>q.src==='min'&&pass(q));const sec2=list.filter(q=>q.src==='drill'&&(f==='all'||q.kind===f));
  el.append(h('h2',{},'القسم 1 — أسئلة التقييمات ('+sec1.length+')'));let i=0;
  sec1.forEach(q=>el.append(renderQuestion(q,{idx:++i})));
  el.append(h('h2',{},'القسم 2 — تدريب (من تأليفنا) ('+sec2.length+')'),h('div',{class:'note'},'مرتّبة من السهل للصعب داخل كل نمط. الدرجات = عدد نقاط التصحيح.'));
  const pats=[...new Set(sec2.map(q=>q.pattern))];pats.forEach(p=>{el.append(h('h3',{},'نمط: '+p));sec2.filter(q=>q.pattern===p).sort((a,b)=>a.diff-b.diff).forEach(q=>el.append(renderQuestion(q)))})}

/* ---------- MINE ---------- */
async function pMine(){setTop('mine');const el=app();el.innerHTML='';const all=await loadAllQs();const flat=Object.values(all).flat();
  const conf=flat.filter(q=>Store.d.confused[q.id]);const low=flat.filter(q=>{const f=frac(q);return f!=null&&f<.5&&!Store.d.confused[q.id]});
  el.append(h('h1',{},'أسئلتي'),h('h2',{},'😵 اتلخبطت فيها ('+conf.length+')'));conf.forEach(q=>el.append(renderQuestion(q)));if(!conf.length)el.append(h('div',{class:'mut'},'لسه مفيش — اضغط «اتلخبطت» على أي سؤال يتلخبط عليك.'));
  el.append(h('h2',{},'📉 درجتك فيها أقل من 50% ('+low.length+')'));low.forEach(q=>el.append(renderQuestion(q)))}

/* ---------- MOCK ---------- */
async function pMock(){setTop('mock');const el=app();el.innerHTML='';el.append(h('h1',{},'اختبار تجريبي'),h('div',{class:'card'},'أسئلة عشوائية من الفصل، بوقت محدد، بدون تلميحات، والنتيجة بتظهر في الآخر بس.',h('div',{class:'row',style:'margin-top:10px'},h('label',{},'مدة الاختبار (دقيقة) '),h('input',{type:'number',id:'mm',value:30,min:5,max:120,style:'width:90px'}),h('label',{},' عدد MCQ '),h('input',{type:'number',id:'mn',value:12,min:4,max:30,style:'width:80px'}),h('label',{},' عدد المقالي '),h('input',{type:'number',id:'me',value:4,min:1,max:10,style:'width:80px'})),h('div',{style:'margin-top:10px'},h('button',{class:'btn warn',onclick:startMock},'ابدأ'))));
  const hist=Store.d.mocks.slice(-5).reverse();if(hist.length)el.append(h('h3',{},'آخر نتائجك'),h('table',{class:'t'},h('tr',{},h('th',{},'التاريخ'),h('th',{},'الدرجة'),h('th',{},'النسبة')),...hist.map(x=>h('tr',{},h('td',{},new Date(x.t).toLocaleDateString('ar-EG')),h('td',{},x.s+' / '+x.m),h('td',{},pct(x.s/x.m))))));
  async function startMock(){const nm=+$('#mn').value,ne=+$('#me').value,mins=+$('#mm').value;const all=Object.values(await loadAllQs()).flat();const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
    const items=sh(all.filter(q=>q.kind==='mcq')).slice(0,nm).concat(sh(all.filter(q=>q.kind==='essay')).slice(0,ne));const res={};let k=0;const t0=Date.now();
    el.innerHTML='';const tm=timer(mins*60,{onEnd:()=>finish()});const fixed=h('div',{class:'card hl',style:'position:sticky;top:50px;z-index:5'},h('span',{},'الوقت المتبقي'),tm.el,h('button',{class:'btn bad',onclick:()=>{if(confirm('إنهاء الاختبار؟'))finish()}},'إنهاء وتسليم'));el.append(h('h1',{},'الاختبار'),fixed);
    items.forEach((q,i)=>el.append(renderQuestion(q,{exam:true,idx:i+1,onDone:r=>{res[q.id]=r}})));tm.start();
    function finish(){tm.stop();el.innerHTML='';let s=0,m=0;const ess=[];el.append(h('h1',{},'نتيجة الاختبار'));
      items.filter(q=>q.kind==='mcq').forEach(q=>{const r=res[q.id];m+=1;if(r&&r.s)s+=1});
      const box=h('div');el.append(h('div',{class:'card'},h('div',{class:'score',id:'sc'},''),h('div',{class:'small'},'بعد ما تصحّح المقالي بنفسك هتظهر الدرجة النهائية.')),box);
      let pend=items.filter(q=>q.kind==='essay').length;const tot=()=>{$('#sc').textContent=s+' / '+m+' ('+pct(m?s/m:0)+')'};const mcqM=m;
      items.filter(q=>q.kind==='mcq').forEach((q,i)=>{const r=res[q.id];box.append(h('div',{class:'card'},h('b',{},(i+1)+'. '+q.stem),h('div',{},r?(r.s?'✔ صح — ':'✘ اخترت: '+optLetter(r.sel)+') — ')+'الصح: '+optLetter(q.correct)+') '+q.options[q.correct]:'✘ لم تجب — الصح: '+q.options[q.correct]),h('div',{class:'small'},q.why),pgChip(q.page)));if(r)logAttempt(q,r.s,1)});
      items.filter(q=>q.kind==='essay').forEach(q=>{const r=res[q.id]||{text:''};m+=q.points.length;const c=h('div',{class:'card'},h('b',{},q.stem),h('div',{class:'small'},'إجابتك: '+(r.text||'(فاضية)')),h('div',{class:'model'},q.model));const pts=q.points.map(p=>h('label',{},h('input',{type:'checkbox'}),h('span',{},p.t+' ',pgChip(p.pg))));const b=h('button',{class:'btn warn',onclick:()=>{const n=pts.filter(l=>l.querySelector('input').checked).length;s+=n;b.disabled=true;logAttempt(q,n,q.points.length);pend--;tot();if(!pend)end()}},'احسب درجتي في السؤال');c.append(h('div',{class:'pts'},...pts),b);box.append(c)});
      tot();if(!pend)end();function end(){Store.d.mocks.push({t:Date.now(),s,m,secs:Math.round((Date.now()-t0)/1000)});Store.save();box.prepend(h('div',{class:'okbox'},'اتسجلت نتيجتك النهائية: '+s+' / '+m))}}}}

/* ---------- PLAN ---------- */
async function pPlan(){setTop('plan');const el=app();el.innerHTML='';const mm=await masteryMap();const S=Store.d.settings;const order=lessonOrder();
  el.append(h('h1',{},'الخطة والجدول'),h('div',{class:'card'},h('b',{},'ميعاد الامتحان: '),h('input',{type:'date',value:S.examDate||'',onchange:e=>{S.examDate=e.target.value;Store.save();pPlan()}}),h('div',{class:'small'},'الهدف: درجة الإتقان ≥ 85% في كل درس (بالنتيجة، مش بالساعات).')));
  if(S.examDate){const dl=Math.max(1,Math.ceil((new Date(S.examDate)-today0())/DAY));const per=Math.max(1,Math.floor(dl/(order.length+1)));const step=dl/(order.length+1);el.append(h('div',{class:'card'},h('b',{},'جدول مقترح (الأدوار حسب ترتيبك، الدروس الصعبة ليها جلستين):'),h('table',{class:'t'},h('tr',{},h('th',{},'اليوم'),h('th',{},'الدرس'),h('th',{},'تحضير اليوم السابق')),...order.map((id,i)=>{const d=new Date(today0()+Math.min(dl-1,Math.round(i*step))*DAY);const prime=new Date(+d-DAY);return h('tr',{},h('td',{},fmtDate(d)),h('td',{},id+(S.hard[id]?' 🔥 (+جلسة)':'')),h('td',{},fmtDate(prime)))})),dl<order.length?h('div',{class:'note'},'⚠️ المدة أقصر من عدد الدروس ('+order.length+') — الجدول مضغوط، وهتحتاج أكتر من درس في اليوم.'):null,h('div',{class:'small'},'بعد الوصول لـ ≥80% في درس تتفتح مراجعاته بعد 7 ثم 14 ثم 30 يوم تلقائيًا، وآخر أسبوعين اختبارات تجريبية.')))}
  el.append(h('h2',{},'ترتيبك الشخصي للدروس'),...order.map((id,i)=>h('div',{class:'card row'},h('b',{},id+' '+lessonMeta(id).title),h('span',{class:'chip'},mLabel(mm[id])),h('button',{class:'btn sec sm',onclick:()=>{const o=order.slice();if(i>0){[o[i-1],o[i]]=[o[i],o[i-1]];S.order=o;Store.save();pPlan()}}},'↑'),h('button',{class:'btn sec sm',onclick:()=>{const o=order.slice();if(i<o.length-1){[o[i+1],o[i]]=[o[i],o[i+1]];S.order=o;Store.save();pPlan()}}},'↓'),h('button',{class:'btn sec sm',onclick:()=>{if(S.hard[id])delete S.hard[id];else S.hard[id]=1;Store.save();pPlan()}},S.hard[id]?'🔥 صعب ✓':'علّمه صعب'))));
  const ss=Store.d.sessions.slice(-8).reverse();el.append(h('h2',{},'جلسات المذاكرة وتقييم الحمل المعرفي'),ss.length?h('table',{class:'t'},h('tr',{},h('th',{},'التاريخ'),h('th',{},'الدرس'),h('th',{},'دقايق'),h('th',{},'حمل 1-5'),h('th',{},'تشتت')),...ss.map(s=>h('tr',{},h('td',{},new Date(s.t).toLocaleDateString('ar-EG')),h('td',{},s.lesson),h('td',{},s.min),h('td',{},s.load||'-'),h('td',{},s.dist)))):h('div',{class:'mut'},'لسه مفيش جلسات.'));
  el.append(h('h2',{},'نسخة احتياطية من تقدّمك'),h('div',{class:'row'},h('button',{class:'btn sec sm',onclick:()=>{const t=h('textarea',{});t.value=Store.export();el.append(h('div',{class:'card'},'انسخ النص ده واحفظه (ممكن تلصقه في رسالة لنفسك):',t))}},'تصدير'),h('button',{class:'btn sec sm',onclick:()=>{const s=prompt('الصق النسخة الاحتياطية');if(s){try{Store.import(s);location.reload()}catch(e){alert('نص غير صالح')}}}},'استيراد')))}

/* ---------- FOCUS ---------- */
async function pFocus(id,query){const el=app();el.innerHTML='';document.body.classList.add('focus-on');setTop('');$('#top').style.display='none';const prime=query.prime==='1';const mins=prime?10:(+query.min||25);
  const L=lessonMeta(id);const dist=[];let started=Date.now();
  el.append(h('div',{class:'card hl'},h('h2',{style:'margin-top:0'},(prime?'🌙 تحضير (Priming): ':'🎯 تركيز: ')+id+' — '+L.title),prime?'اقرا نظرة عامة الدرس بس (10 دقايق) من غير حفظ.':'جلسة مذاكرة. اضغط «اتشتت» كل مرة تلاحظ إنك سرحت.'));
  const tm=timer(mins*60,{onEnd:finish});el.append(tm.el);
  const lg=h('div',{class:'small'},'سجل التشتت: لا شيء');const row=h('div',{class:'row',style:'justify-content:center'},h('button',{class:'btn',onclick:()=>{if(tm.running){tm.stop();b1.textContent='استئناف'}else{tm.start();b1.textContent='إيقاف مؤقت'}}},'ابدأ'),h('button',{class:'btn warn',onclick:()=>{const w=prompt('إيه اللي شتتك؟ (اختياري)')||'';dist.push({t:Date.now(),w});lg.textContent='تشتت: '+dist.length+' مرة — '+dist.map(d=>d.w).filter(Boolean).join('، ')}},'😶‍🌫️ اتشتت'),h('button',{class:'btn bad',onclick:finish},'إنهاء'));const b1=row.firstChild;el.append(row,lg);
  const Ld=await loadData('lesson-'+id);el.append(h('div',{class:'card',style:'margin-top:16px'},h('b',{},prime?'نظرة 5 دقايق:':'سؤالك الرئيسي:'),prime?h('ol',{},...Ld.summary.map(x=>h('li',{},...rich(x)))):h('div',{},...rich(Ld.mainQuestion)),h('a',{class:'btn sec sm',href:'#/lesson/'+id,style:'margin-top:8px'},'افتح الدرس في نافذة المذاكرة')));
  function finish(){
    tm.stop();
    const spent=Math.max(1,Math.round((Date.now()-started)/60000));
    el.innerHTML='';
    const box=h('div',{class:'card'});
    const row2=h('div',{class:'row',style:'margin:8px 0'});
    box.append(h('h2',{style:'margin-top:0'},'خلصت الجلسة 👏'),h('div',{},'مدتها '+spent+' دقيقة، وتشتت '+dist.length+' مرة.'),h('b',{},'قيّم الحمل المعرفي: إيه مدى إجهاد دماغك في الجلسة؟ (1 = سهلة جدًا/سلبية … 5 = تفكير مكثف)'),row2);
    [1,2,3,4,5].forEach(n=>{
      const bt=h('button',{class:'btn sec',onclick:()=>{
        Store.d.sessions.push({t:Date.now(),lesson:id,min:spent,load:n,dist:dist.length,prime});
        const p=(Store.d.prog[id]=Store.d.prog[id]||{});p.lastStudied=Date.now();if(prime)p.primedAt=Date.now();Store.save();
        row2.querySelectorAll('button').forEach(x=>x.disabled=true);
        box.append(h('div',{class:n<3?'warnbox':'okbox'},n<3?'الحمل أقل من 3: لو اتكرر في أكتر من جلسة، يبقى المذاكرة سلبية — حاول تحل أسئلة وتشرح بصوتك بدل ما تقرا بس.':'تمام، ده مستوى حمل كويس للتعلم.'));
        if(sessionsLowLoad()>=2)box.append(h('div',{class:'warnbox'},'⚠️ ده حصل في أكتر من جلسة — دراستك سلبية. غيّر الأسلوب.'));
        box.append(h('a',{class:'btn',href:'#/'},'الرجوع للرئيسية'));
      }},String(n));
      row2.append(bt);
    });
    el.append(box);
  }
}

/* ---------- REVIEW ---------- */
async function pReview(id){setTop('home');const el=app();el.innerHTML='';const qs=await lessonQs(id);const p=Store.d.prog[id]||{};const shuf=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
  let sh=shuf(qs.filter(q=>q.kind==='mcq')).slice(0,6);
  if(sh.length<6)sh=sh.concat(shuf(qs.filter(q=>q.kind==='essay')).slice(0,6-sh.length));
  let done=0,sum=0;
  el.append(h('h1',{},'مراجعة '+id+' (رقم '+((p.rev||0)+1)+')'),h('div',{class:'small'},sh.length+' أسئلة — من غير تلميحات.'));const fin=h('div');
  sh.forEach((q,i)=>el.append(renderQuestion(q,{idx:i+1,onDone:r=>{done++;sum+=(r.m?r.s/r.m:(r.s||0));if(done===sh.length){const sc=sum/sh.length;const pp=Store.d.prog[id]=Store.d.prog[id]||{};if(sc>=.6){pp.rev=(pp.rev||0)+1;pp.lastRev=Date.now()}else{pp.highAt=null;pp.rev=0}Store.save();fin.append(h('div',{class:sc>=.6?'okbox':'warnbox'},'نتيجتك '+pct(sc)+(sc>=.6?' — المراجعة الجاية اتجدولت.':' — محتاج ترجع للدرس، والمراجعات اتصفّرت لحد ما ترجع تتقن.'),h('a',{class:'btn',href:'#/'},'الرئيسية')))}}})));el.append(fin)}

/* ---------- ROUTER ---------- */
function parseHash(){const raw=location.hash.slice(1)||'/';const[pathq,q]=raw.split('?');const query={};(q||'').split('&').filter(Boolean).forEach(kv=>{const[a,b]=kv.split('=');query[a]=decodeURIComponent(b||'')});return{parts:pathq.split('/').filter(Boolean),query}}
async function route(){document.body.classList.remove('focus-on');$('#top').style.display='';const{parts,query}=parseHash();const[a,b]=parts;window.scrollTo(0,0);
  try{if(!a)await pHome();else if(a==='chapter')await pChapter(b||'1');else if(a==='lesson')await pLesson(b,query.tab);else if(a==='qs')await pQs(b||'ch1',query);else if(a==='mine')await pMine();else if(a==='mock')await pMock();else if(a==='plan')await pPlan();else if(a==='focus')await pFocus(b,query);else if(a==='review')await pReview(b);else await pHome()}
  catch(e){app().innerHTML='';app().append(h('div',{class:'warnbox'},'حصلت مشكلة: '+e.message),h('a',{href:'#/'},'الرئيسية'));console.error(e)}}
