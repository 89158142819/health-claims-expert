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
