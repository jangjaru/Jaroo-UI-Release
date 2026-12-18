const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const f=process.argv[2]||path.join(__dirname,'v061','companion.user.js');
const s=fs.readFileSync(f,'utf8');
const exportsCode='window.testApi={setupUI,updatePreferences,normalizePreferences,projectTags,searchMatches,queueSearch,highlightTitle,collectDayCounts,refreshProjectOptions,renderSummary,showDiagnostics,startProfile,stopProfile,applyPreferences,dispose,setCategoryFocus,categoryLeaf,paintRecord,categoryKey,read:()=>({displayPrefs,projectFocus,categoryFocus,findQuery}),setRecords:(r,d)=>{records=r;coverage=new Set(d);panelRevision++;},setPanel:(v)=>{panelOpen=v;},setQuery:(q)=>{findQuery=q;}};';
const script=s.replace(/\}\)\(\);\s*$/,exportsCode+'})();');
let storage=new Map(),timer=0,frame=0,frames=new Map(),timers=new Map(),events=[],blocked=false,now=500;
class NodeMock {
 constructor(tag){this.tagName=tag;this.children=[];this.attrs=new Map();this.dataset={};this.listeners={};this.parentElement=null;this._text='';this.value='';this.checked=false;this.open=false;this.hidden=false;this.style={setProperty(){},getPropertyValue(){return ''},getPropertyPriority(){return ''},removeProperty(){}};}
 set id(v){this.setAttribute('id',v)}get id(){return this.getAttribute('id')||''}
 get options(){return this.children}get isConnected(){return this===root||!!this.parentElement?.isConnected}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 get childElementCount(){return this.children.length}
 append(...items){for(const c of items){c.parentElement=this;this.children.push(c)}}
 appendChild(c){this.append(c);return c}replaceChildren(...items){this.children=[];this._text='';this.append(...items)}
 setAttribute(k,v){this.attrs.set(k,String(v))}getAttribute(k){return this.attrs.has(k)?this.attrs.get(k):null}
 hasAttribute(k){return this.attrs.has(k)}removeAttribute(k){this.attrs.delete(k)}
 attachShadow(){this.shadowRoot=new NodeMock('shadow');this.shadowRoot.parentElement=this;return this.shadowRoot}
 walk(){return this.children.flatMap(c=>[c,...c.walk()])}
 getElementById(id){return this.walk().find(n=>n.id===id)||null}
 querySelectorAll(sel){const m=sel.match(/^\[data-filter\]$/);if(m)return this.walk().filter(n=>n.dataset.filter);return []}
 querySelector(sel){return null}
 addEventListener(k,fn){(this.listeners[k]||=[]).push(fn)}
 removeEventListener(){}
 fire(k,event){for(const fn of this.listeners[k]||[])fn(event)}
 closest(){return null}matches(sel){return sel==='span,div'&&['span','div'].includes(this.tagName)}contains(node){return this===node||this.walk().includes(node)}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null}
 focus(){this.focused=true}scrollIntoView(){}
}
const root=new NodeMock('html'),body=new NodeMock('body'),head=new NodeMock('head');root.append(head,body);
const document={documentElement:root,head,body,hidden:false,createElement:t=>new NodeMock(t),createTextNode:v=>{const n=new NodeMock('#text');n.textContent=v;return n},querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){}};
const window={addEventListener(){},removeEventListener(){}};window.top=window.self=window;
const c={window,document,location:{hostname:'calendar.google.com',pathname:'/calendar/u/0/r/month',search:''},MutationObserver:class{observe(){}disconnect(){}},ResizeObserver:class{observe(){}disconnect(){}},performance:{now:()=>now},localStorage:{getItem(k){if(blocked)throw Error('blocked');return storage.get(k)||null},setItem(k,v){if(blocked)throw Error('blocked');storage.set(k,v)}},
 setTimeout(fn,ms){timers.set(++timer,{fn,ms});return timer},clearTimeout:id=>timers.delete(id),requestAnimationFrame:fn=>{frames.set(++frame,fn);return frame},cancelAnimationFrame:id=>frames.delete(id),getComputedStyle(node,pseudo){return {content:pseudo==='::before'?(node.pseudoContent||'none'):undefined,getPropertyValue:k=>k==='--jaroo-cal-style-version'?'0.6.1':'#EFF1F2'}},Element:NodeMock,Date,Intl,console, navigator:{clipboard:{writeText:async()=>{}}}};
