import {makeGrassPreview} from '../render/grass-preview.js?v=1';
import {grassSettings,GRASS_DEFAULTS} from '../render/wind-grass.js?v=grass-distribution1';
import {paperDollMode} from './paper-doll.js?v=1';
import {readPlayerName,savePlayerName} from './player-name.js';
import {CONTROLS,DEFAULT_BINDINGS,normalizeBindings,bindingFromEvent,bindingReleased,isModifierKey,resolveKeyboard,usesCtrl} from './key-bindings.js?v=wheel1-action1';
import {CLOUD_HEIGHT_DEFAULT,CLOUD_HEIGHT_MIN,CLOUD_HEIGHT_MAX} from '../render/shader-clouds.js?v=blockfast1';
import {shadowDistance,SHADOW_DISTANCES} from '../render/sun-shadow.js?v=shadowrange1';
import {VISTA_OPTIONS} from '../render/terrain-lod.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {FRAME_LIMITS,RENDER_SCALES,normalizeRenderScale} from '../render/frame-pacing.js?v=retro1-perf1080p1';
const CPM_POSE_RATES=Object.freeze([0,90,60,30,24,20,15,12,10,8,6]);
const STORAGE = 'minecraft-web-options-v1';
const firstPersonMode=value=>['body','arms','item'].includes(value)?value:'body';
const RANGE = { grassThickness:[25,200,GRASS_DEFAULTS.grassThickness], grassDensity:[0,100,GRASS_DEFAULTS.grassDensity], grassDensityVariation:[0,100,GRASS_DEFAULTS.grassDensityVariation], grassSpread:[0,100,GRASS_DEFAULTS.grassSpread], grassClumping:[0,100,GRASS_DEFAULTS.grassClumping], grassHeightMin:[10,300,GRASS_DEFAULTS.grassHeightMin], grassHeightMax:[10,300,GRASS_DEFAULTS.grassHeightMax], grassSparsity:[0,100,GRASS_DEFAULTS.grassSparsity], grassWind:[0,150,GRASS_DEFAULTS.grassWind], grassColorVariation:[0,100,GRASS_DEFAULTS.grassColorVariation], itemIconSize:[50,100,90], brightness: [60, 150, 100], sensitivity: [25, 200, 100], cloudHeight:[CLOUD_HEIGHT_MIN,CLOUD_HEIGHT_MAX,CLOUD_HEIGHT_DEFAULT] };

