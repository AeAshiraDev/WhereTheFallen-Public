import {SKILL_LANES} from '../survival/skill-progress.js?v=driver1';
import {skillIcon} from '../art/skill-icons.js?v=driver1';

export function makeSkillMeters(root,mastery){
  let revision=-1;
  const rows=Object.entries(SKILL_LANES).map(([id,lane])=>{
    const row=document.createElement('div'),track=document.createElement('span'),fill=document.createElement('i'),level=document.createElement('b');
    row.dataset.xpLane=id;row.className='skill-meter';row.style.setProperty('--lane-color',lane.color);
    const icon=skillIcon(lane.nodes[0].icon,lane.color);
    track.className='skill-meter-track';track.append(fill);
    track.setAttribute('role','progressbar');track.setAttribute('aria-label',lane.name+' XP');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');
    row.append(icon,track,level);root.append(row);
    return {id,lane,row,track,fill,level,shown:''};
  });
  function tick(){
    if(root.hidden||revision===mastery.revision)return;
    revision=mastery.revision;
    for(const r of rows){
      const {level,progress}=mastery.view(r.id),percent=Math.floor(progress*100),label=level+'/'+percent;
      if(r.shown===label)continue;
      r.shown=label;r.level.textContent=level;
      r.fill.style.setProperty('--fill',percent+'%');
      r.track.setAttribute('aria-valuenow',percent);
      const title=r.lane.name+' · Lv '+level+(level===100?' · MAX':' · '+percent+'% to next level');
      r.track.setAttribute('aria-valuetext',title);r.row.title=title;
    }
  }
  return {tick,show(visible){root.hidden=!visible;tick();}};
}
