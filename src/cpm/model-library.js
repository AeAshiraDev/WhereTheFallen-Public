const endpoint = new URL('../../model-library.php', import.meta.url);
const MAX_SIZE = 16 * 1024 * 1024;

export async function fetchLibraryModel(name, signal) {
  const url = new URL(endpoint);
  url.searchParams.set('file', name);
  const response = await fetch(url, { signal, mode: 'same-origin', redirect: 'error' });
  if (!response.ok || !response.headers.get('Content-Type')?.includes('application/octet-stream')) {
    throw new Error('Model is no longer available in the web library. Refresh the page and try again.');
  }
  const contents = await response.blob();
  if (contents.size > MAX_SIZE) throw new Error('Web library models must be 16 MiB or less.');
  return new File([contents], name, { type: 'application/octet-stream' });
}

export async function bindModelLibrary(pickers, open) {
  const menus = Array.from(pickers, row => ({
    select: row.querySelector('select'), button: row.querySelector('button'), search: row.querySelector('input[type=search]'),
  }));
  if (!menus.length) return;
  try {
    const response = await fetch(endpoint, { mode: 'same-origin', redirect: 'error' });
    if (!response.ok) throw new Error('Model library unavailable');
    const entries = await response.json();
    if (!Array.isArray(entries)) throw new Error('Invalid model library');
    const names = [...new Set(entries.filter(e => typeof e?.name === 'string' && !e.name.startsWith('.') &&
      /\.(cpmproject|cpmmodel)$/i.test(e.name) && !/[\\/\u0000-\u001f]/.test(e.name)).map(e => e.name))];
    names.sort((a,b) => a.localeCompare(b, undefined, { numeric: true }));
    for (const {select, button, search} of menus) {
      const render=()=>{
        const words=(search?.value??"").trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
        const found=words.length?names.filter(name=>words.every(w=>name.toLocaleLowerCase().includes(w))):names;
        const value=select.value;
        select.replaceChildren(new Option(found.length?(words.length?found.length+" matching models":"Web models ("+found.length+")"):words.length?"No matching CPM models":"No web models found",""),...found.map(name=>new Option(name,name)));
        if(found.includes(value))select.value=value;
        select.disabled=!found.length;button.disabled=!select.value;
      };
      render();
      if(search){search.disabled=!names.length;search.addEventListener("input",render);search.addEventListener("keydown",event=>{
        if(event.key!=="Enter")return;
        event.preventDefault();
        if(select.options.length===2){select.selectedIndex=1;select.dispatchEvent(new Event("change"));open(select.value);}
        else if(!select.disabled)select.focus();
      });}
      select.addEventListener("change",()=>{
        button.disabled=!select.value;
        for(const menu of menus)if(menu.select!==select&&Array.from(menu.select.options).some(o=>o.value===select.value)){
          menu.select.value=select.value;menu.button.disabled=!select.value;
        }
      });
      button.addEventListener("click",()=>{if(select.value)open(select.value);});
    }
  } catch {
    for (const {select} of menus) select.replaceChildren(new Option('Web models unavailable', ''));
  }
}