function read(store, key) {
  try { return store?.getItem(key); } catch { return null; }
}
function distance(value) {
  value = Number(value);
  return Number.isInteger(value) && (value === 0 || (value >= 2 && value <= 12)) ? value : 0;
}
export const ROOM_DETAILED_CHUNKS=6;
export const effectiveDetailedChunks=(value,mobile,inRoom)=>inRoom?ROOM_DETAILED_CHUNKS:distance(value)||(mobile?2:3);
function vista(value){return value==='auto'||value==null?'auto':VISTA_OPTIONS.includes(Number(value))?String(value):'auto';}
export const waterReflectionStyle=value=>value===false||value==='off'?'off':value==='scene'?'scene':'soft';
export const cloudStyle=value=>value===false||value==='off'?'off':value==='shader'||value===true?'shader':'blocky';
function entityDistance(value){return [32,64,96,128].includes(Number(value))?Number(value):96;}
function bounded(key, value) {
  const [min, max, fallback] = RANGE[key];
  if (value == null || value === '') return fallback;
  value = Number(value);
  return Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : fallback;
}
function displayCode(code) {
  if(code?.includes('+'))return code.split('+').map(displayCode).join('+');
  const symbols = {
    ShiftLeft: 'Shift', ControlLeft: 'Ctrl', AltLeft: 'Alt', Space: 'Space',
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
    BracketLeft: '[', BracketRight: ']', Comma: ',', Period: '.', Slash: '/',
    Semicolon: ';', Quote: "'", Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`',
  };
  return symbols[code] ?? code?.replace(/^(?:Key|Digit)/, '').replace(/^Numpad/, 'Num ');
}

export function createGameOptions({ onChange, onOpen, onClose, clearInput, roomActive=()=>false, roomGuest=()=>false, cpmGpuAvailable=()=>false, storage, mount = document.body } = {}) {
  if (storage === undefined) { try { storage = window.localStorage; } catch {} }
  let saved;
  try { saved = JSON.parse(read(storage, STORAGE)); } catch {}
  // Honor reduced motion as a default, not a hidden override of a player's choice.
  const cameraMotionDefault = !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const values = {
    renderDistance: distance(saved?.renderDistance),
    vistaDistance: vista(saved?.vistaDistance),
    entityDistance: entityDistance(saved?.entityDistance),
    shadowDistance: shadowDistance(saved?.shadowDistance),
    smoothLighting: saved?.smoothLighting !== false,
    contactShadows: saved?.contactShadows === true,
    lighting: typeof saved?.lighting === 'boolean' ? saved.lighting : read(storage, 'minecraft-web-lighting') !== 'off',
    itemIconSize: bounded('itemIconSize', saved?.itemIconSize),
    brightness: bounded('brightness', saved?.brightness),
    sensitivity: bounded('sensitivity', saved?.sensitivity),
    invertY: saved?.invertY === true,
    firstPerson: firstPersonMode(saved?.firstPerson),
    paperDoll:paperDollMode(saved?.paperDoll),
    sprintFov: typeof saved?.sprintFov === 'boolean' ? saved.sprintFov : cameraMotionDefault,
    automaticDoors: saved?.automaticDoors !== false,
    nightCreatures:saved?.nightCreatures!==false,
    dayCreatures:typeof saved?.dayCreatures==='boolean'?saved.dayCreatures:saved?.nightCreatures!==false,
    deathLoot:saved?.deathLoot!==false,
    deathLootBeam:saved?.deathLootBeam!==false,
    itemLootBeam:saved?.itemLootBeam!==false,
    damageShake:['on','auto','off'].includes(saved?.damageShake)?saved.damageShake:'on',
    vsync:saved?.vsync===true,
    cpmGpuPalette:saved?.cpmGpuPalette===true,
    cpmPoseRate:CPM_POSE_RATES.includes(saved?.cpmPoseRate)?saved.cpmPoseRate:60,
    maxFps:FRAME_LIMITS.includes(saved?.maxFps)?saved.maxFps:0,
    renderScale:normalizeRenderScale(saved?.renderScale),
    fpsGraph:saved?.fpsGraph===true,
    wallOcclusion:saved?.wallOcclusion===true,
    ...grassSettings(saved??{}),
    debrisQuality:['auto','full','low','off'].includes(saved?.debrisQuality)?saved.debrisQuality:'auto',
    clouds:cloudStyle(saved?.clouds),
    cloudHeight:bounded('cloudHeight',saved?.cloudHeight),
    waterReflections:waterReflectionStyle(saved?.waterReflections),
    underwaterWaves:saved?.underwaterWaves!==false,
    bindings: normalizeBindings(saved?.bindings,saved?.bindingsRevision),bindingsRevision:4,
  };
  const dialog = document.createElement('dialog');
  dialog.id = 'game-options-dialog'; dialog.className = 'game-options';
  dialog.setAttribute('aria-labelledby', 'game-options-title');
  dialog.innerHTML = `
    <header><h2 id="game-options-title">Game Options</h2></header>
    <nav class="options-shortcuts" aria-label="Options sections">
      <div class="options-basic"><a href="#options-sound">Music &amp; Sounds</a><a href="#options-video">Video Settings</a><a href="#options-grass">Grass Settings</a><a href="#options-keys">Controls</a><a href="#options-language">Language</a><a href="#options-user">Profile</a></div>
      <section class="options-more" aria-labelledby="more-settings-title"><h3 id="more-settings-title">More Settings</h3><div class="options-basic"><a href="#options-camera">Camera &amp; HUD</a><a href="#options-survival">Survival</a><a href="#options-gameplay">Gameplay</a></div></section>
    </nav>
    <div class="game-options-scroll">
      <fieldset id="options-video" tabindex="-1"><legend>Video Settings</legend>
        <section class="video-option-group"><h3>Rendering</h3>
          <label>3D render scale <select aria-describedby="video-scale-note" data-setting="renderScale"><option value="0">Auto (50-100%) (recommended)</option><option value="1080p">1080p fixed</option><option value="1080p-performance">1080p Performance (80% 3D)</option><option value="720p">720p fixed</option>${[...RENDER_SCALES].reverse().map(n=>'<option value="'+n+'">'+n+'%</option>').join('')}</select></label>
          <small id="video-scale-note">Render scale changes the 3D world, not menus or HUD.</small>
          <label>Detailed chunks <select data-setting="renderDistance">
          <option value="0">Auto</option><option value="2">2 chunks</option><option value="3">3 chunks</option>
          <option value="4">4 chunks</option><option value="5">5 chunks</option><option value="6">6 chunks</option>
          <option value="7">7 chunks</option><option value="8">8 chunks</option><option value="9">9 chunks</option><option value="10">10 chunks</option><option value="11">11 chunks</option><option value="12">12 chunks</option>
        </select></label>
          <label>Maximum FPS <select data-setting="maxFps"><option value="0">Display refresh / uncapped</option>${FRAME_LIMITS.map(n=>'<option value="'+n+'">'+n+' FPS</option>').join('')}</select></label>
          <label>CPM GPU renderer (experimental) <input type="checkbox" aria-describedby="cpm-gpu-note" data-setting="cpmGpuPalette"></label>
          <small id="cpm-gpu-note">WebGL2 only. Keeps full animation and model detail; disable to use the original CPU renderer.</small>
          <label>VSync (even refresh intervals) <input aria-describedby="video-vsync-note" type="checkbox" data-setting="vsync"></label>
          <small id="video-vsync-note">VSync can lower FPS when the cap does not divide the monitor refresh rate.</small>
        </section>
        <section class="video-option-group"><h3>Lighting</h3>
          <label>Real-time sun shadows <input type="checkbox" data-setting="lighting"></label>
          <label>Smooth lighting <input type="checkbox" data-setting="smoothLighting"></label>
          <label>Brightness <span><input type="range" min="60" max="150" data-setting="brightness"><output data-value="brightness"></output></span></label>
        </section>
        <section class="video-option-group"><h3>Grass</h3><button type="button" class="secondary-button" data-options-grass>Grass Settings</button></section>
        <section class="video-option-group"><h3>Interface</h3>
          <label>Inventory icon size <span><input type="range" min="50" max="100" data-setting="itemIconSize"><output data-value="itemIconSize"></output></span></label>
        </section>
        <section class="video-option-group" id="options-advanced" aria-labelledby="options-advanced-title"><h3 id="options-advanced-title">Advanced Graphics</h3>
        <label>Distant terrain (LOD) <select data-setting="vistaDistance">
          <option value="auto">Auto (16 mobile / 32 desktop)</option><option value="0">Off</option>
          <option value="16">16 chunks</option><option value="32">32 chunks</option><option value="64">64 chunks</option>
          <option value="96">96 chunks</option><option value="128">128 chunks</option>
          <option value="256">256 chunks</option><option value="512">512 chunks</option>
        </select></label>
        <label>Wildlife visibility <select data-setting="entityDistance">
          <option value="32">32 blocks</option><option value="64">64 blocks</option>
          <option value="96">96 blocks</option><option value="128">128 blocks</option>
        </select></label>
        <p>LOD draws mountains, water and simplified scenery only. Wildlife appears in loaded, detailed chunks.</p>
        <label>Screen-space contact shadows (desktop, experimental) <input type="checkbox" data-setting="contactShadows"></label>
        <label>Detailed terrain shadow distance <select data-setting="shadowDistance"><option value="0">Auto (recommended)</option>${SHADOW_DISTANCES.slice(1).map(n=>'<option value="'+n+'">'+n+' blocks</option>').join('')}</select></label>
        <label>FPS / frame-time graph <input type="checkbox" data-setting="fpsGraph"></label>
        <label>Occlusion behind walls (experimental) <input type="checkbox" data-setting="wallOcclusion"></label>
        <small>Desktop only. Skips geometry proven to be behind solid walls. May not improve FPS.</small>
        <label>Block debris <select data-setting="debrisQuality"><option value="auto">Auto</option><option value="full">Full</option><option value="low">Low</option><option value="off">Off</option></select></label>
        <label>Cloud style <select data-setting="clouds"><option value="blocky">Blocky (Minecraft style)</option><option value="shader">Shader (soft)</option><option value="off">Off</option></select></label>
        <label>Cloud height <span><input type="range" min="${CLOUD_HEIGHT_MIN}" max="${CLOUD_HEIGHT_MAX}" data-setting="cloudHeight"><output data-value="cloudHeight"></output></span></label>
        <label>Water reflections <select data-setting="waterReflections"><option value="soft">Soft (recommended)</option><option value="scene">Scene (higher GPU cost)</option><option value="off">Off</option></select></label>
        <label>Underwater screen waves <input type="checkbox" data-setting="underwaterWaves"></label>
        </section>
      </fieldset>
      <fieldset id="options-grass" tabindex="-1"><legend>Grass Settings</legend><div class="grass-layout">
        <div class="grass-preview-panel"><div class="grass-preview-title"><strong>Live Preview</strong><label>Preview snow <input type="checkbox" data-preview-snow></label></div><canvas width="400" height="250" aria-label="Live grass preview"></canvas><small>Near-detail sample. Radius and LOD affect the world only.</small></div>
          <div class="grass-controls">
          <label>Grass style <select data-setting="grassStyle"><option value="carpet">Full turf</option><option value="ribbons">Pixel ribbons</option></select></label>
          <label>Blade tip shape <select data-setting="grassTipStyle"><option value="flat">Flat tips</option><option value="pointed">Pointed tips</option></select></label>
          <label>Grass thickness <span><input type="range" min="25" max="200" step="5" data-setting="grassThickness"><output data-value="grassThickness"></output></span></label>
          <label>Grass density <span><input type="range" min="0" max="100" step="5" data-setting="grassDensity"><output data-value="grassDensity"></output></span></label>
          <label>Block density variation <span><input type="range" min="0" max="100" step="5" data-setting="grassDensityVariation"><output data-value="grassDensityVariation"></output></span></label>
          <label>Grass spread <span><input type="range" min="0" max="100" step="5" data-setting="grassSpread"><output data-value="grassSpread"></output></span></label>
          <label>Grass clumping <span><input type="range" min="0" max="100" step="5" data-setting="grassClumping"><output data-value="grassClumping"></output></span></label>
          <label>Min blade height <span><input type="range" min="10" max="300" step="5" data-setting="grassHeightMin"><output data-value="grassHeightMin"></output></span></label>
          <label>Max blade height <span><input type="range" min="10" max="300" step="5" data-setting="grassHeightMax"><output data-value="grassHeightMax"></output></span></label>
          <label>Grass sparsity <span><input type="range" min="0" max="100" step="5" data-setting="grassSparsity"><output data-value="grassSparsity"></output></span></label>
          <label>Grass wind strength <span><input type="range" min="0" max="150" step="5" data-setting="grassWind"><output data-value="grassWind"></output></span></label>
          <label>Grass color variation <span><input type="range" min="0" max="100" step="5" data-setting="grassColorVariation"><output data-value="grassColorVariation"></output></span></label>
          <label>Grass render radius <select data-setting="grassRadius"><option value="16">16 blocks</option><option value="32">32 blocks</option><option value="48">48 blocks</option><option value="64">64 blocks</option><option value="96">96 blocks</option><option value="128">128 blocks</option></select></label>
          <label>Grass distance LOD <input type="checkbox" data-setting="grassLod"></label>
          <label>Grass plants as blades <input type="checkbox" data-setting="grassPlants"></label>
          <label>Grass through snow <input type="checkbox" data-setting="grassThroughSnow"></label>
          <small>Density varies between blocks; clumping groups blades within a block. Blade height is relative to the default blade size.</small>
          <button type="button" class="secondary-button" data-reset-grass>Reset grass settings</button>
          </div>
        </div></fieldset>
      <fieldset id="options-survival" tabindex="-1"><legend>Survival</legend>
        <label>Death loot drops <input type="checkbox" data-setting="deathLoot"></label>
        <label>Ground item beams <input type="checkbox" data-setting="itemLootBeam"></label>
        <label>Death loot beacon <input type="checkbox" data-setting="deathLootBeam"></label>
        <p>Singleplayer: supplies can drop on death; tools and armor stay.</p>
        <label>Night creatures <input type="checkbox" data-setting="nightCreatures"></label>
        <label>Daytime threats <input type="checkbox" data-setting="dayCreatures"></label>
        <label>Damage camera shake <select data-setting="damageShake"><option value="on">On</option><option value="auto">Follow system</option><option value="off">Off</option></select></label>
        <p>Turn both off for peaceful play. Online, the host controls spawns.</p>
      </fieldset>
      <fieldset id="options-gameplay" tabindex="-1"><legend>Gameplay</legend>
        <label>Automatic doors <input type="checkbox" data-setting="automaticDoors"></label>
        <p>Open and close doors as players walk through. Nearby creatures suspend automation. Sneak to approach without opening. The host controls this in rooms.</p>
      </fieldset>
      <fieldset id="options-language" tabindex="-1"><legend>Language</legend><label>Language <select data-language-select><option value="en">English</option><option value="th" lang="th">&#3652;&#3607;&#3618;</option></select></label></fieldset>
      <fieldset id="options-user" tabindex="-1"><legend>Profile</legend>
        <label>Player name <input type="text" maxlength="24" autocomplete="nickname" data-player-name></label>
        <button type="button" class="secondary-button options-profile-link" data-options-model aria-controls="options-model">CPM Models</button>
      </fieldset>
      <fieldset id="options-sound" tabindex="-1"><legend>Music &amp; Sounds</legend>
        <div class="options-game-actions">
        <button class="secondary-button" id="sound-button" type="button">Sound: On</button>
        <label for="footstep-volume">Footsteps
          <input id="footstep-volume" type="range" min="0" max="100" step="5" value="0">
          <output id="footstep-volume-value" for="footstep-volume">Off</output>
        </label>
        </div>
      </fieldset>
      <fieldset id="options-model" tabindex="-1"><legend>CPM Models</legend>
        <div class="options-game-actions">
        <button class="secondary-button" type="button" data-options-appearance>Player appearance</button>
        <button class="secondary-button" id="cpm-pose" type="button" value="-1">CPM animations (Alt+G)</button>
        </div>
        <label>CPM pose rate <select data-setting="cpmPoseRate"><option value="0">Match game FPS</option>${CPM_POSE_RATES.slice(1).map(n=>'<option value="'+n+'">Up to '+n+' Hz'+(n===60?' (recommended)':n<30?' (retro)':'')+'</option>').join('')}</select></label>
        <p>Lower values give CPM animation a stepped look. The world, camera and controls keep their own rate.</p>
        <a class="crowd-link" href="./crowd.html">CPM Crowd Lab</a>
      </fieldset>
      <fieldset id="options-camera" tabindex="-1"><legend>Camera &amp; HUD</legend>
        <label>First-person view <select data-setting="firstPerson">
          <option value="body">Full body</option>
          <option value="arms">Arms and held items</option>
          <option value="item">Held items only</option>
        </select></label>
        <label>Paper doll <select data-setting="paperDoll"><option value="auto">Auto (active poses)</option><option value="always">Always show</option><option value="off">Off</option></select></label>
        <label>Wider field of view while sprinting <input type="checkbox" data-setting="sprintFov"></label>
        <div class="options-game-actions">
        <button class="secondary-button" id="orbit-facing" type="button" aria-pressed="false">Orbit head: Free look (O)</button>
        <button class="secondary-button" id="orbit-zoom" type="button">Orbit zoom: Normal</button>
        <button class="secondary-button" id="hand-button" type="button">Hand: Hotbar</button>
        </div>
      </fieldset>
      <fieldset class="game-options-keys" id="options-keys" tabindex="-1"><legend>Controls</legend>
        <label>Sensitivity <span><input type="range" min="25" max="200" data-setting="sensitivity"><output data-value="sensitivity"></output></span></label>
        <label>Invert vertical look <input type="checkbox" data-setting="invertY"></label>
        <h3>Key bindings</h3>
        <p>Choose an action and press a key or a combo such as Alt+1. For Shift or Alt alone, press and release it. Ctrl is not available for game bindings. Duplicate bindings in the same section swap. Esc cancels.</p>
        ${[...new Set(CONTROLS.map(row=>row[3]??'General'))].map(scope=>`<section><h3>${scope}</h3><div class="game-options-grid">${CONTROLS.filter(row=>(row[3]??'General')===scope).map(([code,label]) => `<div><span id="game-options-${code}">${label}</span><button type="button" data-bind="${code}" aria-labelledby="game-options-${code} game-options-bind-${code}" id="game-options-bind-${code}"></button></div>`).join('')}</div></section>`).join('')}
        <button type="button" data-reset>Reset key bindings</button>
        <p class="game-options-status" role="status" aria-live="polite"></p>
      </fieldset>
    </div>
    <footer class="options-footer">
      <button type="button" data-done>Done</button>
      <button type="button" data-options-back hidden>Back</button>
    </footer>`;
  mount.append(dialog);

  let rebinding = null, candidateModifier = null;
  let returnFocus = null;
  const inputs = [...dialog.querySelectorAll('[data-setting]')];
  const buttons = [...dialog.querySelectorAll('[data-bind]')];
  const categories = dialog.querySelector('.options-shortcuts');
  const categoryBack = dialog.querySelector('[data-options-back]');
  const sections = [...dialog.querySelectorAll('.game-options-scroll > fieldset')];
  let activeCategory = null,grassFromVideo=false;
  const grassPage=dialog.querySelector('#options-grass'),snowPreview=dialog.querySelector('[data-preview-snow]'),grassPreview=makeGrassPreview(grassPage.querySelector('canvas'));
  snowPreview.addEventListener('input',()=>grassPreview.update(values,snowPreview.checked));
  function showCategory(section,focus=false){
    if(!categories || !categoryBack)return;
    activeCategory = section;
    dialog.classList.toggle('grass-preview-open',section===grassPage);
    if(section===grassPage)grassPreview.update(values,snowPreview.checked);else grassPreview.stop();
    categories.hidden = Boolean(section);
    categoryBack.hidden = !section;
    done.hidden = Boolean(section);
    for(const fieldset of sections)fieldset.hidden = fieldset !== section;
    if(section)dialog.querySelector(".game-options-scroll").scrollTop=0;
    if(focus)(section ?? categories.querySelector('a')).focus();
  }
  categories?.addEventListener('click',event=>{
    const link = event.target.closest('a');
    if(!link)return;
    event.preventDefault();
    grassFromVideo=false;showCategory(dialog.querySelector(link.getAttribute('href')),true);
  });
  const profilePage=dialog.querySelector('#options-user'),modelPage=dialog.querySelector('#options-model');
  const modelLink=dialog.querySelector('[data-options-model]');
  modelLink?.addEventListener('click',()=>showCategory(modelPage,true));
  dialog.querySelector('[data-options-grass]')?.addEventListener('click',()=>{grassFromVideo=true;showCategory(grassPage,true);});
  function goBack(){
    if(activeCategory===grassPage&&grassFromVideo){showCategory(dialog.querySelector('#options-video'));dialog.querySelector('[data-options-grass]')?.focus();return;}
    if(activeCategory===modelPage){showCategory(profilePage);modelLink?.focus();}
    else showCategory(null,true);
  }
  categoryBack?.addEventListener('click',goBack);
  const done = dialog.querySelector('[data-done]');
  const playerName = dialog.querySelector('[data-player-name]');
  playerName?.addEventListener('change',()=>{
    playerName.value=savePlayerName(playerName.value);
  });

  const status = dialog.querySelector('.game-options-status');

  function lockReason(key) {
    if(key==='cpmGpuPalette'&&!cpmGpuAvailable())return 'Requires WebGL2 (open the game with ?renderer=gl2). CPU renderer is active.';
    if(key==='renderDistance'&&roomActive())return 'Multiplayer uses 6 detailed chunks.';
    if(key==='deathLoot'&&roomActive())return 'Death loot drops are currently single-player only.';
    if(['nightCreatures','dayCreatures','automaticDoors'].includes(key)&&roomGuest())return 'Only the room host can change this.';
    if((key==='shadowDistance'||key==='contactShadows')&&!values.lighting)return 'Turn on real-time sun shadows to change the shadow distance.';
    if(key==='cloudHeight'&&values.clouds==='off')return 'Turn on clouds to change their height.';
    return '';
  }
  function render() {
    document.documentElement.style.setProperty('--inventory-icon-size',values.itemIconSize+'%');
    if(activeCategory===grassPage)grassPreview.update(values,snowPreview.checked);
    for (const el of inputs) {
      const key=el.dataset.setting;
      const reason=lockReason(key);
      const value=reason&&key==='renderDistance'?ROOM_DETAILED_CHUNKS:
        reason&&key==='deathLoot'?false:values[key];
      el.disabled=Boolean(reason);
      el.title=reason||(key==='renderDistance'?'Maximum 12 chunks in single-player.':'');
      el.closest?.('label')?.setAttribute('title',el.title);
      if (el.type === 'checkbox') el.checked = value;
      else el.value = value;
    }
    for (const el of dialog.querySelectorAll('[data-value]')) el.value = el.dataset.value==='cloudHeight'?'Y '+values.cloudHeight:values[el.dataset.value]+'%';
    for (const button of buttons) {
      const code = button.dataset.bind;
      button.textContent = rebinding === code ? 'Press a key…' : displayCode(values.bindings[code]);
      button.setAttribute('aria-pressed', String(rebinding === code));
    }
  }
  function change(key) {
    try { storage?.setItem(STORAGE, JSON.stringify(values)); } catch {}
    render();
    onChange?.(values, key);
  }
  function set(key, input) {
    let value;
    if (key === 'renderDistance') value = distance(input);
    else if (key==='grassStyle') value=input==='ribbons'?'ribbons':'carpet';
    else if (key==='grassTipStyle') value=input==='pointed'?'pointed':'flat';
    else if (key==='grassPlants'||key==='grassLod'||key==='grassThroughSnow') value=input===true;
    else if (key==='grassRadius') value=[16,32,48,64,96,128].includes(Number(input))?Number(input):GRASS_DEFAULTS.grassRadius;
    else if (key==='vistaDistance') value = vista(input);
    else if (key==='firstPerson') value = firstPersonMode(input);
    else if (key==='paperDoll') value=paperDollMode(input);
    else if (key==='entityDistance') value = entityDistance(input);
    else if (key==='shadowDistance') value = shadowDistance(input);
    else if (key==='cpmGpuPalette') value=input===true;
    else if (key==='cpmPoseRate') value=input!==''&&input!=null&&CPM_POSE_RATES.includes(Number(input))?Number(input):60;
    else if (key==='clouds') value=cloudStyle(input);
    else if (key==='waterReflections') value=waterReflectionStyle(input);
    else if (key==='maxFps') value=FRAME_LIMITS.includes(Number(input))?Number(input):0;
    else if (key==='renderScale') value=normalizeRenderScale(input);
    else if (key==='debrisQuality'&&['auto','full','low','off'].includes(input)) value=input;
    else if (key==='damageShake'&&['on','auto','off'].includes(input)) value=input;
    else if (Object.hasOwn(RANGE, key)) value = bounded(key, input);
    else if (key === 'smoothLighting' || key === 'contactShadows' || key === 'lighting' || key === 'invertY' || key === 'nightCreatures' || key === 'dayCreatures' || key === 'automaticDoors' || key === 'deathLoot' || key === 'deathLootBeam' || key === 'itemLootBeam' || key === 'fpsGraph' || key === 'wallOcclusion' || key === 'vsync' || key === 'underwaterWaves' || key === 'sprintFov') value = input === true;
    else return false;
    if (values[key] === value) return false;
    values[key] = value;
    if(key==='grassHeightMin'&&value>values.grassHeightMax)values.grassHeightMax=value;
    if(key==='grassHeightMax'&&value<values.grassHeightMin)values.grassHeightMin=value;
    change(key);
    return true;
  }
  function open() {
    if (dialog.open) return;
    returnFocus = document.activeElement;
    status.textContent = '';
    clearInput?.();
    render();
    if(playerName)playerName.value=readPlayerName();
    showCategory(null);
    dialog.showModal();
    onOpen?.();
    done.focus();
  }
  function close() {
    if (!dialog.open) return;
    rebinding = null;
    render();
    grassPreview.stop();dialog.close();
    clearInput?.();
    if (returnFocus?.isConnected) returnFocus.focus();
    onClose?.();
    returnFocus = null;
  }
  const translate=eventOrCode=>resolveKeyboard(values.bindings,eventOrCode);
  const matches=(action,event)=>values.bindings[action]===bindingFromEvent(event);
  const released=(action,event)=>bindingReleased(values.bindings[action],event);
  function completeBinding(key){
    const current=CONTROLS.find(([code])=>code===rebinding);
    if(!current||!key||((current[3]===undefined)&&/^(?:Enter|NumpadEnter)$/.test(key))){
      status.textContent='That key is reserved. Choose another key or press Esc.';return;
    }
    const duplicate=CONTROLS.find(([code,,,group])=>code!==rebinding&&group===current[3]&&values.bindings[code]===key)?.[0];
    if(duplicate)values.bindings[duplicate]=values.bindings[rebinding];
    values.bindings[rebinding]=key;
    rebinding=candidateModifier=null;
    clearInput?.();
    status.textContent=current[1]+': '+displayCode(key)+(duplicate?' (swapped)':'');
    change('bindings');
  }
  function keyName(code) { return displayCode(values.bindings[code] ?? code); }

  for (const el of inputs) el.addEventListener('input', () => {
    if(lockReason(el.dataset.setting)){render();return;}
    set(el.dataset.setting, el.type === 'checkbox' ? el.checked : el.value);
  });
  for (const button of buttons) button.addEventListener('click', () => {
    candidateModifier=null;
    rebinding = rebinding === button.dataset.bind ? null : button.dataset.bind;
    clearInput?.();
    status.textContent = rebinding ? 'Waiting for a key.' : 'Binding cancelled.';
    render();
  });
  dialog.querySelector('[data-reset]').addEventListener('click', () => {
    rebinding = null;
    values.bindings = { ...DEFAULT_BINDINGS };
    clearInput?.();
    status.textContent = 'Default bindings restored.';
    change('bindings');
  });
  dialog.querySelector('[data-reset-grass]').addEventListener('click',()=>{Object.assign(values,GRASS_DEFAULTS);change('grassReset');});
  done.addEventListener('click', close);
  function backOrClose(){if(activeCategory)goBack();else close();}
  dialog.addEventListener('cancel', event => { event.preventDefault(); backOrClose(); });
  window.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (rebinding) {
        rebinding = candidateModifier = null;
        status.textContent = 'Binding cancelled.';
        render();
      } else backOrClose();
      return;
    }
    if(usesCtrl(event)){
      candidateModifier=null;
      if(rebinding)status.textContent='Ctrl is reserved for browser shortcuts. Choose another key.';
      return;
    }
    if (!rebinding || event.code === 'Tab') {
      if (event.code === 'F5') event.preventDefault();
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat) return;
    const key=bindingFromEvent(event);
    if(key&&isModifierKey(event.code)){candidateModifier=key;return;}
    candidateModifier=null;
    completeBinding(key);
  }, { capture: true });
  window.addEventListener('keyup',event=>{
    if(!dialog.open||!rebinding||!candidateModifier||!bindingReleased(candidateModifier,event))return;
    event.preventDefault();event.stopImmediatePropagation();
    // Only the candidate's own primary key can commit a modifier-only gesture.
    if(isModifierKey(event.code)&&candidateModifier.split('+').at(-1)===bindingFromEvent({code:event.code}))completeBinding(candidateModifier);
  },{capture:true});
  render();
  return { values, open, close, setGrassPreviewPalette:pixels=>grassPreview.setPalette(pixels), get isOpen() { return dialog.open; }, translate, matches, released, keyName, set };
}
