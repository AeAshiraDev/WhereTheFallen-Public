// Read only the project entries needed by the current renderer and pose mixer.
const MAX_FILE_BYTES = 64 * 1024 * 1024;
const MAX_ENTRY_BYTES = 64 * 1024 * 1024;
const MAX_TOTAL_BYTES = 128 * 1024 * 1024;

function inspectArchive(buffer) {
  const bytes = new Uint8Array(buffer), view = new DataView(buffer);
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { end = i; break; }
  }
  if (end < 0) throw new Error('This is not a supported CPM project ZIP.');
  const count = view.getUint16(end + 10, true), directoryOffset = view.getUint32(end + 16, true);
  if (count === 65535 || count > 10000 || view.getUint16(end + 4, true) || view.getUint16(end + 6, true)) throw new Error('This ZIP format is not supported.');
  let cursor = directoryOffset, total = 0;
  const selected = new Set(), decoder = new TextDecoder();
  for (let i = 0; i < count; i++) {
    if (cursor + 46 > end || view.getUint32(cursor, true) !== 0x02014b50) throw new Error('The project ZIP directory is invalid.');
    const flags = view.getUint16(cursor + 8, true), method = view.getUint16(cursor + 10, true);
    const size = view.getUint32(cursor + 24, true), nameLength = view.getUint16(cursor + 28, true);
    const extra = view.getUint16(cursor + 30, true), comment = view.getUint16(cursor + 32, true);
    if (cursor + 46 + nameLength + extra + comment > end) throw new Error('The project ZIP directory is incomplete.');
    const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
    if (name === 'config.json' || name === 'skin.png' || /^animations\/v_(global|standing|walking|running|jumping|sneaking|sneak_walk|falling|flying|head_rotation_yaw|head_rotation_pitch|first_person_hand)_[^/]+\.json$/.test(name)) {
      if (selected.has(name) || (flags & 1) || ![0, 8].includes(method) || size > MAX_ENTRY_BYTES) throw new Error('The project contains an unsupported entry.');
      total += size;
      if (total > MAX_TOTAL_BYTES) throw new Error('The project expands beyond the supported size.');
      selected.add(name);
    }
    cursor += 46 + nameLength + extra + comment;
  }
  if (!selected.has('config.json') || !selected.has('skin.png')) throw new Error('This project needs config.json and an embedded skin.png.');
  return selected;
}

export async function readBrowserCpmProject(file,prepared=null) {
  if (!file || !/\.cpmproject$/i.test(file.name)) throw new Error('Choose a .cpmproject file.');
  if (file.size > MAX_FILE_BYTES) throw new Error('The project is larger than 64 MB.');
  const buffer = prepared?.bytes.buffer??await file.arrayBuffer();
  const selected = inspectArchive(buffer);
  const unpacked=prepared?.entries&&new Map(prepared.entries);
  if(!unpacked&&!globalThis.JSZip)throw new Error('The ZIP reader could not start.');
  const zip=unpacked?null:await globalThis.JSZip.loadAsync(buffer);
  const get=async(name,format)=>{
    if(unpacked){
      const bytes=unpacked.get(name);
      if(bytes===undefined)throw new Error('Missing project entry: '+name);
      return format==='string'?new TextDecoder().decode(bytes):bytes;
    }
    const entry=zip.file(name);
    if(!entry)throw new Error('Missing project entry: '+name);
    return entry.async(format);
  };
  const [configText, skinBytes, ...trackTexts] = await Promise.all([
    get('config.json','string'),
    get('skin.png','uint8array'),
    ...[...selected].filter(name => name.startsWith('animations/')).map(name => get(name,'string')),
  ]);
  const config = JSON.parse(configText);
  if (!Array.isArray(config.elements)) throw new Error('The project has no model elements.');
  const trackNames = [...selected].filter(name => name.startsWith('animations/'));
  config.idleTracks = trackTexts.map((text, index) => ({ ...JSON.parse(text), file: trackNames[index] }));
  return { config, skin: new Blob([skinBytes], { type: 'image/png' }), filename: file.name };
}
