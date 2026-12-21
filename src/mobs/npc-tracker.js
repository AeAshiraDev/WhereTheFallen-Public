export function companionMark(m,loaded,tracked=null){
  if(m?.role!=='helper')return null;
  const stale=m.restorePending||!loaded(m.x,m.z),p=stale?(m.lastSafe??m):m;
  if(![p.x,p.y,p.z].every(Number.isFinite))return null;
  return {id:m.id,x:p.x,y:p.y,z:p.z,stale:!!stale,selected:m.id===tracked,wait:!!m.wait};
}
export function companionMapStatus(m,mark,player){
  if(mark.stale||Math.hypot(m.x-player.x,m.z-player.z)>220&&!m.portalTrail?.length)return 'away';
  if(m.portalTrail?.length)return 'portal';
  if(m.fetchJob?.carry)return 'returning';
  if(m.fetchJob)return 'fetch';
  if(m.workJob)return m.workJob.kind;
  if(m.goJob)return 'go';
  if(m.blocked==='path'&&!m.wait)return 'blocked';
  return m.wait?'wait':'follow';
}
const mapStatusCopy={wood:['Gathering wood','กำลังหาไม้'],ore:['Mining ore','กำลังหาแร่'],blocked:['Looking for a route','กำลังหาทางอ้อม'],
  follow:['Following','เดินตาม'],wait:['Waiting','ยืนรอ'],go:['Going to marker','ไปจุดที่สั่ง'],
  fetch:['Fetching','ไปเก็บของ'],returning:['Returning with item','กำลังเอาของกลับมา'],
  portal:['Crossing portal','กำลังข้ามประตู'],away:['Out of range','นอกระยะ']
};
export const companionStatusText=(status,thai)=>mapStatusCopy[status]?.[thai?1:0]??'';
export function companionBearing(player,mark){
  const dx=mark.x-player.x,dz=mark.z-player.z,dy=mark.y-player.y;
  const horizontal=Math.hypot(dx,dz),yaw=player.yaw??0;
  const relative=Math.atan2(dx*Math.cos(yaw)+dz*Math.sin(yaw),dx*Math.sin(yaw)-dz*Math.cos(yaw));
  return {distance:Math.round(horizontal),height:Math.round(dy),close:horizontal<1.65&&Math.abs(dy)<1.6,
    rotation:Math.round(relative*36/Math.PI)*5};
}
export function visibleCompanionMarks(rows,view,w,h,caveSlice=null,band=5){
  const out=[];
  for(const row of rows){
    if(caveSlice!==null&&Math.abs(row.y-caveSlice)>Math.max(1,(band-1)/2+1))continue;
    const px=w/2+(row.x-view.x)*view.scale,py=h/2+(row.z-view.z)*view.scale;
    if(px<0||px>w||py<0||py>h)continue;
    out.push({...row,px,py});
  }
  return out;
}

// All coordinates are CSS pixels. This affects labels only, never marker positions.
export function layoutCompanionLabels(rows,width,height,measure,reserved=[]){
  const boxes=reserved.concat(rows.map(({px,py})=>[px-9,py-9,px+9,py+9]));
  const order=[...rows].sort((a,b)=>Number(b.selected)-Number(a.selected)||Number(a.stale)-Number(b.stale)||a.id-b.id);
  const placed=[],max=Math.min(width-22,224),hh=18;
  if(max<26||height<32)return placed;
  for(const row of order){
    let text=row.label+(row.stale?' · '+row.savedLabel:'');
    if(measure(text)>max){
      const chars=[...text];
      while(chars.length&&measure(chars.join('')+'…')>max)chars.pop();
      text=chars.join('')+'…';
    }
    const tw=Math.ceil(measure(text))+12,px=row.px,py=row.py;
    const positions=[
      [px+12,py-9],[px-tw-12,py-9],[px-tw/2,py-32],[px-tw/2,py+14],
      [px+14,py-31],[px-tw-14,py-31],[px+14,py+13],[px-tw-14,py+13],
      [px-tw/2,py-55],[px-tw/2,py+37],[px+23,py-9],[px-tw-23,py-9],
      [px-tw/2,py-78],[px-tw/2,py+60],[px+24,py-53],[px-tw-24,py-53],
      [px+24,py+35],[px-tw-24,py+35]
    ];
    for(const [sx,sy] of positions){
      const x=Math.round(Math.max(4,Math.min(width-tw-4,sx))),y=Math.round(Math.max(4,Math.min(height-hh-4,sy)));
      if(boxes.some(([l,t,r,b])=>x<r+2&&x+tw>l-2&&y<b+2&&y+hh>t-2))continue;
      boxes.push([x,y,x+tw,y+hh]);placed.push({row,text,x,y,w:tw,h:hh});break;
    }
  }
  return placed;
}
