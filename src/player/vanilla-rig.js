const r=Math.PI/180;
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const names=['head','body','right_arm','left_arm','right_leg','left_leg'];
const smooth=t=>t*t*(3-2*t);
const joint=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>({x,y,z,rx:rx*r,ry:ry*r,rz:rz*r});
const mix=(a,b,t)=>a+(b-a)*t;

export function vanillaRigState(p){
  return p.climbPose?'climb':p.airPose==='swim'||p.airPose==='retroswim'?'swim':
    p.gliding||p.airPose==='glide'?'glide':(p.airPose==='flight'||p.airPose==='creativeflight')?'flight':
    !p.grounded?p.airPose==='jump'?'jump':'fall':
    p.sneaking?'sneak':p.moving?p.sprinting?'run':'walk':'idle';
}
function baseRig(p,ms,gait){
  const phase=p.gaitPhase??0,T=ms*.001;
  const front=Math.cos(phase),side=Math.sin(phase),breath=Math.sin(T*2.35);
  const weight=cap(gait,0,1), moving=!!p.moving,state=vanillaRigState(p);
  let lean=0, bob=0, sway=0, roll=0, forwardOffset=0, arm=0, leg=0, legLift=0, crouch=0;
  if(['idle','walk','run','sneak'].includes(state)){
    crouch=state==='sneak'?1:0;
    const run=state==='run';
    const contact=Math.cos(phase*2), reach=Math.cos(phase-.24);
    lean=(crouch?36:-1)+breath*.7+(run?21:crouch?2:5)*weight;
    bob=breath*.10+(contact-1)*(run?.70:crouch?.14:.32)*weight;
    sway=Math.cos(phase+.52)*(run?3:crouch?3:7)*weight;
    roll=side*(run?3.6:2.2)*weight;
    forwardOffset=-(run?1.5:crouch?.4:.25)*weight;
    arm=(run?65:crouch?25:40)*weight*reach;
    leg=(run?64:crouch?32:46)*weight*(front+.08*Math.sin(phase*2)*side);
    legLift=(run?2.1:crouch?.45:.85)*weight;
  }
  const body=joint(0,bob+3.2*crouch,forwardOffset,lean,sway,roll);
  const head=joint(roll*.035,bob+4.2*crouch,forwardOffset*.7,-lean*.16,-sway*.25,-roll*.55);
  const arms=[joint(0,bob+3.2*crouch,forwardOffset,22.9*crouch+arm+breath, -sway*.28,-2-roll*.5),
              joint(0,bob+3.2*crouch,forwardOffset,22.9*crouch-arm-breath, -sway*.28,2-roll*.5)];
  const legs=[joint(0,.2*crouch-legLift*Math.max(0,side),4*crouch,-leg,0,-roll*.25),
              joint(0,.2*crouch-legLift*Math.max(0,-side),4*crouch,leg,0,-roll*.25)];
  if(state==='walk'||state==='run'){
    // Local -Z is forward. Lift on the advancing half of the cycle;
    // keep the support foot low while the hips travel past it.
    const run=state==='run';
    // Positive model Y points down. Compression peaks just after foot contact.
    const stepBob=Math.cos(2*(phase-.20))*(run?1.05:.52)*weight;
    Object.assign(body,joint(0,stepBob,forwardOffset,(run?20:4)*weight));
    Object.assign(head,joint(0,stepBob*.8,forwardOffset*.7));
    for(let i=0;i<2;i++){
      const sign=i===0?1:-1;
      const advance=Math.max(0,-side*sign)*weight;
      const lift=advance*advance;
      Object.assign(legs[i],joint(0,stepBob-lift*(run?1.4:.65),0,-leg*sign-lift*(run?30:16)));
      arms[i].y=stepBob;arms[i].ry=0;arms[i].rz=(i?2:-2)*r;
    }
  }
  if(state==='jump'||state==='fall'){
    // Vertical speed follows takeoff, apex and descent even during a standing jump.
    const vy=p.velocityY??(state==='jump'?5:-5);
    const rise=smooth(cap(vy/8.4,0,1)), drop=smooth(cap(-vy/9,0,1));
    const tuck=1-drop, stride=moving?front:.18;
    body.rx=(4+9*rise-8*drop)*r;
    head.rx=-body.rx*.35;
    for(let i=0;i<2;i++){
      const mirror=i?-1:1,lead=mirror*stride;
      arms[i].rx=(-12-20*rise+16*lead*tuck+6*drop)*r;
      arms[i].rz=-mirror*(8+10*tuck+17*drop)*r;
      legs[i].rx=(-8+lead*32*tuck+12*drop)*r;
      legs[i].y=-tuck*(1.2+.9*lead);
      legs[i].z=-tuck*(.7+.6*lead);
    }
  }else if(state==='swim'){
    // Keep the head upright at the waterline while the limbs alternate strokes.
    const s=T*6.3;
    body.rx=(moving?25:9)*r;body.rz=Math.sin(s)*.075;
    head.rx=-body.rx*.5;
    for(let i=0;i<2;i++){
      const a=s+i*Math.PI;
      arms[i].rx=(-49-29*Math.cos(a))*r;
      arms[i].rz=(i?1:-1)*(14+9*Math.sin(a))*r;
      legs[i].rx=Math.sin(a+.7)*.34;
    }
  }else if(state==='glide'||state==='flight'){
    for(let i=0;i<2;i++){arms[i].rz=(i?1:-1)*(state==='glide'?23:10)*r;legs[i].rx=(i?8:-8)*r;}
  }
  if(state==='climb'){
    const c=p.climbPose;
    body.rx=8*r*c.weight;head.rx=-body.rx*.35;
    for(let i=0;i<2;i++){
      const side=i?'left':'right';
      const angle=k=>(c[k]??0)*r*c.weight;
      arms[i].rx=angle(side);
      legs[i].rx=angle(side+'Leg');
    }
  }
  return {state,rig:{head,body,right_arm:arms[0],left_arm:arms[1],right_leg:legs[0],left_leg:legs[1]}};
}

// Each local or remote avatar gets its own transition history.
export function animateVanillaRig(p,ms,gait,history){
  const {state,rig}=baseRig(p,ms,gait);
  if(history){
    if(history.last&&ms>=history.time&&ms-history.time<350){
      if(history.state!==state){history.from=history.last;history.start=ms;}
      const t=cap((ms-history.start)/125,0,1);
      if(history.from&&t<1){
        for(const id of names)for(const key of Object.keys(rig[id]))
          rig[id][key]=mix(history.from[id][key],rig[id][key],smooth(t));
      }else history.from=null;
    }else history.from=null;
    if((history.state==='jump'||history.state==='fall')&&p.grounded&&ms-history.time<350){
      history.landed=ms;
      history.impact=cap(-(history.verticalSpeed??0)/9,.2,1);
    }
    history.verticalSpeed=p.velocityY;
    const landingAge=(ms-history.landed)/220;
    if(p.grounded&&landingAge>=0&&landingAge<1){
      const settling=Math.sin(Math.PI*landingAge)*(1-landingAge)*history.impact;
      for(const id of ['body','head','right_arm','left_arm'])rig[id].y+=2.2*settling;
      rig.body.rx+=8*r*settling;
      rig.head.rx-=3*r*settling;
    }
    // Keep blending history free of equipment and combat overlays.
    history.last=Object.fromEntries(names.map(id=>[id,{...rig[id]}]));
    history.state=state;history.time=ms;
  }
  return rig;
}
