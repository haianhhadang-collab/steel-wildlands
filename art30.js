'use strict';
// V30: deterministic sunlit miniature scenery. All new art is baked; geometry unchanged.
function leafTreeV30(g,o,compact170=false){
 const {x,y,r}=o,mature=!!o.matureV43||!!o.giantV55||r>=40,rr=rng(world.seed^Math.floor(x*367+y*719)),p=[['#193b24','#3d742b','#83b643','#d7e981'],['#123d2b','#2b7540','#70b95b','#c2e49a'],['#39491f','#7d942d','#b8c34b','#efdf8b'],['#1e4626','#58872d','#97bc50','#d8e882'],['#16432e','#398652','#85be68','#c5e58b']][o.style]||['#163e25','#366a2a','#77a83d','#c0d962'];
 let cx=x+(rr()-.5)*r*.16,cy=y-r*.43;
 shadowV25(g,x+r*.58,y+r*.5,r*(mature?1.6:1.48),r*(mature?.9:.83),mature?.37:.33);shadowV25(g,x,y+r*.12,r*(mature?.6:.48),r*(mature?.36:.31),.32);
 g.save();g.lineCap='round';let bark=g.createLinearGradient(x-r*.09,y,x+r*.11,y);bark.addColorStop(0,'#3a3020');bark.addColorStop(.45,'#ab8750');bark.addColorStop(1,'#55402b');g.strokeStyle=bark;g.lineWidth=r*.18;g.beginPath();g.moveTo(x,y+r*.29);g.quadraticCurveTo(x-r*.10,y-r*.21,cx,cy-r*.14);g.stroke();
 // V110: fine vertical bark ridges on the visible trunk, below the foliage.
 if(mature){const br=rng(world.seed^Math.floor(x*719+y*139)^0x110);for(let i=0;i<7;i++){const dx=(i-3)*r*.019,yy=y+r*(.04+br()*.06);g.strokeStyle=i%2?'#d5b18175':'#3b291f85';g.lineWidth=Math.max(.45,r*.009);g.beginPath();g.moveTo(x+dx,y+r*.26);g.quadraticCurveTo(x+dx-r*.018,yy,x+dx-r*.035,y-r*.16);g.stroke();}}
 {let br=rng(world.seed^Math.floor(x*967+y*593));for(let i=0;i<(mature?7:5);i++){let a=.1+i*Math.PI/(mature?5.5:4),ex=x+Math.cos(a)*r*(.17+br()*.16),ey=y+r*.19+Math.sin(a)*r*(mature?.16:.12);g.beginPath();g.moveTo(x,y+r*.10);g.quadraticCurveTo(x+Math.cos(a)*r*.13,y+r*.22,ex,ey);g.lineWidth=Math.max(1,r*(mature?.042:.035));g.strokeStyle='#654b31';g.stroke();g.lineWidth=Math.max(.5,r*.013);g.strokeStyle='#c3a46b88';g.stroke();}if(mature){for(let i=0;i<5;i++){let yy=y-r*.05+i*r*.13;g.strokeStyle=i%2?'#d7b47b55':'#4a37254b';g.lineWidth=Math.max(.7,r*.012);g.beginPath();g.moveTo(x-r*.06,yy);g.quadraticCurveTo(x+r*.01,yy-r*.03,x+r*.08,yy+r*.01);g.stroke();}}g.strokeStyle=bark;}
 for(let i=0;i<5;i++){let a=rr()*TAU;g.lineWidth=r*(.045+rr()*.028);g.beginPath();g.moveTo(x,y-r*.08);g.quadraticCurveTo(cx,cy,cx+Math.cos(a)*r*.55,cy+Math.sin(a)*r*.43);g.stroke()}
 const outline=[];for(let i=0;i<64;i++){let a=i*TAU/64,k=.83+rr()*.20+.05*Math.sin(a*7);outline.push([cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*k*.79])}smoothOutlineV27(g,outline);let gr=g.createLinearGradient(cx-r*.7,cy-r*.8,cx+r*.7,cy+r*.7);gr.addColorStop(0,p[1]);gr.addColorStop(1,p[0]);g.fillStyle=gr;g.fill();
 const n170=compact170?28:36;let clusters=[];for(let i=0;i<n170;i++){let a=i*2.39996+rr()*.35,d=Math.sqrt((i+.5)/n170)*r*.83;clusters.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d*.74,s:r*((compact170?.18:.14)+rr()*.13)})}clusters.sort((a,b)=>a.y-b.y);
 for(let c of clusters){let pts=[];for(let i=0;i<26;i++){let a=i*TAU/26,k=.70+rr()*.33;pts.push([c.x+Math.cos(a)*c.s*k,c.y+Math.sin(a)*c.s*k*.78])}smoothOutlineV27(g,pts);let cg=g.createLinearGradient(c.x-c.s*.6,c.y-c.s*.8,c.x+c.s*.65,c.y+c.s*.65);cg.addColorStop(0,p[2]);cg.addColorStop(.29,shade(p[2],.88));cg.addColorStop(.54,p[1]);cg.addColorStop(.79,shade(p[1],.72));cg.addColorStop(1,p[0]);g.fillStyle=cg;g.fill();
  if(mature){g.save();g.clip();let edge=g.createRadialGradient(c.x-c.s*.28,c.y-c.s*.32,0,c.x,c.y,c.s);edge.addColorStop(0,p[3]+'32');edge.addColorStop(.5,p[3]+'08');edge.addColorStop(.84,p[0]+'18');edge.addColorStop(1,p[0]+'60');g.fillStyle=edge;g.fillRect(c.x-c.s,c.y-c.s,c.s*2,c.s*2);g.restore();}
  if(r>=30){let light=g.createRadialGradient(c.x-c.s*.26,c.y-c.s*.30,0,c.x,c.y,c.s*(mature?.92:.83));light.addColorStop(0,p[3]+(mature?'55':'39'));light.addColorStop(.55,p[2]+(mature?'24':'19'));light.addColorStop(1,p[2]+'00');ellipse(g,c.x,c.y,c.s*(mature?.8:.73),c.s*(mature?.62:.57),light);}
  for(let band=0;band<4;band++){g.beginPath();for(let j=0;j<(compact170?9:15);j++){let a=rr()*TAU,d=Math.sqrt(rr())*c.s*.87,xx=c.x+Math.cos(a)*d,yy=c.y+Math.sin(a)*d*.72,sz=r*(.018+rr()*.028),angle=rr()*TAU;let dx=Math.cos(angle)*sz,dy=Math.sin(angle)*sz,px=-dy*.85,py=dx*.85;g.moveTo(xx-dx,yy-dy);g.quadraticCurveTo(xx+px,yy+py,xx+dx,yy+dy);g.quadraticCurveTo(xx-px,yy-py,xx-dx,yy-dy)}g.fillStyle=band===0?p[0]:band===1?p[1]:band===2?p[2]:p[3]+(c.y<cy?'bc':'78');g.fill()}
  if(mature&&config.quality!=='low'){const leaf=rng(world.seed^Math.floor(c.x*331+c.y*877)^0x168);g.save();g.beginPath();g.ellipse(c.x,c.y,c.s*.60,c.s*.42,0,0,TAU);g.clip();g.beginPath();for(let k=0;k<7;k++){const xx=c.x+(leaf()-.5)*c.s,yy=c.y+(leaf()-.5)*c.s*.65,z=Math.max(.55,r*.018);g.moveTo(xx-z,yy);g.quadraticCurveTo(xx,yy-z,xx+z,yy-.4);}g.strokeStyle=p[3]+'65';g.lineWidth=.55;g.stroke();g.restore();}
  if(r>=30){let hr=rng(world.seed^Math.floor(c.x*719+c.y*157));g.beginPath();for(let k=0;k<(mature?11:8);k++){let a=hr()*TAU,d=Math.sqrt(hr())*c.s*.68,xx=c.x+Math.cos(a)*d,yy=c.y+Math.sin(a)*d*.66,sz=r*(.012+hr()*.016);g.moveTo(xx-sz,yy+sz*.45);g.quadraticCurveTo(xx,yy-sz*.65,xx+sz,yy-sz*.3);}g.strokeStyle=c.y<cy?(mature?'#fff3b89c':'#fff4b872'):(mature?'#cce89f58':'#c5e6a349');g.lineWidth=Math.max(.4,r*(mature?.011:.009));g.stroke();}
 }
 if(mature){let rim=g.createRadialGradient(cx-r*.1,cy-r*.42,0,cx,cy,r*1.06);rim.addColorStop(0,'#fff0b000');rim.addColorStop(.62,p[3]+'18');rim.addColorStop(1,'#00000000');ellipse(g,cx,cy,r*1.01,r*.8,rim);}
 g.restore();
}

