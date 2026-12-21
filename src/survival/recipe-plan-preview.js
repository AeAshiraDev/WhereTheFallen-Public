// A read-only shopping list, not a crafting transaction. Stock is used only once.
export function planRecipeInputs(recipe,want,stock,recipes,planks){
  const supplies=new Map(),steps=new Map(),missing=new Map();
  for(const s of stock)if(s)supplies.set(s.id,(supplies.get(s.id)??0)+s.count);
  const batches=Math.ceil(Math.min(9999,Math.max(1,Math.floor(want)||1))/recipe.count);
  let budget=160,limited=false;
  function take(id,n){
    const have=Math.min(n,supplies.get(id)??0);supplies.set(id,(supplies.get(id)??0)-have);return n-have;
  }
  function materials(recipe,batches,chain){
    const need=new Map();
    for(const row of recipe.rows)for(const id of row)if(id!=='.')need.set(id,(need.get(id)??0)+batches);
    for(const [id,n] of need)if(id!=='plank')requireItem(id,n,chain);
    if(need.has('plank'))requireItem('plank',need.get('plank'),chain);
  }
  const rawScore=r=>r.rows.flat().filter(id=>id!=='.').reduce((n,id)=>n+(id==='plank'?planks.reduce((a,p)=>a+(supplies.get(p)??0),0):supplies.get(id)??0),0);
  const choices=id=>id==='plank'?planks.flatMap(r=>recipes.get(r)??[]):recipes.get(id)??[];
  function requireItem(id,n,chain){
    if(id==='plank'){for(const p of planks)if(n)n=take(p,n);}else n=take(id,n);
    if(!n)return;
    const candidate=choices(id).filter(r=>r.count>0&&!r.recovery&&!r.refinish&&!chain.has(r.id))
      .sort((a,b)=>rawScore(b)-rawScore(a))[0];
    if(!candidate||chain.size>=7||--budget<0){
      limited||=!!candidate;
      missing.set(id,(missing.get(id)??0)+n);return;
    }
    const crafts=Math.ceil(n/candidate.count),quantity=crafts*candidate.count;
    materials(candidate,crafts,new Set([...chain,candidate.id]));
    steps.set(candidate.id,(steps.get(candidate.id)??0)+quantity);
    supplies.set(candidate.id,(supplies.get(candidate.id)??0)+quantity-n);
  }
  materials(recipe,batches,new Set([recipe.id]));
  return {batches,total:batches*recipe.count,steps:[...steps],missing:[...missing],limited};
}
