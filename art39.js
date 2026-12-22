'use strict';
// Cached original blast artwork: glow, expanding dust and smoke; no full-screen flash.
let blastAtlas39=null;
function blastFramesV39(){
 if(blastAtlas39)return blastAtlas39;blastAtlas39=[];
 for(let n=0;n<16;n++){
  const p=n/15,c=document.createElement('canvas');c.width=c.height=224;const g=c.getContext('2d'),r=36+36*p;
  g.translate(112,112);g.scale(1.22,1.22);let glow=g.createRadialGradient(0,0,0,0,0,r);glow.addColorStop(0,`rgba(255,246,207,${(1-p)**2})`);glow.addColorStop(.32,`rgba(255,180,68,${(1-p)*.94})`);glow.addColorStop(.62,`rgba(225,93,29,${(1-p)*.56})`);glow.addColorStop(1,'rgba(126,58,33,0)');g.fillStyle=glow;g.fillRect(-r,-r,r*2,r*2);
  // Cached hot lobes and a short-lived, ground-hugging pressure/dust ring.
  if(p<.72){let rad=18+48*p;g.beginPath();g.ellipse(0,0,rad,rad*.88,0,0,Math.PI*2);g.strokeStyle=`rgba(232,181,109,${Math.sin(Math.PI*p)*.25})`;g.lineWidth=2.4+2*p;g.stroke();}
  for(let j=0;j<6;j++){let a=j*2.39996,rr=7+18*p,x=Math.cos(a)*rr,y=Math.sin(a)*rr,rad=12+8*p,alpha=Math.max(0,1-p*1.9);let hot=g.createRadialGradient(x,y,0,x,y,rad);hot.addColorStop(0,`rgba(255,251,221,${alpha*.8})`);hot.addColorStop(.35,`rgba(255,196,85,${alpha*.65})`);hot.addColorStop(1,'rgba(220,74,24,0)');g.fillStyle=hot;g.fillRect(x-rad,y-rad,rad*2,rad*2);}
  for(let j=0;j<9;j++){let a=j*2.39996,rr=(18+42*p)*(.8+.2*Math.sin(j*13)),x=Math.cos(a)*rr,y=Math.sin(a)*rr,rad=12+10*p;let puff=g.createRadialGradient(x,y,1,x,y,rad);puff.addColorStop(0,`rgba(110,94,77,${Math.sin(Math.PI*p)*.53})`);puff.addColorStop(.48,`rgba(72,62,54,${Math.sin(Math.PI*p)*.46})`);puff.addColorStop(1,'rgba(69,57,48,0)');g.fillStyle=puff;g.fillRect(x-rad,y-rad,2*rad,2*rad);}
  for(let j=0;j<12;j++){let a=j*2.39996,rr=(12+52*p)*(.65+.35*(Math.sin(j*17)+1)/2),x=Math.cos(a)*rr,y=Math.sin(a)*rr;g.strokeStyle=`rgba(255,${180+j%3*24},80,${(1-p)*.9})`;g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*5*(1-p),y+Math.sin(a)*5*(1-p));g.stroke();}
  // Fine hot embers and a second low dust edge, baked into the atlas.
  for(let j=0;j<15;j++){let a=j*2.39996+.4,rr=(10+62*p)*(.55+.45*(Math.sin(j*29)+1)/2),x=Math.cos(a)*rr,y=Math.sin(a)*rr;ellipse(g,x,y,1.4*(1-p)+.35,1.1*(1-p)+.3,`rgba(255,217,145,${(1-p)*.82})`);}
  blastAtlas39.push(c);
 }return blastAtlas39;
}
function paintBlastV39(g,f){let p=clamp(f.t/f.life,0,1),c=blastFramesV39()[Math.min(15,Math.floor(p*16))],r=f.r*1.1;g.drawImage(c,f.x-r,f.y-r,2*r,2*r);}

// V73: short, direction-aligned muzzle flashes, with distinct rocket and gun silhouettes.
// No particles allocated and no changes to projectile collision or damage.
function paintMuzzleV73(g,v){
 const gun=clamp((v.cool[0]-.075)/.055,0,1),rocket=clamp((v.cool[1]-.94)/.11,0,1),z=VEHICLE_SCALE*VEHICLE_SIZES_V56[v.type];
 if(!gun&&!rocket)return;
 for(const [k,alpha] of [[0,gun],[1,rocket]]){if(!alpha)continue;const p=v.flash106?.[k]||{...muzzleV106(v,k,v.barrel106||1),a:v.a},len=(k?15:9)*z,w=(k?5.5:3.5)*z;
 g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=alpha*.56;const glow=puffV80('#ffbb63');g.drawImage(glow,-w*2,-w*2,len+w*4,w*4);g.globalAlpha=alpha*.88;
 g.beginPath();g.moveTo(-1,0);g.lineTo(len*.22,-w*.62);g.lineTo(len*.48,-w*.8);g.lineTo(len,0);g.lineTo(len*.42,w*.68);g.lineTo(len*.18,w*.5);g.closePath();g.fillStyle='#ffb34c';g.fill();g.globalAlpha=alpha;
 g.beginPath();g.moveTo(0,0);g.lineTo(len*.23,-w*.32);g.lineTo(len*.76,0);g.lineTo(len*.23,w*.32);g.closePath();g.fillStyle='#fff4d0';g.fill();g.restore();}
}

// V97: solid terrain impacts scatter chips and dust instead of metal sparks.
function paintDebrisV97(g,f){const p=clamp(f.t/f.life,0,1),dry=level===3||level===6,snow=level===5;g.save();g.globalAlpha=(1-p)*.7;const c=puffV80(snow?'#c8d9d9':dry?'#cbb089':'#a4ab99'),r=3+12*p;g.drawImage(c,f.x-r,f.y-r,r*2,r*2);for(let i=0;i<5;i++){const a=f.a+Math.PI+(i-2)*.57,d=2+p*(7+i*2.2),x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d-3*Math.sin(p*Math.PI);g.fillStyle=i%2?'#aaa99b':'#666b64';g.fillRect(x,y,1.3+(i%3)*.45,1.2);}g.restore();}
