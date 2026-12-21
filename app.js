const $=id=>document.getElementById(id),scene=$('scene'),sharp=$('sharp'),soft=$('soft'),review=$('review'),sheet=$('sheet'),shots=[];
const wide=.7;let power=wide;
let x,y,r,w,h,ox,oy,k,sound=true,audio,locked=false,url='street.png',ready=false;
function aim(a,b){
 const m=r*.68/Math.min(power,1);
 x=Math.max(m,Math.min(w-m,a));y=Math.max(m,Math.min(h-m,b));
 scene.style.cssText='--x:'+x+'px;--y:'+y+'px;--r:'+r+'px;--power:'+power+'';
 if(!ready)return;
 k=Math.max(w/sharp.naturalWidth,h/sharp.naturalHeight);
 const base=m;
 let px=(x-base)/(w-2*base),py=(y-base)/(h-2*base);
 ox=(sharp.naturalWidth*k-w)*px;oy=(sharp.naturalHeight*k-h)*py;
 soft.style.objectPosition=sharp.style.objectPosition=px*100+'% '+py*100+'%';
 $("detail").style.objectPosition=sharp.style.objectPosition;
}
function initialAim(){aim(w/2,h/2)}
function layout(){w=scene.clientWidth;h=scene.clientHeight;r=radiusForZoom();initialAim()}
window.onresize=layout;
sharp.onload=()=>{ready=true;layout();prepareDetail()};
soft.src=sharp.src=url;layout();
function render(){
 $('counter').textContent='Frames '+String(shots.length).padStart(2,'0')+' / 03';
 $('strip').replaceChildren();
 for(let i=0;i<3;i++){
 const b=document.createElement('button');b.textContent='0'+(i+1);b.disabled=!shots[i];
 if(i===shots.length)b.className='next';
 if(shots[i]){let im=new Image();im.src=shots[i].toDataURL('image/jpeg',.9);im.alt='Remove frame '+(i+1);b.title=im.alt;b.replaceChildren(im);b.onclick=()=>{shots.splice(i,1);render()}}
 $('strip').append(b)
 }
 $('show').disabled=shots.length!==3;$('show').style.opacity=shots.length===3?1:.68;
 $('snap').setAttribute('aria-label',shots.length===3?'View contact sheet':'Capture frame');
 $('hint').innerHTML=shots.length===3?'Tap a frame to remove it':'<span class="mouse">Pinch to zoom · Click to capture</span><span class="touch">Drag to focus · Pinch to zoom</span>';
}
render();
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',sound);$('waves').setAttribute('d',sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m-6 0 6-6')};
function clickSound(){
 if(!sound)return;
 try{audio??=new AudioContext();audio.resume();for(let t of [0,.085]){
 const s=audio.createBufferSource(),buf=audio.createBuffer(1,2400,44100),d=buf.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*Math.exp(-i/470)*.7;
 s.buffer=buf;s.playbackRate.value=t?.64:1;s.connect(audio.destination);s.start(audio.currentTime+t)
 }}catch{}
}
function snap(){
 if(!ready||locked||review.open)return;
 if(shots.length===3)return show();
 const c=captureFrame();
 locked=true;clickSound();shots.push(c);render();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 $('flash').animate([{opacity:0},{opacity:.78,offset:.15},{opacity:0}],310);
 $('strip').children[shots.length-1].animate([{opacity:0,transform:'translateY(-16px)'},{opacity:1,transform:'none'}],360)}
 setTimeout(()=>{locked=false;if(shots.length===3&&!review.open)show()},420)
}
$('snap').onclick=snap;
document.onkeydown=e=>{
 if(review.open||scene.closest("main").inert)return;
 if(e.key.startsWith('Arrow')){e.preventDefault();aim(x+12*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+12*((e.key==='ArrowDown')-(e.key==='ArrowUp')));scene.focus()}
 if((e.key===' '||e.key==='Enter')&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)snap()}
};
let sheetURL;

