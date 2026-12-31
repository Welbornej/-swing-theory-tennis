# talks to App Store Connect for us. Every step can be run again: it changes what's different and leaves the rest.
#   appstore.py bundle       registers the app's ID with Game Center, and prints the team id
#   appstore.py app          says whether the app exists there yet. Apple only lets a person create it
#   appstore.py listing      words, pictures, category, age answers, price, countries, notes for the reviewer
#   appstore.py gamecenter   leaderboards and awards
#   appstore.py pick         puts the newest finished build on the version
#   appstore.py state_       what the App Store page still needs
#   appstore.py me           a TestFlight group with only the account's owner in it, so new builds go to his own phone
#   appstore.py built 101    waits for Apple to finish going through that build
#   appstore.py testers      a TestFlight group for friends and family with a link anyone can open
# needs ASC_KEY_ID, ASC_ISSUER_ID and the key file at ASC_KEY_PATH
import datetime,hashlib,json,os,re,sys,time,urllib.error,urllib.parse,urllib.request
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));L=json.load(open(B+'/app/store/listing.json'));S=json.load(open(B+'/settings.json'));API='https://api.appstoreconnect.apple.com'
_t=[None,0]
def token():
    import jwt
    if time.time()>_t[1]-60:_t[0]=jwt.encode({'iss':os.environ['ASC_ISSUER_ID'].strip(),'iat':int(time.time())-10,'exp':int(time.time())+1100,'aud':'appstoreconnect-v1'},open(os.environ['ASC_KEY_PATH']).read(),algorithm='ES256',headers={'kid':os.environ['ASC_KEY_ID'].strip(),'typ':'JWT'});_t[1]=time.time()+1100
    return _t[0]
class No(Exception):pass
def send(m,path,body=None):
    r=urllib.request.Request(API+path if path.startswith('/') else path,method=m,data=json.dumps(body).encode() if body is not None else None,headers={'authorization':'Bearer '+token(),'content-type':'application/json'})
    for n in range(4):
        try:
            with urllib.request.urlopen(r,timeout=60) as f:t=f.read();return json.loads(t) if t else {}
        except urllib.error.HTTPError as e:
            t=e.read().decode(errors='replace')
            if e.code in(429,500,502,503) and n<3:time.sleep(4*(n+1));continue
            try:t=' / '.join(q.get('detail') or q.get('title','') for q in json.loads(t)['errors'])
            except Exception:t=t[:300]
            raise No(f'{e.code} {m} {path.split("?")[0]}: {t}')
def get(path,**q):
    d=send('GET',path+('?'+urllib.parse.urlencode(q) if q else ''));return d.get('data')
def rel(**k):return{n:{'data':[{'type':t,'id':i} for t,i in v] if isinstance(v,list) else {'type':v[0],'id':v[1]}} for n,v in k.items()}
def make(t,attrs=None,v='v1',inc=None,**r):
    d={'type':t}
    if attrs:d['attributes']=attrs
    if r:d['relationships']=rel(**r)
    b={'data':d}
    if inc:b['included']=inc
    return send('POST',f'/{v}/{t}',b)['data']
def change(t,i,attrs=None,v='v1',**r):
    d={'type':t,'id':i}
    if attrs is not None:d['attributes']=attrs
    if r:d['relationships']=rel(**r)
    return send('PATCH',f'/{v}/{t}/{i}',{'data':d}).get('data')
problems=[]
def step(name,f,*a):                      # one refusal shouldn't stop the rest
    try:r=f(*a);print('  done:',name);return r
    except No as e:problems.append(name);print('  NOT done:',name,'|',str(e)[:600]);return None
def upload(t,path,**r):                   # Apple hands back a list of places to put the pieces
    b=open(path,'rb').read();d=make(t,{'fileName':os.path.basename(path),'fileSize':len(b)},**r)
    for o in d['attributes']['uploadOperations']:
        q=urllib.request.Request(o['url'],method=o['method'],data=b[o['offset']:o['offset']+o['length']],headers={h['name']:h['value'] for h in o['requestHeaders']});urllib.request.urlopen(q,timeout=120).read()
    a={'uploaded':True}
    if t=='appScreenshots':a['sourceFileChecksum']=hashlib.md5(b).hexdigest()
    change(t,d['id'],a);return d['id']