function stoneV30(g,o){const {x,y,r}=o,rr=rng(world.seed^Math.floor(x*109+y*433));let col=level===6?'#ac7556':level===3?'#bca180':level===5?'#a5b6be':'#999e8b',rot=rr()*TAU,n=12,base=[],ridge=[],h=r*(.37+rr()*.2),lean=(rr()-.5)*r*.3;
 shadowV25(g,x+r*.57,y+r*.52,r*1.52,r*.84,.36);shadowV25(g,x,y+r*.18,r*.98,r*.65,.32);
 for(let i=0;i<n;i++){let a=rot+i*TAU/n,k=.80+rr()*.21,dx=Math.cos(a)*r*k,dy=Math.sin(a)*r*k*.79;base.push([x+dx,y+dy]);ridge.push([x+dx*(.53+rr()*.20)+lean,y+dy*.49-h*(.77+rr()*.22)])}
 poly(g,base,shade(col,.49));for(let i=0;i<n;i++){let j=(i+1)%n,a=base[i],b=base[j],c=ridge[j],d=ridge[i],lit=.83+.28*Math.cos(rot+(i+.5)*TAU/n+2.0);let grad=g.createLinearGradient(d[0],d[1],a[0],a[1]);grad.addColorStop(0,shade(col,lit*1.16));grad.addColorStop(1,shade(col,lit*.69));poly(g,[a,b,c,d],grad);g.strokeStyle='#e8dec24a';g.lineWidth=Math.max(.55,r*.008);g.beginPath();g.moveTo(...d);g.lineTo(...c);g.stroke()}
 let grad=g.createLinearGradient(x-r,y-h-r*.4,x+r,y);grad.addColorStop(0,shade(col,1.45));grad.addColorStop(.28,shade(col,1.15));grad.addColorStop(.65,col);grad.addColorStop(1,shade(col,.72));poly(g,ridge,grad);
 g.save();g.beginPath();for(let pts of [base,ridge]){g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath()}g.clip();
 for(let i=0;i<24;i++){let xx=x+(rr()-.5)*r*1.7,yy=y-h*.4+(rr()-.5)*r*1.5,len=r*(.08+rr()*.38);g.strokeStyle=i%3?'#353c3258':'#f5e5b86e';g.lineWidth=.5+rr()*1.2;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+len*.37,yy-len*.19);g.lineTo(xx+len*.62,yy-len*.07);g.lineTo(xx+len,yy-len*.22);g.stroke()}
 for(let i=0;i<90;i++){let xx=x+(rr()-.5)*r*1.7,yy=y-h*.35+(rr()-.5)*r*1.5,s=.5+rr()*r*.025;ellipse(g,xx,yy,s*1.35,s*.55,level===5?'#e9f5f3a0':level===3||level===6?'#e4c79a55':i%3===0?'#57723d77':'#cec5a15c')}
 // V91: stratified stone grain and shallow fissures, clipped to the same silhouette.
 if(r>=35){const grain=rng(world.seed^Math.floor(x*971+y*313)^0x91f4);for(let j=0;j<18;j++){const xx=x+(grain()-.5)*r*1.65,yy=y-h*.4+(grain()-.5)*r*1.5,len=r*(.12+grain()*.32),rise=(grain()-.5)*len*.45;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+len*.5,yy+rise-1,xx+len,yy+rise);g.lineWidth=.6+grain()*.85;g.strokeStyle='#30372d36';g.stroke();g.beginPath();g.moveTo(xx,yy-1);g.quadraticCurveTo(xx+len*.5,yy+rise-2,xx+len,yy+rise-1);g.lineWidth=.55;g.strokeStyle='#f8e9cf45';g.stroke();}}
 // V108: scale-dependent weathered mineral grain and irregular fine fissures.
 if(r>=35)stoneGrainV108(g,o,h);
 // Broken mineral and moss patches, clipped to the stone silhouette.
 for(let i=0;i<10;i++){let xx=x+(rr()-.5)*r*1.35,yy=y-h*.35+(rr()-.5)*r*1.1,z=r*(.025+rr()*.075);for(let j=0;j<5;j++){let ang=rr()*TAU,d=rr()*z;ellipse(g,xx+Math.cos(ang)*d,yy+Math.sin(ang)*d,z*(.35+rr()*.38),z*.26,level===5?'#e5f4f296':level===3||level===6?'#e6cba96a':j%2?'#667f4a77':'#9ba97966')}}
 g.restore();
}
function houseV30(g,o){const {x,y,r,style}=o,rr=rng(world.seed^Math.floor(x*133+y*29)),urban=level===2||level===7,w=r*1.45,d=r*1.18,h=(urban?12+style*5:8+style*1.5)*3,x0=x-w/2,y0=y-d/2,roof=y0-h,front=y0+d,base=roof+d;
 const wall=['#d7c6a6','#bcc6c3','#d4c9af','#b4bfc5','#d7b9a0'][style],roofCol=level===5?'#c0d5dd':['#a85b3f','#617783','#a18c66','#778b92','#935b44'][style],flat=(urban&&style!==0)||style===3;
 shadowV25(g,x+r*.58,y+r*.57,r*1.58,r*.9,.32);g.save();g.fillStyle='#a8ad8b44';g.fillRect(x0-5,y0-4,w+10,d+8);
 let fg=g.createLinearGradient(x0,base,x0+w,front);fg.addColorStop(0,shade(wall,.97));fg.addColorStop(1,shade(wall,.65));g.fillStyle=fg;g.fillRect(x0,roof,w,front-roof);poly(g,[[x0+w,roof],[x0+w+5,roof+4],[x0+w+5,front-3],[x0+w,front]],shade(wall,.48));
 if(flat){g.fillStyle='#344e57';g.fillRect(x0-3,roof-3,w+6,d+4);g.fillStyle='#a9b6b1';g.fillRect(x0+2,roof+2,w-4,d-5);g.fillStyle='#627981';g.fillRect(x0+6,roof+6,w-12,d-13);g.strokeStyle='#e3e8d7';g.lineWidth=1.5;g.strokeRect(x0+1,roof+1,w-2,d-3);
 let sx=x0+w*.14,sy=roof+d*.16,sw=w*.43,sh=d*.32;g.fillStyle='#223e54';g.fillRect(sx,sy,sw,sh);g.strokeStyle='#a3c4cd';g.lineWidth=.8;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(sx+i*sw/4,sy);g.lineTo(sx+i*sw/4,sy+sh);g.stroke()}for(let i=0;i<=3;i++){g.beginPath();g.moveTo(sx,sy+i*sh/3);g.lineTo(sx+sw,sy+i*sh/3);g.stroke()}g.fillStyle='#c4cbc5';g.fillRect(x0+w*.7,roof+d*.48,w*.17,d*.23);g.fillStyle='#324954';g.fillRect(x0+w*.72,roof+d*.50,w*.12,d*.16);
 }else{let ridge=roof+d*.46;let a=g.createLinearGradient(x0,roof,x0,ridge);a.addColorStop(0,shade(roofCol,1.21));a.addColorStop(1,shade(roofCol,1.07));g.fillStyle=a;g.fillRect(x0-3,roof-2,w+6,ridge-roof+2);let b=g.createLinearGradient(x0,ridge,x0,base);b.addColorStop(0,roofCol);b.addColorStop(1,shade(roofCol,.73));g.fillStyle=b;g.fillRect(x0-3,ridge,w+6,base-ridge);g.save();g.beginPath();g.rect(x0-3,roof-2,w+6,d+2);g.clip();for(let yy=roof;yy<base;yy+=6){g.strokeStyle='#362d2860';g.lineWidth=.9;g.beginPath();g.moveTo(x0-3,yy);g.lineTo(x0+w+3,yy);g.stroke();for(let xx=x0+((Math.floor((yy-roof)/6)%2)*4);xx<x0+w;xx+=9){g.strokeStyle='#3e312d42';g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,yy+5);g.stroke()}}g.restore();g.fillStyle=shade(roofCol,1.48);g.fillRect(x0-3,ridge-1.6,w+6,2.6);g.fillStyle='#b8a58b';g.fillRect(x+w*.20,roof+d*.12,9,14);g.fillStyle='#4a5050';g.fillRect(x+w*.20-1,roof+d*.12-1,11,4);}
 g.fillStyle='#293c4160';g.fillRect(x0,base,w,3);let rows=Math.max(1,Math.floor(h/23)),cols=Math.max(2,Math.floor(w/28));for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let xx=x0+(i+.5)*w/cols,yy=base+5+j*19,ww=Math.min(15,w/cols*.62),hh=Math.min(12,front-yy-2);if(hh<5||(j===rows-1&&Math.abs(xx-x)<13))continue;g.fillStyle='#35464a';g.fillRect(xx-ww/2-1,yy-1,ww+2,hh+2);let gl=g.createLinearGradient(xx-ww/2,yy,xx+ww/2,yy+hh);gl.addColorStop(0,'#b2dce4');gl.addColorStop(1,'#345c73');g.fillStyle=gl;g.fillRect(xx-ww/2,yy,ww,hh);g.fillStyle='#d6d9c5';g.fillRect(xx-.6,yy,1.2,hh);g.fillRect(xx-ww/2,yy+hh*.5,ww,.8);g.fillRect(xx-ww/2-2,yy+hh,ww+4,1.5)}
 let dh=Math.min(h-4,21),dw=Math.min(19,w*.24);g.fillStyle='#544c3c';g.fillRect(x-dw/2,front-dh,dw,dh);g.fillStyle='#2c454c';g.fillRect(x-dw/2+2,front-dh+2,dw-4,dh-2);g.fillStyle='#d7ba7a';g.fillRect(x+dw*.27,front-dh*.43,1.6,2);g.fillStyle='#b5aa92';g.fillRect(x-dw*.66,front,dw*1.32,3);g.restore();
}
// Localized sunlight and mixed low vegetation. A small number of world-aligned patches per tile.
function meadowLightV30(g,ox,oy,fast=false){if([2,3,5,6].includes(level))return;g.save();for(let j=Math.floor((oy-110)/160);j<=Math.floor((oy+C+110)/160);j++)for(let i=Math.floor((ox-110)/160);i<=Math.floor((ox+C+110)/160);i++){let rr=rng(world.seed^Math.imul(i+171,77557)^Math.imul(j+419,92381)),x=i*160+rr()*160,y=j*160+rr()*160,r=65+rr()*58;if(rr()<.3)continue;let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,rr()<.65?'#d9e76c42':'#1a503a36');a.addColorStop(1,'#829a4300');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
 if(!fast)for(let j=Math.floor((oy-15)/54);j<=Math.floor((oy+C+15)/54);j++)for(let i=Math.floor((ox-15)/54);i<=Math.floor((ox+C+15)/54);i++){let rr=rng(world.seed^Math.imul(i+71,71633)^Math.imul(j+47,12379)),x=i*54+rr()*54,y=j*54+rr()*54;if(rr()<.65||world.road(x,y)||world.trail(x,y)||!world.safe(x,y,13))continue;let colors=['#fff1b5','#f6db58','#e5a8d2','#d9c4ff'],c=colors[Math.floor(rr()*4)];for(let k=0;k<9;k++){let xx=x+(rr()-.5)*17,yy=y+(rr()-.5)*12;if(world.road(xx,yy)||world.water(xx,yy))continue;g.strokeStyle='#48732c';g.lineWidth=.7;g.beginPath();g.moveTo(xx,yy+2);g.lineTo(xx-.8,yy-2);g.stroke();ellipse(g,xx-.8,yy-2,1.3,1.1,c);ellipse(g,xx-.8,yy-2,.45,.45,'#d2a441')}}g.restore();}
