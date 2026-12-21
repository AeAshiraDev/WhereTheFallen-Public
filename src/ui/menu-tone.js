// Standalone so source and packaged clients use the same menu preferences.
const key = 'wildgrid.menuColors.v1';
const settings = [
  ['tone', 'Menu hue'],
  ['accent', 'Accent hue']
];
let saved;
try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
const values = {};
function apply(name, value) {
  const degrees = Number.isInteger(value) && Math.abs(value) <= 180 ? value : 0;
  values[name] = degrees;
  document.documentElement.toggleAttribute('data-menu-tone', !!(values.tone || values.accent));
  document.documentElement.style.setProperty('--menu-' + name, degrees);
}
function persist() {
  try { localStorage.setItem(key, JSON.stringify(values)); } catch {}
}
for (const [name] of settings) apply(name, saved?.[name]);

function mount() {
  const group = document.querySelector('[data-setting="itemIconSize"]')?.closest('.video-option-group');
  if (!group) return false;
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = 'Reset menu colors';
  for (const [name, title] of settings) {
    const label = document.createElement('label');
    label.innerHTML = title + '<span><input type="range" min="-180" max="180"><output></output></span>';
    const slider = label.querySelector('input');
    const output = label.querySelector('output');
    function render() {
      slider.value = values[name];
      output.value = values[name] + '°';
      slider.style.accentColor = name === 'tone' ? 'var(--fj-line)' : 'var(--fj-gold)';
    }
    slider.oninput = () => { apply(name, slider.valueAsNumber); render(); persist(); };
    reset.addEventListener('click', () => { apply(name, 0); render(); persist(); });
    render();
    group.append(label);
  }
  group.append(reset);
  return true;
}
if (!mount()) {
  const observer = new MutationObserver(() => { if (mount()) observer.disconnect(); });
  observer.observe(document.body, { childList: true, subtree: true });
}
