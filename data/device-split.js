/* Împarte Device Configuration and Management în două examene: Windows 10 și Windows 11.
   Se încarcă DUPĂ device-noi-5.js și înainte de app.js.
   - Întrebările valabile în ambele versiuni apar în ambele examene.
   - Doar-10 și doar-11 sunt listate explicit mai jos.
   - DUPLICATE: întrebări eliminate (identice cu o alta). */
(()=>{
const src=window.EXAM_DATA&&window.EXAM_DATA.deviceConfig;
if(!src||window.EXAM_DATA.deviceConfig11)return;
const ONLY10=new Set(["dcm-018","dcm-029","dcm-062","dcm-063","dcm-067","dcm-068","dcm-069","dcm-183","dcm-191","dcm-205","dcm-214","dcm-215","dcm-227","dcm-244","dcm-248","dcm-252","dcm-287","dcm-289","dcm-346","dcm-383","dcm-386","dcm-519","dcm-209"]);
const ONLY11=new Set(["dcm-194","dcm-247","dcm-254","dcm-279","dcm-311","dcm-312","dcm-319","dcm-320","dcm-321","dcm-324","dcm-325","dcm-330","dcm-337","dcm-345","dcm-348","dcm-354","dcm-355","dcm-358","dcm-365","dcm-388","dcm-389","dcm-392","dcm-398","dcm-400","dcm-404","dcm-405","dcm-408","dcm-413","dcm-417","dcm-418","dcm-431","dcm-440","dcm-448","dcm-451","dcm-463","dcm-465","dcm-476","dcm-494","dcm-502","dcm-534","dcm-536","dcm-537","dcm-539","dcm-544","dcm-551","dcm-552","dcm-557","dcm-560","dcm-561","dcm-562","dcm-564","dcm-569","dcm-570","dcm-571","dcm-652","dcm-654","dcm-655","dcm-656","dcm-657","dcm-659","dcm-661","dcm-662","dcm-663","dcm-666","dcm-667","dcm-668","dcm-669","dcm-671","dcm-672","dcm-674","dcm-675","dcm-676","dcm-677","dcm-678","dcm-679","dcm-680","dcm-681","dcm-682","dcm-683","dcm-684","dcm-686","dcm-687","dcm-688","dcm-689","dcm-691","dcm-692","dcm-693","dcm-694","dcm-696","dcm-698","dcm-700","dcm-707","dcm-708","dcm-711","dcm-712","dcm-714","dcm-716","dcm-719","dcm-721","dcm-724","dcm-726","dcm-728","dcm-729","dcm-ro-11","dcm-ro-14","dcm-ro-19","dcm-ro-23","dcm-ro-25","dcm-eng-1-02","dcm-eng-1-03","dcm-eng-1-05","dcm-eng-1-09","dcm-eng-1-10","dcm-eng-1-12","dcm-eng-1-15","dcm-eng-1-22","dcm-eng-1-30","dcm-eng-2-05","dcm-eng-2-07","dcm-eng-2-10","dcm-eng-2-11","dcm-eng-2-16","dcm-eng-2-18","dcm-eng-2-19","dcm-eng-2-23","dcm-eng-2-25","dcm-eng-2-27","dcm-eng-2-28","dcm-eng-2-33","dcm-eng-2-34","dcm-eng-2-41","dcm-eng-3-06","dcm-eng-3-27","dcm-eng-3-35","dcm-eng-3-41","dcm-eng-4-06","dcm-eng-5-35","dcm-eng-5-39","dcm-334","dcm-450","dcm-eng-1-40"]);
const DUPLICATE=new Set(["dcm-698"]);
const all=src.QUESTIONS.filter(q=>!DUPLICATE.has(q.id));
const make=(id,name,short,desc,keep)=>({...src,id,name,shortLabel:short,description:desc,CHAPTERS:src.CHAPTERS.map(c=>({...c})),QUESTIONS:all.filter(keep)});
window.EXAM_DATA.deviceConfig10=make('deviceConfig10','Device Configuration and Management — Windows 10','DCM10','Instalarea, configurarea și depanarea dispozitivelor Windows 10: aplicații, periferice, date și securitate.',q=>!ONLY11.has(q.id));
window.EXAM_DATA.deviceConfig11=make('deviceConfig11','Device Configuration and Management — Windows 11','DCM11','Instalarea, configurarea și depanarea dispozitivelor Windows 11: aplicații, periferice, date și securitate.',q=>!ONLY10.has(q.id));
window.EXAM_DATA.deviceConfigLegacyKey='deviceConfig';
delete window.EXAM_DATA.deviceConfig;
})();
