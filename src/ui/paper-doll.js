export const paperDollMode=value=>value==='always'||value==='off'?value:'auto';
export function createPaperDollVisibility(linger=.62){
  let last=-Infinity;
  return {visible(mode,allowed,active,now){
    if(!allowed||mode==='off'){last=-Infinity;return false;}
    if(active)last=now;
    return mode==='always'||now-last<=linger;
  }};
}
export function paperDollViewport(width,height,pixelWidth,pixelHeight,mobile=false){
  const inset=mobile?8:14,w=Math.min(mobile?62:82,width-inset*2),h=Math.min(mobile?76:99,height-inset*2);
  const sx=pixelWidth/width,sy=pixelHeight/height;
  const x=Math.round(inset*sx),top=Math.round(inset*sy);
  const pw=Math.max(1,Math.round(w*sx)),ph=Math.max(1,Math.round(h*sy));
  return {x,y:pixelHeight-top-ph,width:pw,height:ph,aspect:w/h};
}
export function paperDollProjection(aspect,widePose){
  const y=widePose?1.48:1.22,x=y*aspect,far=16,near=.1;
  return new Float32Array([1/x,0,0,0, 0,1/y,0,0, 0,0,-2/(far-near),0, 0,0,-(far+near)/(far-near),1]);
}
