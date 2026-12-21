const aliases={iron:'เหล็ก',coal:'ถ่าน',charcoal:'ถ่าน',wood:'ไม้',oak:'ไม้ โอ๊ก',planks:'ไม้ แผ่นไม้',log:'ไม้ ท่อนไม้',stick:'ไม้ แท่งไม้',stone:'หิน',cobble:'หิน',dirt:'ดิน',sand:'ทราย',seed:'เมล็ด',berry:'เบอร์รี่',torch:'คบเพลิง',ingot:'แท่ง',ore:'แร่',chest:'หีบ',sword:'ดาบ',pickaxe:'อีเต้อ',axe:'ขวาน'};
export function findNearbyStock(chests,read,describe,query){
  const terms=query.trim().toLowerCase().split(/\s+/u).filter(Boolean);
  if(!terms.length)return {total:0,rows:[]};
  const rows=[],seen=new Set();let total=0;
  for(const chest of chests){
    if(seen.has(chest.id))continue;seen.add(chest.id);
    const matches=new Map();
    for(const stack of read(chest.id)){
      if(!stack)continue;
      const parts=stack.id.split('_');
      const label=(describe(stack.id)+' '+parts.join(' ')+' '+parts.map(p=>aliases[p]??'').join(' ')).toLowerCase();
      if(!terms.every(q=>label.includes(q)))continue;
      matches.set(stack.id,(matches.get(stack.id)??0)+stack.count);total+=stack.count;
    }
    if(matches.size)rows.push({...chest,items:[...matches].map(([id,count])=>({id,count}))});
  }
  return {total,rows};
}