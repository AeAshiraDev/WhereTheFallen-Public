// Shared-world mutations continue to go through the host. These restrictions
// describe individual effects, not whole nodes (remaining passives still work).
const offline=new Set(['vein','whole_tree','replant','farm_replant','farm_row','farm_pick','farm_sweep','farm_auto']);
const guestSignature=new Set(['farm_growth','farm_guide','seed_resupply','farm_pouch','nursery','reflect','cleave','edge','crit','chain']);
const guestStats=new Set(['crop','strike','precision','helmsAccel20','helmsAccel10','helmsSteer15','helmsSteer10','helmsBrake25','smelt','fuel','glass','ingot']);
export function roomMasteryLimit(role,id,lane=''){
  if(!role)return '';
  if(offline.has(id))return 'Offline only';
  if(role==='guest'&&(lane==='smelting'||guestSignature.has(id)||guestStats.has(id)))return 'Host only';
  return '';
}
