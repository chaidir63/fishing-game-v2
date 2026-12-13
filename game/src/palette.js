import { phase } from './config.js';
export function palette(s) {
  const p=phase(s),deep=s.spot===2;
  return {
    sky: p==='DUSK'?['#889eaa','#f1c0a1','#fce3b0']:p==='DAWN'?['#aac9c4','#f4d5ab','#fff1c6']:['#80b5bd','#dce4c9','#f9e9b8'],
    far:p==='DUSK'?'#708c84':'#87aaa0',near:p==='DUSK'?'#416c64':'#4c8172',
    top:deep?'#539c9f':s.spot===1?'#76aa81':'#6db9aa',
    mid:deep?'#26667d':s.spot===1?'#356e60':'#318d86',
    bottom:deep?'#143b54':s.spot===1?'#224d48':'#1e5b60',
    sand:deep?'#587675':'#a9b077',gold:'#f5d58b'
  };
}
