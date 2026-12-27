// the few things only the phone itself can do: taps you can feel, the share sheet, a daily reminder, and Game Center
import{Capacitor}from'@capacitor/core';
import{Haptics,ImpactStyle}from'@capacitor/haptics';
import{Share}from'@capacitor/share';
import{StatusBar,Style}from'@capacitor/status-bar';
import{LocalNotifications}from'@capacitor/local-notifications';
import{GameCenter}from'swing-theory-game-center';
if(Capacitor.isNativePlatform()){
  StatusBar.setStyle({style:Style.Dark}).catch(()=>{});
  const get=k=>{try{return JSON.parse(localStorage[k]||'null')}catch{return null}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}},IDS=Array.from({length:14},(_,i)=>({id:1000+i}));
  window.Native={
    // a list means a big hit, a single number is a light tick
    buzz(p){Haptics.impact({style:Array.isArray(p)?ImpactStyle.Heavy:p>9?ImpactStyle.Medium:ImpactStyle.Light}).catch(()=>{})},
    share:t=>Share.share({text:t}).catch(e=>{if(!/cancel/i.test(String(e?.message||e)))throw e}),
    // days: [{at,title,body}], one for each day ahead. An empty list turns it off. ask: only when somebody has just tapped the button
    async remind(days,ask){
      if(days.length){let p=(await LocalNotifications.checkPermissions()).display;if(p!=='granted'&&ask)p=(await LocalNotifications.requestPermissions()).display;if(p!=='granted')return false}
      await LocalNotifications.cancel({notifications:IDS}).catch(()=>{});
      if(days.length)await LocalNotifications.schedule({notifications:days.slice(0,14).map((d,i)=>({id:1000+i,title:d.title,body:d.body,schedule:{at:new Date(d.at)}}))});return true},
    // q: {level, shot, ids}. Apple asks people to sign in the first time, so that waits until they've finished a match
    async games(q){try{const{on}=await GameCenter.signIn();put('gc',!!on);if(!on)return;
      if(q.level>0)await GameCenter.score({board:'level',value:Math.round(q.level*10)});if(q.shot!=null)await GameCenter.score({board:'today',value:Math.round(q.shot)});
      const had=get('gcWon')||[],ids=(q.ids||[]).filter(i=>!had.includes(i));if(ids.length&&(await GameCenter.award({ids})).sent)put('gcWon',[...had,...ids])}catch{}},
    async boards(){const{on}=await GameCenter.signIn();put('gc',!!on);return on&&(await GameCenter.show()).shown}};
  if(get('gc'))GameCenter.signIn().catch(()=>{});
}
