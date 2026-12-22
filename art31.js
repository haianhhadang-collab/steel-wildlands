'use strict';
// V31: soft shoreline depth, flowing highlight ribbons and fine seeded ripples.
// Art only: cached in the same tile, independent from physics and graphics profiles.
function waterDepthV31(g,ox,oy){
 if(world.routeVersion<3)return;g.save();g.lineCap='round';g.lineJoin='round';
 for(const v of world.rivers){if(v.x-v.amp-v.width*1.7>ox+C||v.x+v.amp+v.width*1.7<ox)continue;
  const pts=[];for(let y=Math.floor((oy-36)/8)*8;y<=oy+C+40;y+=8)pts.push({x:world.riverX(v,y),y,h:riverHalf(v,y)});
  g.save();g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x-p.h*.97,p.y):g.moveTo(p.x-p.h*.97,p.y));for(let i=pts.length-1;i>=0;i--)g.lineTo(pts[i].x+pts[i].h*.97,pts[i].y);g.closePath();g.clip();
  // Depth contour follows the varying river width, not an artificial straight stripe.
  for(let side of [-1,1])for(let band of [0,1,2]){g.beginPath();pts.forEach((p,i)=>{let x=p.x+side*p.h*(.91-band*.065);i?g.lineTo(x,p.y):g.moveTo(x,p.y)});g.lineWidth=[5,8,12][band];g.strokeStyle=['#97e5cc38','#4cc5be24','#1a8caa20'][band];g.stroke();}
  for(let y=Math.floor((oy-40)/26)*26;y<oy+C+40;y+=26){let rr=rng(world.seed^Math.imul(y+301,17117)^Math.floor(v.x*91));for(let k=0;k<3;k++){let yy=y+rr()*20,x=world.riverX(v,yy)+(rr()-.5)*riverHalf(v,yy)*1.6,len=5+rr()*18,bend=2+rr()*3;if(x<ox-35||x>ox+C+35)continue;g.beginPath();g.moveTo(x-len*.5,yy);g.quadraticCurveTo(x,yy-bend,x+len*.5,yy+rr()*2);g.strokeStyle=k===0?'#c6f8e970':'#7bd9dc38';g.lineWidth=k===0?.9:1.2;g.stroke();}}
  // Broader broken reflections, deterministic per river segment and cached.
  for(let yy=Math.floor((oy-32)/42)*42;yy<=oy+C+32;yy+=42){const rr=rng(world.seed^Math.imul(yy+771,12893)^Math.floor(v.x*29));let y=yy+rr()*18,x=world.riverX(v,y)+(rr()-.5)*riverHalf(v,y)*1.45,len=8+rr()*19;if(x<ox-35||x>ox+C+35)continue;g.beginPath();g.moveTo(x-len*.5,y);g.quadraticCurveTo(x,y-1.8,x+len*.5,y+.8);g.lineWidth=.8;g.strokeStyle='#e0fff066';g.stroke();g.beginPath();g.moveTo(x-len*.25,y+3);g.lineTo(x+len*.23,y+3.5);g.strokeStyle='#84d8d444';g.stroke();}
  g.restore();
 }
 for(const l of world.lakes){if(l.x+l.rx*1.4<ox||l.x-l.rx*1.4>ox+C||l.y+l.ry*1.4<oy||l.y-l.ry*1.4>oy+C)continue;g.save();lakePathV9(g,l,.98);g.clip();for(let i=0;i<3;i++){lakePathV9(g,l,.94-i*.055);g.strokeStyle=['#b8eed14d','#7cd6cf30','#3ca8b52a'][i];g.lineWidth=[5,9,14][i];g.stroke();}let r=Math.max(l.rx,l.ry),grad=g.createRadialGradient(l.x-l.rx*.24,l.y-l.ry*.3,0,l.x,l.y,r);grad.addColorStop(0,'#0c466b37');grad.addColorStop(.65,'#0f678a14');grad.addColorStop(1,'#6bd1ba00');g.fillStyle=grad;g.fillRect(ox,oy,C,C);
 // Reflected sky: scattered short, low-contrast ribbons clipped to actual water.
 const rr=rng(world.seed^Math.floor(l.x*487+l.y*733));g.lineCap='round';for(let i=0;i<48;i++){let x=l.x+(rr()-.5)*l.rx*1.72,y=l.y+(rr()-.5)*l.ry*1.72,w=6+rr()*19;if(x+w<ox||x-w>ox+C||y<oy-8||y>oy+C+8)continue;g.beginPath();g.moveTo(x-w*.5,y);g.quadraticCurveTo(x,y-2,x+w*.5,y+.8);g.strokeStyle=i%4===0?'#e5fff17d':'#a6e5db44';g.lineWidth=i%4===0?1.1:.7;g.stroke();}
 g.restore();}
 g.restore();
}
