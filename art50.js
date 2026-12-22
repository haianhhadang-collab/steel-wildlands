'use strict';
// Cached facade relief and soft reflections; world geometry and collision remain unchanged.
function architectureV50(g,o){
 const {x,y,r,style}=o,urban=level===2||level===7,w=r*1.45,d=r*1.18,h=(urban?12+style*5:8+style*1.5)*3,left=x-w/2,front=y+d/2,base=front-h,flat=(urban&&style!==0)||style===3;
 g.save();g.lineJoin='round';g.lineCap='round';
 // Roof fascia and subtle weathered trim, restricted to existing building bounds.
 g.fillStyle='#222f3049';g.fillRect(left,base,w,Math.min(4,h*.15));g.fillStyle=level===5?'#edf8f5a0':'#f1dfb67a';g.fillRect(left,base-.8,w,1.2);
 if(!flat){g.strokeStyle='#4a382d6b';g.lineWidth=.65;g.beginPath();for(let i=0;i<Math.floor(w/6);i++){let xx=left+3+i*6;g.moveTo(xx,base+.5);g.lineTo(xx,base+2.6);}g.stroke();}
 else{g.strokeStyle='#d7e4df70';g.lineWidth=.85;g.beginPath();g.moveTo(left+1,base+5);g.lineTo(left+w-1,base+5);g.stroke();}
 // Corner downpipes and foundation shadow lend depth without adding obstacles.
 for(const side of [-1,1]){let xx=x+side*(w/2-5);g.strokeStyle='#35494a91';g.lineWidth=1.8;g.beginPath();g.moveTo(xx,base+3);g.lineTo(xx,front-3);g.lineTo(xx-side*2,front-1);g.stroke();g.strokeStyle='#d9d5bd78';g.lineWidth=.65;g.beginPath();g.moveTo(xx-.6,base+4);g.lineTo(xx-.6,front-4);g.stroke();}
 // V70: door jambs, threshold, and roof edge relief, entirely inside the existing silhouette.
 if(w>30&&h>12){
  const dh=Math.min(h-4,21),dw=Math.min(19,w*.24),dy=front-dh;
  g.save();g.beginPath();g.rect(left,base,w,h);g.clip();
  g.fillStyle='#1b2b2e70';g.fillRect(x-dw/2-1,dy-1,1.5,dh+1);g.fillRect(x+dw/2,dy-1,1.5,dh+1);
  g.fillStyle='#e9d7ad8c';g.fillRect(x-dw/2-2,dy-2,dw+4,1.4);g.fillRect(x-dw/2-2,dy-2,1,dh+2);
  g.fillStyle='#acb7ad90';g.fillRect(x-dw*.55,front-1.5,dw*1.1,1.5);
  if(urban){for(let yy=base+19;yy<front-5;yy+=19){g.fillStyle='#162b343c';g.fillRect(left+7,yy,w-14,1);g.fillStyle='#e0e5d145';g.fillRect(left+7,yy+1,w-14,.8);}}
  else{for(let side of [-1,1]){let xx=x+side*(w/2-8);g.fillStyle='#d8c8a35c';g.fillRect(xx-1,front-6,3,1);g.fillStyle='#293d3348';g.fillRect(xx-1,front-5,3,1);}}
  g.restore();
  // Gutter lip follows the roof width; no extra collision shape or moving effect.
  g.strokeStyle='#24383a80';g.lineWidth=1.4;g.beginPath();g.moveTo(left-2,base-.8);g.lineTo(left+w+2,base-.8);g.stroke();
  g.strokeStyle=level===5?'#f5fffaad':'#ebdbc285';g.lineWidth=.65;g.beginPath();g.moveTo(left-2,base-1.7);g.lineTo(left+w+2,base-1.7);g.stroke();
 }
 g.restore();
}
function lakeReflectionsV50(g,ox,oy){
 if(world.routeVersion<3)return;
 for(const l of world.lakes){if(l.x+l.rx*1.4<ox||l.x-l.rx*1.4>ox+C||l.y+l.ry*1.4<oy||l.y-l.ry*1.4>oy+C)continue;
  g.save();lakePathV9(g,l,.94);g.clip();
  const rr=rng(world.seed^Math.floor(l.x*179+l.y*113)),cx=l.x-l.rx*.28,cy=l.y-l.ry*.26,rad=Math.max(l.rx,l.ry)*.9;
  let gl=g.createRadialGradient(cx,cy,0,cx,cy,rad);gl.addColorStop(0,'#c1f9e635');gl.addColorStop(.45,'#91dcd51a');gl.addColorStop(1,'#91dcd500');g.fillStyle=gl;g.fillRect(ox,oy,C,C);
  g.lineCap='round';for(let i=0;i<28;i++){let x=l.x+(rr()-.5)*l.rx*1.65,y=l.y+(rr()-.5)*l.ry*1.65,len=6+rr()*Math.min(24,l.rx*.24),lw=.6+rr()*.55;if(x<ox-30||x>ox+C+30||y<oy-5||y>oy+C+5)continue;g.strokeStyle=i%3===0?'#e0fff07d':'#a6e8e04b';g.lineWidth=lw;g.beginPath();g.moveTo(x-len*.5,y);g.quadraticCurveTo(x,y-1.5,x+len*.5,y+.5);g.stroke();}
  g.restore();
 }
}

// V108: roof materials, weathered joints and door step relief; static sprite only.
function architectureV108(g,o){
 const {x,y,r,style}=o,urban=level===2||level===7,w=r*1.45,d=r*1.18,h=(urban?12+style*5:8+style*1.5)*3,left=x-w/2,front=y+d/2,base=front-h,roof=base-d,flat=(urban&&style!==0)||style===3;
 const rr=rng(world.seed^Math.floor(x*197+y*683)^0x108);g.save();g.lineCap='round';
 g.beginPath();g.rect(left+5,roof+4,w-10,d-8);g.clip();
 if(flat){ // weather marks along the parapet, away from solar panels and equipment
  for(let side of [-1,1])for(let i=0;i<8;i++){const xx=x+side*(w*.43-rr()*2),yy=roof+7+rr()*(d-14);g.strokeStyle=level===5?'#e0edec65':'#263e4449';g.lineWidth=.7+rr()*.7;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx-side*(2+rr()*3),yy+1+rr()*3);g.stroke();}
 }else{ // small highlights on tile courses and darker weathered edges
  for(let i=0;i<Math.min(42,Math.floor(w*d/180));i++){const xx=left+6+rr()*(w-12),yy=roof+5+rr()*(d-10);if(Math.abs(yy-(roof+d*.46))<3||xx>x+w*.19&&xx<x+w*.20+12&&yy<roof+d*.12+16)continue;g.strokeStyle=level===5?'#f4ffff93':i%3?'#ead6ad58':'#382d2759';g.lineWidth=.6;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+2+rr()*3,yy+.3);g.stroke();}
 }g.restore();
 // Keep all additions inside the facade.
 g.save();g.beginPath();g.rect(left,base,w,h);g.clip();const dw=Math.min(19,w*.24);g.fillStyle='#172a2d55';g.fillRect(x-dw*.6,front-2.2,dw*1.2,1);g.fillStyle=level===5?'#f1f9f8a0':'#d9c6a47c';g.fillRect(x-dw*.6,front-1.2,dw*1.2,.8);
 for(const side of [-1,1]){const xx=x+side*(w*.5-2);for(let yy=base+8;yy<front-5;yy+=7){g.fillStyle='#32424744';g.fillRect(xx-1,yy,2,.75);}}g.restore();
}