// Bounded world-local sprite cache, used only for enlarged objects overlapping tile boundaries.
// Cache is independent of the terrain tile budget; no downscaling of desktop/tablet artwork.
// V41: reusable detailed young-tree sprites, at the original device tile density.
function woodlandSpriteV41(g,o,density){
 const giant=!!o.giantV55,mature=!!o.matureV43||giant,r=giant?64:(mature?58:35),pad=r*(giant?3.25:3),size=Math.ceil(pad*2*density),key=giant?200+o.style*4+o.variant:(mature?100+o.style*2+(o.variant%2):o.style*4+o.variant);
 let atlas=world.woodlandAtlasV41;
 if(!atlas||atlas.density!==density)atlas=world.woodlandAtlasV41={density,entries:new Map()};
 let c=atlas.entries.get(key);
 if(!c){c=document.createElement('canvas');c.width=c.height=size;let a=c.getContext('2d');const x=1000+key*137,y=900+key*83;a.scale(density,density);a.translate(pad-x,pad-y);objectV27(a,{...o,x,y,r,h:r*2.8});atlas.entries.set(key,c);}
 let k=o.r/r,d=pad*k;g.drawImage(c,o.x-d,o.y-d,c.width/density*k,c.height/density*k);
}
function tileObjectV30(g,o,ox,oy,density){
 if(o.shrubV99){paintShrubV99(g,o);return;}
 if(o.woodlandV41){woodlandSpriteV41(g,o,density);return;}

 if(o.scaleV27!==3||o.r<30){objectV9(g,o);return;}
 const pad=Math.ceil(o.r*2.8+20),px=Math.ceil(pad*2*density),bytes=px*px*4,budget=(qualityProfileV22()===PROFILES_V22.phone?5:12)*1048576;
 // A single very large sprite is not worth retaining, nor is an object fully inside this tile.
 if(bytes>budget*.45||(o.x-pad>=ox&&o.y-pad>=oy&&o.x+pad<=ox+C&&o.y+pad<=oy+C)){objectV9(g,o);return;}
 let cache=world.artSpritesV30;
 if(!cache||cache.density!==density){cache=world.artSpritesV30={density,bytes:0,entries:new Map()};}
 let s=cache.entries.get(o);if(s){cache.entries.delete(o);cache.entries.set(o,s);}else{
  while(cache.bytes+bytes>budget&&cache.entries.size){let key=cache.entries.keys().next().value;cache.bytes-=cache.entries.get(key).bytes;cache.entries.delete(key)}
  let c=document.createElement('canvas');c.width=c.height=px;let a=c.getContext('2d');a.scale(density,density);a.translate(pad-o.x,pad-o.y);objectV9(a,o);s={c,pad,bytes};cache.entries.set(o,s);cache.bytes+=bytes;
 }
 // Use the precise raster scale (not rounded destination dimensions) to match adjoining tiles.
 g.drawImage(s.c,o.x-s.pad,o.y-s.pad,s.c.width/density,s.c.height/density);
}

