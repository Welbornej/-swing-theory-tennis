// The tennis comes from sfx.mp3 (made by tools/sound/make.py), music and voices from their own files. The silly noises are made on the spot.
const Snd=(()=>{
let cap=null,a,master,noise,amb,on=true,bus=null,show=null,showEnd=0,mOn=true,vBuf=null,vTry=0,uBus=null;
// where each spoken line sits in voices.mp3: start and length in seconds
const VO=/*VO*/{};
// three packs of recorded sounds, and where each one sits: the tennis (tools/sound/make.py), the crowd (place.py) and the big and small moments (extras.py). A name that ends in < leads into a hit
const PACK={sfx:{rate:44100,ch:1,at:/*SX*/{}},crowd:{rate:24000,ch:2,at:/*CR*/{}},more:{rate:32000,ch:1,at:/*MO*/{}}},AT={},KIND={};
// what the six players say, made by tools/sound/talk.py. TK[who][kind] lists where each line sits in v-<who>.mp3, and for how long. Only the people on court are loaded
// kinds: hi_<you> a greeting, go hello, g and G swings, x star shot, w and l a point won and lost, h a laugh, p worn out, W and L the whole match, b_<scene> a break, falls, sulk, sleepy
const TK=/*TK*/{},BAG={};let talkers=[],busy={},floor=0,mDuck=null,puffAt_=0,hiT=0;
for(const w in TK){const at={};for(const k in TK[w])TK[w][k].forEach((q,i)=>{at[w+'_'+k+'abcdef'[i]]=q});PACK['v-'+w]={rate:24000,ch:1,at,say:1}}
// silly noises that the player says out loud instead
const VCUE={yelp:['falls',0],uhoh:['falls',1],fall:['falls',2],hmph:['sulk',0],grumble:['sulk',1],waah:['sulk',2],yawn:['sleepy',0],huh:['sleepy',1],hmm:['sleepy',2]};
for(const n in PACK)for(const k in PACK[n].at)AT[k]=[...PACK[n].at[k],PACK[n]];for(const k in AT)if(!k.endsWith('<'))(KIND[/[a-f]$/.test(k)&&AT[k.slice(0,-1)+'a']?k.slice(0,-1):k]??=[]).push(k);
/* ---------- the mixing desk ----------
   Six faders, 0 to 100. 70 is how the game was mixed: below that it falls away, above it there's a little more to give. Every sound goes through one of them on its way out */
const DESK=['music','ball','feet','crowd','talk','fun'],NORMAL=70,amp=p=>p<=NORMAL?(p/NORMAL)**2:1+(p-NORMAL)/60,gain=c=>amp(vols[c]??NORMAL);
let vols={},lanes={},cx='fun',meters=null;
const lane=c=>{if(!lanes[c]){const g=lanes[c]=a.createGain();g.gain.value=gain(c);g.connect(master)}return lanes[c]},as=(c,f)=>{const was=cx;cx=c;try{return f()}finally{cx=was}};
// which fader a recorded sound belongs to: shoes, breathing, people, and the ball for the rest of the tennis
const laneOf=(k,p)=>p.say?'talk':p===PACK.sfx?/^[fs]_/.test(k)?'feet':'ball':p===PACK.crowd?/^puff/.test(k)?'talk':'crowd':'fun';
let lim=null,veil=1,nudge_=0;const lastOf={},FEET={clay:.74,sand:.58,grass:.6,wood:.8},SKID={hard:.6,clay:.88,sand:.8,grass:.85,wood:.8};
// decodes at a lower rate where it can, which keeps phones from running out of memory
const dec=(b,rate,ch)=>{let c=a;try{c=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(ch,1,rate)}catch{}return new Promise((y,n)=>{const p=c.decodeAudioData(b,y,n);p?.catch?.(()=>{})})};
// The iPhone app hands over its own mp3 files with no status at all (0, not 200), so what counts is whether the file is really there.
// If it came back empty, asking for it as a range gets a proper answer
const grab=async f=>{for(const o of[{},{headers:{Range:'bytes=0-'}}])try{const r=await fetch(f,o);if(r.ok||!r.status){const b=await r.arrayBuffer();if(b.byteLength>999)return b}}catch{}throw Error(f)};
// a sound nobody can hear yet is dropped, not saved up. Otherwise a point that started by itself would play all its sounds at once on the first tap
let hand=-1e9;for(const e of['pointerdown','pointerup','click','keydown'])addEventListener(e,q=>{if(q.isTrusted)hand=performance.now()},{capture:true,passive:true});
const deaf=()=>a.state==='suspended'&&performance.now()-hand>700;
// a guest in your ears: other people's music keeps playing, and the silent switch works
function wake(){try{if(!a){if(navigator.audioSession)navigator.audioSession.type='ambient';a=new(window.AudioContext||window.webkitAudioContext)();master=a.createGain();master.gain.value=on?.9*veil:0;lim=a.createDynamicsCompressor();lim.threshold.value=-7;lim.knee.value=5;lim.ratio.value=8;lim.attack.value=.002;lim.release.value=.12;master.connect(lim);lim.connect(a.destination);noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=noise;s.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.5;amb=a.createGain();amb.gain.value=.018;s.connect(f).connect(amb).connect(lane('crowd'));s.start()}a.resume?.();if(gate)fill();if(on)setTimeout(voices,900)}catch{}}
/* ---------- the soundtracks ----------
   Everybody has their own, in three layers cut to the same length: beat (drums and bass), tune and heat (joins on big points and in long rallies).
   They all share one tempo and one clock, so when the lead changes the music swaps on the beat. All that's loaded is the two people on court */
const SONGS=['chip','lobbo','nova','ace','hana','dasi'],STEM=['beat','tune','heat'],LOOP=32*4*60/124,HALF=2*60/124,
  // how loud: beat, tune, heat, and how open it sounds. The whole song plays all match long, at four heights: talk (under a conversation, just barely there), live (an ordinary rally, medium low), big and tense (a point that matters), and gap (between points, up)
  LV={menu:[.19,.19,0,16000],live:[.086,.074,0,16000],big:[.125,.11,.065,16000],gap:[.145,.145,0,16000],biggap:[.165,.16,.085,16000],show:[.115,.10,0,16000],tense:[.145,.13,.08,16000],talk:[.058,.046,0,16000],off:[0,0,0,2600]},
  // evens out the songs, so nobody's is louder than the rest
  TRIM={lobbo:1.18,nova:.92,dasi:.93};
// music and voices wait until the court is in, so they never slow down the first point
let gate=typeof LAB!=='undefined'&&LAB,th={},cast=['chip'],cur='',nxt='chip',t0=0,swapAt=0,lvl='menu',long=0,said='',mOut=null,mFilt=null,mHit=null;
const song=k=>SONGS.includes(k)?k:'chip';
function songs(){if(!a||!mOn||!gate)return;for(const k of cast)if(!th[k]){const q=th[k]={};(async()=>{for(const s of STEM){const b=await dec(await grab(`m-${k}-${s}.mp3`),s==='heat'?24000:32000,s==='heat'?1:2);if(th[k]!==q)return;q[s]={buf:b};roll(k,s)}})().catch(()=>setTimeout(()=>{if(th[k]===q&&!q.beat)delete th[k]},15000))}else for(const s of STEM)roll(k,s)}
// starts a layer in silence, in step with everything already going
function roll(k,s){const q=th[k]?.[s];if(!q||q.src||!mOn||!a)return;if(!mOut){mOut=a.createGain();mOut.gain.value=gain('music')*veil;mFilt=a.createBiquadFilter();mFilt.type='lowpass';mFilt.frequency.value=16000;mFilt.Q.value=.3;mDuck=a.createGain();mHit=a.createGain();mFilt.connect(mDuck).connect(mHit).connect(mOut).connect(a.destination);if(cap)mOut.connect(cap)}
  if(!t0)t0=a.currentTime+.05;const w=Math.max(a.currentTime+.05,t0),b=a.createBufferSource(),g=a.createGain();b.buffer=q.buf;b.loop=true;b.loopStart=.4;b.loopEnd=.4+LOOP;g.gain.value=0;b.connect(g).connect(mFilt);b.start(w,.4+(w-t0)%LOOP);q.src=b;q.g=g;q.v=0;if(s==='beat')lead(nxt);said='';level(lvl)}
// whose music it should be. It changes on the next strong beat, once it has arrived
function lead(k){nxt=k=song(k);if(cur===k||!th[k]?.beat?.src)return;const n=a.currentTime+.03;swapAt=cur?t0+Math.ceil((n-t0)/HALF)*HALF:n;cur=k;said='';level(lvl);setTimeout(trim,4000)}
function level(k){if((k==='live'||k==='big')&&lvl!=='live'&&lvl!=='big')unsaid();if(k!=='off'&&chatting())k='talk';const was=lvl;lvl=k;if(!a||!cur)return;const dancing=show&&a.currentTime<showEnd,id=k+long+dancing;if(id===said)return;said=id;const L=LV[dancing?'off':k]||LV.live,now=Math.max(a.currentTime,swapAt);
  for(const n in th)STEM.forEach((s,i)=>{const q=th[n][s];if(!q?.g)return;const v=n!==cur?0:(TRIM[n]||1)*(k==='live'||k==='big'?L[i]*(1+.06*long)+(i===2?long*.016:0):L[i]);if(q.v===v)return;q.g.gain.setTargetAtTime(v,now,now===swapAt?.02:dancing?.05:k==='talk'?.15:was==='talk'?.55:v>q.v?.20:.35);q.v=v});mFilt.frequency.setTargetAtTime(L[3],a.currentTime,.2);crowdLevel()}
const halt_=q=>{for(const s of STEM)if(q[s]?.src){const{src,g}=q[s];g.gain.setTargetAtTime(0,a.currentTime,.08);setTimeout(()=>{try{src.stop()}catch{}g.disconnect()},500);q[s].src=q[s].g=null}};
function trim(){for(const k in th)if(!cast.includes(k)&&k!==cur){halt_(th[k]);delete th[k]}for(const w in TK)if(!talkers.includes(w)&&PACK['v-'+w].buf){PACK['v-'+w].buf=null;PACK['v-'+w].try=0}}
/* ---------- the place and the people ---------- */
// how each court's crowd behaves: yelling, clapping, whistling through fingers, and how much they talk
const FANS={bath:[.30,1.05,.05,.6],river:[.55,.8,.12,.45],beach:[.8,.7,.35,1],lagoon:[.7,.8,.2,.8],neon:[1.15,.8,.6,1.3],roof:[.95,.8,.45,1],cliff:[.5,1,.1,.7],plaza:[.8,.9,.2,1.2],melb:[.85,1,.3,1],paris:[.42,1.1,.06,.6],wimb:[.14,1.15,0,.45],ny:[1.1,1,.5,1.3]},fans=()=>FANS[court]||FANS.beach;
let oohAt=0,court='',bed=null,bedG=null,bedOf='',murG=null,low=false;
function ground(){if(!a||!gate||!court||bedOf===court)return;const c=bedOf=court;grab(`c-${c}.mp3`).then(b=>dec(b,32000,2)).then(b=>{if(court!==c)return;const o=bed,og=bedG,s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=20.3;g.gain.value=0;s.connect(g).connect(lane('crowd'));s.start(0,.3+Math.random()*19);bed=s;bedG=g;if(o){og.gain.setTargetAtTime(0,a.currentTime,.3);setTimeout(()=>{try{o.stop()}catch{}og.disconnect()},1600)}amb.gain.setTargetAtTime(0,a.currentTime,.3);crowdLevel()}).catch(()=>{if(bedOf===c)bedOf=''})}
function crowdLevel(){if(!a)return;const live=['live','big','tense','show','talk'].includes(lvl),t=a.currentTime;bedG?.gain.setTargetAtTime(low?.025:live?.085:lvl==='menu'?.15:.13,t,low?.12:.5);
  if(!murG&&PACK.crowd.buf&&AT.murmur){const q=AT.murmur,s=a.createBufferSource();murG=a.createGain();murG.gain.value=0;s.buffer=PACK.crowd.buf;s.loop=true;s.loopStart=PACK.crowd.off+q[0]+.1;s.loopEnd=s.loopStart+q[1];s.connect(murG).connect(lane('crowd'));s.start(0,s.loopStart+Math.random()*9)}
  murG?.gain.setTargetAtTime((low?.012:live?.045+long*.022:lvl==='menu'?.05:.20)*fans()[3],t,low?.12:live?.6:.35)}
// a pack starts with a click that says where it really begins, because phones trim mp3s differently
function pack(n){const p=PACK[n];if(p.buf||p.try||!a||!Object.keys(p.at).length)return Promise.resolve();p.try=1;return grab(n+'.mp3').then(b=>dec(b,p.rate,p.ch)).then(b=>{const d=b.getChannelData(0),m=Math.min(d.length,b.sampleRate*.3);let i=0;while(i<m&&Math.abs(d[i])<.45)i++;p.off=i<m?i/b.sampleRate-.1:0;p.buf=b;crowdLevel()}).catch(()=>{setTimeout(()=>{p.try=0},15000)})}
const folk=()=>Promise.all(talkers.map(w=>pack('v-'+w))),canSay=w=>!!(TK[w]&&PACK['v-'+w].buf);
function fill(){pack('sfx').then(folk).then(()=>pack('more')).then(()=>{ground();songs();return pack('crowd')})}
// plays one recorded sound. x is where on court it happened, far is the other end, from skips into it, dull muffles it. Never the same take twice in a row
function smp(k,{v=1,x=0,far=0,rate=1,when=0,from=0,dull=0,to=99}={}){if(!a||!on||deaf())return true;const L=KIND[k]||(AT[k]?[k]:null);if(!L)return false;let i=Math.floor(Math.random()*L.length);const p=AT[L[i]][2];if(!p.buf)return false;if(L.length>1&&i===lastOf[k])i=(i+1)%L.length;lastOf[k]=i;
  const q=AT[L[i]],s=a.createBufferSource(),g=a.createGain(),t=a.currentTime+when;s.buffer=p.buf;s.playbackRate.value=rate*(L.length>1&&!p.say?.975+Math.random()*.05:1);g.gain.value=v;let o=s;if(far||dull){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=dull||3400;f.Q.value=.4;o=o.connect(f)}o=o.connect(g);if(x&&a.createStereoPanner){const c=a.createStereoPanner();c.pan.value=Math.max(-.45,Math.min(.45,x*.075));o=o.connect(c)}o.connect(bus||lane(laneOf(k,p)));s.start(t,p.off+q[0]+from+.1,Math.max(.01,Math.min(to,q[1]-from)));return true}
// One person has the floor at a time: the two players and the umpire all go through here. `floor` is when whoever is talking will be done. A line waits its turn, and if the wait
// would be longer than `wait` seconds it isn't said at all, so nobody is ever cut off or talked over. Swings, laughs, yelps and the star shot aren't conversation: they mix in freely
const FREE={g:1,G:1,h:1,x:1,falls:1,sleepy:1};let said_=[];
// the soonest a line of d seconds may start, or -1 if that's too late
const turn=(when,wait)=>{const t=a.currentTime+when,s=Math.max(t,floor?floor+.14:0);return s-t>wait?-1:s};
// A conversation: the greetings, the breaks and the last words. The music drops under all of it and comes back once they're done, not between the lines. Anything else anybody
// says (a shout after a point, the umpire) is over in a second, so the music only steps back for that line
const SCENE=/^(b_|hi_|go$|W$|L$)/;let holdTo=0;
const chatting=()=>{if(!a||a.state!=='running')return false;const n=a.currentTime;return n<holdTo||said_.some(o=>o.c&&n>o.t-.35&&n<o.t+o.d+.7)};
// the song gives way for a blink as the ball is struck, so the racket stays on top of it
const give=far=>{if(!mHit||mHit.context!==a)return;const t=a.currentTime;mHit.gain.cancelScheduledValues(t);mHit.gain.setTargetAtTime(far?.84:.68,t,.006);mHit.gain.setTargetAtTime(1,t+.1,.11)};
const under=(t,d)=>{if(!mDuck||bus)return;mDuck.gain.setTargetAtTime(chatting()?.85:.48,t-.05,.06);mDuck.gain.setTargetAtTime(1,t+d,.3)};
// a dance has its own tune, and that steps back too
const TUNEV=.6,hushTune=(t,d)=>{show.gain.setTargetAtTime(TUNEV*.3,Math.max(a.currentTime,t-.05),.05);if(t+d<showEnd-.6)show.gain.setTargetAtTime(TUNEV,t+d,.25)};
// one player's line, and how many seconds from now until it's over (0 if it wasn't said). Nothing comes around again until the rest of that kind has had a turn. i picks a certain one
function say(w,k,{v=.9,when=0,i=-1,wait=1}={}){const L=TK[w]?.[k],p=PACK['v-'+w];if(!L||!a||!on||deaf()||!canSay(w))return 0;const free=FREE[k],now=a.currentTime;let t=now+when;if(free){if(t<(busy[w]||0))return 0}else if((t=turn(Math.max(when,(busy[w]||0)-now),wait))<0)return 0;
  if(i<0){const id=w+k;let b=BAG[id];if(!b?.length){b=BAG[id]=[...L.keys()];for(let n=b.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[b[n],b[j]]=[b[j],b[n]]}if(b.length>1&&b[b.length-1]===lastOf[id])b.unshift(b.pop())}i=lastOf[id]=b.pop()}
  const q=L[i];if(!q)return 0;const s=a.createBufferSource(),g=a.createGain(),d=q[1];s.buffer=p.buf;g.gain.value=v;s.connect(g).connect(lane('talk'));s.start(t,p.off+q[0]+.1,d);
  busy[w]=t+d+(k==='g'||k==='G'?0:.1);if(!free||k==='x'){floor=Math.max(floor,t+d);const c=SCENE.test(k);if(!c||mDuck&&mDuck.context!==a)under(t,d);if(show)hushTune(t,d);said_=said_.filter(o=>o.t+o.d+1>now);said_.push({s,g,t,d,c})}return t+d-now}
// takes back what nobody has started saying yet. all: whoever is talking trails off too, because the scene is over
function unsaid(all){if(!a)return;const now=a.currentTime;floor=0;holdTo=0;for(const o of said_){if(o.t>now+.03){try{o.s.stop()}catch{}}else if(all){o.g.gain.setTargetAtTime(0,now,.07);try{o.s.stop(now+.4)}catch{}}else floor=Math.max(floor,o.t+o.d)}said_=said_.filter(o=>o.t<=now+.03&&!all);mDuck?.gain.cancelScheduledValues(now);mDuck?.gain.setTargetAtTime(1,Math.max(now,floor),.2)}
// spoken lines. The umpire comes through an old loudspeaker, one line at a time
function voices(){if(vBuf||vTry||!a||!gate)return;vTry=1;grab('voices.mp3').then(b=>dec(b,24000,1)).then(b=>{vBuf=b}).catch(()=>{setTimeout(()=>{vTry=0},20000)})}
function speak(k,v,when,out){const q=VO[k];if(!q||!vBuf||!a||!on||deaf())return 0;const t=Math.max(a.currentTime+when,a.currentTime),s=a.createBufferSource(),g=a.createGain();s.buffer=vBuf;g.gain.value=v;s.connect(g).connect(out||lane('talk'));s.start(t,q[0],q[1]+.05);return q[1]}
function pa(){if(uBus)return uBus;const i=a.createGain(),h=a.createBiquadFilter(),l=a.createBiquadFilter(),d=a.createDelay(.3),e=a.createGain();h.type='highpass';h.frequency.value=380;l.type='lowpass';l.frequency.value=3900;d.delayTime.value=.13;e.gain.value=.17;i.connect(h).connect(l).connect(lane('talk'));l.connect(d).connect(e).connect(lane('talk'));return uBus=i}
const env=(g,t,v,at,dec)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dec)};
function tone(f0,f1,v,dec,type='triangle',when=0){if(!a||!on||deaf())return;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dec);env(g,t,v,.004,dec);o.connect(g).connect(bus||lane(cx));o.start(t);o.stop(t+dec+.05)}
function hiss(freq,v,at,dec,q=.8,when=0){if(!a||!on||deaf())return;const t=a.currentTime+when,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;env(g,t,v,at,dec);s.connect(f).connect(g).connect(bus||lane(cx));s.start(t,Math.random());s.stop(t+at+dec+.05)}
// a voice that bends and wobbles, for the silly noises
function bend(fs,dur,v,type='triangle',when=0,wob=0,hz=6,cut=0){if(!a||!on||deaf())return;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;fs.forEach((f,i)=>i?o.frequency.linearRampToValueAtTime(f,t+dur*i/(fs.length-1)):o.frequency.setValueAtTime(f,t));
  if(wob){const l=a.createOscillator(),q=a.createGain();l.frequency.value=hz;q.gain.setValueAtTime(wob,t);if(cut)q.gain.exponentialRampToValueAtTime(1,t+dur);l.connect(q).connect(o.frequency);l.start(t);l.stop(t+dur+.05)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.04,dur*.2));g.gain.setValueAtTime(v,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(bus||lane(cx));o.start(t);o.stop(t+dur+.05)}
