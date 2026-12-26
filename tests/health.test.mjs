import {test} from "node:test";
import assert from "node:assert/strict";
import {healthState,healthLanguage,HEALTH_LABELS,cleanPreset,defaultPreset,presetsToSave,presetProblem,stateRanges,newState,outlineFor} from "../scripts/health.mjs";
import {LANGUAGES,hasTranslation} from "../scripts/i18n.mjs";
const actor=(value,max=100,extra={})=>({type:"npc",hasPlayerOwner:false,statuses:new Set(),...extra,system:{attributes:{hp:{value,max,effectiveMax:max,...extra.hp},death:extra.death},traits:extra.traits}});
const label=(...a)=>healthState(actor(...a))?.name;
test("faixas de vida",()=>{
  assert.equal(label(100),"Ileso");
  for(const v of [99,51])assert.equal(label(v),"Levemente ferido");
  for(const v of [50,26])assert.equal(label(v),"Ferido");
  for(const v of [25,1])assert.equal(label(v),"Gravemente ferido");
  assert.equal(label(1,1000),"Gravemente ferido");assert.equal(label(9999,10000),"Levemente ferido");
});
test("0 PV segue a regra do dnd5e",()=>{
  assert.equal(label(0),"Morto");
  assert.equal(label(0,30,{type:"character",hasPlayerOwner:true}),"Inconsciente");
  assert.equal(label(0,30,{type:"character",death:{failure:3}}),"Morto");
  assert.equal(label(0,30,{traits:{important:true}}),"Inconsciente");
  assert.equal(label(0,30,{hasPlayerOwner:true}),"Inconsciente");
});
test("marcado como morto ou derrotado vence os PV",()=>{
  assert.equal(label(50,100,{statuses:new Set(["dead"])}),"Morto");
  assert.equal(healthState(actor(50),{defeated:true}).name,"Morto");
});
test("PV temporários não contam e o máximo efetivo conta",()=>{
  assert.equal(label(50,100,{hp:{temp:80}}),"Ferido");
  assert.equal(label(50,100,{hp:{effectiveMax:50}}),"Ileso");
});
test("veículos usam textos próprios; sem PV não há texto",()=>{
  assert.equal(label(100,100,{type:"vehicle"}),"Intacto");assert.equal(label(0,100,{type:"vehicle"}),"Destruído");
  for(const a of [null,{},{type:"group",system:{}},actor(0,0),actor(null,null),actor(null,10)])assert.equal(healthState(a),null);
});
test("todos os estados têm tradução nos 7 idiomas",()=>{for(const k of HEALTH_LABELS)for(const l of Object.keys(LANGUAGES))assert.ok(hasTranslation(k,l),k+" "+l);});
test("idioma do estado: escolha do módulo ou idioma do Foundry",()=>{
  const supported=Object.keys(LANGUAGES),f=(chosen,explicit,foundry)=>healthLanguage({chosen,explicit,foundry,supported});
  assert.equal(f("en",false,"pt-BR"),"pt-BR");assert.equal(f("en",true,"pt-BR"),"en");assert.equal(f("de",false,"pt-BR"),"de");
  assert.equal(f("en",false,"ja"),"en");assert.equal(f("en",false,"pt"),"pt-BR");
});
const S=(percent,name,color="#112233")=>({percent,name,color});
test("tabela personalizada: menos ou mais estados",()=>{
  const two=cleanPreset({states:[S(50,"Mal"),S(100,"Bem")]},"npc"),at=(v,preset)=>healthState(actor(v),{preset}).name;
  assert.equal(at(100,two),"Bem");assert.equal(at(51,two),"Bem");assert.equal(at(50,two),"Mal");assert.equal(at(1,two),"Mal");assert.equal(at(0,two),"Morto");
  const ten=cleanPreset({states:Array.from({length:10},(_,i)=>S((i+1)*10,"E"+(i+1)))},"npc");
  assert.equal(at(100,ten),"E10");assert.equal(at(71,ten),"E8");assert.equal(at(1,ten),"E1");
  assert.equal(at(90,cleanPreset({states:[S(60,"Topo"),S(20,"Baixo")]},"npc")),"Topo");
});
test("dados inválidos não quebram a tabela",()=>{
  for(const raw of [null,5,"x",{},{states:"x"},{states:[]},{states:[null,S(0,"a"),S(500,"b"),S(50,"  ")]}])assert.deepEqual(cleanPreset(raw,"vehicle"),defaultPreset("vehicle"));
  assert.deepEqual(cleanPreset({states:[S(50,"A","red"),S(50,"B")]},"npc").states,[S(50,"A","#ffffff")]);
});
test("só o que mudou é gravado",()=>{
  const draft={character:defaultPreset("character"),npc:defaultPreset("npc")};draft.npc.dead.name="Abatido";
  assert.deepEqual(Object.keys(presetsToSave(draft)),["npc"]);
});
test("validação, faixas e novo estado",()=>{
  const p=defaultPreset("npc");assert.equal(presetProblem(p),null);
  assert.deepEqual(stateRanges(p.states),[{from:100,to:100},{from:51,to:99},{from:26,to:50},{from:1,to:25}]);
  assert.equal(newState(p.states,"x").percent,75);
  for(const percent of [NaN,0,101,12.5,99]){const q=defaultPreset("npc");q.states[0].percent=percent;assert.equal(presetProblem(q).field,"percent",percent);}
  p.dead.name=" ";assert.deepEqual([presetProblem(p).row,presetProblem(p).field],["dead","name"]);
  const states=[S(100,"a")];while(states.length<20)states.push(newState(states,"n"));assert.equal(new Set(states.map(s=>s.percent)).size,20);
});
test("contorno acompanha a cor",()=>{assert.equal(outlineFor("#000000"),"#f2f2f2");assert.equal(outlineFor("#e0524f"),"#111111");});
