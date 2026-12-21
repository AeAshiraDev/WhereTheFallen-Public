import {FOLEY_MATERIALS,renderFoley} from './world-feedback.js?v=foley2';
self.onmessage = ({data:rate})=>{
  for(let variant=0;variant<5;variant++)for(const material of FOLEY_MATERIALS){
    const wave=renderFoley('break',material,rate,variant);
    self.postMessage({material,variant,wave},[wave.buffer]);
  }
  self.close();
};
