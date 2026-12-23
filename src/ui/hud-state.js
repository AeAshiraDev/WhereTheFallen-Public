/** Publish the complete target label only when its presentation has changed. */
export function commitTargetHud(el,hidden,text,skillReading){
  if(el.hidden!==hidden)el.hidden=hidden;
  if(el.textContent!==text)el.textContent=text;
  if(el.classList.contains('skill-reading')!==skillReading)el.classList.toggle('skill-reading',skillReading);
}
