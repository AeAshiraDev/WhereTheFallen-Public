const storageKey = 'wildgrid-player-name-v1';
const normalize = value => Array.from(value.trim()).slice(0,24).join('') || 'Explorer';

export function readPlayerName(){
  try{return normalize(localStorage.getItem(storageKey) ?? '');}
  catch{return 'Explorer';}
}

export function savePlayerName(value){
  const name = normalize(value);
  localStorage.setItem(storageKey,name);
  return name;
}
