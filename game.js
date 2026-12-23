'use strict';
const canvas=document.getElementById('view'),ctx=canvas.getContext('2d',{alpha:false}),radar=document.getElementById('radar'),rc=radar.getContext('2d');let world=null,player=null,enemies=[],items=[],shots=[],mines=[],fx=[],wrecks=[],state='menu',level=0,practice=false,elapsed=0,ending=0,cam={x:0,y:0},keys={},edge={},gamepadPrev={},last=0,acc=0,frame=0,scale=1,vw=innerWidth,vh=innerHeight,qualityScale=1.6,avg=16,aiCursor=0,trainingCount=4,toastTimer=0,lastHud=0,lastAuto=0,renderDt=0,simTime=0,lastRendered=0;const DT=1/60,VEHICLE_SCALE=.7;const VEHICLE_SIZES_V56=[.80,.86,.92,1,1.06,1.12,1.20,1.30];
const bodyRadius=v=>15*VEHICLE_SCALE*VEHICLE_SIZES_V56[v.type];
// V113: the drive envelope is slightly smaller than the full body silhouette so open-looking gaps remain usable.
const driveRadiusV113=v=>Math.max(8.6,bodyRadius(v)-1.35);
const PALETTES_V56=[['#d4aa57','#8f9e75','#c4cdd0'],['#cf5c4c','#285b9a','#e1b34b'],['#b56598','#587e9b','#798f56'],['#32a4d5','#b46f42','#697f4d'],['#79915a','#b5a17b','#648b91'],['#7d8651','#53604c','#9e815f'],['#d08b42','#6b859b','#8e6756'],['#78828f','#535e4b','#a99b83']];
// V142: the player has one fixed combat chassis; enemy types remain independent.
const PLAYER_TYPE_V142=3;
const colorIndexV56=n=>Number.isInteger(n)&&n>=0&&n<3?n:0;
const vehicleColorV56=v=>PALETTES_V56[v.type][colorIndexV56(v.colorIndex)];
const MINE_LIFETIME182=10;
// V186: all values are abstract game-world units. Keep the timer and peak damage unchanged.
const MINE_BLAST_RADIUS186=108;
// V189: wider game-only proximity detection; damage radius unchanged.
const mineTriggerRadius189=v=>2.25*(bodyRadius(v)+9);
let mineSerialV56=0,blastQueueV56=[],blastingV56=false;
// V67: battle-local accounting, not used by simulation decisions.
function freshStatsV67(since=0,prior=0){return {since,prior,fired:[0,0,0],hits:[0,0],minesExploded:0,minesExpired:0,pickups:[0,0,0,0],kills:0,otherKills:0,damageDealt:0,damageTaken:0,distance:0};}
let battleStatsV67=freshStatsV67();
let saveStatusV77="pending";
function saveMessageV77(){return saveStatusV77==="ok"?tr("Đã lưu trận","Battle saved"):saveStatusV77==="invalid"?tr("Dữ liệu trận chưa hợp lệ · Giữ bản lưu trước","Invalid battle data · Previous save retained"):saveStatusV77==="storage"?tr("Không ghi được bộ nhớ · Bản lưu chưa cập nhật","Storage write failed · Save not updated"):tr("Chưa lưu trận","Battle not saved yet");}
function validStatsV67(t,s){if(!t||typeof t!=='object')return false;const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9,amount=n=>Number.isFinite(n)&&n>=0&&n<=1e12,arr=(a,len)=>Array.isArray(a)&&a.length===len&&a.every(count);return amount(t.since)&&t.since<=(s.elapsed||0)+1e-8&&count(t.prior)&&count(t.kills)&&count(t.otherKills)&&t.prior+t.kills+t.otherKills<=s.enemies.filter(e=>!e.alive).length&&arr(t.fired,3)&&arr(t.hits,2)&&t.hits.every((n,i)=>n<=t.fired[i])&&count(t.minesExploded)&&count(t.minesExpired)&&t.minesExploded+t.minesExpired<=t.fired[2]&&arr(t.pickups,4)&&['damageDealt','damageTaken','distance'].every(k=>amount(t[k]));}
function statsSnapshotV67(){return {...battleStatsV67,fired:[...battleStatsV67.fired],hits:[...battleStatsV67.hits],pickups:[...battleStatsV67.pickups]};}