const st=(b,n)=>b*Math.pow(2,n/12),BT=1/2.2;
// nearly every noise is a recording now (t_ in the extras). These came first and keep their own levels. What's in CUE, TUNE and sig() only plays if the file isn't here yet
const NEWCUE={womp:['womp',.55],pour:['pour',.40],slurp:['slurp',.45],quack:['quack',.40],coo:['coo',.38],cards:['cards',.45],needles:['needles',.40],boomtss:['boomtss',.50],bite:['bite',.45]};
// short tunes for the dances, on the same beat as the feet. '.' is a rest
const TUNE={
  rock(n){const L=[0,0,12,0,10,7,5,3,0,0,12,0,15,12,10,7];for(let i=0;i<n*2;i++){const w=i*BT/2,q=L[i%16];tone(st(98,q),st(98,q),.09,.2,'sawtooth',w);tone(st(147,q),st(147,q),.06,.2,'sawtooth',w);if(i%4===2)hiss(1800,.10,.002,.09,.8,w);if(i%4===0)tone(110,50,.3,.12,'sine',w)}},
  funk(n){const L=[0,'.',12,0,'.',10,7,'.',5,'.',12,5,'.',3,2,'.'],H=['.','.',19,'.',22,'.',19,24,'.','.',17,'.',19,'.',22,'.'];for(let i=0;i<n*2;i++){const w=i*BT/2,q=L[i%16],h=H[i%16];if(q!=='.')tone(st(110,q),st(110,q),.20,.17,'triangle',w);if(h!=='.')tone(st(220,h),st(220,h),.045,.12,'square',w);if(i%4===2)hiss(1700,.13,.002,.08,.7,w);if(i%4===0)tone(120,48,.34,.12,'sine',w);if(i%2)hiss(6000,.04,.001,.03,1,w)}},
  robot(n){const L=[0,7,0,12,3,0,15,7,10,0,5,12];for(let i=0;i<n*1.5;i++){const w=i*BT/1.5,q=L[i%12];tone(st(196,q),st(196,q),.06,.07,'square',w);tone(st(392,q),st(392,q),.03,.05,'square',w+.11);hiss(3200,.04,.001,.02,3,w)}},
  cluck(n){for(let i=0;i<n*1.5;i++){const w=i*BT/1.5,k=i%6===4;bend(k?[520,980,760]:[430,620,400],k?.34:.10,k?.10:.08,'sawtooth',w,k?30:0,22)}},
  gallop(n){const L=[0,4,7,4,9,7,4,2];for(let i=0;i<n;i++){const w=i*BT;for(const[d,v]of[[0,.16],[BT*.5,.10],[BT*.75,.12]]){tone(620,380,v,.05,'sine',w+d);hiss(900,v*.5,.001,.03,2,w+d)}const q=L[i%8];tone(st(330,q),st(330,q),.06,.2,'triangle',w);tone(st(330,q+7),st(330,q+7),.04,.12,'triangle',w+BT*.5)}},
  plane(n){bend([95,130,105,150,110,140,90],n*BT,.10,'sawtooth',0,9,17);bend([190,260,210,300,220,280,180],n*BT,.04,'sawtooth',0,16,17)},
  tick(n){for(let i=0;i<n;i++)i%6===5?hiss(4200,.08,.05,.3,.6,i*BT):(tone(1500,900,.07,.03,'square',i*BT),hiss(5200,.06,.002,.12,.8,i*BT+.03))},
  hula(n){const L=[0,4,7,9,7,4,2,-1];for(let i=0;i<n;i++){const w=i*BT,q=L[i%8];bend([st(294,q-1),st(294,q),st(294,q)],BT*1.2,.09,'sine',w,5,6);tone(st(147,i%2?7:0),st(147,i%2?7:0),.10,.2,'triangle',w);hiss(5000,.035,.001,.04,1,w+BT/2)}}};
