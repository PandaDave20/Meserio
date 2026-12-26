# Screenshots for the README and the download page. Run after `node build.mjs`, from the project folder.
from playwright.sync_api import sync_playwright as P
import datetime,os,subprocess,sys,time,http.server
O=sys.argv[1] if len(sys.argv)>1 else 'docs/img';W='/tmp/shots';os.makedirs(O,exist_ok=True);os.makedirs(W,exist_ok=True)
srv=subprocess.Popen(['python3','-m','http.server','5077','-d','dist/app'],stdout=-3,stderr=-3);time.sleep(1);U='http://127.0.0.1:5077/'
day=lambda n:(datetime.date.today()+datetime.timedelta(n)).isoformat()
J={
'it':[('New laptops for sales',['Order 12 laptops','Install Windows and drivers','Join them to the domain','Copy the old profiles','Label and hand out'],3),('Office Wi-Fi',['Measure the signal on floor 2','Move the access point','Change the guest password','Test video calls'],2),('Backup server',['Replace the noisy disk','Run a restore test','Write down the steps'],1),('Printer on floor 3',['Clean the rollers','Update the driver'],2),('Help desk week 1',['Reset 4 passwords','Fix the meeting room screen','Set up a new colleague','Answer open tickets','Update the guide'],2)],
'doctor':[('Room 12',['Read the lab results','Adjust the treatment','Talk to the family','Plan the discharge'],3),('Room 14',['Order an X-ray','Check the blood pressure','Write the report'],1),('Morning round',['Visit the ward','Update the notes','Plan the tests','Brief the night team'],4),('Consultations',['Prepare the files','Call back two patients','Send the letters'],1)],
'builder':[('House on Mill Street',['Dig the foundation','Pour the concrete','Build the walls','Roof','Windows','Inspection'],4),('Garage extension',['Permit','Foundation','Walls','Roof'],2),('School roof',['Scaffolding','Remove old tiles','New insulation','New tiles','Clean up'],1),('Bridge repair',['Survey','Order steel','Weld','Paint'],3)],
'mechanic':[('Volvo V60',['Change the oil','New brake pads','Check the lights'],3),('Transit van',['Read the error codes','New timing belt','Test drive','Invoice'],2),('Golf 7',['Winter tyres','Align the wheels'],1),('Honda Civic',['Replace the clutch','Flush the brake fluid','Test drive','Call the owner'],1)],
'music':[('Spring concert',['Choose the pieces','Print the scores','Section rehearsal','Full rehearsal','Sound check','Concert'],3),('New recording',['Tune the piano','Record take one','Pick the best take','Mix'],2),('Students',['Prepare scales','Write feedback','Plan the recital'],2)],
'student':[('Biology exam',['Read chapter 4','Make a summary','Practice questions','Repeat the hard parts'],3),('History essay',['Find five sources','Write the outline','First draft','Check the references'],2),('Group project',['Agree on the topic','Split the work','Build the slides','Practise the talk'],1)],
'chef':[('Saturday menu',['Choose the starters','Order the fish','Prepare the stock','Bake the bread','Brief the team'],3),('Stock check',['Count the dry goods','Check the dates','Order vegetables'],3),('New dessert',['Test the recipe','Take a photo','Write the price'],1)],
'farmer':[('North field',['Plough','Sow the wheat','Water','Check for weeds','Harvest'],3),('Greenhouse',['Plant tomatoes','Fix the heater','Open the vents','Pick lettuce'],2),('Machines',['Service the tractor','Sharpen the blades','Order filters'],2)],
'warehouse':[('Dock 3',['Unload the truck','Check the list','Store the pallets','Report damage'],3),('Orders today',['Pick order 118','Pick order 119','Pack','Print labels','Hand to the courier','Clean the lane'],4),('Inventory',['Count aisle A','Count aisle B','Fix the differences'],1)]}
def data(job,extra=None,S=None,B=None):
    r=[{'id':'main','k':'b','v':{'name':'','job':job,'th':'','o':0,**(B or {})},'t':{'name':1,'job':1,'th':1,'o':1}}]+(extra or [])
    for k,(n,l,d) in enumerate(J[job]):
        r.append({'id':f'p{k}','k':'p','v':{'name':n,'o':k,'b':'main'},'t':{'name':2,'o':2,'b':2}})
        for i,x in enumerate(l):r.append({'id':f'i{k}_{i}','k':'i','v':{'p':f'p{k}','t':x,'s':'','st':'done' if i<d else 'doing' if i==d and k<2 else 'wait' if i==d+1 and k==0 else 'todo','o':i,**({'star':True} if (k+i)%4==3 else {}),'due':day((k*3+i)%9 if i>=d else -2-(k*4+i*3)%17)},'t':{}})
    for x in r:x['t']={f:2 for f in x['v']}
    return {'v':1,'recs':r,'S':{'lang':'en','theme':'tech','ready':1,'board':'main','dev':'PC','skipv':'9',**(S or {})}}
