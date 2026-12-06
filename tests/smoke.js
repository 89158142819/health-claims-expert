"use strict";const assert=require("node:assert/strict");const{classifyInjury,analyzeCombinedInjuries}=require("../classifier.js");
const cases=[["Закрытый перелом диафиза лучевой кости предплечья, перелом одной кости","54б",7],["Перелом диафиза лучевой и локтевой костей предплечья","54г",10],["Переломы двух пястных костей","56в",8],["Переломы четырёх пястных костей","56г",12],["Перелом одной пястной кости","56б",4],["Перелом ладьевидной кости запястья","55в",7],["Перелом одной кости запястья, кроме ладьевидной","55б",5],["Переломовывих кисти с переломом двух костей запястья","55д",15],["Переломовывих кисти с переломом трёх костей запястья","55е",20],["Переломовывих кисти","",null],["Привычный вывих плеча","",null],["Перелом лучевой кости","",null],["Перелом плечевой кости, локализация не указана","",null],["Остеосинтез диафиза лучевой кости предплечья","57в",7],["Эндопротезирование плечевого сустава","57г",15],["Удаление инородного тела из мягких тканей кисти","57а",1],["Операция на сухожилии пальца","57б",5],["Ампутация кисти до уровня запястья","58з",35],["Ампутация верхней конечности на уровне предплечья","58и",50],["Ампутация пальца, кроме первого, с потерей фаланги","",null],["Ампутация верхней конечности","",null],["Ампутация пальца","",null]];
for(const [input,code,pct]of cases){const r=classifyInjury(input);if(code){assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}else assert.equal(r.percent??null,null,input);}console.log("Passed "+cases.length+" conservative classifier tests.");

const multi=analyzeCombinedInjuries("Закрытый перелом одной лучевой кости диафиза предплечья; перелом одной пястной кости");
assert.equal(multi.injuries.length,2,"two distinct injuries are separated");
assert.equal(multi.sumStatus,"conditional");
assert.equal(multi.candidateTotal,11);
const duplicate=analyzeCombinedInjuries("Перелом одной лучевой кости диафиза предплечья; Перелом одной лучевой кости диафиза предплечья");
assert.equal(duplicate.injuries.length,1,"duplicate injury is not counted twice");
assert.equal(duplicate.sumStatus,"single_injury");
const surgeryPair=analyzeCombinedInjuries("Перелом одной лучевой кости диафиза предплечья; Остеосинтез диафиза лучевой кости предплечья");
assert.equal(surgeryPair.sumStatus,"manual_review","surgery is not automatically added to its injury");
const unresolved=analyzeCombinedInjuries("Перелом плечевой кости, локализация не указана; перелом одной пястной кости");
assert.equal(unresolved.sumStatus,"blocked","unresolved injury blocks summation");
const samePoint=analyzeCombinedInjuries("Перелом одной лучевой кости диафиза предплечья; Перелом диафиза лучевой и локтевой костей предплечья");
assert.equal(samePoint.sumStatus,"blocked","same normative point cannot be auto-summed");
console.log("Passed combined-injury safeguards.");

const lowerCases=[
 ["Перелом одной кости таза","59г",7],
 ["Перелом шейки бедренной кости","59д",10],
 ["Перелом диафиза бедренной кости","60б",10],
 ["Перелом надколенника","61г",7],
 ["Перелом большеберцовой кости в средней трети голени","62б",12],
 ["Перелом обеих костей голени в средней трети","62в",15],
 ["Перелом малоберцовой кости в средней трети голени","62а",4],
 ["Перелом наружной лодыжки","63б",5],
 ["Перелом таранной кости стопы","63е",8],
 ["Перелом пяточной кости","63ж",10],
 ["Перелом одной плюсневой кости","64б",5],
 ["Переломы двух плюсневых костей","64в",7]
];
for(const [input,code,pct] of lowerCases){const r=classifyInjury(input);assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}
console.log("Passed lower-limb classifier tests.");
const unknownMixed=analyzeCombinedInjuries("Перелом одной лучевой кости диафиза предплечья; повреждение неустановленной области тела");
assert.equal(unknownMixed.sumStatus,"blocked","unrecognized injury must block summation");
assert.equal(unknownMixed.injuries.length,2,"unrecognized text must remain visible");
const lowerMulti=analyzeCombinedInjuries("Перелом шейки бедренной кости; Перелом наружной лодыжки");
assert.equal(lowerMulti.sumStatus,"conditional");
assert.equal(lowerMulti.candidateTotal,15);

