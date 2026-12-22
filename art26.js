'use strict';
// Deterministic clusters of low grass and stone fragments, baked only.
function groundV26(g,ox,oy){
 const snow=level===5,dry=level===3||level===6;g.save();g.lineCap='round';
 for(let j=Math.floor((oy-25)/68);j<=Math.floor((oy+C+25)/68);j++)for(let i=Math.floor((ox-25)/68);i<=Math.floor((ox+C+25)/68);i++){
  let rr=rng(world.seed^Math.imul(i+571,31469)^Math.imul(j+239,41387)),x=i*68+rr()*68,y=j*68+rr()*68;if(rr()<.34||!world.safe(x,y,8)||world.road(x,y)||world.trail(x,y))continue;
  for(let n=0;n<6;n++){let a=rr()*TAU,d=rr()*15,xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*.8;if(!world.safe(xx,yy,3)||world.road(xx,yy)||world.trail(xx,yy))continue;let z=1+rr()*2.2;
   if(snow||dry){ellipse(g,xx+1,yy+1,z*1.6,z*.7,snow?'#53768a25':'#61472928');poly(g,[[xx-z,yy],[xx-.4,yy-z],[xx+z,yy-.3],[xx+z*.3,yy+z*.5]],snow?'#f4fffa85':'#dbc39995');}
   else {g.strokeStyle=n%2?'#426a3b9c':'#a6be7699';g.lineWidth=.75;g.beginPath();g.moveTo(xx,yy+2);g.quadraticCurveTo(xx+z,yy-z*1.1,xx+z*1.5,yy-z*2);g.moveTo(xx,yy+2);g.quadraticCurveTo(xx-z*.7,yy-z*.8,xx-z,yy-z*1.5);g.stroke();if(n===2&&rr()<.48){ellipse(g,xx+z*1.5,yy-z*2,1.5,1.1,level===1?'#c4c5f0':'#f2d6a0');}}
  }
 }g.restore();
}
function architectureV26(g,o){let {x,y,r,style}=o,urban=level===2||level===7,w=r*1.45,d=r*1.18,h=urban?12+style*5:8+style*1.5,x0=x-w/2,roof=y-d/2-h;g.save();
 if(urban&&style!==0){let xx=x0+w*.28,yy=roof+d*.54;g.fillStyle='#263d4770';g.fillRect(xx+2,yy+2,w*.28,5);g.fillStyle='#8fa4aa';g.fillRect(xx,yy,w*.28,5);g.fillStyle='#d3dedd';g.fillRect(xx,yy,w*.28,1);g.strokeStyle='#42555b';g.lineWidth=.6;for(let k=1;k<4;k++){g.beginPath();g.moveTo(xx+k*w*.07,yy+1);g.lineTo(xx+k*w*.07,yy+4);g.stroke()}}
 else {let ridge=roof+d*.48;g.save();g.beginPath();g.rect(x0-2,roof-1,w+4,d);g.clip();let gr=g.createLinearGradient(0,roof,0,roof+d);gr.addColorStop(0,'#fff0c32a');gr.addColorStop(.47,'#ffedc000');gr.addColorStop(.50,'#142c2e19');gr.addColorStop(1,'#25373c39');g.fillStyle=gr;g.fillRect(x0-2,roof-1,w+4,d);g.strokeStyle=level===5?'#f5ffff80':'#efd5a65c';g.lineWidth=.7;for(let xx=x0+1;xx<x0+w;xx+=6){g.beginPath();g.moveTo(xx,ridge+1.5);g.lineTo(xx+.5,roof+d-.8);g.stroke()}g.restore();}
 g.restore();}
const carShadowsV26=new Map();function vehicleShadowV26(heavy){let c=carShadowsV26.get(heavy);if(c)return c;c=document.createElement('canvas');c.width=304;c.height=200;let g=c.getContext('2d');g.scale(4,4);shadowV25(g,38,25,heavy?35:29,heavy?19:16,.28);shadowV25(g,34,20,heavy?25:21,heavy?12:10,.20);carShadowsV26.set(heavy,c);return c;}