// V95: natural ground-contact patches distinguish the base from projected canopy and shadow.
function groundContactV95(g,o){if(!o.hitR95||o.r<28)return;if(o.foot115){const {x,y}=o.foot115;g.save();g.fillStyle="#30362b28";g.fillRect(o.x-x-2,o.y-y-2,2*x+4,2*y+4);g.restore();return;}let r=o.hitR95,{x,y}=o,rr=rng(world.seed^Math.floor(x*733+y*181)^0x95c2),dry=level===3||level===6,snow=level===5;
 g.save();let gr=g.createRadialGradient(x,y,0,x,y,r*1.23);gr.addColorStop(0,'#26312749');gr.addColorStop(.72,dry?'#75563b29':snow?'#73898a32':'#4c513237');gr.addColorStop(1,'#00000000');ellipse(g,x,y,r*1.23,r*1.04,gr);
 for(let i=0;i<12;i++){let a=rr()*TAU,d=r*(.83+rr()*.26),xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d,z=1+rr()*Math.min(4,r*.08);if(o.kind==='tree'){g.strokeStyle=snow?'#687b7959':dry?'#92714e75':'#65563780';g.lineWidth=z*.58;g.beginPath();g.moveTo(x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65);g.quadraticCurveTo(xx-z,yy-z,xx,yy);g.stroke();}else if(o.kind==='rock'){ellipse(g,xx+1,yy+1,z*1.25,z*.72,'#303c3250');ellipse(g,xx,yy,z,z*.58,dry?'#c3a47e':snow?'#b5c6cd':'#989c82');}}
 g.restore();}

