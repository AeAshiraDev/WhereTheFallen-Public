// Optional local static server. Apache/XAMPP can serve these same files.
import { createServer } from 'node:http';
import { readFile, readFileSync } from 'node:fs';
import { readFile as readModel, readdir, lstat } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const host = '127.0.0.1', port = Number(process.env.PORT || 4173);
const root = dirname(fileURLToPath(import.meta.url));
const names = ['steve','stone',...Object.keys(JSON.parse(readFileSync(join(root,'assets/skin-credits.json'),'utf8')).skins).map(ref=>'explorer-'+ref)];
const allowed = new Set([
  "styles/ui-typography.css", "styles/home-panorama.css", "src/ui/home-patch-notes.js", "patch-notes.txt",
  "styles/field-journal.css",
  "styles/azure-expedition.css",
  "styles/world-topbar.css",
  "styles/inventory-fit.css",
  "styles/fallen-theme.css",
  "src/ui/world-topbar.js",
  "assets/quick-menu.svg", "src/ui/menu-tone.js",
  "assets/ui-azure/panel.svg",
  "assets/ui-azure/inset.svg",
  "assets/ui-azure/bar.svg",
  "assets/ui-azure/contour.svg",
  "assets/ui-azure/button.svg",
  "assets/ui-azure/slot.svg",
  "assets/ui-azure/primary.svg",
  "assets/ui-azure/equipment.svg",
  "assets/ui-field/graphite.svg",
  "assets/ui-field/paper.svg",
  "assets/ui-field/leather.svg",
  "assets/ui-field/inset.svg",
  "assets/ui-field/wood.svg",
  "assets/ui-field/frame-metal.svg",
  "assets/ui-field/frame-paper.svg",
  "assets/ui-field/frame-button.svg",
  "assets/ui-field/frame-slot.svg",
  "assets/ui-field/icon-compass.svg",
  "assets/ui-field/icon-search.svg",
  "assets/ui-field/icon-book.svg",
  "assets/ui-field/icon-links.svg",
  "assets/ui-field/icon-gear.svg",
  "assets/ui-field/icon-kit.svg",
  "assets/ui-field/icon-gem.svg",
  "styles/java-menu-layout.css", "src/ui/home-avatar.js", "src/ui/creative-pack.js",
  'src/multiplayer/remote-avatars.js','src/multiplayer/room.js','src/multiplayer/lobby-ui.js','styles/room-lobby.css',
  "asset-studio.html",
  "assets/art-pilot/prism-mote.bbmodel",
  "crowd.html",
  "index.html",
  "skins.html", "styles/skin-gallery.css", "src/ui/skin-gallery.js", "src/ui/skin-gallery-bridge.js", "src/player/local-skin-store.js",
  "src/app/asset-studio.js",
  "src/app/crowd.js",
  "src/app/main.js",
  "src/render/warp-effect.js",
  "src/art/asset-overrides.js",
  "src/art/asset-workshop.js",
  "src/art/bbmodel-preview.js",
  "src/art/block-art.js",
  "src/art/block-catalog.js",
  "src/art/model-thumbnail.js",
  "src/art/item-art.js",
  "src/cpm/cpm-animation.js",
  "src/cpm/cpm-locomotion.js",
  "src/cpm/cpm-model-cache.js",
  "src/cpm/cpm-native-world.js",
  "src/cpm/cpm-project-reader.js",
  "src/cpm/cpm-renderer.js",
  "src/cpm/model-library.js",
  "src/cpm/pose-blend.js",
  "src/mobs/gloam-asset.js",
  "src/mobs/gloam-render.js",
  "src/mobs/mob-model-render.js",
  "src/mobs/mob-model-store.js",
  "src/mobs/mob-navigation.js",
  "src/mobs/mob-skin.js",
  "src/mobs/night-mobs.js",
  "src/mobs/prism-asset.js",
  "src/mobs/wildlife-asset.js",
  "src/mobs/wildlife-render.js",
  "src/mobs/wildlife.js",
  "src/player/creative-flight.js",
  "src/player/camera-clearance.js",
  "src/player/player-skins.js",
  "src/cpm/avatar-preference.js",
  "src/player/damage-camera.js",
  "src/player/held-block.js",
  "src/player/jump-physics.js",
  "src/world/moving-platform.js",
  "src/world/vehicle-layout.js",
  "src/world/assembled-vehicle.js",
  "src/player/player-step-ramp.js",
  "src/player/swim-physics.js",
  "src/render/block-light.js",
  "src/render/chunk-fade.js",
  "src/render/door-swing.js",
  "src/render/dynamic-resolution.js",
  "src/render/view-culling.js",
  "src/render/shader-clouds.js",
  "src/render/sky-light.js",
  "src/render/sun-shadow.js",
  "src/render/survival-sky.js",
  "src/render/terrain-lod-trees.js",
  "src/render/terrain-lod.js",
  "src/render/terrain-tiles.js",
  "src/render/water-normal.js",
  "src/render/water-reflection.js",
  "src/render/water-shore.js",
  "src/render/world-feedback.js",
  "src/render/break-audio-worker.js",
  "src/survival/architecture-materials.js",
  "src/survival/architecture.js",
  "src/survival/automatic-doors.js",
  "src/survival/furniture.js",
  "src/survival/item-stack.js",
  "src/survival/survival-armor.js",
  "src/survival/survival-day.js",
  "src/survival/survival-farm.js",
  "src/survival/survival-furnace.js",
  "src/survival/survival-mining.js",
  "src/survival/survival-vitals.js",
  "src/survival/world-drops.js",
  "src/ui/damage-cue.js",
  "src/ui/game-chat.js",
  "src/ui/game-keyboard.js",
  "src/ui/game-options.js",
  "src/ui/survival-inventory.js",
  "src/ui/touch-controls.js",
  "src/ui/world-map-relief.js",
  "src/ui/world-map.js",
  "src/world/biome-decor.js",
  "src/world/biome-materials.js",
  "src/world/chunk-world.js",
  "src/world/ground-cover.js",
  "src/world/highlands-blocks.js",
  "src/world/overworld-biomes.js",
  "src/world/overworld-select.js",
  "src/world/overworld-shape.js",
  "src/world/terrain-face-occlusion.js",
  "src/world/terrain-profile.js",
  "src/world/world-backup.js",
  "src/world/world-height.js",
  "src/world/world-slots.js",
  "styles/asset-studio.css",
  "styles/cpm-native.css",
  "styles/crowd.css",
  "styles/damage-cue.css",
  "styles/game-chat.css",
  "styles/game-options.css",
  "styles/style.css",
  "styles/survival-inventory.css",
  "styles/survival-vitals.css",
  "styles/touch-controls.css",
  "styles/world-map.css",
  "vendor/cpm-native/cpm-stages.js",
  "vendor/cpm-native/cpm-viewer.js",
  "vendor/cpm-native/cpm-world-capture.js",
  "vendor/cpm-native/index.html",
  "vendor/jszip.min.js",
  "vendor/tone-15.1.22.js",
  "assets/skin-grid.png",
  "assets/skin-credits.json",
  ...names.map(name=>"assets/"+name+".png"),
]);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.txt':'text/plain; charset=utf-8'};

