const rules = {
  shoulder: [
    {id:"51а",title:"Пункт 51, подпункт «а»",text:"Субхондральные переломы плечевого сустава, не сочетающиеся в одном суставе с другими видами повреждений.",percent:3},
    {id:"51б",title:"Пункт 51, подпункт «б»",text:"Разрывы капсулы или связок при непрерывном лечении не менее 3 недель либо оперативном лечении; отрывы костных фрагментов без иных переломов.",percent:4},
    {id:"51в",title:"Пункт 51, подпункт «в»",text:"Изолированный перелом большого бугорка, перелом суставного отростка (впадины) лопатки, эпифизеолизы, травматический вывих плеча.",percent:5},
    {id:"51г",title:"Пункт 51, подпункт «г»",text:"Перелом лопатки и травматический вывих плеча, перелом плеча.",percent:10},
    {id:"51д",title:"Пункт 51, подпункт «д»",text:"Перелом и вывих плеча, переломы лопатки и плеча.",percent:15}
  ],
  shaft: [
    {id:"52а",title:"Пункт 52, подпункт «а»",text:"Отрывы костных фрагментов, не сочетающиеся с иными повреждениями.",percent:4},
    {id:"52б",title:"Пункт 52, подпункт «б»",text:"Перелом плечевой кости в верхней, средней или нижней трети, кроме повреждений, учтённых пунктами 51 и 53.",percent:10},
    {id:"52в",title:"Пункт 52, подпункт «в»",text:"Двойные, тройные и другие переломы диафиза — только при наличии двух и более непересекающихся поперечных или косых линий полных переломов.",percent:15}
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
  const t = text.toLowerCase().replaceAll("ё","е").replace(/\s+/g," ").trim();
  const fracture = /перелом|эпифизеолиз|отрыв костн/.test(t);
  const humerus = /плечев(?:ой|ую|ого|ой кости|ой костью)|плеча|плечевой кости|больш(?:ого|ой) бугор|мыщелк.{0,25}плеч|надмыщелк.{0,25}плеч/.test(t);
  if(!humerus) return {recognized:false,original:text};

  let region = "unknown";
  const shoulderLandmark = /суставн(?:ый|ого) отросток лопатки|суставн(?:ая|ой) впадин.{0,20}лопатки|больш(?:ой|ого) бугор(?:ок|ка)|анатомическ(?:ая|ой) шейк.{0,20}плеч|головк.{0,25}плечев.{0,15}кост|субхондральн.{0,45}плечев.{0,20}сустав|травматическ.{0,35}вывих плеча/.test(t);
  const elbowLandmark = /мыщелк.{0,30}плеч|надмыщелк.{0,30}плеч|локтев.{0,15}сустав|шейк.{0,20}лучев.{0,15}кост/.test(t);
  const shaftLandmark = /диафиз|средн(?:ей|яя)\s+трет/.test(t);

  if(elbowLandmark) region = "elbow";
  else if(shoulderLandmark) region = "shoulder";
  else if(shaftLandmark) region = "shaft";

  const isolatedTubercle = /изолированн.{0,45}перелом.{0,35}больш(?:ого|ой) бугор|изолированн.{0,45}больш(?:ого|ой) бугор/.test(t);
  const bothCondyles = /перелом.{0,35}(?:обоих|двух|2)\s+мыщелк|перелом обоих мыщелков/.test(t);
  const oneCondyle = /перелом.{0,35}(?:одного|один|1)\s+мыщелк/.test(t) && !bothCondyles;

  // Footnote 10 to the Norms defines these as complete, non-intersecting
  // transverse/oblique fracture lines in the diaphysis. "Comminuted" alone
  // does not establish that condition.
  const multipleDiaphysealLines =
    /диафиз/.test(t) &&
    /(?:двойн|тройн|две|2\s+линии|три|3\s+линии)/.test(t) &&
    /непересекающ/.test(t) &&
    /(?:полн.{0,20}(?:поперечн|кос)|(?:поперечн|кос).{0,20}полн)/.test(t);

  return {
    recognized:true, original:text, fracture, region, isolatedTubercle,
    bothCondyles, oneCondyle, multipleDiaphysealLines,
    habitualDislocation:/привычн.{0,20}вывих плеча/.test(t),
    avulsionMention:/отрыв костн/.test(t),
    comminuted:/многооскольчат|оскольчат/.test(t),
    displacement:/со смещен/.test(t) ? "Указано смещение" : "Смещение не указано"
  };
}

function renderRule(rule){
  return '<div class="rule"><strong>'+esc(rule.title)+' · <span class="percent">'+rule.percent+'%</span></strong><p>'+esc(rule.text)+'</p></div>';
}

function renderUncertain(title, text){
  return '<div class="rule"><strong>'+esc(title)+'</strong><p>'+esc(text)+'</p></div>';
}

function analyze(text){
  const data = classify(text);
  if(!data.recognized){
    result.innerHTML = '<div class="result-head"><h2>Не удалось уверенно определить область</h2><span class="status warning">Нужна проверка</span></div><p>Введённый текст не содержит достаточных признаков повреждения плечевой кости. Уточните диагноз или используйте другой модуль после его подключения.</p>';
    return;
  }

  const regionLabel = {
    shoulder:"Плечевой сустав / проксимальная зона",
    shaft:"Диафиз / средняя треть",
    elbow:"Локтевой сустав / дистальная зона",
    unknown:"Не установлена"
  }[data.region];

  const facts = '<div class="section-title">Распознанные признаки</div><div class="facts">'+
    '<div class="fact"><small>Структура</small><strong>Плечевая кость / область плеча</strong></div>'+
    '<div class="fact"><small>Повреждение</small><strong>'+(data.fracture?'Перелом / костное повреждение':'Требует уточнения')+'</strong></div>'+
    '<div class="fact"><small>Локализация</small><strong>'+esc(regionLabel)+'</strong></div>'+
    '<div class="fact"><small>Смещение</small><strong>'+esc(data.displacement)+'</strong></div></div>';

  let body = '<div class="section-title">Нормативные положения для проверки</div>';
  if(data.habitualDislocation){
    body += '<div class="notice"><strong>Не квалифицировать как страховой случай по пункту 51.</strong><p>Сноска 9 к приложению № 1164 прямо указывает, что привычный вывих плеча относится к заболеваниям и страховым случаем не является. Проверьте, не описан ли в документе отдельный новый травматический вывих.</p></div>';
  } else if(data.region === "unknown"){
    body += renderUncertain("Пункт 51","Плечевой сустав: от уровня суставного отростка лопатки до анатомической шейки плеча.")+
      renderUncertain("Пункт 52","Перелом плечевой кости в верхней, средней или нижней трети, кроме повреждений, учтённых пунктами 51 и 53.")+
      renderUncertain("Пункт 53","Локтевой сустав: от надмыщелковой области плеча до уровня шейки лучевой кости.")+
      '<div class="notice"><strong>Процент не назначен.</strong><p>Формулировки «верхняя треть», «нижняя треть», «проксимальный отдел», «дистальный отдел» или «перелом плечевой кости» сами по себе не позволяют надёжно выбрать пункт. Нужен анатомический ориентир из описания исследования.</p></div>';
  } else if(data.region === "shaft"){
    if(!data.fracture){
      body += '<div class="notice"><strong>Характер повреждения не подтверждён.</strong><p>Локализация указывает на диафиз или среднюю треть, но тип повреждения нужно уточнить по медицинскому документу.</p></div>';
    } else if(data.multipleDiaphysealLines){
      body += '<div class="status warning">Кандидат требует проверки описания рентгенограммы</div>'+renderRule(rules.shaft[2])+
        '<div class="notice"><strong>Проверьте условия сноски 10.</strong><p>Нужно подтвердить две или более непересекающиеся поперечные либо косые линии полных переломов именно в области диафиза.</p></div>';
    } else if(data.avulsionMention){
      body += '<div class="status warning">Подпункт автоматически не выбран</div>'+renderRule(rules.shaft[0])+
        '<div class="notice"><strong>Нужно проверить условие «не сочетающиеся с иными повреждениями».</strong><p>Отрыв костного фрагмента может относиться к подпункту 52 «а» (4%), но без проверки сочетанных повреждений нельзя назначить процент.</p></div>';
    } else {
      body += '<div class="status success">Предварительный кандидат</div>'+renderRule(rules.shaft[1]);
      if(data.comminuted){
        body += '<div class="notice"><strong>Многооскольчатость не означает автоматически 15%.</strong><p>Сама по себе оскольчатость не подтверждает двойной или тройной перелом по сноске 10. До проверки линий перелома система не повышает норматив до подпункта «в» пункта 52.</p></div>';
      } else {
        body += '<div class="notice"><strong>Нужна проверка исключений.</strong><p>Убедитесь, что перелом не относится к пунктам 51 или 53 и что в документе нет признаков двойных/тройных линий полного диафизарного перелома.</p></div>';
      }
    }
  } else if(data.region === "shoulder"){
    if(data.isolatedTubercle){
      body += '<div class="status success">Предварительный кандидат</div>'+renderRule(rules.shoulder[2])+
        '<div class="notice"><strong>Проверьте слово «изолированный».</strong><p>Подпункт 51 «в» содержит это условие для перелома большого бугорка. При сочетанных повреждениях квалификация может быть другой.</p></div>';
    } else {
      body += rules.shoulder.map(renderRule).join('')+
        '<div class="notice"><strong>Подпункт автоматически не выбран.</strong><p>Для пунктов 51 «а» и «б» важны сочетанные повреждения, продолжительность лечения и факт операции; для «г» и «д» — точная комбинация травм. Эти обстоятельства нужно подтвердить документами.</p></div>';
    }
  } else if(data.region === "elbow"){
    if(data.bothCondyles){
      body += '<div class="status success">Предварительный кандидат</div>'+renderRule(rules.elbow[4]);
    } else if(data.oneCondyle){
      body += '<div class="status success">Предварительный кандидат</div>'+renderRule(rules.elbow[3]);
    } else {
      body += rules.elbow.map(renderRule).join('')+
        '<div class="notice"><strong>Подпункт автоматически не выбран.</strong><p>Нужны точный вид повреждения, число повреждённых костей и сведения о сочетанных повреждениях.</p></div>';
    }
  }

  const questions = '<div class="question"><h3>Что следует уточнить у сотрудника</h3>'+
    '<label><input type="checkbox"> Есть ли в рентгенологическом описании точная локализация перелома?</label>'+
    '<label><input type="checkbox"> Указаны ли мыщелки, надмыщелки, бугорки, анатомическая шейка или диафиз?</label>'+
    '<label><input type="checkbox"> Есть ли другие переломы или сочетанное повреждение сустава?</label>'+
    '<label><input type="checkbox"> Есть ли описание линий перелома и их количества?</label>'+
    '<label><input type="checkbox"> Проводилось ли оперативное вмешательство и какое именно?</label>'+
    '<label><input type="checkbox"> Подтверждены ли сведения первичными медицинскими документами?</label></div>';

  result.innerHTML = '<div class="result-head"><h2>Результат анализа</h2><span class="status '+(data.region==="unknown"?"warning":"success")+'">'+(data.region==="unknown"?"Недостаточно данных":"Предварительный разбор")+'</span></div>'+
    facts+body+questions+
    '<p class="form-hint">Нормативный источник: <a href="https://www.consultant.ru/document/cons_doc_LAW_137895/9ff2e337c8f085236016960e705ed11dcc568462/" target="_blank" rel="noopener">пункты 51–58 приложения к постановлению № 1164</a>.</p>';
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const text = diagnosisInput.value.trim();
  if(text) analyze(text);
});

document.getElementById("example-button").addEventListener("click", () => {
  diagnosisInput.value = "Закрытый перелом плечевой кости. Локализация в медицинском протоколе не указана.";
  analyze(diagnosisInput.value);
});