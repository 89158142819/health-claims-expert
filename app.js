"use strict";
const form=document.getElementById("analysis-form"), diagnosisInput=document.getElementById("diagnosis"), result=document.getElementById("result");
const rules={"51в":["Пункт 51, подпункт «в»",5],"52б":["Пункт 52, подпункт «б»",10],"52в":["Пункт 52, подпункт «в»",15],"53г":["Пункт 53, подпункт «г»",7],"53д":["Пункт 53, подпункт «д»",10],"54а":["Пункт 54, подпункт «а»",4],"54б":["Пункт 54, подпункт «б»",7],"54в":["Пункт 54, подпункт «в»",8],"54г":["Пункт 54, подпункт «г»",10],"54д":["Пункт 54, подпункт «д»",12],"55б":["Пункт 55, подпункт «б»",5],"55в":["Пункт 55, подпункт «в»",7],"55г":["Пункт 55, подпункт «г»",10],"55д":["Пункт 55, подпункт «д»",15],"55е":["Пункт 55, подпункт «е»",20],"56б":["Пункт 56, подпункт «б»",4],"56в":["Пункт 56, подпункт «в»",8],"56г":["Пункт 56, подпункт «г»",12],"57а":["Пункт 57, подпункт «а»",1],"57б":["Пункт 57, подпункт «б»",5],"57в":["Пункт 57, подпункт «в»",7],"57г":["Пункт 57, подпункт «г»",15],"58а":["Пункт 58, подпункт «а»",3],"58б":["Пункт 58, подпункт «б»",5],"58в":["Пункт 58, подпункт «в»",6],"58г":["Пункт 58, подпункт «г»",7],"58д":["Пункт 58, подпункт «д»",15],"58е":["Пункт 58, подпункт «е»",20],"58ж":["Пункт 58, подпункт «ж»",26],"58з":["Пункт 58, подпункт «з»",35],"58и":["Пункт 58, подпункт «и»",50],"58к":["Пункт 58, подпункт «к»",60]};
function esc(v){return String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function analyze(text){
 const combined=window.InjuryClassifier.analyzeCombinedInjuries(text);
 if(!combined.recognized){result.innerHTML='<div class="result-head"><h2>Недостаточно данных</h2><span class="status warning">Нужна проверка</span></div><p>'+esc(combined.reason)+'</p>';return;}
 const statusLabels={single_injury:"Одно повреждение",blocked:"Суммирование заблокировано",manual_review:"Нужна экспертная проверка",conditional:"Условное суммирование"};
 let html='<div class="result-head"><h2>Результат анализа</h2><span class="status warning">Предварительная квалификация</span></div>';
 html+='<div class="section-title">Выделенные повреждения</div>';
 combined.injuries.forEach((item,i)=>{
  const d=item;
  html+='<div class="rule"><strong>Повреждение '+(i+1)+': '+esc(d.label)+'</strong><div class="facts"><div class="fact"><small>Кандидат</small><strong>'+esc(d.candidate||"Не выбран")+'</strong></div><div class="fact"><small>Норматив</small><strong>'+(d.percent===null?'Не назначен':d.percent+'%')+'</strong></div></div><p>'+esc(d.reason)+'</p>';
  if(d.candidate&&rules[d.candidate])html+='<strong>'+rules[d.candidate][0]+' · <span class="percent">'+rules[d.candidate][1]+'%</span></strong>';
  if(d.questions?.length)html+='<div class="question"><h3>Уточнить по повреждению '+(i+1)+'</h3>'+d.questions.map(x=>'<label>'+esc(x)+'</label>').join('')+'</div>';
  if(item.duplicateTexts?.length)html+='<p><strong>Повторные описания:</strong> '+item.duplicateTexts.map(esc).join('; ')+'. Они не посчитаны повторно.</p>';
  html+='</div>';
 });
 html+='<div class="notice"><strong>'+esc(statusLabels[combined.sumStatus]||"Проверка суммирования")+'</strong><p>'+esc(combined.sumReason)+'</p>';
 if(combined.candidateTotal!==null)html+='<p><strong>Условная сумма нормативов по выявленным самостоятельным повреждениям: '+combined.candidateTotal+'%.</strong> Не является размером выплаты.</p>';
 html+='</div><div class="question"><h3>Обязательные проверки перед расчётом</h3><label><input type="checkbox"> Вид страхования и договор входят в сферу применения пункта 2 Правил № 1164</label><label><input type="checkbox"> Каждое повреждение подтверждено медицинскими документами и имеет самостоятельную локализацию</label><label><input type="checkbox"> Проверены исключения, специальные примечания, сноски и отсутствие двойного учёта</label><label><input type="checkbox"> Проверена актуальная редакция нормативного акта</label></div><p class="form-hint">Пункт 3 Правил предусматривает суммирование только при повреждениях разного характера и локализации, предусмотренных несколькими пунктами приложения. Пункт 2 ограничивает виды договоров, к которым применяются Правила. <a href="https://www.consultant.ru/document/cons_doc_LAW_137895/" target="_blank" rel="noopener">Текст постановления № 1164</a>.</p>';
 result.innerHTML=html;
}
form.addEventListener("submit",e=>{e.preventDefault();const t=diagnosisInput.value.trim();if(t)analyze(t);});
document.getElementById("example-button").addEventListener("click",()=>{diagnosisInput.value="Закрытый перелом диафиза лучевой кости предплечья. Перелом одной кости.";analyze(diagnosisInput.value);});