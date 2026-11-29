/* Evaluator pentru laburile in stil examen (Task 1-10). Pyodide local, cu rezerva CDN. */
let booting;
function boot(){
 return booting||(booting=(async()=>{
  const bases=['../vendor/pyodide/','https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'];let py=null;
  for(const b of bases){try{const base=new URL(b,self.location).href;importScripts(base+'pyodide.js');py=await loadPyodide({indexURL:base});break;}catch(e){}}
  if(!py)throw Error('Motorul Python nu a putut fi încărcat.');
  py.runPython(await (await fetch(new URL('exam-worker.py',self.location))).text());
  return py;
 })());
}
onmessage=async({data})=>{
 try{const py=await boot();postMessage({type:'ready'});const r=py.globals.get('run_job')(JSON.stringify(data.job));postMessage({type:'result',result:JSON.parse(r)});}
 catch(e){postMessage({type:'error',error:String(e&&e.message||e)});}
};