const surgeryLower=classifyInjury("Остеосинтез большеберцовой кости голени");
assert.equal(surgeryLower.candidate,"65г");
assert.equal(surgeryLower.percent,7);
const amputationLower=classifyInjury("Ампутация стопы до уровня предплюсны");
assert.equal(amputationLower.candidate,"66з");
assert.equal(amputationLower.percent,30);
const lowerOperationPair=analyzeCombinedInjuries("Перелом шейки бедренной кости; Эндопротезирование тазобедренного сустава");
assert.equal(lowerOperationPair.sumStatus,"manual_review","lower-limb surgery must not be added automatically");

const headSpineChestCases=[
 ["Перелом свода черепа","1б",15],
 ["Перелом основания черепа","1в",20],
 ["Открытый перелом костей черепа","2",7],
 ["Сотрясение головного мозга, непрерывное лечение 10 дней","3а-10",3],
 ["Сотрясение головного мозга, амбулаторное лечение 28 дней, стационарное 7 дней","3а-28",5],
 ["Ушиб головного мозга, непрерывное лечение 14 дней","3б-14",7],
 ["Сдавление головного мозга эпидуральной гематомой","3в",20],
 ["Полный перерыв спинного мозга","4г",75],
 ["Сдавление спинного мозга","4в",25],
 ["Оперативное вмешательство на позвоночнике после травмы","5",10],
 ["Перелом двух позвонков","45в",20],
 ["Перелом крестца","48",10],
 ["Перелом копчика","49б",7],
 ["Перелом грудины","21а",7],
 ["Перелом хрящевой части ребер","21б",2],
 ["Перелом 2 ребер костного отдела","21в",4],
 ["Перелом 4 ребер костного отдела","21г",8],
 ["Проникающее ранение грудной клетки в плевральную полость","20",5],
 ["Повреждение левого легкого с левосторонним пневмотораксом","19а",7],
 ["Разрыв левого легкого с левосторонним гемопневмотораксом","19а",7],
 ["Удаление части легкого","19б",40],
 ["Торакотомия по поводу травмы без повреждения внутренних органов","22а",5]
];
for(const [input,code,pct] of headSpineChestCases){const r=classifyInjury(input);assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}
assert.equal(classifyInjury("Сотрясение головного мозга").percent,null,"concussion without treatment duration must not receive a percentage");
assert.equal(classifyInjury("Перелом позвонка").percent,null,"vertebra count must be clarified");
assert.equal(classifyInjury("Перелом ребер").percent,null,"rib count must be clarified");
assert.equal(classifyInjury("Разрыв легкого").candidate,null,"isolated lung rupture must be recognized but not assigned point 19a without a listed complication");
assert.equal(classifyInjury("Разрыв легкого").category,"chest","lung rupture must be routed to chest injury classification");
assert.equal(classifyInjury("Разрыв обоих легких с двусторонним пневмотораксом").percent,null,"bilateral lung complications must not be assigned the unilateral point 19a percentage");
assert.equal(classifyInjury("Разрыв легкого с пневмотораксом").percent,null,"point 19a requires documented laterality");
console.log("Passed head, spine and chest classifier tests.");


