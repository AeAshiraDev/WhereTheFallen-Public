// Read-only orbit viewer. A preset is a list of local cells, independent
// of placement, world saves, and the running game's WebGL context.
export function makeVehiclePreview(dialog,{sources,color,bounds,onClose}){
  const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d');
  const select=dialog.querySelector('select'),summary=dialog.querySelector('output');
  const dirs=[[1,0,0,'right',.82],[-1,0,0,'left',.68],[0,1,0,'top',1],[0,-1,0,'bottom',.45],[0,0,1,'front',.9],[0,0,-1,'back',.76]];
  const cube=[0,0,0,1,1,1],clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  let data=[],faces=[],center=[0,0,0],radius=1,yaw=-.72,pitch=.48,zoom=1,pending=0,drag=null;
  function build(rows){
    const cells=rows.map(([x,y,z,id])=>({x,y,z,id,b:bounds(id)??cube}));
    const full=b=>b.every((n,i)=>n===cube[i]);
    const occupied=new Set(cells.filter(c=>full(c.b)).map(c=>[c.x,c.y,c.z].join(',')));
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];faces=[];
    for(const {x,y,z,id,b} of cells){
      const p=[x,y,z];for(let i=0;i<3;i++){min[i]=Math.min(min[i],p[i]+b[i]);max[i]=Math.max(max[i],p[i]+b[i+3]);}
      for(const [dx,dy,dz,name,light] of dirs){
        if(full(b)&&occupied.has([x+dx,y+dy,z+dz].join(',')))continue;
        const normal=[dx,dy,dz],a=normal.findIndex(Boolean),u=(a+1)%3,v=(a+2)%3;
        const vertices=[0,1,3,2].map(mask=>{
          const q=p.slice();q[a]+=b[a+(normal[a]>0?3:0)];q[u]+=b[u+(mask&1?3:0)];q[v]+=b[v+(mask&2?3:0)];return q;
        });
        const rgb=color(id,name).map(n=>Math.round(clamp(n*light,0,1)*255));
        faces.push({normal,vertices,mid:vertices[0].map((n,i)=>(n+vertices[2][i])*.5),paint:'rgb('+rgb.join(',')+')'});
      }
    }
    center=min.map((n,i)=>(n+max[i])*.5);
    const size=max.map((n,i)=>Math.ceil(n-min[i]));radius=Math.max(1,Math.hypot(...size)*.5);
    summary.textContent=rows.length.toLocaleString()+' blocks · '+size.join(' × ')+' blocks';
  }
  function render(){
    pending=0;if(!dialog.open)return;
    const r=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
    const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(!w||!h)return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#1d3241');sky.addColorStop(1,'#0c161f');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),scale=Math.min(w,h)*.46/radius*zoom;
    const depth=p=>(s*p[0]+c*p[2])*cp+p[1]*sp;
    const point=p=>{
      const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];
      return [w*.5+(x*c-z*s)*scale,h*.5-((y*cp)-(x*s+z*c)*sp)*scale];
    };
    const visible=faces.filter(f=>depth(f.normal)>.001);
    visible.sort((a,b)=>depth(a.mid)-depth(b.mid));
    ctx.lineWidth=.65*dpr;ctx.lineJoin='round';
    for(const {paint,vertices} of visible){
      ctx.beginPath();
      for(let i=0;i<4;i++){const [x,y]=point(vertices[i]);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
      ctx.closePath();ctx.fillStyle=ctx.strokeStyle=paint;ctx.stroke();ctx.fill();
    }
  }
  const refresh=()=>{if(!pending)pending=requestAnimationFrame(render);};
  const bump=(d)=>{zoom=clamp(zoom*Math.exp(d),.65,3.5);refresh();};
  const orbit=(x,y)=>{yaw+=x;pitch=clamp(pitch+y,-1.38,1.38);refresh();};
  const home=()=>{yaw=-.72;pitch=.48;zoom=1;refresh();};
  select.addEventListener('change',()=>{const s=data[Number(select.value)];if(s){build(s.rows);home();}});
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;orbit((e.clientX-drag.x)*.009,(e.clientY-drag.y)*.009);drag.x=e.clientX;drag.y=e.clientY;});
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  canvas.addEventListener('wheel',e=>{e.preventDefault();bump(clamp(-e.deltaY*.0015,-.25,.25));},{passive:false});
  canvas.addEventListener('keydown',e=>{const dirs={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]};
    if(dirs[e.key])orbit(...dirs[e.key]);else if(e.key==='+'||e.key==='=')bump(.2);else if(e.key==='-')bump(-.2);else return;e.preventDefault();e.stopPropagation();});
  for(const b of dialog.querySelectorAll('[data-vehicle-zoom]'))b.onclick=()=>b.dataset.vehicleZoom==='0'?home():bump(Number(b.dataset.vehicleZoom));
  dialog.querySelector('[data-vehicle-done]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{drag=null;faces=[];data=[];onClose();});
  new ResizeObserver(()=>{if(dialog.open)refresh();}).observe(canvas);
  return {
    open(){if(dialog.open)return;data=sources();if(!data.length)return;
      select.replaceChildren(...data.map(({name},i)=>new Option(name,String(i))));
      select.selectedIndex=0;build(data[0].rows);dialog.showModal();home();},
  };
}
