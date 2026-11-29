/* Laburile existente, disponibile in romana si engleza. Limba se alege in setup (aceeasi cu laburile noi). */
(()=>{
const RO={
'png-l001':['Filtrarea unei liste','Scrie filter_even(numbers). Returnează doar numerele întregi pare, păstrând ordinea și duplicatele. Nu modifica lista primită.'],
'png-l002':['Verificarea parolei','Scrie is_valid_password(pwd). Returnează un bool: True doar dacă șirul are cel puțin 8 caractere și conține litera mare A. O altă literă mare nu este suficientă.'],
'png-l003':['Tratarea excepțiilor (împărțire)','Scrie safe_divide(a, b). Returnează a / b. Dacă b este zero, returnează exact șirul \'Error\'. Folosește try/except în funcție.'],
'png-l004':['Zarul norocos','Folosind random.randint(1, 6), scrie roll_until_six(). Aruncă până la primul șase și returnează numărul de aruncări, inclusiv ultimul șase. Generează o valoare nouă la fiecare iterație.'],
'png-l005':['Suma condiționată','Scrie calculate_total(prices). Ignoră prețurile negative. La primul zero oprește imediat procesarea și returnează suma acumulată. Dacă nu există zero, procesează toată lista.'],
'png-l006':['Slicing invers','Scrie reverse_tail(text). Returnează ultimele trei caractere în ordine inversă. Textul are cel puțin trei caractere. Exemplu: Python -> noh.'],
'png-l007':['Teste unitare','Completează MyTest.test_addition astfel încât să verifice că add(2, 3) returnează 5, folosind self.assertEqual. Păstrează add(x, y) și numele clasei MyTest. Nu apela unittest.main().'],
'png-l008':['Procesarea simulată a unui fișier','Scrie write_and_read(). Deschide temp.txt pentru scriere, scrie exact Hello, închide-l, apoi deschide-l pentru citire și returnează tot conținutul. Poți folosi with. Fișierele există doar în sistemul de fișiere temporar al browserului.'],
'png-l009':['Conversia unui cod poștal','Convertește zip_code într-un șir, apoi afișează tipul de date. Păstrează atribuirea dată; adaugă codul sub comentarii.'],
'png-l010':['Bonus de vânzări','Setează bonus_amount la "5% bonus" dacă sales_amount este strict mai mare decât 30000; altfel la "no bonus". Afișează bonus_amount. Păstrează atribuirea dată.'],
'png-l011':['Afișează fiecare locație','Afișează fiecare locație o singură dată, în ordinea listei. Păstrează atribuirile inițiale. Poți folosi while sau for.'],
'png-l012':['Citește list.txt','Deschide fișierul virtual list.txt în modul doar-citire și stochează handle-ul în content. Afișează tot conținutul. Închide handle-ul după aceea. Spațiul de practică oferă list.txt.'],
'png-l013':['Formatează numărul de găini','Setează txt la "We have {:<4} chickens." și afișează txt.format(chickens). Numărul trebuie aliniat la stânga într-un câmp de lățime minimă patru. Păstrează atribuirea chickens.'],
'png-l014':['Împărțire sigură și curățare','Folosește try/except/finally. Încearcă să afișezi x / y. La împărțire la zero afișează exact "You may have tried to divide by zero". Afișează întotdeauna după aceea "Thank you for playing". Păstrează atribuirile date.'],
'png-l015':['Valorile extreme ale populației','Atribuie cea mai mare populație lui high_population și cea mai mică lui low_population. Afișează high_population, apoi low_population, pe linii separate. Păstrează lista dată.'],
'png-l016':['Docstring de modul','Scrie un docstring de modul cu textul exact IT Specialist - Python. Pune-l sub comentariu, ca prima instrucțiune Python. Nu adăuga print.'],
'png-l017':['Rotunjire în sus','Definește number_up(number) folosind math.ceil și returnează rezultatul. Apoi afișează number_up(x), urmat de number_up(y). Păstrează importurile și atribuirile date. Un întreg exact rămâne neschimbat.'],
'png-l018':['Taxă cu valoare implicită','Definește sales_tax(amount, tax=0.08) care returnează amount * tax. Apoi afișează sales_tax(100), folosind rata implicită. Folosește exact numele date pentru funcție și parametri.'],
'png-l019':['Crearea unui director','Creează un director virtual numit Sample Files cu os.mkdir. Importă modulul necesar. Spațiul izolat pornește fără acest director.'],
'png-l020':['Alege un coș','Alege un element aleatoriu din baskets cu random.choice și afișează-l. Păstrează lista baskets. Ambele stiluri de import sunt acceptate.'],
'png-l021':['Suma totală finanțată','Afișează suma totală finanțată, incluzând prețul, licența și majorarea ratei: (price + licensing) * (1 + rate). Păstrează atribuirile date. Sarcina privește finanțarea, nu valorile extreme ale populației.']};
const CM=[['# Your code here','# Codul tău aici'],['# Use self.assertEqual here for add(2, 3) and 5','# Folosește self.assertEqual pentru add(2, 3) și 5'],['# Convert zip_code to a string','# Convertește zip_code într-un șir'],['# Print the data type of zip_code','# Afișează tipul de date al lui zip_code'],['# Write your code here','# Scrie codul aici'],['# Add your code below','# Adaugă codul mai jos'],['# Open list.txt for reading','# Deschide list.txt pentru citire'],['# Display its contents','# Afișează conținutul'],['# Declare and assign variables here','# Declară și atribuie variabilele aici'],['# Print the results here','# Afișează rezultatele aici'],['# Enter the module docstring below','# Scrie docstring-ul modulului mai jos'],['# Insert function here','# Inserează funcția aici'],['# Print the results','# Afișează rezultatele'],['# Write function code here','# Scrie codul funcției aici'],['# Write test code here','# Scrie codul de test aici'],['# Add any required import','# Adaugă importul necesar'],['# Select and display an item','# Alege și afișează un element']];
const EN={
'its-l01':['Grade rating','Write apreciere(nota): return "Foarte bine" for grades of at least 9, "Bine" for grades of at least 7, otherwise "Insuficient". Keep the function name and the returned texts.'],
'its-l02':['Greeting by hour','Write salut(ora): return "Buna dimineata" before 12, "Buna ziua" before 18, otherwise "Buna seara". Keep the function name and the returned texts.'],
'its-l03':['Pass with distinction','Write mesaje_punctaj(punctaj), which returns a list: below 700 ["Nepromovat"]; from 700 ["Promovat"]; from 900 ["Promovat", "Cu distinctie"].'],
'its-l04':['Sum with break and continue','Write suma_impare_pana_la_sase(): go through the numbers from 1 to 10, stop at 6 and add only the odd numbers. Return the sum.'],
'its-l05':['Guessing the number','Write ghiceste(incercari): return a list of messages "Gresit: X" up to the value 7 inclusive, for which it returns "Ghicit: 7" and stops.'],
'its-l06':['Grades from text to numbers','Write note_numere(note): take a list of numeric strings and return a new list of integers, in the same order. Do not modify the original list.'],
'its-l07':['Hours and minutes','Write ore_si_minute(minute): return a tuple (whole hours, remaining minutes).'],
'its-l08':['Average of two grades','Write media_note(nota1, nota2): return the arithmetic mean of the two grades.'],
'its-l09':['Total with delivery and VAT','Write total_plata(pret, livrare, tva): return the sum of price and delivery multiplied by tva.'],
'its-l10':['Sum of digits','Write suma_cifre(numar): return the sum of the digits of a non-negative integer. For 0 the result is 0.']};
const lang=()=>{try{return localStorage.getItem('prep-lab-lang')==='en'?'en':'ro';}catch{return 'ro';}};
function apply(){
 const e=window.EXAM_DATA?.pythonNextGen;if(!e)return;const l=lang();
 e.QUESTIONS.forEach(q=>{
  const isEn=q.id.startsWith('png-l'),isRo=q.id.startsWith('its-l');if(!isEn&&!isRo)return;
  q._o||=[q.title,q.question,q.starter];
  if(q._l===l)return;q._l=l;
  const tr=(isEn?RO:EN)[q.id];
  if((isEn&&l==='en')||(isRo&&l==='ro')){[q.title,q.question,q.starter]=q._o;}
  else if(tr){q.title=tr[0];q.question=tr[1];q.starter=isEn?CM.reduce((s,[a,b])=>s.split(a).join(b),q._o[2]):q._o[2];}
 });
}
window.PrepLabI18n={apply};
apply();
const prev=window.nextGenEligible;
window.nextGenEligible=function(){apply();return prev();};
})();
