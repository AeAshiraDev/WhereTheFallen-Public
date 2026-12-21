import {MOB_FACES,MOB_TRIANGLES} from './mob-skin.js?v=skins1';

// The head, shoulders and long limbs share the world's 16px grid.
const pivots=[[0,0,0],[0,34,0],[-4,32,0],[4,32,0],[-2,20,0],[2,20,0]];
const parts=[
  {from:[-2,19,-1],to:[2,34,2],part:0},
  {from:[-4,31,-1],to:[4,33,1],part:0},
  {from:[-3,34,-3],to:[3,41,2],part:1},
  {from:[-5,14,-1],to:[-3,33,1],part:2},
  {from:[3,14,-1],to:[5,33,1],part:3},
  {from:[-3,0,-1],to:[-1,20,1],part:4},
  {from:[1,0,-1],to:[3,20,1],part:5},
];
// Raise only the eye decal by a depth bias to avoid coplanar flicker.
const eyes=[-2,1].map(x=>({from:[x,37,-3.01],to:[x+1,38,-3.01],part:1,eye:true}));
export const STILLWATCH_ASSET={parts,pivots,eyes};
export const STILLWATCH_STRIDE=8;

export function buildStillwatchMesh(){
  const out=[];
  for(const {from,to,part,eye} of [...parts,...eyes]){
    const faces=eye?[MOB_FACES.north]:Object.values(MOB_FACES);
    const pivot=pivots[part].map(value=>value/16);
    for(const {quad} of faces)for(const i of MOB_TRIANGLES){
      const point=quad[i].map((edge,axis)=>(edge?to[axis]:from[axis])/16);
      out.push(...point,...pivot,part,Number(Boolean(eye)));
    }
  }
  return new Float32Array(out);
}

export function buildBramblebackMesh(){
  const out=[];
  const cube=(from,to,part,tone,eye=false)=>{
    const faces=eye?[MOB_FACES.north]:Object.values(MOB_FACES);
    const pivot=[(from[0]+to[0])/32,to[1]/16,(from[2]+to[2])/32];
    for(const {quad,shade} of faces)for(const i of MOB_TRIANGLES){
      const point=quad[i].map((edge,axis)=>(edge?to[axis]:from[axis])/16);
      out.push(...point,...pivot,part,eye?1:tone+(1-shade)*.8);
    }
  };
  cube([-7,5,-9],[7,14,8],0,2);
  cube([-7,12,-4],[7,16,7],0,3);cube([-5,15,-2],[5,18,5],0,3);
  cube([-5,5,-13],[5,12,-7],0,2);cube([-4,5,-16],[4,9,-12],0,4);
  for(const x of [-5,3]){
    cube([x,10,-10],[x+2,15,-8],0,3);
    cube([x,5,-16.3],[x+2,8,-15],0,5);
  }
  for(const [x,z,part] of [[-6,-6,4],[3,-6,5],[-6,3,5],[3,3,4]])cube([x,0,z],[x+3,7,z+3],part,4);
  for(const x of [-3,2])cube([x,10,-13.01],[x+1,11,-13.01],0,2,true);
  for(const [x,y,z] of [[-5,15,1],[2,17,1],[-2,17,4],[4,15,5]])cube([x,y,z],[x+1,y+3,z+1],0,5);
  return new Float32Array(out);
}

export function stillwatchPose(m){
  const t=m.previewTime??m.age??0,state=m.previewState;
  const preview=Boolean(state);
  const run=preview?state==='run':m.dash>0;
  const wind=preview?state==='attack':Boolean(m.stroke);
  const watched=preview?state==='stare':m.watched;
  const warded=preview?state==='repelled':m.retreat;
  const phase=preview?t*(run?11:6):m.gaitPhase??0;
  const pace=preview?Number(run||state==='walk'||warded):m.gaitPace??0;
  const attack=wind?(preview?(t%1.2)/1.2:Math.min(1,Math.max(0,1-m.wind/(m.day?.85:.38)))):0;
  const death=preview&&state==='death'?(t%1.25)/1.25:m.death??0;
  const tilt=watched?(.12+Math.sin(t*1.6)*.06)*(m.id%2===0?-1:1):warded?-.13:0;
  let eyeLevel=1;
  if(warded)eyeLevel=.25+.18*Math.sin(t*7)**2;
  else if(watched&&t%5.9>5.78)eyeLevel=.08;
  return {phase,pace,run,wind,attack,death,tilt,eyeLevel};
}