vm.createContext(c);vm.runInContext(script,c);const a=window.testApi;
assert(a);assert.equal(window.__jarooCalendarCompanionV1.version,'0.6.1');
a.setupUI();const sh=body.getElementById('jaroo-calendar-companion-v1').shadowRoot;
for(const id of ['jaroo-cal-search','jaroo-cal-project','jaroo-cal-summary','jaroo-cal-settings','jaroo-cal-pref-font','jaroo-cal-pref-grid','jaroo-cal-pref-contrast','jaroo-cal-pref-kind','jaroo-cal-category-focus','jaroo-cal-pref-past','jaroo-cal-pref-urgent','jaroo-cal-pref-density','jaroo-cal-pref-edges','jaroo-cal-pref-today','jaroo-cal-pref-week','jaroo-cal-diagnostic-text'])assert(sh.getElementById(id),id);
console.log('PASS full script boot + shadow panel builds all new and existing controls');
const change=(id,prop,val)=>{const el=sh.getElementById(id);el[prop]=val;sh.fire('change',{target:el});};
change('jaroo-cal-pref-font','value','large');change('jaroo-cal-pref-past','checked',true);change('jaroo-cal-pref-contrast','value','strong');change('jaroo-cal-pref-grid','value','10');
assert.equal(root.getAttribute('data-jaroo-cal-pref-font'),'large');assert.equal(root.getAttribute('data-jaroo-cal-pref-past'),'true');assert.equal(root.getAttribute('data-jaroo-cal-pref-grid'),'10');
const saved=JSON.parse(storage.values().next().value);assert.deepEqual(Object.keys(saved).sort(),['font','grid','contrast','kind','today','week','past','edges','urgent','density'].sort());assert.equal(saved.grid,10);
blocked=true;a.updatePreferences({font:'small'});assert.equal(root.getAttribute('data-jaroo-cal-pref-font'),'small');blocked=false;
console.log('PASS preference change controls, safe persistence and denied-storage fallback');
a.setQuery('한글');const n=new NodeMock('span');a.highlightTitle(n,'[A] 한글은 한글!');assert.equal(n.textContent,'[A] 한글은 한글!');assert.equal(n.children.filter(x=>x.tagName==='mark').length,2);
for(const t of ['[x]','<img>','a.b','*','\\','+','?','{2}','$']){a.setQuery(t);const n=new NodeMock('span');a.highlightTitle(n,'문장 '+t+' 끝');assert.equal(n.textContent,'문장 '+t+' 끝');assert.equal(n.children.filter(x=>x.tagName==='mark').length,1)}
console.log('PASS literal Korean and special-character search highlighting; no HTML injection');
const rec=[{title:'[ALPHA] [회의] 시험',projects:['ALPHA'],date:'2026-12-19',semantic:{category:'meeting'},titleConfidence:2},{title:'[BETA] [마감] 시험',projects:['BETA'],date:'2026-12-20',deadline:true,semantic:{category:'action'},titleConfidence:2}];
a.setRecords(rec,['2026-12-19','2026-12-20']);a.refreshProjectOptions();const opts=sh.getElementById('jaroo-cal-project').children;assert.deepEqual(opts.map(o=>o.value),['','ALPHA','BETA']);
console.log('PASS project dropdown built from current records only');
a.setPanel(true);a.queueSearch('시험');const searchId=frame;const callback=frames.get(searchId);frames.delete(searchId);callback();assert.equal(a.read().findQuery,'시험');
assert(sh.getElementById('jaroo-cal-list').textContent.includes('ALPHA'));
console.log('PASS search renders from current records in a single frame without scanning native DOM');
a.setPanel(true);sh.getElementById('jaroo-cal-summary').open=true;a.renderSummary();const summary=sh.getElementById('jaroo-cal-summary-body');assert(summary.textContent.includes('확인된 일정2'));assert(summary.textContent.includes('예정 마감'));
console.log('PASS summary renders count/category/confirmed upcoming deadline');
change('jaroo-cal-pref-kind','value','icon');assert.equal(root.getAttribute('data-jaroo-cal-pref-kind'),'icon');
change('jaroo-cal-category-focus','value','meeting');assert.equal(a.read().categoryFocus,'meeting');
assert(sh.getElementById('jaroo-cal-list').textContent.includes('ALPHA'));
assert(!sh.getElementById('jaroo-cal-list').textContent.includes('BETA'));
assert.equal(root.getAttribute('data-jaroo-cal-pref-focus'),'true');
change('jaroo-cal-project','value','BETA');
assert(!sh.getElementById('jaroo-cal-list').textContent.includes('ALPHA'));
assert(!sh.getElementById('jaroo-cal-list').textContent.includes('BETA'));
a.setCategoryFocus('meeting',{toggle:true});assert.equal(a.read().categoryFocus,'');
assert(sh.getElementById('jaroo-cal-list').textContent.includes('BETA'));
assert(!JSON.stringify([...storage.values()]).includes('BETA'));
assert(!JSON.stringify([...storage.values()]).includes('categoryFocus'));
change('jaroo-cal-project','value','');a.setCategoryFocus('action',{toggle:true});
change('jaroo-cal-semantic-enabled','checked',false);assert.equal(a.read().categoryFocus,'');
assert.equal(sh.getElementById('jaroo-cal-category-focus').disabled,true);
change('jaroo-cal-semantic-enabled','checked',true);
console.log('PASS category dropdown, single selection/re-click reset, combined project focus, disable handling and no storage of focus');
a.startProfile();const sample=[...timers].find(([id,x])=>x.ms===8000);assert(sample);a.stopProfile();assert(![...timers.values()].some(x=>x.ms===8000));
a.startProfile();const [id,job]=[...timers].find(([id,x])=>x.ms===8000);timers.delete(id);now+=8000;job.fn();const report=JSON.parse(sh.getElementById('jaroo-cal-diagnostic-text').value);assert.equal(report.sample.elapsedMs,8000);assert(!JSON.stringify(report).includes('ALPHA'));console.log('PASS performance profiling explicit, cancellable, bounded and redacted');
const parent=new NodeMock('div'),time=new NodeMock('span'),title=new NodeMock('span');time.textContent='13:00';title.textContent='[회의] 검토';parent.append(time,title);
assert.equal(a.categoryLeaf({node:parent,titleNodes:[time,title]}),title);
const occupied=new NodeMock('span');occupied.pseudoContent='"native"';occupied.textContent='행사';parent.append(occupied);
assert.equal(a.categoryLeaf({node:parent,titleNodes:[occupied]}),null);
assert.equal(a.categoryLeaf({node:parent,titleNodes:[parent]}),null);
console.log('PASS category prefix uses distinct title leaf, skips time and native pseudo-content');
a.dispose();assert(!body.getElementById('jaroo-calendar-companion-v1'));assert.equal(root.getAttribute('data-jaroo-cal-pref-font'),null);assert.equal(window.__jarooCalendarCompanionV1,undefined);console.log('PASS dispose cleans preference attrs, shadow host and runtime');