const eyeEarFaceCases=[
 ["Непроникающее ранение глаза","7а",5],
 ["Проникающее ранение глазного яблока","7б",10],
 ["Разрыв глазодвигательного нерва","7в",10],
 ["Последствия травмы глаза: дефект радужки, подтверждено офтальмологом через 3 месяца","8а",10],
 ["Паралич аккомодации одного глаза","9",15],
 ["Неконцентрическое сужение поля зрения одного глаза","10а",10],
 ["Концентрическое сужение поля зрения одного глаза","10б",15],
 ["Пульсирующий экзофтальм одного глаза","11",10],
 ["Перелом орбиты одного глаза","12",10],
 ["Повреждение мышц глазного яблока, травматическое косоглазие","13",10],
 ["Повреждение слезопроводящих путей, оперативное лечение","14",5],
 ["Утрата до одной трети ушной раковины","15а",3],
 ["Утрата более чем одной второй части ушной раковины","15в",10],
 ["Разрыв барабанной перепонки вследствие прямой травмы","17",5],
 ["Полный перелом нижней челюсти","26б",5],
 ["Двойной перелом нижней челюсти","26в",10],
 ["Травматический вывих нижней челюсти от внешнего воздействия","26а",3],
 ["Потеря части нижней челюсти, кроме альвеолярного отростка","26г",30],
 ["Потеря 2 постоянных здоровых зубов в результате травмы","27а",5],
 ["Потеря 5 постоянных здоровых зубов в результате травмы","27б",10],
 ["Потеря 8 постоянных здоровых зубов в результате травмы","27в",15],
 ["Потеря 10 постоянных здоровых зубов в результате травмы","27г",20],
 ["Рубцы лица общей площадью 8 кв. см после ранения мягких тканей","41а",5],
 ["Рубцы лица общей площадью 15 кв. см после ранения мягких тканей","41б",10],
 ["Рубцы лица общей площадью 30 кв. см после ранения мягких тканей","41в",25],
 ["Рубцы лица общей площадью 60 кв. см после ранения мягких тканей","41г",50],
 ["Неизгладимое обезображивание лица, подтвержденное судебно-медицинской экспертизой","42",40],
 ["Деформация хрящей лица вследствие травмы, требующая оперативного вмешательства","42(1)",10]
];
for(const [input,code,pct] of eyeEarFaceCases){const r=classifyInjury(input);assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}
assert.equal(classifyInjury("Снижение слуха после травмы").percent,null,"hearing loss without audiometry and 3-month confirmation is unresolved");
assert.equal(classifyInjury("Посттравматическое снижение слуха 55 дБ, аудиометрия через 3 месяца на частотах 500–4000 Гц").candidate,"16");
assert.equal(classifyInjury("Перелом верхней челюсти").percent,5,"full single jaw fracture should qualify");
assert.equal(classifyInjury("Перелом альвеолярного отростка верхней челюсти без потери зубов").candidate,"26а");
assert.equal(classifyInjury("Потеря одного зуба вследствие травмы").percent,null,"single tooth is below point 27 threshold");
assert.equal(classifyInjury("Потеря 4 зубов, пораженных кариесом").percent,null,"diseased teeth must not be assigned a point 27 percentage");
assert.equal(classifyInjury("Рубец лица").percent,null,"facial scar without area must remain unresolved");
assert.equal(classifyInjury("Снижение остроты зрения").percent,null,"vision loss without required follow-up data remains unresolved");
console.log("Passed eye, hearing and maxillofacial classifier tests.");

const internalCases=[
 ["Повреждение сонной артерии, отсутствие сосудистой недостаточности","25а",15],
 ["Повреждение бедренной артерии на уровне бедра, сосудистой недостаточности нет","24а-10",10],
 ["Повреждение лучевой артерии на уровне предплечья, сосудистой недостаточности нет","24а-5",5],
 ["Повреждение бедренной артерии, сосудистая недостаточность через 3 месяца","24б",25],
 ["Потеря части языка более 1 см, менее одной трети","28а",5],
 ["Потеря одной трети языка","28б",20],
 ["Травматическое повреждение печени, непрерывное стационарное и амбулаторное лечение 14 дней","29а",5],
 ["Травматическое повреждение желудка, кишечника и селезёнки","29б",10],
 ["Повреждение кишечника, спаечная болезнь через 3 месяца","29г",25],
 ["Повреждение селезёнки, удаление селезёнки","29ж",30],
 ["Подкапсульный разрыв почки","32а",5],
 ["Острая почечная недостаточность после травмы почки","32б",20],
 ["Удаление части почки после травмы","32в",30],
 ["Удаление почки после травмы","32д",45],
 ["Удаление одного яичника после травмы","33а",10],
 ["Удаление матки после травмы","33в",40]
];
for(const [input,code,pct] of internalCases){const r=classifyInjury(input);assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}
assert.equal(classifyInjury("Травматическое повреждение печени").percent,null,"digestive injury without organ count/treatment duration remains unresolved");
assert.equal(classifyInjury("Повреждение сонной артерии").percent,null,"major vessel injury without documented late outcome remains unresolved");
assert.equal(classifyInjury("Разрыв почки").percent,null,"renal injury without exact injury type remains unresolved");
console.log("Passed cardiovascular, digestive and urinary/reproductive classifier tests.\n");

