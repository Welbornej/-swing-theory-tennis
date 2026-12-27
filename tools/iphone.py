# puts our settings, icon and opening screen into the iPhone project. Safe to run again after "cap add ios"
import json,os,plistlib,shutil
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));I=B+'/app/ios/App';S=json.load(open(B+'/settings.json'))
p=I+'/App/Info.plist';d=plistlib.load(open(p,'rb'));d.update({'CFBundleDisplayName':S['short'],'ITSAppUsesNonExemptEncryption':False,'NSPhotoLibraryAddUsageDescription':'Saves the replay videos you choose to keep.','UIRequiredDeviceCapabilities':['arm64'],'UISupportedInterfaceOrientations':['UIInterfaceOrientationPortrait'],'UIRequiresFullScreen':True,'LSApplicationCategoryType':'public.app-category.sports-games'});d.pop('UISupportedInterfaceOrientations~ipad',None);plistlib.dump(d,open(p,'wb'),sort_keys=False)
# what Apple calls a privacy manifest: a first name, a player id and how you play. Nothing is used for tracking
k=lambda t:{'NSPrivacyCollectedDataType':'NSPrivacyCollectedDataType'+t,'NSPrivacyCollectedDataTypeLinked':True,'NSPrivacyCollectedDataTypeTracking':False,'NSPrivacyCollectedDataTypePurposes':['NSPrivacyCollectedDataTypePurposeAppFunctionality','NSPrivacyCollectedDataTypePurposeAnalytics']}
plistlib.dump({'NSPrivacyTracking':False,'NSPrivacyTrackingDomains':[],'NSPrivacyCollectedDataTypes':[k('Name'),k('UserID'),k('GameplayContent'),k('ProductInteraction')],'NSPrivacyAccessedAPITypes':[]},open(I+'/App/PrivacyInfo.xcprivacy','wb'),sort_keys=False)
x=I+'/App.xcodeproj/project.pbxproj';s=open(x).read().replace('TARGETED_DEVICE_FAMILY = "1,2";','TARGETED_DEVICE_FAMILY = 1;')
# the manifest has to be listed in four places: as a file, in its group, as something to copy, and in the copy step
if 'PrivacyInfo.xcprivacy' not in s:
    import re
    A,R='5A1E0F00000000000000AA01','5A1E0F00000000000000AA02'
    s=s.replace('/* Begin PBXBuildFile section */','/* Begin PBXBuildFile section */\n\t\t'+A+' /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = '+R+' /* PrivacyInfo.xcprivacy */; };',1)
    s=s.replace('/* Begin PBXFileReference section */','/* Begin PBXFileReference section */\n\t\t'+R+' /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };',1)
    m=re.search(r'\n(\t+)(\w+) /\* Info\.plist \*/,',s);assert m;s=s[:m.end()]+'\n'+m.group(1)+R+' /* PrivacyInfo.xcprivacy */,'+s[m.end():]
    m=re.search(r'isa = PBXResourcesBuildPhase;.*?files = \(',s,re.S);assert m;s=s[:m.end()]+'\n\t\t\t\t'+A+' /* PrivacyInfo.xcprivacy in Resources */,'+s[m.end():]
# Game Center has to be named as something the app may use
plistlib.dump({'com.apple.developer.game-center':True},open(I+'/App/App.entitlements','wb'))
if 'CODE_SIGN_ENTITLEMENTS' not in s:s=s.replace('INFOPLIST_FILE = App/Info.plist;','CODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n\t\t\t\tINFOPLIST_FILE = App/Info.plist;')
assert s.count('CODE_SIGN_ENTITLEMENTS')==2
import re
s=re.sub(r'PRODUCT_BUNDLE_IDENTIFIER = [^;]+;','PRODUCT_BUNDLE_IDENTIFIER = '+S['bundle']+';',s);s=re.sub(r'MARKETING_VERSION = [^;]+;','MARKETING_VERSION = '+S['version']+';',s);open(x,'w').write(s)
shutil.copy(B+'/site/icon/icon-1024.png',I+'/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
if os.path.exists(B+'/app/splash.png'):[shutil.copy(B+'/app/splash.png',f'{I}/App/Assets.xcassets/Splash.imageset/splash-2732x2732{n}.png') for n in('','-1','-2')]
print('iphone project ready')
