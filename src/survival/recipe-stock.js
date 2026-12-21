// Read-only one-craft projection. Exact ingredients reserve their stock before generic planks.
export function recipeStock(rows,stock,planks){
  const required=new Map(), totals=new Map();
  for(const row of rows)for(const id of row)if(id!=='.')required.set(id,(required.get(id)??0)+1);
  for(const s of stock)if(s)totals.set(s.id,(totals.get(s.id)??0)+s.count);
  return [...required].map(([id,need])=>({id,need,have:id==='plank'
    ?planks.reduce((n,p)=>n+Math.max(0,(totals.get(p)??0)-(required.get(p)??0)),0)
    :(totals.get(id)??0)}));
}