const additionalInternalCases=[
 ["Ушиб почки","32а",5],
 ["Повреждение брюшной полости, лапаротомия","30в",7],
 ["Операция на наружных половых органах после травмы","34б",5],
 ["Прерывание беременности вследствие травмы при сроке 10 недель","35а",30],
 ["Прерывание беременности вследствие травмы при сроке 20 недель","35б",50]
];
for(const [input,code,pct] of additionalInternalCases){const r=classifyInjury(input);assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}
assert.equal(classifyInjury("Прерывание беременности вследствие травмы").percent,null,"pregnancy termination without gestational age remains unresolved");
console.log("Passed additional abdominal, renal, genital surgery and pregnancy tests.\n");


const reportedDiagnosis="Закрытый перелом эпифиза правой плечевой кости. Перелом вертлужной впадины справа. Ушиб мягких тканей правой щечной области.";
const reported=analyzeCombinedInjuries(reportedDiagnosis);
assert.equal(reported.injuries.length,3,"sentences in one diagnosis field must be separated into three injuries");
assert.equal(reported.injuries[0].candidate,null,"humeral epiphysis must remain unresolved until proximal/distal level and fracture type are clarified");
assert.equal(reported.injuries[0].region,"humerus_epiphysis");
assert.equal(reported.injuries[1].candidate,"59г","acetabular fracture must be recognized as a pelvic bone fracture");
assert.equal(reported.injuries[1].percent,7);
assert.equal(reported.injuries[2].candidate,"43","cheek soft-tissue contusion must be classified under point 43");
assert.equal(reported.injuries[2].percent,0.05);
assert.equal(reported.sumStatus,"blocked","unresolved humeral epiphysis must block combined calculation");
console.log("Passed reported multi-injury diagnosis regression test.");


// Regression coverage for other common combined-injury input formats and point grouping.
const sentenceSeparated=analyzeCombinedInjuries("Перелом одной лучевой кости диафиза предплечья. Ушиб мягких тканей лица.");
assert.equal(sentenceSeparated.injuries.length,2,"period-separated injuries are both retained");
assert.equal(sentenceSeparated.sumStatus,"conditional");
const lineSeparated=analyzeCombinedInjuries("Перелом наружной лодыжки\nПерелом одной плюсневой кости");
assert.equal(lineSeparated.injuries.length,2,"newline-separated injuries are both retained");
assert.equal(lineSeparated.sumStatus,"conditional");
const bulletSeparated=analyzeCombinedInjuries("• Перелом наружной лодыжки • Ушиб мягких тканей лица");
assert.equal(bulletSeparated.injuries.length,2,"bullet-separated injuries are both retained");
assert.equal(bulletSeparated.sumStatus,"conditional");
const decimalArea=analyzeCombinedInjuries("Ожог поверхности тела 0.5%");
assert.equal(decimalArea.injuries.length,1,"decimal values must not be split at the decimal point");
const samePointDifferentSubitems=analyzeCombinedInjuries("Повреждение лучевой артерии на уровне предплечья, сосудистой недостаточности нет. Повреждение бедренной артерии на уровне бедра, сосудистой недостаточности нет.");
assert.equal(samePointDifferentSubitems.sumStatus,"blocked","different subitems of the same numbered point must not be automatically summed");
const samePointDistinctInjuries=analyzeCombinedInjuries("Перелом наружной лодыжки. Перелом внутренней лодыжки.");
assert.equal(samePointDistinctInjuries.injuries.length,2,"different injury descriptions under one point must not be silently deduplicated");
assert.equal(samePointDistinctInjuries.sumStatus,"blocked","separate injuries under the same point must block automatic summation");
const duplicateSameText=analyzeCombinedInjuries("Перелом наружной лодыжки. Перелом наружной лодыжки.");
assert.equal(duplicateSameText.injuries.length,1,"an exact repeated text is still deduplicated");
console.log("Passed multi-format splitting, decimal and same-point safeguards.");