let qualityCheckAt=0,qualitySlowCount=0;let config={enemyCountV164:0,difficulty:'normal',lang:'en',quality:'auto',fps:(matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<600?30:60),sound:true,music:true,ambience:true,volume:.5,sfxVolume:.85,musicVolume:.45,ambientVolume:.45,zoom:1,speedLevel:3,vehicle:PLAYER_TYPE_V142,vehicleColors:[0,0,0,0,0,0,0,0],touch:'auto',gamepadSteering:'analog',gamepadAxisX:0,gamepadAxisY:1,gamepadAxisRX:2,gamepadAxisRY:3,padRevision63:1,padMineAuto63:true,gamepadInvertY:false,touchLayout:'combined',radarVisible:!matchMedia('(pointer: coarse)').matches,uiRevision:20,bindings:{up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',gun:'Space',rocket:'KeyX',mine:'KeyZ'},pad:{up:12,down:13,left:14,right:15,gun:7,rocket:6,mine:2}};const SPEED_LEVELS=[.70,.85,1,1.15,1.30,1.45,1.60];function speedLevelV27(v){return Number.isInteger(+v)&&+v>=1&&+v<=7?+v:3}let battleSpeedLevel=3,battleDifficultyV66='normal';
const DIFFICULTIES_V66=Object.freeze({
 easy:{vi:'Dễ',en:'Easy',sense:1.8,think:1.55,memory:.65,sweeps:-1,cover:.82,flank:2.0,reaction:.45},
 normal:{vi:'Thường',en:'Normal',sense:1,think:1,memory:1,sweeps:0,cover:1,flank:1,reaction:0},
 hard:{vi:'Khó',en:'Hard',sense:.8,think:.85,memory:1.3,sweeps:1,cover:1.12,flank:.75,reaction:0},
 survival:{vi:'Sinh tồn',en:'Survival',sense:.65,think:.70,memory:1.65,sweeps:2,cover:1.22,flank:.55,reaction:0}
});
function difficultyV66(v){return typeof v==='string'&&Object.prototype.hasOwnProperty.call(DIFFICULTIES_V66,v)?v:'normal';}
function tacticsV66(){return DIFFICULTIES_V66[battleDifficultyV66];}
function difficultyLabelV66(v){let p=DIFFICULTIES_V66[difficultyV66(v)];return tr(p.vi,p.en);}
function contactV66(e){e.heard159=null;if(!e.seen)e.reactUntil66=elapsed+tacticsV66().reaction;e.seen=1;}
const PLAYER_SPEED_BOOST_V102=1.12;function vehicleSpeedFactorV27(){return SPEED_LEVELS[battleSpeedLevel-1]}function driveSpeedFactorV102(v){return vehicleSpeedFactorV27()*(v.id==='p'?PLAYER_SPEED_BOOST_V102:1)}let progress=0,storageOK=true;function read(k){try{return JSON.parse(localStorage.getItem('iron.'+k))}catch(e){return null}}function write(k,v){try{localStorage.setItem('iron.'+k,JSON.stringify(v));return true}catch(e){storageOK=false;return false}}let touchHeadingV28=null,touchStrength115=0;let inputSources={};function resetInput(){resetAnalogV105();turnSide104=0;touchHeadingV28=null;touchStrength115=0;if(typeof Pad44!=='undefined')Pad44.reset();keys={};edge={};inputSources={};gamepadPrev={};if(typeof clearTouchV19==='function')clearTouchV19();document.querySelectorAll('.pressed').forEach(e=>e.classList.remove('pressed'))}function setInput(k,on,source='key'){let a=inputSources[k]||(inputSources[k]=new Set());if(on)a.add(source);else a.delete(source);let active=a.size>0;if(active&&!keys[k])edge[k]=true;keys[k]=active}function tr(v,e){return config.lang==='vi'?v:e}function tone(){Audio38.play('ui',null,.35,true)}function syncMusic(){Audio38.sync()}
function spawnV16(w){let p=w.pick();for(let i=0;i<35;i++){if(p.x>=420&&p.x<=W-420&&p.y>=420&&p.y<=H-420)return p;p=w.pick();}return p;}
function playerMaxV88(type){return Math.round(TYPES[type][3]*1.4)}
function upgradePlayerHealthV88(v){const max=playerMaxV88(v.type);if(v.max===TYPES[v.type][3]||v.max===Math.round(TYPES[v.type][3]*1.2)){v.hp=Math.min(max,v.hp/v.max*max);v.max=max;}return v;}
function vehicle(p,type,isPlayer=false){let t=TYPES[type],max=isPlayer?playerMaxV88(type):t[3],caps=isPlayer&&type===3?[150,6,6]:t.slice(4,7);return {...p,id:isPlayer?'p':0,type,colorIndex:isPlayer?colorIndexV56(config.vehicleColors?.[type]):0,a:0,v:0,hp:max,max,ammo:[...caps],caps:[...caps],cool:[0,0,0],alive:true,ai:'patrol',target:null,goal:null,path:[],think:0,route:0,memory:0,seen:0,stuck:0,person:0,heat:0,hit:0,brake:0}}function newSeed(){return (Date.now()^Math.floor(Math.random()*0xffffffff))>>>0}function validSave341(s){
 const f=Number.isFinite, pos=v=>v&&f(v.x)&&f(v.y)&&v.x>=-128&&v.x<=W+128&&v.y>=-128&&v.y<=H+128, nonneg=n=>f(n)&&n>=0, mineId=n=>Number.isSafeInteger(n)&&n>0&&n<=1000000000, owner=v=>v==='p'||Number.isInteger(v)&&v>0&&v<=40;
 const car=v=>pos(v)&&f(v.a)&&f(v.v)&&nonneg(v.hp)&&f(v.max)&&v.max>0&&v.hp<=v.max&&typeof v.alive==='boolean'&&v.alive===(v.hp>0)&&Number.isInteger(v.type)&&v.type>=0&&v.type<TYPES.length&&(v.colorIndex==null||[0,1,2].includes(v.colorIndex))&&(v.knownMinesV56==null||Array.isArray(v.knownMinesV56)&&v.knownMinesV56.length<=320&&v.knownMinesV56.every(m=>pos(m)&&mineId(m.id)&&nonneg(m.until)))&&['ammo','caps','cool'].every(k=>Array.isArray(v[k])&&v[k].length===3&&v[k].every(nonneg))&&v.ammo.every((n,i)=>Number.isInteger(n)&&n<=v.caps[i])&&Array.isArray(v.path)&&v.path.length<=4096&&v.path.every(pos)&&(!v.goal||pos(v.goal))&&(!v.lastSeen||pos(v.lastSeen))&&(!v.routeGoal47||pos(v.routeGoal47))&&['coverGoal','flankGoal','detour35','hazardGoalV33','detourTarget37','lastDetour37'].every(k=>v[k]==null||pos(v[k]))&&['senseWait','coverTime','coverCooldown','flankTime','flankCooldown','detourClock35','detourRetry74','lookahead37','ambushUntil40','hazardSenseV33','hazardCooldownV33','hazardTimeV33','hazardBrakeV33','shortcutWait37','coverHold','recover','bump','mineNextV56','reactUntil66'].every(k=>v[k]==null||f(v[k]))&&(v.dryUntil47==null||nonneg(v.dryUntil47))&&(v.supplyModeV81==null||['ammo','health'].includes(v.supplyModeV81))&&(v.ammoRefillV81==null||typeof v.ammoRefillV81==='boolean')&&(v.pressureUntil81==null||nonneg(v.pressureUntil81))&&(v.supplyTarget81==null||pos(v.supplyTarget81)&&[0,1,3].includes(v.supplyTarget81.kind))&&['think','route','memory','stuck','heat','hit'].every(k=>f(v[k]));
 const list=(key,max,check)=>s[key]==null||Array.isArray(s[key])&&s[key].length<=max&&s[key].every(check);
 return !!(s&&(s.version==null||s.version===1)&&(s.difficulty==null||difficultyV66(s.difficulty)===s.difficulty)&&Number.isInteger(s.level)&&s.level>=0&&s.level<MAPS.length&&Number.isInteger(s.seed)&&s.seed>=0&&s.seed<=4294967295&&(s.routeVersion==null||Number.isInteger(s.routeVersion)&&s.routeVersion>=1&&s.routeVersion<=14)&&car(s.player)&&s.player.id==='p'&&s.player.alive&&s.player.hp>0&&Array.isArray(s.enemies)&&s.enemies.length>0&&s.enemies.length<=40&&s.enemies.every(v=>car(v)&&owner(v.id)&&v.id!=='p')&&new Set(s.enemies.map(v=>v.id)).size===s.enemies.length&&Array.isArray(s.items)&&s.items.length<=128&&s.items.every(v=>pos(v)&&Number.isInteger(v.kind)&&v.kind>=0&&v.kind<4&&typeof v.ready==='boolean'&&f(v.timer))&&list('mines',320,v=>pos(v)&&owner(v.owner)&&f(v.arm)&&(v.id==null||mineId(v.id))&&(v.age==null||nonneg(v.age))&&(v.placedAt==null||nonneg(v.placedAt)&&v.placedAt<=(s.elapsed||0)+1e-8)&&(v.armed==null||typeof v.armed==='boolean'&&(v.armed?v.arm===0:v.arm>0&&v.arm<=1/3+1e-8))&&(v.used==null||typeof v.used==='boolean')&&(v.tracked67==null||typeof v.tracked67==='boolean'))&&new Set((s.mines||[]).filter(m=>m.id!=null).map(m=>m.id)).size===(s.mines||[]).filter(m=>m.id!=null).length&&(s.mines||[]).every(m=>m.owner==='p'||s.enemies.some(e=>e.id===m.owner))&&list('shots',4096,v=>pos(v)&&owner(v.owner)&&(v.owner==='p'||s.enemies.some(e=>e.id===v.owner))&&f(v.a)&&[0,1].includes(v.k)&&nonneg(v.life)&&(v.tracked67==null||typeof v.tracked67==='boolean'))&&list('wrecks',41,v=>pos(v)&&f(v.a)&&Number.isInteger(v.type)&&v.type>=0&&v.type<TYPES.length&&(v.colorIndex==null||[0,1,2].includes(v.colorIndex)))&& (s.elapsed==null||nonneg(s.elapsed))&&(s.stats67==null||validStatsV67(s.stats67,s)));
 }function normalizeEnemyCountV164(n){return Number.isInteger(n)&&n>=1&&n<=40?n:0;}
function enemyCountV164(l,train=false){return normalizeEnemyCountV164(config.enemyCountV164)||(train?trainingCount:MAPS[l][5]);}
function startGame(l,train=false){if(!Number.isInteger(l)||l<0||l>=MAPS.length)return false;state='loading';syncMusic();resetInput();level=l;practice=train;elapsed=0;ending=0;shots=[];mines=[];fx=[];wrecks=[];lastAuto=0;simTime=0;aiCursor=0;mineSerialV56=0;blastQueueV56=[];blastingV56=false;battleStatsV67=freshStatsV67();saveStatusV77="pending";battleSpeedLevel=speedLevelV27(config.speedLevel);battleDifficultyV66=difficultyV66(config.difficulty);let plan=null,count=enemyCountV164(l,train);for(let attempt=0;attempt<6&&!plan;attempt++){world=makeWorld(newSeed(),l,17);buildTrails(world);plan=planSpawnV31(world,count);}if(!plan){showMenu();modal(tr('Chưa tìm được vị trí an toàn','No safe starting formation'),'spawnRetry',b=>{b.textContent=tr('Hãy tạo lại chiến trường.','Generate another battlefield.');addActions(b,[[tr('Thử lại','Retry'),()=>startGame(l,train)],[tr('Về menu','Menu'),closeModal]])});return false;}const r=rng(world.seed^0x9812);player=vehicle(plan.player,PLAYER_TYPE_V142,true);player.a=plan.player.a;enemies=[];for(let i=0;i<count;i++){let max=Math.min(7,2+l),type=Math.floor(r()*(max+1)),e=vehicle(plan.enemies[i],type);e.id=i+1;e.a=r()*TAU;e.colorIndex=Math.floor(r()*3);e.person=type===5?2:type>=6?4:type<=1?0:Math.floor(r()*6);e.think=r()*.8;e.ai=e.person===2?'ambush':'patrol';enemies.push(e)}items=placeSuppliesV65(world,[player,...enemies]);cam={x:player.x,y:player.y};cameraClockV7=0;cameraZoom=config.zoom;zoomClock=0;document.getElementById('menu').hidden=true;document.getElementById('game').hidden=false;document.getElementById('modal').hidden=true;currentModal='';mapFromPause341=false;controlsFromSettings34=false;state='play';renderDt=0;last=0;lastRendered=0;frameWorkV23=0;avg=1000/config.fps;lastHud=0;acc=0;qualitySlowCount=0;qualityCheckAt=performance.now();qualityScale=loadQuality169();resetQualityV22();resize(false);blastFramesV39();render();syncMusic();Audio38.play('ready',null,.42,true);hud();toast(tr('Xuất phát ở nơi có vật che chắn','Sheltered start'));return true;}
function toast(s){let el=document.getElementById('toast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900)}function hurt(v,n,source){if(!v.alive)return;const before=v.hp;v.hp=Math.max(0,v.hp-n);const actual=before-v.hp;if(v.id==='p')battleStatsV67.damageTaken+=actual;else if(source==='p'){battleStatsV67.damageDealt+=actual;if(actual>0)v.pressureUntil81=elapsed+2.2;}v.hit=.2;if(v.hp<=0)kill(v,source)}function kill(v,source=null,lossKind='wreck'){if(!v.alive)return;if(v.id!=='p'){if(source==='p')battleStatsV67.kills++;else battleStatsV67.otherKills++;}v.alive=false;v.hp=0;v.v=0;if(lossKind==='wreck')wrecks.push({x:v.x,y:v.y,a:v.a,type:v.type,id:v.id,colorIndex:v.colorIndex,burnAt93:elapsed});else{v.lossKindV89=lossKind;if(lossKind==='water'&&fx.length<100)fx.push({x:v.x,y:v.y,r:bodyRadius(v)*2.8,t:0,life:1.25,kind:'splash'});}if(v.id==='p'&&state==='play'){state='ending';ending=0;resetInput();}if(lossKind==='wreck')blast(v.x,v.y,47,12,v.id,'wreck')}function blast(x,y,r=65,dmg=32,skip=null,soundKind='blast',source=null){
 blastQueueV56.push({x,y,r,dmg,skip,soundKind,source});if(blastingV56)return;blastingV56=true;
 try{while(blastQueueV56.length){let q=blastQueueV56.shift();Audio38.play(q.soundKind,q,.88,q.source==='p'||q.skip==='p'||!!player&&dist(q,player)<320);if(fx.length<100)fx.push({x:q.x,y:q.y,r:q.r,t:0,life:.65,kind:'blast'});
 for(const v of [player,...enemies])if(v.alive&&v.id!==q.skip){let d=dist(v,q);if(d<q.r){const factor=coverBlastFactorV11(q.x,q.y,v,q.soundKind==='blast');if(factor>0)hurt(v,q.dmg*(1-d/q.r*.7)*factor,q.source);}}
 for(const m of mines)if(m.armed&&!m.used&&dist(m,q)<q.r&&world.clear(q,m))detonateMineV56(m);
 }}finally{blastingV56=false;blastQueueV56=[];}
}
function rememberMineV56(m,owner){for(const e of enemies){if(!e.alive)continue;if(e.id!==m.owner&&(dist(e,m)>180||!world.clear(e,m)||!world.clear(e,owner)))continue;let a=(e.knownMinesV56||[]).filter(k=>k.until>elapsed);a.push({id:m.id,x:m.x,y:m.y,until:elapsed+MINE_LIFETIME182});e.knownMinesV56=a.slice(-320);}}
function detonateMineV56(m){if(m.used)return;m.used=true;if(m.owner==='p'&&m.tracked67)battleStatsV67.minesExploded++;for(const e of enemies)if(e.knownMinesV56&&dist(e,m)<=180&&world.clear(e,m))e.knownMinesV56=e.knownMinesV56.filter(k=>k.id!==m.id);blast(m.x,m.y,MINE_BLAST_RADIUS186,75,null,'mineBlast',m.owner);}
// A mine that was already armed also detects a vehicle crossing its trigger circle between ticks.
// V97: proximity trigger requires an unobstructed contact.
function mineContactV58(v,m,previous=null,w=world){const r=mineTriggerRadius189(v),r2=r*r;
 const contact=p=>((p.x-m.x)**2+(p.y-m.y)**2<=r2+1e-8)&&(!w?.clear||w.clear(m,p));
 if(contact(v))return true;if(!previous)return false;
 if(m.x<Math.min(v.x,previous.x)-r||m.x>Math.max(v.x,previous.x)+r||m.y<Math.min(v.y,previous.y)-r||m.y>Math.max(v.y,previous.y)+r)return false;
 const dx=v.x-previous.x,dy=v.y-previous.y,len2=dx*dx+dy*dy;if(len2<=1e-12)return false;
 const t=clamp(((m.x-previous.x)*dx+(m.y-previous.y)*dy)/len2,0,1),p={x:previous.x+t*dx,y:previous.y+t*dy};
 if((p.x-m.x)**2+(p.y-m.y)**2>r2+1e-8)return false;if(contact(p))return true;
 const n=Math.max(1,Math.ceil(Math.sqrt(len2)/4));for(let i=0;i<n;i++)if(contact({x:previous.x+dx*i/n,y:previous.y+dy*i/n}))return true;return false;
}
// V189: arm on simulation time, even if the laying car is stationary or destroyed.
// The laying car alone is exempt from proximity activation until it first leaves the circle.
// Timed/chain blasts can still damage every car, including the owner.
function updateMinesV56(dt,alive,moving=null,previous=null){
 if(!mines.length)return;const owners=new Map(alive.map(v=>[v.id,v]));
 for(const m of mines){if(m.used||m.placedAt===elapsed)continue;m.age=(m.age||0)+dt;
  const wasArmed=m.armed;if(m.age>=MINE_LIFETIME182-1e-8){detonateMineV56(m);continue;}
  if(m.ownerClear189==null)m.ownerClear189=!!wasArmed; // compatibility for older mine records
  let owner=owners.get(m.owner),justCleared=false;
  if(!m.ownerClear189&&(!owner||!owner.alive||dist(owner,m)>mineTriggerRadius189(owner)+1e-6)){m.ownerClear189=true;justCleared=true;}
  if(!m.armed){m.arm=Math.max(0,m.arm-dt);if(m.arm<=1e-8){m.armed=true;m.arm=0;if(m.owner==='p')Audio38.play('mineArm',null,.30,true);}else continue;}
  if(alive.some(v=>v.alive&&(v.id!==m.owner||(m.ownerClear189&&!justCleared))&&mineContactV58(v,m,wasArmed?previous?.get(v.id):null)))detonateMineV56(m);
 }mines=mines.filter(m=>!m.used);
}
// V64: relative armor per chassis. Use incoming direction, not a point inside the hit circle.
const ARMOR_V64=[[.95,1.15],[.92,1.18],[.86,1.22],[.80,1.30],[.80,1.28],[.84,1.25],[.72,1.38],[.62,1.45]];
// V181: continuous damage response, shared by AI and player.
function conditionCurve181(v,points){const hp=clamp(v.hp/v.max,0,1);for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(hp<=b[0])return a[1]+(b[1]-a[1])*(hp-a[0])/(b[0]-a[0]);}return points.at(-1)[1];}
const DAMAGE_SPEED181=[[0,.60],[.10,.75],[.25,.85],[.50,.95],[.75,1],[1,1]], DAMAGE_ACCEL181=[[0,.65],[.10,.75],[.25,.85],[.50,.95],[.75,1],[1,1]], DAMAGE_TURN181=[[0,.70],[.10,.80],[.25,.90],[.50,1],[1,1]];
function conditionSpeedV64(v){return conditionCurve181(v,DAMAGE_SPEED181);}
function conditionAccel181(v){return conditionCurve181(v,DAMAGE_ACCEL181);}
function conditionTurn181(v){return conditionCurve181(v,DAMAGE_TURN181);}
 // V188: braking depends on vehicle/terrain, never on atmospheric effects.
function brakeRate181(factor){return 650*factor*factor;}

function armorFactorV64(v,incoming){let diff=Math.abs(ad(incoming+Math.PI,v.a)),profile=ARMOR_V64[v.type];return diff<.8?profile[0]:diff>2.34?profile[1]:1;}
function muzzleV106(v,k,side=0){const z=VEHICLE_SCALE*VEHICLE_SIZES_V56[v.type],front=([18,21,21,21,22,23,24,25][v.type]+6)*z,off=k===0&&v.type>=6?side*3*z:0,ca=Math.cos(v.a),sa=Math.sin(v.a);return {x:v.x+ca*front-sa*off,y:v.y+sa*front+ca*off};}
function mineDropV106(w,v){const p={x:v.x-Math.cos(v.a)*32,y:v.y-Math.sin(v.a)*32};return w.safe(p.x,p.y,5)&&w.clear(v,p,5,true)?p:null;}
function stepProjectileV106(w,s,dt,vehicles){let impact=null;if(s.launch106){const a=s.launch106;delete s.launch106;impact=projectileImpact(w,a,s,vehicles,s.owner);if(impact){s.x=a.x+(s.x-a.x)*impact.u;s.y=a.y+(s.y-a.y)*impact.u;s.life=0;return impact;}}const old={x:s.x,y:s.y},d=(s.k?450:690)*Math.min(dt,Math.max(0,s.life));s.x+=Math.cos(s.a)*d;s.y+=Math.sin(s.a)*d;s.life-=dt;impact=projectileImpact(w,old,s,vehicles,s.owner);if(impact){s.x=old.x+(s.x-old.x)*impact.u;s.y=old.y+(s.y-old.y)*impact.u;}return impact;}
function directDamage(v,s,n){const incoming=Number.isFinite(s.a)?s.a:ang(s,v);hurt(v,n*armorFactorV64(v,incoming),s.owner)}function fire(v,k){if(!v.alive)return false;if(v.ammo[k]<=0){if(v===player&&elapsed>=(v.dryUntil47||0)){v.dryUntil47=elapsed+.28;Audio38.play('dry',null,.35,true);}return false}if(v.cool[k]>0)return false;if(k===0&&v.heat>=1)return false;const drop=k===2?mineDropV106(world,v):null;if(k===2&&!drop){if(v===player)toast(tr('Không thể đặt mìn ở đây','Cannot place mine here'));return false}if(k===2&&mines.filter(m=>!m.used).length>=320){if(v===player)toast(tr('Đã đạt giới hạn mìn','Mine limit reached'));return false}v.ammo[k]--;if(v!==player&&k<2&&rangedEmptyV81(v))v.ammoRefillV81=true;if(v.id==='p')battleStatsV67.fired[k]++;v.cool[k]=[.13,1.05,1.1][k];if(k===2){let m={id:++mineSerialV56,x:drop.x,y:drop.y,owner:v.id,arm:1/3,armed:false,ownerClear189:false,age:0,placedAt:elapsed,tracked67:v.id==='p'};mines.push(m);rememberMineV56(m,v);Audio38.play('mineDrop',v,.55,v===player)}else{let a=v.a+(Math.random()-.5)*(k===0?.085:.025),side=k===0&&v.type>=6?(v.barrel106=v.barrel106===1?-1:1):0,muzzle=muzzleV106(v,k,side);(v.flash106||(v.flash106=[]))[k]={...muzzle,a:v.a};shots.push({...muzzle,launch106:{x:v.x,y:v.y},a,k,owner:v.id,tracked67:v.id==='p',life:k===0?1.05:1.8});if(k===0)v.heat+=.045;Audio38.play(k===0?'gun':'rocket',v,k===0?.70:.85,v===player);if(v===player)notifyWeaponSoundV159(v,k)}return true}
function vehicleMass(v){return [0.65,.78,.9,1,1.2,1.05,1.65,2.3][v.type]||1}
// Mass-weighted overlap correction, redistributing blocked movement.
// V157: contact correction must not create a new overlap with a third car.
// Permit separation from existing overlaps but never deepen them. Only the pair
// currently being resolved is exempt; terrain/water sweeps still run afterward.
function trafficPushLimitV157(v,other,x,y){
 const dx=x-v.x,dy=y-v.y,l2=dx*dx+dy*dy;if(l2<1e-12)return {x:v.x,y:v.y};
 const len=Math.sqrt(l2),r=bodyRadius(v);let limit=1;
 for(const q of [player,...enemies]){
  if(!q||!q.alive||q===v||q===other)continue;
  const ox=v.x-q.x,oy=v.y-q.y,rr=r+bodyRadius(q),c=ox*ox+oy*oy-rr*rr,dot=ox*dx+oy*dy;
  if(c<=1e-7){if(dot< -1e-8){limit=0;break;}continue;}
  if(dot>=0)continue;
  const disc=dot*dot-l2*c;if(disc<=0)continue;
  const t=c/(-dot+Math.sqrt(disc));if(t<=1)limit=Math.min(limit,Math.max(0,t-.02/len));
 }
 return {x:v.x+dx*limit,y:v.y+dy*limit};
}
function pushVehicleV72(v,dx,dy,distance,other=null){
 let moved=0;while(distance-moved>1e-6){const length=Math.min(2,distance-moved),q=trafficPushLimitV157(v,other,v.x+dx*length,v.y+dy*length),contact=vehicleStepV94(world,v,q.x,q.y);
  // V126: retain a verified dry prefix, never force a vehicle into deep water.
  const step=contact.kind==='water'?dryPrefixV126(world,v,contact):contact;if(!step)break;
  const advance=Math.hypot(step.x-v.x,step.y-v.y);if(advance<=1e-6)break;
  v.x=step.x;v.y=step.y;moved+=advance;if(contact.kind!=='clear')break;
 }if(moved>0){tracksByWorldV92.get(world)?.last.delete(v);}return moved;
}
// V144: when the radial push is blocked by terrain, try a verified oblique
// separation. It never crosses terrain/water, and never moves a non-overlapping pair.
function obliqueSeparationV144(v,other,need){
 const d=dist(v,other),heading=ang(other,v);let best=null;
 for(const offset of [.6,-.6,1.05,-1.05,1.45,-1.45]){
  const a=heading+offset,length=Math.min(need*2.5,5),q=trafficPushLimitV157(v,other,v.x+Math.cos(a)*length,v.y+Math.sin(a)*length);
  const contact=vehicleStepV94(world,v,q.x,q.y),step=contact.kind==='water'?dryPrefixV126(world,v,contact):contact;
  if(!step||world.solid(step.x,step.y,driveRadiusV113(v))||world.water(step.x,step.y))continue;
  const gain=dist(step,other)-d;if(gain>1e-5&&(!best||gain>best.gain))best={...step,gain};
 }
 if(!best)return 0;
 v.x=best.x;v.y=best.y;tracksByWorldV92.get(world)?.last.delete(v);return best.gain;
}
function separateVehiclesV72(a,b,dx,dy,overlap){
 const ma=vehicleMass(a),mb=vehicleMass(b),need=overlap+.02,initial=dist(a,b);
 let pa=pushVehicleV72(a,dx,dy,need*mb/(ma+mb),b);
 let pb=pushVehicleV72(b,-dx,-dy,need-pa,a);
 if(pa+pb<need)pa+=pushVehicleV72(a,dx,dy,need-pa-pb,b);
 let left=need-(dist(a,b)-initial);
 if(left>.025){obliqueSeparationV144(a,b,left);left=need-(dist(a,b)-initial);if(left>.025)obliqueSeparationV144(b,a,left);}
 return Math.max(0,dist(a,b)-initial);
}
// V137: a later pair can push a vehicle back into an earlier pair. Resolve residual
// overlaps with bounded position-only sweeps, never repeating damage or impulses.
function settleVehicleContactsV137(alive,radii){
 for(let pass=0;pass<4;pass++){
  let moved=0;
  for(let i=0;i<alive.length;i++)for(let j=i+1;j<alive.length;j++){
   const a=alive[i],b=alive[j];if(!a.alive||!b.alive)continue;
   const r=radii[i]+radii[j],x=a.x-b.x,y=a.y-b.y;
   if(Math.abs(x)>=r||Math.abs(y)>=r)continue;
   const d=Math.hypot(x,y);if(r-d<=.025)continue;
   moved+=separateVehiclesV72(a,b,d>.001?x/d:1,d>.001?y/d:0,r-d);
  }
  if(moved<.025)break;
 }
}
function dampVehicleContactV89(a,b,dx,dy,impact){if(impact>0){const ca=Math.cos(a.a)*dx+Math.sin(a.a)*dy,cb=Math.cos(b.a)*dx+Math.sin(b.a)*dy;if(a.v*ca<0)a.v*=1-.3*Math.abs(ca);if(b.v*cb>0)b.v*=1-.3*Math.abs(cb);}}
// Brake to zero before engaging the opposite direction; split a step at the zero crossing.
function approachSpeedV90(speed,target,throttle,factor,dt,analogBrake=false,damageAccel=1){const accel=320*factor*factor*damageAccel,brake=brakeRate181(factor);if(speed*target<0){const stopping=Math.abs(speed)/brake;if(stopping>=dt)return speed-Math.sign(speed)*brake*dt;return Math.sign(target)*Math.min(Math.abs(target),accel*(dt-stopping));}const rate=throttle&&!(analogBrake&&Math.abs(target)<Math.abs(speed))?accel:brake;return speed+clamp(target-speed,-rate*dt,rate*dt);}
// V111: integrate acceleration/braking over the step instead of using final speed for the entire step.
function travelDistanceV111(speed,target,throttle,factor,dt,analogBrake=false,damageAccel=1){
 const accel=320*factor*factor*damageAccel,brake=brakeRate181(factor);
 function leg(from,to,rate,time){const t=Math.min(time,Math.abs(to-from)/rate),end=from+Math.sign(to-from)*rate*t;return (from+end)*.5*t+end*(time-t);}
 if(speed*target<0){const stop=Math.abs(speed)/brake;if(stop>=dt)return leg(speed,0,brake,dt);return speed*stop*.5+leg(0,target,accel,dt-stop);}
 const rate=throttle&&!(analogBrake&&Math.abs(target)<Math.abs(speed))?accel:brake;return leg(speed,target,rate,dt);
}
// V94: first surface contact along a movement step; preserve existing collision and water rules.
// V179: estimate speed at first contact, rather than the end of the fixed tick.
function contactSpeed179(initial,target,throttle,factor,dt,analogBrake,fraction,damageAccel=1){
 const final=approachSpeedV90(initial,target,throttle,factor,dt,analogBrake,damageAccel);
 if(initial*final<0)return Math.max(Math.abs(initial),Math.abs(final));
 const total=travelDistanceV111(initial,target,throttle,factor,dt,analogBrake,damageAccel);
 if(Math.abs(total)<1e-9)return Math.abs(final);
 fraction=clamp(fraction,0,1);if(fraction===0)return Math.abs(initial);if(fraction===1)return Math.abs(final);
 let lo=0,hi=dt;for(let i=0;i<10;i++){const mid=(lo+hi)*.5;if(Math.abs(travelDistanceV111(initial,target,throttle,factor,mid,analogBrake,damageAccel))<Math.abs(total)*fraction)lo=mid;else hi=mid;}
 return Math.abs(approachSpeedV90(initial,target,throttle,factor,(lo+hi)*.5,analogBrake,damageAccel));
}
// V180: AI movement and incidental separation respect the navigation shoreline
// margin. A vehicle already inside a margin can leave, but cannot add wet probes.
// Physical centre-water contact and player driving rules remain unchanged.
function shoreMask180(w,x,y,r){return (w.water(x-r,y)?1:0)|(w.water(x+r,y)?2:0)|(w.water(x,y-r)?4:0)|(w.water(x,y+r)?8:0);}
function vehicleStepV94(w,v,nx,ny){
 const contact=physicalStep180(w,v,nx,ny);
 if(!Number.isInteger(v.id)||contact.kind==='water')return contact;
 const dx=contact.x-v.x,dy=contact.y-v.y,len=Math.hypot(dx,dy);if(len<1e-9)return contact;
 const r=driveRadiusV113(v)+.25,n=Math.max(1,Math.ceil(len/2));let wet=shoreMask180(w,v.x,v.y,r),prev=0;
 for(let i=1;i<=n;i++){
  const t=i/n,mask=shoreMask180(w,v.x+dx*t,v.y+dy*t,r);
  if(mask&~wet){let lo=prev,hi=t;for(let j=0;j<7;j++){const m=(lo+hi)/2;if(shoreMask180(w,v.x+dx*m,v.y+dy*m,r)&~wet)hi=m;else lo=m;}
   return {kind:'shore',x:v.x+dx*lo,y:v.y+dy*lo};}
  wet=mask;prev=t;
 }
 return contact;
}
function physicalStep180(w,v,nx,ny){const x=v.x,y=v.y,dx=nx-x,dy=ny-y,r=driveRadiusV113(v),len=Math.hypot(dx,dy);if(len<1e-9)return {kind:'clear',x,y};
 // V98: continuous swept circle against indexed solid footprints. Leave a tiny gap at contact.
 // At an exact tangent/start contact use sampled fallback, allowing movement away from the surface.
 const u=w.traceSolidV76?.(v,{x:nx,y:ny},r,true),exact=typeof u==='number',limit=exact?Math.min(1,u):1,n=Math.max(1,Math.ceil(len*limit/2));let prev=0;
 for(let i=1;i<=n;i++){const t=limit*i/n,xx=x+dx*t,yy=y+dy*t;if(!exact&&w.solid(xx,yy,r)){let lo=prev,hi=t;if(!w.solid(x+dx*lo,y+dy*lo,r))for(let j=0;j<6;j++){let m=(lo+hi)/2;if(w.solid(x+dx*m,y+dy*m,r))hi=m;else lo=m;}return {kind:'solid',x:x+dx*lo,y:y+dy*lo};}if(w.water(xx,yy)){let lo=prev,hi=t;for(let j=0;j<7;j++){let m=(lo+hi)/2;if(w.water(x+dx*m,y+dy*m))hi=m;else lo=m;}if(!(exact&&u<=1&&hi>=u-.035/len))return {kind:'water',x:x+dx*hi,y:y+dy*hi};}prev=t;}
 if(exact&&u<=1){const t=Math.max(0,u-.035/len);return {kind:'solid',x:x+dx*t,y:y+dy*t,contact121:{x:x+dx*u,y:y+dy*u}};}return {kind:'clear',x:nx,y:ny};}
// V126: a water contact reports the first wet sample after bisection. Back off by
// the collision skin, then verify the entire prefix using the same movement query.
// Used only for incidental sliding/pushing, not deliberate driving into water.
function dryPrefixV126(w,v,contact){
 const dx=contact.x-v.x,dy=contact.y-v.y,d=Math.hypot(dx,dy),r=driveRadiusV113(v);
 if(contact.kind!=='water'||d<=.035||w.water(v.x,v.y))return null;
 const f=(d-.035)/d,x=v.x+dx*f,y=v.y+dy*f;
 if(w.water(x,y)||w.solid(x,y,r))return null;
 const step=vehicleStepV94(w,v,x,y);
 return step.kind==='clear'||step.kind==='shore'?step:null;
}
// V152: crawl along a shoreline only when the intended motion is substantially tangential.
// Find the local outward normal from wet samples, then sweep the dry tangent prefix.
function shoreSlideV152(w,v,nx,ny,contact){
 const dx=nx-v.x,dy=ny-v.y,len=Math.hypot(dx,dy);if(len<1e-6)return null;
 let gx=0,gy=0;for(const radius of [.4,1,2]){for(let i=0;i<16;i++){const a=i*TAU/16,x=Math.cos(a),y=Math.sin(a);if(w.water(contact.x+x*radius,contact.y+y*radius)){gx-=x;gy-=y;}}}
 const mag=Math.hypot(gx,gy);if(mag<1e-6)return null;gx/=mag;gy/=mag;
 const inward=dx*gx+dy*gy;if(inward/len>.20||-inward/len>.78)return null;
 const tx=dx-inward*gx,ty=dy-inward*gy;if(Math.hypot(tx,ty)<1e-6)return null;
 // A tiny outward bias prevents the tangent from repeatedly touching the same curved bank.
 const bias=Math.min(.12,Math.hypot(tx,ty)*.15),q=vehicleStepV94(w,v,v.x+tx+gx*bias,v.y+ty+gy*bias);
 const step=q.kind==='water'?dryPrefixV126(w,v,q):q;
 if(!step||w.water(step.x,step.y)||w.solid(step.x,step.y,driveRadiusV113(v)))return null;
 const progress=((step.x-v.x)*dx+(step.y-v.y)*dy)/len;
 return progress>len*.12?step:null;
}
function contactFxV94(x,y,a){if(fx.length<100)fx.push({x,y,a,r:20,t:0,life:.28,kind:'contact94'});}
// V109: only velocity into a circular obstacle contributes to wall impact damage.
function wallImpactV109(w,v,contact121=null,travelSign=null,travelAngle=null,impactSpeed=null){const cx=contact121?.x??v.x,cy=contact121?.y??v.y,tol=contact121?1e-5:.11;const speed=impactSpeed??Math.abs(v.v),a=travelAngle??(v.a+((travelSign??Math.sign(v.v))<0?Math.PI:0)),dx=Math.cos(a),dy=Math.sin(a),r=driveRadiusV113(v);let best=null,bestInward=-1;
 for(const o of w.nearby(cx,cy,r+180)){if(o.shrubV99)continue;const q=o.rockEdges117?rockNearestV117(o,cx,cy):null,px=q?q.x:o.foot115?clamp(cx,o.x-o.foot115.x,o.x+o.foot115.x):o.x,py=q?q.y:o.foot115?clamp(cy,o.y-o.foot115.y,o.y+o.foot115.y):o.y,x=cx-px,y=cy-py,d=Math.hypot(x,y),R=(q||o.foot115?0:(o.hitR95??o.r))+r;if(d<1e-8||Math.abs(d-R)>tol)continue;const nx=x/d,ny=y/d,inward=Math.max(0,-(dx*nx+dy*ny)),impact=speed*inward;if(!best||inward>bestInward){bestInward=inward;best={speed:impact,x:cx-nx*r,y:cy-ny*r,a:Math.atan2(-ny,-nx),nx,ny};}}
 // V119: solid natural map edges use the same local piecewise-linear normal as collision.
 // V154: choose the surface normal by the intended travel direction even at zero final speed.
 const consider=(nx,ny)=>{const inward=Math.max(0,-(dx*nx+dy*ny)),impact=speed*inward;if(!best||inward>bestInward){bestInward=inward;best={speed:impact,x:cx-nx*r,y:cy-ny*r,a:Math.atan2(-ny,-nx),nx,ny};}};
 for(const e of w.borders||[]){if(!edgeSolidV17(e.kind))continue;const u=e.side%2?cy:cx,d=e.side===0?cy:e.side===1?W-cx:e.side===2?H-cy:cx;
  if(Math.abs(d-edgeDepthV17(e,u)-r)>(contact121?tol:.16))continue;
  const k=clamp(Math.floor(u/EDGE_STEP),0,e.points.length-2),slope=(e.points[k+1]-e.points[k])/EDGE_STEP,len=Math.hypot(1,slope);
  const n=[[-slope,1],[-1,-slope],[-slope,-1],[1,-slope]][e.side];consider(n[0]/len,n[1]/len);
 }
 const m=10+r;if(Math.abs(cx-m)<tol)consider(1,0);if(Math.abs(cx-(W-m))<tol)consider(-1,0);if(Math.abs(cy-m)<tol)consider(0,1);if(Math.abs(cy-(H-m))<tol)consider(0,-1);
 return best||{speed,x:v.x+dx*r,y:v.y+dy*r,a};}
// V110: bounded tangential movement after a grazing contact. Never bypass a second obstacle or water.
// V120: allow low-speed microsteps from rest; the old speed/distance floors trapped gentle throttle at contact.
// V144: retain steering authority at crawl and project the remaining movement onto
// each contacted surface. A second wall may shorten the slide, never be crossed.
function wallSlideV110(w,v,nx,ny,hit){
 const speed=Math.abs(v.v),dx=nx-v.x,dy=ny-v.y,len=Math.hypot(dx,dy);
 if(!Number.isFinite(hit.nx)||!Number.isFinite(hit.ny)||len<1e-6)return null;
 const inward=dx*hit.nx+dy*hit.ny;if(inward>=0)return null;
 const into=-inward/len, maxInward=speed<35?.985:.55+.30*clamp((65-speed)/35,0,1);
 if(into>maxInward)return null;
 let tx=dx-inward*hit.nx,ty=dy-inward*hit.ny;
 const d=Math.hypot(tx,ty);if(d<1e-6)return null;
 const r=driveRadiusV113(v),start={x:v.x,y:v.y};
 let probe={...v},moved=0;
 for(let i=0;i<2;i++){
  const goal={x:probe.x+tx,y:probe.y+ty},contact=vehicleStepV94(w,probe,goal.x,goal.y);
  const step=contact.kind==='water'?dryPrefixV126(w,probe,contact):contact;
  if(!step||w.solid(step.x,step.y,r)||w.water(step.x,step.y))break;
  moved+=dist(probe,step);probe={...probe,x:step.x,y:step.y};
  if(contact.kind!=='solid')break;
  const next=wallImpactV109(w,probe,contact.contact121,null,Math.atan2(ty,tx)),rx=goal.x-probe.x,ry=goal.y-probe.y;
  if(!Number.isFinite(next.nx)||!Number.isFinite(next.ny))break;
  const dot=rx*next.nx+ry*next.ny;if(dot>=0)break;
  tx=rx-dot*next.nx;ty=ry-dot*next.ny;
  if(tx*dx+ty*dy<=0||Math.hypot(tx,ty)<1e-6)break;
 }
 const progress=(probe.x-start.x)*dx/len+(probe.y-start.y)*dy/len;
 if(moved<1e-6||progress<1e-7)return null;
 // Repeated gentle rubbing must not multiply speed down to nearly zero every frame.
 // Strong impacts still lose momentum; a near-frontal hit does not auto-steer.
 const tangent=Math.sqrt(Math.max(0,1-into*into));
 const retain=speed<35?clamp(.94+.045*tangent,.94,.985):Math.min(.9,.82*tangent);
 return {x:probe.x,y:probe.y,retain};
}
// V131: at a blocked crawl, classic steering must not depend on exceeding 4 units/s.
// Keep reverse steering and leave neutral steering disabled at rest. Above the old threshold unchanged.
function steerMotionV131(speed,throttle,directTurn,blocked=false){if(directTurn)return 1;if(blocked&&throttle&&Math.abs(speed)<8)return Math.sign(throttle);const mag=Math.abs(speed);if(mag>4)return Math.sign(speed);if(!throttle)return 0;return (mag>.05?Math.sign(speed):Math.sign(throttle))*(.45+.55*Math.min(1,mag/4));}
// V145: a stopped player beside a rigid obstacle may steer out without needing
// to accelerate into the wall. No pivot on open ground, no automatic translation.
function contactPivotV145(w,v,throttle,steer,directTurn){
 if(directTurn||v!==player||throttle||!steer||Math.abs(v.v)>=4)return false;
 const r=driveRadiusV113(v);if(w.solid(v.x,v.y,r)||w.water(v.x,v.y))return false;
 if(w.solid(v.x,v.y,r+1.5))return true;
 // V150: a stationary vehicle pinned by another vehicle can steer away too.
 if(enemies.some(e=>e.alive&&e!==v&&dist(e,v)<=bodyRadius(e)+bodyRadius(v)+1.5))return true;
 // A stopped car at a bank can turn away even without pressing the accelerator.
 // V153: also permit a voluntary stop right at the dry lip, before any collision.
 for(let i=0;i<8;i++){const a=i*TAU/8;if(w.water(v.x+Math.cos(a)*2,v.y+Math.sin(a)*2))return true;}
 return false;
}
// V147: modest off-pavement boost for the player only. Keep asphalt, AI, steering and acceleration unchanged.
function terrainSpeedV147(w,v,l){
 if(w.road(v.x,v.y))return 1;
 const trail=w.trail(v.x,v.y),human=v.id==='p';
 let factor=trail?(human?.94:.87):l===3?(human?.69:.61):l===5?(human?.75:.67):(human?.84:.75);
 if(v.type===4)factor+=.12;
 return Math.min(1,factor);
}
function move(v,throttle,steer,dt,directTurn=false,analogBrake=false){if(!v.alive)return;engineLoad184.set(v,throttle);let terrain=terrainSpeedV147(world,v,level);if(v===player&&v.audioThrottle&& !throttle && Math.abs(v.v)>90)Audio38.play('brake',v,.45,true);if(v===player)v.audioThrottle=throttle;let speedFactor=driveSpeedFactorV102(v);let target=throttle*speedFactor*(throttle<0?88:210)*TYPES[v.type][2]*terrain*conditionSpeedV64(v);const initialSpeed=v.v,previousSpeed=Math.abs(v.v),damageAccel=conditionAccel181(v),travel=travelDistanceV111(v.v,target,throttle,speedFactor,dt,analogBrake,damageAccel);v.v=approachSpeedV90(v.v,target,throttle,speedFactor,dt,analogBrake,damageAccel);if(Math.abs(v.v)<1&&!throttle)v.v=0;const startAngle=v.a,delta=steer*2.85*speedFactor*conditionTurn181(v)*dt*steerMotionV131(v.v,throttle,directTurn||contactPivotV145(world,v,throttle,steer,directTurn),v.stuck>0);v.a+=delta;
 // V150: integrate the turn arc instead of applying the final angle to all travel.
 const half=delta*.5,arc=Math.abs(half)<1e-8?1:Math.sin(half)/half,travelAngle=startAngle+half;
 let nx=v.x+Math.cos(travelAngle)*travel*arc,ny=v.y+Math.sin(travelAngle)*travel*arc;const step=vehicleStepV94(world,v,nx,ny);if(step.kind==='shore'){
 surfaceContactV99(v,step.x,step.y);v.x=step.x;v.y=step.y;v.v=0;v.stuck+=dt;recordTracksV92(v);
 // Replan from the real dry position; do not teleport or apply wall damage.
 v.route=0;v.detour35=null;v.detourTarget37=null;v.detourRetry74=0;return;
 }if(step.kind==='solid'){const contact=step.contact121||step,full=Math.hypot(nx-v.x,ny-v.y),fraction=full>1e-9?dist(v,contact)/full:1,impactSpeed=contactSpeed179(initialSpeed,target,throttle,speedFactor,dt,analogBrake,fraction,damageAccel);surfaceContactV99(v,step.x,step.y);v.x=step.x;v.y=step.y;recordTracksV92(v);const hit=wallImpactV109(world,v,step.contact121,Math.sign(travel),travelAngle+(travel<0?Math.PI:0),impactSpeed);if(hit.speed>65&&!(v.wallBumpUntil88>elapsed)){v.wallBumpUntil88=elapsed+.45;Audio38.play('bump',v,Math.min(.8,hit.speed/240),v===player);contactFxV94(hit.x,hit.y,hit.a);hurt(v,hit.speed*.018);}if(!v.alive)return;const slide=wallSlideV110(world,v,nx,ny,hit);if(slide){tracksByWorldV92.get(world)?.last.delete(v);surfaceContactV99(v,slide.x,slide.y);v.x=slide.x;v.y=slide.y;v.v*=slide.retain;v.stuck=Math.max(dt,v.stuck-dt*.5);recordTracksV92(v);return;}v.v*=.05;v.stuck+=dt;if(v===player&&Math.abs(throttle)>.1&&v.stuck>1.8&&!(v.wallNotice165>elapsed)){v.wallNotice165=elapsed+4;toast(tr('Vướng vật cản – nhả ga, lùi hoặc đổi hướng','Blocked – release throttle, reverse or turn'));}tracksByWorldV92.get(world)?.last.delete(v);return}if(step.kind==='water'){
 // V148: at crawling speed stop at the dry lip rather than destroying the car.
 // High-speed incursions remain fatal. No relocation across the shoreline.
 if(!world.water(v.x,v.y)&&Math.max(previousSpeed,Math.abs(v.v))<=65*speedFactor){
  const dry=dryPrefixV126(world,v,step);if(dry){surfaceContactV99(v,dry.x,dry.y);v.x=dry.x;v.y=dry.y;recordTracksV92(v);}
  const slide=v===player?shoreSlideV152(world,v,nx,ny,step):null;
  if(slide){surfaceContactV99(v,slide.x,slide.y);v.x=slide.x;v.y=slide.y;v.v*=.82;v.stuck=Math.max(dt,v.stuck-dt*.5);recordTracksV92(v);return;}
  v.v=0;v.stuck+=dt;tracksByWorldV92.get(world)?.last.delete(v);
  if(v===player){if(!(v.shoreNotice148>elapsed)){v.shoreNotice148=elapsed+2;Audio38.play('brake',v,.35,true);toast(tr('Mép vực hoặc nước sâu – hãy đổi hướng','Deep water or drop-off – turn away'));}}else{v.route=0;v.detour35=null;v.detourRetry74=0;}return;
 }surfaceContactV99(v,step.x,step.y);v.x=step.x;v.y=step.y;const lossKind=world.edgeKind?.(v.x,v.y)==='abyss'?'abyss':'water';Audio38.play(lossKind==='abyss'?'fall':'splash',v,.9,v===player);kill(v,null,lossKind);return}surfaceContactV99(v,nx,ny);v.x=nx;v.y=ny;if(v!==player||Math.abs(travel)>1e-5)v.stuck=Math.max(0,v.stuck-dt*.5);recordTracksV92(v)}
// V14: finite tactical cover, using only the last observed opponent position.
function chooseCoverV14(e,threat,alternatives=false){
  const rad=bodyRadius(e)+4;
  let candidates=world.nearby(e.x,e.y,270).filter(o=>!o.shrubV99&&o.r>=27&&dist(e,o)<270&&dist(threat,o)>o.r+20).sort((a,b)=>dist(e,a)-dist(e,b)).slice(0,7),best=null,score=Infinity,options=[];
  for(let o of candidates){let a=ang(threat,o),footprint=o.hitR95??o.r;for(let off of [0,-.58,.58,-1.02,1.02]){let q={x:o.x+Math.cos(a+off)*(footprint+rad+14),y:o.y+Math.sin(a+off)*(footprint+rad+14)};
    if(dist(e,q)>295||!world.safe(q.x,q.y,rad)||combatSightV146(threat,q))continue;
    // Prefer reachable cover without repeated full-map path searches.
    let direct=world.clear(e,q,rad,true),cost=dist(e,q)+(direct?0:135);
    if(alternatives)options.push({...q,direct,cost,obstacle:o});if(cost<score){best={...q,direct};score=cost;}
  }}return alternatives?options.sort((a,b)=>a.cost-b.cost):best;
}
function leaveCoverV14(e){e.coverTime=0;e.coverHold=0;e.coverGoal=null;e.coverCooldown=9;e.ai='search';e.goal=e.lastSeen?{...e.lastSeen}:null;e.path=[];e.route=0;e.think=0;}
function beginCoverV14(e){let options=chooseCoverV14(e,e.lastSeen,true),attempts=0,failed=new Set();
 for(let q of options){if(!q.direct&&(attempts>=3||failed.has(q.obstacle)))continue;
  if(!q.direct){attempts++;failed.add(q.obstacle);}
  let path=q.direct?[{x:q.x,y:q.y}]:world.path(e,q);if(!path.length||!world.clear(path[path.length-1],q,bodyRadius(e)+3,true))continue;
  if(dist(path[path.length-1],q)>3)path.push({x:q.x,y:q.y});e.coverGoal={x:q.x,y:q.y};e.goal={...e.coverGoal};e.path=path;e.ai='cover';e.coverTime=4.5;e.coverHold=0;e.route=5;return true;
 }e.coverCooldown=3;return false;
}
function coverMoveV14(e,dt){if(e.ai!=='cover')return false;let q=e.coverGoal;if(!q||e.coverTime<=0||e.stuck>.65||!e.ammo.some(Boolean)){leaveCoverV14(e);return false;}
  if(e.seen&&dist(e,player)<155){leaveCoverV14(e);e.ai='attack';e.goal={...e.lastSeen};return false;}
  if(dist(e,q)<20){if(e.seen&&e.lastSeen&&combatSightV146(e,e.lastSeen)){leaveCoverV14(e);e.coverCooldown=2;e.ai='attack';e.goal={...e.lastSeen};return false;}e.coverHold=(e.coverHold||0)+dt;move(e,0,0,dt);if(e.coverHold>1.05)leaveCoverV14(e);return true;}
  let target=routeTargetV37(e,q);
  driveRouteV35(e,target,dt);return true;
}
function ambushWaitV40(e){const hold=(roleBehavior175(e)[3]||6)+(e.id%5);if(!Number.isFinite(e.ambushUntil40)){e.ambushUntil40=elapsed+hold;return true;}if(elapsed<e.ambushUntil40)return true;if(elapsed<e.ambushUntil40+18)return false;e.ambushUntil40=elapsed+hold;return true;}
// V173: bounded, periodic observation while genuinely stationary in ambush.
const ambushScanState173=new WeakMap();
function ambushScan173(e,dt){
 if(Math.abs(e.v)>3){move(e,0,0,dt);return;}
 let scan=ambushScanState173.get(e);
 if(!scan||elapsed>=scan.next){const role=roleBehavior175(e),dir=scan?scan.dir:(e.id%2?1:-1);
 // V177: keep sweeping new headings instead of oscillating between two angles.
 scan={dir,angle:e.a+dir*role[2],next:elapsed+role[1]+(e.id%4)*.25};ambushScanState173.set(e,scan);}
 if(Math.abs(ad(scan.angle,e.a))>.035)alignCombatV32(e,scan.angle,dt);else move(e,0,0,dt);
}
// V63: role-specific pursuit and engagement, using only observed information.
const AI_ROLES_V63=Object.freeze([
 {memory:4,sweeps:1,range:285,close:125,cover:.62},
 {memory:4.5,sweeps:1,range:165,close:90,cover:.44},
 {memory:8,sweeps:3,range:150,close:90,cover:.40},
 {memory:5,sweeps:2,range:205,close:95,cover:.48},
 {memory:6,sweeps:2,range:185,close:105,cover:.52},
 {memory:6,sweeps:2,range:225,close:110,cover:.72},
 {memory:5,sweeps:2,range:320,close:145,cover:.48},
 {memory:5,sweeps:2,range:180,close:110,cover:.30}
]);
const ROLE_PROFILES_V66=Object.fromEntries(Object.entries(DIFFICULTIES_V66).map(([k,p])=>[k,AI_ROLES_V63.map(r=>({...r,memory:r.memory*p.memory,sweeps:Math.max(1,r.sweeps+p.sweeps),cover:Math.min(.85,r.cover*p.cover)}))]));
function roleV63(e){let roles=ROLE_PROFILES_V66[battleDifficultyV66];return roles[e.type]||roles[3];}
// V175: different patrol pace and stationary observation, without changing vehicle stats.
const ROLE_BEHAVIOR175=Object.freeze([
 [ .94,1.65,1.05,0 ],[1,2.3,.8,0],[.92,2.1,.9,0],[.82,2.8,.7,0],
 [ .86,2.5,.85,0 ],[.68,1.8,1.1,12],[.70,3.1,.65,0],[.76,3.3,.6,0]
].map(Object.freeze));
function roleBehavior175(e){return ROLE_BEHAVIOR175[e.type]||ROLE_BEHAVIOR175[3];}
function patrolThrottle175(e,t){return e.ai==='patrol'&&!e.supplyModeV81?t*roleBehavior175(e)[0]:t;}

function hearEngineV63(e,d){if(!player.alive||Math.abs(player.v)<85||d>=135||e.memory>0||e.ai==='supply'||e.ai==='cover')return false;let heard=hearShotV24(e,player.x,player.y);if(heard)e.sweep42=0;return heard;}
function searchGoalV42(e){
 const last=e.lastSeen;if(!last)return null;
 if(e.ai==='search'&&e.sweep42&&e.goal&&dist(e,e.goal)>22)return e.goal;
 if(dist(e,last)>(e.heard159?22:45)&&!e.sweep42)return last;
 if(e.sweep42>=roleV63(e).sweeps)return null;
 const r=driveRadiusV113(e)+2,phase=(e.id%8)*Math.PI/4+(e.sweep42||0)*1.4;
 for(let i=0;i<8;i++){let a=phase+i*Math.PI/4,d=95+(i%2)*65,q={x:last.x+Math.cos(a)*d,y:last.y+Math.sin(a)*d};if(world.safe(q.x,q.y,driveRadiusV113(e)+.25)&&routeLegClearV140(world,e,q,r)){e.sweep42=(e.sweep42||0)+1;e.route=0;return q;}}
 return null;
}
// V188: lighting is cosmetic; observation range is constant.
function detectionRangeV53(){return 640;}
function visualRangeV163(e,target){const d=dist(e,target),a=Math.abs(ad(ang(e,target),e.a)),base=detectionRangeV53();if(d<=115)return true;const factor=a<=Math.PI*.45?1:a<=Math.PI*.75?.82:.64;return d<base*(e.seen?Math.min(1,factor+.12):factor);}

// V173: survival hysteresis; normal combat cannot interrupt a healing commitment.
const CRITICAL_HP_V81=.25, RECOVER_HP_V81=.65;
function lowAmmo173(e){const f=e.caps.map((n,i)=>n>0?e.ammo[i]/n:0);return f[0]<=.25&&(!e.caps[1]||f[1]<=.25);}
function enoughAmmo173(e){return e.caps.slice(0,2).every((n,i)=>!n||e.ammo[i]>=Math.ceil(n*.65));}
function rangedEmptyV81(e){return e.ammo[0]===0&&e.ammo[1]===0;}
function rangedFullV81(e){return e.ammo[0]>=e.caps[0]&&e.ammo[1]>=e.caps[1];}
function pressuredV81(e){return player.alive&&elapsed<(e.pressureUntil81||0);}
function observePressureV81(e,d){
 // Only called on visible contact. A stationary distant player is not a pursuer.
 const approach=Math.abs(player.v)>18&&Math.cos(ad(ang(player,e),player.a))*Math.sign(player.v)>.45;
 if(d<155||approach)e.pressureUntil81=elapsed+2.2;
}
// V178: a discarded supply mission must not leave a detour pointing to its old crate.
function clearDetour179(e){
 e.detour35=null;e.detourTarget37=null;e.detourRetry74=0;e.detourClock35=0;
 e.lookahead37=0;e.shortcutWait37=0;e.lastDetour37=null;
}
function resetSupplyRoute178(e){
 e.path=[];e.goal=null;e.route=0;e.think=0;e.supplyTarget81=null;
 clearDetour179(e);e.routeGoal47=null;e.failedRouteV77=false;
 supplyPlan173.delete(e);
}
function opportunisticHealth181(e){
 if(e.think>0||e.seen||e.memory>0||pressuredV81(e)||e.ai==='cover')return false;
 const radius=e.hp/e.max<=.50?180:55;
 return items.some(it=>it.kind===3&&it.ready&&dist(e,it)<=radius&&routeLegClearV140(world,e,it,Math.max(13,driveRadiusV113(e)+2))&&!enemies.some(a=>a!==e&&a.alive&&a.hp/a.max<=.25&&dist(a,it)<radius));
}
function syncSupplyModeV81(e){
 let old=e.supplyModeV81||null, mode=old,empty=rangedEmptyV81(e),pressure=pressuredV81(e),hp=e.hp/e.max;
 // Start a refill before both ranged weapons run out, but do not divert a healthy
 // vehicle from an immediate visible engagement while it still has ammunition.
 let refill=empty||old==='ammo'||e.ammoRefillV81===true||(!pressure&&lowAmmo173(e));
 if(!empty&&(enoughAmmo173(e)||(pressure&&old!=='health'&&hp>CRITICAL_HP_V81)))refill=false;
 e.ammoRefillV81=refill;
 if(hp<=CRITICAL_HP_V81)mode='health';
 else if(mode==='health'&&hp>=RECOVER_HP_V81)mode=null;
 else if(!old&&hp<.65&&opportunisticHealth181(e))mode='health';
 // No crate is not a reason to attack with critical HP. Wait or move to safety.
 if(mode!=='health')mode=refill?'ammo':null;
 e.supplyModeV81=mode;
 if(!mode||mode!==old)supplyProgressV83.delete(e);
 if(mode!==old||(mode&&e.ai!=='supply')||(!mode&&e.ai==='supply')){
  resetSupplyRoute178(e);e.coverGoal=null;e.coverTime=0;e.coverHold=0;e.flankGoal=null;e.flankTime=0;e.recover=0;
  e.ai=mode?'supply':e.seen&&player.alive?'attack':e.memory>0&&e.lastSeen?'search':'patrol';
  if(!mode&&e.lastSeen&&e.ai!=='patrol')e.goal={...e.lastSeen};
 }
 return mode;
}
// V82: a crate collected by another vehicle invalidates only matching supply routes.
// Keep the refill commitment; the bounded AI scheduler selects a replacement.
function invalidateSupplyTargetV82(it,recipient){
 for(const e of enemies){
  if(e===recipient||!e.alive||e.ai!=='supply'||!e.supplyTarget81||e.supplyTarget81.kind!==it.kind||dist(e.supplyTarget81,it)>1)continue;
  resetSupplyRoute178(e);
 }
}
// V174: local, delayed, approximate sight reports. Transient state is never saved.
const teamReports174=new WeakMap(), teamSend174=new WeakMap();
function reportSight174(e,observed){
 if(!e.alive||!e.seen||!observed||elapsed<(teamSend174.get(e)||0))return;
 teamSend174.set(e,elapsed+3.5+(e.id%5)*.15);
 const x=Math.round(observed.x/96)*96,y=Math.round(observed.y/96)*96;
 // V177: nearest eligible teammates first, not spawn order. A pending report
 // is never overwritten and the original limit of three recipients is unchanged.
 const nearby=[];
 for(const ally of enemies){
  if(ally===e||!ally.alive||ally.seen||ally.memory>0||ally.supplyModeV81||ally.ai==='cover')continue;
  const d=dist(ally,e);if(d>340)continue;
  const pending=teamReports174.get(ally);if(pending&&pending.world===world&&pending.until>elapsed)continue;
  nearby.push({ally,d});
 }
 nearby.sort((a,b)=>a.d-b.d||a.ally.id-b.ally.id);
 for(const {ally} of nearby.slice(0,3))teamReports174.set(ally,{world,x,y,at:elapsed+.65+(ally.id%4)*.12,until:elapsed+4});
}
function receiveReport174(e){
 const p=teamReports174.get(e);if(!p)return false;
 if(p.world!==world||elapsed>=p.until||e.seen||e.memory>0||e.supplyModeV81||e.ai==='cover'){teamReports174.delete(e);return false;}
 if(elapsed<p.at)return false;
 teamReports174.delete(e);
 const q=soundGoalV159(e,p.x,p.y,-1);if(!q)return false;
 e.lastSeen={x:q.x,y:q.y};e.memory=3.5;e.sweep42=0;e.seen=0;e.direct=false;e.ai='search';
 e.goal=null;e.path=[];e.route=0;clearDetour179(e);e.routeGoal47=null;e.failedRouteV77=false;
 return true;
}
function aiThink(e){
 let oldAI=e.ai,d=dist(e,player),sight=detectionRangeV53(),visible=player.alive&&d<sight&&visualRangeV163(e,player)&&combatSightV146(e,player);
 e.direct=visible&&world.clear(e,player,Math.max(13,driveRadiusV113(e)+2),true);
 if(visible){e.memory=roleV63(e).memory;e.sweep42=0;contactV66(e);e.lastSeen={x:player.x,y:player.y};observePressureV81(e,d);reportSight174(e,e.lastSeen);}else e.seen=0;
 const mode=syncSupplyModeV81(e);if(!mode&&!visible)receiveReport174(e);if(!mode&&!visible&&e.ai!=='cover'){if(e.ai==='supply')e.ai='patrol';resumeSoundV163(e);}let goal=null;e.recover=Math.max(0,e.recover||0);
 if(mode){
  e.ai='supply';const supply=chooseSupplyV81(e,mode);if(!supply&&e.supplyTarget81)resetSupplyRoute178(e);e.supplyTarget81=supply?{x:supply.x,y:supply.y,kind:supply.kind}:null;
  goal=supply||safeSupplyWait173(e);
  if(!goal){resetSupplyRoute178(e);return;}
 }else if(visible){
  // Combat maneuvering/cover remains available, but never diverts to supplies early.
  if(e.ai==='cover'&&e.coverTime>0&&d>=155)return;
  if(d>=155&&d<520&&e.hp<e.max*roleV63(e).cover&&!(e.coverCooldown>0)&&beginCoverV14(e))return;
  e.ai='attack';goal=player;
 }else if(e.ai==='cover'&&e.coverTime>0)return;
 else if(e.memory>0&&e.lastSeen&&(goal=searchGoalV42(e)))e.ai='search';
 else if((e.type===5||e.person===2&&e.type!==0&&e.type!==2)&&e.memory<=0&&enemies.filter(v=>v.alive).length>2&&ambushWaitV40(e)){e.ai='ambush';e.goal=null;e.path=[];clearDetour179(e);e.routeGoal47=null;return;}
 else{e.ai='patrol';goal=oldAI==='patrol'&&e.goal&&dist(e,e.goal)>60?e.goal:world.pick();}
 if(goal){// V161: compare with the last planned destination, not the previous sensor sample.
 let threshold=e.ai==='supply'||e.ai==='search'?12:95;let changed=oldAI!==e.ai||!e.goal||dist(goal,e.routeGoal47||e.goal)>threshold+1e-6;e.goal={x:goal.x,y:goal.y};if(mobilityV163.get(e)?.escape){e.route=0;return;}if(changed){clearDetour179(e);e.failedRouteV77=false;}if(changed||e.route<=0||e.stuck>.5||(e.ai==='attack'&&e.path.length&&(!e.routeGoal47||dist(e.routeGoal47,e.goal)>100))||(!e.path.length&&!e.failedRouteV77&&!world.clear(e,e.goal,Math.max(13,driveRadiusV113(e)+2),true))){if(e.stuck>.5){e.recover=.65;e.recoverTurn=e.id%2?1:-1}const directAttack=e.ai==='attack'&&visible&&d<520&&world.clear(e,e.goal,Math.max(13,driveRadiusV113(e)+2),true);const plan=mode&&supplyPlan173.get(e);e.path=directAttack?[]:plan&&dist(plan.it,e.goal)<1?plan.path.map(q=>({...q})):world.path(e,e.goal);e.failedRouteV77=!directAttack&&!e.path.length&&!world.clear(e,e.goal,Math.max(13,driveRadiusV113(e)+2),true);e.routeGoal47={...e.goal};e.route=e.ai==='attack'?1.2:3.2;e.stuck=0}}}
// Close combat uses fresh local perception, independent of the pathfinding budget.
function closeSenseV12(e,dt){
 e.senseWait=(e.senseWait||0)-dt;let d=dist(e,player);
 if(d>=detectionRangeV53()){loseContactV32(e);return;}
 if(e.senseWait>0)return;e.senseWait=(d<190?.10:.28)*tacticsV66().sense;
 const seen=player.alive&&visualRangeV163(e,player)&&combatSightV146(e,player);
 if(!seen){loseContactV32(e);hearEngineV63(e,d);return;}
 contactV66(e);e.direct=world.clear(e,player,bodyRadius(e)+2,true);e.memory=roleV63(e).memory;e.sweep42=0;e.lastSeen={x:player.x,y:player.y};observePressureV81(e,d);
 if(!syncSupplyModeV81(e)&&!rangedEmptyV81(e)&&(d<155||e.ai!=='cover')){
  if(e.ai==='cover')leaveCoverV14(e);if(e.ai!=='attack'){e.path=[];e.route=0;e.think=0;clearDetour179(e);e.routeGoal47=null;e.failedRouteV77=false;}e.ai='attack';e.goal={...e.lastSeen};e.recover=0;
 }
}
// V32: release the pursuit route as soon as local perception loses the target.
function loseContactV32(e){e.seen=0;e.direct=false;if(e.ai==='attack'){e.ai='search';e.goal=e.lastSeen?{...e.lastSeen}:null;e.path=[];e.route=0;e.think=0;clearDetour179(e);e.routeGoal47=null;e.failedRouteV77=false;}e.flankGoal=null;e.flankTime=0;}
// The same stationary steering capability as the player's direct touch mode.
function alignCombatV32(e,angle,dt){let a=ad(angle,e.a),factor=driveSpeedFactorV102(e),turn=2.85*factor*conditionTurn181(e)*dt,steer=clamp(a/turn,-1,1);
 // V156: brake before pivoting near a wall or ally. Do not swing the moving car into a blocked stopping corridor.
 if(Math.abs(e.v)>5){const travel=travelDistanceV111(e.v,0,0,factor,dt),half=steer*turn*.5,arc=Math.abs(half)<1e-8?1:Math.sin(half)/half,heading=e.a+half,q={x:e.x+Math.cos(heading)*travel*arc,y:e.y+Math.sin(heading)*travel*arc};
  const step=vehicleStepV94(world,e,q.x,q.y);if(step.kind!=='clear'||recoveryBlockerV167(e,q))steer=0;
 }move(e,0,steer,dt,true);}
// V151: check the actual braking corridor, including the old direction before a reversal.
function safeCombatStepV32(e,throttle){
 const speed=Math.abs(e.v),factor=driveSpeedFactorV102(e),brake=brakeRate181(factor);
 const stop=speed*speed/(2*brake)+speed*DT+7,rad=bodyRadius(e)+3;
 const clear=(sign,reach)=>{const q={x:e.x+Math.cos(e.a)*reach*sign,y:e.y+Math.sin(e.a)*reach*sign};return world.clear(e,q,rad,true)&&!recoveryBlockerV167(e,q);};
 const blocked=()=>{if(throttle){let m=mobilityV163.get(e);if(!m){m={last:elapsed,x:e.x,y:e.y,age:0,next:0,attempt:0};mobilityV163.set(e,m);}m.tacticalAt=elapsed;m.tacticalGoal={x:e.x+Math.cos(e.a)*Math.sign(throttle)*60,y:e.y+Math.sin(e.a)*Math.sign(throttle)*60};}return false;};
 if(speed>5&&!clear(Math.sign(e.v),stop))return blocked();
 if(!throttle)return true;
 const same=e.v*throttle>=0,reach=Math.max(34,same?stop:0);
 return clear(Math.sign(throttle),reach)||blocked();
}
function aimToleranceV12(d){return clamp(Math.atan2(11,Math.max(1,d))+.025,.045,.42)}
// V79: check the near surface of each ally, not merely its center projection.
function allyInLineV16(e,target){const dx=target.x-e.x,dy=target.y-e.y,d2=dx*dx+dy*dy;if(d2<1)return null;const limit=Number.isInteger(target.type)?circleContactV76(e,dx,dy,d2,target.x,target.y,bodyRadius(target)+2.8):1;let best=limit,ally=null;const minX=Math.min(e.x,target.x),maxX=Math.max(e.x,target.x),minY=Math.min(e.y,target.y),maxY=Math.max(e.y,target.y);for(const v of enemies){if(v===e||v.id===e.id||!v.alive)continue;const r=bodyRadius(v)+3;if(v.x<minX-r||v.x>maxX+r||v.y<minY-r||v.y>maxY+r)continue;const u=circleContactV76(e,dx,dy,d2,v.x,v.y,r);if(Number.isFinite(u)&&u<=best){best=u;ally=v;}}return ally;}
function combatSightV146(a,b){return world.traceWeaponV146?world.traceWeaponV146(a,b,2)>1:world.clear(a,b);}
function combatFireV12(e){if(elapsed<(e.reactUntil66||0)||!e.seen||e.ai!=='attack'||!player.alive)return;let d=dist(e,player),gun=e.ammo[0]>0&&d<430,gunReady=gun&&e.cool[0]<=0&&e.heat<1,rocketReady=e.ammo[1]>0&&e.cool[1]<=0&&d<520&&d>=(gun?110:62);if(!gunReady&&!rocketReady)return;if(Math.abs(ad(ang(e,player),e.a))>aimToleranceV12(d)||!combatSightV146(e,player)||allyInLineV16(e,player))return;if(gunReady)fire(e,0);if(rocketReady&&!enemies.some(v=>v!==e&&v.alive&&dist(v,player)<73+bodyRadius(v)))fire(e,1)}
function closeManeuverV12(e,dt){let d=dist(e,player),a=ad(ang(e,player),e.a),abs=Math.abs(a),gun=e.ammo[0]>0,rocket=e.ammo[1]>0,mine=e.ammo[2]>0;
 if(!gun&&!rocket&&mine){let away=ang(player,e);e.escapeWaitV32=(e.escapeWaitV32||0)-dt;if(e.escapeWaitV32<=0||!Number.isFinite(e.escapeAngleV32)){let choices=[0,.65,-.65,1.2,-1.2,1.8,-1.8,Math.PI];e.escapeAngleV32=away;for(let off of choices){let heading=away+off,q={x:e.x+Math.cos(heading)*66,y:e.y+Math.sin(heading)*66};if(world.clear(e,q,bodyRadius(e)+3,true)){e.escapeAngleV32=heading;break;}}e.escapeWaitV32=.65;}let delta=ad(e.escapeAngleV32,e.a);if(Math.abs(delta)>.20){alignCombatV32(e,e.escapeAngleV32,dt);return true;}if(!safeCombatStepV32(e,.85)){e.escapeWaitV32=0;move(e,0,0,dt);return true;}if(abs>2.2&&d<145&&Math.abs(e.v)>40&&combatSightV146(e,player))fire(e,2);move(e,.85,0,dt);return true;}
 if(abs>aimToleranceV12(d)){alignCombatV32(e,ang(e,player),dt);return true;}
 let preferred=gun?roleV63(e).close:150;let thr=d<Math.max(gun?36:85,preferred-50)?-.65:d>preferred?.65:0;if(!safeCombatStepV32(e,thr)){if(thr>0)return false;thr=0;}move(e,thr,0,dt);return true;
}
// V15: ranged pressure without blindly driving into the opponent. No remote sensing.
function rangedCombatV15(e,dt){
 if(e.ai!=='attack'||!e.seen||!player.alive||(!e.ammo[0]&&!e.ammo[1]))return false;
 let d=dist(e,player),a=ad(ang(e,player),e.a),abs=Math.abs(a);
 if(d<155||d>(e.ammo[0]>0?420:510)||!combatSightV146(e,player))return false;
 const gun=e.ammo[0]>0,preferred=gun?roleV63(e).range:Math.max(250,roleV63(e).range);
 if(abs>aimToleranceV12(d)){alignCombatV32(e,ang(e,player),dt);combatFireV12(e);return true;}
 let thr=d>preferred+45?(e.type<=2?.86:.62):d<preferred-35?(e.type===0?-.75:-.48):0;
 if(!safeCombatStepV32(e,thr)){if(thr>0)return false;thr=0;}
 combatFireV12(e);move(e,thr,0,dt);return true;
}
function flankGoalV16(e,threat){let a=ang(e,threat),best=null,bestScore=Infinity;for(let side of [e.id%2?1:-1,e.id%2?-1:1])for(let radius of [70,108]){let q={x:e.x+Math.cos(a+side*Math.PI/2)*radius,y:e.y+Math.sin(a+side*Math.PI/2)*radius};if(!world.safe(q.x,q.y,bodyRadius(e)+3)||!world.clear(e,q,bodyRadius(e)+3,true)||!combatSightV146(q,threat)||enemies.some(v=>v!==e&&v.alive&&dist(v,q)<36)||allyInLineV16({...q,type:e.type,id:e.id},threat))continue;let cost=radius;if(cost<bestScore){best=q;bestScore=cost}}return best;}
function flankMoveV16(e,dt){e.flankCooldown=Math.max(0,(e.flankCooldown||0)-dt);e.flankTime=Math.max(0,(e.flankTime||0)-dt);let d=dist(e,player);if(e.ai!=='attack'||!e.seen||!player.alive||d<155||d>420||(!e.ammo[0]&&!e.ammo[1])||e.recover>0){e.flankGoal=null;e.flankTime=0;return false;}
 if(!e.flankGoal){if(e.flankCooldown>0)return false;e.flankCooldown=.65;if(!allyInLineV16(e,player))return false;let q=flankGoalV16(e,player);if(!q)return false;e.flankGoal=q;e.flankTime=1.8;e.flankCooldown=3;}
 let q=e.flankGoal;if(e.flankTime<=0||dist(e,q)<18||!combatSightV146(e,player)||e.stuck>.45){e.flankGoal=null;e.flankTime=0;return false;}
 let a=ad(ang(e,q),e.a),thr=Math.abs(a)>1.45?-.52:Math.abs(a)>.65?.45:.78,step=Math.sign(thr)*23;if(!world.safe(e.x+Math.cos(e.a)*step,e.y+Math.sin(e.a)*step,bodyRadius(e)+2)){e.flankGoal=null;e.flankTime=0;return false;}
 combatFireV12(e);move(e,thr,clamp(a*2.8,-1,1)*(Math.abs(e.v)>4?Math.sign(e.v):Math.sign(thr)),dt);return true;}
function aiMove(e,dt){syncSupplyModeV81(e);if(!e.supplyModeV81&&e.type>=5&&e.ammo[2]>0&&e.v>35&&elapsed>12&&(e.mineNextV56==null||elapsed>=e.mineNextV56)){if(fire(e,2))e.mineNextV56=elapsed+(e.type===5?12:e.type===7?17:21)+(e.id%5);else e.mineNextV56=elapsed+3;}e.memory=Math.max(0,e.memory-dt);e.route-=dt;e.coverCooldown=Math.max(0,(e.coverCooldown||0)-dt);e.coverTime=Math.max(0,(e.coverTime||0)-dt);closeSenseV12(e,dt);syncSupplyModeV81(e);if(evadeHazardV33(e,dt))return;
 const recovery=mobilityV163.get(e);
 if(recovery?.escape&&mobilityRecoverV163(e,e.goal||recovery.escape,dt)){combatFireV12(e);return;}
 if(recovery?.tacticalAt!=null&&elapsed-recovery.tacticalAt<=dt*1.5&&recovery.tacticalGoal&&mobilityRecoverV163(e,recovery.tacticalGoal,dt)){combatFireV12(e);return;}
 if(coverMoveV14(e,dt))return;if(flankMoveV36(e,dt))return;if(rangedCombatV15(e,dt))return;let d=dist(e,player);if(e.ai==='attack'&&e.seen&&d<155&&e.ammo.some(n=>n>0)&&combatSightV146(e,player)){combatFireV12(e);if(closeManeuverV12(e,dt))return;}
if(e.recover>0){e.recover=0;}if((e.ai==='ambush'&&!e.seen)||(e.ai==='supply'&&!e.goal&&!e.path.length&&(!pressuredV81(e)||safeSupplyShelter178(e)))){ambushScan173(e,dt);return}if(e.ai==='supply'&&e.supplyTarget81){const crate=items.find(it=>it.kind===e.supplyTarget81.kind&&dist(it,e.supplyTarget81)<1);if(crate&&!crate.ready&&dist(e,crate)<=22&&world.clear(e,crate,0,true)){if(unsafeSpent176(e,crate)){resetSupplyRoute178(e);move(e,0,0,dt,true,true);return;}if(!pressuredV81(e)||safeSupplyShelter178(e))ambushScan173(e,dt);else move(e,0,0,dt,true,true);return;}}let target=e.path[0]||e.goal;if(e.ai==='attack'&&e.seen&&e.direct&&world.clear(e,player,Math.max(13,driveRadiusV113(e)+2),true))target=player;if(target){if(target!==player){target=routeTargetV37(e,e.goal);}if(target)driveRouteV35(e,target,dt);else move(e,0,0,dt);}else move(e,0,0,dt);combatFireV12(e);if((e.ai==='attack'||e.ai==='supply'&&pressuredV81(e))&&e.ammo[2]>0&&e.seen&&d<150&&combatSightV146(e,player)&&Math.abs(ad(ang(e,player),e.a))>2.2&&Math.abs(e.v)>40)fire(e,2)}
// Continuous throttle across the steering angle; exact heading, no 8-way quantization.
function turnThrottleV103(delta){const t=clamp((Math.abs(delta)-.18)/1.05,0,1);return 1-t*t*(3-2*t);}
// Keep the chosen turn side only near the ambiguous 180-degree reversal.
let turnSide104=0;
function analogDeltaV104(delta){const mag=Math.abs(delta);if(mag<Math.PI*155/180){turnSide104=0;return delta;}if(!turnSide104&&mag>=Math.PI*170/180)turnSide104=Math.sign(delta)||1;if(turnSide104&&Math.sign(delta)!==turnSide104)return turnSide104*(TAU-mag);return delta;}
// Only suppress fine angular noise; large intentional changes and first input pass immediately.
let filteredHeading105=null,filteredSource105=null;
function resetAnalogV105(){filteredHeading105=null;filteredSource105=null;}
function filterAnalogHeadingV105(raw,dt,source){if(raw===null){resetAnalogV105();return null;}if(filteredHeading105===null||source!==filteredSource105){filteredHeading105=raw;filteredSource105=source;return raw;}const d=ad(raw,filteredHeading105);filteredHeading105=Math.abs(d)>=Math.PI/15?raw:filteredHeading105+d*(1-Math.exp(-dt/.042));return filteredHeading105;}

function analogTurnGainV104(strength){let t=clamp(strength/.65,0,1);return .42+.58*t*t*(3-2*t);}
function drivePlayerV28(dt){let thr=(keys.up?1:0)-(keys.down?1:0),steer=(keys.right?1:0)-(keys.left?1:0);// Screen-relative 8-way touch steering; keyboard, AI and classic controls retain the original physics.
let heading=touchHeadingV28??(typeof Pad44!=='undefined'?Pad44.heading:null),analog=touchHeadingV28===null&&config.gamepadSteering==='analog';
// The hysteresis band may retain a heading for diagnostics, but sends no steering or throttle at zero gain.
if(analog&&Pad44.strength<=0)heading=null;
if(analog&&heading!==null&&!Pad44.digital){heading=filterAnalogHeadingV105(heading,dt,Pad44.stickOwner);}else resetAnalogV105();
if(heading!==null){let delta=Math.atan2(Math.sin(heading-player.a),Math.cos(heading-player.a)),turn=2.85*driveSpeedFactorV102(player)*conditionTurn181(player)*dt;const touch=touchHeadingV28!==null,gain=analog||touch?analogTurnGainV104(touch?touchStrength115:Pad44.strength):1;if(analog)delta=analogDeltaV104(delta);else turnSide104=0;steer=clamp(delta/turn,-gain,gain);let abs=Math.abs(delta);thr=(analog||touch?turnThrottleV103(delta):(abs>1.05?0:abs>.36?.45:1))*(touch?touchStrength115:Pad44.strength);move(player,thr,steer,dt,true,analog||touch);}else{turnSide104=0;move(player,thr,steer,dt);}}
// V97: finish airborne effects after defeat without continuing combat or damage.
function resultMotionV108(){return state==='won'&&ending<2.4;}
function advanceEndingShotsV97(dt){for(const s of shots){if(s.life<=0)continue;const hit=stepProjectileV106(world,s,dt,[]);if(hit)s.life=0;}shots=shots.filter(s=>s.life>0);for(const v of (state==='won'?[player,...enemies]:enemies))if(v.alive){v.hit=Math.max(0,v.hit-dt);for(let k=0;k<2;k++)v.cool[k]=Math.max(0,v.cool[k]-dt);}}
function update(dt){if(resultMotionV108()){const step=Math.min(dt,2.4-ending);ending+=step;simTime+=step;advanceEndingShotsV97(step);for(const f of fx)f.t+=step;fx=fx.filter(f=>f.t<f.life);if(ending>=2.4){shots=[];fx=[];}return;}if(state==='ending'){ending+=dt;simTime+=dt;advanceEndingShotsV97(dt);for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.life);if(ending>2.4){shots=[];state='lost';showResult(false)}return}if(state!=='play')return;elapsed+=dt;simTime+=dt;syncDaylight188(world,elapsed);const mineMotion57=mines.some(m=>!m.used)?new Map([player,...enemies].filter(v=>v.alive).map(v=>[v.id,{x:v.x,y:v.y}])):null;for(const v of [player,...enemies])if(v.alive){for(let k=0;k<3;k++)v.cool[k]=Math.max(0,v.cool[k]-dt);v.heat=Math.max(0,v.heat-dt*.15);v.hit=Math.max(0,v.hit-dt);v.bump=Math.max(0,(v.bump||0)-dt)}const px67=player.x,py67=player.y;drivePlayerV28(dt);if(window.AutoAim191)try{AutoAim191.step(dt)}catch(e){console.error('[V192.1 auto aim]',e)}if(window.Arsenal192)try{Arsenal192.step(dt)}catch(e){console.error('[V192 arsenal]',e)}battleStatsV67.distance+=Math.hypot(player.x-px67,player.y-py67);if(state!=='play')return;if(keys.gun||edge.gun)fire(player,0);if(edge.rocket)fire(player,1);if(edge.mine)fire(player,2);edge={};for(const e of enemies)if(e.alive)e.think-=dt;let decisions=0;for(let n=0,base=aiCursor;n<enemies.length&&decisions<2;n++){let i=(base+n)%enemies.length,e=enemies[i];if(!e.alive||e.think>0)continue;aiThink(e);e.think=(dist(e,player)<700?.25:1.15)*tacticsV66().think;aiCursor=(i+1)%enemies.length;decisions++}for(let e of enemies){if(state!=='play')break;if(e.alive)aiMove(e,dt);}if(state!=='play')return;let alive=[player,...enemies].filter(v=>v.alive),radii=alive.map(bodyRadius);let contact137=false;for(let i=0;i<alive.length;i++)for(let j=i+1;j<alive.length&&state==='play';j++){let a=alive[i],b=alive[j],rad=radii[i]+radii[j],dx0=a.x-b.x,dy0=a.y-b.y;if(a.alive&&b.alive&&Math.abs(dx0)<rad&&Math.abs(dy0)<rad&&dx0*dx0+dy0*dy0<rad*rad){let d=Math.hypot(dx0,dy0),dx=d>.001?dx0/d:1,dy=d>.001?dy0/d:0;contact137=true;separateVehiclesV72(a,b,dx,dy,rad-d);let impact=Math.max(0,-((Math.cos(a.a)*a.v-Math.cos(b.a)*b.v)*dx+(Math.sin(a.a)*a.v-Math.sin(b.a)*b.v)*dy));if(impact>95&&!(a.bump>0)&&!(b.bump>0)){const ma=vehicleMass(a),mb=vehicleMass(b);Audio38.play('bump',a,Math.min(.95,impact/260),a===player||b===player);contactFxV94((a.x+b.x)/2,(a.y+b.y)/2,Math.atan2(dy,dx));hurt(a,Math.min(8,impact*.022*2*mb/(ma+mb)));hurt(b,Math.min(8,impact*.022*2*ma/(ma+mb)));a.bump=b.bump=.4}dampVehicleContactV89(a,b,dx,dy,impact);
 if(Math.abs(a.v)<12&&a.v*(Math.cos(a.a)*dx+Math.sin(a.a)*dy)<0)a.stuck=Math.max(a.stuck,dt*2);
 if(Math.abs(b.v)<12&&b.v*(Math.cos(b.a)*dx+Math.sin(b.a)*dy)>0)b.stuck=Math.max(b.stuck,dt*2);
 }}if(state!=='play')return;if(contact137)settleVehicleContactsV137(alive,radii);for(const s of shots){if(s.life<=0)continue;let impact=stepProjectileV106(world,s,dt,alive);if(impact){if(s.k===0&&fx.length<100)fx.push({x:s.x,y:s.y,a:s.a,r:15,t:0,life:.22,kind:impact.target?'spark':'debris97'});if(s.k===0)Audio38.play(impact.target?'metal':'stone',s,.60,s.owner==='p'||impact.target===player);if(impact.target){if(s.owner==='p'&&s.tracked67&&impact.target.id!=='p')battleStatsV67.hits[s.k]++;directDamage(impact.target,s,s.k===0?4.5:40);if(s.k===1)blast(s.x,s.y,73,22,impact.target.id,'blast',s.owner)}else if(s.k===1)blast(s.x,s.y,70,24,null,'blast',s.owner);s.life=0}if(state!=='play')break}shots=shots.filter(s=>s.life>0);if(state!=='play')return;const moving57=new Set();if(mineMotion57)for(const v of alive){let p=mineMotion57.get(v.id);if(p&&dist(v,p)>1e-6)moving57.add(v.id);}updateMinesV56(dt,alive,moving57,mineMotion57);if(state!=='play')return;for(let it of items){if(!it.ready){it.timer=Math.max(0,it.timer-dt);if(it.timer<=1e-8){it.timer=0;it.ready=true;}continue}let v=supplyRecipientV7(it,alive);if(v){if(it.kind===3)v.hp=Math.min(v.max,v.hp+v.max*.25);else v.ammo[it.kind]=Math.min(v.caps[it.kind],v.ammo[it.kind]+[50,2,2][it.kind]);it.ready=false;it.timer=24;invalidateSupplyTargetV82(it,v);if(v!==player){
 // V83: fresh local perception at pickup, between ordinary sense ticks.
 if(v.ammoRefillV81||v.supplyModeV81){const d=dist(v,player);if(player.alive&&d<detectionRangeV53()&&visualRangeV163(v,player)&&combatSightV146(v,player)){contactV66(v);v.lastSeen={x:player.x,y:player.y};v.memory=roleV63(v).memory;observePressureV81(v,d);}}
 syncSupplyModeV81(v);if(v.ai==='supply')resetSupplyRoute178(v);}if(v===player){battleStatsV67.pickups[it.kind]++;Audio38.play(it.kind===3?'heal':'pickup',null,.46,true);toast(tr('Đã tiếp tế','Supplies collected'))}}}for(let f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.life);if(!player.alive)return;if(enemies.every(e=>!e.alive)){state='won';ending=0;player.v=0;resetInput();showResult(true);return}}
function autoQualityV19(){return qualityProfileV22().start}
function pixelRatioV19(w,h){return pixelPlanV22(w,h,devicePixelRatio||1,config.quality,qualityProfileV22(),qualityScale)}
function resize(redraw=true){vw=innerWidth;vh=innerHeight;let next=pixelRatioV19(vw,vh),ww=Math.max(1,Math.round(vw*next)),hh=Math.max(1,Math.round(vh*next));let changed=canvas.width!==ww||canvas.height!==hh;scale=next;if(changed){if(canvas.width!==ww)canvas.width=ww;if(canvas.height!==hh)canvas.height=hh;}ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';if(redraw&&world&&player&&state!=='menu'&&state!=='loading')render();return changed}function shade(hex,f){let n=parseInt(hex.slice(1),16);return `rgb(${clamp((n>>16)*f|0,0,255)},${clamp((n>>8&255)*f|0,0,255)},${clamp((n&255)*f|0,0,255)})`}function ellipse(g,x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}function line(g,points,col,w){g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}function objectDraw(g,o){let {x,y,r,kind,style}=o;ellipse(g,x+r*.55,y+r*.5,r*1.15,r*.7,'#152b2940');if(kind==='tree'){if(level===3){g.fillStyle='#745333';g.fillRect(x-3,y-18,6,25);for(let k=0;k<7;k++){g.save();g.translate(x,y-17);g.rotate(k*TAU/7);ellipse(g,12,0,17,4,'#557b3b');g.restore()}return}g.fillStyle='#72533c';g.fillRect(x-3,y-8,6,15);let color=level===5?'#456c70':['#315d37','#437641','#537f3d','#426e49','#6a8b45'][style];for(let k=0;k<5;k++){let a=k*TAU/5;ellipse(g,x+Math.cos(a)*r*.35,y-8+Math.sin(a)*r*.34,r*.72,r*.62,shade(color,.83+k*.075))}let grad=g.createRadialGradient(x-r*.3,y-r*.8,1,x,y-r*.35,r);grad.addColorStop(0,shade(color,1.5));grad.addColorStop(1,color);ellipse(g,x,y-r*.38,r*.83,r*.73,grad);for(let k=0;k<11;k++){let a=k*2.4+style,rr=r*(.2+(k%4)*.16);ellipse(g,x+Math.cos(a)*rr,y-r*.38+Math.sin(a)*rr*.65,r*.18,r*.11,k%3?shade(color,1.24):shade(color,.72))}if(level===5){ellipse(g,x-3,y-r*.7,r*.48,r*.29,'#e1edf0b8');ellipse(g,x+r*.4,y-r*.35,r*.3,r*.18,'#d5e6e5a0')}}else if(kind==='rock'){g.fillStyle=level===6?'#794b39':'#686f6d';g.beginPath();g.moveTo(x-r,y);g.lineTo(x-r*.55,y-r*.85);g.lineTo(x+r*.35,y-r);g.lineTo(x+r,y-r*.15);g.lineTo(x+r*.6,y+r*.55);g.lineTo(x-r*.55,y+r*.6);g.closePath();g.fill();g.fillStyle=level===6?'#ce966c':'#aeb4ab';g.beginPath();g.moveTo(x-r,y);g.lineTo(x-r*.55,y-r*.85);g.lineTo(x+r*.35,y-r);g.lineTo(x+r*.2,y-r*.2);g.lineTo(x-r*.35,y+r*.1);g.closePath();g.fill()}else{let w=r*1.35,h=r*1.2,roof=['#a65e48','#687c85','#957e58','#b0b6a9','#596b78'][style];g.fillStyle='#4c5252';g.fillRect(x-w/2+6,y-h/2+10,w,h);g.fillStyle='#ddd0ac';g.fillRect(x-w/2,y-h/2,w,h);g.fillStyle='#8f8c7b';g.fillRect(x-w/2,y+h/2-6,w,14);g.fillStyle=roof;g.fillRect(x-w/2-4,y-h/2-11,w+8,h-3);g.fillStyle=shade(roof,1.22);g.beginPath();g.moveTo(x-w/2-4,y-h/2-11);g.lineTo(x,y-h/2-18);g.lineTo(x+w/2+4,y-h/2-11);g.lineTo(x+w/2+4,y-2);g.lineTo(x,y-9);g.lineTo(x-w/2-4,y-2);g.closePath();g.fill();for(let k=0;k<3;k++){g.fillStyle='#496779';g.fillRect(x-w/2+6+k*w/3,y+h/2-2,6,7)}g.fillStyle='#b9c4c3';g.fillRect(x+4,y-h/2-9,8,10)}}
function* bakeStepsV103(ix,iy){let key=ix+','+iy;if(readyTile172(world.cache.get(key))){let cached=world.cache.get(key);world.cache.delete(key);world.cache.set(key,cached);return cached;}let c=document.createElement('canvas');let density=tileDensityV22();c.width=Math.round(C*density);c.height=Math.round(C*density);let g=c.getContext('2d'),ox=ix*C,oy=iy*C,r=rng(world.seed^Math.imul(ix+3,12253)^Math.imul(iy+5,88237));c.density169=density;c.complete172=true;g.scale(density,density);g.translate(-ox,-oy);if(mobileArt170()){yield* mobileTileSteps170(g,ox,oy,true);world.cache.delete(key);world.cache.set(key,c);world.fallbackTilesV21?.delete(key);trimTerrain169(world.visibleKeys169||new Set());return c;}groundBaseV29(g,ox,oy);yield;terrainV4(g,ox,oy);yield;meadowV9(g,ox,oy,density<=1);yield;if(density>1)forestFloorV10(g,ox,oy);yield;if(density>1)paintUnderstory(g,ox,oy);yield;if(density>=1.5)naturalGroundV21(g,ox,oy);yield;groundFinishV23(g,ox,oy);yield;groundV26(g,ox,oy);yield;groundFinishV29(g,ox,oy);yield;meadowLightV30(g,ox,oy);yield;if(density>1)meadowFinishV33(g,ox,oy);yield;if(density>1)biomeSurfaceV35(g,ox,oy);yield;landLightV40(g,ox,oy);yield;woodlandFloorV42(g,ox,oy);yield;paintTrails(g,ox,oy);yield;trailWearV107(g,ox,oy);yield;waterV9(g,ox,oy);yield;waterFinishV24(g,ox,oy);yield;waterMaterialV29(g,ox,oy);yield;waterDepthV31(g,ox,oy);yield;if(density>1)lakeReflectionsV50(g,ox,oy);yield;shoreFinishV32(g,ox,oy);yield;shoreWetEdgeV98(g,ox,oy);yield;if(world.geometry){paintRoadsV8(g,ox,oy);yield;if(density>1)roadTextureV9(g,ox,oy);yield;roadWearV80(g,ox,oy);yield;if(density>1)roadPatinaV96(g,ox,oy);yield;roadsideV37(g,ox,oy)}else{for(let y of world.roadsY){g.fillStyle='#c3b795';g.fillRect(ox,y-60,C,120);g.fillStyle='#59666a';g.fillRect(ox,y-57,C,114);g.fillStyle='#667478';g.fillRect(ox,y-45,C,90);g.fillStyle='#283b4026';g.fillRect(ox,y+35,C,8);g.fillStyle='#ced8d21c';g.fillRect(ox,y-41,C,6);g.fillStyle='#c7c6ac';g.fillRect(ox,y-43,C,2);g.fillRect(ox,y+42,C,2)}for(let x of world.roadsX){for(let y=oy;y<oy+C;y+=5){if(world.water(x,y))continue;g.fillStyle='#b5aa8c';g.fillRect(x-45,y,90,5);g.fillStyle='#637075';g.fillRect(x-39,y,78,5);g.fillStyle='#c8c6a9';g.fillRect(x-35,y,2,5);g.fillRect(x+33,y,2,5)}}g.strokeStyle='#e7d9a8';g.lineWidth=2;g.setLineDash([13,14]);g.lineDashOffset=ox%27;for(let y of world.roadsY){g.beginPath();g.moveTo(ox,y);g.lineTo(ox+C,y);g.stroke()}g.setLineDash([]);g.lineDashOffset=0;for(let x of world.roadsX){for(let y=Math.floor(oy/27)*27;y<oy+C;y+=27)if(!world.water(x,y)&&!world.roadsY.some(v=>Math.abs(v-y)<60)){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+13);g.stroke()}}g.setLineDash([]);for(let y of world.roadsY)for(let v of world.rivers){let x=world.riverX(v,y);g.fillStyle='#323e46';g.fillRect(x-v.width-25,y-52,v.width*2+50,6);g.fillRect(x-v.width-25,y+46,v.width*2+50,6);g.fillStyle='#c0b9a4';for(let xx=x-v.width-20;xx<x+v.width+20;xx+=24){g.fillRect(xx,y-55,4,9);g.fillRect(xx,y+45,4,9)}}paintRoadDetails(g,ox,oy);paintRoadFinish(g,ox,oy);}yield;paintBanks(g,ox,oy);yield;bankDetailV109(g,ox,oy);yield;paintPuddlesV99(g,ox,oy);yield;let obs=tileObjectsV27(ox,oy);for(let o of obs){groundContactV95(g,o);contactLitterV96(g,o);forestFloorV110(g,o);rockScreeV111(g,o);yield;}for(let o of obs){tileObjectV30(g,o,ox,oy,density);yield;}paintBordersV17(g,ox,oy,ox+C,oy+C);yield;paintEdgeWarningsV17(g,ox,oy,ox+C,oy+C);world.cache.delete(key);world.cache.set(key,c);world.fallbackTilesV21?.delete(key);trimTerrain169(world.visibleKeys169||new Set());return c}
function bake(ix,iy){const job=bakeStepsV103(ix,iy);let step;do{step=job.next();}while(!step.done);return step.value;}

function car(g,v,dead=false){g.save();g.translate(v.x,v.y);g.rotate(v.a);let heavy=v.type>=6,L=heavy?47:39,B=heavy?27:23,color=dead?'#424747':v.id==='p'?'#47b7df':TYPES[v.type][7];ellipse(g,4,5,L*.63,B*.7,'#111e2766');if(world.night&&!dead){let gr=g.createLinearGradient(18,0,115,0);gr.addColorStop(0,'#fff2a666');gr.addColorStop(1,'#fff2a600');g.fillStyle=gr;g.beginPath();g.moveTo(15,-B/2);g.lineTo(120,-42);g.lineTo(120,42);g.lineTo(15,B/2);g.fill()}g.fillStyle='#1a2328';for(let x of [-L*.31,L*.27])for(let y of [-B*.53,B*.29]){g.fillRect(x-5,y,12,8);g.fillStyle='#495159';g.fillRect(x-3,y+2,8,3);g.fillStyle='#1a2328'}g.fillStyle='#172630';g.beginPath();g.roundRect(-L/2,-B/2,L,B,5);g.fill();let grad=g.createLinearGradient(0,-B/2,0,B/2);grad.addColorStop(0,shade(color,1.32));grad.addColorStop(.4,color);grad.addColorStop(1,shade(color,.48));g.fillStyle=grad;g.beginPath();g.roundRect(-L/2+2,-B/2+2,L-4,B-4,5);g.fill();g.fillStyle=dead?'#252c2d':'#203a4b';g.beginPath();g.moveTo(-7,-B*.33);g.lineTo(8,-B*.36);g.lineTo(13,B*.34);g.lineTo(-7,B*.33);g.closePath();g.fill();g.strokeStyle='#b8d4d75c';g.lineWidth=1;g.stroke();g.fillStyle=shade(color,.8);g.fillRect(-12,-B*.31,7,B*.62);g.strokeStyle=shade(color,1.5);g.lineWidth=1;g.beginPath();g.moveTo(-L/2+4,-B/2+4);g.lineTo(13,-B/2+4);g.stroke();g.fillStyle='#a5c6d455';g.fillRect(1,-B*.24,5,B*.37);g.fillStyle='#202b31';g.fillRect(L/2-4,-4,3,8);g.fillStyle='#e9eef470';g.fillRect(-L/2+4,-B/2+4,7,2);g.fillStyle='#27363d';g.fillRect(1,-3,heavy?25:21,6);g.fillStyle='#8b9ba1';g.fillRect(6,-2,heavy?20:16,2);if(!dead){g.fillStyle=world.night?'#fff6c3':'#c1e2e9';g.fillRect(L/2-4,-B/2+3,4,5);g.fillRect(L/2-4,B/2-8,4,5);g.fillStyle='#ed5a43';g.fillRect(-L/2,-B/2+3,3,5);g.fillRect(-L/2,B/2-8,3,5)}if(v.hit>0){g.fillStyle='#ffffff70';g.fillRect(-L/2,-B/2,L,B)}g.restore();if(!dead&&v.id!=='p'&&v.hp<v.max){g.fillStyle='#1a1e24';g.fillRect(v.x-17,v.y-26,34,4);g.fillStyle='#ec856c';g.fillRect(v.x-17,v.y-26,34*v.hp/v.max,4)}}
const ZOOM_LEVELS=[.4,.5,.6,.7,.8,.9,1,1.1,1.2,1.3,1.4];let cameraZoom=1,zoomClock=0;
function normalZoom(v){return ZOOM_LEVELS.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a,1)}
function viewZoomV13(mult){let base=Math.min(1.45,Math.max(.91,Math.min(vw,vh)/540))*(vw<550?.93:1);let z=Math.max(mult*base,vw/3000,vh/2100);const limit=tileLimitV22(qualityProfileV22().highTile);while((Math.ceil(vw/z/C)+1)*(Math.ceil(vh/z/C)+1)>limit)z*=1.025;return z}
function smoothZoomV13(){let now=performance.now(),dt=zoomClock?clamp((now-zoomClock)/1000,0,.10):1/60;zoomClock=now;cameraZoom+=(config.zoom-cameraZoom)*(1-Math.exp(-dt*12));if(Math.abs(cameraZoom-config.zoom)<.002)cameraZoom=config.zoom;return viewZoomV13(cameraZoom)}
// V158: short, gentle, cosmetic player locator; simulation time freezes when paused.
// A dark outline ensures readability on snow, sunlit sand, road markings and night scenes.
const LOCATOR_SECONDS_V158=4.8;
const locatorReducedV158=matchMedia('(prefers-reduced-motion: reduce)');
function spawnLocatorV158(){
 if(state!=='play'||!player?.alive||elapsed<0||elapsed>=LOCATOR_SECONDS_V158)return null;
 const reduced=locatorReducedV158.matches,fade=clamp((LOCATOR_SECONDS_V158-elapsed)/.65,0,1);
 return {reduced,fade,wave:reduced?1:(1+Math.cos(TAU*elapsed/1.15))*.5,color:world.night?'#ffe1a0':([3,6].includes(level)?'#80f5eb':level===5?'#ffc15c':'#c8fff1')};
}
function paintSpawnLocatorV158(g,left,top,z){
 const p=spawnLocatorV158();if(!p)return;
 const x=(player.x-left)*z,y=(player.y-top)*z;
 const r=Math.max(23,(bodyRadius(player)+12)*z)+ (p.reduced?0:5*p.wave);
 g.save();g.globalAlpha=p.fade*(p.reduced?1:.60+.40*p.wave);
 g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=5;g.strokeStyle='#14282d';g.stroke();
 g.lineWidth=2.8;g.strokeStyle=p.color;g.stroke();
 // Four small outward ticks make the marker recognizable without filling the view.
 g.lineCap='round';g.lineWidth=2;for(let i=0;i<4;i++){const a=i*Math.PI/2;g.beginPath();g.moveTo(x+Math.cos(a)*(r+4),y+Math.sin(a)*(r+4));g.lineTo(x+Math.cos(a)*(r+8),y+Math.sin(a)*(r+8));g.stroke();}
 g.restore();
}
function render(){if(!world||state==='menu'||state==='loading')return;if(qualityResizePending103){qualityResizePending103=false;resize(false);}let z=smoothZoomV13();cameraV7(z);let left=cam.x-vw/2/z,top=cam.y-vh/2/z,right=left+vw/z,bottom=top+vh/z;ctx.setTransform(scale*z,0,0,scale*z,-left*scale*z,-top*scale*z);ctx.fillStyle=world.m[2];ctx.fillRect(left,top,vw/z,vh/z);paintVisibleTilesV21(left,top,right,bottom,z);let visible=o=>o.x>left-100&&o.x<right+100&&o.y>top-100&&o.y<bottom+100;ctx.save();clipInteriorV17(ctx,left,top,right,bottom);paintWaterV6(ctx,left,top,right,bottom);cascadeV7(ctx,left,top,right,bottom);ctx.restore();animateEdgesV18(ctx,left,top,right,bottom);paintWheelRipplesV109(ctx,left,top,right,bottom);paintTracksV92(ctx,left,top,right,bottom);paintWreckScarsV93(ctx,visible);sceneryLightV6(ctx,left,top,right,bottom);ctx.save();clipInteriorV17(ctx,left,top,right,bottom);roadLightsV6(ctx,left,top,right,bottom);ctx.restore();for(let it of items)if(visible(it)){paintSupplyPadV97(ctx,it);if(it.ready)pickupV11(ctx,it);}for(const m of mines)if(m.owner==='p'&&!m.used&&visible(m))paintOwnMineV190(ctx,m);if(window.SW_WORDS)try{SW_WORDS.draw(ctx)}catch(e){}if(window.Arsenal192)try{Arsenal192.draw(ctx)}catch(e){}if(window.AutoAim191)try{AutoAim191.draw(ctx)}catch(e){}if(daylight188(elapsed).lamps>.005)for(const v of [player,...enemies])if(v.alive&&v.x>left-200&&v.x<right+200&&v.y>top-200&&v.y<bottom+200)paintHeadlampV80(ctx,v);paintVehicleMotion(ctx,left,top,right,bottom);for(const entry of vehicleDrawOrderV91([player,...enemies],wrecks,visible,world)){const pulse=entry.v===player&&!entry.dead?spawnLocatorV158():null;scenicCar5(ctx,entry.v,entry.dead,pulse);}for(let v of [player,...enemies])if(v.alive&&visible(v)&&(state!=='won'||resultMotionV108())&&state!=='lost')paintMuzzleV73(ctx,v);coverForegroundV11(ctx,left,top,right,bottom);paintWreckSmokeV93(ctx,visible);if(player.alive){ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);ctx.strokeStyle="#a8f4ffc8";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,bodyRadius(player)+5,0,TAU);ctx.stroke();ctx.fillStyle="#c4faffdd";ctx.beginPath();ctx.moveTo(bodyRadius(player)+9,0);ctx.lineTo(bodyRadius(player)+3,-3.5);ctx.lineTo(bodyRadius(player)+3,3.5);ctx.closePath();ctx.fill();ctx.restore();}for(let s of shots)if(visible(s))paintShotV14(ctx,s);for(let f of fx)if(f.x>left-Math.max(100,(f.r||0)*1.1)&&f.x<right+Math.max(100,(f.r||0)*1.1)&&f.y>top-Math.max(100,(f.r||0)*1.1)&&f.y<bottom+Math.max(100,(f.r||0)*1.1)){if(f.kind==='shallow99'||f.kind==='leaves99'){paintSurfaceContactV99(ctx,f);continue}if(f.kind==='contact94'){paintContactV94(ctx,f);continue}if(f.kind==='spark'){paintSparkV14(ctx,f);continue}if(f.kind==='debris97'){paintDebrisV97(ctx,f);continue}if(f.kind==='splash'){paintSplashV89(ctx,f);continue}paintBlastV39(ctx,f);}if(!player.alive&&!player.lossKindV89){let x=player.x,y=player.y;if(ending>.35){let h=Math.min(58,(ending-.35)*95),yy=y-h;ctx.strokeStyle='#e6d9b6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,yy);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x,yy);ctx.bezierCurveTo(x+15,yy-6+Math.sin(ending*8)*4,x+24,yy+7,x+39,yy);ctx.lineTo(x+39,yy+23);ctx.bezierCurveTo(x+24,yy+29,x+15,yy+16,x,yy+23);ctx.closePath();ctx.fill()}}ctx.setTransform(scale,0,0,scale,0,0);paintDaylight188(ctx,vw,vh,elapsed);paintSpawnLocatorV158(ctx,left,top,z);frame++}
function drawMap(g,w,h,large=false){g.clearRect(0,0,w,h);g.fillStyle='#152c36';g.fillRect(0,0,w,h);let sx=w/W,sy=h/H;g.drawImage(mapBackgroundV8(w,h),0,0);if(large)for(let i of items)if(i.ready)mapSupplyV11(g,i,sx,sy);let remain=enemies.filter(e=>e.alive);for(let e of remain){if(dist(e,player)<detectionRangeV53()&&combatSightV146(e,player)){ellipse(g,e.x*sx,e.y*sy,large?4:2.5,large?4:2.5,'#ff6455')}else if(remain.length<=2){g.strokeStyle='#ffbf70';g.lineWidth=large?2:1;g.beginPath();g.ellipse(Math.round(e.x/350)*350*sx,Math.round(e.y/350)*350*sy,190*sx,190*sy,0,0,TAU);g.stroke()}}playerMarkerV11(g,w,h,large)}
function hudTextV25(id,value){let e=document.getElementById(id);if(e.textContent!==value)e.textContent=value;}
// V143: use the same weapon artwork as the touch controls. Only update changing counters.
const ammoLabels143=[['Đạn súng','Gun ammunition'],['Tên lửa','Rockets'],['Mìn','Mines']];
const ammoCounters143=ammoLabels143.map((_,i)=>document.getElementById('ammoCount143_'+i));
function syncAmmo143(){for(let i=0;i<ammoCounters143.length;i++){const e=ammoCounters143[i],v=String(player.ammo[i]),label=tr(...ammoLabels143[i])+': '+v;if(e.textContent!==v)e.textContent=v;const group=e.parentElement;if(group.getAttribute('aria-label')!==label){group.setAttribute('aria-label',label);group.title=label;}}}
let radarStampV78=null;function hud(){if(!player)return;syncZoomV13();hudTextV25('level',(practice?tr('Tập luyện','Training'):tr('Màn ','Stage ')+(level+1))+' · '+world.m[config.lang==='vi'?1:0]+' · '+difficultyLabelV66(battleDifficultyV66));let hpWidth=100*player.hp/player.max+'%',bar=document.getElementById('hpbar');if(bar.style.width!==hpWidth)bar.style.width=hpWidth;hudTextV25('hptext',Math.ceil(player.hp)+' / '+player.max+(conditionSpeedV64(player)<1?' · '+tr('Tốc độ ','Speed ')+Math.round(conditionSpeedV64(player)*100)+'%':''));syncAmmo143();hudTextV25('remaining',tr('Địch còn ','Enemies ')+enemies.filter(e=>e.alive).length+'/'+enemies.length);if(config.radarVisible&&!radar.hidden){const stamp=radarStampV78;if(!stamp||stamp.world!==world||elapsed<stamp.elapsed||elapsed-stamp.elapsed>=.10+.15*(1-effectScaleV103())-1e-8||stamp.state!==state||stamp.w!==radar.width||stamp.h!==radar.height){drawMap(rc,radar.width,radar.height);radarStampV78={world,elapsed,state,w:radar.width,h:radar.height};}}else radarStampV78=null;hudTextV25('hint',tr('Giữ để chạy • Thả để dừng','Hold to drive • Release to stop')+' · '+daylightLabel188(daylight188(elapsed).kind)+' · '+Math.round(avg?1000/avg:60)+' FPS · V192.1')}
let frameWorkV23=0;function loop(t){requestAnimationFrame(loop);let workStart=performance.now();if(typeof Audio38!=='undefined')Audio38.tick(t);if(typeof Pad44!=='undefined')Pad44.poll(t);if(!last){last=t;renderDt=0;lastRendered=0;frameWorkV23=0;acc=0;return}let ms=t-last;last=t;sampleRefresh172(ms);if(state==='menu'||state==='loading'){acc=0;frameWorkV23=0;return}if(state==='play'||state==='ending'||resultMotionV108()){acc=Math.min(.5,acc+Math.min(ms/1000,.5));let n=0;while(acc+1e-9>=DT&&n<8){n++;update(DT);acc=Math.max(0,acc-DT)}}else acc=0;renderDt+=ms;if(renderDt<(state==='play'||state==='ending'||resultMotionV108()?1000/config.fps-1:200)){if(state==='play'&&world.tileJob103)runTileWorkV103(Math.max(0,Math.min(1.2,6-(performance.now()-workStart))));frameWorkV23+=performance.now()-workStart;return;}let interval=lastRendered?t-lastRendered:1000/config.fps;lastRendered=t;renderDt=state==='play'||state==='ending'||resultMotionV108()?Math.max(0,renderDt-1000/config.fps):0;renderDt=Math.min(renderDt,1000/config.fps);let now=performance.now();render();let cost=performance.now()-now;if(state==='play'||state==='ending'||resultMotionV108())avg=avg*.94+Math.max(1,interval)*.06;if(t-lastHud>160){hud();lastHud=t}if(state==='play'){const work=frameWorkV23+performance.now()-workStart;runTileWorkV103(Math.max(world.tileJob103 ? .5 : 0,Math.min(2.5,1000/config.fps-work-4)));qualitySampleV22(t,interval,frameWorkV23+performance.now()-workStart,cost);}frameWorkV23=0}
window.addEventListener('resize',()=>resize(true));window.addEventListener('blur',()=>{if(state==='play')pauseGame();else resetInput();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pauseGame()});requestAnimationFrame(loop);

// V14: compact layered tracers, rocket exhaust and local impact sparks.
// V89: cosmetic trail never extends farther than the projectile has actually traveled.
function shotTravelV89(s){return Math.max(0,((s.k?1.8:1.05)-s.life)*(s.k?450:690));}
function paintShotV14(g,s){g.save();g.translate(s.x,s.y);g.rotate(s.a);g.lineCap='round';const travel=shotTravelV89(s),len=Math.min(travel,s.k?26:14);if(len>0){g.beginPath();g.moveTo(0,0);g.lineTo(-len,0);g.strokeStyle=s.k?'#ed813a75':'#efb95265';g.lineWidth=s.k?5:3.6;g.stroke();g.strokeStyle=s.k?'#ffd18a':'#fff3c0';g.lineWidth=s.k?2:1.25;g.stroke();}if(s.k){for(let i=1;i<=3;i++){const d=26+i*5;if(travel>=d)ellipse(g,-d,0,2+i,2+i,`rgba(111,110,101,${.26/i})`);}const body=Math.min(9,travel);if(body>0){g.fillStyle='#54646a';g.beginPath();g.moveTo(1,0);g.lineTo(-Math.min(3,body),-1.6);g.lineTo(-body,-1.6);g.lineTo(-body,1.6);g.lineTo(-Math.min(3,body),1.6);g.closePath();g.fill();if(body>5){g.fillStyle='#bdc9c4';g.fillRect(-body+1,-1.2,body-4,.65);ellipse(g,-body,0,2,1.35,'#ffdf93');}}}else ellipse(g,0,0,1.4,.8,'#fff6c9');g.restore();}
function paintSplashV89(g,f){const p=clamp(f.t/f.life,0,1),r=f.r*(.25+.95*p);g.save();g.globalAlpha=1-p;g.lineWidth=1.4;for(let i=0;i<3;i++){let q=r*(1-i*.22);g.strokeStyle=i?'#b4e0e57a':'#e4f6efc0';g.beginPath();g.ellipse(f.x,f.y,q,q*.64,0,0,TAU);g.stroke();}for(let i=0;i<9;i++){const a=i*2.39996,d=f.r*p*(.62+(i%3)*.12);ellipse(g,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.64-14*Math.sin(Math.PI*p),1.4*(1-p)+.5,1,'#e5f5efb0');}g.restore();}
function paintContactV94(g,f){const p=clamp(f.t/f.life,0,1);g.save();g.globalAlpha=(1-p)*.8;g.lineCap='round';for(let i=0;i<7;i++){let a=f.a+Math.PI+(i-3)*.48,d=2+p*(8+i*1.8);g.strokeStyle=i%2?'#f5b86a':'#fff1bd';g.lineWidth=i%2?.9:1.3;g.beginPath();g.moveTo(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);g.lineTo(f.x+Math.cos(a)*(d+3*(1-p)),f.y+Math.sin(a)*(d+3*(1-p)));g.stroke();}g.restore();}
function paintSparkV14(g,f){let p=clamp(f.t/f.life,0,1);g.save();g.lineCap='round';g.globalAlpha=1-p;for(let i=0;i<5;i++){let a=f.a+Math.PI+(i-2)*.59,r=3+p*(10+i*2);g.strokeStyle=i%2?'#ffd486':'#fff0bd';g.lineWidth=1.2;g.beginPath();g.moveTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);g.lineTo(f.x+Math.cos(a)*(r+4*(1-p)),f.y+Math.sin(a)*(r+4*(1-p)));g.stroke();}g.restore();}

// V188: four lighting phases, cosmetic only, no precipitation or atmospheric simulation.
// 200 simulation seconds: 100 day, 20 sunset, 60 night, 20 dawn.
const DAYLIGHT188={day:[255,245,218,0],dusk:[205,119,60,.24],night:[19,38,75,.40],dawn:[244,180,132,.19]};
const DAYLABEL188={day:['Ban ngày','Daylight'],dusk:['Hoàng hôn','Sunset'],night:['Ban đêm','Night'],dawn:['Bình minh','Dawn']};
let lightMemo188=null;
function daylight188(t){
 if(lightMemo188?.t===t)return lightMemo188.value;
 const p=((Math.max(0,t)%200)+200)%200;let kind='day',a='day',b='day',u=0,lamps=0;
 if(p>=180){kind='dawn';a=p<190?'night':'dawn';b=p<190?'dawn':'day';u=(p-(p<190?180:190))/10;lamps=1-(p-180)/20;}
 else if(p>=120){kind='night';a=b='night';lamps=1;}
 else if(p>=100){kind='dusk';a=p<110?'day':'dusk';b=p<110?'dusk':'night';u=(p-(p<110?100:110))/10;lamps=(p-100)/20;}
 u=clamp(u,0,1);u=u*u*(3-2*u);lamps=clamp(lamps,0,1);lamps=lamps*lamps*(3-2*lamps);
 const c=DAYLIGHT188[a].map((v,i)=>v+(DAYLIGHT188[b][i]-v)*u);
 const value={kind,color:c,lamps};lightMemo188={t,value};return value;
}
function daylightLabel188(kind){return tr(...DAYLABEL188[kind]);}
function syncDaylight188(w,t){const s=daylight188(t);w.night=s.lamps>.5;w.dusk=s.kind==='dusk';w.dawn=s.kind==='dawn';}
function paintDaylight188(g,w,h,t){const c=daylight188(t).color;if(c[3]<.001)return;g.save();g.fillStyle=`rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3]})`;g.fillRect(0,0,w,h);g.restore();}
// Natural habitat ambience stays constant across lighting phases; water is proximity-based.
function ambientTargets188(w){return w.level===2||w.level===7?{city:.08}:![3,5,6].includes(w.level)?{birds:.065}:{};}

// V190: the player's own mines stay faintly visible (trigger ring + core) so children can avoid them; enemy mines stay hidden.
function paintOwnMineV190(ctx,m){const r=player?mineTriggerRadius189(player):40,life=Math.min(1,(m.age||0)/MINE_LIFETIME182),pulse=.5+.5*Math.sin(elapsed*6);ctx.save();ctx.globalAlpha=m.armed?.55+.25*pulse:.35;ctx.strokeStyle='#ff8a1e';ctx.lineWidth=2.2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(m.x,m.y,r,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.75;ctx.fillStyle=m.armed?'#ff9a3c':'#ffe08a';ctx.beginPath();ctx.arc(m.x,m.y,4.5,0,TAU);ctx.fill();ctx.strokeStyle='#ffffffaa';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(m.x,m.y,7,-Math.PI/2,-Math.PI/2+TAU*(1-life));ctx.stroke();ctx.restore()}
