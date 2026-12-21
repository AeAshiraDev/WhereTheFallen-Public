// A vault landmark that reveals a field recording when held in echo light.
export const ARCHIVE='echo_archive';
export const ARCHIVE_NAME='Echo Archive';
const recordings=[
  {title:'The Shape of a Shadow',text:'We waited inside the moving shadow until it stopped noticing us. Only then did the altar beside the stairs answer.'},
  {title:'Three Notes in Stone',text:'The buried console kept its own order. Each survey crew listened first, then touched the three symbols as they heard them.'},
  {title:'Fault Lines',text:'The lantern shows where stone is fractured, but only on a surface it can see. A blank wall may yet have another side.'},
  {title:'Along the Floor',text:'The camp bunk remembers where we slept. When a tunnel twists out of sight, the journal can trace a way back without moving our feet.'},
  {title:'Relief Crew',text:'There were three of us at the entrance. The map made room for a fourth mark that none of us remembered drawing.'},
  {title:'The Other Shift',text:'I heard picks behind the sealed stone again. They stopped exactly when we did.'}
];
export const ARCHIVE_RECORD_COUNT=recordings.length;
export function archiveRecording(x,y,z){
  return recordings[((Math.imul(x,6745063)^Math.imul(z,2317933)^Math.imul(y,1360939))>>>0)%recordings.length];
}
export function archiveAt(s,x,y,z){return s?.kind==='vault'&&s.x===x&&s.y===y&&s.z===z;}
export function stampArchive(s,put){
  if(s?.kind!=='vault')return;
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
    put(u,-1,v,Math.abs(u)===2||Math.abs(v)===2?'slate':'calcite');
    for(const h of [0,1,2])put(u,h,v,null);
  }
  for(const [u,v] of [[-2,-2],[-2,2],[2,-2],[2,2]])put(u,-1,v,'witchglass_ice');
  put(0,0,0,ARCHIVE);
}
export function drawArchive(g,glow=false){
  const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  if(!glow){
    px(0,0,16,16,'#253044');px(1,1,14,14,'#3c5970');px(2,2,12,12,'#182739');
    for(let i=0;i<36;i++)px(2+i*17%12,2+i*7%12,1,1,i%4===0?'#304359':'#21344a');
    for(const [x,y] of [[2,2],[13,2],[2,13],[13,13]])px(x,y,1,1,'#9ca8ae');
    px(4,4,8,9,'#405a79');px(5,3,6,10,'#405a79');px(5,4,6,8,'#1b354d');
  }
  const c=glow?'#589fba':'#b9ebff';
  for(const a of [[6,4,4,1],[5,5,1,6],[10,5,1,6],[6,11,4,1],[7,6,2,2],[7,9,2,1]])px(...a,c);
  return true;
}
