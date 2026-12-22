'use strict';
// Cached paint details: no new collision bodies, particles, or per-frame geometry.
function finishVehicleV23(g,f,b,col,heavy,dead){if(dead)return;g.save();g.lineWidth=.45;
 for(const y of [-b+1.4,b-1.4]){g.strokeStyle='#eaf5f480';g.beginPath();g.moveTo(-f+5,y);g.lineTo(f-7,y);g.stroke();}
 // Hood sculpting, small radiator vents, and polished bumper edges.
 for(const sign of [-1,1]){let y=sign*b*.54;poly(g,[[12,y*.64],[f-5,y],[f-5,y+sign*1.8],[13,y+sign*1.6]],shade(col,.72));g.fillStyle='#bfe8f28c';g.fillRect(f-4.7,sign>0?b-7:-b+3,1,3);g.fillStyle='#ffc6a0';g.fillRect(-f+1.2,sign>0?b-5:-b+3,.7,2);}
 g.fillStyle='#8fa3a8';g.fillRect(f-.7,-b*.35,.8,b*.7);g.fillStyle='#e8eef0';g.fillRect(f-1,-b*.28,.6,b*.56);
 if(heavy){for(let y of [-b+3,b-5]){g.fillStyle='#172b32';g.fillRect(-f+5,y,8,2);for(let x=-f+6;x<-f+12;x+=2){g.fillStyle='#a7b5b3';g.fillRect(x,y+.3,.55,1.4)}}}
 g.restore();}
// Broad, low-contrast, world-aligned ground patches and grass blades baked only once.
function groundFinishV23(g,ox,oy){let dry=level===3||level===6,snow=level===5,city=level===2;g.save();
 for(let j=Math.floor((oy-22)/38);j<=Math.floor((oy+C+22)/38);j++)for(let i=Math.floor((ox-22)/38);i<=Math.floor((ox+C+22)/38);i++){
  let r=rng(world.seed^Math.imul(i+227,93251)^Math.imul(j+311,73529)),x=i*38+6+r()*26,y=j*38+6+r()*26;
  if(r()<.38||world.road(x,y)||world.trail(x,y)||!world.safe(x,y,8))continue;
  let n=4+r()*7;ellipse(g,x,y,n,n*.45,dry?'#865b3c16':snow?'#67859115':'#304b3017');
  if(dry||snow){g.strokeStyle=dry?'#f3d39b55':'#ffffff80';g.lineWidth=.7;g.beginPath();g.moveTo(x-n*.8,y);g.quadraticCurveTo(x,y-n*.32,x+n*.7,y-.6);g.stroke();continue;}
  if(city&&r()<.6)continue;
  for(let k=0;k<3;k++){let xx=x+(r()-.5)*n*1.5,yy=y+(r()-.5)*n*.7;if(world.road(xx,yy)||world.trail(xx,yy)||world.water(xx,yy))continue;let h=2+r()*4;g.lineWidth=.75;g.strokeStyle=k===1?'#b8cd785f':'#385e3580';g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx-1,yy-h*.6,xx+(r()-.5)*3,yy-h);g.stroke();}
 }
 g.restore();}
