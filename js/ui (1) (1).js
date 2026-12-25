/* ui components: question cards, exam questions, timers */
const ABC='أبجدهوزحطي';const optLetter=i=>ABC[i]||String(i+1);
const pgChip=p=>p?h('span',{class:'chip pg'},'ص'+p):null;

function renderQuestion(q,{exam=false,onDone=null,idx=null}={}){
  const box=h('div',{class:'card q '+(q.src==='drill'?'drill':'min')});
  const head=h('div',{class:'row small'},h('span',{class:'chip '+(q.src==='drill'?'drill':'min')},q.src==='drill'?'تدريب':'من التقييمات'),h('span',{class:'chip'},q.label.replace('تدريب (من تأليفنا — مش من أسئلة الوزارة)','مش من أسئلة الوزارة')),q.pattern&&h('span',{class:'chip'},q.pattern),q.diff&&h('span',{class:'chip'},'صعوبة '+['','سهل','متوسط','صعب'][q.diff]),q.kind==='essay'&&h('span',{class:'chip'},marksLabel(q)));
  box.append(head,h('div',{class:'stem'},(idx!=null?idx+'. ':'')+q.stem));
  const out=h('div');const tools=h('div',{class:'row',style:'margin-top:8px'});
  const confBtn=h('button',{class:'btn sec sm',onclick:()=>{const c=Store.d.confused;if(c[q.id])delete c[q.id];else c[q.id]=1;Store.save();upd()}});
  const upd=()=>{confBtn.textContent=Store.d.confused[q.id]?'✓ محفوظ في «أسئلتي» (اضغط للإلغاء)':'😵 اتلخبطت — احفظها في «أسئلتي»'};upd();
  let result=null;
  if(q.kind==='mcq'){
    let sel=null;const opts=q.options.map((o,i)=>{const lab=h('label',{class:'opt'},h('input',{type:'radio',name:'o'+q.id+(exam?'x':''),value:i,onchange:()=>{sel=i;opts.forEach((l,j)=>l.classList.toggle('sel',j===i));btn.disabled=false;if(exam)onDone&&onDone({sel:i,s:i===q.correct?1:0,m:1})}}),h('span',{},h('b',{},optLetter(i)+') '),o));return lab});
    const btn=h('button',{class:'btn',disabled:true,onclick:()=>{
      if(exam){result={sel,s:sel===q.correct?1:0,m:1};opts.forEach(l=>l.style.pointerEvents='none');btn.disabled=true;btn.textContent='تم الحفظ';onDone&&onDone(result);return}
      opts.forEach((l,j)=>{l.style.pointerEvents='none';l.classList.remove('sel');const right=j===q.correct;if(right)l.classList.add('right');else if(j===sel)l.classList.add('wrong');const why=right?q.why:(q.wrong||{})[String(j)];if(why)l.querySelector('span').append(h('span',{class:'why'},(right?'✔ لماذا صحيحة؟ ':'✘ لماذا خاطئة؟ ')+why))});
      btn.disabled=true;const ok=sel===q.correct;logAttempt(q,ok?1:0,1);
      out.append(h('div',{class:ok?'okbox':'warnbox'},ok?'إجابة صحيحة 👏':'مش دي — راجع شرح كل اختيار فوق، وإنت لسه تقدر تضغط «اتلخبطت».'),q.page&&h('div',{class:'small'},'المرجع: ',pgChip(q.page)),q.note&&h('div',{class:'note'},q.note));
      onDone&&onDone({sel,s:ok?1:0,m:1})}},'تأكيد الاختيار');
    box.append(...opts,h('div',{class:'row'},btn,confBtn));box.append(out);
    if(exam)btn.style.display='none';
    if(exam)confBtn.style.display='none';
  }else{
    const ta=h('textarea',{placeholder:exam?'اكتب إجابتك…':'اكتب إجابتك بأسلوبك الأول (الزر تحت هيفتح بعد ما تكتب)…',oninput:()=>{show.disabled=ta.value.trim().length<15;if(exam)onDone&&onDone({text:ta.value,s:null,m:q.points.length});}});
    const show=h('button',{class:'btn',disabled:true,onclick:()=>{
      show.disabled=true;ta.readOnly=true;
      if(exam){result={text:ta.value,s:null,m:q.points.length};onDone&&onDone(result);show.textContent='تم الحفظ';return}
      const pts=q.points.map((p,i)=>h('label',{},h('input',{type:'checkbox'}),h('span',{},p.t+' ',pgChip(p.pg),p.inf&&h('span',{class:'inf'},' ⚠️ مستنتج'))));
      const res=h('div',{class:'small'},'علّم على النقاط اللي جابتها إجابتك بصراحة، وبعدين احفظ درجتك.');
      const save=h('button',{class:'btn warn',onclick:()=>{const n=pts.filter(l=>l.querySelector('input').checked).length;logAttempt(q,n,q.points.length);save.disabled=true;res.innerHTML='درجتك: <b>'+n+' / '+q.points.length+'</b> ('+pct(n/q.points.length)+') — اتسجلت.';onDone&&onDone({s:n,m:q.points.length})}},'احفظ درجتي');
      out.append(h('div',{class:'model'},h('b',{},'الإجابة النموذجية: '),q.model),h('div',{class:'pts'},h('b',{},'نقاط التصحيح (المصحّح بيدوّر عليها):'),...pts),res,save,q.note&&h('div',{class:'note'},q.note))}},'اعرض الإجابة النموذجية');
    box.append(ta,h('div',{class:'row',style:'margin-top:8px'},show,confBtn),out);
    box._ta=ta;if(exam){confBtn.style.display='none';show.style.display='none';}
  }
  box._q=q;return box}

