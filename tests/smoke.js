"use strict";const assert=require("node:assert/strict");const{classifyInjury,analyzeCombinedInjuries}=require("../classifier.js");
const cases=[["Закрытый перелом диафиза лучевой кости предплечья, перелом одной кости","54б",7],["Перелом диафиза лучевой и локтевой костей предплечья","54г",10],["Переломы двух пястных костей","56в",8],["Переломы четырёх пястных костей","56г",12],["Перелом одной пястной кости","56б",4],["Перелом ладьевидной кости запястья","55в",7],["Перелом одной кости запястья, кроме ладьевидной","55б",5],["Переломовывих кисти с переломом двух костей запястья","55д",15],["Переломовывих кисти с переломом трёх костей запястья","55е",20],["Переломовывих кисти","",null],["Привычный вывих плеча","",null],["Перелом лучевой кости","",null],["Перелом плечевой кости, локализация не указана","",null],["Остеосинтез диафиза лучевой кости предплечья","57в",7],["Эндопротезирование плечевого сустава","57г",15],["Удаление инородного тела из мягких тканей кисти","57а",1],["Операция на сухожилии пальца","57б",5],["Ампутация кисти до уровня запястья","58з",35],["Ампутация верхней конечности на уровне предплечья","58и",50],["Ампутация пальца, кроме первого, с потерей фаланги","",null],["Ампутация верхней конечности","",null],["Ампутация пальца","",null]];
for(const [input,code,pct]of cases){const r=classifyInjury(input);if(code){assert.equal(r.candidate,code,input);assert.equal(r.percent,pct,input);}else assert.equal(r.percent??null,null,input);}console.log("Passed "+cases.length+" conservative classifier tests.");
const combined=classifyCombined("Закрытый перелом диафиза лучевой кости предплечья; перелом одной пястной кости");

const multi=analyzeCombinedInjuries("Закрытый перелом диафиза лучевой кости предплечья; перелом одной пястной кости");
assert.equal(multi.injuries.length,2,"two distinct injuries are separated");
assert.equal(multi.sumStatus,"conditional");
assert.equal(multi.candidateTotal,11);
const duplicate=analyzeCombinedInjuries("Перелом диафиза лучевой кости предплечья; Перелом диафиза лучевой кости предплечья");
assert.equal(duplicate.injuries.length,1,"duplicate injury is not counted twice");
assert.equal(duplicate.sumStatus,"single_injury");
const surgeryPair=analyzeCombinedInjuries("Перелом диафиза лучевой кости предплечья; Остеосинтез диафиза лучевой кости предплечья");
assert.equal(surgeryPair.sumStatus,"manual_review","surgery is not automatically added to its injury");
const unresolved=analyzeCombinedInjuries("Перелом плечевой кости, локализация не указана; перелом одной пястной кости");
assert.equal(unresolved.sumStatus,"blocked","unresolved injury blocks summation");
const samePoint=analyzeCombinedInjuries("Перелом диафиза лучевой кости предплечья; Перелом диафиза обеих костей предплечья");
assert.equal(samePoint.sumStatus,"blocked","same normative point cannot be auto-summed");
console.log("Passed combined-injury safeguards.");
