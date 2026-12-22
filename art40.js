'use strict';
// Subtle world-aligned, seeded ground tones and fine blade clusters. No per-frame filters.
function landLightV40(g,ox,oy,fast=false){
 const colors=[['#d9e879','#315c29'],['#a8cf68','#194a31'],['#d2d5ad','#5b685c'],['#ffe1a5','#a2673b'],['#e0ef87','#357b48'],['#f4ffff','#6c9bad'],['#f1bf7c','#8d4f37'],['#c9d89a','#435848']][level];
 g.save();for(let j=Math.floor((oy-135)/190);j<=Math.floor((oy+C+135)/190);j++)for(let i=Math.floor((ox-135)/190);i<=Math.floor((ox+C+135)/190);i++){
  let rr=rng(world.seed^Math.imul(i+231,61357)^Math.imul(j+391,77137)),x=i*190+rr()*190,y=j*190+rr()*190,r=75+rr()*60;
  let col=colors[rr()<.62?0:1];let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col+'31');a.addColorStop(.6,col+'18');a.addColorStop(1,col+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
 }
 if(!fast&&[0,1,4,7].includes(level))for(let j=Math.floor((oy-16)/47);j<=Math.floor((oy+C+16)/47);j++)for(let i=Math.floor((ox-16)/47);i<=Math.floor((ox+C+16)/47);i++){
  let rr=rng(world.seed^Math.imul(i+17,7127)^Math.imul(j+129,88937)),x=i*47+rr()*47,y=j*47+rr()*47;
  if(rr()<.58||world.road(x,y)||world.trail(x,y)||!world.safe(x,y,13))continue;
  g.beginPath();for(let k=0;k<8;k++){let xx=x+(rr()-.5)*15,yy=y+(rr()-.5)*9,h=2+rr()*5;g.moveTo(xx,yy);g.quadraticCurveTo(xx+1,yy-h*.65,xx+(rr()-.5)*5,yy-h);}
  g.strokeStyle='#e7eb9b68';g.lineWidth=.75;g.stroke();
  }
 // V83: sparse biome-specific ground clusters, baked only in detailed tiles.
 if(!fast)for(let j=Math.floor((oy-12)/83);j<=Math.floor((oy+C+12)/83);j++)for(let i=Math.floor((ox-12)/83);i<=Math.floor((ox+C+12)/83);i++){
  const rr=rng(world.seed^Math.imul(i+741,31469)^Math.imul(j+321,95629)),x=i*83+rr()*83,y=j*83+rr()*83;
  if(rr()<.46||world.road(x,y)||world.trail(x,y)||!world.safe(x,y,10))continue;
  const rocky=[2,3,5,6].includes(level),tone=colors[1];
  for(let k=0;k<3;k++){const xx=x+(rr()-.5)*15,yy=y+(rr()-.5)*8,sz=1.4+rr()*2.1;
   if(rocky){ellipse(g,xx+1,yy+1,sz+1,sz*.68,tone+'46');poly(g,[[xx-sz,yy],[xx-sz*.3,yy-sz*.8],[xx+sz*.65,yy-sz*.5],[xx+sz,yy+.4],[xx,yy+sz*.55]],colors[0]+'85',tone+'82');}
   else{g.strokeStyle=tone+'88';g.lineWidth=.75;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx-2,yy-2,xx-3,yy-5);g.moveTo(xx,yy);g.quadraticCurveTo(xx+2,yy-3,xx+3,yy-6);g.stroke();g.fillStyle=colors[0]+'a0';g.fillRect(xx+2.2,yy-6,.8,1.5);}
  }
 }g.restore();
}

// V42: woodland floor, deterministic and static.
function woodlandFloorV42(g,ox,oy){
 if(![0,1,4,5,7].includes(level))return;
 const snow=level===5;g.save();
 for(const o of tileObjectsV27(ox,oy)){if(o.kind!=='tree')continue;
  const r=o.r,rr=rng(world.seed^Math.floor(o.x*311+o.y*617)),radius=r*1.25+9;
  const gr=g.createRadialGradient(o.x,o.y,0,o.x,o.y,radius);gr.addColorStop(0,snow?'#6d8a9460':'#59472d58');gr.addColorStop(.55,snow?'#829ca735':'#65583c35');gr.addColorStop(1,'#65583c00');ellipse(g,o.x,o.y,radius,radius*.72,gr);
  for(let i=0;i<12;i++){let a=rr()*TAU,d=(.6+rr()*.7)*r,x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d*.78,s=1+rr()*2.2;
   if(x<ox-5||x>ox+C+5||y<oy-5||y>oy+C+5||world.road(x,y)||world.water(x,y)||world.trail(x,y))continue;g.fillStyle=snow?(i%3?'#ecf9f3a0':'#849eab80'):(i%3?'#ae995f80':'#4d623c99');g.beginPath();g.ellipse(x,y,s,s*.43,a,0,TAU);g.fill();
  }
  // Small fern clusters around mature trees: decorative only.
  if(!snow&&r>=40){for(let j=0;j<3;j++){let fr=rng(world.seed^Math.floor(o.x*911+o.y*379)^Math.imul(j+1,57901)),a=fr()*TAU,d=r+14+fr()*20,x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d;if(x<ox-12||x>ox+C+12||y<oy-12||y>oy+C+12||world.road(x,y)||world.trail(x,y)||!world.safe(x,y,4))continue;let size=5+fr()*5;g.save();g.translate(x,y);g.rotate(fr()*TAU);for(let k=0;k<6;k++){let angle=k*TAU/6;g.save();g.rotate(angle);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(size*.35,-size*.52,0,-size);g.quadraticCurveTo(-size*.27,-size*.5,0,0);g.fillStyle=k%2?'#537a3fbc':'#90b75dba';g.fill();g.strokeStyle='#c1d48e75';g.lineWidth=.5;g.beginPath();g.moveTo(0,0);g.lineTo(0,-size*.9);g.stroke();g.restore();}g.restore();}}
 }g.restore();
}
