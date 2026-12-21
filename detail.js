const tile=960;
function prepareDetail(){
 const c=$('detail'),W=sharp.naturalWidth,H=sharp.naturalHeight;
 c.hidden=true;
 if(W*H>3500000||W>3800||H>3800)return;
 c.width=W*2;c.height=H*2;
 const g=c.getContext('2d');g.imageSmoothingQuality='high';
 g.drawImage(sharp,0,0,c.width,c.height);
 sharpen(g,c.width,c.height,2,.55);
 c.hidden=false
}
// Bounded unsharp mask, preserving chroma and limiting halos.
function sharpen(g,W,H,radius,strength){
 const frame=g.getImageData(0,0,W,H),d=frame.data,L=new Float32Array(W*H);
 for(let i=0;i<L.length;i++){let j=i*4;L[i]=.21*d[j]+.72*d[j+1]+.07*d[j+2]}
 const dy=radius*W;
 for(let row=radius;row<H-radius;row++)for(let col=radius;col<W-radius;col++){
  const i=row*W+col,j=i*4;
  const contrast=L[i]-(L[i-radius]+L[i+radius]+L[i-dy]+L[i+dy])*.25;
  const amount=Math.max(-13,Math.min(13,contrast*strength));
  d[j]+=amount;d[j+1]+=amount;d[j+2]+=amount
 }
 g.putImageData(frame,0,0)
}
function captureFrame(){
 const c=document.createElement('canvas'),side=r*1.36/(k*power);
 c.width=c.height=tile;
 const g=c.getContext('2d');
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(sharp,(x+ox)/k-side/2,(y+oy)/k-side/2,side,side,0,0,tile,tile);
 c.crop=[(x+ox)/k,(y+oy)/k,side];
 sharpen(g,tile,tile,Math.max(1,Math.min(8,Math.round(tile/side))),.62);
 return c
}
