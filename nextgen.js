/* Prep training scores are linear practice scores, not official scaled exam results. */
EXAM_ICONS.pythonNextGen = EXAM_ICONS.python;
function labRatio(q) {
 const r=state.labResults?.[q.id];
 return r && r.source === (state.labCode?.[q.id] ?? q.starter) ? Math.max(0,Math.min(1,Number(r.ratio)||0)) : 0;
}
function calculateAttemptScore(qs) {
 const questions=qs.filter(q=>q.type!=='lab'),labs=qs.filter(q=>q.type==='lab');
 const correct=questions.filter(isAnswerCorrect).length;
 const kind=questions.length&&labs.length?'combined':labs.length?'labs':'questions';
 const qMax=questions.length?(labs.length?700:1000):0, lMax=labs.length?(questions.length?300:1000):0;
 const qPoints=questions.length?Math.round(correct/questions.length*qMax):0;
 const lPoints=labs.length?Math.round(labs.reduce((n,q)=>n+labRatio(q),0)/labs.length*lMax):0;
 return {points:qPoints+lPoints,qPoints,lPoints,qMax,lMax,components:{kind,questions:{total:questions.length,correct},labs:labs.map(q=>({id:q.id,ratio:labRatio(q)}))}};
}
function ngLang(){try{return localStorage.getItem('prep-lab-lang')==='en'?'en':'ro';}catch{return 'ro';}}
/* Next Generation foloseste acelasi setup ca celelalte examene: capitole, apoi cate intrebari si cate laburi, apoi modul. */
function nextGenPool(){
 const exam=getExam('pythonNextGen'),lg=ngLang();
 return exam.QUESTIONS.filter(q=>!q.labSet||q.lang===lg);
}
function configureNextGenSetup(){
 const isNG=state.currentExamKey==='pythonNextGen',screen=document.getElementById('screen-setup');
 screen.classList.remove('ng-setup');
 document.getElementById('ng-kind')?.remove();document.getElementById('ng-selection')?.remove();
 document.getElementById('chapter-list').closest('.setup-panel').hidden=false;
 let box=document.getElementById('ng-lab-block');
 const qHead=document.querySelector('#screen-setup .setup-panel-side > h2');
 if(!isNG){box?.remove();if(qHead)qHead.textContent='2. Câte întrebări?';return;}
 state.nextGenKind='combined';state.nextGenSelection=new Set();state.ngCountDirty=false;
 if(qHead)qHead.textContent='2. Câte întrebări?';
 document.getElementById('setup-exam-desc').textContent='Python cu întrebări și laburi interactive. Alege capitolele, câte întrebări și câte laburi vrei.';
 if(!box){
  box=document.createElement('div');box.id='ng-lab-block';
  document.getElementById('count-hint').after(box);
 }
 box.innerHTML=`<h2 class="mt">3. Câte laburi?</h2>
 <div class="ng-lang" role="radiogroup" aria-label="Limba laburilor"><span>Limba laburilor</span><div class="sp-segs">${['ro','en'].map(l=>`<button type="button" role="radio" class="sp-seg${ngLang()===l?' is-on':''}" aria-checked="${ngLang()===l}" data-ng-lang="${l}">${l==='ro'?'Română':'English'}</button>`).join('')}</div></div>
 <div class="count-control"><input type="range" id="ng-lab-range" min="0" max="1" step="1" value="3"><div class="count-readout"><span id="ng-lab-value">3</span> laburi</div></div>
 <p class="muted small" id="ng-lab-hint"></p>`;
 const lab=box.querySelector('#ng-lab-range');
 lab.oninput=()=>{document.getElementById('ng-lab-value').textContent=lab.value;updateCountRangeBounds();};
 const q=document.getElementById('question-count-range'),pool0=questionsForChapters(getExam('pythonNextGen'),state.selectedChapters),nq0=pool0.filter(x=>x.type!=='lab').length,nl0=pool0.length-nq0;
 q.max=Math.max(nq0,1);q.value=Math.min(20,nq0);lab.max=Math.max(nl0,1);lab.value=Math.min(3,nl0);
 box.onclick=e=>{
  const b=e.target.closest('[data-ng-lang]');if(!b)return;
  try{localStorage.setItem('prep-lab-lang',b.dataset.ngLang);}catch{}
  window.PrepLabI18n?.apply();
  box.querySelectorAll('[data-ng-lang]').forEach(x=>{const on=x.dataset.ngLang===b.dataset.ngLang;x.classList.toggle('is-on',on);x.setAttribute('aria-checked',String(on));});
  renderChapterList();updateCountRangeBounds();window.PrepPool?.refresh?.();
 };
 const exam=getExam('pythonNextGen');
 document.getElementById('setup-question-total').textContent=`${exam.QUESTIONS.filter(q=>q.type!=='lab').length} întrebări · ${nextGenPool().filter(q=>q.type==='lab').length} laburi`;
 updateCountRangeBounds();
}
/* Compatibilitate: selectia veche pe exercitii nu mai exista; startQuiz o cere doar ca sa afle ce a fost ales. */
function updateNextGenSelection(){}
function renderNextGenSelection(){}
/* Alege exercitiile pentru sesiune din capitolele, filtrul si limba selectate, dupa cele doua slidere. */
function prepareNextGenSession(){
 const pool=questionsForChapters(getExam('pythonNextGen'),state.selectedChapters).filter(q=>!q.labSet||q.lang===ngLang());
 const qs=pool.filter(q=>q.type!=='lab'),ls=pool.filter(q=>q.type==='lab');
 const nq=Math.min(qs.length,Number(document.getElementById('question-count-range').value)||0),nl=Math.min(ls.length,Number(document.getElementById('ng-lab-range')?.value)||0);
 if(nq+nl===0)return false;
 state.nextGenKind=nq&&nl?'combined':nl?'labs':'questions';
 state.nextGenSelection=new Set([...sample(qs,nq),...sample(ls,nl)].map(q=>q.id));
 return true;
}
function nextGenEligible(){return getExam('pythonNextGen').QUESTIONS.filter(q=>state.nextGenKind==='labs'?q.type==='lab':state.nextGenKind==='questions'?q.type!=='lab':true);}
function nextGenChosen(){return nextGenEligible().filter(q=>state.nextGenSelection?.has(q.id));}
const __startQuizBase=startQuiz;
startQuiz=function(){
 if(state.currentExamKey==='pythonNextGen'&&!prepareNextGenSession())return;
 return __startQuizBase.apply(this,arguments);
};

