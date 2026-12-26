// the few things only the phone itself can do: real taps you can feel, and the share sheet
import{Capacitor}from'@capacitor/core';
import{Haptics,ImpactStyle}from'@capacitor/haptics';
import{Share}from'@capacitor/share';
import{StatusBar,Style}from'@capacitor/status-bar';
if(Capacitor.isNativePlatform()){
  StatusBar.setStyle({style:Style.Dark}).catch(()=>{});
  window.Native={
    // a list means a big hit, a single number is a light tick
    buzz(p){Haptics.impact({style:Array.isArray(p)?ImpactStyle.Heavy:p>9?ImpactStyle.Medium:ImpactStyle.Light}).catch(()=>{})},
    share:t=>Share.share({text:t}).catch(e=>{if(!/cancel/i.test(String(e?.message||e)))throw e})};
}
