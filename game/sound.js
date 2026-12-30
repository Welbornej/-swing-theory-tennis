// All sound is made on the spot: no audio files.
const Snd=(()=>{
let cap=null,a,master,noise,amb,on=true,bus=null,show=null,showEnd=0,mOn=true,mBuf=null,mSrc=null,mGain=null,mFilt=null,mLoad=false,mWant='menu',mNow='',dBuf=null,dSrc=null,dGain=null,vBuf=null,vTry=0,uFree=0,uBus=null;
// where each spoken line sits in voices.mp3: start and length in seconds
const VO=/*VO*/{};
// decodes at a lower rate where it can, which keeps phones from running out of memory
const dec=(b,rate,ch)=>{let c=a;try{c=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(ch,1,rate)}catch{}return new Promise((y,n)=>{const p=c.decodeAudioData(b,y,n);p?.catch?.(()=>{})})};
// The iPhone app hands over its own mp3 files with no status at all (0, not 200), so what counts is whether the file is really there.
// If it came back empty, asking for it as a range gets a proper answer
const grab=async f=>{for(const o of[{},{headers:{Range:'bytes=0-'}}])try{const r=await fetch(f,o);if(r.ok||!r.status){const b=await r.arrayBuffer();if(b.byteLength>999)return b}}catch{}throw Error(f)};
// a guest in your ears: other people's music keeps playing, and the silent switch works
function wake(){try{if(!a){if(navigator.audioSession)navigator.audioSession.type='ambient';a=new(window.AudioContext||window.webkitAudioContext)();master=a.createGain();master.gain.value=on?.9:0;master.connect(a.destination);noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=noise;s.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.5;amb=a.createGain();amb.gain.value=.018;s.connect(f).connect(amb).connect(master);s.start()}a.resume?.();startMusic();if(on)setTimeout(voices,900)}catch{}}
// the background tune is one file, fetched once the first tap allows sound. It repeats from inside the file so the join is exact
const LOOP=32*4*60/124,LV={menu:[.115,16000,0],play:[.058,3000,0],big:[.052,5200,.082],tense:[.02,700,.012],off:[0,2600,0]};
// two tracks cut to the same length and started on the same tick: the surf tune, and a dance beat that joins on big points
function voiceOf(buf,v0,rate){const q=a.createGain(),f=a.createBiquadFilter(),s=a.createBufferSource();q.gain.value=v0;f.type='lowpass';f.frequency.value=16000;f.Q.value=.3;s.buffer=buf;s.loop=true;s.loopStart=.4;s.loopEnd=.4+LOOP;s.connect(f).connect(q).connect(a.destination);if(cap)q.connect(cap);return[s,q,f]}
// music and voices wait until the court is in, so they never slow down the first point
let gate=typeof LAB!=='undefined'&&LAB,t0=0;function startMusic(){if(!a||!mOn||mSrc||mLoad||!gate)return;const play=()=>{if(!mOn||mSrc)return;[mSrc,mGain,mFilt]=voiceOf(mBuf,0);t0=a.currentTime+.02;mSrc.start(t0,.4);mNow='';dance();setLevel(mWant)};if(mBuf)return play();mLoad=true;grab('music.mp3').then(b=>dec(b,44100,2)).then(b=>{mBuf=b;mLoad=false;play();return grab('dance.mp3').then(b=>dec(b,32000,2)).then(b=>{dBuf=b;dance()})}).catch(()=>{if(!mBuf)setTimeout(()=>{mLoad=false},15000)})}
function dance(){if(!dBuf||!mSrc||dSrc)return;[dSrc,dGain]=voiceOf(dBuf,0);const w=a.currentTime+.05;dSrc.start(w,.4+(w-t0)%LOOP);mNow='';setLevel(mWant)}
function stopMusic(){if(!mSrc)return;for(const[s,q]of[[mSrc,mGain],[dSrc,dGain]])if(s){q.gain.setTargetAtTime(0,a.currentTime,.08);setTimeout(()=>{try{s.stop()}catch{}q.disconnect()},500)}mSrc=dSrc=null}
function setLevel(k){mWant=k;if(!mSrc)return;if(show&&a.currentTime<showEnd)k='off';if(k===mNow)return;mNow=k;const[v,f,d]=LV[k]||LV.play;mGain.gain.setTargetAtTime(v,a.currentTime,k==='off'?.05:.35);mFilt.frequency.setTargetAtTime(f,a.currentTime,.25);dGain?.gain.setTargetAtTime(d,a.currentTime,k==='off'?.05:d?.5:.25)}
// spoken lines. The umpire comes through an old loudspeaker, one line at a time
function voices(){if(vBuf||vTry||!a||!gate)return;vTry=1;grab('voices.mp3').then(b=>dec(b,24000,1)).then(b=>{vBuf=b}).catch(()=>{setTimeout(()=>{vTry=0},20000)})}
function speak(k,v,when,out){const q=VO[k];if(!q||!vBuf||!a||!on)return 0;const t=Math.max(a.currentTime+when,a.currentTime),s=a.createBufferSource(),g=a.createGain();s.buffer=vBuf;g.gain.value=v;s.connect(g).connect(out||master);s.start(t,q[0],q[1]+.05);return q[1]}
function pa(){if(uBus)return uBus;const i=a.createGain(),h=a.createBiquadFilter(),l=a.createBiquadFilter(),d=a.createDelay(.3),e=a.createGain();h.type='highpass';h.frequency.value=380;l.type='lowpass';l.frequency.value=3900;d.delayTime.value=.13;e.gain.value=.17;i.connect(h).connect(l).connect(master);l.connect(d).connect(e).connect(master);return uBus=i}
const env=(g,t,v,at,dec)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dec)};
function tone(f0,f1,v,dec,type='triangle',when=0){if(!a||!on)return;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dec);env(g,t,v,.004,dec);o.connect(g).connect(bus||master);o.start(t);o.stop(t+dec+.05)}
function hiss(freq,v,at,dec,q=.8,when=0){if(!a||!on)return;const t=a.currentTime+when,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;env(g,t,v,at,dec);s.connect(f).connect(g).connect(bus||master);s.start(t,Math.random());s.stop(t+at+dec+.05)}
// a voice that bends and wobbles, for the silly noises
function bend(fs,dur,v,type='triangle',when=0,wob=0,hz=6,cut=0){if(!a||!on)return;const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;fs.forEach((f,i)=>i?o.frequency.linearRampToValueAtTime(f,t+dur*i/(fs.length-1)):o.frequency.setValueAtTime(f,t));
  if(wob){const l=a.createOscillator(),q=a.createGain();l.frequency.value=hz;q.gain.setValueAtTime(wob,t);if(cut)q.gain.exponentialRampToValueAtTime(1,t+dur);l.connect(q).connect(o.frequency);l.start(t);l.stop(t+dur+.05)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.04,dur*.2));g.gain.setValueAtTime(v,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(bus||master);o.start(t);o.stop(t+dur+.05)}
