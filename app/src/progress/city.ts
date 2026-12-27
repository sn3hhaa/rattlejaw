type Story={cores:string[],items:string[]}
type Save={version:1,revision:number,story:Story,profile:Record<string,unknown>}
const key='neondino.save'
const list=(a:unknown):a is string[]=>Array.isArray(a)&&a.every(s=>typeof s==='string')
export class Progress {
  data:Save={version:1,revision:0,story:{cores:[],items:[]},profile:{}}
  temporary=false
  constructor(private store:Pick<Storage,'getItem'|'setItem'>){
    try{
      const raw=store.getItem(key)
      if(raw!==null){
        const s=JSON.parse(raw)
        if(s.version!==1||!Number.isSafeInteger(s.revision)||!list(s.story?.items)||!list(s.story?.cores))throw Error()
        this.data=s
      }
    }catch{this.temporary=true}
  }
  has(id:string){return this.data.story.items.includes(id)||this.data.story.cores.includes(id)}
  award(id:string,kind:'items'|'cores'){
    if(this.has(id))return false
    this.data.story[kind].push(id);this.data.story[kind].sort();this.data.revision++
    if(!this.temporary)try{this.store.setItem(key,JSON.stringify(this.data))}catch{this.temporary=true}
    return true
  }
}
