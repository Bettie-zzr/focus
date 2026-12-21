history.scrollRestoration='manual';
const intro=$('intro'),lens=$('lens'),main=document.querySelector('main'),title=$('title'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
const ease=(p,l,h)=>{let t=Math.max(0,Math.min(1,(p-l)/(h-l)));return t*t*(3-2*t)};
let active=false;
function transition(){
 if(scrollY>0)endFocus();
 const p=Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight)));
 const d=$('dot').getBoundingClientRect(),u=ease(p,0,.38),v=ease(p,.26,.76),z=ease(p,.58,1),size=Math.min(innerWidth,innerHeight);
 const full=Math.hypot(innerWidth,innerHeight)/2+2;
 const radius=d.width/2+size*(.075*u+.29*v)+full*1.55*z;
 lens.style.left=(d.left+d.width/2)*(1-u)+innerWidth*u/2+'px';
 lens.style.top=(d.top+d.height/2)*(1-u)+innerHeight*u/2+'px';
 lens.style.width=lens.style.height=radius*2+'px';
 $('glass').style.opacity=$('ticks').style.opacity=ease(p,.18,.43);
 $('ticks').style.transform='rotate('+p*145+'deg)';
 title.style.opacity=1-ease(p,.025,.265);
 $('enter').style.opacity=1-ease(p,0,.12);
 const opening=Math.min(full,radius*.65*ease(p,.4,.74));
 lens.style.display=reduced.matches||p>=.999?'none':'block';
 $('dot').style.visibility=reduced.matches?'visible':'hidden';
 main.style.clipPath=p>=.999||reduced.matches?'none':'circle('+opening+'px at center)';
 main.style.opacity=reduced.matches?ease(p,.1,.95):1;
 const alpha=ease(p,.74,.99);
 for(let el of document.querySelectorAll('header,footer,#trigger,#ring,#zoom'))el.style.opacity=alpha;
 if(active!==(p>=.999)){
 active=!active;main.inert=!active;intro.inert=active;
 if(active)initialAim();
 }
}
function travel(end){scrollTo({top:end?document.documentElement.scrollHeight:0,behavior:!end||reduced.matches?'instant':'smooth'})}
$('enter').onclick=()=>travel(true);
addEventListener('scroll',transition,{passive:true});addEventListener('resize',transition);
addEventListener('keydown',e=>{if(!active&&[' ','Enter'].includes(e.key)){e.stopImmediatePropagation();e.preventDefault();travel(true)}},true);
transition();
let settle;
addEventListener('scroll',()=>{
 clearTimeout(settle);
 settle=setTimeout(()=>{
 const ratio=scrollY/(document.documentElement.scrollHeight-innerHeight);
 if(ratio>.91&&ratio<.999)travel(true);
 },180)
},{passive:true});
function endFocus(){document.body.classList.remove('focusing')}
if(reduced.matches)endFocus();
$('enter').addEventListener('animationend',event=>{if(event.animationName==='promptIn')endFocus()});
setTimeout(endFocus,2100);
reduced.addEventListener('change',()=>{endFocus();transition()});
const iris=$('seams');
function drawIris(offset,angle){
 const line='M'+(-offset/Math.sqrt(3))+' '+(-offset)+'H'+Math.sqrt(441-offset*offset);
 for(const edge of iris.children)edge.setAttribute('d',line);
 iris.setAttribute('transform','rotate('+angle+')');
}
let closing=false;
$('home').onclick=()=>{
 clearTimeout(settle);
 if(closing)return;
 if(reduced.matches)return travel(false);
 closing=true;
 const start=performance.now();
 function closeIris(now){
  const t=(now-start)/215;
  drawIris(8+3*ease(t,0,.31)-11*ease(t,.31,.86),-10*ease(t,0,.31)+24*ease(t,.31,.86));
  if(t<1)return requestAnimationFrame(closeIris);
  travel(false);closing=false;drawIris(8,0)
 }
 requestAnimationFrame(closeIris)
};