const st=(b,n)=>b*Math.pow(2,n/12),BT=1/2.2;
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
  tap(){if(!a?.createMediaStreamDestination||a.state!=='running')return null;if(!cap){cap=a.createMediaStreamDestination();master.connect(cap);mGain?.connect(cap);dGain?.connect(cap)}return cap.stream},open(){if(gate)return;gate=true;if(a){startMusic();if(on)setTimeout(voices,1500)}},
  // ump('t21','n_chip') says one after the other. Anything that would come out too late is dropped
  ump(...L){this.umpIn(0,...L)},umpIn(w,...L){voices();if(!vBuf||!a||!on)return;let t=Math.max(a.currentTime+w,uFree);if(t-a.currentTime>w+1.6)return;for(const k of L)if(VO[k]){speak(k,.95,t-a.currentTime,pa());t+=VO[k][1]+.05}uFree=t+.1},
  // one of a player's own lines: w won, l lost, g grunt, x special, h laugh, go hello
  line(who,k,v=.9,when=0){voices();const L=Object.keys(VO).filter(q=>q.replace(/\d+$/,'')===who+'_'+k);if(L.length)speak(L[Math.floor(Math.random()*L.length)],v,when)},
  voices,
  ready(){[0,4,7,12].forEach((q,i)=>tone(st(659,q),st(659,q),.10,i===3?.5:.12,'triangle',i*.07));hiss(6200,.05,.02,.4,1,.2)},
  sig(who){({chip(){hiss(900,.5,.08,1.1,.4);hiss(2600,.25,.2,.9,.5);bend([180,420,260],.7,.12,'sine')},lobbo(){[0,4,7,11,14].forEach((q,i)=>tone(st(523,q),st(523,q),.09,.5,'sine',i*.09));bend([300,900],.7,.08,'sine')},nova(){for(const q of[0,4,7,12])tone(st(330,q),st(330,q),.07,.7,'sawtooth');hiss(5200,.12,.004,.8,.5);tone(120,45,.6,.2,'sine')},ace(){CUE.rocket()}})[who]?.()},
  // locked in: two heartbeats and a rise if it's you, a low growl if it's him
  lock(me){tone(74,42,.6,.17,'sine');tone(68,40,.42,.17,'sine',.2);if(me){[0,7,12,19].forEach((q,i)=>tone(st(294,q),st(294,q),.075,i===3?.7:.16,'triangle',.42+i*.085));hiss(5200,.05,.25,.5,1,.42)}else{bend([110,92,78],.8,.12,'sawtooth',.4,4,9);tone(82,82,.10,.7,'triangle',.4)}},
  cue(k){CUE[k]?.()},
  music(v){mOn=v;v?startMusic():stopMusic()},level(k){setLevel(k)},
  // for the tests: is the music really going, and did the voices arrive?
  now:()=>({ctx:a?.state||'none',music:!!mSrc,level:mNow,loud:+(mGain?.gain.value||0).toFixed(3),dance:!!dSrc,voices:!!vBuf}),
  /* The sound for a video, all of it at once instead of as it happens. For a moment every noise is pointed at a silent mixer whose clock says whatever time is wanted, then everything goes back.
     L: [when, what to play], in order. quietFrom/quietTo: a dance has its own tune, so the music steps aside */
  mix(len,rate,L,quietFrom,quietTo){
    const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!a||!OC)return Promise.resolve(null);const oc=new OC(2,Math.ceil(len*rate),rate),was=[a,master,bus,show,showEnd,uFree,uBus];let vt=0;
    const mk=k=>(...q)=>oc[k](...q),fake={get currentTime(){return vt},sampleRate:rate,destination:oc.destination,state:'running'};for(const k of['createGain','createOscillator','createBiquadFilter','createBufferSource','createDelay'])fake[k]=mk(k);
    try{a=fake;bus=show=uBus=null;uFree=0;const out=oc.createGain();out.gain.setValueAtTime(1,Math.max(0,len-.35));out.gain.linearRampToValueAtTime(0,len);out.connect(oc.destination);fake.destination=out;master=oc.createGain();master.gain.value=on?.9:0;master.connect(out);
      const s=oc.createBufferSource(),f=oc.createBiquadFilter(),g=oc.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.5;g.gain.value=.018;s.connect(f).connect(g).connect(master);s.start();
      if(mBuf&&mOn){const m=oc.createBufferSource(),q=oc.createBiquadFilter(),v=oc.createGain();m.buffer=mBuf;m.loop=true;m.loopStart=.4;m.loopEnd=.4+LOOP;q.type='lowpass';q.frequency.value=LV.play[1];v.gain.setValueAtTime(LV.play[0],0);if(quietTo>quietFrom){v.gain.setTargetAtTime(0,quietFrom,.05);v.gain.setTargetAtTime(LV.play[0],quietTo,.35)}m.connect(q).connect(v).connect(out);m.start(0,.4)}
      for(const[t,play]of L){vt=Math.max(0,t);try{play()}catch(e){console.warn(e)}}
    }finally{[a,master,bus,show,showEnd,uFree,uBus]=was}
    return new Promise((y,n)=>{oc.oncomplete=e=>y(e.renderedBuffer);const p=oc.startRendering();p?.then?.(y,n)})},
  sleep(v){if(a)v?a.suspend?.():a.resume?.()},
  // starts a dance tune of so many seconds. quiet() ends it if you skip ahead
  tune(k,secs){if(!a||!on||!TUNE[k])return;this.quiet();show=a.createGain();show.gain.value=.85;show.connect(master);showEnd=a.currentTime+secs+.2;bus=show;try{TUNE[k](Math.round(secs/BT))}finally{bus=null}},
  quiet(){if(show){const s=show;show=null;s.gain.setTargetAtTime(0,a.currentTime,.05);setTimeout(()=>s.disconnect(),500)}},
  set(v){on=v;if(master)master.gain.value=v?.9:0},
  hit(p=1){tone(420*p,150,.42,.09);hiss(1900*p,.22,.002,.05,1.2)},
  bounce(){tone(210,90,.24,.09,'sine');hiss(700,.07,.002,.05)},
  // shoes: a dry scrape on clay, a squeak on a hard court. far is the player at the other end
  slide(clay,far){const v=far?.4:1;if(clay){hiss(950,.13*v,.05,.34,.7);hiss(2600,.05*v,.06,.26,.9)}else{hiss(1500,.05*v,.03,.24,1.1);tone(1180,760,.035*v,.20,'triangle')}},
  frame(){tone(1500,700,.22,.1,'square');tone(2400,1300,.12,.14);hiss(3000,.2,.001,.05,2)},
  net(){hiss(900,.26,.004,.22,.6);tone(120,60,.2,.14,'sine')},
  cord(){tone(980,430,.30,.07,'square');tone(330,150,.35,.12,'sine');hiss(1500,.22,.002,.10,1.1)},
  beat(){tone(72,42,.5,.16,'sine');tone(66,40,.34,.16,'sine',.2)},
  hush(v){if(amb)amb.gain.setTargetAtTime(v?.004:.018,a.currentTime,.12)},
  cheer(big=1){hiss(1100,.17*big,.16,1.5,.45);hiss(2300,.08*big,.22,1.2,.6);for(let i=0;i<14*big;i++)hiss(1700+Math.random()*900,.06*big,.002,.035,2,.12+Math.random()*1.2)},
  groan(){hiss(420,.15,.14,.9,.9);tone(230,150,.05,.7,'sawtooth')},
  sweet(){tone(1320,1760,.09,.12,'sine',.01);tone(880,1180,.07,.1,'sine')},
  go(){tone(988,1480,.1,.09,'sine')},
  tick(){tone(880,660,.06,.05,'sine')}};
})();