// V96: scattered leaf litter, needle beds or windblown sand at ground contact, below all sprites.
function contactLitterV96(g,o){if(o.r<35||o.kind==='house')return;const rr=rng(world.seed^Math.floor(o.x*521+o.y*881)^0x9631),r=o.hitR95??o.r,dry=level===3||level===6,snow=level===5;g.save();g.lineCap='round';
 for(let i=0;i<18;i++){let a=rr()*TAU,d=r*(1.06+rr()*.62),x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d;if(world.road(x,y)||world.water(x,y)||world.edgeKind(x,y)||world.solid(x,y,1))continue;let z=1+rr()*2.5;
  if(o.kind==='tree'&&!dry&&!snow){g.save();g.translate(x,y);g.rotate(a);ellipse(g,.7,.7,z*1.5,z*.55,'#263b3040');ellipse(g,0,0,z*1.5,z*.55,i%3?'#a89b526b':'#6f543875');g.restore();}
  else{g.strokeStyle=snow?'#e9f6fa89':dry?'#f1d2a15c':'#c6c2a16b';g.lineWidth=.75;g.beginPath();g.moveTo(x-z,y+.3);g.quadraticCurveTo(x,y-z*.5,x+z,y);g.stroke();}
 }g.restore();}

// Executed under the existing rock silhouette clip, only during sprite/tile bake.
function stoneGrainV108(g,o,h){const {x,y,r}=o,rr=rng(world.seed^Math.floor(x*311+y*647)^0x108b),snow=level===5,dry=level===3||level===6;g.save();g.lineCap='round';
 const n=Math.min(84,Math.floor(r*.65));for(let i=0;i<n;i++){const xx=x+(rr()-.5)*r*1.75,yy=y-h*.38+(rr()-.5)*r*1.45,len=r*(.015+rr()*.05),a=rr()*TAU;g.lineWidth=.5+rr()*.45;g.strokeStyle=i%3===0?(snow?'#eef8f8aa':dry?'#e9cda77a':'#d8d4b96b'):(snow?'#627d8b40':dry?'#72503943':'#48544342');g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+Math.cos(a)*len,yy+Math.sin(a)*len*.55);g.stroke();}
 for(let i=0;i<4;i++){let xx=x+(rr()-.5)*r*.9,yy=y-h*.45+(rr()-.5)*r*.74,len=r*(.13+rr()*.12),dx=(rr()-.5)*len*.6;g.lineWidth=.75;g.strokeStyle='#30392e69';g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+len*.36,yy+dx);g.lineTo(xx+len*.58,yy+dx-len*.12);g.lineTo(xx+len,yy+dx*.6);g.stroke();g.lineWidth=.55;g.strokeStyle=snow?'#f0faf5a0':dry?'#e8cfa36e':'#dedccb6e';g.beginPath();g.moveTo(xx,yy-.8);g.lineTo(xx+len*.36,yy+dx-.8);g.lineTo(xx+len*.58,yy+dx-len*.12-.8);g.stroke();}g.restore();}