# ---------- the app itself ----------
def bundle():
    b=next((x for x in get('/v1/bundleIds',**{'filter[identifier]':S['bundle'],'limit':200}) if x['attributes']['identifier']==S['bundle']),None) or make('bundleIds',{'identifier':S['bundle'],'name':S['name'],'platform':'IOS'})
    have=[c['attributes']['capabilityType'] for c in get(f"/v1/bundleIds/{b['id']}/bundleIdCapabilities")]
    if 'GAME_CENTER' not in have:step('Game Center for the app ID',lambda:make('bundleIdCapabilities',{'capabilityType':'GAME_CENTER'},bundleId=('bundleIds',b['id'])))
    return b['attributes'].get('seedId')
def app():return next((x for x in get('/v1/apps',**{'filter[bundleId]':S['bundle']}) if x['attributes']['bundleId']==S['bundle']),None)
OPEN=('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','WAITING_FOR_REVIEW','INVALID_BINARY','READY_FOR_REVIEW')
def state(x):a=x['attributes'];return a.get('state') or a.get('appVersionState') or a.get('appStoreState')
def version(A):
    V=get(f"/v1/apps/{A['id']}/appStoreVersions",**{'filter[platform]':'IOS'});return next((v for v in V if state(v) in OPEN),None) or make('appStoreVersions',{'platform':'IOS','versionString':S['version']},app=('apps',A['id']))