const MAX_MODEL_BYTES=16*1024*1024;
const modelRoot=join(root,'model');
const studioRoot=join(root,'assets','studio-overrides');
const studioFile=/^([a-z][a-z0-9_]{0,80})\.(cube\.png|png|bbmodel)$/;
function studioRecord(name){
  const match=studioFile.exec(name);
  if(!match)return null;
  const [,id,ext]=match;
  return {id,kind:ext==='cube.png'?'cube':ext==='png'?'png':'model'};
}
async function studioAssets(request,response,pathname){
  if(pathname==='/asset-studio.php'){
    const entries=await readdir(studioRoot,{withFileTypes:true}).catch(()=>[]);
    const records=entries.filter(entry=>entry.isFile()).map(entry=>studioRecord(entry.name)).filter(Boolean);
    response.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    response.end(request.method==='HEAD'?undefined:JSON.stringify({writable:false,records}));
    return;
  }
  const name=pathname.slice('/assets/studio-overrides/'.length);
  const path=join(studioRoot,name);
  if(!studioRecord(name)||!(await lstat(path).catch(()=>null))?.isFile()){
    response.writeHead(404).end();return;
  }
  const data=await readModel(path);
  response.writeHead(200,{'Content-Type':mime[extname(name)]||'application/octet-stream',
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  response.end(request.method==='HEAD'?undefined:data);
}
async function modelLibrary(request,response,url) {
  response.setHeader('Cache-Control','no-store');
  response.setHeader('X-Content-Type-Options','nosniff');
  const list=[];
  if((await lstat(modelRoot).catch(()=>null))?.isDirectory()){
    for(const entry of await readdir(modelRoot,{withFileTypes:true}).catch(()=>[])){
      const name=entry.name;
      if(!entry.isFile()||name.startsWith('.')||!/\.(?:cpmproject|cpmmodel)$/i.test(name)||/[\\/\x00-\x1f\x7f]/.test(name))continue;
      const info=await lstat(join(modelRoot,name)).catch(()=>null);
      if(info?.isFile()&&info.size<=MAX_MODEL_BYTES)list.push({name,bytes:info.size});
    }
  }
  if(!url.searchParams.has('file')){
    response.setHeader('Content-Type','application/json; charset=utf-8');
    response.end(request.method==='HEAD'?undefined:JSON.stringify(list));return;
  }
  const matches=url.searchParams.getAll('file');
  const entry=matches.length===1&&list.find(e=>e.name===matches[0]);
  if(!entry){response.writeHead(404).end();return;}
  const data=await readModel(join(modelRoot,entry.name)).catch(()=>null);
  if(!data||data.length>MAX_MODEL_BYTES){response.writeHead(404).end();return;}
  response.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment','Content-Length':data.length});
  response.end(request.method==='HEAD'?undefined:data);
}
createServer((request,response)=>{
  if(request.method!=='GET' && request.method!=='HEAD') { response.writeHead(405,{Allow:'GET, HEAD'}).end();return; }
  const url=new URL(request.url||'/',`http://${host}:${port}`);
  if(url.pathname==='/model-library.php'){
    void modelLibrary(request,response,url).catch(()=>{if(!response.headersSent)response.writeHead(500);response.end();});return;
  }
  if(url.pathname==='/asset-studio.php'||url.pathname.startsWith('/assets/studio-overrides/')){
    void studioAssets(request,response,url.pathname).catch(()=>{if(!response.headersSent)response.writeHead(500);response.end();});return;
  }
  let name;
  try { name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1)); }
  catch { response.writeHead(400).end('Invalid path');return; }
  if(!allowed.has(name)&&!/^assets\/client\/wildgrid\.[a-f0-9]{12}\.js$/.test(name)) { response.writeHead(404).end('Not found');return; }
  readFile(join(root,...name.split('/')),(error,data)=>{
    if(error) { response.writeHead(404).end('Not found');return; }
    response.writeHead(200,{'Content-Type':mime[extname(name)]||'application/octet-stream','Cache-Control':'no-store'});
    response.end(request.method==='HEAD'?undefined:data);
  });
}).listen(port,host,()=>console.log(`MinecraftOnWeb: http://${host}:${port}/`));
