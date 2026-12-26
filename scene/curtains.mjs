// The panel pivots sit at the two ends of each rod.
export function createCurtains(windows){
 const targets=windows.map(()=>false),positions=windows.map(()=>0)
 return {
  toggle(index){
   const shut=index===undefined?!targets.every(Boolean):!targets[index]
   if(index===undefined)targets.fill(shut)
   else targets[index]=shut
   return shut
  },
  reset(){targets.fill(false)},
  get pressed(){return targets.every(Boolean)?'true':targets.some(Boolean)?'mixed':'false'},
  get closed(){return (positions[0]+positions[1])/2},
  step(dt){
   let changed=false
   windows.forEach((panels,i)=>{
    const d=Number(targets[i])-positions[i]
    if(!d)return
    changed=true
    const u=positions[i]+=Math.sign(d)*Math.min(Math.abs(d),dt/1.08)
    for(const panel of panels)panel.scale.x=.30+.70*u*u*(3-2*u)
   })
   return changed
  }
 }
}
