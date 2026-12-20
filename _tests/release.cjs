const {chromium}=require("playwright");
const fs=require("node:fs"),http=require("node:http"),assert=require("node:assert/strict");
const types={js:"application/javascript",css:"text/css",html:"text/html",json:"application/json",svg:"image/svg+xml",png:"image/png"};
let brokenUpgrade=false;
if (process.argv.includes("--baseline")) process.chdir(process.env.BASELINE_DIR || "../../baseline-5.9.16");
const server=http.createServer((req,res)=>{
  const path=new URL(req.url,"http://localhost").pathname.slice(1);
  const type=types[path.split(".").pop()];
  if(!type || !/^[\w./-]+$/.test(path) || path.includes("..") || !fs.existsSync(path))
    return res.writeHead(404).end();
  if(brokenUpgrade && path==="modules/app-core.js") return res.writeHead(503).end();
  let body=fs.readFileSync(path,"utf8");
  if(brokenUpgrade && path==="service-worker.js") body=body.replace("mobile-design","test-upgrade");
  if(path==="modules/app-core.js") body+="\nwindow.fixture={historyPanel,setMode(mode){const routine=getFocusV2RoutineSafe();routine.sideMode=mode==='split'?'left_right':'none';setFocusV2InputModeSafe(mode==='split'?'numeric':mode);renderFocusV2ModalSafe()},get data(){return data},get ready(){return indexedDBReady && !indexedDBHydrating},smartSessionFallbackPlan,hasTargetEvidence,saveData,setPracticeMainTab,activateTab,renderAdaptiveSession,idbReplaceStores,invalidateLogsByRoutineCache};";
  res.writeHead(200,{"content-type":type,"cache-control":"no-store"}).end(body);
});
async function run(){
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({channel:process.env.TEST_CHANNEL || undefined});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await context.newPage(),errors=[],messages=[];
    page.setDefaultTimeout(7500);
    page.on("pageerror",err=>{errors.push(err.message);console.error(err.message)});
    page.on("dialog",async d=>{messages.push(d.message());await d.accept()});
    await page.addInitScript(()=>{
      let factory=IDBFactory.prototype,open=factory.open;
      factory.deleteDatabase=()=>{sessionStorage.deletion="requested";throw Error("unexpected delete")};
      factory.open=function(...args){
        if(args[0]==="snookerPracticePWA.db" && Number(sessionStorage.failures)>0){
          sessionStorage.failures--; throw Error("temporary test failure");
        }
        return open.apply(this,args);
      };
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(row,...args){
        if(row.id==="abort-restore") throw Error("simulated write failure");
        return put.call(this,row,...args);
      };
    });
    const ready=()=>page.waitForFunction(()=>window.fixture?.ready);
    const reload=async()=>{await page.reload();await ready()};
    if(process.argv.includes("--screens")){
      const snap=async name=>{
        await page.waitForTimeout(250);
        await page.evaluate(()=>window.scrollTo(0,0));
        await page.screenshot({path:"../../"+name+".png"});
        console.log(name,await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]));
      };
      await page.goto("http://127.0.0.1:"+server.address().port+"/index.html");
      await ready();
      await snap("practice");
      await page.locator("#themeShortcut").click();
      await snap("dark");
      await page.locator("#themeShortcut").click();
      for(const tab of ["today","templates","stats","coach77","data","practice"]){
        await page.locator((["today","data"].includes(tab)?".tool77":".mobile-nav-btn")+"[data-tab="+tab+"]").click();
        if(tab!=="practice")await snap(tab);
      }
      for(const kind of ["smart","pressure","regular"]){
        await page.locator("[data-practice-tab="+kind+"]").click();
        if(kind!=="regular")await snap(kind);
        if(kind==="pressure"){
          await page.locator("#startPressureSessionBtn").click();
          await snap("live");
          await page.locator("#pressureCancelBtn").click();
        }
      }
      await page.setViewportSize({width:320,height:680});await snap("small");
      await page.setViewportSize({width:1024,height:820});await snap("wide");
      await page.setViewportSize({width:390,height:844});
      await page.locator("#startFreeSessionBtn").click();await snap("pre");
      await page.getByText("Start logging",{exact:true}).first().click();await snap("log");
      await page.locator('.table-view [data-action="focus-v2-toggle-settings"]').click();
      await snap("modes");
      await page.locator('.table-view [data-action="focus-v2-toggle-settings"]').click();
      await page.locator('.table-view [data-key="4"]').click();
      await page.locator('.table-view [data-key="2"]').click();
      await snap("score");
      assert.equal(await page.locator(".readout strong").innerText(),"42");
      await page.locator(".clock-row [data-action=focus-v2-timer-toggle]").click();
      await page.waitForFunction(()=>document.querySelector(".clock-row time").innerText!=="00:00",null,{timeout:3000});
      await page.locator(".clock-row [data-action=focus-v2-timer-toggle]").click();
      await page.evaluate(()=>document.querySelector("#themeShortcut").click());
      await snap("night");
      await page.evaluate(()=>document.querySelector("#themeShortcut").click());
      await page.locator('.table-view [data-key="Clear"]').click();
      await page.setViewportSize({width:320,height:640});await snap("compact");
      await page.setViewportSize({width:390,height:844});
      for (const mode of ["success-failure","time-attack","incremental","break-building","split","numeric"]){
        await page.evaluate(m=>fixture.setMode(m),mode);
        if(mode==="success-failure"){
          const outcome=async value=>page.locator('.table-view [data-outcome="'+value+'"]').click();
          await outcome('success');
          await page.waitForFunction(()=>document.querySelector('.readout strong').textContent==="1",null,{timeout:2500});
          await outcome('miss');
          await page.waitForFunction(()=>document.querySelector('.readout').innerText.includes('50%'),null,{timeout:2500});
        }
        if(mode==="split"){
          for(const side of ["left","right","right"])await page.locator('.xp-side [data-side="'+side+'"][data-delta="1"]').click();
          assert.equal(await page.locator(".readout strong").innerText(),"3");
        }
        if(mode==="success-failure")await page.waitForTimeout(1400);
        if(mode!=="numeric")await snap(mode);
        if(mode==="success-failure"){
          for(const remaining of [1,0]){
            await page.locator('.table-view [data-action="focus-v2-undo"]').click();
            await page.locator('.flow-confirm button[value=ok]').click();
            await page.waitForFunction(n=>fixture.data.logs.length===n && document.querySelector(".readout").innerText.includes(n+" shots"),remaining,{timeout:3000});
          }
        }
        if(mode==="break-building"){
          await page.locator('.table-view [data-points="7"]').click();
          assert.equal(await page.locator('.readout strong').innerText(),"7");
          await page.locator('.table-view [data-action="focus-v2-break-clear"]').click();
        }
      }
      await page.locator('#focusV2Modal [data-key="7"]:visible').first().click();
      await page.locator('#focusV2Modal [data-action="focus-v2-save-draft"]:visible').first().click();
      await snap("review");
      await page.locator('#focusV2Modal [data-action="close-focus-v2-test"]').click();
      await page.locator("#resumePractice").click({timeout:3000});
      await page.waitForSelector("#focusV2Modal:visible",{timeout:3000});
      const press=async selector=>page.locator("#focusV2Modal "+selector+":visible").first().click({timeout:3000});
      await press('[data-state="logging"]');
      await press('[data-key="4"]');
      await press('[data-action="focus-v2-save-draft"]');
      await press('[data-action="focus-v2-open-reflection"]');
      await snap("reflect");
      await press('[data-action="focus-v2-save-reflection"]');
      await page.waitForFunction(()=>fixture.data.sessions.at(-1)?.reflection,null,{timeout:3500});
      assert.equal(await page.evaluate(()=>fixture.data.sessions.at(-1).logIds.length),2);
      await page.waitForSelector("#sessionSummary .flow-summary");
      await page.locator("#sessionSummary").evaluate(el=>el.scrollIntoView({block:"start"}));
      await page.waitForTimeout(2800);
      await page.screenshot({path:"../../summary.png"});
      await reload();
      assert.equal(await page.evaluate(()=>fixture.data.logs.length),2);
      await page.locator(".tool77[data-tab=today]").click();
      await snap("timeline");
      assert.doesNotMatch(await page.locator("#todaySummary").innerText(),/L 0 \+ R 0/);
      await page.locator('.tool77[data-tab=data]').click();
      await page.selectOption('#data [data-flow=behavior]','Continuous');
      await page.selectOption('#data [data-flow=theme]','Club');
      await page.locator('.mobile-nav-btn[data-tab=practice]').click();
      await page.locator('#startFreeSessionBtn').click();
      await press('[data-state= logging]');
      for(const k of ['2','5'])await press('[data-key="'+k+'"]');
      await reload();
      await page.locator("#resumePractice").click();
      await press('[data-state=logging]');
      assert.equal(await page.locator('.readout strong').innerText(),'25');
      for(const n of [25,32,28,47]){
        if(n!==25) for(const k of String(n))await press('[data-key="'+k+'"]');
        await press('.commit');
        await page.waitForFunction(n=>fixture.data.logs.at(-1)?.score===n && document.querySelector('.readout strong')?.innerText==='0',n,{timeout:3000});
      }
      await press('[data-key="4"]');await press('[data-key="2"]');
      await page.waitForTimeout(1400);await snap("flow");
      await press('[data-action="focus-v2-toggle-settings"]');
      await press(".xp-gestures summary");await page.locator("#focusV2Body [data-gesture=up]").check();
      await press('[data-action="focus-v2-toggle-settings"]');
      const area=await page.locator(".readout").boundingBox();
      await page.mouse.move(area.x+80,area.y+100);await page.mouse.down();await page.mouse.move(area.x+80,area.y+8,{steps:5});await page.mouse.up();
      await page.waitForSelector(".flow-shade",{timeout:3000});await snap("info");await press(".flow-plan button");
      assert.equal(await page.locator('.readout strong').innerText(),"42");
      await press(".flow-title");await snap("drawer");await press(".flow-plan button[data-action=flow-plan]");
      await press('.flow-strip button');await snap("correct");
      await page.locator('#logEditModal .edit-score').first().fill("48");
      await page.locator('#logEditModal [data-action=save-log-edit]').first().click();
      await page.waitForFunction(()=>fixture.data.logs.at(-1)?.score===48,null,{timeout:3000});
      assert.equal(await page.locator('.readout strong').innerText(),'42');
      await page.setViewportSize({width:320,height:640});await snap("short");
      assert.ok(await page.evaluate(()=>document.querySelector(".commit").getBoundingClientRect().bottom<=innerHeight));
      await page.setViewportSize({width:390,height:844});
      await press('.commit');
      await page.waitForFunction(()=>fixture.data.logs.length===7);
      assert.ok(await page.evaluate(()=>fixture.data.logs.slice(2).every(l=>l.timeMinutes<1)));
      await press('[data-state=review]');
      await press('[data-action=focus-v2-open-reflection]');
      await press('[data-action=focus-v2-save-reflection]');
      await page.waitForSelector('#focusV2Modal',{state:'hidden',timeout:3000});
      await page.locator(".tool77[data-tab=data]").click();
      await page.selectOption('#data [data-flow=behavior]','Session');
      await page.selectOption('#data [data-flow=theme]','Blackout');
      await page.selectOption('#data [data-flow=inputs]','Numeric');
      await page.locator(".mobile-nav-btn[data-tab=practice]").click();
      await page.evaluate(()=>{const plan=fixture.data.plans.find(p=>p.id===document.querySelector("#planSelect").value);plan.routineIds=fixture.data.routines.slice(0,2).map(r=>r.id)});
      await page.locator('#startSessionBtn').click();
      await press('[data-state=logging]');
      await press('.flow-title');await snap("plan");await press(".flow-plan button[data-action=flow-plan]");
      await press('[data-key="6"]');
      await page.locator('.commit').evaluate(el=>{el.click();el.click()});
      await page.waitForSelector('.focus-v2-pre',{timeout:3000});
      assert.equal(await page.evaluate(()=>fixture.data.logs.length),8);
      await press('[data-state=logging]');
      assert.match(await page.locator(".flow-title").innerText(),/drill 2/i);
      await press('[data-key="3"]');await snap("blackout");
      await press('[data-action="focus-v2-toggle-settings"]');
      await press('.flow-options summary');
      for(const [k,v] of Object.entries({theme:"Daylight",size:"Large",hand:"Left"})){
        await page.locator('#focusV2Body [data-flow='+k+']').selectOption(v);
        if(!await page.locator('#focusV2Body .flow-options:not(.xp-gestures)').evaluate(el=>el.open))await press('.flow-options summary');
      }
      await press('[data-action="focus-v2-toggle-settings"]');
      await page.setViewportSize({width:320,height:640});await snap("daylight");
      await press(".commit");
      await page.waitForSelector(".focus-v2-review",{timeout:3000});
      await press('[data-action=focus-v2-open-reflection]');
      await press('[data-action=focus-v2-save-reflection]');
      await page.waitForSelector('#focusV2Modal',{state:'hidden',timeout:3000});
      await page.setViewportSize({width:390,height:844});
      await page.evaluate(()=>{
        const d=fixture.data;d.logs=[];
        d.routines.slice(0,5).forEach((r,j)=>{
          for(let i=0;i<24;i++){
            const score=10+(i*7+j*3)%25+i;
            d.logs.push({id:"preview"+j+"-"+i,routineId:r.id,score,normalizedScore:score,timeMinutes:12,createdAt:new Date(Date.now()-(23-i)*86400000).toISOString(),targetAtLog:35,performance:score>=28+j*4?"On Target":"Fail",scoring:r.scoring});
          }
        })
      });
      const xp=async(k,v)=>page.locator('[data-xp="'+k+'"]'+(v?'[data-value="'+v+'"]':'')).first().click({timeout:3000});
      await page.locator('.mobile-nav-btn[data-tab=templates]').click();
      await snap("library");
      await page.locator(".xp-create").click();await page.waitForSelector("#uiExerciseEditor[open]");await page.locator(".xp-create").click();
      await page.locator(".xp-find summary").click();
      await page.locator("#xpFilters [data-xp-field=length]").selectOption("10–30 min");
      await page.locator("#xpFilters [data-xp-field=length]").selectOption("Any");
      await page.locator(".xp-find summary").click();
      await xp("detail");await snap("detail");
      assert.ok(await page.locator("#xpSheet .xp-compare").count());
      await xp("zoom");await xp("zoom");await xp("close");
      await xp("view");await snap("list");await xp("view");
      await xp("star");await xp("collection","Favourites");
      assert.ok(await page.locator(".xp-exercise").count());
      await xp("star");await xp("collection","All");
      await xp("select");await page.locator("[data-pick]").first().check();
      await xp("bulk","archive");await page.locator(".flow-confirm [value=ok]").click();
      await xp("collection","Archived");await xp("detail");await xp("restore");await xp("collection","All");
      assert.equal(await page.evaluate(()=>fixture.data.logs.length),96);
      await page.setViewportSize({width:320,height:680});await snap("narrowlibrary");
      await page.locator('#templates .templates-main-nav [data-action=open-library-plans]').click();
      await snap("allPlans");
      for(const section of ["routine-studio","tables","skills","exercises"]){
        await page.locator('.templates-main-nav:visible [data-templates-tab="'+section+'"]').click({timeout:3000});
        await snap("lib"+section);
      }
      assert.equal(await page.evaluate(()=>new Set(Array.from(document.querySelectorAll(".templates-main-nav button")).filter(b=>b.offsetHeight).map(b=>b.offsetTop)).size),1);
      await page.setViewportSize({width:390,height:844});
      await page.locator('.mobile-nav-btn[data-tab=stats]').click();
      await snap("overview");
      await xp("tab","Advanced");
      await snap("advanced");
      await page.locator("#statsInsightsBtn").click();
      await snap("deepInsights");
      await page.locator("#statsOutput").evaluate(el=>el.scrollIntoView());
      await page.screenshot({path:"../../lower.png"});
      for(const mode of ["Coaching","Trends","Graphs","Routines","Pressure","Research"]){
        await page.locator(".stats-internal-nav .ui-more").evaluate(el=>el.open=true);
        await page.locator("#stats"+mode+"Btn").click({timeout:3000});
        await snap("advanced"+mode);
        await page.locator("#statsOutput").evaluate(el=>el.scrollIntoView());
        await page.screenshot({path:"../../below"+mode+".png"});
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
      }
      await xp("tab","Overview");
      for(const name of ["Skills","Progress","Insights","Overview"]){
        await xp("tab",name);await snap("xp"+name);
      }
      await page.locator(".xp-heat button").last().click();await page.waitForSelector("#xpSheet[open]");await xp("close");
      
      await page.locator('.mobile-nav-btn[data-tab=templates]').click();
      await xp("select");
      await page.locator("[data-pick]").first().check();
      await page.locator("[data-pick]").nth(1).check();
      await xp("bulk","move");
      await page.locator(".flow-confirm input").fill("Test folder");
      await page.locator('.flow-confirm button[value=ok]').click();
      await page.waitForFunction(()=>fixture.data.routines.filter(r=>r.folder==="Test folder").length===2,null,{timeout:3500});
      await xp("select");await page.locator("[data-pick]").first().check();await page.locator("[data-pick]").nth(1).check();
      await xp("bulk","plan");await page.waitForSelector(".focus-v2-pre",{timeout:3500});
      await press('[data-state=logging]');await press(".flow-title");
      assert.equal(await page.locator(".flow-plan>div").count(),2);
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes("--benchmark")) {
      page.setDefaultTimeout(120000);
      const url="http://127.0.0.1:"+server.address().port+"/index.html";
      await page.goto(url);
      await ready();
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      for(const size of [1000,15000]){
        await page.evaluate(async size=>{
          const routines=fixture.data.routines;
          const rows=Array.from({length:size},(_,i)=>{
            const r=routines[i%routines.length],score=i%9+1;
            return {id:"l"+i,routineId:r.id,routineName:r.name,scoring:r.scoring,attempts:10,score,normalizedScore:score*10,timeMinutes:5,sessionId:"s"+Math.floor(i/5),createdAt:new Date(Date.now()-(size-i)*3600000).toISOString()};
          });
          await fixture.idbReplaceStores(rows,[]);
        },size);
        await reload();
        await page.waitForFunction(n=>fixture.data.logs.length===n,size);
        console.log(size,"ready",Math.round(await page.evaluate(()=>performance.now())));
        await page.waitForTimeout(1500);

        const metrics=await page.evaluate(()=>{
          const f=fixture,results={routines:f.data.routines.length};
          const time=(label,fn)=>{const start=performance.now();fn();results[label]=Math.round(performance.now()-start)};
          time("library",()=>f.activateTab("templates"));
          time("practice",()=>f.activateTab("practice"));

          time("saveRender",()=>f.saveData({render:"sessionLog",idbSync:"skip"}));
          time("openSmart",()=>f.setPracticeMainTab("smart"));
          time("builder",()=>f.renderAdaptiveSession());
          results.advanced=document.querySelector("#adaptiveEngineOutput").textContent.includes("Final fit");
          time("smartSave",()=>f.saveData({render:"sessionLog",idbSync:"skip"}));
          time("stats",()=>f.activateTab("stats"));
          f.setPracticeMainTab("regular");
          return results;
        });
        console.log(size,metrics);
        assert.ok(metrics.advanced);

      }
      assert.deepEqual(errors,[]);
      return;
    }
    await page.goto("http://127.0.0.1:"+server.address().port+"/index.html#stats");
    await ready();
    await page.waitForSelector("#stats.active");
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    for(const tab of ["templates","data","practice"]){
      await page.locator("[data-tab="+tab+"]:visible").first().click();
      await page.waitForSelector("#"+tab+".active");
      if(tab==="templates") {
        await page.waitForSelector("#routineList .folder-group",{state:"attached"});
        await page.evaluate(()=>fixture.activateTab("plans"));
        await page.waitForSelector("#planList .item",{state:"attached"});
        await page.evaluate(()=>fixture.activateTab("templates"));
      }
    }
    await page.getByText("Smart training",{exact:true}).first().click();
    await page.locator("#generateAdaptiveSessionBtn").click();
    await page.waitForFunction(()=>document.querySelector("#adaptiveEngineOutput")?.textContent.includes("Final fit"));
    assert.ok(await page.locator("#smartItinerary article").count()>0);
    console.log("OK shortcuts, navigation, advanced Smart Builder");
    const backup=await page.evaluate(()=>{
      const d=structuredClone(fixture.data),r=d.routines[0],createdAt=new Date().toISOString();
      d.routines=[{...r,recommendationMode:"active",scoring:"success_rate"}];
      d.plans=[];
      d.sessions=[{id:"s1",startedAt:createdAt,endedAt:createdAt,routineIds:[r.id]}];
      d.logs=[{id:"log1",routineId:r.id,sessionId:"s1",createdAt,attempts:10,score:7,scoring:"success_rate"}];
      return d;
    });
    async function restore(data){
      messages.length=0;
      await page.locator("#importJsonInput").setInputFiles({name:"test.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))});
      await page.waitForFunction(()=>!document.querySelector("#importJsonInput").value);
      console.log(messages.at(-1));
    }
    const old=structuredClone(backup);
    old.routines[0].scoring="progressive_completion";old.routines[0].totalUnits=15;
    old.logs=[1,5].map((n,i)=>({...old.logs[0],id:"remaining"+i,score:0,normalizedScore:0,notes:n+" reds left",scoring:"points"}));
    old.sessions[0].logIds=old.logs.map(l=>l.id);
    await restore(old);await reload();
    if(process.argv.includes("--clearance")){
      await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("regular")});
      await page.selectOption("#freeRoutineSelect",old.routines[0].id);
      await page.click("#startFreeSessionBtn");
      await page.click('[data-action=cb-track][data-value=Clearance]');
      await page.fill('[data-setfield=left]',"4");await page.locator('[data-setfield=left]').blur();
      assert.equal(await page.locator(".score68 strong").innerText(),"11 / 15");
      await page.click('[data-action=cb-saveset][data-value=again]');
      await page.waitForFunction(()=>fixture.data.logs.at(-1)?.setDetail?.remaining===4,null,{timeout:3500});
      assert.equal(Number(await page.evaluate(()=>fixture.data.logs.at(-1).score)),11);
      assert.deepEqual(errors,[]);console.log("OK 4 remaining, 11 cleared, original input retained");return;
    }

    await page.evaluate(()=>fixture.historyPanel());
    await page.locator("[data-action=cb-v-suggest]").click();
    assert.equal(await page.locator(".use72:checked").count(),0);
    for(const box of await page.locator(".use72").all())await box.check();
    await page.locator("[data-action=cb-batch]").click();
    await page.waitForFunction(()=>fixture.data.healthAudit.length===1,null,{timeout:3500});
    assert.deepEqual(await page.evaluate(()=>fixture.data.logs.map(l=>l.score).sort()),[10,14]);
    await reload();await page.evaluate(()=>fixture.historyPanel());
    await page.locator("[data-action=cb-reverse]").first().evaluate(b=>b.closest("details").open=true);
    await page.locator("[data-action=cb-reverse]").click();
    await page.waitForFunction(()=>!fixture.data.healthAudit.length,null,{timeout:3500});
    assert.deepEqual(await page.evaluate(()=>fixture.data.logs.map(l=>[l.score,l.scoring])),[[0,"points"],[0,"points"]]);
    await page.locator("#cbSheet [data-action=cb-close]").click();
    console.log("OK synthetic bulk conversion and undo across reload");
    {
      const source=structuredClone(backup);
      await restore(source);await reload();
      const lib=()=>page.evaluate(()=>fixture.activateTab("templates"));
      await lib();
      const tap=s=>page.locator(s).first().tap();
      await tap(".import87 summary");await tap("[data-action=cb-visual]");
      await tap("#sample73");
      await tap("#add73");
      await tap("#xpSheet [data-action=cb-diagram]");
      await tap("[data-mode=red]");
      const rect=await page.locator(".designer-board svg").boundingBox();await page.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height*.36);
      await tap(".designer-dialog [data-action=mirror]");
      await tap(".designer-dialog [data-action=rotate]");
      await tap(".designer-dialog [data-action=save]");
      await page.waitForSelector("#xpSheet .visual73");
      await tap("#xpSheet [data-action=cb-positions]");await tap("#copies73 button");await page.waitForSelector(".designer-dialog [data-index='21']");await tap(".designer-dialog [data-action=close]");const saved=await page.evaluate(()=>fixture.data);await restore(saved);await reload();
      await reload();await lib();
      const final=await page.evaluate(()=>fixture.data);
      const drill=final.routines.find(r=>r.name.startsWith("Stop the white"));
      assert.equal(final.practice72.diagrams[drill.id].items.length,8);
      assert.equal(final.practice72.diagrams[drill.id].items[1].x,1439);
      assert.equal(final.routines.length,source.routines.length+1);
      assert.deepEqual(final.logs.map(l=>[l.id,l.score]),source.logs.map(l=>[l.id,l.score]));
      assert.deepEqual(errors,[]);console.log("OK visual exercise, touch, mirror, restore, scores",final.logs.length);
    }
    if(process.argv.includes("--development")){
      const source=structuredClone(backup);
      await restore(source);await reload();
      await page.evaluate(()=>fixture.activateTab("practice"));
      const lab=page.locator("#lab75"), view=k=>lab.locator("[data-view="+k+"]").click(),field=k=>lab.locator("[name="+k+"]"),fill=async values=>{for(const [k,v] of Object.entries(values))await field(k).fill(v)};
      await page.locator("[data-action=cb-match]").first().click();
      await fill({opponent:"Test opponent",won:"3",lost:"1",highestBreak:"42"});
      
      for(const summary of await lab.locator("summary").all())await summary.click();
      await fill({safety:"Strong",visits:"15, 42",focus:"Long potting"});
      await lab.locator("form button[type=submit]").first().click();
      await lab.getByText("Test opponent").first().waitFor();
      await view("journal");await fill({notes:"Test alignment",video:"clip.mp4",camera:"behind"});
      await field("logId").selectOption({index:1});
      await lab.locator("form button[type=submit]").click();
      await view("experiments");await fill({name:"Pause",change:"Wait one beat"});
      await field("routine").selectOption({index:1});
      await lab.locator("#experiment-new button").click();
      await fill({conclusion:"Retest"});await lab.locator("[data-finish] button").click();
      await view("profile");await fill({hand:"Left"});await lab.locator("form button").click();
      await lab.locator(".report75").click();
      for(const opt of [false,true]){
       if(opt){await page.check("#reportProfile");await page.check("#reportDevelopment")}
       const down=page.waitForEvent("download",{timeout:5000});await page.click("[data-action=cb-download]");
       const report=JSON.parse(fs.readFileSync(await (await down).path(),"utf8"));
       assert.equal(!!report.development,opt);assert.equal(!!report.playerProfile,opt);
       if(opt){assert.equal(report.development.matches[0].result,"Win");assert.equal(report.playerProfile.hand,"Left");assert.equal(report.development.journal[0].video,"clip.mp4");assert.equal(report.development.experiments[0].conclusion,"Retest")}
      }
      await reload();const saved=await page.evaluate(()=>fixture.data);await restore(saved);await reload();
      await context.setOffline(true);await reload();
      const final=await page.evaluate(()=>fixture.data);
      assert.deepEqual(final.practice72.player,saved.practice72.player);
      assert.deepEqual(final.logs.map(l=>[l.id,l.score]),source.logs.map(l=>[l.id,l.score]));
      assert.deepEqual(errors,[]);console.log("OK matches, journal, experiments, profile, report privacy, restore, offline, scores",final.logs.length);return;
    }
    if(process.argv.includes("--coaching")){
      const source=structuredClone(backup);
      await restore(source);await reload();
      const click=s=>page.locator(s+":visible").first().click({timeout:4000}), data=()=>page.evaluate(()=>fixture.data);
      await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("regular")});
      await click("[data-action=cb-quick78]");
      for(const [k,v] of Object.entries({name:"Bridge test",minutes:"15",attempts:"20",made:"11",notes:"Short bridge"}))await page.fill("#scratch78 [name="+k+"]",v);
      
      await click("#scratch78 button[type=submit]");
      await click("[data-action=cb-quick78]");await click(".scratchConvert");await click(".scratchClose");
      assert.equal((await data()).routines.length,source.routines.length+1);
      await click(".mobile-nav-btn[data-tab=coach77]");await click("#coach77 [data-action=cb-report]");
      for(const include of [false,true]){
       if(include){await page.check("#bundle79");await page.check("#context79");await page.fill("#question79","Plan 45 minutes");await page.selectOption("#reportKind","Plan next practice")}
       const down=page.waitForEvent("download",{timeout:5000});await click("[data-action=cb-download]");
       const report=JSON.parse(fs.readFileSync(await (await down).path(),"utf8"));
       assert.equal(!!report.quickPractice,include);assert.equal(!!report.responseExample,include);
       if(include){
        assert.equal(report.quickPractice[0].made,11);assert.ok(report.prompt.includes("45 minutes"));
        await click("[data-action=cb-close]");await click("[data-action=cb-import79]");
        const b=report.responseExample;const drill=b.programme.sessions[0].drills[0];
        b.programme.sessions[0].drills=[drill,{...drill,minutes:20},{...drill,minutes:15}];
        await page.locator("#file79").setInputFiles({name:"test.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(b))});
        await page.waitForSelector("#accept79",{state:"attached",timeout:3500}).catch(async e=>{console.log(await page.innerText("#preview79"));throw e});
        for(const v of ["advice","programme","ex0","trial0"])await page.check("#preview79 input[value="+v+"]");
        await page.locator("#preview79").evaluate(el=>el.scrollIntoView({block:"start"}));
        await click("#accept79");await page.waitForSelector("#cbSheet",{state:"hidden",timeout:3000}).catch(e=>{console.log(messages.at(-1));throw e});
       }
      }
      const saved=await data();
      assert.equal(saved.plans.length,source.plans.length+1);assert.equal(saved.routines.length,source.routines.length+2);
      assert.equal(saved.practice72.player.experiments.length,1);assert.equal(saved.practice72.advice79.length,1);
      assert.deepEqual(saved.routines.slice(0,source.routines.length).map(x=>x.target),source.routines.map(x=>x.target));
      await click("[data-action=cb-import79]");
      const target=saved.routines.find(r=>!r.isDeleted&&r.scoring==="success_rate"&&+r.target!==10&&(!+r.stretchTarget||+r.stretchTarget>=10));
      assert.ok(target);
      const adj={format:"snooker-coach/2",assessment:"Target test",targets:[{routineId:target.id,target:10}]};
      await page.locator("#file79").setInputFiles({name:"target.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(adj))});
      await page.check("#preview79 input[value=goal0]");await click("#accept79");await page.waitForSelector("#cbSheet",{state:"hidden",timeout:3500});
      const revised=await data(),r=revised.routines.find(x=>x.id===target.id);
      assert.equal(r.target,10);assert.ok(r.targetHistory.some(p=>p.target===10));
      assert.equal(revised.practice72.advice79.length,1);
      console.log("OK separate approved target update");
      await restore(revised);await reload();await context.setOffline(true);await reload();
      await click(".mobile-nav-btn[data-tab=coach77]");await click("#coach77 [data-action=cb-p-plan]");
      await click("[data-action=cb-p-launch]");
      await click("#focusV2Modal [data-state=logging]");await click(".flow-title");await click("[data-action=cb-route78]");
      await page.fill("#budget78","15");await click("#fit78");
      
      assert.equal(await page.locator(".s78-budget strong").innerText(),"15 min");
      await click(".s78-apply");await reload();await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("regular")});
      await click("#resumePractice");
      if(await page.locator("#focusV2Modal [data-state=logging]:visible").count())await click("#focusV2Modal [data-state=logging]");
      await click(".flow-title");await click("[data-action=cb-route78]");
      assert.equal(await page.locator(".s78-budget strong").innerText(),"15 min");
      console.log("OK revised route persisted offline");
      assert.deepEqual((await data()).logs.map(l=>[l.id,l.score]),source.logs.map(l=>[l.id,l.score]));
      assert.deepEqual(errors,[]);console.log("OK scratch, bundle, privacy, restore, scores");return;
    }
    const practiceHistory=days=> {
      const logs=days.map((age,i)=>({...backup.logs[0],id:"sample"+i,sessionId:"session"+i,createdAt:new Date(Date.now()-age*86400000).toISOString(),normalizedScore:70}));
      return {...backup,logs,sessions:logs.map(l=>({...backup.sessions[0],id:l.sessionId,startedAt:l.createdAt,endedAt:l.createdAt}))};
    };
    const training=practiceHistory([4,3,2,1,0]);
    training.routines=Array.from({length:5},(_,i)=>({...backup.routines[0],name:"Drill "+i,id:i?"drill"+i:backup.routines[0].id,canonicalId:"training"+i,category:"potting",duration:10,attempts:10,target:70}));
    await restore(training);
    await reload();
    await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("smart")});
    await page.selectOption("#adaptiveDuration","30");
    await page.selectOption("#smartProgramme","cycle");
    await page.locator("#generateAdaptiveSessionBtn").click();
    const itinerary=page.locator("#smartItinerary");
    await itinerary.waitFor();
    assert.match(await itinerary.innerText(),/Session 1 of 4/);
    const swap=page.locator("[data-smart-swap]").last();
    await swap.selectOption({index:1});
    const names=await itinerary.locator("article strong").allTextContents();
    assert.ok(names.length>=2 && names.length<=3);
    await page.locator("#saveStartAdaptiveSessionBtn").click();
    const errorsInBuilder=await page.evaluate(()=>JSON.parse(localStorage.getItem("snookerPracticePWA.errorLog")||"[]").map(e=>e.message).filter(m=>m?.includes("is not defined")));
    assert.deepEqual(errorsInBuilder,[]);
    await page.waitForSelector("#focusV2Modal:not(.hidden)");
    const plans=await page.evaluate(()=>fixture.data.plans);
    assert.equal(plans.length,1);
    assert.deepEqual(plans[0].smartSessionMeta.sequence.map(r=>r.name),names.map(n=>n.split(". ")[1].split(" ·")[0]));
    assert.ok(plans[0].smartSessionMeta.estimatedMinutes<=30);
    const tap=async selector=>page.locator("#focusV2Modal "+selector+":visible").first().click();
    await tap('[data-action="focus-v2-toggle-settings"]');
    await page.selectOption('[data-flow=behavior]',"Guided");
    await tap('[data-action="focus-v2-toggle-settings"]');
    await tap('[data-state="logging"]');
    await page.locator('[data-quick87="score"]').fill("7");
    await tap('[data-action="focus-v2-save-draft"]');
    await page.waitForSelector(".focus-v2-review");
    await tap('[data-action="focus-v2-next-or-repeat"]');
    await tap('[data-state="logging"]');
    await page.locator('[data-quick87="score"]').fill("6");
    await tap('[data-action="focus-v2-save-draft"]');
    if(names.length===3){
      await tap('[data-action="focus-v2-next-or-repeat"]');
      await tap('[data-state="logging"]');
      await page.locator('[data-quick87="score"]').fill("5");
      await tap('[data-action="focus-v2-save-draft"]');
    }
    await tap('[data-action="focus-v2-open-reflection"]');
    await tap('[data-action="focus-v2-save-reflection"]');
    await page.waitForFunction(()=>fixture.data.sessions.at(-1)?.smartOutcomes?.length && fixture.data.sessions.at(-1).reflection);
    await page.waitForFunction(()=>document.querySelector("#sessionSummary")?.textContent.includes("Planned and actual results"));
    await reload();
    const record=await page.evaluate(()=>fixture.data.sessions.at(-1));
    assert.equal(record.logIds.length,names.length);
    assert.equal(record.smartOutcomes.length,names.length);
    assert.ok(record.reflection);
    await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("smart")});
    await page.selectOption("#smartProgramme","cycle");
    await page.locator("#generateAdaptiveSessionBtn").click();
    assert.match(await itinerary.innerText(),/Session 2 of 4/);
    console.log("OK swap, time limit, Focus V2, reflection, saved review and cycle advancement");
    await restore(practiceHistory([214,213,212,211,210]));
    await reload();
    await page.evaluate(()=>fixture.activateTab("stats"));
    await page.locator('[data-xp="tab"][data-value="Advanced"]').click();
    await page.locator("#statsPredictionsBtn").click();
    await page.waitForSelector(".drill-forecasts");
    const panel=page.locator(".drill-forecasts");
    assert.match(await panel.innerText(),/Refresh your baseline/);
    assert.equal(await page.evaluate(()=>fixture.hasTargetEvidence(fixture.data.routines[0])),false);
    assert.match(await panel.innerText(),/3 historical checks/);
    await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("smart")});
    await page.locator("#generateAdaptiveSessionBtn").click();
    assert.match(await itinerary.innerText(),/Return assessment/);
    await page.evaluate(()=>fixture.setPracticeMainTab("regular"));
    const click64=async sel=>page.locator(sel+":visible").first().click({timeout:3000});
    await click64('[data-action=cb-ready]');
    await page.waitForSelector("#cbSheet [data-action=cb-backup]",{timeout:3000});
    await click64('#cbSheet [data-action=cb-close]');
    await click64('[data-action=cb-preview]');
    assert.equal(await page.locator(".cb-list>div").count(),9);
    await click64('#cbSheet [data-action=cb-start]');
    await click64(".session-details summary");
    await page.selectOption("[data-field=energy]","4");
    await page.fill("[data-field=variation]","Straight red");
    await click64('#focusV2Modal [data-state=logging]');
    await click64('[data-action=focus-v2-toggle-settings]');
    await click64('.focus-v2-settings-panel .flow-options summary');
    await page.selectOption('#focusV2Body [data-flow=size]',"Large");
    await click64('[data-action=focus-v2-toggle-settings]');
    await page.evaluate(()=>fixture.setMode("numeric"));
    await page.locator('[data-quick87=score]').fill("10");
    assert.equal(await page.locator('[data-quick87=score]').inputValue(),"10");
    await page.locator('[data-quick87=score]').clear();    await page.evaluate(()=>fixture.setMode("success-failure"));
    await click64('[data-outcome=miss]');
    await click64('.cb-tags [data-value=Pace]');
    assert.equal(await page.evaluate(()=>fixture.data.logs.at(-1).mistakeTag),"Pace");
    await click64('.plan88');
    await click64('[data-action=cb-move]');
    await page.selectOption("#cbAdd",{index:1});
    await click64('[data-action=cb-add]');
    assert.equal(await page.locator(".flow-plan>div").count(),10);
    await click64('#cbSheet [data-action=cb-close]');
    await click64('[data-action=cb-v-end]');
    await click64('[data-action=cb-v-later]');
    await reload();
    await page.evaluate(()=>fixture.activateTab("practice"));
    await click64('#resumePractice');
    assert.equal(await page.locator('.cb-paused').count(),0);
    await click64('[data-action=cb-v-end]');
    await click64('[data-action=cb-unrated]');
    await click64('[data-action=cb-unrated][data-value="Not started"]');
    await click64('#focusV2Modal [data-state=logging]');
    await click64('#focusV2Modal [data-state=review]');
    await click64('[data-action=focus-v2-open-reflection]');
    await click64('[data-action=focus-v2-save-reflection]');
    await click64('.flow-confirm button[value=ok]');
    await page.waitForSelector("#sessionSummary .cb-end",{timeout:3000});
    assert.match(await page.locator(".cb-end").innerText(),/Pace/);
    assert.equal(await page.evaluate(()=>fixture.data.logs.length),6);
    await click64('#sessionSummary [data-action=cb-report]');
    await page.selectOption("#reportPeriod","Entire history");
    assert.match(await page.locator("#reportCount").innerText(),/6 results/);
    await page.selectOption("#reportPeriod","Custom dates");
    assert.match(await page.locator("#reportCount").innerText(),/1 result/);
    await page.selectOption("#reportPeriod","Last session");
    const reviewDownload=page.waitForEvent("download",{timeout:4500});
    if(process.env.TEST_CHANNEL==="msedge")await page.screenshot({path:"../../ai-report.png"});
    await click64('[data-action=cb-download]');
    const report=JSON.parse(require("fs").readFileSync(await (await reviewDownload).path(),"utf8"));
    assert.equal(report.results.length,1);
    assert.equal(report.periodBests[0].score,0);
    assert.equal(report.results[0].setup.variation,"Straight red");
    assert.equal(report.results[0].context.energy,"4");
    assert.equal(report.results[0].mistakeTag,"Pace");
    assert.ok(report.results[0].elapsedMs>=0);
    assert.equal(report.sessions[0].reflection.note,undefined);
    await click64('#cbSheet [data-action=cb-close]');
    console.log("OK comeback after 210 days, tag, pause, recovery and finish");
    await restore(practiceHistory([4,3,2,1,0]));
    await reload();
    await page.evaluate(()=>fixture.activateTab("stats"));
    await page.locator('[data-xp="tab"][data-value="Advanced"]').click();
    await page.locator("#statsPredictionsBtn").click();
    await page.waitForSelector(".forecast-metrics");
    assert.match(await panel.innerText(),/weighted attempts/);
    assert.match(await panel.innerText(),/50 attempts/);
    assert.equal(await page.evaluate(()=>fixture.hasTargetEvidence(fixture.data.routines[0])),true);
    await page.locator(".forecast-drill details summary").first().click();
    assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.equal(await page.locator("#statsOutput").getByText("Prediction layer unavailable.",{exact:true}).count(),0);
    console.log("OK replay and return after 210 days at mobile width");
    await restore(backup);
    assert.match(messages.at(-1),/Backup imported/);
    const intact=async()=>assert.deepEqual(await page.evaluate(()=>fixture.data.logs.map(l=>[l.id,l.score,l.sessionId])),[["log1",7,"s1"]]);
    await reload();await intact();
    await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("smart")});
    await page.waitForFunction(()=>document.querySelector("#smartRecommendationBox").textContent.includes(fixture.data.routines[0].name));
    await page.evaluate(()=>fixture.setPracticeMainTab("regular"));
    console.log("OK lazy Library, Plans and Smart training after reload");
    await page.evaluate(()=>fixture.setPracticeMainTab("smart"));
    await page.getByText("Suggested focus",{exact:true}).click();
    await page.locator('#smartRecommendationBox [data-feedback="accepted"]').click();
    await page.waitForFunction(()=>fixture.data.recommendationFeedback.at(-1)?.action==="accepted");
    await page.evaluate(()=>fixture.setPracticeMainTab("pressure"));
    for(const id of ["startPressureSessionBtn","pressureMadeBtn","pressureMissBtn","pressureFinishBtn"]) await page.locator("#"+id).click();
    await page.waitForFunction(()=>fixture.data.logs.length===2 && !localStorage.getItem("snookerPracticePWA.pressureDraft"));
    await page.waitForSelector("#pressureSessionPanel",{state:"hidden"});
    await reload();
    assert.deepEqual(await page.evaluate(()=>[fixture.data.logs.length,fixture.data.logs.at(-1).normalizedScore,fixture.data.recommendationFeedback.at(-1)?.action]),[2,50,"completed"]);
    console.log("OK accepted recommendation and pressure log persisted");
    await restore(backup);
    await reload();
    const [download]=await Promise.all([page.waitForEvent("download"),page.evaluate(()=>document.querySelector("#exportJsonBtn").click())]);
    const exported=JSON.parse(fs.readFileSync(await download.path(),"utf8"));
    assert.equal(exported.logs[0].score,7);
    await restore(exported);await reload();await intact();
    await restore({...backup,logs:[...backup.logs,...backup.logs]});
    assert.match(messages.at(-1),/Duplicate ID/);
    await restore({...backup,logs:[{...backup.logs[0],id:"abort-restore"}]});
    assert.match(messages.at(-1),/Previous data retained/);
    await reload();await intact();
    await page.evaluate(()=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==="snookerPracticePWA.v3"){
          Storage.prototype.setItem=set;
          throw Error("simulated local storage failure");
        }
        return set.call(this,key,value);
      };
    });
    await restore({...backup,logs:[{...backup.logs[0],score:2}]});
    assert.match(messages.at(-1),/Previous data retained/);
    await reload();await intact();
    const draftKey="snookerPracticePWA.activeSessionDraft";
    await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({id:"unfinished",index:0,routineIds:[fixture.data.routines[0].id]})),draftKey);
    await reload();
    await restore(backup);
    assert.match(messages.at(-1),/unfinished session/);
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).id,draftKey),"unfinished");
    await page.evaluate(k=>localStorage.removeItem(k),draftKey);
    assert.equal(await page.evaluate(()=>{
      document.querySelector("#smartBuilderSameDayGuard").value="allow";
      return fixture.smartSessionFallbackPlan().routineIds.length;
    }),1);
    assert.deepEqual(await page.evaluate(()=>{
      document.querySelector("#smartBuilderSameDayGuard").value="block";
      return fixture.smartSessionFallbackPlan().routineIds;
    }),[]);
    await page.evaluate(()=>{fixture.activateTab("practice");fixture.setPracticeMainTab("smart")});
    await page.getByText("Focus, intensity & advanced options",{exact:true}).click();
    await page.selectOption("#smartBuilderSameDayGuard","block");
    await page.locator("#generateAdaptiveSessionBtn").click();
    assert.match(await itinerary.innerText(),/No eligible exercise/);
    assert.ok(await page.locator("#saveStartAdaptiveSessionBtn").isHidden());
    await page.locator("#saveStartAdaptiveSessionBtn").evaluate(button=>button.click());
    assert.equal(await page.evaluate(()=>fixture.data.plans.length),0);
    console.log("OK restore, rollback, repeat block");
    await page.evaluate(()=>sessionStorage.failures=1);
    await reload(); await intact();
    await page.evaluate(()=>sessionStorage.failures=3);
    await page.reload();await page.waitForSelector("#historyRecovery[open]");
    assert.equal(await page.evaluate(()=>sessionStorage.deletion),undefined);
    await page.evaluate(()=>sessionStorage.failures=0);
    await page.locator("#historyRecovery button").first().click();
    await page.waitForSelector("#historyRecovery",{state:"detached"});await ready();await intact();
    console.log("OK transient and persistent failures");
    brokenUpgrade=true;
    await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready;
      await caches.open("unrelated");
      await reg.update();
      const worker=reg.installing;
      if (!worker) throw Error("no update staged");
      await new Promise(resolve=>worker.onstatechange=()=>{if(worker.state==="redundant"||worker.state==="installed")resolve()});
      if(worker.state!=="redundant")throw Error("incomplete upgrade installed");
    });
    await context.setOffline(true);
    await reload();await intact();
    assert.deepEqual(errors,[]);
    console.log("OK failed upgrade and offline restart");
    await page.waitForSelector("#freeRoutineSelect option",{state:"attached"});
    await page.evaluate(()=>{
      fixture.activateTab("practice");
      fixture.setPracticeMainTab("regular");
      document.querySelector("#startFreeSessionBtn").click();
    });
    await page.locator('#focusV2Modal [data-state="logging"]:visible').first().click();
    await page.locator('[data-quick87=attempt]').fill("10");
    await page.locator('[data-quick87=score]').fill("8");
    await page.locator('[data-s88-edit-time]').click();await page.locator('[data-quick87=timeMinutes]').fill("5");
    await page.locator('[data-action=focus-v2-save-draft]').click();
    await page.locator('[data-action=finish87]').click();
    await page.waitForSelector("#focusV2Modal.hidden",{state:"attached"});
    await reload();
    assert.equal(await page.evaluate(()=>fixture.data.logs.at(-1).score),8);
    assert.deepEqual(errors,[]);
    await page.evaluate(()=>fixture.activateTab("stats"));
    await page.locator('[data-xp="tab"][data-value="Advanced"]').click();
    await page.locator("#statsPredictionsBtn").click();
    await page.waitForSelector(".drill-forecasts");
    assert.match(await panel.innerText(),/20 attempts/);
    console.log("OK regular offline score saved, reloaded and included in Predictions");
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());