const commaModifier=analyzeCombinedInjuries("Перелом наружной лодыжки, со смещением отломков");
assert.equal(commaModifier.injuries.length,1,"commas inside a single injury description do not split it");
console.log("Passed comma-boundary regression tests.");


// Regression coverage for common ways multiple diagnoses are pasted into one field.
const commaSeparated=analyzeCombinedInjuries("Перелом вертлужной впадины справа, ушиб мягких тканей правой щечной области");
assert.equal(commaSeparated.injuries.length,2,"comma before a new injury type separates independent diagnoses");
assert.equal(commaSeparated.injuries[0].candidate,"59г");
assert.equal(commaSeparated.injuries[1].candidate,"43");
const numbered=analyzeCombinedInjuries("1. Перелом диафиза одной лучевой кости предплечья\n2. Перелом одной пястной кости");
assert.equal(numbered.injuries.length,2,"numbered list entries are separated");
assert.equal(numbered.injuries[0].candidate,"54б");
assert.equal(numbered.injuries[1].candidate,"56б");
const commaFractures=analyzeCombinedInjuries("Перелом диафиза одной лучевой кости предплечья, перелом вертлужной впадины справа");
assert.equal(commaFractures.injuries.length,2,"comma separates separately localized fractures");
assert.equal(commaFractures.injuries[0].candidate,"54б");
assert.equal(commaFractures.injuries[1].candidate,"59г");
const modifierComma=analyzeCombinedInjuries("Закрытый перелом диафиза лучевой кости предплечья, перелом одной кости");
assert.equal(modifierComma.injuries.length,1,"comma followed by a generic fracture qualifier must not split one diagnosis");
assert.equal(modifierComma.sumStatus,"single_injury");
const unknownMixedComma=analyzeCombinedInjuries("Перелом одной пястной кости, повреждение неустановленной области тела");
assert.equal(unknownMixedComma.injuries.length,2,"unrecognized comma-separated text is preserved");
assert.equal(unknownMixedComma.sumStatus,"blocked","unrecognized comma-separated fragment blocks summation");
console.log("Passed comma-separated, numbered-list and unresolved-fragment regression tests.");

const bulletList=analyzeCombinedInjuries("- Перелом диафиза одной лучевой кости предплечья\n- Перелом одной пястной кости");
assert.equal(bulletList.injuries.length,2,"dash bullet list entries are separated");
assert.equal(bulletList.injuries[0].candidate,"54б");
assert.equal(bulletList.injuries[1].candidate,"56б");
console.log("Passed dash-bullet list regression test.");

const softCases=[
["Ожог I степени туловища площадью 3% поверхности тела","36а",5],
["Ожог II степени туловища площадью 7% поверхности тела","36б",10],
["Обморожение I степени конечностей площадью 12% поверхности тела","36в",15],
["Ожог III степени туловища площадью 1.5% поверхности тела","37а",10],
["Ожог IV степени конечности площадью 0.5% поверхности тела","37а",10],
["Ожог III степени туловища площадью 3% поверхности тела","37б",15],
["Ожог III степени туловища площадью 5% поверхности тела","37в",20],
["Ожог III степени туловища площадью 8% поверхности тела","37г",30],
["Ожог III степени туловища площадью 12% поверхности тела","37д",40],
["Ожог II степени лица площадью 1% поверхности тела","38",3],
["Ожог III степени лица площадью 1.5% поверхности тела","39а",10],
["Ожог IV степени лица площадью 0.5% поверхности тела","39а",10],
["Ожог III степени лица площадью 3% поверхности тела","39б",15],
["Ожог III степени лица площадью 5% поверхности тела","39в",20],
["Ожог III степени лица площадью 8% поверхности тела","39г",30],
["Ожог III степени лица площадью 12% поверхности тела","39д",40],
["Ранение мягких тканей туловища с образованием рубца общей площадью 8 кв. см","40а",5],
["Разрыв мягких тканей конечности с образованием рубцов общей площадью 15 кв. см","40б",10],
["Ранение мягких тканей туловища с образованием рубца общей площадью 30 кв. см","40в",25],
["Ранение мягких тканей конечности с образованием рубца общей площадью 60 кв. см","40г",50],
["Ушиб печени","43(1)",5],
["Ушиб мягких тканей правой щеки","43",0.05]
];
for(const [input,code,pct] of softCases){const r=classifyInjury(input);assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}
assert.equal(classifyInjury("Ожог туловища").percent,null);
assert.equal(classifyInjury("Ожог I степени туловища площадью 2% поверхности тела").percent,null);
assert.equal(classifyInjury("Ожог IV степени туловища площадью 0.2% поверхности тела").percent,null);
assert.equal(classifyInjury("Рубец туловища").percent,null);
console.log("Passed burns, frostbite, scars, internal-organ contusion and soft-tissue tests.");

