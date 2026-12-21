// Rasterize the game's box faces into a static, high-res orthographic UI icon.
export const BLOCK_THUMBNAIL_SIZE=96;
const project=([x,y,z])=>[.78*x+.63*z,.34*z-.274*x-.87*y,-.548*x+.5*y+.68*z];
const view=[-.548,.5,.68];
const facing=delta=>delta.reduce((sum,k,i)=>sum+k*view[i],0)>0;
export function paintBlockThumbnail(canvas,id,model,faces,getTile){
  const quads=[];
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const {bounds,tile,skip,uvPixels} of model.boxes)for(const face of faces){
    if(!facing(face.delta)||skip?.includes(face.name))continue;
    const image=getTile(tile?.[face.name]??tile?.side??tile?.all,face.name);
    if(!image)continue;
    const [sx,sy,sw,sh]=uvPixels?.[face.name]??[0,0,16,16];
    const points=face.corners.map(vertex=>project(vertex.map((n,i)=>bounds[i+n*3])));
    for(const [x,y] of points){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    const depth=points.reduce((sum,p)=>sum+p[2],0)/4;
    let [tl,tr,bl]=[points[3],points[2],points[0]];
    if(id==='camp_bunk'&&face.name==='top')[tl,tr,bl]=[points[0],points[3],points[1]];
    quads.push({image,sx,sy,sw,sh,tl,tr,bl,depth,shade:face.shade});
  }
  if(!quads.length)return false;
  quads.sort((a,b)=>a.depth-b.depth);
  const g=canvas.getContext('2d');
  const zoom=(Math.min(canvas.width,canvas.height)-6)/Math.max(x1-x0,y1-y0);
  const dx=(canvas.width-(x1+x0)*zoom)/2,dy=(canvas.height-(y1+y0)*zoom)/2;
  for(const {image,sx,sy,sw,sh,tl,tr,bl,shade} of quads){
    if(!sw||!sh)continue;
    g.save();
    g.setTransform((tr[0]-tl[0])*zoom/sw,(tr[1]-tl[1])*zoom/sw,(bl[0]-tl[0])*zoom/sh,(bl[1]-tl[1])*zoom/sh,tl[0]*zoom+dx,tl[1]*zoom+dy);
    // Preserve the original material texels; only the model edges are smoothed.
    g.imageSmoothingEnabled=false;
    if(shade<1)g.filter='brightness('+shade+')';
    if(id==='glass_block'){g.fillStyle='rgba(119,189,200,.18)';g.fillRect(0,0,sw,sh);}
    g.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
    g.restore();
  }
  return true;
}
