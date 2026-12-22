'use strict';
// V7: static relief and canopy detail on the existing collision footprint.
function reliefV7(g,o){
 const {x,y,r,style}=o;const snow=level===5,dry=level===3||level===6;
 if(!(level===1||snow||dry||level===7)||style>2){rockV6(g,o);return}
 const rand=rng(world.seed^Math.floor(x*917+y*131));
 const height=r*(.48+style*.22),base=[],upper=[];
 const color=snow?'#9aaeb9':level===6?'#b77b53':dry?'#c2a37a':'#929c88';
 ellipse(g,x+r*.50,y+r*.48,r*1.38,r*.72,'#23352c48');
 for(let i=0;i<10;i++){let a=i*TAU/10,q=.78+rand()*.2;let xx=Math.cos(a)*r*q,yy=Math.sin(a)*r*q*.78;base.push([x+xx,y+yy]);upper.push([x+xx*.69-r*.13,y+yy*.66-height]);}
 poly(g,base,shade(color,.73));
 for(let i=0;i<10;i++){let j=(i+1)%10;if(Math.sin((i+.5)*TAU/10)<-.15)continue;let f=.70+.23*Math.cos(i*TAU/10+1.1);poly(g,[base[i],base[j],upper[j],upper[i]],shade(color,f));for(let k=1;k<=3;k++){let t=k/4;g.strokeStyle=k%2?'#f5e4cb36':'#3f362d44';g.lineWidth=.8;g.beginPath();g.moveTo(base[i][0]*(1-t)+upper[i][0]*t,base[i][1]*(1-t)+upper[i][1]*t);g.lineTo(base[j][0]*(1-t)+upper[j][0]*t,base[j][1]*(1-t)+upper[j][1]*t);g.stroke()}}
 const peak=[x-r*.25,y-height-r*.28];poly(g,upper,shade(color,1.08));for(let i=0;i<10;i++)poly(g,[upper[i],upper[(i+1)%10],peak],shade(color,.85+.36*Math.cos((i-5)*TAU/10)));
 if(snow){for(let i=3;i<8;i++)poly(g,[peak,upper[i],upper[(i+1)%10]],i%2?'#e9f4f4':'#c8e1e5')}
}
function objectV7(g,o){if(o.kind==='rock'){reliefV7(g,o);return}objectV6(g,o);if(o.kind!=='tree'||level===3||level===5)return;let rr=rng(world.seed^Math.floor(o.x*43+o.y*337));let {x,y,r}=o;for(let i=0;i<14;i++){let a=rr()*TAU,d=Math.sqrt(rr())*r*.62;let xx=x+Math.cos(a)*d,yy=y-r*.45+Math.sin(a)*d*.7;g.strokeStyle=i%3?'#d3e7a44b':'#274e3545';g.lineWidth=.7;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+2,yy-2,xx+4,yy-1);g.stroke()}}
// River rapids are decorative; they do not alter the water/bridge collision map.
function cascadeSitesV7(w){if(w.cascades)return w.cascades;let result=[];if(![0,1,5,6,7].includes(w.level))return w.cascades=result;let rr=rng(w.seed^0x733f);for(const v of w.rivers){for(let k=0;k<3;k++){let y=210+rr()*(H-420);if(w.bridgeAt(w.riverX(v,y),y,100)||result.some(t=>Math.abs(t.y-y)<160))continue;result.push({v,y,x:w.riverX(v,y)})}}return w.cascades=result}
function cascadeV7(g,l,t,r,b){for(const s of cascadeSitesV7(world)){let {v,x,y}=s;if(x+v.width<l||x-v.width>r||y+35<t||y-30>b)continue;g.save();g.beginPath();let pts=[];for(let yy=y-20;yy<=y+31;yy+=5)pts.push([world.riverX(v,yy),yy]);pts.forEach(([xx,yy],i)=>i?g.lineTo(xx-riverHalf(v,yy)*.91,yy):g.moveTo(xx-riverHalf(v,yy)*.91,yy));for(let i=pts.length-1;i>=0;i--)g.lineTo(pts[i][0]+riverHalf(v,pts[i][1])*.91,pts[i][1]);g.closePath();g.clip();let gradient=g.createLinearGradient(0,y-18,0,y+30);gradient.addColorStop(0,'#d7f1e000');gradient.addColorStop(.34,'#effff3b0');gradient.addColorStop(.44,'#eaffffdf');gradient.addColorStop(.56,'#368c9f9a');gradient.addColorStop(1,'#e7ffff00');g.fillStyle=gradient;g.fillRect(x-v.width-35,y-18,v.width*2+70,48);let n=config.quality==='low'?12:24;for(let i=0;i<n;i++){let hw=riverHalf(v,y),xx=x-hw*.87+i/(n-1)*hw*1.74,yy=y+((simTime*24+i*3.73)%26);g.strokeStyle=i%3?'#e9ffff92':'#ffffffc5';g.lineWidth=i%3?1:2;g.beginPath();g.moveTo(xx,yy-7);g.quadraticCurveTo(xx+Math.sin(i)*3,yy,xx+2,yy+5);g.stroke()}g.restore()}}
// Camera easing independent of display rate, snapped on new/resumed games and large jumps.
let cameraClockV7=0;
function cameraV7(z){const now=performance.now(),dt=cameraClockV7?clamp((now-cameraClockV7)/1000,0,.075):1/60;cameraClockV7=now;let hx=Math.min(W/2,vw/(2*z)),hy=Math.min(H/2,vh/(2*z));let tx=clamp(player.x,hx,W-hx),ty=clamp(player.y,hy,H-hy);if(!player.alive||Math.hypot(cam.x-tx,cam.y-ty)>170){cam.x=tx;cam.y=ty}else{let a=1-Math.exp(-dt*15);cam.x=clamp(cam.x+(tx-cam.x)*a,hx,W-hx);cam.y=clamp(cam.y+(ty-cam.y)*a,hy,H-hy)}}
// V174: nearest player retains priority; nearby eligible AI arbitrate by need.
function supplyRecipientV7(it,vehicles){
 let best=null,d=28;const eligible=[];
 for(const v of vehicles){if(!v.alive||Math.abs(v.x-it.x)>28||Math.abs(v.y-it.y)>28||(it.kind===3?v.hp>=v.max:!v.caps[it.kind]||v.ammo[it.kind]>=v.caps[it.kind]))continue;
  const dd=dist(v,it);if(dd>28||!world.clear(v,it,0,true))continue;eligible.push({v,dd});if(dd<d||!best){best=v;d=dd;}}
 if(!best||best.id==='p')return best;
 if(it.kind===3&&best.hp/best.max>=.75&&eligible.some(c=>c.v.id!=='p'&&c.v.hp/c.v.max<=.25))return eligible.filter(c=>c.v.id!=='p'&&c.v.hp/c.v.max<=.25).sort((a,b)=>a.v.hp/a.v.max-b.v.hp/b.v.max||a.dd-b.dd||a.v.id-b.v.id)[0].v; // never take a pickup away from the nearest player.
 // Only arbitrate between AI already physically in pickup range. No remote pickup.
 const priority=v=>it.kind===3?(v.supplyModeV81==='health'?0:1)+(v.hp/v.max):((v.ammo[0]===0&&v.ammo[1]===0)?0:1)+v.ammo[it.kind]/v.caps[it.kind];
 const candidates=eligible.filter(c=>c.v.id!=='p'&&c.dd<=d+10);
 candidates.sort((a,b)=>priority(a.v)-priority(b.v)||a.dd-b.dd||a.v.id-b.v.id);
 return candidates[0]?.v||best;
}
