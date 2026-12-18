const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('fs'),crypto=require('crypto');
// Usage: node tests/ebook-input-priority.verify.cjs <base-module-dir> <candidate-module-dir>
const dirs={baseline:process.argv[2],candidate:process.argv[3]};
if(!dirs.baseline||!dirs.candidate)throw Error('Provide both module directories.');
const src=(v,n)=>fs.readFileSync(require('node:path').join(dirs[v],n),'utf8');
const indicator=v=>src(v,'indicators.user.js'),status=v=>src(v,'status.user.js');
function block(s,start,end){const a=s.indexOf(start),b=s.indexOf(end,a+start.length);assert(a>=0&&b>a);return s.slice(a,b)}
const PASS={NAV:1,COMPOSER:2,SENT:4,HEADER:8,DIVIDER:32};let passed=0;
function check(name,f){f();passed++;console.log('PASS',name);}
function scheduler(variant){
 const sc={PASS,composerQuietUntil:0,composing:false};vm.createContext(sc);vm.runInContext(block(indicator(variant),'function visualWorkDelay(','  function cancelVisualDelay')+';this.delay=visualWorkDelay;',sc);return sc;
}
const old=scheduler('baseline'),next=scheduler('candidate');
check('CSS and Clock exact byte parity',()=>{for(const n of ['theme.user.css','clock.user.js'])assert.equal(crypto.createHash('sha256').update(src('baseline',n)).digest('hex'),crypto.createHash('sha256').update(src('candidate',n)).digest('hex'))})
check('Idle/scroll scheduler equivalence for 512 conditions',()=>{
 for(const now of [0,10,50,110,179,180,400,1000])for(const sinceScroll of [0,60,110,250])for(const sinceQueued of [0,100,180,300])for(const mask of [1,4,8,47])assert.equal(next.delay(now,now-sinceScroll,now-sinceQueued,false,mask,now-1,false),old.delay(now,now-sinceScroll,now-sinceQueued,false,mask))
})
check('Input-first, upper bound, urgent navigation and attachment-only path',()=>{
 assert.equal(next.delay(100,-Infinity,100,false,PASS.NAV,280,false),180);
 assert.equal(next.delay(550,-Infinity,100,false,PASS.SENT,730,true),50);
 assert.equal(next.delay(600,-Infinity,100,false,PASS.NAV,780,true),0);
 assert.equal(next.delay(100,-Infinity,100,true,47,280,true),0);
 assert.equal(next.delay(100,-Infinity,100,false,PASS.COMPOSER|PASS.DIVIDER,280,true),0);
 assert.equal(next.delay(100,-Infinity,100,false,47,280,true),180);
})
function simulate(s){
 // Virtual queue: 50 input/related visual notifications, 40ms apart.
 // 16ms frame quantization. Only the exact original delay function differs.
 let queued=null,wake=Infinity,passes=0,quiet=0;
 for(let t=0;t<=2600;t+=1){
  if(t<2000&&t%40===0){quiet=t+180;if(queued===null){queued=t;wake=Math.ceil((t+1)/16)*16;}}
  if(t===wake){const delay=s.delay(t,-Infinity,queued,false,PASS.NAV,quiet,false);
   if(delay>0)wake=Math.ceil((t+Math.ceil(delay))/16)*16;
   else{passes++;queued=null;wake=Infinity;}
  }
 }return passes;
}
const simA=simulate(old),simB=simulate(next);
check('Synthetic input burst coalesced without dropping final work',()=>{assert(simB<simA);assert(simB>=4);console.log('  model visual pass runs:',simA,'->',simB,'(not browser time)')})
// Verify the exact button classifier with all combinations of labels, IDs,
// disabled, aria-disabled and visibility. No real DOM is used.
function getClassifier(variant){
 const s=status(variant);const constants=block(s,'    const STOP_IDS =','    const ACTIVE =');
 const code=constants+'\n'+block(s,'    function buttonKind(','    function buttonKey(')+'\nthis.classify=buttonKind;';
 let reads=0;class Element {constructor(label,id,vis,disabled,aria){Object.assign(this,{label,id,vis,disabled,aria,textContent:label})}matches(x){return x==='button'}getAttribute(k){return {'aria-label':this.label,'data-testid':this.id,'aria-disabled':this.aria}[k]??null}}
 const c={Element,normalize:v=>String(v||'').replace(/\s+/g,' ').trim(),visible:b=>{reads++;return b.vis}};
 vm.createContext(c);vm.runInContext(code,c);return {Element,classify:c.classify,reads:()=>reads}
}
const a=getClassifier('baseline'),b=getClassifier('candidate');
let matrix=0;
check('Status classification exhaustive matrix',()=>{
 for(const label of ['Send message','Stop generating','Start voice mode','전송','음성 모드 시작','마이크','Control','', 'a'.repeat(81)])for(const id of ['','send-button','stop-button','voice-mode-button','random'])for(const vis of [false,true])for(const disabled of [false,true])for(const aria of ['true','false',null]){
  const args=[label,id,vis,disabled,aria];assert.equal(b.classify(new b.Element(...args)),a.classify(new a.Element(...args)));matrix++;
 }console.log('  matrix',matrix,'visibility probes',a.reads(),'->',b.reads())
 assert(b.reads()<a.reads());
})
function noteHarness(variant){
 let checks=0,signals=0;class Element{closest(){checks++;return null}}const target=new Element();
 const c={Element,disposed:false,document:{hidden:false},composer:{isConnected:true,contains:()=>true},editor:{isConnected:true,contains:()=>true,textContent:'text'},normalize:v=>String(v||''),currentId:()=>{checks++;return 'test'},chat:'test',buttonKind:()=>null,buttons:()=>[],hint:null,now:()=>100,manuallyStopped:false,cancelCandidate:()=>{},scheduleRefresh:()=>signals++};
 vm.createContext(c);vm.runInContext(block(status(variant),'    function noteSubmit(','    function suspend(')+';this.note=noteSubmit;',c);
 return {run:e=>{let before=checks;let beforeS=signals;c.note({target,type:'keydown',...e});return [checks-before,signals-beforeS]},target};
}
const na=noteHarness('baseline'),nb=noteHarness('candidate');let keyCases=0,ca=0,cb=0;
check('Keyboard semantics including IME/modifiers unchanged',()=>{
 for(const key of ['a','Backspace','Enter','Escape','Process'])for(const shiftKey of [false,true])for(const ctrlKey of [false,true])for(const metaKey of [false,true])for(const altKey of [false,true])for(const isComposing of [false,true])for(const keyCode of [13,229]){
  const e={key,shiftKey,ctrlKey,metaKey,altKey,isComposing,keyCode};const x=na.run(e),y=nb.run(e);assert.equal(x[1],y[1]);ca+=x[0];cb+=y[0];keyCases++;
 }console.log('  cases',keyCases,'route/closest operations',ca,'->',cb);assert(cb<ca)
})
check('Quiet timer defers with one outstanding timeout and releases work',()=>{
 const c={disposed:false,composing:false,deferredComposer:32,composerQuietTimer:0,composerQuietUntil:180,now:0,scheduled:[],timer:null,calls:0};
 c.performance={now:()=>c.now};c.setTimeout=(fn,ms)=>{c.calls++;c.timer={fn,ms};return c.calls;};c.schedule=x=>c.scheduled.push(x);
 vm.createContext(c);vm.runInContext(block(indicator('candidate'),'  function armComposerQuietTimer(','  function observeEditing(')+';this.arm=armComposerQuietTimer;',c);
 c.arm();for(let i=0;i<50;i++){c.now+=3;c.composerQuietUntil=c.now+180;c.arm()}assert.equal(c.calls,1);
 c.now=196;c.timer.fn();assert.equal(c.calls,2);assert.equal(c.scheduled.length,0);
 c.now=350;c.timer.fn();assert.deepEqual(c.scheduled,[32]);assert.equal(c.deferredComposer,0)
})
console.log(JSON.stringify({groupsPassed:passed,modelVisualPasses:[simA,simB],classificationCases:matrix,visibilityChecks:[a.reads(),b.reads()],keyCases,keyOps:[ca,cb]}))
