const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2],release=process.argv[3];
if(!base||!release)throw Error('Usage: node tests/ebook-reader-controls.verify.cjs <input-priority-module-dir> <release-module-dir>');
const src=(dir,n)=>fs.readFileSync(path.join(dir,n),'utf8');
const ind=src(release,'indicators.user.js');
function block(s,start,end){const a=s.indexOf(start),b=s.indexOf(end,a+start.length);assert(a>=0&&b>a,start);return s.slice(a,b)}
let passed=0;function check(n,f){f();console.log('PASS',++passed,n)}
const json=v=>JSON.parse(JSON.stringify(v));
const c={};vm.createContext(c);vm.runInContext(block(ind,'  function outlineHighlightParts(','  function outlineRoute(')+';this.exports={outlineHighlightParts,isOutlineShortcut,outlineReadingIndex,samplePercentile,performanceReport};',c);
const {outlineHighlightParts:h,isOutlineShortcut:key,outlineReadingIndex:idx,performanceReport:report}=c.exports;
check('Literal and Korean search highlighting, no HTML interpretation',()=>{
 for(const q of ['a.b','[a]','(x)','+','*','?','\\','^','$','{2}','|','<img>','한글','hello']){
  const label='시작 '+q+' / '+q.toUpperCase()+' 끝';const parts=json(h(label,q));
  assert.equal(parts.map(x=>x.value).join(''),label);assert.equal(parts.filter(x=>x.hit).length,2);
 }
 assert.deepEqual(json(h('내용','  ')),[{value:'내용',hit:false}]);
 assert.deepEqual(json(h('내용','자료')),[{value:'내용',hit:false}]);
 assert(ind.includes("label.append(node('mark',null,part.value))"));
 assert(ind.includes('document.createTextNode(part.value)'));
});
check('Shortcut only intended chord, no composing/global modifier collisions',()=>{
 let accepted=0;for(const altKey of [false,true])for(const shiftKey of [false,true])for(const ctrlKey of [false,true])for(const metaKey of [false,true])for(const code of ['KeyF','KeyA'])for(const repeat of [false,true])for(const isComposing of [false,true])for(const keyCode of [70,229])for(const defaultPrevented of [false,true]){
  const e={altKey,shiftKey,ctrlKey,metaKey,code,repeat,isComposing,keyCode,defaultPrevented};
  const expected=altKey&&shiftKey&&!ctrlKey&&!metaKey&&code==='KeyF'&&!repeat&&!isComposing&&keyCode!==229&&!defaultPrevented;
  assert.equal(key(e),expected);if(expected)accepted++;
 }assert.equal(accepted,1);
});
check('Reading position bounded binary search, disconnected and empty safely handled',()=>{
 const a=Array.from({length:2048},(_,i)=>({top:i*30,width:400,height:30}));
 for(const line of [-20,0,31,120,10000,1e9]){
  let reads=0;const i=idx(a,line,r=>{reads++;return r;});
  assert.equal(i,Math.min(a.length-1,Math.max(0,Math.floor(line/30))));assert(reads<=13);
 }
 assert.equal(idx([],10,()=>null),-1);assert.equal(idx(a,10,()=>null),-1);
});
check('Preferences validate, persist, reset, synchronize, storage denied fallback',()=>{
 const attrs=new Map(),root={getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)};
 let value=null,blocked=false,scheduled=0;
 const t={document:{documentElement:root},localStorage:{getItem(){if(blocked)throw Error('blocked');return value},setItem(k,v){if(blocked)throw Error('blocked');value=v}},schedule:()=>scheduled++,PASS:{SENT:4},conversationOutline:null};
 vm.createContext(t);vm.runInContext(block(ind,'  const READING_KEY=','  // Match literal substrings')+';this.api={normalizeReading,readReading,applyReading,changeReading,onReadingStorage,disposeReading};',t);
 const a=t.api;a.applyReading();assert.equal(attrs.size,0);
 assert.deepEqual(json(a.normalizeReading({size:'large',width:'bogus'})),{size:'large',width:'default'});
 assert.equal(a.changeReading({size:'xlarge',width:'wide'}),true);assert.equal(attrs.get('data-ebook-reading-size'),'xlarge');assert.equal(attrs.get('data-ebook-reading-width'),'wide');
 value='{"size":"compact","width":"narrow"}';a.onReadingStorage({key:'jaroo-ebook-reading-v1'});assert.equal(attrs.get('data-ebook-reading-size'),'compact');
 a.changeReading({size:'default',width:'default'});assert.equal(attrs.size,0);
 blocked=true;assert.equal(a.changeReading({size:'large',width:'wide'}),false);assert.equal(attrs.size,2);a.disposeReading();assert.equal(attrs.size,0);assert(scheduled>=4);
});
check('Performance measurements explicit and guarded, no sample when inactive',()=>{
 for(const n of ['clock.user.js','status.user.js','indicators.user.js']){
  let time=10;const t={disposed:false,performance:{now:()=>time}};vm.createContext(t);
  vm.runInContext(block(src(release,n),'  let perfSample=null;',n==='indicators.user.js'?'  function timed(':n==='clock.user.js'?'  function place(){':'  function refresh(){')+';this.a={beginPerformanceSample,addPerformanceSample,endPerformanceSample};',t);
  const a=t.a;a.addPerformanceSample('test',99);assert.equal(a.endPerformanceSample(),null);assert.equal(a.beginPerformanceSample(),true);
  a.addPerformanceSample('test',2);a.addPerformanceSample('test',8);time=110;
  assert.deepEqual(json(a.endPerformanceSample()),{durationMs:100,passes:{test:{runs:2,totalMs:10,peakMs:8}}});
  assert.equal(a.endPerformanceSample(),null);t.disposed=true;assert.equal(a.beginPerformanceSample(),false);
 }
 const output=report({durationMs:8000,input:[1,8,5],long:[64],longSupported:true,modules:{Indicators:{passes:{nav:{runs:2,totalMs:10,peakMs:8}}},Clock:null,Status:{passes:{}}},partial:false});
 for(const s of ['8.0초','3회','8.0ms','64.0ms','2회 · 5.0 / 8.0','미설치 또는 미지원','실행 없음'])assert(output.includes(s),s);
 assert(report({durationMs:3,input:[],long:[],longSupported:false,modules:{},partial:true}).includes('미지원'));
});
check('Prior layout CSS byte-identical except version and opt-in rules; no default width selector',()=>{
 const baseline=src(base,'theme.user.css').replaceAll('0.3.10','0.3.11');
 const updated=src(release,'theme.user.css');
 const first=updated.indexOf('  /* 0.3.11 — optional reading preferences');
 assert(first>0);assert.equal(updated.slice(0,first).trimEnd(),baseline.slice(0,baseline.lastIndexOf('}')).trimEnd());
 const appended=updated.slice(first);assert(appended.includes('--eb-reading-settings-version:1'));
 for(const line of appended.split('\n').filter(l=>l.includes('max-width:')||l.includes('max-inline-size:')))assert(line.includes('var(--eb-optional-reading-width)'));
 assert(appended.includes('[data-ebook-reading-width="narrow"]'));assert(appended.includes('[data-ebook-reading-width="wide"]'));
});
check('Clock and Status original core functions byte-identical, diagnostic wrappers only',()=>{
 const clockA=src(base,'clock.user.js'),clockB=src(release,'clock.user.js');
 assert.equal(block(clockA,'  function place() {','  function refresh() {').trimEnd(),block(clockB,'  function placeCore() {','  function refresh(){').trimEnd().replace('placeCore()','place()'));
 assert.equal(block(clockA,'  function refresh() {','  function dispose() {'),block(clockB,'  function refreshCore() {','  function dispose() {').replace('refreshCore()','refresh()'));
 const statusA=src(base,'status.user.js'),statusB=src(release,'status.user.js');
 assert.equal(block(statusA,'  function refresh() {','  function dispose() {'),block(statusB,'  function refreshCore() {','  function dispose() {').replace('refreshCore()','refresh()'));
});
check('No regression in previous input scheduling, status key handling and classifier',()=>{
 const original=src(base,'indicators.user.js');
 for(const [a,b] of [['function visualWorkDelay(','  function cancelVisualDelay'],['  function armComposerQuietTimer(','  function observeEditing(']])assert.equal(block(original,a,b),block(ind,a,b));
 const oldStatus=src(base,'status.user.js'),newStatus=src(release,'status.user.js');
 for(const [a,b] of [['    function buttonKind(','    function buttonKey('],['    function noteSubmit(','    function suspend(']])assert.equal(block(oldStatus,a,b),block(newStatus,a,b));
});
console.log('groups passed:',passed,'(source/mocked checks; not live browser or paint timing)');
