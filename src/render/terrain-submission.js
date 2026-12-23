import {isGL2} from './gl-profile.js?v=1';

const sizes=[3,2,3,1,1],offsets=[0,12,20,32,36];

// Only bound inside terrain submission; the rest of the renderer keeps the
// default VAO. Buffer contents can change while its attribute layout remains valid.
export function makeTerrainSubmission(gl,legacy=false){
  const vao=!legacy&&(isGL2(gl)?{createVertexArrayOES:()=>gl.createVertexArray(),bindVertexArrayOES:v=>gl.bindVertexArray(v),deleteVertexArrayOES:v=>gl.deleteVertexArray(v)}:gl?.getExtension('OES_vertex_array_object'));
  const multi=!legacy&&gl?.getExtension('WEBGL_multi_draw');
  const maxAttribs=gl?.getParameter(gl.MAX_VERTEX_ATTRIBS)??0;
  const layouts=new WeakMap();
  let bound=false,defaultIndex=false,active=!legacy,firsts=new Int32Array(16),counts=new Int32Array(16);
  function attributes(buffer,locations){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let k=0;k<locations.length;k++){
      const loc=locations[k];if(loc<0)continue;
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sizes[k],gl.FLOAT,false,40,offsets[k]);
    }
  }
  function bind(buffer,locations,index=null){
    if(!active||!vao||!buffer){end();attributes(buffer,locations);if(index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);defaultIndex=true;}return;}
    let art=layouts.get(buffer);if(!art){art=new Map();layouts.set(buffer,art);}
    let state=art.get(locations);
    if(state&&state.index!==index){vao.deleteVertexArrayOES(state.vao);art.delete(locations);state=null;}
    if(!state){
      const v=vao.createVertexArrayOES();
      if(!v){end();attributes(buffer,locations);if(index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);defaultIndex=true;}return;}
      state={vao:v,index};art.set(locations,state);vao.bindVertexArrayOES(v);bound=true;attributes(buffer,locations);
      if(index)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    }else{vao.bindVertexArrayOES(state.vao);bound=true;}
  }
  function end(){if(bound){vao.bindVertexArrayOES(null);bound=false;}if(defaultIndex){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);defaultIndex=false;}}
  function release(buffer){
    const states=layouts.get(buffer);if(!states)return;
    end();for(const state of states.values())vao.deleteVertexArrayOES(state.vao);layouts.delete(buffer);
  }
  function drawRange(first,count,index,type=gl.UNSIGNED_SHORT){
    if(index)gl.drawElements(gl.TRIANGLES,count,type,first*(type===gl.UNSIGNED_INT?4:2));else gl.drawArrays(gl.TRIANGLES,first,count);
  }
  function drawRanges(plan,index=null,type=gl.UNSIGNED_SHORT){
    const n=plan.length/2;
    if(n>1&&active&&multi&&(!index||typeof multi.multiDrawElementsWEBGL==="function")){
      if(n>firsts.length){const capacity=2**Math.ceil(Math.log2(n));firsts=new Int32Array(capacity);counts=new Int32Array(capacity);}
      for(let i=0;i<n;i++){firsts[i]=plan[i*2]*(index?(type===gl.UNSIGNED_INT?4:2):1);counts[i]=plan[i*2+1];}
      if(index)multi.multiDrawElementsWEBGL(gl.TRIANGLES,counts,0,type,firsts,0,n);
      else multi.multiDrawArraysWEBGL(gl.TRIANGLES,firsts,0,counts,0,n);
    }else for(let i=0;i<plan.length;i+=2)drawRange(plan[i],plan[i+1],index,type);
  }
  return {bind,end,release,drawRange,drawRanges,maxAttribs,setEnabled(value){end();active=!!value;},supports:{vao:!!vao,multi:!!multi}};
}

