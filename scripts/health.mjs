// Estado de vida exibido sobre o token ao passar o mouse.
// Inspirado no comportamento do Health Estimate (Matheus Clemente, MIT); código próprio.

const CREATURE={
  states:[{percent:100,name:"Ileso",color:"#6fdcb0"},{percent:99,name:"Levemente ferido",color:"#c3d968"},{percent:50,name:"Ferido",color:"#f0bd4e"},{percent:25,name:"Gravemente ferido",color:"#f58a4b"}],
  unconscious:{name:"Inconsciente",color:"#c9bfe0"},dead:{name:"Morto",color:"#e0524f"}
};
const VEHICLE={
  states:[{percent:100,name:"Intacto",color:"#6fdcb0"},{percent:99,name:"Levemente danificado",color:"#c3d968"},{percent:50,name:"Danificado",color:"#f0bd4e"},{percent:25,name:"Gravemente danificado",color:"#f58a4b"}],
  unconscious:{name:"Destruído",color:"#e0524f"},dead:{name:"Destruído",color:"#e0524f"}
};
/** Fichas sem PV próprios. */
export const IGNORED_TYPES=Object.freeze(["base","group","encounter"]);
export const MAX_STATES=20;
export const HEALTH_LABELS=[...new Set([CREATURE,VEHICLE].flatMap(p=>[...p.states,p.unconscious,p.dead]).map(s=>s.name))];
export const defaultPreset=type=>structuredClone(type==="vehicle"?VEHICLE:CREATURE);
const isColor=c=>/^#[0-9a-f]{6}$/i.test(c??"");
const isPercent=n=>Number.isInteger(n)&&n>=1&&n<=100;
const byPercent=(a,b)=>b.percent-a.percent;

/** Transforma o que foi salvo numa tabela segura; o que estiver inválido volta ao padrão do tipo de ficha. */
export function cleanPreset(raw,type){
  const base=defaultPreset(type);
  if(!raw||typeof raw!=="object")return base;
  const seen=new Set();
  const states=(Array.isArray(raw.states)?raw.states:[]).map(s=>({percent:Math.round(Number(s?.percent)),name:String(s?.name??"").trim(),color:isColor(s?.color)?s.color.toLowerCase():"#ffffff"}))
    .filter(s=>s.name&&isPercent(s.percent)&&!seen.has(s.percent)&&seen.add(s.percent)).sort(byPercent).slice(0,MAX_STATES);
  const single=key=>({name:String(raw[key]?.name??"").trim()||base[key].name,color:isColor(raw[key]?.color)?raw[key].color.toLowerCase():base[key].color});
  return {states:states.length?states:base.states,unconscious:single("unconscious"),dead:single("dead")};
}
/** Guarda só as tabelas alteradas; as demais continuam seguindo o padrão do módulo. */
export function presetsToSave(draft){
  return Object.fromEntries(Object.entries(draft).map(([type,p])=>[type,cleanPreset(p,type)]).filter(([type,p])=>JSON.stringify(p)!==JSON.stringify(defaultPreset(type))));
}
/** Primeiro problema da tabela, ou null. `row` é o índice em states, "unconscious" ou "dead". */
export function presetProblem(preset){
  const seen=new Set();
  for(const [row,s] of preset.states.entries()){
    if(!String(s.name??"").trim())return {row,field:"name",message:"Dê um nome a todos os estados."};
    if(!isPercent(s.percent))return {row,field:"percent",message:"A porcentagem precisa ser um número inteiro de 1 a 100."};
    if(seen.has(s.percent))return {row,field:"percent",message:"Dois estados não podem ter a mesma porcentagem."};
    seen.add(s.percent);
  }
  for(const row of ["unconscious","dead"])if(!String(preset[row].name??"").trim())return {row,field:"name",message:"Dê um nome a todos os estados."};
  return null;
}
/** Faixa coberta por cada estado, na ordem recebida. O estado mais alto sempre vai até 100%. */
export function stateRanges(states){
  const sorted=states.filter(s=>isPercent(s.percent)).sort(byPercent);
  return states.map(s=>{
    const i=sorted.indexOf(s);
    if(i<0||sorted.some(o=>o!==s&&o.percent===s.percent))return null;
    return {from:(sorted[i+1]?.percent??0)+1,to:i===0?100:s.percent};
  });
}
/** Cria um estado no meio da maior faixa livre. */
export function newState(states,name){
  const range=stateRanges(states).filter(Boolean).sort((a,b)=>(b.to-b.from)-(a.to-a.from))[0]??{from:1,to:100};
  const used=new Set(states.map(s=>s.percent));
  let percent=Math.floor((range.from+range.to)/2);
  if(used.has(percent))percent=Array.from({length:100},(_,i)=>i+1).find(n=>!used.has(n));
  return {percent,name,color:"#ffffff"};
}

