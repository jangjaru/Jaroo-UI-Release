const fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path');
const base=process.argv[2]||path.join(__dirname,'baseline'),candidate=process.argv[3]||path.join(__dirname,'candidate');
const oldJS=fs.readFileSync(path.join(base,'companion.user.js'),'utf8'),js=fs.readFileSync(path.join(candidate,'companion.user.js'),'utf8');
const oldCSS=fs.readFileSync(path.join(base,'theme.user.css'),'utf8'),css=fs.readFileSync(path.join(candidate,'theme.user.css'),'utf8');
function section(s,a,b){const start=s.indexOf(a),end=s.indexOf(b,start);assert(start>=0&&end>start);return s.slice(start,end)}
let passed=0;function pass(t){console.log('PASS',++passed,t)}
assert.equal(section(js,'// BEGIN_JAROO_MODEL','// END_JAROO_MODEL'),section(oldJS,'// BEGIN_JAROO_MODEL','// END_JAROO_MODEL'));pass('Original date/semantic/priority/status Model byte-identical');
assert.equal(section(js,'  function scanDelay(','  function runScan()'),section(oldJS,'  function scanDelay(','  function runScan()'));pass('Scroll scheduler unchanged');
assert.equal(section(js,'  function popupRecord(','  // v0.2: discover'),section(oldJS,'  function popupRecord(','  // v0.2: discover'));pass('Original verified More popup adapters unchanged');
const prefix=css.slice(0,css.indexOf('/* v0.6.0: optional')).trimEnd();
assert.equal(prefix,oldCSS.trimEnd().slice(0,-1).trimEnd().replace('@version      0.5.15','@version      0.6.0').replace('--jaroo-cal-style-version: 0.5.15;','--jaroo-cal-style-version: 0.6.0;'));pass('All baseline CSS rules preserved');
assert.equal((js.match(/^\/\/ @grant.*$/gm)||[]).join(),(oldJS.match(/^\/\/ @grant.*$/gm)||[]).join());
assert.equal((js.match(/^\/\/ @(?:match|updateURL|downloadURL|namespace).*$/gm)||[]).join(),(oldJS.match(/^\/\/ @(?:match|updateURL|downloadURL|namespace).*$/gm)||[]).join());
pass('Unchanged namespace, permission, match, automatic update URLs');
const model=section(js,'  const Model =','  // MODEL_END');
const methods=section(js,'  const NON_PROJECT=','  function syncPreferenceUI');
const pref=section(js,'  const PREF_DEFAULT=','  function loadPreferences');
const vm=require('node:vm'),context={projectFocus:''};vm.createContext(context);vm.runInContext(model+pref+methods+';this.api={Model,normalizePreferences,projectTags,matchesProject,isOpenDeadline,endedBefore,collectDayCounts,searchMatches,weekStart}',context);
const a=context.api,j=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(j(a.normalizePreferences({font:'large',grid:109,contrast:'bad',today:'no',secret:'DO NOT SAVE'})),{font:'large',grid:100,contrast:'normal',today:true,week:true,past:false,edges:true,urgent:true,density:true});pass('Preference whitelist clamps invalid input and discards content');
for(const [title,tags] of [['[ALPHA][마감] 제출',['ALPHA']],['13:00 [회의] [BETA] 일정',['BETA']],['[완료][중요] [제작] 작업',[]],['[ALPHA] [최종 마감 17:00] 제출',['ALPHA']],['일반 [ALPHA] 문장',[]],['[A][B] 준비',['A','B']]])assert.deepEqual(j(a.projectTags(title)),tags);
pass('Project tags exact prefix, reserved status/category/deadline excluded');
for(const r of [{date:'2026-12-19',deadline:true,titleConfidence:2},{date:'2026-12-20',deadline:true,titleConfidence:1}])assert(a.isOpenDeadline(r,'2026-12-19'));
for(const x of [{nativeDone:true},{semantic:{status:'completed'}},{semantic:{status:'stopped'}},{date:'2026-12-18'},{date:null},{isRange:true},{deadline:false},{titleConfidence:0}])assert(!a.isOpenDeadline({date:'2026-12-19',deadline:true,titleConfidence:2,...x},'2026-12-19'));
pass('Deadline excludes past/undated/range/native completion and terminal status');
const counts=a.collectDayCounts([{date:'2026-12-18',endDate:'2026-12-20',isRange:true,projects:['A']},{date:'2026-12-19',projects:['A']},{date:'2026-12-19',projects:['B']},{date:null,projects:['A']}],['2026-12-18','2026-12-19','2026-12-20'],'A');
assert.deepEqual(j([...counts]),[['2026-12-18',1],['2026-12-19',2],['2026-12-20',1]]);pass('Density counts deduplicated visible items by date, including range intersection');
