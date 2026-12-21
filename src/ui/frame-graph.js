const CAPACITY=180;
export function makeFrameGraph(root) {
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  const headline = root.querySelector('strong'), costs = root.querySelector('small');
  const times = new Float32Array(CAPACITY);
  let next=0,count=0,sum=0,previous=null,repaint=0,debris=0,chunks=0,edits=0,goal=60,pending=0,cpm=0;
  const peaks={main:0,stream:0,lod:0,upload:0,shadow:0,mirror:0,mobs:0};
  let lastTick=null,rafPeak=0,capSkips=0;
  function observeTick(time,skipped){
    if(lastTick!==null)rafPeak=Math.max(rafPeak,time-lastTick);
    lastTick=time;if(skipped)capSkips++;
  }
  function resetPeaks(){for(const key in peaks)peaks[key]=0;}
  function reset(){
    resetPeaks();lastTick=null;rafPeak=capSkips=0;
    next=count=sum=repaint=debris=chunks=edits=pending=cpm=0;previous=null;times.fill(0);
    headline.textContent='Measuring FPS…';costs.textContent='';
    ctx?.clearRect(0,0,canvas.width,canvas.height);
  }
  document.addEventListener('visibilitychange', reset);
  function setVisible(visible,limit=0){
    const target=limit||60;
    if(root.hidden===!visible&&goal===target)return;
    root.hidden=!visible;goal=target;reset();
  }
  function begin(time){
    if(root.hidden||document.hidden)return false;
    if(previous!==null&&time>previous){
      const ms=time-previous;
      sum-=times[next];times[next]=ms;sum+=times[next];
      next=(next+1)%CAPACITY;count=Math.min(CAPACITY,count+1);
    }
    previous=time;
    return true;
  }
  function end(time,fxMs,chunkMs,particles,editMs=0,queue=0,cpmMs=0,renderStats=null,frameCosts=null,gpuMs=null){
    if(frameCosts)for(const key in peaks)peaks[key]=Math.max(peaks[key],frameCosts[key]??0);
    cpm=Math.max(cpm,cpmMs);
    debris=Math.max(debris,fxMs);chunks=Math.max(chunks,chunkMs);edits=Math.max(edits,editMs);pending=Math.max(pending,queue??0);
    if(!count||time<repaint)return;
    repaint=time+250;
    let peak=0,slow=0;
    const TARGET=1000/goal,SCALE=Math.max(50,TARGET*2.5),slowLine=Math.max(TARGET+1.5,TARGET*1.5);
    const w=canvas.width,h=canvas.height;
    if(ctx){ctx.fillStyle='#141414';ctx.fillRect(0,0,w,h);}
    for(let i=0;i<count;i++){
      const ms=times[(next-count+i+CAPACITY)%CAPACITY];
      if(ms>peak)peak=ms;
      if(ms>=slowLine)slow++;
      if(ctx){
        const bar=Math.max(1,Math.round(Math.min(ms,SCALE)*h/SCALE));
        ctx.fillStyle=ms<=TARGET+1.5?'#79d9b1':ms<slowLine?'#ffd082':'#ff857a';
        const x=Math.floor((CAPACITY-count+i)*w/CAPACITY);
        ctx.fillRect(x,h-bar,Math.max(1,Math.floor(w/CAPACITY)),bar);
      }
    }
    if(ctx){
      ctx.fillStyle='#ffffff82';ctx.fillRect(0,h-Math.round(TARGET*h/SCALE),w,1);
      ctx.fillStyle='#fafafa';ctx.font='11px monospace';ctx.fillText(TARGET.toFixed(1)+' ms / '+goal+' FPS',4,h-Math.round(TARGET*h/SCALE)-4);
    }
    headline.textContent=Math.round(1000*count/sum)+' FPS · Peak '+peak.toFixed(1)+' ms · '+slow+' slow';
    costs.textContent='CPU peaks · Debris '+debris.toFixed(2)+' ms · Chunks '+chunks.toFixed(2)+' ms · '+particles+' pcs';
    if(renderStats)costs.textContent+=' / 3D '+(typeof renderStats.scale==='number'?renderStats.scale+'%':renderStats.scale)+' ('+renderStats.pixelWidth+'×'+renderStats.pixelHeight+') / '+renderStats.terrain+' chunks drawn, '+renderStats.skipped+' skipped / '+renderStats.mobs+' mobs skipped / Sun '+(renderStats.shadowRange?renderStats.shadowRange+' blocks':'off');
    costs.textContent+=' / Upload '+peaks.upload.toFixed(2)+' ms / Shadow '+peaks.shadow.toFixed(2)+' ms / Mirror '+peaks.mirror.toFixed(2)+' ms / Mobs '+peaks.mobs.toFixed(2)+' ms';
    costs.textContent+=' / Main '+peaks.main.toFixed(2)+' ms / Stream '+peaks.stream.toFixed(2)+' ms / LOD '+peaks.lod.toFixed(2)+' ms / Browser peak '+rafPeak.toFixed(1)+' ms / Cap skipped '+capSkips;
    if(renderStats?.skippedSections)costs.textContent+=' / Sections skipped '+renderStats.skippedSections+' ('+Math.round(renderStats.skippedVertices/3)+' triangles)';
    if(renderStats?.wallSections||renderStats?.culledActors)costs.textContent+=' / Behind walls '+(renderStats.wallSections||0)+' sections, '+(renderStats.culledActors||0)+' mobs';
    if(gpuMs!==null)costs.textContent+=' / GPU draw '+gpuMs.toFixed(1)+' ms';
    resetPeaks();rafPeak=capSkips=0;
    if(cpm>0)costs.textContent+=' · CPM '+cpm.toFixed(2)+' ms';
    if(edits>0||pending)costs.textContent+=' · Edit '+edits.toFixed(2)+' ms · '+pending+' queued';
    debris=chunks=edits=pending=cpm=0;
  }
  return {setVisible,observeTick,begin,end,get isVisible(){return !root.hidden&&!document.hidden;}};
}

