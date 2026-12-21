// Debug-only GPU time. Never block the CPU waiting on a result.
export function makeGpuTimer(gl){
  const core=typeof gl?.createQuery==="function";
  const del=q=>core?gl.deleteQuery(q):ext.deleteQueryEXT(q);
  const result=(q,ready)=>core?gl.getQueryParameter(q,ready?gl.QUERY_RESULT_AVAILABLE:gl.QUERY_RESULT):ext.getQueryObjectEXT(q,ready?ext.QUERY_RESULT_AVAILABLE_EXT:ext.QUERY_RESULT_EXT);
  let ext,enabled=false,active=null,next=0,ms=null;
  const pending=[];
  function reset(){
    if(ext&&!gl.isContextLost())for(const query of pending)del(query);
    pending.length=0;active=null;next=0;ms=null;
  }
  return {
    begin(time,visible){
      if(!visible||gl?.isContextLost()){if(enabled)reset();enabled=false;return;}
      enabled=true;
      if(ext===undefined)ext=gl?.getExtension(core?'EXT_disjoint_timer_query_webgl2':'EXT_disjoint_timer_query')??null;
      if(!ext)return;
      if(pending.length&&result(pending[0],true)){
        if(gl.getParameter(ext.GPU_DISJOINT_EXT)){reset();return;}
        const q=pending.shift(),elapsed=result(q,false)/1e6;
        if(Number.isFinite(elapsed)&&elapsed>=0)ms=elapsed;
        del(q);
      }
      if(time<next||pending.length>=4)return;
      next=time+125;
      active=core?gl.createQuery():ext.createQueryEXT();
      if(active){if(core)gl.beginQuery(ext.TIME_ELAPSED_EXT,active);else ext.beginQueryEXT(ext.TIME_ELAPSED_EXT,active); }
    },
    end(){
      if(!active)return;
      if(gl.isContextLost()){reset();return;}
      if(core)gl.endQuery(ext.TIME_ELAPSED_EXT);else ext.endQueryEXT(ext.TIME_ELAPSED_EXT);pending.push(active);active=null;
    },
    get ms(){return ms;}
  };
}
