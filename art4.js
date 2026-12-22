'use strict';
// V4 visual layers: deterministic world-space decoration, cached in the terrain tiles.
function terrainV4(g,ox,oy,fast=false){
 const dry=level===3||level===6,snow=level===5,city=level===2||level===7;
 const pal=snow?['#e5f4f6','#99b4be','#bdced4']:dry?['#e8bd82','#925a38','#c38c59']:city?['#b7c6a0','#536e57','#8fa379']:['#b4cd78','#365f3b','#719851'];
 for(let j=Math.floor((oy-140)/100);j<=Math.floor((oy+C+140)/100);j++)for(let i=Math.floor((ox-140)/100);i<=Math.floor((ox+C+140)/100);i++){
  const r=rng(world.seed^Math.imul(i+123,77617)^Math.imul(j+234,51287)),x=i*100+r()*100,y=j*100+r()*100,rad=58+r()*70;
  let gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,pal[Math.floor(r()*3)]+'80');gr.addColorStop(1,pal[1]+'00');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2);
 }
 if(!fast)for(let j=Math.floor((oy-12)/15);j<=Math.floor((oy+C+12)/15);j++)for(let i=Math.floor((ox-12)/15);i<=Math.floor((ox+C+12)/15);i++){
  let r=rng(world.seed^Math.imul(i+71,98317)^Math.imul(j+23,71633)),x=i*15+r()*15,y=j*15+r()*15;if(world.road(x,y)||world.water(x,y))continue;
  let n=r();if(dry||snow){g.strokeStyle=n<.5?'#fff3d52c':'#624a3626';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+3+r()*8,y-1-r()*2);g.stroke();continue}
  if(n<.64){let s=2+r()*4;g.strokeStyle=n<.3?'#dae79780':'#365f396d';g.lineWidth=.85;g.beginPath();g.moveTo(x-2,y);g.quadraticCurveTo(x-4,y-s*.6,x-5,y-s);g.moveTo(x,y);g.quadraticCurveTo(x,y-s*.6,x+1,y-s-1);g.moveTo(x+2,y);g.lineTo(x+5,y-s*.75);g.stroke();if(n<.045){ellipse(g,x+1,y-s-1,1.45,1.15,level===4?'#f4c4d4':'#ffe6ab')}}
 }
 // Fields only in suitable open areas, with visible furrows and crop rows.
 if(level===0||level===7)for(let j=Math.floor((oy-80)/180);j<=Math.floor((oy+C+80)/180);j++)for(let i=Math.floor((ox-80)/180);i<=Math.floor((ox+C+80)/180);i++){
 let r=rng(world.seed^Math.imul(i+47,35317)^Math.imul(j+61,47497)),x=i*180+r()*180,y=j*180+r()*180;if(r()>.27||!world.safe(x,y,52)||world.road(x,y)||[[-52,-36],[52,-36],[-52,36],[52,36]].some(([a,b])=>world.road(x+a,y+b)||world.water(x+a,y+b)))continue;
 g.fillStyle='#987d4d';g.fillRect(x-48,y-32,96,64);g.fillStyle='#c8b76c';g.fillRect(x-46,y-30,92,60);for(let k=-26;k<=26;k+=7){g.strokeStyle='#6c783c';g.lineWidth=3;g.beginPath();g.moveTo(x-43,y+k);g.lineTo(x+43,y+k);g.stroke();g.strokeStyle='#d8d690';g.lineWidth=1;g.beginPath();g.moveTo(x-43,y+k-2);g.lineTo(x+43,y+k-2);g.stroke()}
 }
}
function waterV4(g,ox,oy){
 const bank=level===5?'#e5edf0':level===6?'#b98d6d':'#c8c49c';
 for(const v of world.rivers){let points=[];for(let y=oy-30;y<=oy+C+30;y+=6)points.push({x:world.riverX(v,y),y});for(const [factor,extra,col] of [[1,12,bank],[1,0,'#78c1bc'],[.91,0,world.m[4]],[.67,0,shade(world.m[4],.83)],[.36,0,shade(world.m[4],.70)]]){let p=points.map(a=>[a.x-v.width*factor-extra,a.y]).concat([...points].reverse().map(a=>[a.x+v.width*factor+extra,a.y]));poly(g,p,col)}
 }
 for(const l of world.lakes){if(l.x+l.rx+15<ox||l.x-l.rx-15>ox+C||l.y+l.ry+15<oy||l.y-l.ry-15>oy+C)continue;ellipse(g,l.x,l.y,l.rx+8,l.ry+8,bank);ellipse(g,l.x,l.y,l.rx,l.ry,'#7abdb7');let gr=g.createRadialGradient(l.x-l.rx*.15,l.y-l.ry*.15,5,l.x,l.y,l.rx);gr.addColorStop(0,shade(world.m[4],.65));gr.addColorStop(.65,world.m[4]);gr.addColorStop(1,'#84c8bd');ellipse(g,l.x,l.y,l.rx-2,l.ry-2,gr);g.strokeStyle='#e8f8dc65';g.lineWidth=1;g.beginPath();g.ellipse(l.x,l.y,l.rx-3,l.ry-3,0,0,TAU);g.stroke()}
}
function objectV4(g,o){
 let {x,y,r,kind,style}=o;const rand=rng(world.seed^Math.floor(x*131+y*73));
 if(kind==='tree'&&level!==3&&level!==5&&style!==3){
  let palette=[['#244a34','#4d7842','#a8c66d'],['#244735','#3e7951','#91c38a'],['#3b572d','#739844','#c4d37c'],['#304d31','#537b43','#98b95e'],['#314b35','#668e47','#b8cf76']][style];
  ellipse(g,x+r*.45,y+r*.45,r*1.35,r*.67,'#102d2355');g.fillStyle='#68472d';g.fillRect(x-2,y-r*.12,4,r*.78);
  for(let k=0;k<13;k++){let a=k*2.39996,rad=r*(.12+rand()*.54),xx=x+Math.cos(a)*rad,yy=y-r*.42+Math.sin(a)*rad*.83,sz=r*(.32+rand()*.29);let gr=g.createRadialGradient(xx-sz*.38,yy-sz*.45,0,xx,yy,sz);gr.addColorStop(0,palette[2]);gr.addColorStop(.42,palette[1]);gr.addColorStop(1,palette[0]);ellipse(g,xx,yy,sz,sz*.86,gr)}
  for(let k=0;k<35;k++){let a=rand()*TAU,rad=Math.sqrt(rand())*r*.83,xx=x+Math.cos(a)*rad,yy=y-r*.45+Math.sin(a)*rad*.73;ellipse(g,xx,yy,.7+rand()*1.9,.5+rand()*1.25,k%3?'#cde29b46':'#193f2d42')}return;
 }
 if(kind==='house'){
  let w=r*1.35,h=r*1.16,hh=(level===2||level===7)?12+style*4:9,roof=['#9b533b','#557684','#8d7455','#a6b1ab','#53616e'][style],x0=x-w/2,y0=y-h/2;
  ellipse(g,x+r*.5,y+r*.45,r*1.24,r*.78,'#13292b50');g.fillStyle='#a6a18b';g.fillRect(x0-4,y0-4,w+8,h+8);
  poly(g,[[x0,y0-hh],[x0+w,y0-hh],[x0+w,y0+h],[x0,y0+h]],'#e1d2ac');poly(g,[[x0+w,y0-hh],[x0+w+5,y0-hh+4],[x0+w+5,y0+h-4],[x0+w,y0+h]],'#8b8c7c');
  let flat=(level===2||level===7)&&style%2===1;
  if(flat){g.fillStyle='#556b75';g.fillRect(x0-3,y0-hh-3,w+8,h+4);g.fillStyle='#b7c3bb';g.fillRect(x0,y0-hh,w+2,h-2);g.fillStyle='#738387';g.fillRect(x-8,y-hh/2-7,16,10);g.fillStyle='#394e55';g.fillRect(x-5,y-hh/2-5,10,6)}else{let ridge=y-hh-4;poly(g,[[x0-3,y0-hh-3],[x0+w+3,y0-hh-3],[x0+w+3,ridge],[x0-3,ridge]],shade(roof,1.26));poly(g,[[x0-3,ridge],[x0+w+3,ridge],[x0+w+3,y0+h-hh],[x0-3,y0+h-hh]],roof);g.strokeStyle='#352e2940';g.lineWidth=.7;for(let yy=y0-hh+1;yy<y0+h-hh;yy+=4){g.beginPath();g.moveTo(x0-2,yy);g.lineTo(x0+w+2,yy);g.stroke()}g.fillStyle='#ded1a8';g.fillRect(x+6,y0-hh-4,5,10);g.fillStyle='#4d4f4c';g.fillRect(x+6,y0-hh-5,5,2)}
  for(let i=0;i<3;i++){let xx=x0+5+i*(w-10)/3;g.fillStyle='#5d655d';g.fillRect(xx,y0+h-8,6,6);g.fillStyle='#5888a1';g.fillRect(xx+1,y0+h-7,4,4);g.fillStyle='#e9ddbc';g.fillRect(xx+2.7,y0+h-7,1,4)}g.fillStyle='#625648';g.fillRect(x-2,y0+h-7,5,8);g.fillStyle='#d5c7a4';g.fillRect(x-5,y0+h+1,11,3);return;
 }
 if(kind==='rock'){
  let col=level===6?'#b67e5a':level===3?'#baa078':level===5?'#a6bac0':'#929b8e';ellipse(g,x+r*.52,y+r*.42,r*1.14,r*.65,'#20302b50');let p=[];for(let i=0;i<8;i++){let a=i*TAU/8,rr=r*(.8+rand()*.18);p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*.83])}let apex=[x-r*.18,y-r*.42];poly(g,p,shade(col,.55));for(let i=0;i<8;i++)poly(g,[apex,p[i],p[(i+1)%8]],shade(col,[.72,.61,.83,1.10,1.34,1.25,1.02,.85][i]));g.strokeStyle='#ffffff40';g.lineWidth=.7;g.beginPath();g.moveTo(...p[4]);g.lineTo(...apex);g.lineTo(...p[6]);g.stroke();return;
 }
 scenicObject(g,o);
}
function prewarmV4(){let z=viewZoomV13(config.zoom);let cx=clamp(player.x,vw/(2*z),W-vw/(2*z)),cy=clamp(player.y,vh/(2*z),H-vh/(2*z));let tiles=[];for(let j=Math.max(0,Math.floor((cy-vh/2/z)/C));j<=Math.min(Math.ceil(H/C)-1,Math.floor((cy+vh/2/z)/C));j++)for(let i=Math.max(0,Math.floor((cx-vw/2/z)/C));i<=Math.min(Math.ceil(W/C)-1,Math.floor((cx+vw/2/z)/C));i++)tiles.push([i,j]);tiles.sort((a,b)=>Math.hypot(a[0]*C+C/2-player.x,a[1]*C+C/2-player.y)-Math.hypot(b[0]*C+C/2-player.x,b[1]*C+C/2-player.y));for(let [i,j] of tiles.slice(0,config.zoom<.7?12:tiles.length))bake(i,j)}

function pickupV4(g,it){let x=it.x,y=it.y,c=['#f1c769','#ed9063','#b6a0e7','#82e6ac'][it.kind];ellipse(g,x+3,y+7,14,8,'#10252b6b');poly(g,[[x-12,y-7],[x-12,y+7],[x+9,y+7],[x+12,y+3],[x+12,y-7]],'#20353d');poly(g,[[x-12,y-7],[x-8,y-11],[x+12,y-11],[x+9,y-7]],'#617176');poly(g,[[x+9,y-7],[x+12,y-11],[x+12,y+3],[x+9,y+7]],'#101e28');g.fillStyle='#344c53';g.fillRect(x-10,y-6,18,11);g.strokeStyle=c;g.lineWidth=1.4;g.strokeRect(x-10,y-6,18,11);g.fillStyle=c;g.font='bold 12px sans-serif';g.textAlign='center';g.fillText(['G','R','M','+'][it.kind],x-1,y+4);g.fillStyle='#e2eeed8a';g.fillRect(x-8,y-10,15,1)}