assert.equal(classifyInjury("Ожог IV степени туловища площадью 1.5% поверхности тела").percent,null,"point 37 does not allow assigning the III-degree 1–2% interval to IV-degree burns");
assert.equal(classifyInjury("Ожог III–IV степени туловища площадью 1.5% поверхности тела").percent,null,"combined III–IV degree wording must be clarified");
console.log("Passed IV-degree threshold and mixed-grade safeguards.");

const musculoskeletalCases=[
 ["Полный разрыв одного ахиллова сухожилия стопы, показано оперативное лечение","44а",5],
 ["Полный разрыв двух сухожилий кисти, рекомендовано оперативное лечение","44б",7],
 ["Полный разрыв одной мышцы плеча, показано оперативное лечение","44в",10],
 ["Полный разрыв трех сухожилий стопы, показано оперативное лечение","44г",10],
 ["Полный разрыв трех сухожилий предплечья, показано оперативное лечение","44д",12],
 ["Полный разрыв трех мышц бедра, показано оперативное лечение","44е",15],
 ["Изолированный отрыв костного фрагмента ключицы","50а",4],
 ["Эпифизеолиз ключицы","50б",5],
 ["Перелом ключицы, разрыв одного сочленения с вывихом ключицы","50в",7],
 ["Перелом двух костей: ключицы и лопатки","50г",12],
 ["Двойной перелом ключицы","50г",12],
 ["Перелом ключицы и разрыв двух сочленений","50г",12]
];
for(const [input,code,pct] of musculoskeletalCases){const r=classifyInjury(input);assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}
assert.equal(classifyInjury("Частичный разрыв ахиллова сухожилия, операция").percent,null,"partial tendon tear must not qualify under point 44");
assert.equal(classifyInjury("Полный разрыв ахиллова сухожилия стопы").percent,null,"point 44 requires operative indication");
assert.equal(classifyInjury("Полный разрыв сухожилий стопы, показано оперативное лечение").percent,null,"number of tendons must be established");
assert.equal(classifyInjury("Полный разрыв одной мышцы стопы, показано оперативное лечение").candidate,null,"point 44 foot subpoints cover tendons, not muscles");
assert.equal(classifyInjury("Полный разрыв трех мышц стопы, показано оперативное лечение").candidate,null,"three foot muscles must not be classified as three tendons");
assert.equal(classifyInjury("Полный разрыв трех сухожилий стопы, показано оперативное лечение").candidate,"44г","three foot tendons qualify under point 44г");
assert.equal(classifyInjury("Перелом ключицы").percent,null,"isolated clavicle fracture requires correct point 50 subtype facts");
assert.equal(classifyInjury("Перелом ключицы и вывих пальца кисти").candidate,null,"a dislocation of another body part must not complete point 50г");
assert.equal(classifyInjury("Перелом ключицы и повреждение двух сочленений без разрыва").candidate,null,"point 50г requires rupture of two articulations");
console.log("Passed points 44 and 50 muscle/tendon and clavicle/scapula tests.");
