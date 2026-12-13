// A small Canvas2D recorder for visual review when Chromium cannot start.
// Game drawing functions are executed unchanged; librsvg rasterizes the SVG.
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const multiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const clean=n=>Number(n.toFixed(4));
export class SvgCanvas {
 constructor(w=1280,h=720){this.width=w;this.height=h;this.elements=[];this.defs=[];this.stack=[];this.state={fillStyle:'#000',strokeStyle:'#000',lineWidth:1,globalAlpha:1,font:'10px sans-serif',textAlign:'left',transform:[1,0,0,1,0,0],clips:[],dash:[]};this.path='';for(const key of Object.keys(this.state))if(!['transform','clips','dash'].includes(key))Object.defineProperty(this,key,{get:()=>this.state[key],set:v=>this.state[key]=v});}
 save(){this.stack.push({...this.state,transform:[...this.state.transform],clips:[...this.state.clips]});}
 restore(){this.state=this.stack.pop()||this.state;}
 translate(x,y){this.state.transform=multiply(this.state.transform,[1,0,0,1,x,y]);}
 rotate(a){this.state.transform=multiply(this.state.transform,[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);}
 scale(x,y){this.state.transform=multiply(this.state.transform,[x,0,0,y,0,0]);}
 setTransform(a,b,c,d,e,f){this.state.transform=[a,b,c,d,e,f];}
 transform(a,b,c,d,e,f){this.state.transform=multiply(this.state.transform,[a,b,c,d,e,f]);}
 beginPath(){this.path='';this.point=null;}
 moveTo(x,y){this.path+='M'+clean(x)+' '+clean(y)+' ';this.point=[x,y];}
 lineTo(x,y){this.path+='L'+clean(x)+' '+clean(y)+' ';this.point=[x,y];}
 bezierCurveTo(...a){this.path+='C'+a.map(clean).join(' ')+' ';this.point=a.slice(-2);}
 quadraticCurveTo(...a){this.path+='Q'+a.map(clean).join(' ')+' ';this.point=a.slice(-2);}
 closePath(){this.path+='Z ';}
 rect(x,y,w,h){this.moveTo(x,y);this.lineTo(x+w,y);this.lineTo(x+w,y+h);this.lineTo(x,y+h);this.closePath();}
 roundRect(x,y,w,h,r=0){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.lineTo(x+w-r,y);this.quadraticCurveTo(x+w,y,x+w,y+r);this.lineTo(x+w,y+h-r);this.quadraticCurveTo(x+w,y+h,x+w-r,y+h);this.lineTo(x+r,y+h);this.quadraticCurveTo(x,y+h,x,y+h-r);this.lineTo(x,y+r);this.quadraticCurveTo(x,y,x+r,y);this.closePath();}
 ellipse(x,y,rx,ry,rotation,start,end,ccw=false){
  const point=a=>[x+rx*Math.cos(a)*Math.cos(rotation)-ry*Math.sin(a)*Math.sin(rotation),y+rx*Math.cos(a)*Math.sin(rotation)+ry*Math.sin(a)*Math.cos(rotation)];
  let sweep=end-start;if(Math.abs(sweep)>=Math.PI*2)sweep=ccw?-Math.PI*2:Math.PI*2;else if(ccw&&sweep>0)sweep-=Math.PI*2;else if(!ccw&&sweep<0)sweep+=Math.PI*2;
  let first=point(start);if(this.path)this.lineTo(...first);else this.moveTo(...first);
  const n=Math.max(1,Math.ceil(Math.abs(sweep)/Math.PI));for(let i=1;i<=n;i++){const p=point(start+sweep*i/n);this.path+='A'+[clean(rx),clean(ry),clean(rotation*180/Math.PI),0,ccw?0:1,clean(p[0]),clean(p[1])].join(' ')+' ';this.point=p;}
 }
 arc(x,y,r,start,end,ccw=false){this.ellipse(x,y,r,r,0,start,end,ccw);}
 setLineDash(a){this.state.dash=a;}
 gradient(type,attrs){const id='g'+this.defs.length,stops=[];this.defs.push({id,type,attrs,stops});return {id,addColorStop(offset,color){stops.push({offset,color});}};}
 createLinearGradient(x1,y1,x2,y2){return this.gradient('linearGradient',{x1,y1,x2,y2});}
 createRadialGradient(fx,fy,fr,cx,cy,r){return this.gradient('radialGradient',{fx,fy,fr,cx,cy,r});}
 color(value){return typeof value==='object'?'url(#'+value.id+')':value;}
 emit(content){let transform='matrix('+this.state.transform.map(clean).join(' ')+')',el='<g transform="'+transform+'" opacity="'+this.globalAlpha+'">'+content+'</g>';for(const id of this.state.clips)el='<g clip-path="url(#'+id+')">'+el+'</g>';this.elements.push(el);}
 fill(){this.emit('<path d="'+this.path+'" fill="'+this.color(this.fillStyle)+'"/>');}
 stroke(){this.emit('<path d="'+this.path+'" fill="none" stroke="'+this.color(this.strokeStyle)+'" stroke-width="'+this.lineWidth+'" stroke-linecap="butt" stroke-linejoin="miter"'+(this.state.dash.length?' stroke-dasharray="'+this.state.dash.join(' ')+'"':'')+'/>');}
 clip(){const id='clip'+this.defs.length;this.defs.push('<clipPath id="'+id+'" clipPathUnits="userSpaceOnUse"><path transform="matrix('+this.state.transform.map(clean).join(' ')+')" d="'+this.path+'"/></clipPath>');this.state.clips.push(id);}
 fillRect(x,y,w,h){this.emit('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+this.color(this.fillStyle)+'"/>');}
 fillText(str,x,y){const [size,...family]=this.font.split('px ');let f=family.join('px ');if(f==='Georgia')f='DejaVu Serif';else if(f==='sans-serif')f='DejaVu Sans';this.emit('<text x="'+x+'" y="'+y+'" font-size="'+parseFloat(size)+'" font-family="'+f+'" text-anchor="'+({left:'start',center:'middle',right:'end'}[this.textAlign]||'start')+'" fill="'+this.color(this.fillStyle)+'">'+esc(str)+'</text>');}
 toSvg(){let defs=this.defs.map(d=>typeof d==='string'?d:'<'+d.type+' id="'+d.id+'" gradientUnits="userSpaceOnUse" '+Object.entries(d.attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'>'+d.stops.map(s=>'<stop offset="'+s.offset+'" stop-color="'+s.color+'"/>').join('')+'</'+d.type+'>').join('');return '<svg xmlns="http://www.w3.org/2000/svg" width="'+this.width+'" height="'+this.height+'"><defs>'+defs+'</defs>'+this.elements.join('')+'</svg>';}
}