// V110: forest-floor fern rosettes and frost/sand deposits are visual only, deterministic per tree.
function forestFloorV110(g,o){
 if(o.kind!=='tree'||o.shrubV99||o.r<35)return;
 const dry=level===3||level===6,snow=level===5,rr=rng(world.seed^Math.floor(o.x*193+o.y*557)^0x110f),r=o.hitR95??o.r;
 g.save();g.lineCap='round';
 for(let i=0;i<4;i++){const a=(i*.25+rr()*.17)*TAU,d=r*(1.28+rr()*.44),x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d,z=3+rr()*3;
  if(world.road(x,y)||world.trail(x,y)||world.water(x,y)||world.edgeKind?.(x,y,5)||world.solid(x,y,5))continue;
  if(dry||snow){ellipse(g,x+1,y+1,z*1.6,z*.55,snow?'#677d8845':'#59453135');for(let j=0;j<4;j++){const xx=x+(rr()-.5)*z*2,yy=y+(rr()-.5)*z;ellipse(g,xx,yy,1+rr()*2,.7+rr(),snow?'#ddebee9c':'#cbb28d9c');}continue;}
  ellipse(g,x+1,y+1,z*1.65,z*.75,'#263c2945');
  for(let j=0;j<5;j++){const a=j*TAU/5+rr()*.4,dx=Math.cos(a),dy=Math.sin(a)*.68,L=z*(1+rr()*.7);g.strokeStyle='#4c6836';g.lineWidth=.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*L,y+dy*L);g.stroke();
   for(let k=1;k<=3;k++){const t=k/4,xx=x+dx*L*t,yy=y+dy*L*t,sz=z*.38*(1-t*.6);g.strokeStyle=k%2?'#80a95b':'#a0bc70';g.lineWidth=Math.max(.7,sz*.55);g.beginPath();g.moveTo(xx-dy*sz,yy+dx*sz*.72);g.lineTo(xx+dx*sz*.35,yy+dy*sz*.35);g.lineTo(xx+dy*sz,yy-dx*sz*.72);g.stroke();}
  }
 }
 g.restore();
}