/**
 * Calcula o estado de vida de um ator de D&D5e.
 * PV temporários não contam, e a cor segue a faixa (não a porcentagem), para não revelar os PV exatos.
 * @returns {{name:string,color:string}|null} null quando a ficha não tem PV utilizáveis.
 */
export function healthState(actor,{defeated=false,preset}={}){
  if(!actor||IGNORED_TYPES.includes(actor.type))return null;
  const system=actor.system??{},hp=system.attributes?.hp;
  if(hp?.value===null||hp?.value===undefined||!(Number(hp.max)>0))return null;
  const value=Number(hp.value),max=Number(hp.effectiveMax??hp.max);
  if(!Number.isFinite(value)||!Number.isFinite(max))return null;
  preset??=defaultPreset(actor.type);
  const pick=({name,color})=>({name,color});
  if(defeated||actor.statuses?.has?.("dead"))return pick(preset.dead);
  if(value<=0||max<=0){
    // Mesma regra do dnd5e: PNJ comum morre em 0; personagem e PNJ importante ficam inconscientes até falhar 3 salvaguardas.
    const savesFailed=Number(system.attributes?.death?.failure)>=3;
    const justDies=actor.type==="vehicle"||(actor.type==="npc"&&!system.traits?.important&&!actor.hasPlayerOwner);
    return pick(justDies||savesFailed?preset.dead:preset.unconscious);
  }
  // Só a vida cheia vale 100%: 199/200 ainda conta como 99%.
  const percent=value>=max?100:Math.min(99,value/max*100);
  return pick(preset.states.findLast(s=>percent<=s.percent)??preset.states[0]);
}
/** Contorno claro para cores escuras, para o texto continuar legível no mapa. */
export function outlineFor(color){
  const [r,g,b]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  return (0.299*r+0.587*g+0.114*b)<70?"#f2f2f2":"#111111";
}

/** Idioma do texto: o escolhido no módulo; sem escolha explícita, o do próprio Foundry. */
export function healthLanguage({chosen,explicit,foundry,supported}){
  if(explicit||(chosen&&chosen!=="en"))return chosen;
  const code=String(foundry??"").toLowerCase();
  return supported.find(l=>l.toLowerCase()===code)??supported.find(l=>l.split("-")[0].toLowerCase()===code.split("-")[0])??"en";
}

/**
 * Desenha o texto como filho do próprio token, então ele acompanha o movimento e some junto com o token.
 * @param {()=>boolean} enabled  Se este usuário deve ver o estado de vida.
 * @param {(name:string)=>string} translate
 * @param {(type:string)=>object} presetFor  Tabela de estados do tipo de ficha.
 */
export class HealthLabels{
  #labels=new WeakMap();
  constructor({enabled,translate,presetFor}){Object.assign(this,{enabled,translate,presetFor});}
  shouldShow(token){
    return this.enabled()&&!!token.actor&&!token.isPreview&&!!(token.hover||canvas.tokens?.highlightObjects)&&token.isVisible&&!token.document.isSecret;
  }
  update(token){
    if(!token||token.destroyed)return;
    let label=this.#labels.get(token);
    // Foundry destrói os filhos do token quando ele é redesenhado.
    if(label&&(label.destroyed||label.parent!==token)){this.#labels.delete(token);label=null;}
    const state=this.shouldShow(token)?healthState(token.actor,{defeated:!!token.combatant?.defeated,preset:this.presetFor(token.actor.type)}):null;
    if(!state){if(label)label.visible=false;return;}
    if(!label){
      label=token.addChild(new PIXI.Text("",this.#style()));
      label.resolution=2;label.anchor.set(0.5,1);label.eventMode="none";
      this.#labels.set(token,label);
    }
    label.text=this.translate(state.name);
    label.style.fill=state.color;
    label.style.stroke=outlineFor(state.color);
    // Fica acima do token e, se houver, acima do texto de elevação.
    const tip=token.tooltip,raised=tip?.visible&&tip.text;
    label.position.set(token.document.getSize().width/2,raised?Math.min(-2,tip.y-tip.height):-2);
    label.visible=true;
  }
  updateAll(){for(const token of canvas?.tokens?.placeables??[])this.update(token);}
  #style(){
    const scale=(canvas.dimensions?.size??100)/100;
    return new PIXI.TextStyle({fontFamily:CONFIG.canvasTextStyle?.fontFamily??"Signika",fontSize:Math.round(24*scale),fontWeight:"bold",fill:"#ffffff",stroke:"#111111",strokeThickness:4*scale,lineJoin:"round",dropShadow:true,dropShadowColor:"#000000",dropShadowBlur:2*scale,dropShadowDistance:0,padding:6*scale});
  }
}
