import {cleanPreset,defaultPreset,presetsToSave,presetProblem,stateRanges,newState,HEALTH_LABELS,MAX_STATES} from "./health.mjs";

/** Janela em que o mestre edita os estados de vida de cada tipo de ficha. Nada é gravado antes de Salvar. */
export function defineHealthEditor({Base,ID,tr,actorTypes,read,save}){
  const show=name=>HEALTH_LABELS.includes(name)?tr(name):name;
  // Nome igual ao de fábrica volta à chave original, para continuar traduzido em cada idioma.
  const store=text=>HEALTH_LABELS.find(k=>tr(k)===text.trim())??text;
  return class HealthEditor extends Base {
    static DEFAULT_OPTIONS={id:"api-health-states",window:{title:"Party Inspector",resizable:true},position:{width:640,height:700},classes:["api-window","api-config","api-health-window"]};
    static PARTS={main:{template:"modules/"+ID+"/templates/health-states.hbs",scrollable:[".api-fields-scroll"]}};
    get title(){return "Party Inspector — "+tr("Estados de vida");}
    get preset(){return this.draft[this.type];}
    async _prepareContext(){
      const types=actorTypes();
      if(!this.draft){
        const saved=read()??{};
        this.draft=Object.fromEntries(types.map(t=>[t.id,cleanPreset(saved[t.id],t.id)]));
      }
      if(!this.draft[this.type])this.type=types[0].id;
      const {states,unconscious,dead}=this.preset;
      return {
        types:types.map(t=>({...t,active:t.id===this.type})),others:types.filter(t=>t.id!==this.type),
        states:states.map((s,index)=>({...s,index,name:show(s.name)})),single:states.length<=1,full:states.length>=MAX_STATES,
        zero:[...(this.type==="vehicle"?[]:[{row:"unconscious",hint:tr("Caído com 0 PV"),color:unconscious.color,name:show(unconscious.name)}]),{row:"dead",hint:tr("Morto ou derrotado"),color:dead.color,name:show(dead.name)}]
      };
    }
    _onRender(context,options){
      super._onRender(context,options);
      const root=this.root=this.element.querySelector(".api-health-editor");
      root.addEventListener("input",event=>{
        const {field}=event.target.dataset,row=event.target.closest("[data-row]")?.dataset.row;
        if(!field||row===undefined)return;
        const state=this.preset[row]??this.preset.states[row];
        const value=event.target.value;
        state[field]=field==="percent"?(value.trim()===""?NaN:Number(value)):field==="name"?store(value):value;
        event.target.classList.remove("api-invalid");
        this.#preview();
      });
      root.querySelector("[data-copy]").addEventListener("change",event=>{
        const from=this.draft[event.target.value];
        if(!from)return;
        this.draft[this.type]=structuredClone(from);
        this.#redraw();
      });
      root.addEventListener("click",event=>{
        const button=event.target.closest("button");
        if(!button)return;
        const data=button.dataset;
        if("type" in data){this.type=data.type;this.#redraw();}
        else if("add" in data)this.#add();
        else if("removeState" in data){this.preset.states.splice(Number(button.closest("[data-row]").dataset.row),1);this.#redraw();}
        else if("reset" in data){this.draft[this.type]=defaultPreset(this.type);this.#redraw();}
        else if("save" in data)this.#save();
      });
      this.#preview();
    }
    _onClose(options){super._onClose?.(options);this.draft=null;}
    async #redraw(){
      this.preset.states.sort((a,b)=>(b.percent||0)-(a.percent||0));
      await this.render();
    }
    async #add(){
      const state=newState(this.preset.states,tr("Novo estado"));
      this.preset.states.push(state);
      await this.#redraw();
      const input=this.#field(this.preset.states.indexOf(state),"name");
      input?.focus();input?.select();
    }
    #field(row,field){return this.root.querySelector(`[data-row="${row}"] [data-field="${field}"]`);}
    /** Atualiza as faixas e a barra sem redesenhar a janela, para não tirar o cursor do campo. */
    #preview(){
      const {states}=this.preset,ranges=stateRanges(states);
      for(const [i,range] of ranges.entries())this.root.querySelector(`[data-row="${i}"] [data-range]`).textContent=!range?"—":range.from===range.to?range.to+"%":range.from+"–"+range.to+"%";
      const bar=this.root.querySelector("[data-bar]");
      bar.replaceChildren(...states.map((s,i)=>({s,range:ranges[i]})).filter(x=>x.range).sort((a,b)=>a.range.from-b.range.from).map(({s,range})=>{
        const part=document.createElement("span");
        part.style.flexGrow=range.to-range.from+1;part.style.background=s.color;part.title=show(s.name)+" · "+range.from+"–"+range.to+"%";
        return part;
      }));
    }
    async #save(){
      for(const {id} of actorTypes()){
        const problem=presetProblem(this.draft[id]);
        if(!problem)continue;
        if(this.type!==id){this.type=id;await this.render();}
        const input=this.#field(problem.row,problem.field);
        input?.classList.add("api-invalid");input?.focus();
        ui.notifications.warn("Party Inspector: "+tr(problem.message));
        return;
      }
      // Mantém tabelas de tipos de ficha que não existem neste momento (ex.: módulo desativado).
      const kept=Object.fromEntries(Object.entries(read()??{}).filter(([type])=>!this.draft[type]));
      await save({...kept,...presetsToSave(this.draft)});
      ui.notifications.info("Party Inspector: "+tr("Estados de vida salvos."));
      this.close();
    }
  };
}