def listing():
    A=app();aid=A['id'];I=next(i for i in get(f'/v1/apps/{aid}/appInfos') if state(i) in OPEN);c=L['categories'];v=version(A)
    step('category',lambda:change('appInfos',I['id'],primaryCategory=('appCategories',c[0]),primarySubcategoryOne=('appCategories',c[1]),primarySubcategoryTwo=('appCategories',c[2])))
    for l in get(f"/v1/appInfos/{I['id']}/appInfoLocalizations"):step('subtitle and privacy page',lambda:change('appInfoLocalizations',l['id'],{'name':L['name'],'subtitle':L['subtitle'],'privacyPolicyUrl':L['privacy']}))
    none='alcoholTobaccoOrDrugUseOrReferences gamblingSimulated gunsOrOtherWeapons medicalOrTreatmentInformation profanityOrCrudeHumor sexualContentGraphicAndNudity sexualContentOrNudity horrorOrFearThemes matureOrSuggestiveThemes violenceCartoonOrFantasy violenceRealisticProlongedGraphicOrSadistic violenceRealistic'.split()
    no='advertising gambling healthOrWellnessTopics lootBox messagingAndChat parentalControls ageAssurance sharedLocation socialMedia unrestrictedWebAccess datingAndRelationships'.split()
    # the daily tiebreak and the Weekend Cup are played for places on a table, which Apple counts as contests. Answered the same by hand on Dec 28
    # first names on a leaderboard are the one thing players make that others see. The game is for teens and adults
    step('age answers',lambda:change('ageRatingDeclarations',get(f"/v1/appInfos/{I['id']}/ageRatingDeclaration")['id'],{**{k:'NONE' for k in none},**{k:False for k in no},'contests':'FREQUENT_OR_INTENSE','userGeneratedContent':True,'ageRatingOverrideV2':'THIRTEEN_PLUS'}))
    step('version details',lambda:change('appStoreVersions',v['id'],{'versionString':S['version'],'releaseType':'MANUAL','usesIdfa':False}))
    LV=get(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations") or [make('appStoreVersionLocalizations',{'locale':'en-US'},appStoreVersion=('appStoreVersions',v['id']))]
    for l in LV:step('description and keywords',lambda:change('appStoreVersionLocalizations',l['id'],{'description':L['description'],'keywords':L['keywords'],'promotionalText':L['promo'],'supportUrl':L['support'],'marketingUrl':L['site']}))
    shots(LV[0]);step('free',free,aid);step('where it can be downloaded',places,aid);step('notes for the reviewer',notes,v)
def shots(l):
    from PIL import Image
    F=sorted(f for f in os.listdir(B+'/app/store') if re.match(r'\d-.*\.png$',f));os.makedirs(B+'/build/shots',exist_ok=True)
    for kind,size in(('APP_IPHONE_67',(1320,2868)),('APP_IPHONE_61',(1206,2622))):
        def go():
            s=next((x for x in get(f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets") if x['attributes']['screenshotDisplayType']==kind),None) or make('appScreenshotSets',{'screenshotDisplayType':kind},appStoreVersionLocalization=('appStoreVersionLocalizations',l['id']))
            for old in get(f"/v1/appScreenshotSets/{s['id']}/appScreenshots",limit=50):send('DELETE',f"/v1/appScreenshots/{old['id']}")
            for f in F:
                p=f'{B}/build/shots/{size[0]}-{f}';im=Image.open(f'{B}/app/store/{f}').convert('RGB');(im if im.size==size else im.resize(size,Image.LANCZOS)).save(p);upload('appScreenshots',p,appScreenshotSet=('appScreenshotSets',s['id']))
        step(f'{len(F)} pictures, {size[0]} by {size[1]}',go)
def free(aid):
    p=next(x for x in get(f'/v1/apps/{aid}/appPricePoints',**{'filter[territory]':'USA','limit':200}) if float(x['attributes']['customerPrice'])==0)
    make('appPriceSchedules',inc=[{'type':'appPrices','id':'${free}','relationships':rel(appPricePoint=('appPricePoints',p['id']))}],app=('apps',aid),baseTerritory=('territories','USA'),manualPrices=[('appPrices','${free}')])
def places(aid):
    T=L['territories']
    try:have=get(f'/v1/apps/{aid}/appAvailabilityV2')
    except No:have=None
    if have:                              # already chosen by hand. Say what's on and leave it alone
        on=[];path=f"/v2/appAvailabilities/{have['id']}/territoryAvailabilities?include=territory&limit=200"
        while path:d=send('GET',path);on+=[x['relationships']['territory']['data']['id'] for x in d['data'] if x['attributes'].get('available')];path=d.get('links',{}).get('next')
        print('  can be downloaded in:',', '.join(sorted(on))[:200] or 'nowhere yet');return
    make('appAvailabilities',{'availableInNewTerritories':False},v='v2',inc=[{'type':'territoryAvailabilities','id':'${%s}'%t,'attributes':{'available':True},'relationships':rel(territory=('territories',t))} for t in T],app=('apps',aid),territoryAvailabilities=[('territoryAvailabilities','${%s}'%t) for t in T])
def notes(v):
    a={'notes':L['reviewNotes'],'demoAccountRequired':False}
    try:d=get(f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")
    except No:d=None
    if d and not d['attributes'].get('contactPhone'):raise No("the reviewer's contact has to be typed in App Store Connect first: name, phone and email")
    change('appStoreReviewDetails',d['id'],a) if d else make('appStoreReviewDetails',a,appStoreVersion=('appStoreVersions',v['id']))
def pick():                               # puts the newest build that's ready on the version
    A=app();v=version(A);b=next((x for x in get('/v1/builds',**{'filter[app]':A['id'],'sort':'-uploadedDate','limit':10}) or [] if x['attributes']['processingState']=='VALID' and not x['attributes'].get('expired')),None)
    if not b:print('  no build is ready');return
    step(f"build {b['attributes']['version']} on version {v['attributes']['versionString']}",lambda:send('PATCH',f"/v1/appStoreVersions/{v['id']}/relationships/build",{'data':{'type':'builds','id':b['id']}}) or 1)
def state_():                             # what's there now, with nothing private in it
    A=app();v=version(A);print('  version',v['attributes']['versionString'],state(v),v['attributes'].get('releaseType'));print('  third-party content:',A['attributes'].get('contentRightsDeclaration') or 'not answered yet')
    try:b=get(f"/v1/appStoreVersions/{v['id']}/build")
    except No:b=None
    print('  build:',b['attributes']['version'] if b else 'none')
    try:d=get(f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")
    except No:d=None
    a=(d or {}).get('attributes',{});print("  reviewer's contact:",'filled in' if all(a.get(k) for k in('contactFirstName','contactLastName','contactPhone','contactEmail')) else 'not filled in yet');print('  notes for the reviewer:','up to date' if a.get('notes')==L['reviewNotes'] else 'older words')
    for l in get(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations"):
        for s in get(f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets"):P=get(f"/v1/appScreenshotSets/{s['id']}/appScreenshots",limit=50);print('  pictures',s['attributes']['screenshotDisplayType'],len(P),sorted({(p['attributes'].get('assetDeliveryState') or {}).get('state') for p in P}))
    G=get(f"/v1/apps/{A['id']}/gameCenterDetail")
    for k in('gameCenterLeaderboards','gameCenterAchievements'):X=get(f"/v1/gameCenterDetails/{G['id']}/{k}",limit=200);print(' ',k,len(X),X[0]['attributes'] if X else '')
# ---------- Game Center ----------
def table(head):                          # reads the tables in gamecenter.md, so there's one list to keep right
    t=open(B+'/app/store/gamecenter.md').read().split(head)[1].split('\n## ')[0];R=[[c.strip().strip('`') for c in l.strip().strip('|').split('|')] for l in t.splitlines() if l.startswith('|')];return R[2:]
def gamecenter():
    A=app();aid=A['id']
    try:D=get(f'/v1/apps/{aid}/gameCenterDetail')
    except No:D=None
    D=D or make('gameCenterDetails',app=('apps',aid));did=D['id'];v=version(A)
    try:gv=make('gameCenterAppVersions',appStoreVersion=('appStoreVersions',v['id']))
    except No:gv=None
    if gv and not gv['attributes'].get('enabled'):step('Game Center on for this version',lambda:change('gameCenterAppVersions',gv['id'],{'enabled':True}))
    have={x['attributes']['vendorIdentifier']:x for x in get(f'/v1/gameCenterDetails/{did}/gameCenterLeaderboards',limit=200)}
    for name,i,kind,fmt,_,rng in table('## Leaderboards'):
        if i in have:print('  already there:',name);continue
        lo,hi=rng.split(' to ');a={'referenceName':name,'vendorIdentifier':i,'submissionType':'BEST_SCORE','scoreSortType':'DESC','defaultFormatter':'DECIMAL_POINT_1_PLACE' if 'Decimal' in fmt else 'INTEGER','scoreRangeStart':lo,'scoreRangeEnd':hi}
        if 'Recurring' in kind:t=datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(days=1);a.update({'recurrenceStartDate':t.strftime('%Y-%m-%dT05:00:00Z'),'recurrenceDuration':'PT24H','recurrenceRule':'FREQ=DAILY;INTERVAL=1'})
        def go():
            for n,D_ in enumerate(('PT24H','P1DT0H','PT1440M') if 'recurrenceDuration' in a else (None,)):      # one day, however Apple likes it written
                if D_:a['recurrenceDuration']=D_
                try:b=make('gameCenterLeaderboards',a,gameCenterDetail=('gameCenterDetails',did));break
                except No as e:
                    if not D_ or n==2 or 'Duration' not in str(e):raise
            make('gameCenterLeaderboardLocalizations',{'locale':'en-US','name':name},gameCenterLeaderboard=('gameCenterLeaderboards',b['id']));make('gameCenterLeaderboardReleases',gameCenterDetail=('gameCenterDetails',did),gameCenterLeaderboard=('gameCenterLeaderboards',b['id']))
        step('leaderboard '+name,go)
    have={x['attributes']['vendorIdentifier']:x for x in get(f'/v1/gameCenterDetails/{did}/gameCenterAchievements',limit=200)}
    for name,i,pts,before,after in table('## Achievements'):
        if i in have:print('  already there:',name);continue
        def go():
            b=make('gameCenterAchievements',{'referenceName':name,'vendorIdentifier':i,'points':int(pts),'showBeforeEarned':True,'repeatable':False},gameCenterDetail=('gameCenterDetails',did))
            l=make('gameCenterAchievementLocalizations',{'locale':'en-US','name':name,'beforeEarnedDescription':before,'afterEarnedDescription':after},gameCenterAchievement=('gameCenterAchievements',b['id']))
            upload('gameCenterAchievementImages',f'{B}/app/store/awards/{i}.png',gameCenterAchievementLocalization=('gameCenterAchievementLocalizations',l['id']));make('gameCenterAchievementReleases',gameCenterDetail=('gameCenterDetails',did),gameCenterAchievement=('gameCenterAchievements',b['id']))
        step('award '+name,go)
# ---------- friends and family ----------
def testers():
    A=app();aid=A['id'];G=get(f'/v1/apps/{aid}/betaGroups',limit=50);g=next((x for x in G if x['attributes']['name']=='Friends and family'),None) or make('betaGroups',{'name':'Friends and family','publicLinkEnabled':True,'publicLinkLimitEnabled':True,'publicLinkLimit':200,'feedbackEnabled':True},app=('apps',aid))
    if not any(x['attributes'].get('isInternalGroup') for x in G):step('a first group just for you',lambda:make('betaGroups',{'name':'Joshua','isInternalGroup':True,'hasAccessToAllBuilds':True},app=('apps',aid)))
    T=get(f'/v1/apps/{aid}/betaAppLocalizations');a={'description':L['testFlight'],'privacyPolicyUrl':L['privacy'],'marketingUrl':L['site']}
    step('what testers read',lambda:change('betaAppLocalizations',T[0]['id'],a) if T else make('betaAppLocalizations',{'locale':'en-US',**a},app=('apps',aid)))
    print('  link for testers:',g['attributes'].get('publicLink') or 'appears once a build is approved for testing')
def me():                                 # nothing here prints a name or an address: the results can be read by anyone
    A=app();aid=A['id'];g=next((x for x in get(f'/v1/apps/{aid}/betaGroups',limit=50) if x['attributes'].get('isInternalGroup')),None) or step('a group just for you',lambda:make('betaGroups',{'name':'Joshua','isInternalGroup':True,'hasAccessToAllBuilds':True},app=('apps',aid)))
    if not g:return
    if get(f"/v1/betaGroups/{g['id']}/betaTesters",limit=5):print('  already in the group');return
    u=next((x['attributes'] for x in get('/v1/users',limit=50) if 'ACCOUNT_HOLDER' in x['attributes'].get('roles',[])),None)
    if not u:print("  NOT done: couldn't find the account's owner");problems.append('owner');return
    step('you in the group',lambda:make('betaTesters',{'email':u['username'],'firstName':u.get('firstName') or 'Joshua','lastName':u.get('lastName') or ''},betaGroups=[('betaGroups',g['id'])]))
def built():
    A=app();n=sys.argv[2]
    for _ in range(50):
        b=next(iter(get('/v1/builds',**{'filter[app]':A['id'],'filter[version]':n,'limit':1}) or []),None);s=b and b['attributes']['processingState']
        if s and s!='PROCESSING':print(f'  build {n}: {s}');return
        time.sleep(30)
    print(f"  build {n}: {s or 'not showing yet'}")
if __name__=='__main__':
    what=sys.argv[1]
    try:
        if what=='bundle':
            t=bundle();print('the app ID is registered')
            if os.environ.get('GITHUB_ENV') and t:open(os.environ['GITHUB_ENV'],'a').write(f'TEAM_ID={t}\n')
        elif what=='app':
            if not app():sys.exit('The app isn\'t in App Store Connect yet. Create it there first: Apps, the plus button, New App.')
            print('the app is there')
        else:
            print(what.strip('_'));globals()[what]()
            if problems:print('Still to sort out:',', '.join(problems))
    except No as e:sys.exit(f'Apple said no: {e}')