const CUE={
  pop(){tone(520,1500,.3,.06,'square');hiss(2600,.35,.001,.07,.7)},click(){hiss(5200,.22,.001,.02,3);hiss(3600,.18,.001,.03,3,.07)},plop(){bend([420,190,260],.16,.2,'sine');hiss(700,.12,.002,.06,.8)},splash(){hiss(1500,.32,.004,.35,.5);bend([300,520],.18,.12,'sine',.04)},buzz(){bend([150,190,160,210,140,180],1.3,.05,'sawtooth',0,16,24)},
  whoosh(){hiss(1200,.14,.12,.28,.7)},tada(){for(const[q,w]of[[0,0],[4,0],[7,0],[5,.14],[9,.14],[12,.14]])tone(st(392,q),st(392,q),.07,w?.6:.12,'sawtooth',w);hiss(5200,.09,.002,.5,.5,.14)},
  kiss(){bend([500,1100],.09,.12,'sine');hiss(2600,.09,.002,.05,2,.09)},yawn(){bend([240,420,330,170],1.0,.10,'triangle',0,6,5)},snore(){hiss(260,.22,.25,.45,2);bend([92,84,70],.7,.10,'sawtooth',0,7,24)},
  uhoh(){bend([330,330],.14,.10,'triangle');bend([247,240],.26,.10,'triangle',.2)},fall(){bend([1150,220],.48,.09,'sine',0,14,9)},thud(){tone(95,38,.7,.22,'sine');hiss(320,.26,.002,.14,.7);hiss(1500,.06,.01,.3,.5)},tap(){tone(130,60,.28,.09,'sine');hiss(500,.09,.002,.05)},
  hmph(){bend([190,150],.16,.14,'sawtooth');hiss(800,.06,.01,.1,1)},grumble(){for(let i=0;i<4;i++)bend([st(150,[3,0,5,-2][i]),st(140,[0,2,1,-4][i])],.11,.09,'sawtooth',i*.13)},waah(){bend([430,620,560,380],.95,.10,'sawtooth',0,26,6.5)},
  hmm(){bend([170,185,160],.42,.10,'triangle',0,3,5)},huh(){bend([200,360],.24,.12,'triangle')},bonk(){tone(880,520,.34,.10,'sine');tone(140,60,.4,.1,'sine')},yelp(){bend([620,1180,820],.24,.12,'triangle',0,22,16)},peek(){tone(523,523,.10,.08,'triangle');tone(698,698,.10,.10,'triangle',.11)},
  rain(){hiss(3400,.07,.3,2.2,.4)},zap(){hiss(1400,.32,.002,.5,.4);tone(80,34,.5,.4,'sine')},crack(){hiss(1500,.34,.001,.09,.9);tone(300,70,.5,.12,'square');tone(100,40,.6,.16,'sine')},
  smash(){hiss(1200,.5,.001,.2,.6);tone(260,45,.6,.2,'square');for(let i=0;i<7;i++){tone(1500+Math.random()*1800,700,.10,.07,'triangle',.05+i*.06);hiss(4200,.09,.001,.03,3,.05+i*.07)}},
  count(){for(const w of[0,.25,.5])tone(660,660,.10,.08,'square',w)},rocket(){hiss(420,.42,.25,1.6,.5);hiss(1100,.20,.35,1.4,.6);bend([60,90,150,230],1.7,.16,'sawtooth',0,10,31)},ding(){tone(1760,1760,.14,.55,'sine');tone(2640,2640,.07,.45,'sine',.02)},sputter(){for(let i=0;i<5;i++){hiss(500+90*i,.22,.004,.06,.8,i*.11);tone(120+20*i,60,.2,.06,'square',i*.11)}},
  boom(){hiss(260,.9,.004,.9,.5);hiss(1400,.4,.002,.35,.5);tone(110,28,.9,.7,'sine')},climb(){[0,2,4,7,5,9,12,16].forEach((q,i)=>tone(st(330,q),st(330,q),.08,.13,'triangle',i*.18))},coins(){for(let i=0;i<10;i++){const w=i*.13+Math.random()*.05;tone(1900+Math.random()*900,2300,.07,.09,'sine',w);tone(3100,3300,.03,.08,'sine',w+.02)}},
  splat(){hiss(700,.34,.002,.12,.7);bend([260,110],.14,.2,'sine')},windy(){for(let i=0;i<14;i++)hiss(3800-i*120,.08,.001,.02,4,i*(.07+i*.008))},shutter(){hiss(4200,.22,.001,.025,2);hiss(3000,.18,.001,.03,2,.07);tone(2400,2600,.03,.05,'sine',.02)},raspberry(){bend([150,210,130,190,110,150,90],1.6,.13,'sawtooth',0,46,38);hiss(900,.14,.02,1.5,.8)},
  up1(){[0,4,7].forEach((q,i)=>tone(st(523,q),st(523,q),.08,.09,'square',i*.06))},up2(){[2,6,9].forEach((q,i)=>tone(st(523,q),st(523,q),.08,.09,'square',i*.06))},up3(){[4,8,11,16,23].forEach((q,i)=>tone(st(523,q),st(523,q),.09,i===4?.45:.09,'square',i*.07))},hurt(){bend([420,160],.16,.10,'square')},over(){[7,4,2,-1,-5].forEach((q,i)=>tone(st(392,q),st(392,q-.3),.08,i===4?.5:.15,'square',i*.17))},
  poof(){hiss(600,.5,.01,.55,.5);tone(180,60,.3,.2,'sine')},creak(){bend([95,130,110,170,140,210],.85,.06,'sawtooth',0,12,23)},pour(){for(let i=0;i<9;i++)bend([500+i*45,620+i*45],.09,.05,'sine',i*.085);hiss(2200,.05,.05,.7,1)},slurp(){bend([300,720],.42,.05,'sawtooth',0,60,28);hiss(2600,.09,.1,.35,2)},fuse(){hiss(5200,.10,.03,.45,1.2)},bubbles(){for(let i=0;i<7;i++)bend([260+Math.random()*200,560+Math.random()*300],.08,.10,'sine',i*.12+Math.random()*.05)},crunch(){for(let i=0;i<3;i++)hiss(1900,.26,.001,.035,1.1,i*.06)},
  boing(){bend([210,330,250,300,270],1.0,.22,'triangle',0,120,13,1)},whistle(){[0,2,4,0,-3].forEach((q,i)=>bend([st(988,q-.4),st(988,q)],.2,.05,'sine',i*.21,7,6))},womp(){[0,-1,-2].forEach((q,i)=>bend([st(233,q),st(233,q-.3)],.3,.13,'sawtooth',i*.34,3,6));bend([st(233,-3),st(233,-3),st(233,-4.5)],.95,.14,'sawtooth',1.02,9,6)}};
