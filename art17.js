'use strict';
// The edge path is shared with the collision profile, not a decorative rectangle.
function edgeVisibleV17(e,l,t,r,b){return e.side===0?t<e.max+15:e.side===1?r>W-e.max-15:e.side===2?b>H-e.max-15:l<e.max+15}
function edgePathV17(g,e,f=1){let a=edgeCoordV17(e,0,0),b=edgeCoordV17(e,e.length,0);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);for(let i=e.points.length-1;i>=0;i--){let p=edgeCoordV17(e,i*EDGE_STEP,e.points[i]*f);g.lineTo(p.x,p.y)}g.closePath()}
function edgeFillV17(g,e,f,color){g.beginPath();edgePathV17(g,e,f);g.fillStyle=color;g.fill()}
function edgeGradientV17(g,e,stops,n=18){for(let i=0;i<=n;i++){let f=1-i/n,j=0;while(j<stops.length-2&&f<stops[j+1][0])j++;let a=stops[j],b=stops[j+1],t=clamp((a[0]-f)/(a[0]-b[0]),0,1),x=parseInt(a[1].slice(1),16),y=parseInt(b[1].slice(1),16);let c=[16,8,0].map(k=>Math.round(((x>>k)&255)*(1-t)+((y>>k)&255)*t));edgeFillV17(g,e,f,`rgb(${c.join(',')})`)}}
function edgeLineV17(g,e,f,color,width){g.beginPath();for(let i=0;i<e.points.length;i++){let p=edgeCoordV17(e,i*EDGE_STEP,e.points[i]*f);if(i)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y)}g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.stroke()}
function clipInteriorV17(g,l,t,r,b){for(let e of world.borders||[]){if(!edgeVisibleV17(e,l,t,r,b))continue;g.beginPath();g.rect(-10,-10,W+20,H+20);edgePathV17(g,e);g.clip('evenodd')}}
function paintBordersV17(g,l,t,r,b,fast=false,map=false){
 for(let e of world.borders||[]){if(!edgeVisibleV17(e,l,t,r,b))continue;let k=e.kind,snow=level===5,desert=level===3||level===6;
  g.save();g.beginPath();edgePathV17(g,e);g.clip();
  if(k==='sea'||k==='river'){
   edgeFillV17(g,e,1,k==='sea'?'#dfd0a0':'#a5b78e');if(!map)edgeGradientV17(g,e,[[1,k==='sea'?'#dfd0a0':'#a5b78e'],[.94,k==='sea'?'#75cec6':'#7ab9b3'],[.72,k==='sea'?'#349fb0':'#458b98'],[.38,k==='sea'?'#246e94':'#315e78'],[0,'#244e70']],26);else{edgeFillV17(g,e,.94,k==='sea'?'#62c9c5':'#62aaa9');edgeFillV17(g,e,.72,k==='sea'?'#259cae':'#367e91');edgeFillV17(g,e,.38,'#244e70')}
   if(!map){edgeLineV17(g,e,.94,'#e8f4d77a',1.6);edgeLineV17(g,e,.81,'#c4eae52a',1.2);}
  }else if(k==='forest'){
   edgeFillV17(g,e,1,snow?'#718d87':'#54794a');edgeFillV17(g,e,.89,snow?'#466d6d':'#315a3a');edgeFillV17(g,e,.45,snow?'#304c54':'#203e2d');
  }else if(k==='cliff'){
   edgeFillV17(g,e,1,desert?'#c49a72':snow?'#c3d6d7':'#a0a394');edgeFillV17(g,e,.93,desert?'#93664d':snow?'#82979f':'#777d74');edgeFillV17(g,e,.76,desert?'#b48059':snow?'#a4b5bc':'#90968a');edgeFillV17(g,e,.53,desert?'#694b40':'#58625e');edgeFillV17(g,e,.31,desert?'#92664c':'#79867e');
   if(!map){edgeLineV17(g,e,.96,'#e7d5ae90',3);edgeLineV17(g,e,.72,'#e1d2b75a',2);edgeLineV17(g,e,.51,'#332f2b70',3)}
  }else{
   edgeFillV17(g,e,1,desert?'#b78b6a':'#8b9284');edgeFillV17(g,e,.95,'#6a6963');edgeFillV17(g,e,.83,'#454e50');edgeFillV17(g,e,.66,'#303e45');edgeFillV17(g,e,.42,'#1c303c');edgeFillV17(g,e,.22,'#12232f');if(!map)edgeLineV17(g,e,.97,'#d9d1b394',2.5);
  }
  if(!map&&!fast){for(let f of e.features){let p=edgeCoordV17(e,f.u,f.d),x=p.x,y=p.y,rr=f.r;if(x<l-65||x>r+65||y<t-80||y>b+65)continue;
   if(k==='forest'){// static canopy sprites with varied scale and hue
    objectV9(g,{x,y,r:rr,kind:'tree',style:f.style,h:rr*2});
   }else if(k==='cliff'||k==='abyss'){
    // Rock texture is drawn in continuous strata below, not scattered triangles.
   }else{let a=edgeCoordV17(e,f.u-rr*.7,f.d),b=edgeCoordV17(e,f.u+rr*.7,f.d+3);line(g,[a,b],'#def9f225',1.2)}
  }}if(!map&&!fast)detailEdgeV18(g,e,l,t,r,b);g.restore();
 }
}

// Painted hazard markers at road approaches; signs are visual, not invisible barriers.
function paintEdgeWarningsV17(g,l,t,r,b){for(let p of world.edgeWarnings||[]){if(p.x<l-80||p.x>r+80||p.y<t-80||p.y>b+80)continue;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle='#303b40';g.fillRect(-4,-p.half+7,8,p.half*2-14);g.fillStyle='#e8bc55';for(let y=-p.half+8;y<p.half-10;y+=12){g.beginPath();g.moveTo(-4,y);g.lineTo(4,y+4);g.lineTo(4,y+9);g.lineTo(-4,y+5);g.closePath();g.fill()}g.restore();for(let side of [-1,1]){let x=p.x-Math.sin(p.a)*(p.half+7)*side,y=p.y+Math.cos(p.a)*(p.half+7)*side;if(world.edgeKind(x,y))continue;g.fillStyle='#4d5658';g.fillRect(x-1.5,y-11,3,13);g.beginPath();g.moveTo(x,y-24);g.lineTo(x+10,y-7);g.lineTo(x-10,y-7);g.closePath();g.fillStyle='#f6cb62';g.fill();g.strokeStyle='#493c27';g.lineWidth=1.4;g.stroke();g.fillStyle='#42351f';g.fillRect(x-1.1,y-18,2.2,6);g.fillRect(x-1.1,y-10.5,2.2,2)}}}
