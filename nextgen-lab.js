/* Python Next Generation: laburi in stil examen (Task 1-10), in romana si engleza, cu un editor asemanator Visual Studio Code. */
(()=>{
const LS='prep-lab-lang',esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lang=()=>{try{return localStorage.getItem(LS)==='en'?'en':'ro';}catch{return 'ro';}};
window.PrepLab={lang:()=>lang()};
const setLang=v=>{try{localStorage.setItem(LS,v);}catch{}};
const T={ro:{instr:'Instrucțiuni',dbg:'Instrucțiuni de depanare',mark:'Marchează ca finalizat',marked:'Finalizat',reset:'Resetează fișierul',nextTask:'Sarcina următoare',done:(n,t)=>`${n} din ${t} marcate ca finalizate`,term:'Terminalul afișează rezultatul după ce apeși Run Python File.',next:'Next',submit:'Trimite laboratorul',check:'Verifică sarcina',explorer:'EXPLORER',problems:'PROBLEMS',output:'OUTPUT',terminal:'TERMINAL',ready:'Python 3 · pregătit',run:'Run Python File',noErr:'Nicio problemă detectată.',running:'Se execută…',checkNote:'Verificarea se face o singură dată, la final.',resetQ:'Revii la codul inițial al acestui fișier?',
 intro:['În acest laborator sunt 10 sarcini. Selectați fiecare sarcină, deschideți fișierul ei din Explorer și scrieți codul cerut.','De regulă, codul se scrie în zona marcată cu „Adăugați codul aici”. Unele sarcini cer modificarea codului dintr-o zonă marcată.','Nu modificați codul marcat cu NU MODIFICAȚI. Verificarea folosește și alte valori decât cele pe care le vedeți.','Verificarea se face o singură dată, la final. Apăsați Next și apoi Trimite laboratorul. După trimitere nu mai puteți schimba răspunsurile.'],
 debug:['Puteți testa codul înainte de a trimite laboratorul: scrieți rezolvarea în locul indicat, adăugați instrucțiuni print() pentru a vedea valorile și apăsați Run Python File (sau tasta F5).','Rezultatul apare în Terminal. Butonul cu coș șterge textul din terminal.','La rulare, item furnizează un set de date de exemplu. La verificarea finală se folosesc și alte seturi de date.']},
en:{instr:'Instructions',dbg:'Debugging instructions',mark:'Mark as complete',marked:'Completed',reset:'Reset file',nextTask:'Next task',done:(n,t)=>`${n} of ${t} marked as complete`,term:'The terminal shows the result after you press Run Python File.',next:'Next',submit:'Submit lab',check:'Check task',explorer:'EXPLORER',problems:'PROBLEMS',output:'OUTPUT',terminal:'TERMINAL',ready:'Python 3 · ready',run:'Run Python File',noErr:'No problems detected.',running:'Running…',checkNote:'Checking happens once, at the end.',resetQ:'Revert this file to its initial code?',
 intro:['This lab has 10 tasks. Select each task, open its file in the Explorer and write the required code.','As a rule, the code goes in the area marked “Add your code here”. Some tasks ask you to modify code inside a marked area.','Do not modify the code marked DO NOT MODIFY. The check also uses other values than the ones you see.','Checking happens once, at the end. Press Next and then Submit lab. After submitting you can no longer change your answers.'],
 debug:['You can test the code before submitting the lab: write your solution in the indicated place, add print() statements to see the values and press Run Python File (or the F5 key).','The result appears in the Terminal. The trash button clears the terminal text.','When you run, item provides a sample data set. The final check also uses other data sets.']}};
const ic={play:'<path d="M7 4.5v15l12-7.5z"/>',trash:'<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',files:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',search:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',branch:'<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 8v8M18 10c0 4-6 3-12 6"/>',ext:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',chev:'<path d="m9 6 6 6-6 6"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',reset:'<path d="M3 11a9 9 0 1 1 2.6 6.4M3 4v7h7"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-9.5v.1"/>'};
const svg=(k,c='')=>`<svg class="vx-i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;

/* ---------- evaluator ---------- */
function callWorker(job,timeout){
 return new Promise((resolve,reject)=>{
  if(location.protocol==='file:'){reject(Error('Python necesită găzduire HTTP(S).'));return;}
  const w=new Worker(new URL('assets/python-nextgen/exam-worker.js?v=1',location.href));let done=false;
  const fin=(e,r)=>{if(done)return;done=true;clearTimeout(t);w.terminate();e?reject(e):resolve(r);};
  const t=setTimeout(()=>fin(Error('Execuția a fost oprită: timp depășit.')),timeout);
  w.onmessage=({data:d})=>{if(d.type==='result')fin(null,d.result);if(d.type==='error')fin(Error(d.error));};
  w.onerror=e=>fin(Error(e.message||'Motorul Python nu poate fi pornit.'));
  w.postMessage({job});
 });
}
const codesOf=(q,src)=>{try{return JSON.parse(src||q.starter);}catch{return JSON.parse(q.starter);}};
const baseRun=window.runPythonLab;
window.runPythonLab=async function(q,source,action='check'){
 if(!q.tasks)return baseRun(q,source,action);
 const codes=codesOf(q,source),jobs=[],cases=[];let ratio=0,full=0;
 const tasks=q.tasks.map(t=>({id:String(t.n),src:codes[t.n]||'',spec:t.spec,starter:t.starter}));
 const todo=tasks.filter(t=>t.src.trim()!==q.tasks[+t.id-1].starter.trim());
 const res=todo.length?await callWorker({mode:'check',tasks:todo},90000):{};
 q.tasks.forEach(t=>{const r=res[String(t.n)];const rr=r?r.ratio:0;ratio+=rr;if(rr===1)full++;cases.push({name:`Task ${t.n} · ${t.title}`,passed:rr===1,detail:Math.round(rr*100)+'%',sub:r?r.cases:[]});});
 return {ratio:ratio/q.tasks.length,passed:full,total:q.tasks.length,cases,stdout:'',source};
};

/* ---------- setup: limba + filtrare ---------- */
const baseEligible=window.nextGenEligible;
window.nextGenEligible=function(){return baseEligible().filter(q=>!q.labSet||q.lang===lang());};

/* ---------- editorul ---------- */
const baseLab=window.renderPythonLab;
window.renderPythonLab=function(q0){
 const isOld=!q0.tasks,q=isOld?{...q0,lang:lang(),tasks:[{n:1,title:q0.title,ins:[q0.question],starter:q0.starter,spec:{}}]}:q0;
 const L=T[q.lang||lang()],card=document.getElementById('quiz-card');
 state.labCode||={};state.labResults||={};state.labDone||={};
 const codes=isOld?{1:state.labCode[q.id]??q.tasks[0].starter}:codesOf(q,state.labCode[q.id]);let cur=Math.min(Math.max(state.labTask?.[q.id]||1,1),q.tasks.length);state.labTask||={};
 const done=state.labDone[q.id]||={};const labs=state.quizQuestions.filter(x=>x.type==='lab');
 const nm=document.querySelector('#welcome-title,.user-name')?.textContent||'';
 const vars=t=>{const s=new Set();(t.starter.match(/^\s*(\w+)\s*=/gm)||[]).forEach(m=>s.add(m.replace(/[\s=]/g,'')));(t.starter.match(/def (\w+)/g)||[]).forEach(m=>s.add(m.slice(4)));return [...s].filter(v=>v.length>2&&!/^(item|task)$/.test(v));};
 const fmt=(t,line)=>{let h=esc(line);vars(t).sort((a,b)=>b.length-a.length).forEach(v=>{h=h.replace(new RegExp('(^|[^\\w>])('+v+'(?:\\(\\))?)(?=[^\\w<]|$)','g'),'$1<code>$2</code>');});return h.replace(/(task\d+\.py)/g,'<code>$1</code>');};
 const qs=document.getElementById('screen-quiz');qs?.classList.add('vx-wide');const hd=qs?.querySelector('.quiz-header');card.parentElement.style.setProperty('--qh',(hd?hd.offsetHeight:90)+'px');card.style.setProperty('--qh',(hd?hd.offsetHeight:90)+'px');card.classList.add('vx-card');card.innerHTML=`<div class="vx-lab" data-lang="${q.lang||lang()}">
 <header class="vx-top"><span class="vx-brand"><img src="assets/logo.png" alt="Prep."></span><strong class="vx-title">${esc(q.title.replace('Python Lab · ',''))}</strong><span class="vx-top-r"><span class="vx-user">${esc(nm)}</span><span class="vx-chip">${(q.lang||lang()).toUpperCase()}</span></span></header>
 <div class="vx-body"><nav class="vx-act" aria-hidden="true">${['files','search','branch','ext'].map((k,i)=>`<span class="${i?'':'on'}">${svg(k)}</span>`).join('')}</nav>
 <aside class="vx-exp"><div class="vx-cap">${L.explorer}</div><div class="vx-tree"><div class="vx-root">${svg('chev','dn')}<b>EXAM</b></div><div class="vx-dir mute">${svg('chev')}.vscode</div><div id="vx-tasks"></div></div></aside>
 <section class="vx-ed"><div class="vx-tabs"><span class="vx-tab" id="vx-tab"></span><span class="vx-tabs-r"><button class="vx-ib" id="vx-run" title="${L.run} (F5)" aria-label="${L.run}">${svg('play')}</button></span></div>
 <div class="vx-crumb" id="vx-crumb"></div><div class="vx-code"><textarea id="vx-ta" spellcheck="false"></textarea></div>
 <div class="vx-panel"><div class="vx-ptabs"><button data-p="problems">${L.problems}<em id="vx-pn" hidden></em></button><button data-p="output">${L.output}</button><button data-p="terminal" class="on">${L.terminal}</button><button class="vx-ib vx-kill" id="vx-clear" title="Kill Terminal" aria-label="Kill Terminal">${svg('trash')}</button></div><pre class="vx-out" id="vx-out">${esc(L.term)}</pre></div></section>
 <aside class="vx-side"><div class="vx-acc"><details class="vx-ad"><summary>${svg('info')}<span>${L.instr}</span>${svg('chev','cv')}</summary><div class="vx-ab">${L.intro.map(p=>`<p>${esc(p)}</p>`).join('')}</div></details><details class="vx-ad"><summary>${svg('info')}<span>${L.dbg}</span>${svg('chev','cv')}</summary><div class="vx-ab">${L.debug.map(p=>`<p>${esc(p)}</p>`).join('')}</div></details><div id="vx-cards"></div></div>
 <footer class="vx-foot"><span id="vx-count"></span><button class="vx-next" id="vx-next">${L.next}${svg('arrow')}</button></footer></aside></div></div>`;
 const $=id=>document.getElementById(id);let cm=null;const ta=$('vx-ta');
 const persist=()=>{state.labCode[q.id]=isOld?codes[1]:JSON.stringify(codes);delete state.labResults[q.id];state.labTask[q.id]=cur;window.saveSession?.();};
 const tasks=$('vx-tasks'),cards=$('vx-cards');
 const drawTree=()=>{tasks.innerHTML=q.tasks.map(t=>`<div class="vx-node${t.n===cur?' open':''}"><button class="vx-dir${t.n===cur?' sel':''}" data-n="${t.n}">${svg('chev',t.n===cur?'dn':'')}Task ${t.n}${done[t.n]?'<em class="vx-tick"></em>':''}</button>${t.n===cur?`<button class="vx-file on" data-n="${t.n}"><span class="vx-py">{}</span>task${t.n}.py</button>`:''}</div>`).join('');};
 const drawCards=()=>{cards.innerHTML=q.tasks.map(t=>{const open=t.n===cur;return `<section class="vx-card-t${open?' open':''}" data-n="${t.n}"><button class="vx-th" data-n="${t.n}"><span class="vx-ring${done[t.n]?' ok':''}">${done[t.n]?svg('check'):''}</span><b>Task ${t.n}</b>${svg('chev','cv')}</button>${open?`<div class="vx-tb"><h3>${esc(t.title)}</h3>${t.ins.map((l,i)=>`<p class="${i&&t.ins.length>2?'li':''}">${fmt(t,l)}</p>`).join('')}<div class="vx-btns"><button class="vx-btn" id="vx-mark">${svg('check')}${done[t.n]?L.marked:L.mark}</button><button class="vx-btn" id="vx-reset">${svg('reset')}${L.reset}</button>${state.quizMode==='practice'?`<button class="vx-btn" id="vx-check">${svg('play')}${L.check}</button>`:''}${t.n<q.tasks.length?`<button class="vx-btn" id="vx-nt">${L.nextTask}${svg('arrow')}</button>`:''}</div></div>`:''}</section>`;}).join('');
  const n=Object.values(done).filter(Boolean).length;$('vx-count').textContent=L.done(n,q.tasks.length);};
 const isLastQ=state.currentIndex===state.quizQuestions.length-1;$('vx-next').firstChild.textContent=isLastQ?L.submit:L.next;
 const show=(txt,err)=>{const o=$('vx-out');o.textContent=txt;o.classList.toggle('err',!!err);const pn=$('vx-pn');pn.hidden=!err;pn.textContent=err?'1':'';};
 const cmH=`vx-ed`;
 let first=true;const select=n=>{if(cm)cm.save();cur=n;persist();drawTree();drawCards();const t=q.tasks[n-1];$('vx-tab').innerHTML=`<span class="vx-py">{}</span>task${n}.py`;$('vx-crumb').innerHTML=`Task ${n}<span>${svg('chev')}</span>task${n}.py`;if(cm){cm.setValue(codes[n]??t.starter);cm.clearHistory();cm.refresh();}else ta.value=codes[n]??t.starter;show(L.term,false);if(first)first=false;else cards.querySelector('.vx-card-t.open')?.scrollIntoView({block:'nearest'});};
 if(window.CodeMirror){cm=CodeMirror.fromTextArea(ta,{mode:{name:'python',version:3},theme:'vx',lineNumbers:true,indentUnit:4,tabSize:4,indentWithTabs:false,smartIndent:true,matchBrackets:true,autoCloseBrackets:true,styleActiveLine:false,readOnly:!!state.finishing,extraKeys:{'Tab':c=>c.somethingSelected()?c.indentSelection('add'):c.replaceSelection('    ','end','+input'),'Shift-Tab':c=>c.indentSelection('subtract'),'F5':()=>$('vx-run').click(),'Ctrl-Enter':()=>$('vx-run').click(),'Ctrl-/':'toggleComment'}});cm.on('change',()=>{codes[cur]=cm.getValue();persist();});}
 else{ta.oninput=()=>{codes[cur]=ta.value;persist();};ta.readOnly=!!state.finishing;}
 const exec=async(mode)=>{if(state.labBusy||state.finishing)return;state.labBusy=true;if(cm)cm.save();const t=q.tasks[cur-1],src=cm?cm.getValue():ta.value;show(L.running,false);$('vx-run').disabled=true;
  try{let r;if(isOld){const o=await baseRun(q0,src,mode==='run'?'run':'check');r=mode==='run'?{stdout:o.stdout,error:o.error}:{ratio:o.ratio||0,cases:o.cases||[]};if(mode==='check'){state.labResults[q.id]=o;}}else r=(await callWorker({mode,tasks:[{id:'x',src,spec:t.spec,starter:t.starter}]},mode==='run'?30000:60000)).x;
   if(mode==='run')show((r.stdout||'')+(r.error?(r.stdout?'\n':'')+r.error:'')||'',!!r.error);
   else{if(!isOld)state.labResults[q.id+':'+cur]=r;show(`${r.cases.map(c=>(c.passed?'PASS  ':'FAIL  ')+c.name+(c.detail?'  -  '+c.detail:'')).join('\n')}\n\n${Math.round(r.ratio*100)}%`,r.ratio<1);}
  }catch(e){show(e.message,true);}finally{state.labBusy=false;$('vx-run').disabled=false;}};
 $('vx-run').onclick=()=>exec('run');$('vx-clear').onclick=()=>show('',false);
 card.querySelectorAll('.vx-ptabs [data-p]').forEach(b=>b.onclick=()=>{card.querySelectorAll('.vx-ptabs [data-p]').forEach(x=>x.classList.toggle('on',x===b));});
 tasks.onclick=e=>{const b=e.target.closest('[data-n]');if(b)select(+b.dataset.n);};
 cards.onclick=async e=>{const th=e.target.closest('.vx-th');if(th){select(+th.dataset.n);return;}
  if(e.target.closest('#vx-mark')){done[cur]=!done[cur];persist();drawTree();drawCards();}
  else if(e.target.closest('#vx-nt'))select(cur+1);
  else if(e.target.closest('#vx-check'))exec('check');
  else if(e.target.closest('#vx-reset')){if(await askConfirm({title:L.reset,text:L.resetQ,ok:L.reset})){const s=q.tasks[cur-1].starter;codes[cur]=s;if(cm)cm.setValue(s);else ta.value=s;persist();}}};
 $('vx-next').onclick=()=>{const b=isLastQ?document.getElementById('quiz-finish-btn'):document.getElementById('quiz-next-btn');b?.click();};
 card.querySelector('.vx-card-t');select(cur);
};
const baseQ=window.renderQuizQuestion;
window.renderQuizQuestion=function(){document.getElementById('quiz-card')?.classList.remove('vx-card');document.getElementById('screen-quiz')?.classList.remove('vx-wide');return baseQ.apply(this,arguments);};
})();
