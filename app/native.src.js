// the few things only the phone itself can do: taps you can feel, the share sheet, a daily reminder, Game Center, and the one purchase
import{Capacitor}from'@capacitor/core';
import{Haptics,ImpactStyle}from'@capacitor/haptics';
import{Share}from'@capacitor/share';
import{StatusBar,Style}from'@capacitor/status-bar';
import{LocalNotifications}from'@capacitor/local-notifications';
import{GameCenter}from'swing-theory-game-center';
import{Store}from'swing-theory-store';
import{App}from'@capacitor/app';
if(Capacitor.isNativePlatform()){
  document.documentElement.classList.add('native');
  StatusBar.setStyle({style:Style.Dark}).catch(()=>{});
  const get=k=>{try{return JSON.parse(localStorage[k]||'null')}catch{return null}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}},IDS=Array.from({length:14},(_,i)=>({id:1000+i}));
  // the full game: one product, the same name in both stores. until is the end of March 11, 2027 everywhere in the US
  const FULL={id:'app.swingtheory.tennis.full',until:Date.UTC(2027,2,12,12)/1000},apple=Capacitor.getPlatform()==='ios';
  window.Native={
    store:{state:()=>Store.state(FULL),buy:()=>Store.buy(FULL),restore:()=>Store.restore(FULL),review:()=>Store.review(),changed:f=>Store.addListener('changed',f)},
    // a list means a big hit, a single number is a light tick
    buzz(p){Haptics.impact({style:Array.isArray(p)?ImpactStyle.Heavy:p>9?ImpactStyle.Medium:ImpactStyle.Light}).catch(()=>{})},
    share:t=>Share.share({text:t}).catch(e=>{if(!/cancel/i.test(String(e?.message||e)))throw e}),
    // days: [{at,title,body}], one for each day ahead. An empty list turns it off. ask: only when somebody has just tapped the button
    async remind(days,ask){
      if(days.length){let p=(await LocalNotifications.checkPermissions()).display;if(p!=='granted'&&ask)p=(await LocalNotifications.requestPermissions()).display;if(p!=='granted')return false}
      await LocalNotifications.cancel({notifications:IDS}).catch(()=>{});
      if(days.length)await LocalNotifications.schedule({notifications:days.slice(0,14).map((d,i)=>({id:1000+i,title:d.title,body:d.body,schedule:{at:new Date(d.at)}}))});return true},
    // q: {level, shot, ids}. Apple asks people to sign in the first time, so that waits until they've finished a match
    async games(q){if(!apple)return;try{const{on}=await GameCenter.signIn();put('gc',!!on);if(!on)return;
      if(q.level>0)await GameCenter.score({board:'level',value:Math.round(q.level*10)});if(q.shot!=null)await GameCenter.score({board:'today',value:Math.round(q.shot)});
      const had=get('gcWon')||[],ids=(q.ids||[]).filter(i=>!had.includes(i));if(ids.length&&(await GameCenter.award({ids})).sent)put('gcWon',[...had,...ids])}catch{}},
    boards:apple&&(async()=>{const{on}=await GameCenter.signIn();put('gc',!!on);return on&&(await GameCenter.show()).shown})};
  // the back button on Android closes a window first, then goes home, then leaves
  if(!apple)App.addListener('backButton',()=>{const d=document.querySelector('dialog[open]'),h=document.getElementById('home');if(d)d.close();else if(h&&!h.hidden)h.click();else App.exitApp()});
  if(apple&&get('gc'))GameCenter.signIn().catch(()=>{});
}