return{wake,VO,
  // everything you hear, as a track for the replay video
  tap(){if(!a?.createMediaStreamDestination||a.state!=='running')return null;if(!cap){cap=a.createMediaStreamDestination();lim.connect(cap);mOut?.connect(cap)}return cap.stream},open(){if(gate)return;gate=true;if(a){fill();if(on)setTimeout(voices,1500)}},
  // ump('t21','n_chip') says one after the other. Anything that would come out too late is dropped
  ump(...L){this.umpIn(0,...L)},umpIn(w,...L){voices();L=L.filter(k=>VO[k]);if(!vBuf||!a||!on||deaf()||!L.length)return;const d=L.reduce((n,k)=>n+VO[k][1]+.05,0);let t=turn(w,w?2.6:1.3);if(t<0)return;floor=t+d;under(t,d);for(const k of L){speak(k,.95,t-a.currentTime,pa());t+=VO[k][1]+.05}},
  // one of a player's own lines. The kinds are listed at TK. talk() says a certain one, long() is how many seconds it takes, and last() waits until the umpire and everybody else are done
  line(who,k,v=.9,when=0){return say(who,k,{v,when})},talk(who,k,i,v=.9){return say(who,k,{v,i,wait:.5})},long:(who,k,i=0)=>TK[who]?.[k]?.[i]?.[1]||0,last(who,k,v=.95,when=0){return say(who,k,{v,when,wait:9})},// a scene with talking in it asks for this on every frame, so the music stays down from the first word to the last
  hold(...who){if(a&&on&&gain('talk')>.02&&who.some(canSay))holdTo=a.currentTime+.5},talking:()=>!!a&&a.state==='running'&&floor>a.currentTime-.1,unsaid,
  // the start of a match: he greets you by name, and you answer. It waits for the voices to arrive, but not once the ball is live
  hello(r,m,when=0){let n=0;clearInterval(hiT);hiT=setInterval(()=>{if(++n>28||n>2&&lvl==='live'){clearInterval(hiT);return}if(!a||[r,m].some(w=>TK[w]&&!canSay(w)))return;clearInterval(hiT);const w=Math.max(0,when-n*.25);if(r)say(r,'hi_'+m,{when:w,wait:5});say(m,'go',{when:w+.2,wait:9})},250)},
  // does this celebration or meltdown have words of its own?
  acts:(who,q)=>canSay(who)&&!!q?.some(c=>VCUE[c[1]]),
  voices,
  ready(){if(smp('ready',{v:.42}))return;[0,4,7,12].forEach((q,i)=>tone(st(659,q),st(659,q),.10,i===3?.5:.12,'triangle',i*.07));hiss(6200,.05,.02,.4,1,.2)},
  sig(who){if(smp('sig_'+who,{v:1}))return;({chip(){hiss(900,.5,.08,1.1,.4);hiss(2600,.25,.2,.9,.5);bend([180,420,260],.7,.12,'sine')},lobbo(){[0,4,7,11,14].forEach((q,i)=>tone(st(523,q),st(523,q),.09,.5,'sine',i*.09));bend([300,900],.7,.08,'sine')},nova(){for(const q of[0,4,7,12])tone(st(330,q),st(330,q),.07,.7,'sawtooth');hiss(5200,.12,.004,.8,.5);tone(120,45,.6,.2,'sine')},ace(){CUE.rocket()},hana(){for(const w of[0,.24])tone(150,62,.55,.14,'sine',w);[0,7,12].forEach((q,i)=>tone(st(440,q),st(440,q),.07,.8,'sine',.30+i*.10))},dasi(){[0,3,7,10,12,15,19,24].forEach((q,i)=>tone(st(330,q),st(330,q),.055,.18,'sawtooth',i*.06));hiss(5200,.10,.3,.4,.6)}})[who]?.()},
  // locked in: two heartbeats and a rise if it's you, a low growl if it's him
  lock(me){if(smp(me?'lock':'hislock',{v:.62}))return;tone(74,42,.6,.17,'sine');tone(68,40,.42,.17,'sine',.2);if(me){[0,7,12,19].forEach((q,i)=>tone(st(294,q),st(294,q),.075,i===3?.7:.16,'triangle',.42+i*.085));hiss(5200,.05,.25,.5,1,.42)}else{bend([110,92,78],.8,.12,'sawtooth',.4,4,9);tone(82,82,.10,.7,'triangle',.4)}},
  // the silly noises. The recorded ones win, and a tumble gets a laugh
  cue(k,who){const s=VCUE[k];if(s&&canSay(who)){say(who,s[0],{i:s[1],v:.9,wait:.5});if(k==='fall')smp('t_fall',{v:.7})||as('fun',()=>CUE.fall())}else if(smp('t_'+k,{v:1})||k==='over'&&smp('over',{v:.5})||k==='whistle'&&smp('whistle',{v:.3}));else if(k in NEWCUE?smp(NEWCUE[k][0],{v:NEWCUE[k][1]}):false);else CUE[k]?.();if((k==='fall'||k==='yelp'||k==='splat')&&Math.random()<.7)smp('laugh',{v:.26,when:.45});if(k==='smash')smp('gasp',{v:.42,when:.05})},
  // any of the recorded moments by name: 'trophy', 'late', 'star2'
  play(k,o){return smp(k,{v:.6,...o})},
  music(v){mOn=v;if(v)songs();else for(const k in th)halt_(th[k]);if(v){said='';level(lvl)}},level,song:lead,
  // who is on court, so their music is ready, and where
  cast(...L){cast=[...new Set(L.map(song))];talkers=[...new Set(L)].filter(w=>TK[w]);if(a&&gate)folk();songs();if(!cur||!cast.includes(cur))lead(cast[0]);setTimeout(trim,4000)},place(c){court=c;ground();crowdLevel()},
  // n shots into the rally: the music and the crowd build from the fourth
  rally(n){const v=Math.max(0,Math.min(5,n-3));if(v!==long){long=v;level(lvl)}},
  // for the tests: is the music really going, and did the voices arrive?
  now:()=>({ctx:a?.state||'none',music:!!th[cur]?.beat?.src,level:lvl,loud:+(th[cur]?.beat?.g?.gain.value||0).toFixed(3),song:cur,layers:STEM.filter(s=>th[cur]?.[s]?.src),ready:Object.keys(th),court:bed?bedOf:'',packs:Object.keys(PACK).filter(n=>PACK[n].buf),voices:!!vBuf}),
  /* The sound for a video, all of it at once instead of as it happens. For a moment every noise is pointed at a silent mixer whose clock says whatever time is wanted, then everything goes back.
     L: [when, what to play], in order. quietFrom/quietTo: a dance has its own tune, so the music steps aside */
  mix(len,rate,L,quietFrom,quietTo){
    const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!a||!OC)return Promise.resolve(null);const oc=new OC(2,Math.ceil(len*rate),rate),was=[a,master,bus,show,showEnd,uBus,oohAt,lanes,busy,floor,said_,mDuck,puffAt_];let vt=0;
    const mk=k=>(...q)=>oc[k](...q),fake={get currentTime(){return vt},sampleRate:rate,destination:oc.destination,state:'running'};for(const k of['createGain','createOscillator','createBiquadFilter','createBufferSource','createDelay'])fake[k]=mk(k);
    try{a=fake;bus=show=uBus=null;oohAt=floor=puffAt_=0;busy={};said_=[];mDuck=oc.createGain();const out=oc.createGain();out.gain.setValueAtTime(1,Math.max(0,len-.35));out.gain.linearRampToValueAtTime(0,len);out.connect(oc.destination);fake.destination=out;master=oc.createGain();master.gain.value=on?.9:0;master.connect(out);lanes={};
      const loop=(b,from,to,v)=>{const s=oc.createBufferSource(),g=oc.createGain();s.buffer=b;s.loop=true;s.loopStart=from;s.loopEnd=to;g.gain.setValueAtTime(v,0);s.connect(g);s.start(0,from);return g};
      if(bed?.buffer)loop(bed.buffer,.3,20.3,.10).connect(lane('crowd'));
      if(mOn)['beat','tune'].forEach((k,i)=>{const b=th[cur]?.[k]?.buf,V=LV.show[i]*gain('music')*(TRIM[cur]||1);if(!b)return;const v=loop(b,.4,.4+LOOP,V);if(quietTo>quietFrom){v.gain.setTargetAtTime(0,quietFrom,.05);v.gain.setTargetAtTime(V,quietTo,.35)}v.connect(mDuck)});mDuck.connect(out);
      for(const[t,play]of L){vt=Math.max(0,t);try{play()}catch(e){console.warn(e)}}
    }finally{[a,master,bus,show,showEnd,uBus,oohAt,lanes,busy,floor,said_,mDuck,puffAt_]=was}
    return new Promise((y,n)=>{oc.oncomplete=e=>y(e.renderedBuffer);const p=oc.startRendering();p?.then?.(y,n)})},
  get dozing(){return a?.state==='suspended'},
  // back from the background the phone sometimes says no the first time, so it keeps asking for a few seconds
  sleep(v){if(!a)return;clearTimeout(nudge_);if(v)return a.suspend?.();let n=0;const go=()=>{if(a.state==='running'||document.hidden)return;a.resume?.()?.catch?.(()=>{});if(n++<12)nudge_=setTimeout(go,120+90*n)};go()},
  // while the opening film plays the game itself keeps quiet. secs is how long it takes to come back up
  // the opening film has its own sound, which goes straight out while the game is silent. start(clock) waits until the phone lets sound through, and joins in where the film is by then
  get awake(){return a?.state==='running'},
  film(b){wake();if(!a)return Promise.resolve(null);return dec(b,44100,2).then(buf=>{let s=null,g=null,live=0;const stop=(secs=.1)=>{live++;if(s){const q=s,t=a.currentTime;g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+secs);setTimeout(()=>{try{q.stop()}catch{}},secs*1000+60);s=null}};
    return{stop,start(at){stop(.02);const me=live,go=()=>{if(me!==live)return;if(a.state!=='running'){a.resume?.()?.catch?.(()=>{});return setTimeout(go,50)}const t=at();if(t>buf.duration-.3)return;s=a.createBufferSource();s.buffer=buf;g=a.createGain();s.connect(g).connect(a.destination);s.start(a.currentTime+.01,t+.01)};go()}}})},
  veil(v,secs=.8){veil=v?0:1;if(!a)return;const t=a.currentTime;for(const[g,x]of[[master,on?.9:0],[mOut,gain('music')]])if(g){g.gain.cancelScheduledValues(t);if(v)g.gain.setValueAtTime(0,t);else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(x,t+secs)}}},
  // starts a dance tune of so many seconds. quiet() ends it if you skip ahead
  tune(k,secs){if(!a||!on||!TUNE[k])return;this.quiet();show=a.createGain();show.gain.value=TUNEV;show.connect(lane('music'));showEnd=a.currentTime+secs+.2;bus=show;try{const q=AT['d_'+k]?'d_'+k:'t_'+k,n=AT[q]?.[1];if(n&&PACK.more.buf){for(let t=0;t<secs;t+=n)smp(q,{when:t,to:Math.min(n,secs-t+.1)});show.gain.setTargetAtTime(0,a.currentTime+secs-.12,.06);for(const o of said_)if(o.t+o.d>a.currentTime)hushTune(o.t,o.d)}else TUNE[k](Math.round(secs/BT))}finally{bus=null}},
  quiet(){if(show){const s=show;show=null;s.gain.setTargetAtTime(0,a.currentTime,.05);setTimeout(()=>s.disconnect(),500)}},
  // the faders. mix({music:40}) sets some of them, mix() reads them, and peaks() says how loud each one is right now for the little lights
  desk:DESK,NORMAL,mixer(o){if(o){vols={...o};if(a){for(const c in lanes)lanes[c].gain.setTargetAtTime(gain(c),a.currentTime,.02);mOut?.gain.setTargetAtTime(gain('music')*veil,a.currentTime,.02)}}return Object.fromEntries(DESK.map(c=>[c,vols[c]??NORMAL]))},
  peaks(){if(!a)return{};if(!meters){meters={};for(const c of DESK){const n=meters[c]=a.createAnalyser();n.fftSize=512;lane(c).connect(n)}}if(mOut&&!meters.on){mOut.connect(meters.music);meters.on=1}const d=new Uint8Array(512),r={};for(const c of DESK){meters[c].getByteTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v-128));r[c]=m/128}return r},
  set(v){on=v;if(master)master.gain.value=v?.9*veil:0},
  // o: s the spin, q how good it was (0 weak to 3 great), k the kind of shot, x where, far if he hit it, n great shots in a row
  hit(o=1){if(typeof o==='number')o={s:'flat',q:o>1.5?3:2,far:o===1?1:0};const{s='flat',q=2,k='',x=0,far=0,n=0,mute=0}=o,v=(far?.40:.86)*(k==='serve'||k==='smash'?1.04:1);if(!mute&&!bus)give(far);
    const w=q&&(k==='serve'||k==='smash'&&q>1||k==='drop'||k==='lob')?k:k==='volley'&&(q===1||q===2)?(s==='slice'?'vols':'volf'):s+q;
    if(!smp(w,{v,x,far})){const p=far?.95:1+q*.12;as('ball',()=>{tone(420*p,150,.42,.09);hiss(1900*p,.22,.002,.05,1.2)});return}
    if(w==='serve'&&s!=='flat')smp(s+'1',{v:v*.4,x,far});
    if(q===3&&!far&&!mute)smp('ring',{v:.30,x:x*.5,rate:Math.pow(2,[0,2,4,7,9,12,14,16][Math.min(7,n)]/12),when:.012})},
  // the swing and the first of the brush, timed to end as the ball meets the strings. left is the seconds until it does
  lead({s='flat',k='',x=0,left=.12}={}){const w=k==='serve'||k==='smash'||k==='drop'||k==='lob'?k:s+'2',L=KIND[w];if(L)smp(L[0]+'<',{v:.8,x,from:Math.max(0,.12-left),when:Math.max(0,left-.12)})},
  bounce(g='hard',far=0,x=0,v=1){smp('b_'+g,{v:(far?.24:.44)*v,far,x})||as('ball',()=>{tone(210,90,.24*v,.09,'sine');hiss(700,.07,.002,.05)})},
  // a shoe coming down. i is the effort: 0 a shuffle, 1 a sprint. Soft and muffled, a little louder and clearer the harder he runs
  step(g='hard',far=0,x=0,i=0){const v=(far?.4:1)*(.02+.10*i*i)*(FEET[g]||1);if(v>.006)smp('f_'+g,{v,far,x,dull:650+850*i})},
  // shoes: a long scrape on clay and sand, a squeak on a hard court. far is the player at the other end, i the speed he came in with
  slide(g='hard',far=0,x=0,i=.5){if(smp('s_'+g,{v:(far?.4:1)*(.035+.075*i)*(SKID[g]||1),far,x,dull:1200+900*i}))return;const v=far?.4:1;as('feet',()=>{if(g==='clay'||g==='sand'){hiss(950,.13*v,.05,.34,.7);hiss(2600,.05*v,.06,.26,.9)}else{hiss(1500,.05*v,.03,.24,1.1);tone(1180,760,.035*v,.20,'triangle')}})},
  frame(far=0){smp('frame',{v:.72,far})||as('ball',()=>{tone(1500,700,.22,.1,'square');tone(2400,1300,.12,.14);hiss(3000,.2,.001,.05,2)})},
  net(){smp('net',{v:.72})||as('ball',()=>{hiss(900,.26,.004,.22,.6);tone(120,60,.2,.14,'sine')})},
  cord(){smp('cord',{v:.66})||as('ball',()=>{tone(980,430,.30,.07,'square');tone(330,150,.35,.12,'sine');hiss(1500,.22,.002,.10,1.1)})},
  beat(){if(smp('m_beat'))return;tone(72,42,.5,.16,'sine');tone(66,40,.34,.16,'sine',.2)},
  // the finish of a point: everybody holds their breath
  hush(v){low=v;if(!a)return;amb.gain.setTargetAtTime(bed?0:v?.004:.018,a.currentTime,.12);crowdLevel()},
  // you won it. big: 1 a point, 1.4 a match point, 1.6 a cup. n: how long the rally was
  cheer(big=1,n=0){const[y,c,w]=fans(),v=big*(.8+.05*Math.min(8,n));if(!PACK.crowd.buf||!on){as('crowd',()=>{hiss(1100,.17*big,.16,1.5,.45);hiss(2300,.08*big,.22,1.2,.6);for(let i=0;i<14*big;i++)hiss(1700+Math.random()*900,.06*big,.002,.035,2,.12+Math.random()*1.2)});return}
    smp(big>=1.4||n>=9?'roar':'yell',{v:.36*y*v});smp(big>=1.4?'ovation':'clap',{v:.52*c*v,when:.12});if(Math.random()<w*(big>1.2?1.6:1))smp('whistle',{v:.16*v,when:.3+Math.random()*.7,x:Math.random()*8-4})},
  // he won it. good: he hit a real winner, so there's polite applause under the sigh
  groan(good){const[y,c]=fans();if(!smp('aww',{v:.30*(.45+.55*y)})){as('crowd',()=>{hiss(420,.15,.14,.9,.9);tone(230,150,.05,.7,'sawtooth')});return}if(good)smp('soft',{v:.5*c,when:.35})},
  ooh(v=1){if(!a||a.currentTime<oohAt)return;oohAt=a.currentTime+(v<.6?9:3);smp('ooh',{v:.30*v*(.5+.5*fans()[0])})},gasp(v=1){smp('gasp',{v:.40*v})},
  // out of breath, late in a long rally
  puff(v=1,far=0,who=''){if(canSay(who)){if(a.currentTime>puffAt_&&say(who,'p',{v:.5*Math.min(1.3,v),when:.4,wait:0}))puffAt_=a.currentTime+14;return}smp('puff',{v:(far?.05:.13)*v,far,when:.28,dull:2400})},
  // the star shot comes down
  land(who){smp('l_'+who,{v:.62})},
  sweet(){if(smp('m_sweet'))return;tone(1320,1760,.09,.12,'sine',.01);tone(880,1180,.07,.1,'sine')},
  go(){if(smp('m_go'))return;tone(988,1480,.1,.09,'sine')},
  tick(){if(smp('m_tick'))return;tone(880,660,.06,.05,'sine')}};
})();