SEED="(d)=>new Promise(y=>{const r=indexedDB.open('taskboard',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('files')};r.onsuccess=()=>{const t=r.result.transaction('kv','readwrite');t.objectStore('kv').put(d,'data');t.oncomplete=()=>y()}})"
try:
  with P() as p:
    b=p.chromium.launch()
    def page(job,w,h,s=2,touch=False,**k):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=s,locale='en-GB',has_touch=touch,is_mobile=touch);g=c.new_page();g.goto(U+'quick.html');g.evaluate(SEED,data(job,**k));g.goto(U);g.wait_for_selector('#board>*');g.wait_for_selector('#spl',state='detached');g.wait_for_timeout(1100);return g
    shot=lambda g,n:g.screenshot(path=f'{W}/{n}.png')
    two=[{'id':'home2','k':'b','v':{'name':'Home','job':'','th':'vegan','o':2},'t':{}}]
    g=page('it',1280,800,extra=two);shot(g,'desk');g.click('#seg [data-m=columns]');g.wait_for_timeout(800);shot(g,'columns');g.click('#seg [data-m=calendar]');g.wait_for_timeout(800);shot(g,'calendar')
    for j in J:shot(page(j,960,600,1.5),'j_'+j)
    g=page('it',390,800,touch=True,extra=two);shot(g,'m1');g.locator('#pjb').tap();g.wait_for_timeout(700);shot(g,'m2');g.locator('dialog .pjr').first.tap();g.wait_for_timeout(900);shot(g,'m3');g.locator('#mb').tap();g.wait_for_timeout(900);shot(g,'m4')
    g=page('student',390,800,touch=True);shot(g,'m5')
    g=page('chef',1280,800);g.click('#mb');g.wait_for_timeout(600);g.click('#menu [data-a=set]');g.wait_for_timeout(700);g.click('[data-ow="bk:#0e1b2e"]');g.click('[data-ow="ac:#ffc53d"]');g.click('[data-ow="tx:dots"]');g.evaluate("document.querySelector('[data-own]').scrollIntoView()");g.mouse.move(5,5);g.wait_for_timeout(500);shot(g,'look')
    c=b.new_context(viewport={'width':1280,'height':800},device_scale_factor=2,locale='en-GB');g=c.new_page();g.goto(U);g.wait_for_timeout(700);g.click('[data-l=en]');g.wait_for_timeout(1500);shot(g,'first')
    # the browser button, with its real page and texts, over a neutral article
    ext=os.path.abspath('dist/ext');v=b.new_context(viewport={'width':380,'height':330},device_scale_factor=2,locale='en-GB').new_page()
    import json,threading
    v.route('http://ext.test/**',lambda r:r.fulfill(path=ext+'/'+(r.request.url.split('/')[-1]),content_type={'html':'text/html','css':'text/css','js':'text/javascript','png':'image/png'}[r.request.url.rsplit('.',1)[-1]]))
    pal={'bg':'#101820','pan':'#1a2632','sea':'#0b1117','ink':'#e8f1f8','soft':'#9fb4c6','line':'#2c3f50','hot':'#4cc2ff','on':'#04202e'};ans={'lang':'en','c':pal,'ai':True,'boards':[{'b':'IT support','cur':True,'l':[{'id':'p1','n':'Office Wi-Fi'},{'id':'p2','n':'Backup server'}]}],'items':[{'t':'Move the access point away from metal','n':'Metal and thick walls weaken Wi-Fi. Place it high, in the open, in the middle of the room.','p':'p1'}]}
    v.add_init_script("window.chrome={i18n:{getUILanguage:()=>'en'},storage:{local:{get:async()=>({token:'x',lang:'en'}),set:async()=>{}}},tabs:{query:async()=>[{id:1,url:'',title:'',windowId:1}],captureVisibleTab:async()=>''},scripting:{executeScript:async()=>[{result:{sel:'',text:'x'.repeat(400)}}]}};const F=fetch;window.fetch=async(u,o)=>String(u).startsWith('http://127')?new Response(JSON.stringify(u.endsWith('/hi')?{app:'TaskBoard',lang:'en',paired:true}:"+json.dumps(ans)+")):F(u,o)")
    v.goto('http://ext.test/pop.html');v.wait_for_selector('form');v.wait_for_timeout(300);v.evaluate("document.activeElement.blur()");v.locator('body').screenshot(path=f'{W}/pop.png')
    # composites
    def comp(n,html,w,h,s=1.5):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=s).new_page();f=f'{W}/{n}.html';open(f,'w').write('<meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",system-ui,sans-serif;background:#15181a}img{display:block}.w{border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px #3a4247,0 18px 50px #0009}.ph{border-radius:38px;padding:10px;background:#050607;box-shadow:0 0 0 2px #454e54,0 18px 50px #0009}.ph img{border-radius:29px;width:100%}</style>'+html);c.goto('file://'+f);c.wait_for_timeout(500);c.screenshot(path=f'{O}/{n}.png');print(n)
    comp('hero',f'<div style="position:relative;height:760px"><div class="w" style="position:absolute;left:40px;top:40px;width:1080px"><img src="{W}/desk.png" width=1080></div><div class="ph" style="position:absolute;right:36px;top:112px;width:296px"><img src="{W}/m1.png"></div></div>',1280,760)
    comp('phone',f'<div style="display:flex;gap:28px;padding:32px;justify-content:center">'+''.join(f'<div class="ph" style="width:285px"><img src="{W}/{m}.png"></div>' for m in('m5','m2','m3','m4'))+'</div>',1290,655)
    comp('jobs','<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:14px">'+''.join(f'<div class="w"><img src="{W}/j_{j}.png" width="100%"></div>' for j in J)+'</div>',1280,812)
    comp('views',f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:24px"><div class="w"><img src="{W}/columns.png" width="100%"></div><div class="w"><img src="{W}/calendar.png" width="100%"></div></div>',1280,432)
    comp('look',f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:24px"><div class="w"><img src="{W}/first.png" width="100%"></div><div class="w"><img src="{W}/look.png" width="100%"></div></div>',1280,432)
    comp('browser',f'''<div style="padding:28px"><div class="w" style="height:480px;background:#f5f7f9;color:#1c2329;position:relative"><div style="height:46px;background:#dde3e8;display:flex;align-items:center;gap:14px;padding:0 16px"><div style="flex:1;background:#fff;border-radius:16px;padding:6px 16px;font-size:15px;color:#4c5963">example.org/wifi-tips</div><img src="{ext}/i32.png" width=24></div><div style="padding:34px 44px;width:660px"><div style="font-size:33px;font-weight:700;line-height:1.2;margin-bottom:14px">Seven ways to get better Wi-Fi at the office</div><p style="font-size:18px;line-height:1.6;margin:0 0 14px">Walls, metal shelves and microwaves all weaken the signal. Most problems disappear when the access point hangs high and in the open, close to the middle of the room.</p><p style="font-size:18px;line-height:1.6;margin:0">Before you buy anything new, walk around with a phone and note where the signal drops. Often one small move is enough.</p></div><div class="w" style="position:absolute;right:18px;top:54px;width:380px;border-radius:10px"><img src="{W}/pop.png" width=380></div></div></div>''',1180,536)
    b.close()
finally:srv.terminate()