function show(){
 if(shots.length!==3)return;
 sheet.width=3*tile;sheet.height=tile;
 const g=sheet.getContext("2d");g.fillStyle="white";g.fillRect(0,0,sheet.width,tile);
 shots.forEach((frame,i)=>g.drawImage(frame,i*tile,0));
 if(sheetURL)URL.revokeObjectURL(sheetURL);
 const bytes=Uint8Array.from(atob(sheet.toDataURL("image/jpeg",.98).split(",")[1]),ch=>ch.charCodeAt(0));
 sheetURL=URL.createObjectURL(new Blob([bytes],{type:"image/jpeg"}));
 $("print").src=$("save").href=sheetURL;
 review.showModal()
}
$('show').onclick=show;$('back').onclick=()=>review.close();
function clearRoll(){shots.length=0;render();review.close();layout()}
$('reset').onclick=clearRoll;
$('pick').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 let next=URL.createObjectURL(f),test=new Image();test.src=next;
 try{await test.decode()}catch{URL.revokeObjectURL(next);return alert('Please try a JPG or PNG photo.')}
 if(shots.length&&!confirm('Clear your current frames and open this photo?')){URL.revokeObjectURL(next);return}
 if(url.startsWith('blob:'))URL.revokeObjectURL(url);url=next;power=wide;updateZoom();ready=false;soft.src=sharp.src=url;sharp.alt='Your photo';clearRoll()
}
function radiusForZoom(){return Math.min(w*.30,h*.217)*(1+.12*Math.log2(power))}
function updateZoom(){
 $("detail").style.opacity=Math.min(1,Math.max(0,(power-1)*1.5));
 $('ratio').textContent=(Number.isInteger(power*10)?power.toFixed(1):power.toFixed(2))+'×';
 $('minus').disabled=power<=wide;
 $('plus').disabled=power>=3;
}
function zoomTo(value){
 power=Math.max(wide,Math.min(3,value));
 r=radiusForZoom();aim(x,y);updateZoom();
}
$('minus').onclick=()=>zoomTo(step(-1));
$('plus').onclick=()=>zoomTo(step(1));
$('ratio').onclick=()=>zoomTo(wide);
updateZoom();
const camera=document.querySelector('main');
const canZoom=()=>!camera.inert&&!review.open&&ready;
let gestureBase=null;
camera.addEventListener('wheel',e=>{
 if(!canZoom()||!e.ctrlKey)return;
 e.preventDefault();
 if(gestureBase===null)zoomTo(power*Math.exp(-e.deltaY*(e.deltaMode?.08:.012)));
},{passive:false});
for(const name of ['gesturestart','gesturechange','gestureend']){
 camera.addEventListener(name,e=>{
  if(!canZoom())return;
  e.preventDefault();
  if(name==='gestureend'){gestureBase=null;return}
  if(touches.size>=2)return;
  if(name==='gesturestart')gestureBase=power;
  if(gestureBase!==null&&e.scale>0)zoomTo(gestureBase*e.scale);
 },{passive:false})
}
window.addEventListener('keydown',e=>{
 if(!canZoom()||e.ctrlKey||e.metaKey||e.altKey||!['+','=','-','0'].includes(e.key))return;
 e.preventDefault();zoomTo(e.key==='0'?wide:step(e.key==='-'?-1:1))
});
const touches=new Map();
let baseline,wasPinch=false;
function distance(){
 const [a,b]=touches.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
}
scene.onpointerdown=e=>{
 if(e.button!==0)return;
 scene.setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'){
  touches.set(e.pointerId,e);
  if(touches.size===2){wasPinch=true;gestureBase=null;baseline=distance()/power}
  return
 }
 aim(e.clientX,e.clientY)
};
scene.onpointermove=e=>{
 if(e.pointerType==='touch'){
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,e);
  if(touches.size===2)zoomTo(distance()/baseline);
  else if(!wasPinch)aim(e.clientX,e.clientY)
 }else if(gestureBase===null)aim(e.clientX,e.clientY)
};
scene.onpointercancel=scene.onpointerup=e=>{
 if(e.pointerType==='touch'){
  if(!wasPinch&&e.type==='pointerup')aim(e.clientX,e.clientY);
  touches.delete(e.pointerId);if(!touches.size)wasPinch=false
 }else if(e.type==='pointerup'&&e.pointerType==='mouse'&&e.button===0)snap()
};
window.addEventListener('blur',()=>{gestureBase=null;touches.clear();wasPinch=false});
function step(direction){
 return direction>0 ? (Math.floor(power*4+.0001)+1)/4 : (Math.ceil(power*4-.0001)-1)/4
}