function runPythonLab(q,source,action='check') {
 return new Promise((resolve,reject)=>{
  if(location.protocol==='file:'){reject(Error('Python necesită găzduire HTTP(S). Deschide site-ul publicat, nu fișierul local.'));return;}
  const worker=new Worker(new URL('assets/python-nextgen/worker.js?v=prep-nextgen-v5',location.href));
  let ready=false,done=false;
  const finish=(error,result)=>{if(done)return;done=true;clearTimeout(timer);worker.terminate();if(error)reject(error);else resolve({...result,source});};
  let timer=setTimeout(()=>finish(Error('Motorul Python nu s-a încărcat. Verifică fișierele assets/vendor/pyodide și conexiunea.')),90000);
  worker.onmessage=({data:d})=>{
   if(d.type==='ready'){ready=true;clearTimeout(timer);timer=setTimeout(()=>finish(null,{ratio:0,passed:0,total:1,cases:[{name:'Limită de timp',passed:false,detail:'Codul nu s-a oprit în 4 secunde.'}],stdout:'Execuția a fost oprită.'}),4000);}
   if(d.type==='result')finish(null,d.result);
   if(d.type==='error'){if(d.infrastructure||!ready)finish(Error(d.error));else finish(null,{ratio:0,cases:[{name:'Execuție Python',passed:false,detail:d.error}],stdout:d.error});}
  };
  worker.onerror=e=>finish(Error(e.message||'Motorul Python nu poate fi pornit.'));
  worker.postMessage({code:source,labId:q.id,action});
 });
}
function renderPythonLab(q){
 state.labCode ||= {};state.labResults ||= {};
 const source=state.labCode[q.id]??q.starter,card=document.getElementById('quiz-card');
 const labs=state.quizQuestions.filter(x=>x.type==='lab'),number=labs.findIndex(x=>x.id===q.id)+1;
 const ico={play:'<path d="m9 5 11 7-11 7Z"/>',code:'<path d="m8 5-6 7 6 7m8-14 6 7-6 7M14 3l-4 18"/>',reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',check:'<path d="m4 12 5 5L20 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 8a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1-1.5 3m0 3v.1"/>'};
 const icon=k=>`<svg viewBox="0 0 24 24" class="ng-svg" aria-hidden="true">${ico[k]}</svg>`;
 card.innerHTML=`<div class="ng-lab-top"><div class="ng-lab-heading"><span class="ng-lab-emblem">${icon('code')}</span><div><span class="ng-eyebrow">PYTHON WORKSPACE · ${number} / ${labs.length}</span><h2>${escapeHtml(q.title)}</h2></div></div><span class="ng-save-state" id="ng-save-status">Modificările se păstrează în sesiune</span></div>
 <div class="ng-workspace"><aside class="ng-task"><div class="ng-task-heading"><span class="ng-task-dot"></span><h3>Ce ai de făcut</h3></div><p class="ng-task-description">${escapeHtml(q.question)}</p><div class="ng-task-tip"><strong>Un pas pe rând</strong><span>Citește cerința, scrie soluția, apoi testeaz-o. Poți modifica și rula codul de câte ori ai nevoie.</span></div><details id="ng-help"><summary>${icon('help')} Cum lucrezi în editor</summary><p>Păstrează numele funcției sau variabilele cerute în enunț. Tab indentează cu 4 spații; Shift + Tab retrage indentarea. Enter continuă indentarea. Ctrl + Z anulează o modificare. Ctrl + Space deschide completările; Ctrl + F caută în cod.</p><p>Folosește print() și «Rulează codul» pentru depanare. Dacă doar definești o funcție, adaugă și un apel de probă, de exemplu print(filter_even([1, 2, 3, 4])). În modul examen verificările de punctaj apar la final. Fișierele temp.txt și list.txt, precum și directorul Sample Files, sunt virtuale și disponibile numai în labul corespunzător. La fiecare rulare se pornește un spațiu curat.</p></details><details open><summary>Laburile din sesiune <span>${labs.length}</span></summary><div id="ng-task-list"></div></details><p class="ng-lab-disclaimer">Spațiu de practică Prep. · Nu este un examen oficial.</p></aside>
 <div class="ng-editor-pane"><div class="ng-editor-tabbar"><span>${icon('code')} ${escapeHtml(q.id)}.py</span><span>Python 3</span></div><div class="ng-editor-bar"><div class="ng-editor-tools"><button class="ng-tool" id="ng-reset" title="Revino la codul inițial" aria-label="Resetează codul">${icon('reset')}</button><button class="ng-tool" id="ng-expand" title="Mărește editorul" aria-label="Mărește editorul">${icon('expand')}</button><button class="ng-tool" id="ng-help-btn" title="Ajutor pentru editor" aria-label="Ajutor pentru editor">${icon('help')}</button><select id="ng-font" aria-label="Mărimea textului din editor"><option value="13">13 px</option><option value="15" selected>15 px</option><option value="17">17 px</option><option value="19">19 px</option></select></div><button class="btn btn-primary" id="ng-run">${icon('play')} Rulează codul</button></div>
 <label class="sr-only" for="ng-code">Cod Python</label><div class="ng-code-wrap"><pre id="ng-line-numbers" aria-hidden="true"></pre><textarea maxlength="30000" id="ng-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Cod Python"></textarea></div><div class="ng-editor-statusbar"><span id="ng-cursor">Ln 1, Col 1</span><span>Spaces: 4 · UTF-8 · Python</span></div><div class="ng-console-head"><div><span class="ng-eyebrow">REZULTATUL EXECUȚIEI</span><strong>Terminal & verificări</strong></div>${state.quizMode==='practice'?`<button class="btn btn-secondary" id="ng-check">${icon('check')} Verifică soluția</button>`:'<span class="ng-exam-note">Punctajul se calculează la final</span>'}</div><pre id="ng-output" role="status">Pregătit pentru ideile tale. Scrie codul, apoi apasă «Rulează codul».</pre><div class="ng-editor-footnote">Ctrl + Enter pentru rulare · Motorul Python pornește la prima execuție.</div></div></div>`;
 const editor=document.getElementById('ng-code');editor.value=source;editor.disabled=!!state.finishing;
 const lines=document.getElementById('ng-line-numbers');let cm=null;
 const saved=()=>{state.labCode[q.id]=editor.value;delete state.labResults[q.id];document.getElementById('ng-save-status').textContent=window.prepGuideActive?'Demonstrație · progresul real nu se modifică':'Păstrat în sesiune';window.saveSession?.();};
 const syncLines=()=>{lines.textContent=Array.from({length:editor.value.split('\n').length},(_,i)=>i+1).join('\n');lines.scrollTop=editor.scrollTop;};syncLines();editor.addEventListener('scroll',syncLines);editor.oninput=()=>{syncLines();saved();};
 const expand=()=>{card.querySelector('.ng-editor-pane').classList.toggle('ng-expanded');document.getElementById('ng-expand').setAttribute('aria-pressed',String(card.querySelector('.ng-editor-pane').classList.contains('ng-expanded')));cm?.refresh();};
 if(window.CodeMirror){
  const hints=['def','return','if','elif','else','for','while','in','not','and','or','True','False','None','print','range','len','enumerate','sum','int','float','str','list','dict','try','except','finally','import','from','break','continue','pass','with','open','unittest','random'];
  cm=CodeMirror.fromTextArea(editor,{mode:{name:'python',version:3},lineNumbers:true,indentUnit:4,tabSize:4,indentWithTabs:false,smartIndent:true,matchBrackets:true,autoCloseBrackets:true,readOnly:!!state.finishing,extraKeys:{'Tab':c=>c.somethingSelected()?c.indentSelection('add'):c.replaceSelection('    ','end','+input'),'Shift-Tab':c=>c.indentSelection('subtract'),'Ctrl-Enter':()=>document.getElementById('ng-run').click(),'Cmd-Enter':()=>document.getElementById('ng-run').click(),'Ctrl-/':'toggleComment','Cmd-/':'toggleComment','Ctrl-F':'findPersistent','Cmd-F':'findPersistent','F11':expand,'Esc':()=>{if(card.querySelector('.ng-expanded'))expand();},'Ctrl-Space':c=>c.showHint({hint:c=>{const cur=c.getCursor(),token=c.getTokenAt(cur),start=/^\w+$/.test(token.string)?token.start:cur.ch,prefix=c.getRange({line:cur.line,ch:start},cur);return{list:hints.filter(x=>x.startsWith(prefix)),from:CodeMirror.Pos(cur.line,start),to:cur};},completeSingle:false})}});
  editor.parentElement.classList.add('ng-has-codemirror');cm.getWrapperElement().setAttribute('aria-label','Editor de cod Python');cm.getInputField().setAttribute('aria-label','Scrie cod Python');
  cm.on('change',()=>{cm.save();saved();});cm.on('cursorActivity',()=>{const c=cm.getCursor();document.getElementById('ng-cursor').textContent=`Ln ${c.line+1}, Col ${c.ch+1}`;});requestAnimationFrame(()=>cm.refresh());
 }else{editor.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');editor.dispatchEvent(new Event('input'));}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();document.getElementById('ng-run').click();}};}
 const setCode=value=>{if(cm)cm.setValue(value);else{editor.value=value;editor.dispatchEvent(new Event('input'));}};
 document.getElementById('ng-reset').onclick=async()=>{if(card.querySelector('.ng-expanded'))expand();if(await askConfirm({title:'Revii la codul inițial?',text:'Modificările tale pentru acest lab vor fi înlocuite. Celelalte laburi nu se schimbă.',ok:'Resetează codul'}))setCode(q.starter);};
 document.getElementById('ng-expand').onclick=expand;document.getElementById('ng-help-btn').onclick=()=>{const d=document.getElementById('ng-help');d.open=!d.open;if(d.open)d.scrollIntoView({block:'center',behavior:'smooth'});};
 document.getElementById('ng-font').onchange=e=>{const size=e.target.value+'px';if(cm){cm.getWrapperElement().style.fontSize=size;cm.refresh();}else editor.style.fontSize=size;};
 const taskList=document.getElementById('ng-task-list');labs.forEach((x,i)=>{const b=document.createElement('button');b.className='ng-task-link'+(x.id===q.id?' is-active':'');b.setAttribute('aria-current',x.id===q.id?'step':'false');const done=labRatio(x)===1;b.innerHTML=`<span class="ng-task-number">${done?'✓':i+1}</span><span>${escapeHtml(x.title)}<small>${x.id===q.id?'Lucrezi aici':state.labCode[x.id]?'Cod început':'De început'}</small></span>`;b.onclick=()=>{state.currentIndex=state.quizQuestions.findIndex(q=>q.id===x.id);renderQuizQuestion();window.saveSession?.();};taskList.append(b);});
 const execute=async action=>{if(state.finishing||state.labBusy)return;state.labBusy=true;const out=document.getElementById('ng-output'),buttons=card.querySelectorAll('button,select');buttons.forEach(b=>b.disabled=true);const run=document.getElementById('ng-run'),initial=run.innerHTML;run.textContent='Se execută…';out.classList.remove('ng-output-error');out.textContent='Se pornește motorul Python și se execută codul…';if(cm)cm.save();const submitted=editor.value;
 try{const r=await runPythonLab(q,submitted,action);if(action==='check'){state.labResults[q.id]=r;window.saveSession?.();}out.textContent=(r.stdout||'')+(r.error?'\n'+r.error:'')+(action==='check'?'\n'+(r.cases||[]).map(c=>(c.passed?'✓ ':'✕ ')+c.name+(c.detail?' — '+c.detail:'')).join('\n')+'\nPunctaj de practică: '+Math.round((r.ratio||0)*1000)+' / 1000':'');if(r.error)out.classList.add('ng-output-error');}catch(e){out.textContent='Nu s-a putut executa: '+e.message;out.classList.add('ng-output-error');}finally{state.labBusy=false;buttons.forEach(b=>b.disabled=false);run.innerHTML=initial;}};
 document.getElementById('ng-run').onclick=()=>execute('run');document.getElementById('ng-check')?.addEventListener('click',()=>execute('check'));
 const previous=state.labResults[q.id];if(previous&&previous.source===source)document.getElementById('ng-output').textContent=(previous.stdout||'')+'\nUltima verificare: '+Math.round((previous.ratio||0)*1000)+' / 1000';
}
async function gradeAttemptLabs(){
 if(state.labBusy)throw Error('Așteaptă să se termine execuția curentă.');
 const labs=state.quizQuestions.filter(q=>q.type==='lab');if(!labs.length)return;
 state.labCode ||= {};state.labResults ||= {};
 const veil=document.createElement('div');veil.className='ng-grading';veil.setAttribute('role','status');veil.innerHTML='<div><span class="ng-spinner"></span><h2>Evaluăm soluțiile tale</h2><p>Codul rulează în motorul Python. Nu închide pagina.</p><strong id="ng-grade-status"></strong></div>';document.body.append(veil);
 try{for(let i=0;i<labs.length;i++){const q=labs[i],source=state.labCode[q.id]??q.starter;document.getElementById('ng-grade-status').textContent=`Lab ${i+1} din ${labs.length} · ${q.title}`;
 // Every submitted lab is re-evaluated; do not trust persisted practice grades.
 state.labResults[q.id]=source.trim()===q.starter.trim()?{ratio:0,source,cases:[{name:'Fără soluție',passed:false}],stdout:''}:await runPythonLab(q,source,'check');
 }}finally{veil.remove();window.saveSession?.();}
}
function renderPointsDetails(s){
 const el=document.getElementById('points-details');el.innerHTML=`<div><span>REZULTATUL TĂU</span><h2>${s.points>=700?'Ai atins pragul. Bravo!':'Continuă. Fiecare încercare contează.'}</h2><p>Prag de trecere <strong>700 / 1000</strong> · ${s.points>=700?'Admis':'Sub prag'} · Punctaj de practică Prep.</p></div><div class="ng-component-scores">${s.qMax?`<div><strong>${s.qPoints}<small> / ${s.qMax}</small></strong><span>Întrebări</span></div>`:''}${s.lMax?`<div><strong>${s.lPoints}<small> / ${s.lMax}</small></strong><span>Laburi · credit parțial pe teste</span></div>`:''}</div>`;
}
/* The guided preview uses temporary state. startTour restores the user's attempt. */
window.nextGenTourSteps=function(){
 const dash=()=>{renderDashboard();showScreen('screen-dashboard');};
 const setup=()=>{if(!document.querySelector('#screen-setup.active')||state.currentExamKey!=='pythonNextGen')openSetup('pythonNextGen');};
 const lab=()=>{
  if(document.querySelector('#screen-quiz.active')&&state.guideLabPreview)return;
  state.currentExamKey='pythonNextGen';state.quizQuestions=getExam('pythonNextGen').QUESTIONS.filter(q=>q.type==='lab');state.currentIndex=0;state.quizMode='practice';state.userAnswers={};state.dndState={};state.lockedQuestions={};state.flagged={};state.labCode={};state.labResults={};state.attemptId=null;state.completedAttemptId=null;state.elapsedSeconds=0;state.guideLabPreview=true;
  showScreen('screen-quiz');renderQuizQuestion();document.getElementById('quiz-timer').textContent='DEMO';
 };
 return [
 {prepare:dash,target:'[data-exam="pythonNextGen"]',title:'Python Next Generation',html:'<p>Ai acces la acest examen. De aici deschizi <strong>întrebări și laburi Python</strong>. Poți învăța teoria separat sau poți scrie cod.</p>'},
 {prepare:setup,target:'#chapter-list',title:'1. Alege capitolele',html:'<p>Bifează domeniile la care vrei să exersezi. Fiecare rând arată câte întrebări și câte laburi ai parcurs deja.</p>'},
 {prepare:setup,target:'#question-count-range',title:'2. Câte întrebări?',html:'<p>Trage de slider ca să alegi numărul de întrebări. Poți coborî la 0 dacă vrei să lucrezi doar laburi.</p>'},
 {prepare:setup,target:'#ng-lab-block',title:'3. Câte laburi?',html:'<p>Alege limba laburilor și câte laburi vrei. Cu întrebări și laburi împreună, simularea are 700 de puncte pe întrebări și 300 pe laburi; ai nevoie de minimum 700 din 1000.</p>'},
 {prepare:setup,target:'.mode-toggle',title:'Exersezi sau te testezi?',html:'<p>În <strong>Mod exercițiu</strong> poți verifica soluția imediat. În <strong>Mod examen</strong> poți rula codul pentru depanare, dar verificările de punctaj apar doar la final.</p>'},
 {prepare:setup,target:'#start-quiz-btn',title:'De aici pornești',html:'<p>După ce ai ales capitolele, numărul de exerciții și modul, apasă <strong>Începe testul</strong>. Urmează acum o demonstrație a editorului: <strong>nu pornește un test real și nu modifică progresul</strong>.</p>'},
 {prepare:lab,target:'.ng-task-description',title:'1. Citește cerința',html:'<p>În stânga găsești taskul. Respectă numele funcției, tipul rezultatului și toate condițiile. În lista de mai jos poți reveni la oricare lab din sesiune.</p>'},
 {prepare:lab,target:'.ng-editor-pane .CodeMirror',title:'2. Scrie codul aici',html:'<p>Editorul colorează Python, numerotează liniile și păstrează indentarea. <strong>Tab</strong> adaugă 4 spații; <strong>Shift + Tab</strong> retrage indentarea; <strong>Ctrl + Z</strong> anulează modificarea. <strong>Ctrl + Space</strong> arată completări.</p>'},
 {prepare:lab,target:'.ng-editor-tools',title:'Editorul, pe gustul tău',html:'<p>Poți mări textul, extinde editorul pe ecran, deschide ajutorul sau reveni la codul inițial. Resetarea cere confirmare și afectează doar labul curent.</p>'},
 {prepare:lab,target:'#ng-run',title:'3. Rulează și experimentează',html:'<p>Apasă <strong>Rulează codul</strong> sau <strong>Ctrl + Enter</strong>. Pentru a vedea ce întoarce o funcție, adaugă un apel de probă în print(...). Erorile și ieșirea apar în terminal.</p>'},
 {prepare:lab,target:'#ng-output',title:'Terminalul tău',html:'<p>Aici vezi mesajele print() și erorile Python. O funcție doar definită nu afișează automat rezultatul: trebuie și apelată. Poți corecta soluția și rula din nou.</p>'},
 {prepare:lab,target:'#ng-check',title:'4. Verifică soluția',html:'<p>În practică, acest buton rulează verificările automate pe mai multe exemple. Vezi ce a trecut, ce trebuie reparat și punctajul orientativ al labului. Codul este <strong>rulat efectiv</strong>, nu comparat doar ca text.</p>'},
 {prepare:lab,target:'.quiz-nav',title:'Treci mai departe când ești gata',html:'<p>Folosește <strong>Următoarea</strong>, lista laburilor sau Summary. La final, soluțiile sunt verificate din nou și primești rezultatul. Într-o sesiune reală poți ieși și relua codul salvat.</p><p>Aceasta a fost doar demonstrația. Progresul și istoricul tău au rămas neschimbate.</p>'}
 ];
};
