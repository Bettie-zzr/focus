const gallery=$('gallery'),mapView=$('map'),rows=$('rows');
$('leave').onclick=()=>gallery.close();
$('exhibit').onclick=()=>{
 rows.replaceChildren();mapView.replaceChildren();
 const W=sharp.naturalWidth,H=sharp.naturalHeight;
 const original=new Image();
 original.src=sharp.src;original.alt=sharp.alt;
 const box=document.createElement('div');box.id='cropBox';
 mapView.append(original,box);
 const street=url==='street.png';
 const examples=street?[
  ['In motion',[[425,551,317],[815,459,423],[1536,548,263]]],
  ['At the edges',[[131,592,255],[1427,332,311],[143,807,254]]]
 ]:[
  ['Across the scene',[.2,.5,.8].map(t=>[W*t,H*.5,Math.min(W*.38,H*.72)])],
  ['A closer look',[[.29,.3],[.5,.5],[.71,.7]].map(([a,b])=>[W*a,H*b,Math.min(W,H)*.29])]
 ];
 const series=[['Your frames',shots.map(s=>s.crop)],...examples];
 series.forEach(([name,crops],i)=>{
  const group=document.createElement('section'),heading=document.createElement('h3'),strip=document.createElement('div');
  heading.textContent=name;
  const tag=document.createElement('small');tag.textContent=i?'Sample':'You';
  heading.append(tag);strip.className='triptych';group.append(heading,strip);rows.append(group);
  crops.forEach(([cx,cy,size],j)=>{
   const button=document.createElement('button'),tileView=document.createElement('canvas');
   const left=cx-size/2,top=cy-size/2;
   button.setAttribute('aria-label',name+', frame '+(j+1));button.setAttribute('aria-pressed','false');
   tileView.width=tileView.height=480;
   const g=tileView.getContext('2d');g.imageSmoothingQuality='high';
   if(i)g.drawImage(sharp,left,top,size,size,0,0,480,480);
   else g.drawImage(shots[j],0,0,480,480);
   button.append(tileView);strip.append(button);
   function select(){
    rows.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    Object.assign(box.style,{left:left/W*100+'%',top:top/H*100+'%',width:size/W*100+'%',height:size/H*100+'%'});
   }
   button.onclick=button.onfocus=select;
   button.onpointerenter=e=>{if(e.pointerType==='mouse')select()};
   if(!i&&!j)select()
  })
 });
 gallery.showModal();gallery.scrollTop=0
}
