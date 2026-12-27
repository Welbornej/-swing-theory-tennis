# packs the iPhone app and sends it to App Store Connect. Runs on a Mac, normally GitHub's
#   ios-build.py archive <build number>          makes build/App.xcarchive. Needs no Apple account
#   ios-build.py upload <team id>                signs it with a certificate Apple keeps for us, and uploads it. Needs ASC_KEY_ID, ASC_ISSUER_ID and the key file at ASC_KEY_PATH
import glob,json,os,plistlib,re,subprocess,sys
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=B+'/build/App.xcarchive';os.makedirs(B+'/build',exist_ok=True)
# this output ends up where anyone can read it, so nothing about the key may be in it
def hide(t):
    for k in('ASC_KEY_ID','ASC_ISSUER_ID','ASC_KEY_PATH'):
        v=os.environ.get(k,'').strip()
        if v:t=t.replace(v,'[hidden]')
    return t
def run(*a):
    p=subprocess.run(a,cwd=B,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True);t=hide(p.stdout or '');lines=[l for l in t.splitlines() if re.search(r'(^|\s)(error|fatal):|^\*\*|^Upload|^Progress|Uploaded|EXPORT',l)]
    print('\n'.join(dict.fromkeys(lines[-25:])))
    if p.returncode:print('\n'.join(t.splitlines()[-40:]));sys.exit(f'{a[0]} {a[1]} stopped with {p.returncode}')
if sys.argv[1]=='archive':
    run('xcodebuild','archive','-project','app/ios/App/App.xcodeproj','-scheme','App','-configuration','Release','-destination','generic/platform=iOS','-archivePath',A,'-derivedDataPath','dd','CODE_SIGNING_ALLOWED=NO','CURRENT_PROJECT_VERSION='+sys.argv[2])
    # a plain local signature carries the list of what the app may use (Game Center), so the real signature keeps it
    app=A+'/Products/Applications/App.app'
    for f in glob.glob(app+'/Frameworks/*'):run('codesign','--force','--sign','-',f)
    run('codesign','--force','--sign','-','--entitlements',B+'/app/ios/App/App/App.entitlements',app)
else:
    o=B+'/build/export.plist';plistlib.dump({'method':'app-store-connect','destination':'upload','signingStyle':'automatic','teamID':sys.argv[2],'uploadSymbols':True,'manageAppVersionAndBuildNumber':False},open(o,'wb'))
    run('xcodebuild','-exportArchive','-archivePath',A,'-exportOptionsPlist',o,'-exportPath',B+'/build/export','-allowProvisioningUpdates','-authenticationKeyPath',os.environ['ASC_KEY_PATH'],'-authenticationKeyID',os.environ['ASC_KEY_ID'],'-authenticationKeyIssuerID',os.environ['ASC_ISSUER_ID'])