// V111: angular scree, contact shadows and mineral highlights; purely cached decoration.
function rockScreeV111(g,o){
 if(o.kind!=='rock'||o.r<30)return;
 const rr=rng(world.seed^Math.floor(o.x*389+o.y*673)^0x111c),r=o.hitR95??o.r,dry=level===3||level===6,snow=level===5;
 const palette=snow?['#829aa2','#d9e5e6','#667c85']:dry?['#b38b62','#e2bd90','#876747']:['#929681','#c4c3ab','#6a7163'];
 g.save();for(let i=0;i<12;i++){const a=rr()*TAU,d=r*(1.12+rr()*.5),x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d,z=1.4+rr()*2.9;
 if(world.road(x,y)||world.trail(x,y)||world.water(x,y)||world.edgeKind?.(x,y,5)||world.solid(x,y,5)||puddleAtV100(world,x,y))continue;
 g.save();g.translate(x,y);g.rotate(a);ellipse(g,.7,.9,z*1.15,z*.68,'#26352c49');poly(g,[[-z,0],[-z*.48,-z*.6],[z*.42,-z*.72],[z,.05],[z*.5,z*.52],[-z*.45,z*.55]],palette[0]);poly(g,[[-z,0],[-z*.48,-z*.6],[z*.42,-z*.72],[z*.12,-z*.05]],palette[1]);poly(g,[[-z,0],[z*.12,-z*.05],[z,.05],[z*.5,z*.52],[-z*.45,z*.55]],palette[2]);g.restore();}
 g.restore();
}
