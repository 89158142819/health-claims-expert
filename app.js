const rules = {
  shoulder: [
    {id:"51а",title:"Пункт 51, подпункт «а»",text:"Субхондральные переломы плечевого сустава, не сочетающиеся в одном суставе с другими видами повреждений.",percent:3},
    {id:"51б",title:"Пункт 51, подпункт «б»",text:"Разрывы капсулы или связок с установленными условиями лечения; отрывы костных фрагментов без иных переломов.",percent:4},
    {id:"51в",title:"Пункт 51, подпункт «в»",text:"Изолированный перелом большого бугорка и другие прямо перечисленные повреждения.",percent:5},
    {id:"51г",title:"Пункт 51, подпункт «г»",text:"Перелом лопатки и травматический вывих плеча; перелом плеча в сочетании, предусмотренном подпунктом.",percent:10},
    {id:"51д",title:"Пункт 51, подпункт «д»",text:"Перелом и вывих плеча либо переломы лопатки и плеча.",percent:15}
  ],
  shaft: [
    {id:"52а",title:"Пункт 52, подпункт «а»",text:"Отрывы костных фрагментов, не сочетающиеся с иными повреждениями.",percent:4},
    {id:"52б",title:"Пункт 52, подпункт «б»",text:"Перелом плечевой кости в верхней, средней или нижней трети, кроме повреждений, учтённых пунктами 51 и 53.",percent:10},
    {id:"52в",title:"Пункт 52, подпункт «в»",text:"Двойной, тройной и другие переломы плечевой кости.",percent:15}
  ],
  elbow: [
    {id:"53а",title:"Пункт 53, подпункт «а»",text:"Субхондральные переломы локтевого сустава без других видов повреждений в этом суставе.",percent:3},
    {id:"53б",title:"Пункт 53, подпункт «б»",text:"Определённые разрывы капсулы и связок, отрывы фрагментов надмыщелков без иных переломов и пронационный подвывих предплечья.",percent:4},
    {id:"53в",title:"Пункт 53, подпункт «в»",text:"Вывих одной кости предплечья или эпифизеолизы.",percent:5},
    {id:"53г",title:"Пункт 53, подпункт «г»",text:"В том числе перелом одного мыщелка плеча.",percent:7},
    {id:"53д",title:"Пункт 53, подпункт «д»",text:"В том числе перелом обоих мыщелков плеча.",percent:10},
    {id:"53е",title:"Пункт 53, подпункт «е»",text:"Перелом и вывих обеих костей предплечья.",percent:12}
  ]
};

const form = document.getElementById("analysis-form");
const diagnosisInput = document.getElementById("diagnosis");
const result = document.getElementById("result");

function esc(value){
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}

function classify(text){
  const t = text.toLowerCase().replaceAll("ё","е");
  const fracture = /перелом|переломн|эпифизеолиз|отрыв костн/.test(t);
  const humerus = /плечев(ой|ую|ой кост|ой кости)|плеча|больш(ого|ой) бугор|мыщелк(а|ов)? плеч|надмыщелк/.test(t);
  if(!humerus) return {recognized:false,original:text};
  let region = "unknown";
  // A named middle-third/diaphyseal fracture is the clearest point-52 pathway.
  if(/диафиз|средн(ей|яя) трети|средн(яя|ей) треть/.test(t)) region="shaft";
  // Condylar fractures are within the elbow-joint range in point 53.
  if(/мыщелк|надмыщелк|локтев(ой|ого) сустав/.test(t)) region="elbow";
  // Proximal and distal wording alone is not enough to distinguish points 51/52/53.
  // Keep it unresolved until the report identifies the exact landmark.
  const multiple = /двойн|тройн|множествен|многооскольчат|многофрагмент/.test(t);
  const isolatedTubercle = /изолированн.{0,30}перелом.{0,30}больш(ого|ой) бугор|изолированн.{0,30}больш(ого|ой) бугор/.test(t);
  const condyleOne = /одн(ого|ого из|ого мыщелка)|один мыщелок|перелом.*мыщелк/.test(t) && !/обоих мыщелк|двух мыщелк/.test(t);
  const bothCondyles = /обоих мыщелк|двух мыщелк|двумя мыщелками/.test(t);
  return {recognized:true,original:text,fracture,region,multiple,isolatedTubercle,condyleOne,bothCondyles,
    displacement:/со смещен/.test(t)?"Указано смещение":"Смещение не указано"};
}

function renderRule(rule){
  return '<div class="rule"><strong>'+esc(rule.title)+' · <span class="percent">'+rule.percent+'%</span></strong><p>'+esc(rule.text)+'</p></div>';
}

