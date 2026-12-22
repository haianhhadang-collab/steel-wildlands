'use strict';
// Original procedural sound effects, no network or extra media downloads.
// Audio is presentation only: no change to AI hearing, physics, or save format.
const engineLoad184=new WeakMap();
function engineSound184(car){
 const speed=Math.abs(car.v),load=Math.min(1,Math.abs(engineLoad184.get(car)||0));
 const baseRates=[1.24,1.30,1.13,.95,.89,.83,.77,.69];
 const damage=1-clamp(car.hp/car.max,0,1);
 return {rate:(baseRates[car.type]??.95)+Math.min(1.05,speed/240)+.16*load-.06*damage,
 gain:(.48+.42*Math.min(1,speed/150)+.10*load)};
}
// Sound only; road/trail and map biomes use the existing world classification.
function surfaceSound186(w,car,l){
 if(Math.abs(car.v)<=12)return null;
 if(w.road(car.x,car.y))return {name:'asphalt',gain:.022,rate:.86};
 if(w.trail(car.x,car.y))return {name:'gravel',gain:.058,rate:.85};
 if(l===3)return {name:'sandRoll',gain:.050,rate:.72};
 if(l===5)return {name:'snowRoll',gain:.043,rate:.73};
 return {name:'gravel',gain:.075,rate:1};
}
const Audio38=(()=>{
 // Separate presentation RNG: audio toggles/weather must not consume combat randomness.
 const audioRandom62=rng((Date.now()^0x62a0d10)>>>0);
 const SR=24000, TA=2*Math.PI, cap=(n,a,b)=>Math.max(a,Math.min(b,n)), vol=(n,d)=>Number.isFinite(+n)?cap(+n,0,1):d;
 let ac=null, master, effects, ambient, music=null, musicWanted=false, lastState='', lastWorld=null, nextTick=0, unlocked=false;
 const buffers=new Map(), voices=new Set(), motors=new Map(), amb=new Map(), stamps=new Map();
 const count={}, stats={dropped:0,peakVoices:0};
 const specs={pickup:.24,heal:.36,gun:.18,rocket:.85,mineDrop:.26,mineArm:.12,blast:1.15,mineBlast:1.05,wreck:1.45,metal:.22,stone:.24,bump:.32,splash:.95,fall:.8,brake:.25,dry:.12,ui:.085,ready:.48,win:1.45,lose:1.55,engine:2,water:3,birds:5,city:3,gravel:2,asphalt:2,sandRoll:2,snowRoll:2};
 function synth(name){if(buffers.has(name))return buffers.get(name);let dur=specs[name], n=Math.round(dur*SR), b=ac.createBuffer(1,n,SR), a=b.getChannelData(0), seed=1234567+name.split('').reduce((s,c)=>s*31+c.charCodeAt(0),0), lp=0,slow=0,phase=0;let loop=['engine','water','birds','city','gravel','asphalt','sandRoll','snowRoll'].includes(name);
 for(let i=0;i<n;i++){let t=i/SR,p=t/dur;seed=(Math.imul(seed,1664525)+1013904223)>>>0;let noise=seed/2147483648-1;lp+=.13*(noise-lp);slow+=.012*(noise-slow);let hi=noise-lp,s=0,dec=x=>Math.exp(-t*x),osc=f=>Math.sin(TA*f*t);switch(name){
 case 'gun':s=(.7*hi+.55*lp+.45*osc(92))*dec(32)+.28*noise*dec(85);break;
 case 'rocket':phase+=TA*(200+240*p)/SR;s=(.7*lp+.26*hi+.13*Math.sin(phase))*(1-Math.exp(-t*45))*dec(4)+.27*osc(75)*dec(18);break;
 case 'mineDrop':s=.65*lp*dec(20)+.4*osc(190)*dec(22)+.2*osc(520)*dec(39);break;
 case 'mineArm':s=(osc(870)*.6+osc(1170)*.15)*dec(24);break;
 case 'blast':case 'mineBlast':case 'wreck':{let deep=name==='wreck'?48:name==='mineBlast'?68:56;phase+=TA*(deep+45*Math.exp(-t*7))/SR;s=(.95*slow+.65*lp+.25*Math.sin(phase))*dec(name==='wreck'?2.8:4.8)+.46*hi*dec(32);if(name==='wreck')s+=.2*lp*Math.exp(-Math.abs(t-.25)*23);break;}
 case 'metal':s=(.38*hi+.37*osc(610)+.22*osc(1130)+.14*osc(1760))*dec(20);break;
 case 'stone':s=(.68*lp+.4*hi+.23*osc(136))*dec(23);break;
 case 'bump':s=(.8*lp+.42*osc(76)+.18*hi)*dec(13);break;
 case 'splash':s=(.7*lp+.32*hi)*dec(4)+.28*osc(78)*dec(10);break;
 case 'fall':phase+=TA*(235-170*p)/SR;s=(.35*Math.sin(phase)+.7*lp)*Math.sin(Math.PI*p);break;
 case 'brake':s=(.55*hi+.22*osc(680))*(1-p)*Math.sin(Math.PI*p);break;
 case 'pickup':{let f=t<.10?660:880;s=(.55*osc(f)+.14*osc(f*2))*Math.sin(Math.PI*p)*dec(4);break;}
 case 'heal':{let f=t<.12?523:t<.24?659:784;s=(.48*osc(f)+.16*osc(f*2))*Math.sin(Math.PI*p)*dec(2);break;}
 case 'dry':s=(.65*hi+.2*osc(720))*dec(42);break;
 case 'ui':s=(.65*osc(550)+.2*osc(825))*dec(42);break;
 case 'ready':s=(.5*osc(t<.18?330:440)+.22*osc(660))*Math.sin(Math.PI*p)*dec(1.7);break;
 case 'win':case 'lose':{const notes=name==='win'?[392,494,587,784]:[392,330,262,196];let k=Math.min(3,Math.floor(p*4)),u=(p*4)%1,f=notes[k];s=(.55*osc(f)+.18*osc(f*2))*Math.sin(Math.PI*u)*(.8-.35*p);break;}
 case 'engine':s=.38*osc(44)+.21*osc(88)+.13*osc(132)+.09*osc(220)+.16*lp*(.6+.4*osc(44));break;


 case 'water':s=(.65*lp+.2*hi+.4*slow)*(.7+.3*osc(1.33));break;
 case 'birds':{let q=t%1.25,env=Math.max(0,1-Math.abs(q-.24)*12)+Math.max(0,1-Math.abs(q-.53)*15);phase+=TA*(1750+470*Math.sin(TA*6*t))/SR;s=.32*Math.sin(phase)*env;break;}


 case 'city':s=.28*osc(54)+.13*osc(108)+.65*slow;break;
 case 'gravel':s=.72*lp+.3*hi;break;
 case 'asphalt':s=.52*slow+.15*lp+.08*hi;break;
 case 'sandRoll':s=.68*slow+.32*lp+.04*hi;break;
 case 'snowRoll':s=.40*lp+.35*hi*(.65+.35*osc(4));break;
 }let fade=loop?Math.min(1,t/.025,(dur-t)/.025):Math.min(1,t/.003,(dur-t)/.035);a[i]=cap(s*fade,-1,1);}
 buffers.set(name,b);return b;}
 function init(){if(ac)return true;try{let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ac=new AC();master=ac.createGain();effects=ac.createGain();ambient=ac.createGain();let comp=ac.createDynamicsCompressor();comp.threshold.value=-15;comp.knee.value=20;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.2;effects.connect(master);ambient.connect(master);master.connect(comp);comp.connect(ac.destination);for(let k of Object.keys(specs))synth(k);return true}catch(e){ac=null;return false}}
 function gainParam(p,x,tc=.04){let t=ac.currentTime;if(x===0&&tc===.04){p.cancelScheduledValues(t);p.setValueAtTime(0,t);}else p.setTargetAtTime(x,t,tc)}
 function isActive(){return state==='play'&&!document.hidden}
 function unlock(){try{unlocked=true;if((config.sound||config.ambience!==false)&&init()&&ac.state!=='running')ac.resume().catch(()=>{});sync();}catch(_){}}
 function spatial(pos,range=900){if(!pos||!player)return {g:1,p:0};let dx=pos.x-player.x,dy=pos.y-player.y,d=Math.hypot(dx,dy);return {g:Math.pow(Math.max(0,1-d/range),1.5),p:cap(dx/400,-.85,.85)}}
 function play(name,pos=null,amount=1,priority=false){let ui=['ui','win','lose','ready'].includes(name);const critical=['win','lose','ready','heal','pickup','blast','mineBlast','wreck'].includes(name)&&priority;if(!config.sound||vol(config.volume,.5)===0||vol(config.sfxVolume,.85)===0||document.hidden||!unlocked||!ac||ac.state!=='running'||(!ui&&!['play','ending'].includes(state)))return false;let {g,p}=spatial(pos,['blast','mineBlast','wreck'].includes(name)?1150:850);if(g<.025)return false;let now=ac.currentTime,key=name+(priority?'P':'E');if(now-(stamps.get(key)??-10)<(name==='dry'?.30:name==='bump'?.12:name==='ui'?.055:priority?0:['blast','mineBlast','wreck'].includes(name)?.06:.035))return false;if(!priority&&voices.size>=16){stats.dropped++;return false;}if(voices.size>=20){if(!priority){stats.dropped++;return false}let old=[...voices].find(v=>!v.priority)||(critical?[...voices].find(v=>!v.critical):null);if(!old){stats.dropped++;return false}stopVoice(old);}stamps.set(key,now);
 const src=ac.createBufferSource(),gn=ac.createGain(),pan=ac.createStereoPanner?ac.createStereoPanner():null;src.buffer=synth(name);src.playbackRate.value=['ui','ready','win','lose'].includes(name)?1:.94+audioRandom62()*.12;gn.gain.value=cap(amount*g,0,1)*.75;src.connect(gn);if(pan){pan.pan.value=p;gn.connect(pan);pan.connect(effects)}else gn.connect(effects);let v={src,gn,pan,priority,ui,critical,name};voices.add(v);src.onended=()=>cleanup(v);src.start();count[name]=(count[name]||0)+1;stats.peakVoices=Math.max(stats.peakVoices,voices.size);return true;}
 function cleanup(v){voices.delete(v);try{v.src.disconnect();v.gn.disconnect();v.pan?.disconnect()}catch(_){}}
 function stopVoice(v){try{v.src.stop()}catch(_){}cleanup(v)}
 function loopVoice(map,id,name,bus){let v=map.get(id);if(v)return v;const src=ac.createBufferSource(),gn=ac.createGain(),pan=ac.createStereoPanner?ac.createStereoPanner():null;src.buffer=synth(name);src.loop=true;gn.gain.value=0;src.connect(gn);if(pan){gn.connect(pan);pan.connect(bus)}else gn.connect(bus);src.start(0,audioRandom62()*src.buffer.duration);v={src,gn,pan,name};map.set(id,v);return v;}
 function drop(map,id){let v=map.get(id);if(!v)return;map.delete(id);try{gainParam(v.gn.gain,0,.015);v.src.stop(ac.currentTime+.08);v.src.onended=()=>{v.src.disconnect();v.gn.disconnect();v.pan?.disconnect()}}catch(_){}}
 function clearLoops(){for(let id of motors.keys())drop(motors,id);for(let id of amb.keys())drop(amb,id);}
 function wantsMusic185(){return unlocked&&config.music&&vol(config.volume,.5)>0&&vol(config.musicVolume,.45)>0&&!document.hidden&&(state==='menu'||state==='play');}
 function sync(){if(unlocked&&!ac&&(config.sound||config.ambience!==false))init();if(ac){gainParam(master.gain,vol(config.volume,.5));gainParam(effects.gain,config.sound?vol(config.sfxVolume,.85):0);gainParam(ambient.gain,config.ambience!==false?vol(config.ambientVolume,.45):0);if(!config.sound||vol(config.volume,.5)===0||vol(config.sfxVolume,.85)===0){for(let v of voices)stopVoice(v);for(let id of motors.keys())drop(motors,id);}if(config.ambience===false||vol(config.volume,.5)===0||vol(config.ambientVolume,.45)===0)for(let id of amb.keys())drop(amb,id);if(!isActive()){clearLoops();if(state!=='ending'||document.hidden)for(let v of voices){const finalBlast=['won','lost'].includes(state)&&['blast','mineBlast','wreck','fall','splash'].includes(v.name);if(document.hidden||(!v.ui&&!finalBlast))stopVoice(v);}}}let want=wantsMusic185();if(want&&!music){music=new Audio('assets/menu.ogg');music.loop=true;music.preload='auto';}if(music){music.volume=vol(config.volume,.5)*vol(config.musicVolume,.45)*(state==='menu'?.40:.17);if(want&&music.paused&&!musicWanted){musicWanted=true;music.play().catch(()=>{}).finally(()=>{musicWanted=false;if(!wantsMusic185())music.pause();});}if(!want){music.pause();}}}
 function tick(t){if(state!==lastState||world!==lastWorld){if(world!==lastWorld)clearLoops();lastState=state;lastWorld=world;sync();}if(t<nextTick)return;nextTick=t+100;if(!ac||ac.state!=='running'||!isActive()||!player?.alive)return;
 if(config.sound&&vol(config.volume,.5)>0&&vol(config.sfxVolume,.85)>0){let limit=qualityProfileV22()===PROFILES_V22.phone?3:5;let near=enemies.filter(e=>e.alive&&dist(e,player)<570).sort((a,b)=>dist(a,player)-dist(b,player)).slice(0,limit);let cars=[player,...near],ids=new Set(cars.map(v=>v.id));for(let id of motors.keys())if(id!=='surface'&&!ids.has(id))drop(motors,id);for(let car of cars){let v=loopVoice(motors,car.id,'engine',effects),s=spatial(car,650),profile=engineSound184(car);gainParam(v.src.playbackRate,profile.rate,.09);gainParam(v.gn.gain,(car===player?.135:.085*s.g)*profile.gain,.09);if(v.pan)gainParam(v.pan.pan,s.p);}let surface=surfaceSound186(world,player,level);if(surface){if(motors.get('surface')?.name!==surface.name)drop(motors,'surface');let v=loopVoice(motors,'surface',surface.name,effects);gainParam(v.gn.gain,surface.gain*clamp((Math.abs(player.v)-12)/118,0,1),.12);gainParam(v.src.playbackRate,surface.rate*(.65+Math.min(.9,Math.abs(player.v)/250)),.12);}else drop(motors,'surface');}else for(let id of motors.keys())drop(motors,id);
 if(config.ambience!==false&&vol(config.volume,.5)>0&&vol(config.ambientVolume,.45)>0){let targets=ambientTargets188(world);let wet=false;for(let a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){let x=player.x+Math.cos(a)*130,y=player.y+Math.sin(a)*130;if(world.water(x,y)&&world.edgeKind?.(x,y)!=='abyss'){wet=true;break;}}if(wet)targets.water=.11;for(let id of amb.keys())if(!(id in targets))drop(amb,id);for(let [id,v] of Object.entries(targets))gainParam(loopVoice(amb,id,id,ambient).gn.gain,v);}else for(let id of amb.keys())drop(amb,id);
 }
 function inspect(){return {context:ac?.state||'none',buffers:buffers.size,voices:voices.size,motors:[...motors.keys()],surface:motors.get('surface')?.name||null,ambient:[...amb.keys()],counts:{...count},peak:stats.peakVoices,dropped:stats.dropped,music:music?{paused:music.paused,volume:music.volume}:null,master:master?.gain.value,effects:effects?.gain.value,ambientGain:ambient?.gain.value}}
 document.addEventListener('pointerdown',unlock,{capture:true,passive:true});document.addEventListener('click',e=>{if(e.target.closest('#gear,#mapBtn,#pauseBtn,#radarToggle,#zoomOut,#zoomIn,#fullBtn,#close,#vi,#en'))play('ui',null,.3,true);},{capture:true});document.addEventListener('keydown',unlock,{capture:true});document.addEventListener('visibilitychange',()=>{sync();if(document.hidden&&ac?.state==='running')ac.suspend().catch(()=>{});else if(unlocked&&ac?.state==='suspended')ac.resume().catch(()=>{});});window.addEventListener('pagehide',()=>{clearLoops();for(const v of voices)stopVoice(v);if(music)music.pause();if(ac?.state==='running')ac.suspend().catch(()=>{})});window.addEventListener('pageshow',()=>{if(unlocked&&!document.hidden){if(ac?.state==='suspended')ac.resume().catch(()=>{});sync();}});
 return {play:(...a)=>{try{return play(...a)}catch(_){return false}},sync:()=>{try{sync()}catch(_){}},tick:t=>{try{tick(t)}catch(_){}},inspect,unlock};
})();