/* سؤال على نمط الامتحان: الإجابة جوه details مقفولة، والدرجة بتتسجل على المحرك */
function renderExamQuestion(q,idx){
  const box=h('div',{class:'card q '+(q.src==='drill'?'drill':'min')});
  box.append(h('div',{class:'row small'},h('span',{class:'chip'},'سؤال '+idx),q.pattern&&h('span',{class:'chip'},q.pattern),pgChip(q.page),h('span',{class:'chip'},marksLabel(q))));
  box.append(h('div',{class:'stem'},...rich(q.stem)));
  const det=h('details',{class:'ansdet'});
  if(q.kind==='mcq'){
    let sel=null;const out=h('div');
    const btn=h('button',{class:'btn',disabled:true},'تأكيد الاختيار');
    const opts=q.options.map((o,i)=>h('label',{class:'opt'},h('input',{type:'radio',name:'x'+q.id,onchange:()=>{sel=i;opts.forEach((l,j)=>l.classList.toggle('sel',j===i));btn.disabled=false}}),h('span',{},h('b',{},optLetter(i)+') '),o)));
    btn.addEventListener('click',()=>{
      opts.forEach((l,j)=>{l.style.pointerEvents='none';l.classList.remove('sel');if(j===q.correct)l.classList.add('right');else if(j===sel)l.classList.add('wrong')});
      btn.disabled=true;const ok=sel===q.correct;logAttempt(q,ok?1:0,1);
      out.append(h('div',{class:ok?'okbox':'warnbox'},ok?'إجابة صحيحة 👏':'مش دي — افتح «الإجابة» تحت وشوف ليه.'));
    });
    box.append(...opts,h('div',{class:'row'},btn),out);
    det.append(h('summary',{},'الإجابة ونقاط التصحيح'),h('div',{class:'model'},h('b',{},'الصح: '),optLetter(q.correct)+') '+q.options[q.correct]),q.why?h('div',{},...rich(q.why)):null,pgChip(q.page));
  }else{
    const ta=h('textarea',{placeholder:'اكتب إجابتك بأسلوبك الأول…'});
    const pts=q.points.map(p=>h('label',{},h('input',{type:'checkbox'}),h('span',{},...rich(p.t),' ',pgChip(p.pg))));
    const res=h('div',{class:'small'},'علّم على النقاط اللي جابتها إجابتك بصراحة، وبعدين احفظ درجتك.');
    const save=h('button',{class:'btn warn',onclick:()=>{const n=pts.filter(l=>l.querySelector('input').checked).length;logAttempt(q,n,q.points.length);save.disabled=true;res.innerHTML='درجتك: <b>'+n+' / '+q.points.length+'</b> ('+pct(n/q.points.length)+') — اتسجلت.'}},'احفظ درجتي');
    box.append(ta,h('div',{class:'small mut',style:'margin-top:4px'},'اكتب الأول، وبعدين افتح الإجابة النموذجية وصحّح نفسك.'));
    det.append(h('summary',{},'الإجابة النموذجية ونقاط التصحيح'),h('div',{class:'model'},h('b',{},'الإجابة النموذجية: '),...rich(q.model)),h('div',{class:'pts'},h('b',{},'نقاط التصحيح:'),...pts),res,save);
  }
  box.append(det);
  return box;
}

/* countdown timer */
const TIMERS=new Set();
function stopAllTimers(){[...TIMERS].forEach(t=>t.stop())}
addEventListener('hashchange',stopAllTimers);
function timer(sec,{onTick,onEnd}={}){let left=sec,iv=null;const disp=h('div',{class:'timer'});
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');disp.textContent=fmt(left);
  const api={el:disp,start(){if(iv)return;TIMERS.add(api);iv=setInterval(()=>{left--;disp.textContent=fmt(Math.max(0,left));onTick&&onTick(left);if(left<=0){api.stop();onEnd&&onEnd()}},1000)},stop(){clearInterval(iv);iv=null;TIMERS.delete(api)},get left(){return left},get running(){return !!iv}};return api}