function analyze(text){
  const data=classify(text);
  if(!data.recognized){
    result.innerHTML='<div class="result-head"><h2>Не удалось уверенно определить область</h2><span class="status warning">Нужна проверка</span></div><p>Введённый текст не содержит достаточных признаков повреждения плечевой кости. Уточните диагноз или выберите другой модуль после его подключения.</p>';
    return;
  }
  const facts='<div class="section-title">Распознанные признаки</div><div class="facts"><div class="fact"><small>Структура</small><strong>Плечевая кость / область плеча</strong></div><div class="fact"><small>Повреждение</small><strong>'+(data.fracture?'Перелом / костное повреждение':'Требует уточнения')+'</strong></div><div class="fact"><small>Локализация</small><strong>'+({shoulder:'Плечевой сустав / проксимальная зона',shaft:'Средняя часть (диафиз)',elbow:'Локтевой сустав / дистальная зона',unknown:'Не установлена'}[data.region])+'</strong></div><div class="fact"><small>Смещение</small><strong>'+esc(data.displacement)+'</strong></div></div>';
  let body='';
  if(data.region==="unknown"){
    body='<div class="section-title">Возможные нормативные направления</div>'+
      '<div class="rule"><strong>Пункт 51</strong><p>Проверить, относится ли повреждение к плечевому суставу: от суставного отростка лопатки до анатомической шейки плеча.</p></div>'+
      '<div class="rule"><strong>Пункт 52</strong><p>Перелом плечевой кости в верхней, средней или нижней трети, за исключением повреждений, учтённых пунктами 51 и 53.</p></div>'+
      '<div class="rule"><strong>Пункт 53</strong><p>Проверить локтевой сустав: от надмыщелковой области плеча до уровня шейки лучевой кости.</p></div>'+
      '<div class="notice"><strong>Процент не назначен.</strong><p>По формулировке «перелом плечевой кости» нельзя достоверно выбрать один из этих пунктов. Нужна локализация по описанию снимка или выписке.</p></div>';
  } else {
    let candidate = data.region==="shoulder"?rules.shoulder:data.region==="shaft"?rules.shaft:rules.elbow;
    let selected=null;
    if(data.region==="shoulder" && data.isolatedTubercle) selected=rules.shoulder.find(x=>x.id==="51в");
    if(data.region==="shaft" && data.fracture) selected=rules.shaft.find(x=>x.id===(data.multiple?"52в":"52б"));
    if(data.region==="elbow" && data.bothCondyles) selected=rules.elbow.find(x=>x.id==="53д");
    if(data.region==="elbow" && data.condyleOne && !data.bothCondyles) selected=rules.elbow.find(x=>x.id==="53г");
    body='<div class="section-title">Нормативные положения для проверки</div>';
    if(selected){
      body+='<div class="status success">Найден предварительный кандидат</div>'+renderRule(selected)+'<div class="notice"><strong>Предварительная квалификация, не окончательное решение.</strong><p>Проверьте полный текст диагноза, сочетанные повреждения, исключения и применимость постановления к страховому случаю. При наличии дополнительных повреждений отдельно проверяется пункт 57 и правило суммирования.</p></div>';
    }else{
      body+=candidate.map(renderRule).join('')+'<div class="notice"><strong>Однозначный подпункт не выбран.</strong><p>Нужно уточнить характер повреждения и проверить условия соответствующего пункта.</p></div>';
    }
  }
  const questions='<div class="question"><h3>Что следует уточнить у сотрудника</h3>'+
    '<label><input type="checkbox"> Есть ли в рентгенологическом описании точная локализация перелома?</label>'+
    '<label><input type="checkbox"> Указаны ли мыщелки, бугорки, шейка или диафиз?</label>'+
    '<label><input type="checkbox"> Есть ли несколько переломов или сочетанное повреждение сустава?</label>'+
    '<label><input type="checkbox"> Проводилось ли оперативное вмешательство?</label>'+
    '<label><input type="checkbox"> Подтверждены ли сведения первичными медицинскими документами?</label></div>';
  result.innerHTML='<div class="result-head"><h2>Результат анализа</h2><span class="status '+(data.region==="unknown"?'warning':'success')+'">'+(data.region==="unknown"?'Недостаточно данных':'Предварительный разбор')+'</span></div>'+facts+body+questions;
}

form.addEventListener("submit",event=>{
  event.preventDefault();
  const text=diagnosisInput.value.trim();
  if(text) analyze(text);
});
document.getElementById("example-button").addEventListener("click",()=>{
  diagnosisInput.value="Закрытый перелом плечевой кости. Локализация в медицинском протоколе не указана.";
  analyze(diagnosisInput.value);
});