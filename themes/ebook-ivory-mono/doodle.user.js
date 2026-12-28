// ==UserScript==
// @name         JAROO × AI · GPT Doodle 2
// @namespace    jaroo.local.doodle.v2
// @version      2.3.4
// @description  대화 여백에만 표시 · Alt+Shift+D 켜기/끄기 · Alt+Shift+I 설정과 도감 · 로컬 처리
// @match        https://chatgpt.com/*
// @noframes
// @run-at       document-idle
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @updateURL    none
// @downloadURL  none
// ==/UserScript==
;(()=>{
'use strict'
const UID='jaroo-duo-v2'
if(window!==top||location.hostname!=='chatgpt.com'||document.getElementById(UID))return
const host=document.createElement('div');host.id=UID
const root=host.attachShadow({mode:'open'})
function el(tag,parent,txt,cls){let n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;parent.append(n);return n}
const style=el('style',root)
style.textContent=`
:host{all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:19!important;contain:strict!important;display:block!important;color:#192546!important;font:14px/1.45 system-ui,sans-serif!important}
*{box-sizing:border-box}[hidden]{display:none!important}svg{display:block;width:100%;height:100%;overflow:visible}
.slot{position:absolute;pointer-events:none;user-select:none;overflow:clip;contain:paint}

@media(max-width:1360px){.stage{display:none!important}}text{font-family:"Segoe Print",system-ui,sans-serif;font-weight:600}
dialog{background:#f7f9fa;color:#192546;margin:auto;width:min(820px,94vw);max-height:90vh;padding:18px 20px;border:2px solid;border-radius:16px;pointer-events:auto;box-shadow:4px 5px #192546;overscroll-behavior:contain}
dialog::backdrop{background:#12223760}header,.row{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px}header{justify-content:space-between;font-size:17px}button,input,select{font:inherit;color:inherit;border:1px solid #aab5c0;background:#fff;padding:6px 10px;border-radius:8px}button,select{cursor:pointer}button:hover,button.active{background:#87f3d4;border-color:#192546}label{display:inline-flex;align-items:center;gap:5px}input{accent-color:#154c46;max-width:100%}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;max-height:32vh;overflow:auto;padding:4px}.grid svg{height:53px}.grid button{font-size:12px;padding:6px 2px}
.preview{height:130px;width:210px;margin:auto}.note{text-align:center;margin:6px 0 14px;color:#4a596a;font-size:13px}
@media print{ :host{display:none!important} }`
const layer=el('div',root);layer.setAttribute('aria-hidden','true')
const slots=Array.from({length:5},()=>el('div',layer,null,'slot')),cast=slots[0],modal=el('dialog',root)
root.insertBefore(cast,layer);cast.classList.add("stage");cast.hidden=true
document.documentElement.append(host)
// Only parse the packaged vector templates. Never interpolate message text into markup.
function vector(markup){
 const frag=document.createDocumentFragment();let base=frag
 for(const m of markup.matchAll(/<([^>]+)>|([^<]+)/g)){
  if(!m[1]){if(base.localName==='text')base.textContent=m[2];continue}
  if(m[1][0]==='/'){base=base.parentNode;continue}
  const tag=m[1].split(/\s/)[0]
  if(!['svg','path','ellipse','text','g'].includes(tag))throw Error('Unexpected artwork')
  let n=document.createElementNS(NS,tag)
  for(const a of m[1].matchAll(/([\w:-]+)="([^"]*)"/g))n.setAttribute(a[1],a[2])
  base.append(n);if(!m[1].endsWith('/'))base=n
 }
 return frag.firstElementChild
}

const JarooDuo=(()=>{
const ink='#141e36',paper='#ffffff',gold='#d9ff83',mint='#65f5c4',pink='#ff9fcc',blue='#83caff',pi=Math.PI,si=Math.sin,co=Math.cos
const R=n=>Math.round(n*10)/10
function g(content,x=0,y=0,a=0,k=1){return '<g transform="translate('+R(x)+' '+R(y)+') rotate('+R(a)+') scale('+k+')">'+content+'</g>'}
function p(d,fill='none',w=4,color=ink){return '<path d="'+d+'" stroke-width="'+w+'" fill="'+fill+'" stroke="'+color+'"/>'}
function e(x,y,r,f=paper,w=4,b=r){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+b+'" stroke-width="'+w+'" fill="'+f+'"/>'}
function txt(x,y,s,size=29,c=ink,font="JDH, Rock Salt, Nanum BiSangCe"){return '<text x="'+x+'" y="'+y+'" stroke="none" fill="'+c+'" text-anchor="middle" font-family="'+font+'" font-size="'+size+'" font-weight="600">'+s+'</text>'}
const spark=(x,y,k=1)=>g(p('M0 -17L5 -4L17 0L5 4L0 18L-5 4L-16 0L-5 -4Z',gold,3),x,y,5,k)
function rays(x,y,a,z=1,c=mint){return g(p('M-11 -20L-25 -38M-2 -25L-3 -51M9 -20L23 -39','none',6,c),x,y,a,z)}
function bolt(x,y,k,a){return g(p('M2 -35L24 -41L9 -10L29 -11L-13 37L-1 4L-24 9Z',gold,3.5)+p('M-18 6L3 -31M26 -10L-12 33','none',1.4),x,y,a,k)}
function face(t,angle,look,shock,blink){
const hair=p('M-84 0C-83 -19 -103 -23 -95 -48C-88 -73 -39 -96 2 -78C31 -81 47 -56 54 -32Q47 -35 44 -25L43 -12C34 -31 27 -59 6 -59C-10 -58 -19 -15 -68 -34Q-80 -31 -80 0Z',ink,3)
+p('M-88 -44C-75 -69 -32 -81 -9 -74M-67 -42Q-38 -33 -12 -59M13 -70Q35 -60 40 -43','none',2.3,'#354669')
const rim='M-61 -4C-60 -18 -4 -18 -3 -3C-2 18 -12 28 -31 28C-51 28 -60 18 -61 -4ZM6 -3C7 -17 46 -18 47 -5C48 14 41 27 26 27C11 27 5 16 6 -3Z'
const metal='M-92 -12L-61 -6M-3 -3Q1 -6 6 -3M47 -6L50 -7'
const glasses='<g class="spectacles">'+p(metal,'none',4.5)+p(metal,'none',1.6,'#c3c7cc')+p(rim,'none',3.4)+p(rim,'none',1.55,'#b9bdc2')+p('M-54 6l5 -6M-52 11l4 -5M12 9l4 -5','none',2,'#b8a3ff')+'</g>'
let eyes=''
for(let i of [0,1]){let w=i?34:51
let eye=shock>.48?e(w/2,2,12,paper,3,14)+e(w/2+3,3,3,ink,1):p('M0 0Q'+(w*.53)+' 3 '+w+' 0Q'+(w-6)+' 23 2 5',paper,2.8)+p('M-1 0L'+w+' 0','none',4)+e(w*(.71+.15*look),3,3.5,ink,2)
eyes+=g(p(i?'M1 -21Q14 -34 34 -23Q16 -25 1 -16Z':'M2 -24Q28 -35 49 -21L47 -17Q26 -25 2 -24Z',ink,2)+ (blink?p('M2 2L'+w+' 1','none',3):eye),i?6:-56,3-shock)}
return g(p('M-76 11C-112 15 -111 -37 -82 -23Q-81 -56 -34 -69Q15 -91 39 -46C51 8 46 41 24 58Q10 71 -14 70C-54 70 -68 43 -76 11Z',paper)+p('M-94 -11q7 -5 11 8M0 20q-4 9 4 8','none',2.6)+hair+eyes+glasses+(shock>.48?e(7,41,7,ink,2,6):p('M-2 47q7 -4 12 -2','none',3.2)),0,0,angle)}
function ai(t,x,y,a,k,idea,excited){
let jump=si(t*6),b=''
for(let i=0;i<5;i++)b+=p('M'+(-37+17*i)+' -34v-10h8v11M'+(-37+17*i)+' 35v10h8v-10',paper,3)
for(let i=0;i<3;i++)b+=p('M-48 '+(-23+i*19)+'h-10v9h10M48 '+(-23+i*19)+'h10v9h-10',paper,3)
let h=idea?-54:-30+jump*11,l=idea?43:-45-jump*10
for(let [s,j] of [[-1,l],[1,h]]){
let xx=s*83,yy=j
b+=p('M'+(s*48)+' 7Q'+(s*74)+' '+(j/2+15)+' '+xx+' '+yy,'none',5)+g(e(0,0,11,paper,4,10)+p('M-8 3Q-6 -7 0 -2L4 1L-1 7M2 -8L5 -5','none',3)+(idea&&s===1?p('M-3 -8q-4 -26 2 -27t3 25',paper,4):''),xx,yy,s*11)
let fx=idea?24*s:s*30+11*jump,fy=idea?67:65+s*jump*11
b+=p('M'+(s*23)+' 40L'+fx+' '+fy,'none',5)+g(e(0,0,10,ink,2,3),fx,fy,idea?0:s*27)}
let ax=19+si(t*8)*7
b+=p('M0 -35Q0 -68 '+ax+' -76','none',4)+e(ax,-76,9,gold,3.5,8)+p('M-50 -35L48 -36L50 36L-49 35Z',paper,4.4)+p('M-51 -30L-48 36L33 38M-42 -33L46 -37L48 31','none',1.5)+p('M-34 -17L-11 -5M34 -16L11 -5','none',5)+e(-19,-6,3,ink,1)+e(19,-6,3,ink,1)+p('M-26 6Q0 12 25 5Q3 '+(excited?46:37)+' -26 6Z',ink,2)+p('M-16 10Q1 14 16 9M-8 19l9 1','none',1.7,paper)
return g(b,x,y,a,k)}
const desk=p('M40 407L121 397L78 409L205 397L129 413L275 400L235 410L407 401L374 409L552 399L501 411L653 399L610 409L687 404','none',3.5)+p('M55 411L211 399M307 412L431 405M564 412L650 402','none',1.8)
function laptop(t,r){return g(p('M-162 -5L-5 -25L104 -12L96 5L-153 9Q-166 9 -162 -5Z',paper)+p('M-155 -3L-2 -6M-138 -13L-28 -21M-104 -9L-88 -17M-81 -11L-67 -16M-41 -13L-30 -20M-162 4L-74 6','none',2.7)+p('M-4 3L93 -146L183 -167L91 -7Z',paper,4.4)+p('M-11 -1L88 -151L177 -173M104 -143L177 -163M4 1L88 -11L176 -159M-6 7L98 -5','none',2.3)+p('M77 -67L91 -92L134 -102L121 -77Z',gold,3)+p('M81 -70L122 -81M91 -91L133 -101','none',1.6),463+r*si(62*t)*4,391,r*si(47*t)*3)}
function typing(t,r,look,blink){
let b=p('M54 399Q23 392 39 328L22 331Q54 205 175 182Q247 175 338 202Q417 218 437 310L469 357L258 395Z',paper)+p('M27 326Q32 274 87 222M47 292L31 368L51 359L33 385Q28 393 56 388M164 201Q195 226 209 293M172 207Q208 252 209 285M362 229Q386 244 393 272M410 257L427 277','none',3)
b+=p('M223 173Q224 260 315 252L340 228L300 186Z',paper)+p('M230 203l9 -6M241 224l8 -10M256 240l8 -10M274 247l7 -10M295 250l7 -12M310 250l5 -11','none',2.5)
b+=g(face(t,-6+si(5*t)*3-13*r,look,r,blink),298,172-13*r+si(5*t)*2,7)
b+=p('M63 300Q145 238 177 273Q160 238 105 238M65 300Q124 257 143 265M303 277Q349 246 368 272M59 395Q121 407 270 376','none',3.7)
for(let i of [1,0]){let move=(7+10*r)*si(16*t+i*3)
b+=g(p('M-90 52Q-23 -78 16 -14Q37 -11 27 47L-89 64',paper,0)+p('M-90 44Q-51 -27 -10 -24M-74 52Q-52 4 1 -24M-57 58Q-21 -17 6 -12M-15 49Q-12 9 10 -6M20 55Q12 26 29 0M22 52L-66 68','none',4)+p('M22 3Q63 -37 84 -20Q116 -5 123 23Q125 41 113 38Q103 51 96 40Q90 54 78 43Q59 24 53 34Q37 48 18 38Q10 21 22 3Z',paper)+p('M81 -9Q112 7 112 34M74 8Q94 24 96 40M53 30Q66 18 80 41M27 7L60 -18Q84 -35 115 10M30 40Q48 45 58 33','none',3.6),i?387:234,i?317:332+move,i?move*.65:-3+move*.34,i?.82:1)}
return b}
function cup(t,level=0){return p('M-42 -56L42 -54L31 35L-31 37Z',paper)+p('M-46 -49L-45 -63L-36 -66L-30 -75Q2 -81 34 -74L36 -65L44 -64L47 -51Z',ink)+p('M-40 -56L41 -58M-33 -68Q-4 -75 31 -70','none',2.5,paper)+p('M-46 3Q-45 -25 -10 -38Q8 -43 10 -33L4 -26Q29 -29 22 -11Q35 1 14 10Q30 16 8 29L-12 49Q-47 69 -46 3Z',paper)+p('M-19 -21Q-2 -29 9 -26M-9 -2Q6 -12 19 -10M-2 14L15 9M-9 31L10 23','none',4)+p('M-9 -92C'+(41+si(t*4)*14)+' -140 -66 -106 -15 -155','none',3.2)}
function coffee(t,r,look,blink,free=false,angle=0,sleep=false){let a=p('M66 398Q41 393 87 302Q124 228 243 193L344 180Q505 198 538 315Q557 345 524 401L365 406L234 401Z',paper)+p('M184 395L206 327M236 383L377 269L319 387M347 381L493 246Q557 307 525 391M360 367L434 322M494 300L397 392M86 384Q109 332 149 330M74 394Q51 383 100 294','none',3.5)
a+=p('M246 188Q219 243 278 239Q341 234 349 188L324 158Z',paper)+p('M244 211L256 207M256 230L263 217M273 237L278 222M292 232L295 217M311 225L315 205M324 212L332 196','none',3)
a+=g(face(t,0,look,r,blink||sleep),302,146+si(3*t)*2,free?angle:-14+si(t*3)*2-12*r)
if(free)return a
return a+g(cup(t),167+15*si(t*2),324-10*si(t*2)-25*r,-4+si(t*3)*3+18*r)}
function chin(t,r,look,blink){return p('M44 401Q2 349 46 269Q62 221 140 195L254 185Q389 186 418 345L407 396Z',paper)+p('M210 200Q221 270 279 226L292 178Z',paper)+g(face(t,0,look,r,blink),235,154+2*si(t*2),-15+si(t*3)*2-7*r)+p('M166 265Q77 235 102 183Q113 155 126 178Q140 143 149 173Q162 152 167 192Q179 210 196 209Q224 218 201 271Z',paper)+p('M121 210Q113 190 128 171M146 172L145 207M165 177L165 202M100 185Q78 227 119 243','none',4)+p('M56 398Q16 370 45 321L135 253L210 271Q226 296 178 398',paper)+p('M67 361Q80 326 142 255M47 327L115 280M194 353Q254 340 285 356L361 339M215 394L228 351M285 350Q298 312 363 276M268 339L308 258M374 253Q425 321 410 378','none',3.6)}
function pageSheet(j){return p('M-80 -4L53 -17L81 0L-42 17Z',j%5===1?'#d9ff83':paper,3)+p('M-78 -2L-40 20L67 5M-41 -4L22 -11M-15 2L36 -5','none',1.7)}
function car(){return p('M-123 4L-86 -11L-45 -42L69 -43L104 -14L116 -9L119 26L-120 27Z',blue,4.5)+p('M-74 -10L-40 -34L-11 -33L-14 -11ZM-1 -33L40 -34L44 -12L-5 -12ZM51 -33L67 -35L89 -11L56 -11Z',ink,2)+p('M-110 11L104 6M-68 -43L65 -47M-8 5L-7 24M54 -4L54 25','none',2)+e(-72,27,22,ink)+e(-72,27,10,paper,2)+e(73,26,22,ink)+e(73,26,10,paper,2)+e(-110,5,7,gold,2)+p('M111 -5l-12 2l2 12l12 -1Z',pink,2)}
function cal(n){return p('M-57 -40L55 -41L59 41L-57 43Z',paper)+p('M-56 -37L55 -38L56 -17L-56 -15Z',pink,3)+p('M-32 -49v18M27 -51v19','none',5)+txt(0,25,n+':00',24,ink,'M')}
function folder(n){return p('M-68 -39L-22 -41L-16 -29L61 -32L66 40L-64 39Z',gold,3.2)+p('M-65 40L-74 -18L75 -22L65 40Z',n%2?blue:paper,3.5)+txt(0,21,'최종_'+n,28)}
function sofa(){return p('M-68 -19Q-60 -66 0 -56Q74 -65 65 -9L73 26L-72 27Z',mint)+p('M-91 -17q-5 -31 28 -17l13 39h103l8 -33q33 -25 34 7L80 31H-78Z',mint)+p('M-56 32v12M60 32v12','none',7)}
// Reuse the original portrait, clothes, AI rig and 150 library props.
function extra(i,t,r,blink){
 const z=si(3*t),u=si(2*t),v=co(2*t),look=si(3.4*t),loop=t*.48%1
 let b='',f='',bg='',x=510,y=195+z*9,a=8*u,k=.95,pc=false,idea=false
 const prop=(id,x,y,s=1,rot=0)=>g('<g stroke-width="2.5" transform="translate(-85 -54)">'+catalog[id-1][3]+'</g>',x,y,rot,s)
 const base=(angle=-9,sleep=false)=>coffee(t,0,look,blink,true,angle,sleep)
 const bob=(id,dx,dy,sc=1)=>prop(id,dx+10*u,dy+8*z,sc,u*9)
 const hand=p('M-22 20Q-30 1 -22 -10L-25 -31Q-23 -43 -14 -37L-7 -15L-8 -48Q-3 -57 3 -48L6 -17L12 -44Q18 -51 23 -40L21 -12L29 -26Q39 -33 39 -18L31 9L14 30Z',paper)+p('M-22 -10Q-3 -8 1 6M-6 -16L8 -11','none',3)
 const arm=(dx,dy,angle,len)=>g(p('M-51 5Q-44 -52 -30 -'+len+'L28 -'+len+'Q52 -42 48 2Q-10 39 -51 5',paper)+p('M-32 -'+(len-13)+'h62M-29 -6l16 -65M39 -8l-6 -48','none',3)+g(hand,0,-len-15,8),dx,dy,angle)
 const board=p('M365 382L359 203L652 200L657 383Z',paper)+p('M380 357H626M388 357V231M406 341L449 294L495 310L583 241L615 259','none',6)+p('M424 329V350M482 337V350M544 299V350M601 284V350','none',19,mint)
 b=chin(t,0,look,blink)
 switch(i){
 case 8:
  x=525;y=283+z*8;a=-16+u*8
  f=e(319,99,6)+e(345,85,10)+p('M386 125C339 99 375 47 403 55C412 13 484 22 488 44C530 21 573 68 552 95Q568 143 506 141Q475 169 432 142Q393 154 386 125Z',paper)+prop(10,459,90,.94,12*u)
  break
 case 9:{
  const lift=(1+z)*5
  b=base(0).replace('class="spectacles"','class="spectacles" transform="translate(0 -'+lift+')"')
  f=g(p('M90 385Q61 340 150 265L206 196L255 229Q218 342 179 389',paper)+p('M206 198Q201 175 222 159L244 142Q259 138 253 153L237 171Q259 172 257 192L249 225Z',paper)+p('M215 186L237 171M224 194L250 182M199 207L248 240M112 352L174 271','none',3),0,-lift)+spark(347,124-lift,.9+.3*z)
  x=540;y=145+lift;a=-u*15;break}
 case 10:
  b=base(-12,true);bg=arm(150,289,-22-4*z,197)+arm(424,275,24+5*z,187)
  x=611;y=257+22*z;k=.7;f=rays(172,125,-52,.85)+rays(423,95,40,.9,blue);break
 case 11:{
  b=base(0);x=572;y=205+z*12;k=.8
  const dy=si(3*t)*2
  f=g(p('M312 191L388 199L387 208L311 198Z',paper,3)+p('M378 198L389 200L387 208L377 206Z',pink,2),0,dy)
  for(let j=0;j<3;j++){const m=(loop+j/3)%1;f+='<g opacity="'+(1-m)+'">'+g(p('M-12 6Q-27 -6 -11 -15Q-1 -38 14 -18Q33 -11 19 5Q9 24 -12 6Z',paper,3,ink),392+33*m+8*si(9*m),183-149*m,45*m,.32+1.05*m)+'</g>'}
  break}
 case 12:
  x=548;y=113+5*z;k=.8;idea=true;f=board+p('M'+(x-66)+' '+(y+34)+'L'+(465+60*u)+' '+(315-27*u),'none',5)+spark(465+60*u,315-27*u,.7);break
 case 13:
  b=base(-8);x=108;y=137+17*z;a=16+10*u;k=.78
  f=g(p('M-57 7Q-27 -24 0 0Q27 -24 58 6Q26 27 0 12Q-29 28 -57 7Z',ink),311,177+z*4,4*u,.9)+rays(139,63,10,.65,pink);break
 case 14:
  b=base(-7+z*6,true);x=558;y=212+z*22;a=z*23
  f=g(p('M-85 3Q-94 -101 -20 -100Q37 -99 47 -34','none',11)+e(-84,0,21,blue,4,33)+e(-85,0,11,paper,3,21),302,146,-7+z*6)+bob(72,112,155,1.07)+prop(72,444,81,.75,19*z);break
 case 15:
  x=548;y=170+u*11;k=.85;f=p('M237 396L359 309L634 322L509 397Z',paper)+p('M321 373Q373 320 442 354T530 346','none',9,mint)+prop(78,423+65*u,308+v*15,1.3,8*z)+bob(79,138,334,1.32);break
 case 16:
  x=578;y=188+z*13;k=.8;f=prop(17,449,310,1.68,-8)+g(e(0,0,52,'none',9)+p('M38 37l47 47','none',17)+p('M-32 0q6 -29 33 -31','none',5,blue),443+40*u,284+22*v);break
 case 17:
  b=typing(t,.7,look,blink);pc=true;x=548;y=133+z*15;a=18*z
  f=prop(50,130+50*u,119+46*v,1.2,35*z)+rays(365,91,25,.9,pink);break
 case 18:
  b=typing(t,r,look,blink);pc=true;x=121;y=120+z*18;k=.8
  f=prop(116,425+179*loop,255-191*loop,1.32,6*z)+p('M395 245l-41 33M427 251l-34 35','none',6,mint);break
 case 19:
  b=base(-8);x=540;y=123+z*16;f=prop(18,534,306+8*u,1.82,-8*z)
  for(let j=0;j<8;j++)f+=spark(65+83*j,55+170*((t*.55+j*.38)%1),.42+.22*si(6*t+j))
  break
 case 20:
  b=base(-14);x=571;y=279+u*15;k=.85
  f=p('M80 284Q101 45 182 70Q234 2 318 40T413 89','none',3,blue)+prop(102,413+193*loop,116-54*loop,1.32,12*z);break
 case 21:
  x=509;y=121+z*15;f=g(folder(1),501,330,0,1.57)+prop(110,501,220-22*u,1.04)+rays(650,296,85,.68);break
 case 22:
  x=509;y=153+z*12;a=10-10*u
  f=p('M351 378L175 328L147 230Q262 224 350 281Q427 212 570 232L541 339Z',paper)+p('M350 281V378M174 256L318 296M187 281L307 318M386 290L514 254M386 316L504 282','none',4)+g(p('M0 0Q68 -78 148 -58L136 36Q68 21 0 96Z',paper,3),350,281,0,.6+.35*z)+prop(114,229,247,.65);break
 case 23:
  x=523;y=155+u*12;f=prop(96,495,313,2.08)+prop(97,457+55*u,273-12*v,.88,7*z)+bob(94,105,101,1.2);break
 case 24:
  b=typing(t,0,look,blink);pc=true;x=491;y=145+z*12
  f=prop(22,107,146,1.35,-8)+prop(28,625,285-115*Math.abs(z),1.2,20*u)+spark(613,110,.8);break
 case 25:
  b=typing(t*.52,0,look,true);pc=true;x=499;y=153+12*u;a=-18+7*z
  f=bob(82,106,119,1.4)+spark(622,132,.9+.4*z)+spark(171,55,.6)+txt(379,96+10*z,'z',35);break
 case 26:
  b=base(-10+u*4);f=arm(137,344,-14+13*z,139)+rays(123,113,-12,.7);x=537;y=162+23*z;a=z*16;break
 case 27:
  b=base(0);x=575;y=160+z*9;k=.8
  f=g(e(0,0,99,'none',15)+p('M-94 -18L-18 9L0 98L18 9L95 -18Z',ink)+e(0,0,23,paper,5)+e(-93,-16,20,paper,4,29)+e(93,-16,20,paper,4,29),313,330,15*u,.75)+prop(62,550,328,1.42,5*z);break
 case 28:
  x=524;y=133+16*z;f=prop(99,507,302,1.8,180*Math.floor(t/3)+180*Math.pow(t%3/3,9))+rays(638,282,70,.8,pink);break
 case 29:
  b=base(-17);x=548;y=271+12*z;idea=true
  f=prop(1,463,111+8*u,1.42+.08*z,-6)+spark(541,53,.75+.25*z)+rays(383,91,-68,.85);break
 }
 return bg+b+ai(t,x,y,a,k,idea,r>.2)+(pc?laptop(t,r):'')+desk+f
}
function draw(i,t,burst=0,still=false){
if(i>=8)return '<svg viewBox="0 -10 720 447" fill="none" stroke="'+ink+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+extra(i,t,burst,t%3.6<.11)+'</svg>' 
let z=si(3*t),r=burst,w=t+burst,look=si(t*3.4),blink=t%3.6<.11,body='',things='',back='',front='',x=490,y=152,a=10+6*z,k=1,idea=false,deskPC=[1,2,3,5,6].includes(i),ang=14*t
if([0,4].includes(i))body=coffee(t,r,look,blink)
else if([2,7].includes(i))body=chin(t,r,look,blink)
else body=typing(t,r,look,blink)
if(i===0){
x=460;y=149+4*z-38*r;idea=true
front+=bolt(536,48+4*z+5*r,1+.28*r,-3)+rays(566,81,75,.85)+rays(362,53,20,.57,ink)
if(r>.1)for(let j=0;j<5;j++)front+=spark(461+126*co(j*1.25+t),128+95*si(j*1.25+t),r*(1+j%2*.5))
}
if(i===1){
x=483+24*si(t*5);y=220-95*Math.abs(si(t*4))-33*r;a=16*co(t*4)
front+=rays(580,138,43,.85)+p('M155 143q-55 -41 -20 -38q23 9 20 38ZM147 163q-63 -4 -34 -14q20 0 34 14Z',paper,3)+g(p('M-18 0q22 -56 30 -22M-37 -2l-6 -29M10 0q28 -41 33 -14','none',3.4),479,295,0,.75+.25*si(8*t))
if(r>.05)for(let j=0;j<7;j++){let u=(t*1.7+j/7)%1;front+=g(p('M-14 -12h28v25h-28Z',j%2?paper:gold,3)+txt(0,6,['Z','↵','!','A','X','?','+'][j],15,ink,'M'),455+(j-3)*u*73,326-285*si(u*pi*.75),j*63+t*270,r)}
}
if(i===2){
let n=still?18:7+Math.floor(t*5)%10+Math.floor(7*r)
for(let j=0;j<n;j++)things+=g(pageSheet(j),492+15*si(j*8+t)+j*1.4,374-9.9*j,si(j*2+t)*7,1.12)
x=486+n*1.4+12*si(t);y=308-n*9.9-6*Math.abs(z);k=.87;a=si(t*3)*11
front+=rays(x+87,y,-295,.8)+rays(326,173,53,.58,ink)
for(let j=0;j<3;j++){let u=(t*.43+j/3)%1;back+=g(pageSheet(0),365+j*125+25*si(9*u),25+u*310,50*si(6*u),.43)}
}
if(i===3){
x=512;y=149+11*z;idea=true
back+=g(e(0,0,62,paper,4)+e(0,0,57,paper,1.4)+p('M0 -50v6M50 0h-6M0 49v-5M-50 0h6M0 0L-30 12')+g(p('M0 7V-45','none',4),0,0,(r?ang*23:si(t*2)*6-6))+e(0,0,4,ink),128,104,-10)
let num=r>.05?Math.floor(97*(1-r)):99
front+=g(p('M-97 -29L95 -27L97 30L-99 28Z',paper)+p('M-85 -15H19V15H-85Z',paper,2)+p('M-81 -11h'+(num*.96)+'v22h-'+(num*.96)+'Z',r>.1?pink:mint,0)+txt(55,9,num+'%',21,ink,'M'),446,317,-4)
front+=g(txt(0,0,r>.1?'다시 시작!':'17:59',29),615,65,8)+rays(596,150,77,.8,blue)}
if(i===4){
x=458;y=104+z*8;a=-6+z*5;k=.78
let u=(t*.44)%1
things+=p('M308 375Q477 380 585 351T669 304','none',3)
front+=g(car(),490+58*si(t*3)+(r?108*si(t*13)*r:0),307-14*si(t*3)-70*r,-5+6*z+15*r,.92)+g(p('M0 0l84 -12M-15 21l58 -9M14 38l34 -8','none',4),581,267)
front+=g(txt(0,0,r>.2?'+ 18 km':'– 2,000원',31),594,138,7)+spark(607,189+15*si(t*6),.8)+g(e(0,0,16,gold,3)+txt(0,6,'₩',17,ink,'M'),383+u*226,190-66*si(u*pi),t*40)}
if(i===5){
x=474;y=133+15*si(t*4);a=z*14
for(let j=0;j<5;j++){let u=(t*.48+j*.2)%1;back+=g(cal(9+j),615-160*u,48+280*u,18*si(6*u),.85)}
front+=g(cal(14+Math.floor(t)%4),117,151+10*z,-10,.84)
if(r>.05)for(let j=0;j<4;j++)front+=g(cal(18+j),175+122*j,345-146*si(pi*r)+12*si(t*9+j),15*si(j*8),r*.9)
}
if(i===6){
x=489;y=145+10*z;a=10*z
for(let j=0;j<6;j++){let u=(t*.25+j/6)%1;let f=g(folder(1+Math.floor(t*.25+j/6)*6+5-j),360+262*co(u*2*pi),185+114*si(u*2*pi),16*si(u*12),.72+r*.3);if(u>.04&&u<.47)front+=f;else back+=f}
front+=rays(545,76,45,.65,blue)}
if(i===7){
x=508;y=234+4*z-80*r;k=.96;a=12*si(t*2)-20;body=chin(t,r,look,!r)
things+=g(sofa(),503,299+3*z,-5,1.33)
front+=g(txt(0,0,'Z',50)+txt(33,-28,'z',38)+txt(59,-60,'z',25),294,121+10*z,6*z)
front+=g(p('M-63 -17L61 -18L64 19H-63Z',r>.1?gold:mint,3)+txt(0,9,r>.1?'자동화 중':'휴식 중',29),492,359,4)
if(r>.1)front+=bolt(607,109,r*1.4,17)+rays(615,164,63,r)
}
if(r>.4)front+=rays(230,77,-33,.78,ink)
let cy=ai(t,x,y,a,k,idea,r>.2)
return '<svg viewBox="0 -10 720 447" fill="none" stroke="'+ink+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g>'+back+body+things+cy+(deskPC?laptop(t,r):'')+desk+front+'</g></svg>'}
return Object.freeze({draw,face,ai,coffee,typing,chin,desk,g})})();

const catalog=[[1, "전구", ["아이디어", "발상", "영감"], "<g transform=\"rotate(12 82 55)\"><path d=\"M69 75C70 64 47 60 49 36C53 -4 116 0 116 39C116 61 96 63 96 75Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M78 74C80 49 59 38 69 36C78 33 84 55 88 44C93 27 106 37 96 45Q88 55 88 73\" fill=\"none\" stroke-width=\"2\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M69 73Q83 76 96 72L94 89Q78 104 70 89Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M69 81L96 77M70 87L95 83M76 94L88 94\" fill=\"none\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M57 38Q58 23 75 18M59 44L60 47\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><path d=\"M36 23L46 30M22 47L39 46M36 71L45 62M125 54L141 60M119 69L127 79\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><g transform=\"translate(135 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><g transform=\"translate(47 89) scale(0.7)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#a7d8ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g>"], [2, "전략", ["수주전략", "핵심 전략"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M17 77L23 65H76L83 77Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 65Q25 45 49 34L35 36L25 26L49 13L52 5Q81 21 72 65Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M52 5Q88 12 82 57L72 59Q74 28 52 5Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 23a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 58Q36 48 51 42M24 72H66\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [3, "과녁", ["목표", "달성"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M9 48a36 36 0 1 0 72 0a36 36 0 1 0 -72 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 48a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 48a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M45 48L86 5\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M69 24L70 10L84 0L84 11L95 13L83 23Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 46Q16 30 29 24\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [4, "분기", ["대안", "갈림길", "선택지"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M42 83V59Q42 49 26 47Q10 45 11 24H1L18 5L37 24H25Q25 32 37 34Q46 35 50 42Q57 33 67 32Q75 31 75 23H64L83 3L99 23H89Q90 43 71 46Q57 48 57 59V83Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M49 75V58M19 32Q21 39 30 40\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [5, "저울", ["비교", "장단점", "균형"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M27 81Q32 70 47 71V20H54V71Q71 70 75 81Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M12 29L88 15M18 28L2 56H35L18 28M81 17L65 46H98L81 17\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M2 56Q18 83 35 56Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M65 46Q81 74 98 46Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 21a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M10 60L17 64\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [6, "위험", ["리스크", "주의", "위험", "경고"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M9 68L42 13Q49 1 57 13L92 69Q96 79 83 79H16Q3 79 9 68Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 30Q50 25 56 30L53 54H47Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 65a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 68L39 29M66 73H80\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [7, "체크", ["완료", "해결", "성공"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-9 50 45)\"><path d=\"M13 46a36 36 0 1 0 72 0a36 36 0 1 0 -72 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 45L29 36L43 50L77 15L86 24L43 69Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M26 62Q33 73 45 74M56 47L76 26\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [8, "체크목록", ["체크리스트", "할 일", "준비사항"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M25 9h50q6 0 6 6v63q0 6 -6 6h-50q-6 0 -6 -6v-63q0 -6 6 -6Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 15h44q3 0 3 3v56q0 3 -3 3h-44q-3 0 -3 -3v-56q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 6h22q4 0 4 4v5q0 4 -4 4h-22q-4 0 -4 -4v-5q0 -4 4 -4Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 32L35 36L42 27M31 48L35 52L42 43M49 33H68M49 49H64M49 65H61\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M33 60h5q2 0 2 2v5q0 2 -2 2h-5q-2 0 -2 -2v-5q0 -2 2 -2Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 72H42\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [9, "핵심", ["가장 중요", "핵심", "강조"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M9 32L28 11H72L92 32L50 82Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M9 32H92L69 12L64 32L50 82L34 32L28 11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 32L50 11L64 32Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 40L41 64M37 36L48 70\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [10, "질문", ["궁금", "질문", "의문"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(8 50 45)\"><path d=\"M20 27C20 -6 88 -3 81 34Q79 46 61 51L60 60H43Q39 42 57 36C72 25 46 12 39 31Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 75a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 23Q32 11 49 10M47 73L50 70\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [11, "스톱워치", ["발표시간", "분 발표", "타이머", "발표 시간"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-11 50 45)\"><path d=\"M43 3h15q3 0 3 3v6q0 3 -3 3h-15q-3 0 -3 -3v-6q0 -3 3 -3Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 15V21M71 26L80 16\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M76 13L81 8L91 18L86 23Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 52a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 52a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 52V26Q68 26 75 43Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 52L66 35M29 52H32M50 72V75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M47 52a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 69L31 77\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [12, "달력", ["마감", "기한", "제출일", "월\\s*\\d+일"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M18 14h64q7 0 7 7v53q0 7 -7 7h-64q-7 0 -7 -7v-53q0 -7 7 -7Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 33V22Q11 14 19 14H81Q89 14 89 22V33Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M29 7V22M70 7V22M24 46H30M45 46H51M24 63H30M45 63H51M66 46H72\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M58 63a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M63 63L68 68L76 57\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 75H39\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [13, "회의", ["회의", "미팅", "협의"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(0 50 45)\"><path d=\"M6 61Q6 43 21 44Q35 44 37 61Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 34a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M64 61Q66 44 79 44Q94 45 94 61Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M70 34a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M6 65a44 12 0 1 0 88 0a44 12 0 1 0 -88 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 85Q34 67 50 68Q66 68 69 85Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 58a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 7H66V24H49L40 31V24H34Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 15H44M50 15H52M58 15H60\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [14, "발표", ["발표", "슬라이드", "장표"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(4 50 45)\"><path d=\"M50 57V80M31 85L50 66L70 85\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 14h70q3 0 3 3v43q0 3 -3 3h-70q-3 0 -3 -3v-43q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M10 6h80q3 0 3 3v4q0 3 -3 3h-80q-3 0 -3 -3v-4q0 -3 3 -3Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M26 54V41H36V54Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 54V33H52V54Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M58 54V27H68V54Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 54H74M81 28V46\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 19V42\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [15, "마이크", ["스크립트", "발표자", "대본"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(27 50 45)\"><path d=\"M50 5h0q18 0 18 18v19q0 18 -18 18h-0q-18 0 -18 -18v-19q0 -18 18 -18Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 23H42M32 31H42M32 39H42M58 23H68M58 31H68M58 39H68\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 37H26Q30 83 74 52Q77 47 77 37H83Q83 67 54 71V80H69V86H32V80H46V71Q20 68 20 37Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M41 17Q45 10 53 11\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [16, "계약", ["계약", "서명", "협약"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M20 6h53q3 0 3 3v71q0 3 -3 3h-53q-3 0 -3 -3v-71q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 20H59M27 30H66M27 40H54\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 67Q44 40 38 60T53 61L62 64\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"1.35\"/><path d=\"M57 58L85 22L96 31L67 66L53 73Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M85 22L90 15L101 24L96 31Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M61 57L85 28\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [17, "제안서", ["제안서", "보고서", "문서"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(7 50 45)\"><path d=\"M22 12h52q4 0 4 4v62q0 4 -4 4h-52q-4 0 -4 -4v-62q0 -4 4 -4Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 5H65L82 22V76H24Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M65 5V22H82Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 18H56V30H32Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M33 40H71M33 49H59M33 58H51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><g transform=\"translate(69 61) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g></g>"], [18, "트로피", ["수주 성공", "낙찰", "우승", "트로피"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M26 20H7Q8 49 36 47M75 20H94Q94 45 63 47\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 10H77Q78 50 55 56V68L70 74H30L46 68V56Q23 51 24 10Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 73h45q2 0 2 2v7q0 2 -2 2h-45q-2 0 -2 -2v-7q0 -2 2 -2Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><g transform=\"translate(51 32) scale(1.2)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><path d=\"M31 16Q31 34 38 42M38 78H58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [19, "조직도", ["조직", "담당자", "업무분장"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-2 50 45)\"><path d=\"M50 26V43M15 58V43H85V58M50 43V58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 5h22q6 0 6 6v11q0 6 -6 6h-22q-6 0 -6 -6v-11q0 -6 6 -6Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 56h16q5 0 5 5v13q0 5 -5 5h-16q-5 0 -5 -5v-13q0 -5 5 -5Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 56h16q5 0 5 5v13q0 5 -5 5h-16q-5 0 -5 -5v-13q0 -5 5 -5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M77 56h16q5 0 5 5v13q0 5 -5 5h-16q-5 0 -5 -5v-13q0 -5 5 -5Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M45 17H55M12 67H18M47 67H53M82 67H88\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [20, "인수인계", ["인수인계", "위임", "이관"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M6 32H61V18L92 40L61 60V46H6Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M91 56H39V44L8 65L39 84V71H91Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 38H41M80 65H60\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><g transform=\"translate(27 15) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g></g>"], [21, "돈주머니", ["예산", "억원", "만원", "사업비"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M30 6L43 12L54 4L69 9L60 25C102 64 82 86 48 84C1 86 6 51 39 25Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 20h25q5 0 5 5v0q0 5 -5 5h-25q-5 0 -5 -5v-0q0 -5 5 -5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 46L42 68L50 51L57 68L65 45M32 54H68\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M29 42Q16 61 30 71M45 15L46 20\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [22, "계산기", ["계산", "산정", "정산"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(8 50 45)\"><path d=\"M28 5h44q8 0 8 8v64q0 8 -8 8h-44q-8 0 -8 -8v-64q0 -8 8 -8Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 12h40q3 0 3 3v13q0 3 -3 3h-40q-3 0 -3 -3v-13q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M63 17V25M31 44H39M35 40V48M50 44H56M31 57H38M31 68H38M49 57H55M49 68H55\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M66 39h3q4 0 4 4v26q0 4 -4 4h-3q-4 0 -4 -4v-26q0 -4 4 -4Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M65 56H70M65 59H70\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [23, "매출", ["매출", "상승", "성장률"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M9 15V79H93\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 71V55H34V71ZM42 71V44H57V71ZM65 71V32H80V71Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M9 40L34 24L46 30L69 12L63 6L90 4L84 28L78 21L47 42L33 36L14 49Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 61V67M70 41V56\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [24, "하락", ["하락", "손실", "감소"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(4 50 45)\"><path d=\"M8 8V79H93\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 70V33H33V70ZM41 70V44H56V70ZM64 70V55H79V70Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M12 16L18 6L46 25L58 16L80 31L86 24L91 48L66 45L72 39L58 28L46 37Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 42V56M46 53V64\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [25, "카드", ["카드", "결제"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-12 50 45)\"><path d=\"M17 14h66q8 0 8 8v44q0 8 -8 8h-66q-8 0 -8 -8v-44q0 -8 8 -8Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M9 26H91V38H9Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M21 47h11q3 0 3 3v6q0 3 -3 3h-11q-3 0 -3 -3v-6q0 -3 3 -3Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 66H41M48 66H58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M60 54a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M70 54a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M13 19H48\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [26, "영수증", ["영수증", "경비", "증빙"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M23 6L32 12L41 6L50 12L59 6L68 12L77 6V85L68 79L59 85L50 79L41 85L32 79L23 85Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 22H68V34H32Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 44H49M59 44H67M32 54H45M59 54H67M49 69H68\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 61H67\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [27, "지갑", ["지출", "가계부", "소비"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-9 50 45)\"><path d=\"M17 25h64q8 0 8 8v37q0 8 -8 8h-64q-8 0 -8 -8v-37q0 -8 8 -8Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 31L19 10L76 17L73 31Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M38 24a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 31h66q7 0 7 7v33q0 7 -7 7h-66q-7 0 -7 -7v-33q0 -7 7 -7Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M69 44h19q6 0 6 6v7q0 6 -6 6h-19q-6 0 -6 -6v-7q0 -6 6 -6Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M70 53a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 38H54M16 72H45\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [28, "동전", ["수익", "이익", "원가"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(5 50 45)\"><path d=\"M11 56H63V74C60 88 13 87 11 74Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 56a26 9 0 1 0 52 0a26 9 0 1 0 -52 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M12 65Q36 79 62 65\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M37 36a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 36a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M49 28L56 45L63 31L70 45L77 28M48 35H78\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 73L22 76\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [29, "은행", ["은행", "대출", "금리"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-2 50 45)\"><path d=\"M7 32L50 5L93 32Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 21a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 33H28V69H16ZM44 33H56V69H44ZM72 33H84V69H72Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 69H89V76H95V83H5V76H11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 39V62M48 39V62M76 39V62M12 76H82\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [30, "포트폴리오", ["포트폴리오", "비중", "배분"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M48 9A37 37 0 1 0 85 46H48Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M55 3V39H92A37 37 0 0 0 55 3Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M48 46L22 72Q49 97 74 72Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 40Q21 26 35 21M63 11L68 13\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [31, "송전탑", ["송전", "전력계통", "계통운영"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(0 50 45)\"><path d=\"M25 84L50 5L75 84M34 56L70 76M66 56L30 76M43 33L62 53M57 33L38 53M16 48V57M84 48V57M28 27V35M72 27V35\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 27L50 16L76 27ZM11 48L50 37L89 48Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M80 8L67 24H78L73 36L94 17H83L90 8Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 85H84\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [32, "번개", ["전기", "전력", "전압"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(5 50 45)\"><path d=\"M51 5H83L58 36H82L29 87L42 50H18Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M29 44L53 12M45 63L62 45\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M8 28L-6 21M12 17L7 6\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [33, "발전소", ["발전소", "발전실적", "화력"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-2 50 45)\"><path d=\"M16 59L20 12H34L37 59ZM44 55L47 23H59L63 55Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 23H35V32H18Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M6 83V49L33 38V51L62 38V52L93 39V83Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 83V63H61V83Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 64H26M72 64H82\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 77H36\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M25 6Q39 -2 54 9T80 7\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g></g>"], [34, "태양광", ["태양광", "태양전지"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M48 65V80M36 82H68\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 25H84L96 68H5Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 26L35 68M62 26L66 68M14 46H89\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 31L18 40M32 31L25 40\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M65 16a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M58 14L52 12M63 3L60 0M93 9L99 4\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [35, "풍력", ["풍력", "터빈"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(2 50 45)\"><path d=\"M44 79L48 37H54L59 79Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M49 39Q30 2 42 2Q48 0 52 36Q88 26 91 37Q92 44 53 42Q25 81 19 65Q19 61 49 39Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 40a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 34Q26 21 32 18M70 63Q81 56 81 50\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/><path d=\"M16 81Q48 75 87 83\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [36, "배터리", ["ESS", "배터리", "충전"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-9 50 45)\"><path d=\"M83 32H95V57H83Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M13 20h65q8 0 8 8v34q0 8 -8 8h-65q-8 0 -8 -8v-34q0 -8 8 -8Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 27h47q4 0 4 4v28q0 4 -4 4h-47q-4 0 -4 -4v-28q0 -4 4 -4Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M53 16L30 49H46L41 74L68 38H52Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 34H29M18 40H23\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [37, "수소", ["수소", "전해조"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M32 41L67 21M32 41L68 68\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M8 42a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M56 21a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M55 69a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 31V53M42 31V53M24 42H42\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M65 17L70 13M63 66L68 62\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [38, "파형", ["주파수", "파형", "진동"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M16 12h68q10 0 10 10v46q0 10 -10 10h-68q-10 0 -10 -10v-46q0 -10 10 -10Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M13 32H86M13 57H86M34 19V70M67 19V70\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M13 47H25L35 22L48 67L60 34L69 50H86\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/><path d=\"M64 50a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M21 47a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [39, "계량기", ["계량", "검침", "전력량"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(5 50 45)\"><path d=\"M25 6h49q9 0 9 9v60q0 9 -9 9h-49q-9 0 -9 -9v-60q0 -9 9 -9Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 36a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 36H34M49 17V22M66 36H69M36 23L39 26\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 40L62 23L53 46Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 65h36q2 0 2 2v8q0 2 -2 2h-36q-2 0 -2 -2v-8q0 -2 2 -2Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 65V77M49 65V77M59 65V77\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [40, "변전기", ["변전", "변압", "배전"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M9 24L-5 19M7 32L-15 33\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(108 68) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-2 50 45)\"><path d=\"M21 38V10M50 38V4M79 38V10M14 17H28M43 12H57M72 17H86M14 24H28M43 19H57M72 24H86\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M13 34h74q5 0 5 5v32q0 5 -5 5h-74q-5 0 -5 -5v-32q0 -5 5 -5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 44V66M24 44V66M76 44V66M83 44V66M21 76V84M79 76V84\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M53 38L35 58H49L45 71L65 49H52Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [41, "서버", ["서버", "인프라"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M19 6h62q5 0 5 5v14q0 5 -5 5h-62q-5 0 -5 -5v-14q0 -5 5 -5Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 32h62q5 0 5 5v14q0 5 -5 5h-62q-5 0 -5 -5v-14q0 -5 5 -5Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 58h62q5 0 5 5v14q0 5 -5 5h-62q-5 0 -5 -5v-14q0 -5 5 -5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 18H46M24 44H46M24 70H46\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M69 18a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M69 44a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M69 70a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M55 18H58M55 44H58M55 70H58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [42, "데이터베이스", ["데이터베이스", "SQL", "DB"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(7 50 45)\"><path d=\"M16 18V69C16 89 84 89 84 69V18Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 34C16 54 84 54 84 34V51C84 71 16 71 16 51Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 18a34 13 0 1 0 68 0a34 13 0 1 0 -68 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 17Q35 10 51 12M24 30V37M24 49V54M24 66V72\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [43, "구름저장", ["클라우드", "백업"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M21 65C-4 62 0 30 23 32C31 2 70 2 75 34C100 29 104 63 82 65Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 82V52H29L50 29L72 52H58V82Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 39L11 46M34 26Q39 17 49 18\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [44, "코드", ["코드", "함수", "javascript", "python"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M14 12h72q8 0 8 8v50q0 8 -8 8h-72q-8 0 -8 -8v-50q0 -8 8 -8Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 26h70q3 0 3 3v40q0 3 -3 3h-70q-3 0 -3 -3v-40q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 19H16M24 19H25M33 19H34\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 35L18 48L34 62L39 56L29 48L39 41ZM66 35L82 48L66 62L61 56L71 48L61 41Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M55 34L45 64\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [45, "노트북", ["개발", "노트북", "PC"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(2 50 45)\"><path d=\"M17 9h66q5 0 5 5v46q0 5 -5 5h-66q-5 0 -5 -5v-46q0 -5 5 -5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 15h60q2 0 2 2v39q0 2 -2 2h-60q-2 0 -2 -2v-39q0 -2 2 -2Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M13 64H87L99 76Q97 81 91 81H9Q3 81 1 76Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 70H60\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><g transform=\"translate(50 36) scale(1.5)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><path d=\"M23 29L32 20M30 30L39 21\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [46, "네트워크", ["네트워크", "연동", "인터페이스"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M50 18L15 40L30 75L72 75L85 38L50 18V46L30 75M50 46L85 38M50 46L15 40M50 46L72 75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 46a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 15a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M5 39a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M77 38a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 75a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M62 75a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [47, "자물쇠", ["보안", "비밀번호", "암호"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(8 50 45)\"><path d=\"M26 40V28C26 -3 74 -3 74 28V40H64V28C64 9 36 9 36 28V40Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 35h46q10 0 10 10v27q0 10 -10 10h-46q-10 0 -10 -10v-27q0 -10 10 -10Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M45 59A8 8 0 1 1 55 59L57 70H43Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 55V46H36M66 76H75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [48, "방패", ["보호", "안전", "권한"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M50 5Q66 16 86 15Q88 66 50 86Q12 66 14 15Q34 16 50 5Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 14L77 23Q77 60 50 76Q23 60 23 23Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 43L37 36L46 45L64 27L71 34L46 59Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 66L47 75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [49, "반도체", ["AI", "인공지능", "모델"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(5 50 45)\"><path d=\"M28 5V85M43 5V85M58 5V85M73 5V85M9 23H91M9 38H91M9 53H91M9 68H91\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 13h52q7 0 7 7v51q0 7 -7 7h-52q-7 0 -7 -7v-51q0 -7 7 -7Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M29 22h42q3 0 3 3v41q0 3 -3 3h-42q-3 0 -3 -3v-41q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 58V34H58V42H67V58Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 41H50V51H61\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [50, "버그", ["버그", "오류", "에러", "실패"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M9 24L-5 19M7 32L-15 33\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(108 68) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-9 50 45)\"><path d=\"M37 23L25 8M61 23L72 8M28 40L13 34L10 25M26 52H7M28 64L16 69L14 79M72 40L87 34L90 25M74 52H93M72 64L84 69L86 79\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M33 29a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 55a26 28 0 1 0 52 0a26 28 0 1 0 -52 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 27V82\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M35 45a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M59 61a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 65a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M58 36L64 41\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [51, "화면", ["화면", "레이아웃", "UI"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M39 61H61L65 77H75V83H25V77H35Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M12 7h76q7 0 7 7v46q0 7 -7 7h-76q-7 0 -7 -7v-46q0 -7 7 -7Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 14h70q3 0 3 3v36q0 3 -3 3h-70q-3 0 -3 -3v-36q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 25L70 37L58 40L65 50L58 54L51 43L44 50Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 27L27 18M25 30L37 18\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [52, "스마트폰", ["스마트폰", "휴대폰", "갤럭시", "모바일"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(10 50 45)\"><path d=\"M34 4h32q9 0 9 9v63q0 9 -9 9h-32q-9 0 -9 -9v-63q0 -9 9 -9Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 11h32q4 0 4 4v56q0 4 -4 4h-32q-4 0 -4 -4v-56q0 -4 4 -4Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 15H57M47 80H53\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 33H86V55H61L52 64V55H44Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M53 44H55M64 44H66M75 44H77\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M35 29L43 21\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [53, "브라우저", ["크롬", "브라우저", "웹사이트"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M13 10h74q8 0 8 8v54q0 8 -8 8h-74q-8 0 -8 -8v-54q0 -8 8 -8Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M5 31V18Q5 10 13 10H87Q95 10 95 18V31Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 21H16M24 21H25M33 21H34M53 21H84M53 45H82M53 55H73M53 65H80\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 40h23q3 0 3 3v23q0 3 -3 3h-23q-3 0 -3 -3v-23q0 -3 3 -3Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 63L28 51L38 63\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [54, "폴더", ["폴더", "디렉터리"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M9 75V15H40L48 24H91V75Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 57V10H81V57Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 19H53M27 26H68\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M9 76L3 33H97L91 76Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><g transform=\"translate(70 54) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><path d=\"M15 39H36M13 44L16 63\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [55, "파일", ["파일", "첨부", "다운로드"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M21 4H60L81 26V84H21Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M60 4V26H81Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 37H68M32 49H59M32 61H49\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M61 56h7q2 0 2 2v17q0 2 -2 2h-7q-2 0 -2 -2v-17q0 -2 2 -2Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 13V27M27 72H43\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [56, "기어", ["설정", "구성 변경", "자동화"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(9 50 45)\"><path d=\"M42 6H58L61 17L70 21L80 16L90 28L83 37L85 46L94 52L88 66L77 65L69 73L69 83L54 86L48 77L38 75L30 82L18 73L21 62L16 54L5 52L6 36L17 33L23 25L21 15L35 10L42 17Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 46a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 46a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 45Q28 30 42 25\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [57, "연결", ["API", "MCP", "플러그인"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M7 29H27V20H43V70H27V61H7Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M93 29H73V20H57V70H73V61H93Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 35H57M44 55H57\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 16V3M50 74V87\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/><path d=\"M11 36H22M79 55H88\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [58, "검색", ["검색", "조회", "확인해"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(5 50 45)\"><path d=\"M54 54L63 46L91 70Q100 78 88 85Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 36a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 36a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M26 39Q25 24 39 20M70 61L85 75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><g transform=\"translate(45 37) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g></g>"], [59, "터미널", ["터미널", "명령어", "shell"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M13 11h74q7 0 7 7v53q0 7 -7 7h-74q-7 0 -7 -7v-53q0 -7 7 -7Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 26h70q3 0 3 3v40q0 3 -3 3h-70q-3 0 -3 -3v-40q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 19H17M25 19H26M34 19H35\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 40L29 34L45 48L29 63L22 57L34 48Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M51 56h21q2 0 2 2v2q0 2 -2 2h-21q-2 0 -2 -2v-2q0 -2 2 -2Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 20H83\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [60, "버전", ["버전", "깃허브", "github"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(2 50 45)\"><path d=\"M28 12V78M28 57Q73 57 73 22\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 76a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M58 21a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M66 21L71 26L81 16\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 61Q58 59 64 51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [61, "자동차", ["자동차", "차량", "M340i", "BMW", "G21"], "<path d=\"M8 55L37 53M19 63L29 62M10 76H25\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><path d=\"M30 90L120 87M129 87L153 86\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/><g transform=\"rotate(-4 90 58)\"><path d=\"M34 68L36 45L31 31L43 32Q61 21 99 27Q108 30 122 46Q151 48 152 65L149 73L33 74Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M45 47L49 35Q67 28 96 33L112 47Z\" fill=\"#f8faff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M77 32L79 47M82 54H89M41 66H139M51 27L95 23\" fill=\"none\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M36 51H46L45 59H35Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M135 54L149 56L151 62L138 61Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M74 50L74 66M108 51L110 59M57 44L65 35M64 44L70 37\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M45 73a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"#192546\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M51 73a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"#f8faff\" stroke-width=\"1.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M112 73a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"#192546\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M118 73a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"#f8faff\" stroke-width=\"1.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><g transform=\"translate(133 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g>"], [62, "속도계", ["가속", "제로백", "속도", "스프린트"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M9 70A43 43 0 1 1 91 70Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 63A33 33 0 1 1 82 63Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 45H31M50 23V29M31 30L35 34M70 30L66 34M76 45H70\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 54L75 32L55 62Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 58a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M21 76H76\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [63, "타이어", ["타이어", "휠"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(9 50 45)\"><path d=\"M11 45a39 39 0 1 0 78 0a39 39 0 1 0 -78 0Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 45a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M38 45a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 33V19M40 51L27 57M60 51L73 57M40 39L29 30M60 39L71 30M50 58V71\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M33 16L39 10M17 40L23 34M19 63L24 57M63 78L69 72M78 43L85 37\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [64, "주유기", ["주유", "고급유", "연비", "휘발유"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M66 41C89 40 64 81 87 73Q95 69 88 31L77 17\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M78 18L85 14L96 31L88 36Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 8h39q6 0 6 6v58q0 6 -6 6h-39q-6 0 -6 -6v-58q0 -6 6 -6Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M26 16h31q3 0 3 3v17q0 3 -3 3h-31q-3 0 -3 -3v-17q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M9 77H74V84H9Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 44Q23 68 42 70Q60 67 42 44Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 23H42M37 62L40 65\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [65, "정비", ["정비", "수리", "교체", "렌치"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M61 43C49 22 71 3 84 9L70 24L80 34L96 21C100 40 84 51 70 51L34 83Q23 89 18 77Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M10 15L19 6L34 17L33 26L49 41L42 48L26 32L19 33Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M61 60L69 52L91 73L82 83Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M26 73a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M67 62L82 76\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [66, "엔진", ["엔진", "마력", "토크"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(2 50 45)\"><path d=\"M34 10H64M49 10V24M6 37V65M6 51H19\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 29H29L34 21H66L72 33H81V44H88V31H96V70H87V59H81V76H36L26 65H18Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M51 31L36 53H49L45 68L65 44H52Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 37V53M67 69H75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [67, "오일", ["오일", "윤활"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M11 34H59L80 21L91 28L66 54V73H11Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 34V21H51V34M31 15H45\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M87 43Q69 67 87 69Q104 67 87 43Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 42H45M18 49V65\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [68, "주차", ["주차", "차고"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M25 7h50q10 0 10 10v47q0 10 -10 10h-50q-10 0 -10 -10v-47q0 -10 10 -10Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 63V18H54C83 18 79 51 55 51H46V63ZM46 29V41H54Q69 35 54 29Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 75V84M56 75V84M28 85H72\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 34V17H29\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [69, "도로", ["고속도로", "경로", "주행"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M11 84Q68 53 36 13H60Q100 51 89 84Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M49 19L53 26M58 35L61 45M62 58L58 75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M67 14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M8 38H39M73 35H95M17 46H32\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [70, "레이스", ["서킷", "랩타임", "레이스"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M19 84L31 8\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 13Q47 4 64 13T95 12L88 55Q73 63 58 55T24 55Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 13L46 9L43 31L27 34ZM61 12L77 16L74 38L58 34ZM43 31L58 34L55 54L40 52ZM74 38L91 34L88 55L71 59Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 63L21 81\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [71, "커피", ["커피", "카페"], "<path d=\"M29 87Q81 80 137 85Q129 99 79 99Q40 99 29 87Z\" fill=\"#a7d8ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M111 45C151 25 144 80 106 75L106 66C130 69 138 44 111 54Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M42 40Q46 94 86 90Q115 90 116 37Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M42 40C42 26 117 24 116 37C116 50 43 54 42 40Z\" fill=\"#f8faff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M49 43Q72 29 110 41Q78 52 49 43Z\" fill=\"#d59c79\" stroke-width=\"1.6\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M50 53Q54 69 64 75M54 52L56 58M104 93L117 91\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M69 32C49 16 67 5 76 16C88 -4 108 17 80 29\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><g transform=\"translate(28 25) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><g transform=\"translate(145 68) scale(0.6)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g>"], [72, "음표", ["음악", "노래", "곡 추천"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(8 50 45)\"><path d=\"M29 61V17L85 3V63H75V25L39 34V66Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M8 68a16 11 0 1 0 32 0a16 11 0 1 0 -32 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M55 63a15 11 0 1 0 30 0a15 11 0 1 0 -30 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M35 22L76 12\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M5 28L4 41M4 29L16 24M4 41L0 43\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [73, "헤드폰", ["재생목록", "플레이리스트", "헤드폰"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M12 57C-1 -11 101 -11 88 57H80C88 4 13 4 20 57Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 42h6q8 0 8 8v19q0 8 -8 8h-6q-8 0 -8 -8v-19q0 -8 8 -8Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M77 42h6q8 0 8 8v19q0 8 -8 8h-6q-8 0 -8 -8v-19q0 -8 8 -8Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 46V73M76 46V73\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 12L43 9\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M45 50V32L58 28\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/><path d=\"M37 51a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#3151c4\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [74, "레코드", ["앨범", "음반", "LP"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M7 45a38 38 0 1 0 76 0a38 38 0 1 0 -76 0Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 45a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 45a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 45a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 46Q14 19 43 14M20 46Q20 25 41 20M72 48Q71 67 54 71\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M85 14L95 17L88 47L72 63L65 57L80 41Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [75, "카메라", ["사진", "카메라", "촬영"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M8 28H28L34 14H64L71 27H92V77H8Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 51a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 51a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 46a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M74 34h8q2 0 2 2v3q0 2 -2 2h-8q-2 0 -2 -2v-3q0 -2 2 -2Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 21H22\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 64V71H26M55 62L60 58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [76, "영상", ["영상", "유튜브", "동영상"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M15 12h70q8 0 8 8v50q0 8 -8 8h-70q-8 0 -8 -8v-50q0 -8 8 -8Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 25h68q3 0 3 3v34q0 3 -3 3h-68q-3 0 -3 -3v-34q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 32V58L65 44Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 18H22M38 18H41M57 18H60M76 18H79M19 71H22M38 71H41M57 71H60M76 71H79\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [77, "책", ["학습", "공부", "독서", "책을"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M4 22H96V80Q72 73 50 82Q23 73 4 80Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M10 13Q34 6 50 19Q69 6 90 13V70Q71 65 50 77Q27 65 10 70Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 19V77\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M66 13L77 11V45L71 40L66 45Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 27Q30 24 41 30M17 37Q30 34 41 40M17 47L35 48M59 56L81 51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [78, "연필", ["작성", "글쓰기", "연필"], "<path d=\"M10 84C36 60 53 96 29 95C12 93 39 72 58 83\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><path d=\"M57 84L68 60L124 13Q131 6 139 15Q150 26 140 32L85 79Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M57 84L68 60L85 79Z\" fill=\"#ffe6cc\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M57 84L63 73L69 82Z\" fill=\"#192546\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M116 20L125 12Q132 6 141 16Q149 25 140 32L133 38Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M109 26L116 20L133 38L126 45Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M72 65L113 30M81 74L122 40M114 26L126 39\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/><g transform=\"translate(52 27) scale(1.2)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#c9b7ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><path d=\"M95 84L103 93M103 76L117 80M44 52L34 48\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/>"], [79, "팔레트", ["색상", "색감", "팔레트", "컬러"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M50 8C-13 8 -2 90 53 82C79 78 49 57 77 57C109 57 96 9 50 8Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 30a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 21a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M68 33a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 51a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 65a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M69 49Q79 46 84 50\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [80, "붓", ["디자인", "두들", "스케치"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M39 49Q83 -5 92 6Q100 14 52 60Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 42L56 60L43 70L26 53Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 51C4 48 21 73 5 76Q41 91 45 65Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 50L49 59M22 74Q30 72 31 62M53 42L84 12\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [81, "해", ["맑음", "햇빛", "햇살"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M20 45a29 29 0 1 0 58 0a29 29 0 1 0 -58 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M49 3V9M49 81V87M8 45H14M84 45H92M18 14L23 20M76 71L81 76M19 76L24 70M74 20L80 14\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 43Q28 27 43 23\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M31 51a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M64 51a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 43V45M60 43V45M45 51Q49 56 54 51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [82, "달", ["야간", "심야", "밤에"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(9 50 45)\"><path d=\"M59 5C-3 6 6 93 65 82Q87 78 94 53C55 76 30 27 59 5Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 44Q25 26 42 16M28 51L30 55\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><g transform=\"translate(76 21) scale(1.3)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"translate(60 41) scale(0.6)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g></g>"], [83, "구름", ["흐림", "구름", "흐린"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M17 68C-5 64 0 35 21 35Q29 7 56 23Q82 9 84 43C106 45 101 68 82 68Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 68Q7 50 32 52Q45 27 62 54Q87 47 82 68Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 35Q36 20 49 29\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M22 79H57M65 79H74\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [84, "소나기", ["비가", "강수", "소나기", "장마"], "<path d=\"M39 59C12 57 26 24 47 33C56 1 101 4 105 28C123 15 138 34 131 42C153 50 135 66 115 61Z\" fill=\"#a7d8ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M45 60C35 49 54 37 63 45C72 24 103 32 102 49C116 40 129 54 118 61Z\" fill=\"#f8faff\" stroke-width=\"1.8\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M55 32Q61 18 77 18M31 47Q31 39 40 39\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M46 68q-15 14 -4 16q8 0 4 -16Z\" fill=\"#82e4d1\" stroke-width=\"2\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M80 77q-15 14 -4 16q8 0 4 -16Z\" fill=\"#a7d8ff\" stroke-width=\"2\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M116 69q-15 14 -4 16q8 0 4 -16Z\" fill=\"#f5a0bf\" stroke-width=\"2\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M64 66L56 81M97 71L88 92M133 72L128 81M26 69L22 77\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><g transform=\"translate(137 20) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g>"], [85, "눈송이", ["눈이", "적설", "강설", "폭설"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(8 50 45)\"><path d=\"M45 7H55V35L79 20L85 30L61 45L85 60L79 70L55 55V83H45V55L20 70L14 60L39 45L14 30L20 20L45 35Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M37 11L50 22L63 11M37 79L50 68L63 79M15 39L29 33V18M71 18V33L85 39M15 51L29 57V72M71 72V57L85 51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 45a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [86, "바람", ["풍속", "강풍", "바람"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M5 31H55C88 30 61 -5 48 14Q45 18 49 21M2 46H83C107 46 97 22 82 30M15 61H54C85 61 66 93 49 79\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M75 64Q96 59 97 75Q82 90 75 64Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M74 62L91 73M18 38H34\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [87, "온도계", ["기온", "온도", "영하"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(10 50 45)\"><path d=\"M39 56V16C39 0 61 0 61 16V56A18 18 0 1 1 39 56Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 60V32H54V60A11 11 0 1 1 46 60Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M68 17H80M68 29H75M68 41H80\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 66L45 64\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M9 40a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [88, "우산", ["우산", "우천"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(9 50 45)\"><path d=\"M50 6V72C50 89 29 86 30 72\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M5 51Q8 16 50 13Q90 14 95 51Q79 39 66 51Q50 39 34 51Q17 39 5 51Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 51Q35 19 50 13Q65 23 66 51Q50 39 34 51Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 37L25 26\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M15 17L11 24M77 5L73 12\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [89, "안개", ["안개", "미세먼지"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-2 50 45)\"><path d=\"M41 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 54C0 39 14 25 28 30Q40 5 59 35Q76 35 75 54Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 48H87Q97 53 87 58H7Q-3 53 7 48Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 67H56M66 67H95M32 77H80\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M8 77H23\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [90, "뇌우", ["뇌우", "천둥", "낙뢰"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M20 51C-5 49 5 19 25 25Q37 -5 64 17Q84 13 85 29C103 31 97 53 79 51Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M47 35L31 62H47L39 87L74 51H57L66 35Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 59L15 73M78 61L71 78\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/><path d=\"M34 24L42 17\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [91, "집", ["자택", "집에서", "주택"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M18 42L50 14L83 42V81H18Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M6 41L50 5L94 41L86 50L50 20L14 50Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M33 81V54H52V81Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M60 50H75V66H60Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 67H47M7 81H92\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M67 51V64M61 58H74\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [92, "사무실", ["사무실", "출근", "본사", "지사"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M15 80V15L58 6V80Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M58 32H87V80H58Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 80V62H46V80Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 81H95M25 26H30M42 26H47M25 39H30M42 39H47M25 52H30M42 52H47M67 44H77M67 56H77M67 68H77\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 66V78\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [93, "열차", ["KTX", "기차", "열차"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M34 67L15 87M66 67L85 87M26 80H74\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 6h38q13 0 13 13v39q0 13 -13 13h-38q-13 0 -13 -13v-39q0 -13 13 -13Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M29 17h42q4 0 4 4v19q0 4 -4 4h-42q-4 0 -4 -4v-19q0 -4 4 -4Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 17V44M39 12H61M42 60H58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M26 56a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M64 56a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 28L37 21M34 32L44 22\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [94, "비행기", ["항공", "비행기", "공항"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(12 50 45)\"><path d=\"M8 64L22 59L53 31L17 21L27 13L70 17Q96 -5 96 11Q95 18 80 28L74 72L63 80L62 43L30 68L26 83L18 85L16 71L4 69Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 13L18 21L32 25L41 14ZM63 66L63 80L74 72L76 58Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M76 15L85 23L90 18L82 10Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M37 57L65 34\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [95, "여행가방", ["출장", "여행", "휴가"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(7 50 45)\"><path d=\"M35 23V6H65V23M27 78V85M73 78V85\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M21 19h58q9 0 9 9v42q0 9 -9 9h-58q-9 0 -9 -9v-42q0 -9 9 -9Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 19H33V79H25ZM67 19H75V79H67Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 42L59 35L65 49L49 56Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 29V46M49 44L56 41\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [96, "지도", ["지도", "위치", "거리"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M4 22L34 10L65 20L96 8V68L65 80L34 70L4 82Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 10L65 20V80L34 70Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M12 65Q27 38 40 54T76 42\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/><path d=\"M76 47Q51 15 76 14Q99 14 76 47Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M71 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M12 32L25 25\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [97, "핀", ["도착", "주소", "목적지"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M21 78a30 6 0 1 0 60 0a30 6 0 1 0 -60 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M51 77C48 69 19 51 21 31C23 -5 80 -5 81 31Q83 50 51 77Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M37 33a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 33Q29 22 38 16\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [98, "시계", ["시간", "시각", "몇 시"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M11 45a39 39 0 1 0 78 0a39 39 0 1 0 -78 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 45a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 20V24M50 66V70M25 45H29M71 45H75M50 29V45L66 53\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 45a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 28Q25 17 35 14\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [99, "모래시계", ["대기", "남은 기간", "남은 시간"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M21 14H79Q78 35 56 45Q78 55 79 77H21Q22 55 44 45Q22 35 21 14Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 27H70L50 45ZM27 75L50 58L73 75Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 5h60q4 0 4 4v2q0 4 -4 4h-60q-4 0 -4 -4v-2q0 -4 4 -4Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 75h60q4 0 4 4v2q0 4 -4 4h-60q-4 0 -4 -4v-2q0 -4 4 -4Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 49V52\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 32L40 39\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [100, "알람", ["알림", "리마인드", "예약"], "<g transform=\"rotate(14 85 55)\"><path d=\"M78 20C75 3 96 3 92 21Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M73 77Q83 105 97 77Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M45 77C69 57 42 22 84 18C122 16 106 57 126 72Q96 88 45 77Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M54 67Q85 72 118 63L126 72Q101 88 45 77Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M66 48Q64 32 80 26M66 54L66 58M77 77L106 73\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><path d=\"M48 20Q33 31 37 50M36 16Q21 29 26 45M134 40Q145 57 134 74M146 39Q156 57 146 68\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><g transform=\"translate(37 83) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#c9b7ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><g transform=\"translate(128 20) scale(0.7)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g>"], [101, "메일", ["메일", "이메일", "발송"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M7 34L50 5L93 34V79H7Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 49V12H82V49L50 68Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 48C18 30 43 20 50 30C58 18 83 30 50 48Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 34L50 61L93 34V79H7Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M8 78L42 56M92 78L58 56\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 74H42\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [102, "종이비행기", ["전송", "보내기", "전달"], "<path stroke=\"#3059d2\" stroke-dasharray=\"4 6\" d=\"M6 82Q27 106 56 86C89 60 30 51 46 83Q62 111 103 60\"/><path d=\"M63 34L154 9 116 78 99 49Z\" fill=\"#82e4d1\"/><path d=\"M99 49L154 9 91 43 92 72Z\" fill=\"#f8faff\"/><path d=\"M92 72l15-12-8-11Z\" fill=\"#f5a0bf\"/><path d=\"M60 37L135 14M119 78l33-58\" stroke-width=\"1.1\"/><path d=\"M31 17l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z\" fill=\"#b2f7d6\"/><path d=\"M137 72l9-3m-9 10 10 4m-16 1 4 9\" stroke=\"#3151c4\"/>"], [103, "전화", ["전화", "통화", "연락"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M18 9Q8 15 14 37Q26 72 68 81Q86 83 89 64L68 51L56 62Q36 54 31 34L43 23L30 5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 17L24 14M67 58L80 67\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M58 27Q69 28 69 40M58 16Q81 16 81 39M59 5Q92 5 92 38\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [104, "채팅", ["채팅", "대화", "메시지"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M40 29H94V70H83L86 85L66 70H40Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M5 10H72V55H34L15 70L18 55H5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 33a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M35 33a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M51 33a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z\" fill=\"#192546\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 24V16H26\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [105, "클립", ["클립", "붙이기", "첨부물"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(27 50 45)\"><path d=\"M69 30V60C69 92 24 92 24 60V23C24 -1 58 -1 58 23V60C58 74 36 74 36 60V24\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 26V23C24 -1 58 -1 58 23V26H51V23C51 8 31 8 31 23V26Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M62 30H76V48H62Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 65Q32 74 41 75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [106, "링크", ["링크", "URL", "바로가기"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M44 56C30 48 35 37 43 29L60 13C80 -5 106 23 85 42L69 56L62 49L79 32C87 23 76 13 67 21L51 37Q44 44 51 49Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M56 35C72 44 64 55 57 62L40 78C19 95 -5 68 15 49L31 35L38 42L21 59C13 68 24 78 33 70L49 54Q56 47 49 42Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M62 16L73 11\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [107, "삭제", ["삭제", "제거", "비우기"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M22 28H78L72 82H28Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M13 15L40 12V5L58 3L59 10L86 7L87 17L14 25Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 41L39 69M50 41V69M64 41L61 69\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M33 76H48\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [108, "복사", ["복사", "복제"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M17 8h44q5 0 5 5v50q0 5 -5 5h-44q-5 0 -5 -5v-50q0 -5 5 -5Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 21h44q5 0 5 5v50q0 5 -5 5h-44q-5 0 -5 -5v-50q0 -5 5 -5Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 33H77V45H44Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 55H75M44 65H63\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 16H42M19 23H28\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [109, "편집", ["수정", "편집", "교정"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M18 16h51q7 0 7 7v51q0 7 -7 7h-51q-7 0 -7 -7v-51q0 -7 7 -7Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 30H49M22 42H39M22 69H60\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 48L78 6L93 19L53 61L34 67Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M71 14L79 5L94 18L86 27Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 48L53 61L34 67Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M49 48L73 22\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [110, "업로드", ["업로드", "등록", "올리기"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M9 52H22V69H78V52H91V81H9Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 59V32H21L50 4L79 32H60V59Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 51V27M19 75H43\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [111, "재생", ["재생", "시연", "실행"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(8 50 45)\"><path d=\"M11 45a39 39 0 1 0 78 0a39 39 0 1 0 -78 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 45a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 23L73 45L39 67Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 27Q30 17 41 14M45 34V51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [112, "일시정지", ["중단", "멈춤", "일시정지"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M12 45a38 38 0 1 0 76 0a38 38 0 1 0 -76 0Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 45a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M37 26h4q4 0 4 4v30q0 4 -4 4h-4q-4 0 -4 -4v-30q0 -4 4 -4Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M59 26h4q4 0 4 4v30q0 4 -4 4h-4q-4 0 -4 -4v-30q0 -4 4 -4Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M62 12Q74 16 80 27\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [113, "새로고침", ["새로고침", "다시 시도", "동기화"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(7 50 45)\"><path d=\"M13 44Q22 -12 78 16L87 7L90 37L59 34L68 25Q36 6 25 44Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M87 49Q74 103 22 74L12 83L10 53L40 56L31 65Q63 83 75 49Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><g transform=\"translate(50 45) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g></g>"], [114, "압정", ["고정", "핀 고정"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(24 50 45)\"><path d=\"M45 52L50 87L56 52Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 6H70V17H63L66 42Q82 44 82 55H18Q18 44 34 42L37 17H30Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M37 17H63\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 24L41 39M29 49H51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [115, "깃발", ["착수", "시작점", "출발"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(4 50 45)\"><path d=\"M19 9V83M5 84H46\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 16C47 -4 58 33 91 10L82 32L91 50C58 73 48 36 20 56Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><g transform=\"translate(50 32) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><path d=\"M63 51Q72 55 83 49\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [116, "로켓", ["런칭", "출시", "배포"], "<path d=\"M7 91Q30 102 44 83Q52 73 40 75Q29 80 49 94\" fill=\"none\" stroke-width=\"2.25\" stroke=\"#3151c4\" stroke-dasharray=\"4 6\"/><path d=\"M68 61Q48 61 37 85L51 81L43 98Q75 91 76 71Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M66 69L54 83L72 76Z\" fill=\"#f5a0bf\" stroke-width=\"1.7\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M67 47Q49 43 40 64L64 59M84 72L83 94Q106 84 99 62\" fill=\"#c9b7ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M60 57Q86 10 137 9Q130 60 83 78Z\" fill=\"#f8faff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M108 15Q123 9 137 9Q136 22 127 37Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M60 56L85 77L77 83L54 64Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M90 40A10 10 0 1 0 110 40A10 10 0 1 0 90 40Z\" fill=\"#a7d8ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M94 40Q95 35 100 34M90 69Q112 58 122 43M64 60L81 74\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/><g transform=\"translate(49 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><g transform=\"translate(137 73) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><path d=\"M24 50L16 46M25 57L12 59\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/>"], [117, "계단", ["단계", "순서", "절차"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-2 50 45)\"><path d=\"M6 82V65H28V46H50V28H72V10H94V82Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 48L2 41L42 10L30 9L34 1L59 3L55 28L46 29L48 17Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 74H84M80 18V30\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [118, "흐름도", ["프로세스", "흐름도", "워크플로"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(0 50 45)\"><path d=\"M9 8h25q6 0 6 6v10q0 6 -6 6h-25q-6 0 -6 -6v-10q0 -6 6 -6Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M66 8h25q6 0 6 6v10q0 6 -6 6h-25q-6 0 -6 -6v-10q0 -6 6 -6Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 41L73 61L50 82L27 61Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 19H60M53 13L60 19L53 25M79 30V61H73M27 61H20V30M14 37L20 30L26 37\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 61L48 66L58 55\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [119, "퍼즐", ["통합", "호환", "결합"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-8 50 45)\"><path d=\"M15 14H40C29 -4 70 -4 59 14H83V36C105 21 105 65 83 53V78H60C74 54 29 54 40 78H15V54C36 66 36 22 15 36Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 23H34M72 59V71H65\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><g transform=\"translate(54 38) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g></g>"], [120, "망원경", ["전망", "장기", "비전"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M51 47L27 84M51 47L74 84M51 47V79\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M8 45L69 13L84 40L17 62Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M3 43L13 38L24 61L13 66Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M62 12L75 6L93 41L79 48Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M26 41L55 26\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [121, "나침반", ["방향", "나침반"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M42 10a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 50a35 35 0 1 0 70 0a35 35 0 1 0 -70 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 50a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 69L44 43L70 31L57 57Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 69L44 43L57 57Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 25V29M50 71V75M25 50H29M71 50H75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [122, "표", ["엑셀", "스프레드시트", "표로"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M12 11h76q6 0 6 6v56q0 6 -6 6h-76q-6 0 -6 -6v-56q0 -6 6 -6Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M6 31V17Q6 11 12 11H88Q94 11 94 17V31Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M6 31H30V79H12Q6 79 6 73Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M6 47H94M6 63H94M30 31V79M62 31V79\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 21H45M69 39H83M37 56H51\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [123, "통계", ["통계", "평균", "분포"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M12 75V40H30V75Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M41 75V15H59V75Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M70 75V28H88V75Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M4 76H96\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 47V62M46 23V45M75 36V54\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><g transform=\"translate(22 21) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g></g>"], [124, "검증", ["검증", "테스트", "시험"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(7 50 45)\"><path d=\"M18 7h47q5 0 5 5v64q0 5 -5 5h-47q-5 0 -5 -5v-64q0 -5 5 -5Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 18H55M22 28H43M22 39H52M22 50H39\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 58a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M51 58L57 52L65 60L79 44L86 50L65 72Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 67V74H31\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [125, "필터", ["필터", "걸러", "선별"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M7 17H93L59 53V75L41 85V53Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 17a43 10 0 1 0 86 0a43 10 0 1 0 -86 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 27L44 50M47 58V73\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M27 16a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M72 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [126, "분석", ["분석", "진단"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(4 50 45)\"><path d=\"M10 7h58q5 0 5 5v55q0 5 -5 5h-58q-5 0 -5 -5v-55q0 -5 5 -5Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 18H45M15 28H34\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 61V48H26V61ZM33 61V38H42V61Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M68 58L77 51L97 74L89 82Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M40 44a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 44a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M51 49L59 40L65 46L73 36\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [127, "순위", ["순위", "랭킹", "등수"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M6 79V43H35V79Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M35 79V29H66V79Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M66 79V55H95V79Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M45 46L52 41V66M45 66H59M15 56Q17 48 24 54Q28 57 16 67H26M76 62Q87 59 81 66Q88 73 76 72\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 21L30 5L44 12L51 1L58 12L72 5L66 21Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [128, "메달", ["성과", "실적", "평가점수"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(9 50 45)\"><path d=\"M11 6H34L61 46L42 58Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M89 6H66L39 46L58 58Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 59a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><g transform=\"translate(50 59) scale(1.5)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><path d=\"M21 11L35 31M66 74L71 67\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [129, "체스", ["경쟁", "경쟁사", "전략적"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M22 78L30 67H70L78 78V84H22Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 67Q47 53 34 36H66Q53 53 69 67Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 36L19 14L40 25L50 6L60 25L81 14L70 36Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 41H70M32 62H68\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 77H58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [130, "확성기", ["공지", "안내문", "홍보"], "<g transform=\"rotate(-13 80 54)\"><path d=\"M50 60L56 92Q60 97 76 91L66 59Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M27 42H57V68H26Q15 54 27 42Z\" fill=\"#c9b7ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M44 41Q79 40 106 19L106 83Q76 65 44 68Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M106 19C125 17 124 84 106 83C87 84 87 19 106 19Z\" fill=\"#f8faff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M92 42Q119 47 93 61Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M51 47Q72 44 84 39M31 46V62M36 46V62M60 76L64 87\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><path d=\"M130 29L148 16L141 31L157 29L133 48L139 34Z\" fill=\"#ffda70\" stroke-width=\"2\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M130 57L148 61M123 68L134 78\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><g transform=\"translate(39 27) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g>"], [131, "가방", ["사업", "업무", "비즈니스"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(5 50 45)\"><path d=\"M34 23V9H66V23\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 22h70q8 0 8 8v42q0 8 -8 8h-70q-8 0 -8 -8v-42q0 -8 8 -8Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 30Q7 22 15 22H85Q93 22 93 30V49Q52 59 7 49Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M45 45h10q4 0 4 4v9q0 4 -4 4h-10q-4 0 -4 -4v-9q0 -4 4 -4Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 31H35M15 70H42\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [132, "인물", ["담당", "사람", "인력"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M12 83Q16 52 49 52Q83 51 88 83Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 33a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 35Q18 5 51 6Q80 4 75 32L64 21Q47 31 25 27Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M41 36V38M59 36V38M45 45Q50 49 55 45\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M30 27L25 22M22 76L28 67\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [133, "팀", ["팀원", "협업", "팀장"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(0 50 45)\"><path d=\"M2 72Q3 45 21 45Q40 45 42 72Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M58 72Q63 44 80 45Q97 45 98 72Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M66 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 84Q24 56 50 56Q77 56 78 84Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 41a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M44 39V41M56 39V41M47 48Q50 51 53 48\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M33 74L37 69\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [134, "급여", ["연봉", "월급", "급여"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M6 33H94V80H6Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 10H82V65H17Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M31 34a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 27L43 42L49 30L55 42L62 27M35 33H63\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M6 33L50 61L94 33V80H6Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 79L39 55M93 79L61 55\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M14 70L28 60\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [135, "서랍", ["보관", "아카이브", "정리"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(3 50 45)\"><path d=\"M20 6h60q6 0 6 6v62q0 6 -6 6h-60q-6 0 -6 -6v-62q0 -6 6 -6Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 12h54q3 0 3 3v19q0 3 -3 3h-54q-3 0 -3 -3v-19q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 44H80L92 61V82H8V61Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M20 44L8 61H92L80 44Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M35 23H65M40 70H60\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 51H69\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [136, "선물", ["선물", "생일", "기념일"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-6 50 45)\"><path d=\"M15 35H85V81H15Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M12 23h76q3 0 3 3v9q0 3 -3 3h-76q-3 0 -3 -3v-9q0 -3 3 -3Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 23C-7 14 34 -12 50 20C70 -11 105 18 57 23V81H43Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 23H57M43 38H57\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M21 45V67M21 74H35\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [137, "운동", ["헬스", "운동", "체력"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-16 50 45)\"><path d=\"M5 40H95V51H5Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M22 18h5q5 0 5 5v45q0 5 -5 5h-5q-5 0 -5 -5v-45q0 -5 5 -5Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M10 28h4q3 0 3 3v29q0 3 -3 3h-4q-3 0 -3 -3v-29q0 -3 3 -3Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M73 18h5q5 0 5 5v45q0 5 -5 5h-5q-5 0 -5 -5v-45q0 -5 5 -5Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M86 28h4q3 0 3 3v29q0 3 -3 3h-4q-3 0 -3 -3v-29q0 -3 3 -3Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 26V49M74 26V49\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M43 23L39 14M53 22L58 11\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g></g>"], [138, "심장", ["건강", "심박", "병원"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(6 50 45)\"><path d=\"M50 82C-26 34 19 -16 50 22C84 -18 124 38 50 82Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M7 42H32L41 29L51 53L60 39H93V47H65L50 68L40 44L36 50H7Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 30Q19 18 31 18\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [139, "식사", ["식사", "식대", "점심", "저녁"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M19 47a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M28 47a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M4 14V38L10 45V77H16V45L21 38V14L16 29L13 14L9 29Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M88 12Q74 40 86 45V78H94V13Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M39 44Q36 31 49 34C62 26 72 49 59 52C55 68 28 57 39 44Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 46a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [140, "물컵", ["수분", "물 마", "물컵"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(5 50 45)\"><path d=\"M18 16L28 78Q50 89 72 78L82 16Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 16H82L78 40Q65 34 50 41Q35 48 22 40Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M18 16a32 9 0 1 0 64 0a32 9 0 1 0 -64 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 57a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M56 67a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M29 25L34 48M35 64L37 73\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [141, "침대", ["수면", "잠을", "숙면"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-2 50 45)\"><path d=\"M6 17H16V48H87V38H95V81H86V69H16V81H6Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M23 30h15q7 0 7 7v4q0 7 -7 7h-15q-7 0 -7 -7v-4q0 -7 7 -7Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M42 26H77Q89 26 89 38V59H42Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M52 27V58\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M60 34H75\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M23 14H34L23 23H34M41 6H52L41 16H52\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"1.35\"/></g></g>"], [142, "산", ["등산", "산행", "산악"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M2 64L-12 62M6 72L-7 81\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(116 39) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(0 50 45)\"><path d=\"M4 78L42 9L82 78Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 36L42 9L57 36L45 30L37 40Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M46 78L74 30L98 78Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M64 47L74 30L84 49L72 45Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M73 14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M17 70L29 49M59 69L69 55\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [143, "나무", ["환경", "나무", "탄소"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M84 77C104 92 122 61 106 64Q93 69 111 82L120 85\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(-12 24) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-3 50 45)\"><path d=\"M23 60C-1 49 15 25 26 27C31 -2 68 -3 72 23C97 22 102 62 75 62Q46 75 23 60Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M43 82L46 53L31 39L48 48L50 26L54 51L71 39L56 58L57 82Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 83H79\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 26Q38 14 49 14\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [144, "새싹", ["시작", "성장", "새싹"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-7 50 45)\"><path d=\"M50 50Q13 51 11 17Q51 13 50 50ZM51 43Q47 3 90 9Q90 43 51 43Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 74V44L72 23M50 50L26 29\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M16 82Q24 67 49 69Q76 65 85 82Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M36 75H52\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [145, "키보드", ["키보드", "스위치", "타이핑"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-4 50 45)\"><path d=\"M9 24h82q6 0 6 6v41q0 6 -6 6h-82q-6 0 -6 -6v-41q0 -6 6 -6Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M13 31h74q3 0 3 3v31q0 3 -3 3h-74q-3 0 -3 -3v-31q0 -3 3 -3Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 43H89M11 55H89M24 32V55M41 32V55M59 32V55M76 32V55\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M27 55H73V68H27Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M49 23C75 8 32 17 52 3\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g></g>"], [146, "마우스", ["마우스", "클릭", "커서"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M -21 69Q-8 88 2 68C13 47 -17 53 -3 72Q5 81 16 77\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g><g transform=\"translate(115 23) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(10 50 45)\"><path d=\"M25 36Q25 13 50 13Q75 13 75 36V58Q75 83 50 83Q25 83 25 58Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M25 43V36C25 5 75 5 75 36V43Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 14V43\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M50 24h0q5 0 5 5v4q0 5 -5 5h-0q-5 0 -5 -5v-4q0 -5 5 -5Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M32 57Q32 72 47 76\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/><path d=\"M50 13Q50 -1 75 2\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.2\" stroke-dasharray=\"4 6\"/></g></g>"], [147, "와이파이", ["와이파이", "wifi", "무선"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M97 59L109 54M99 67L116 70M96 74L104 83\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-13 22) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(4 50 45)\"><path d=\"M4 30Q50 -9 96 30L87 40Q50 10 13 40Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 48Q50 21 81 48L72 58Q50 39 28 58Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M34 65Q50 50 66 65L58 73Q50 66 42 73Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M45 80a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g></g>"], [148, "저장장치", ["NAS", "저장장치", "디스크"], "<g transform=\"translate(35 9)\"><g transform=\"translate(9 0)\"><path d=\"M93 18L99 7M101 24L115 19M103 32L112 35\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(-14 69) scale(0.8)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(-5 50 45)\"><path d=\"M5 56L18 13H82L95 56V76H5Z\" fill=\"#c9b7ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M9 53h82q4 0 4 4v17q0 4 -4 4h-82q-4 0 -4 -4v-17q0 -4 4 -4Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M15 65H46M25 23H75M22 32H78M20 41H80\" fill=\"none\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M75 65a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M55 65H60\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [149, "가위", ["잘라", "분리", "가위"], "<g transform=\"translate(35 9)\"><g transform=\"translate(-9 0)\"><path d=\"M1 17L-8 8M-3 26L-17 24M-4 35L-12 40\" fill=\"none\" stroke=\"#3151c4\" stroke-width=\"2.5\"/></g><g transform=\"translate(111 27) scale(0.9)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/></g><g transform=\"rotate(8 50 45)\"><path d=\"M27 64L83 5Q88 28 39 69Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M72 65L17 5Q12 27 61 69Z\" fill=\"#a7d8ff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M11 69a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"#82e4d1\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M57 69a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z\" fill=\"#f5a0bf\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M19 69a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M65 69a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z\" fill=\"#f8faff\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M45 42a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z\" fill=\"#ffda70\" stroke=\"#192546\" stroke-width=\"2.5\"/><path d=\"M24 18L38 34\" fill=\"none\" stroke=\"#192546\" stroke-width=\"1.2\"/></g></g>"], [150, "폭죽", ["축하", "해냈", "수주했"], "<path d=\"M30 97L46 38L90 75Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M38 68L43 51L76 80L59 86Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M46 38C56 26 102 65 90 75C82 85 37 48 46 38Z\" fill=\"#c9b7ff\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M35 90L39 76M49 41Q59 41 72 52\" fill=\"none\" stroke-width=\"1.15\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M66 48Q60 8 77 13C91 19 65 28 67 6M81 59C107 25 136 45 117 53Q107 56 110 30Q111 16 125 13M94 68Q117 55 129 72T150 69\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/><g transform=\"translate(93 24) scale(1.0)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#ffda70\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><g transform=\"translate(143 40) scale(1.1)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#82e4d1\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><g transform=\"translate(110 88) scale(0.7)\"><path d=\"M0 -11Q2 -2 10 0Q2 2 0 11Q-2 2 -10 0Q-2 -2 0 -11Z\" fill=\"#f5a0bf\" stroke-width=\"2.5\" stroke=\"#192546\" stroke-dasharray=\"none\"/></g><path d=\"M24 26L32 20L37 28L28 34Z\" fill=\"#a7d8ff\" stroke-width=\"2\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M133 85L142 83L145 90L136 93Z\" fill=\"#ffda70\" stroke-width=\"2\" stroke=\"#192546\" stroke-dasharray=\"none\"/><path d=\"M19 55L12 51M22 66L12 69M97 43L101 37\" fill=\"none\" stroke-width=\"2.45\" stroke=\"#3151c4\" stroke-dasharray=\"none\"/>"]], NS='http://www.w3.org/2000/svg';
const motionList=`
light sway dart ink balance alarm check list shine ask
watch date talk graph voice sign page win tree swap
bounce calc up down swipe receipt pop coin shine spin
power flash smoke solar wind charge orbit wave meter power
server scan upload type laptop link lift check pulse crawl
window buzz page folder drop gear plug search type branch
drive speed tyre pump wrench buzz oil pop route flag
steam notes sound vinyl shutter play book write paint brush
spin sway cloud rain spin windline rise wobble fog storm
pop shine train soar hop route pin clock flip bell
mail fly ring chat clip link lid copy sign upload
play pause spin pin flag rocket up tree snap search
compass list graph check filter search up medal sway speak
lift nod talk mail slide gift lift beat spin bubble
snooze rise sway grow type click wifi blink cut party`.trim().split(/\s+/)
const motions=motionList.map((key,i)=>({key,id:i+1,period:4300+(i*179%1490)}))

const labels=`점등 전진 명중 갈림길 균형 경고 체크 항목확인 반짝임 물음표
초침 날짜체크 대화 차트상승 음성 서명 넘기기 우승 조직연결 인계
통통 계산 상승 하락 결제 정산 열기 회전 광택 배분
전류 방전 연기 채광 날개회전 충전 결합 파동 바늘 변압
순차점등 조회 업로드 코딩 입력 연결 해제 확인 연산 이동
전환 진동 로딩 펼치기 내려받기 회전 접속 탐색 명령 분기
가속 속도 회전 주유 조이기 시동 낙하 정차 진행 출발
하트김 리듬 울림 회전 촬영 재생 펼치기 필기 채색 붓질
햇살 기울기 이동 빗방울 회전 돌풍 온도변화 흔들림 이동 번개
귀가 점등 출발 이륙 이동 길찾기 도착 시곗바늘 뒤집기 울림
발송 비행 진동 말풍선 끼우기 연결 열기 복제 필기 전송
재생 정지 회전 꽂기 펄럭임 발사 오르기 연결 맞추기 탐색
방향 확인 막대상승 체크 선별 탐색 순위상승 수여 전진 전파
들기 인사 대화 입금 열기 열기 운동 박동 회전 기포
휴식 일출 흔들림 성장 입력 클릭 신호 점등 열고닫기 축하`.trim().split(/\s+/)

let rate=1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,energy=1,muted=false

const vis=n=>!n.closest('[data-away]')&&!document.hidden&&!paused&&(!modal.open||modal.contains(n))&&(!muted||modal.contains(n))
const running=new Map()
function speed(a,n){a.playbackRate=rate;if(vis(n))a.play();else a.pause()}
function sync(){for(const [n,aa] of running){if(!n.isConnected){aa.forEach(a=>a.cancel());running.delete(n);continue}for(let a of aa)speed(a,n)}}
function svgOf(id){
 const a=catalog[id-1]
 return vector('<svg viewBox="0 0 170 108" fill="none" stroke="#192546" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+a[1]+'" data-art="'+id+'">'+a[3]+'</svg>'
 )
}
function animateArt(svg,id,once=false){
 const {key,period}=motions[id-1],aa=[],p=Array.from(svg.querySelectorAll('path')),last=p.length-1,mid=p[2]?.parentElement
 const T=(x=0,y=0,r=0,s=1)=>'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+s+')'
 const move=(e,values,delay=0,length=1080,origin='center')=>{
  if(!e)return;if(e.hasAttribute('transform'))e=wrap([e]);e.style.transformBox='fill-box';e.style.transformOrigin=origin
  const type=typeof values[0]==='number'?'opacity':'transform'
  const max=once?2020:period/(energy===2?1.42:1)
  const span=Math.min(length,max-delay-40)
  const frames=values.map((v,i)=>({[type]:v,offset:(delay+span*i/(values.length-1))/max,easing:'ease-in-out'}))
  frames.unshift({[type]:values[0],offset:0});frames.push({[type]:values.at(-1),offset:1})
  const a=e.animate(frames,{duration:max,iterations:once||energy===0?1:Infinity,fill:'both'});aa.push(a);speed(a,svg)
 }
 function wrap(nodes){nodes=nodes.filter(Boolean);if(!nodes.length)return;let g=document.createElementNS(NS,'g');nodes[0].before(g);for(const n of nodes)g.append(n);return g}
 function add(parent,d,stroke='#3151c4',w=2){let el=document.createElementNS(NS,'path');el.setAttribute('d',d);el.setAttribute('stroke',stroke);el.setAttribute('stroke-width',w);el.setAttribute('fill','none');parent.append(el);return el}
 const flash=(e,d=0)=>move(e,[1,.17,1,.35,1],d,920)
 const bob=(e,dy=-5,dx=0,r=0,d=0)=>move(e,[T(),T(dx,dy,r),T(0,1,-r*.25),T()],d,1100)
 const shake=e=>move(e,[T(),T(-2,0,-8),T(2,0,7),T(-1,0,-5),T(1,0,4),T()],60,850,'50% 18%')
 const pulse=(e,d=0)=>move(e,[T(),T(0,0,0,1.14),T(0,0,0,.94),T()],d,840)
 function draw(e,delay=0,len=830){
  if(!e)return;let l=e.getTotalLength();if(!l)return
  let a=e.animate([{strokeDasharray:l+' '+l,strokeDashoffset:l,opacity:.2},{strokeDasharray:l+' '+l,strokeDashoffset:0,opacity:1}],{duration:len,delay,easing:'cubic-bezier(.3,.03,.2,1)',fill:'backwards'});aa.push(a);speed(a,svg)
 }
 function wheel(e,origin='center'){move(e,[T(),T(0,0,360)],60,1640,origin)}
 function rise(e,d=0){move(e,[1,.1,.55,1],d,1150);move(e,[T(),T(0,5),T(0,-4),T()],d,1150)}
 const primary=mid===svg?p[2]:mid
 if(![1,61,71,78,84,100,102,116,130,150].includes(id)){
   flash(p[0],210);pulse(p[1],460)
 }
 switch(key){
 case 'light':flash(p[1]);flash(p[5],80);pulse(p[6]);pulse(p[7],260);break
 case 'watch':{
  let parts=p[8].getAttribute('d').split('M');p[8].setAttribute('d','M'+parts.slice(2).join('M'))
  let hand=add(p[8].parentNode,'M'+parts[1],'#192546',2.5)
  wheel(hand,'0% 100%');bob(p[2],2);break}
 case 'clock':{let v=add(p[5].parentNode,'M50 45V22');wheel(v,'50% 100%');break}
 case 'drive':
 for(let [j,x] of [[9,57],[11,124]]){let spoke=add(p[j].parentNode,'M'+(x-5)+' 73h10M'+x+' 68v10','#192546',1.5);wheel(spoke)}
 move(mid,[T(),T(-3,0,-1),T(5,-1),T()]);flash(p[0]);pulse(p[last]);break
 case 'rain':for(let j=3;j<=5;j++){move(p[j],[T(),T(-3,8),T(-1,-2),T()],(j-3)*220,1020);move(p[j],[1,.05,.22,1],(j-3)*220,1020)}flash(p[6]);break
 case 'steam':rise(p[6]);bob(p[4],-1);pulse(p[7]);pulse(p[8],380);break
 case 'write':{let hand=wrap(p.slice(1,7)),line=p[0],l=line.getTotalLength();let seq=[]
 for(let j=0;j<=28;j++){let pt=line.getPointAtLength(l*j/28);seq.push(T(pt.x-57,pt.y-84,-6*Math.sin(j*.27)))}
 move(hand,[T(),T(-20,-5),...seq,T()],10,1480,'0% 100%');draw(line,116,1320);flash(p[8]);break}
 case 'fly':draw(p[0]);move(wrap(p.slice(1,5)),[T(),T(-13,7,-6),T(8,-5,2),T()],0,1400);pulse(p[5]);flash(p[6]);break
 case 'rocket':{let ship=wrap(p.slice(1,9));move(ship,[T(),T(-6,4),T(9,-6),T()],0,1400);pulse(p[1]);flash(p[2]);draw(p[0]);flash(p[last]);break}
 case 'bell':shake(p[0].parentElement);flash(p[5]);bob(p[1],1,4);break
 case 'party':draw(p[4]);for(let i=5;i<p.length;i++)bob(p[i],-6,3,12,65*i);break
 case 'speak':pulse(p[6]);flash(p[7]);bob(wrap(p.slice(0,6)),-1,0,-5);break
 case 'calc':{let a=add(mid,'M36 17v7M42 17h5v3h-5v4h5M52 17h5v7h-5M52 20h5','#192546',1.5);draw(a,190);pulse(p[5]);flash(p[4]);break}
 case 'laptop':{for(let i=0;i<3;i++){let line=add(mid,'M44 '+(28+i*8)+'h'+[22,14,25][i],'#3151c4',2.2);draw(line,i*245,310);flash(line,i*260)}break}
 case 'wind':wheel(p[3],'50% 51%');flash(p[5]);break
 case 'speed':move(p[5],[T(),T(0,0,-66),T(0,0,14),T()],0,1540,'15% 85%');break
 case 'tyre':wheel(p[5]);break
 case 'gear':case 'coin':case 'spin':case 'vinyl':wheel(primary);break
 case 'compass':wheel(wrap([p[last-2],p[last-1]]));break
 case 'dart':bob(p[last-2],-6,7,0);bob(p[last-1],-6,7,0);break
 case 'balance':move(wrap([p[3],p[4],p[5]]),[T(),T(0,0,5),T(0,0,-4),T()],0,1500,'50% 16%');break
 case 'graph':p.slice(5,8).forEach((e,j)=>move(e,['scaleY(1)','scaleY(.2)','scaleY(1)'],180*j,900,'bottom'));break
 case 'server':case 'chat':case 'wifi':case 'filter':case 'talk':case 'team':case 'blink':
 p.slice(id===41?6:Math.max(2,last-3),id===41?9:last+1).forEach((e,j)=>flash(e,j*188));break
 case 'charge':case 'flash':case 'power':case 'play':case 'window':case 'storm':case 'shine':case 'voice':case 'meter':case 'solar':case 'shutter':case 'click':case 'pulse':
 flash(p[last-1]);pulse(p[id===31?4:Math.min(3,last)],240);break
 case 'alarm':case 'ring':case 'buzz':case 'wobble':case 'wrench':case 'nod':case 'sound':shake(primary);break
 case 'flip':move(primary,[T(),T(0,0,180),T(0,0,360)],0,1800);break
 case 'grow':case 'book':case 'rise':case 'up':case 'upload':case 'lift':case 'gift':case 'page':case 'folder':case 'receipt':case 'bubble':case 'soar':case 'train':case 'smoke':
 bob(id===33?p[last]:id===110?p[3]:primary,-5,key==='soar'?6:key==='train'?7:0,key==='page'?-5:0);draw(p[last],165);break
 case 'orbit':case 'sway':case 'flag':case 'paint':case 'brush':case 'pin':case 'medal':case 'cloud':case 'hop':case 'bounce':case 'pop':case 'notes':case 'snooze':case 'ask':
 bob(primary,-4,id%2?3:-2,id%2?5:-5);pulse(p[last],230);break
 case 'ink':case 'list':case 'tree':case 'check':case 'date':case 'sign':case 'type':case 'wave':case 'branch':case 'windline':case 'route':case 'beat':case 'copy':case 'win':
 p.slice(3).forEach((e,j)=>{if(e.getAttribute('fill')==='none')draw(e,100*j);else flash(e,j*100)});pulse(p[last-1],130);break
 case 'down':case 'pump':case 'oil':case 'drop':case 'lid':case 'pause':bob(p[last-1],5);flash(p[last]);break
 case 'cut':case 'search':case 'swap':case 'swipe':case 'link':case 'plug':case 'snap':case 'mail':case 'clip':case 'crawl':case 'slide':case 'fog':case 'scan':
 bob(primary,1,5,id%2?3:-3);draw(p[last],280);break
 default:pulse(primary);flash(p[last]);break
 }
 running.set(svg,aa);return svg
}
function icon(id,live=true){let n=svgOf(id);if(live)animateArt(n,id);return n}
function wipe(n){for(const svg of n.querySelectorAll('svg[data-art]')){running.get(svg)?.forEach(a=>a.cancel());running.delete(svg)}n.replaceChildren()}

const scenes=[
['발표 준비',11,14,15,5,'발표 시간은 15분. 마지막 1분은 결론에 쓰자.','발표|슬라이드|장표|시연'],
['전력계통',31,33,92,2,'발전소에서 송전망을 거쳐 도시로 전기를 보내.','송전|전력계통|계통운영|발전소'],
['사업 발굴',58,17,115,0,'신규 사업 공고와 발주 계획을 찾아보자.','사업 발굴|신규 사업|발주 계획'],
['입찰 검토',5,22,6,2,'입찰에 참여할지 수익성과 위험을 비교해 보자.','입찰 검토|비드|입찰 참여|입찰에'],
['제안서 작성',17,45,78,1,'제안서 초안을 작성하고 구현 방안을 정리해.','제안서|제안 작성'],
['제출 마감',12,100,55,6,'제출 마감일과 최종 파일을 확인하자.','마감|제출일|기한'],
['평가 대기',99,98,17,7,'평가 결과를 기다리는 중이야.','평가 대기|평가 결과를 기다'],
['수주 성공',18,16,150,3,'수주 성공! 계약 준비를 시작하자.','수주 성공|수주 완료|낙찰|수주했'],
['유찰',17,107,113,2,'유찰됐어. 재공고 조건을 다시 보자.','유찰|재공고'],
['계약 검토',16,58,48,6,'계약 조건과 책임 범위를 검토하자.','계약'],
['사업 회고',8,77,124,2,'사업 회고에서 다음 제안에 쓸 교훈을 정리해.','회고|교훈'],
['자동차 유지비',61,22,26,4,'이번 달 자동차 유지비를 영수증 기준으로 계산해 줘.','유지비|차계부|차량 비용'],
['차량 정비',67,61,65,4,'엔진오일 교체 시기와 정비 이력을 확인해.','오일|정비|타이어|차량 관리'],
['주행',69,61,62,4,'15분 주행 후 휴게소에서 쉬자.','주행|도로|운전|가속'],
['주유 기록',64,61,25,4,'고급유 주유 기록과 카드 내역을 맞춰 보자.','주유|고급유|연비'],
['가계부 분석',27,22,23,2,'가계부 지출을 지난달과 비교해 보자.','가계부|지출|소비'],
['연봉 협상',134,23,5,5,'연봉 협상 전에 실질 인상폭을 비교해.','연봉|급여|월급'],
['여행 계획',94,96,95,0,'여행 일정에 맞춰 항공권과 숙소를 알아봐.','여행|항공|휴가'],
['음악 추천',73,72,74,7,'퇴근길에 어울리는 음악을 추천해 줘.','음악|노래|플레이리스트'],
['아이디어',1,78,9,0,'새로운 아이디어를 한 줄로 적자.','아이디어|발상|영감'],
['개발',45,56,44,1,'서비스 개발을 시작하고 코드를 작성해.','개발|코드|함수'],
['장애 분석',50,126,41,2,'서버 오류 원인을 분석하고 재현해.','버그|오류|장애|에러'],
['배포',116,60,7,3,'새 버전 배포 후 실행 상태를 확인해.','배포|업데이트|출시'],
['파일 분류',54,55,105,6,'첨부파일을 업무별 폴더에 정리하자.','첨부|파일|폴더'],
['회의 일정',13,12,133,5,'팀 회의 일정과 참석자를 확인해.','회의|미팅|협의'],
['업무 위임',20,19,8,5,'담당자에게 업무를 위임하고 기준을 공유하자.','위임|인수인계|담당자'],
['야근',82,71,45,7,'야근 중이야. 잠깐 커피 한 잔 하자.','야근|심야|새벽'],
['비 오는 날',84,88,87,0,'비가 내리는 날에는 우산부터 챙겨.','비가|소나기|우산|강수'],
['메일 전송',102,101,105,6,'메일을 보내기 전에 첨부를 확인해.','메일|전송|보내기'],
['작업 완료',7,8,150,3,'검증 완료. 마지막 항목까지 확인했어.','완료|해결|성공']
]
const acts=['커피','타이핑','요약','업데이트','자동차','회의','파일','휴식']
const actText=['자루는 생각이 많고, 아이는 하고 싶은 게 많다.','자루가 입력하면 아이는 키보드 위에서 뛴다.','요약을 부탁했더니 서류가 늘었다.','퇴근 직전, 업데이트가 시작됐다.','주유비를 계산하는 동안 아이는 달릴 준비를 한다.','비어 있던 달력이 회의로 채워진다.','정리하랬더니 파일이 날아다닌다.','자루가 쉬는 동안 아이는 자동화 중.']
acts.push('고민','안경 고쳐 쓰기','기지개','담배 한 대','아이의 설명','콧수염 장난','음악 감상','스케치','돋보기 검토','버그 추적','로켓 발사','트로피','종이비행기','파일 업로드','독서','여행 계획','계산기','심야 작업','손 인사','운전','모래시계','아이디어')
actText.push('아이가 물음표를 하나 더 보탠다.','안경을 올리고 다시 본다.','자루가 두 팔을 쭉 편다.','연기가 뽕뽕 올라가는 잠깐의 휴식.','아이가 차트의 핵심을 짚는다.','아이가 붙여 놓은 가짜 콧수염.','자루가 박자를 타면 아이도 따라 춘다.','둘이 색을 고르고 선을 긋는다.','문서를 한 줄씩 살펴본다.','버그가 도망가기 전에 잡자.','둘이 만든 버전을 발사한다.','함께 해낸 일에 별이 쏟아진다.','아이에게 편지를 날린다.','자료를 폴더에 한 장씩 모은다.','한 장만 더 읽자.','지도를 펼치고 다음 목적지를 고른다.','동전까지 꼼꼼히 계산한다.','달이 뜬 뒤에도 키보드는 바쁘다.','자루와 아이가 손을 흔든다.','자루가 운전하고 아이가 길을 본다.','기다리는 동안 모래시계를 뒤집는다.','둘 사이에 전구가 켜진다.')

// Local-only Korean lexical matching. Keep one decision for the stage and margin.
const lex=new Map(),memo=new Map()
function register(word,type,value){
 const key=word.toLowerCase().replace(/\s+/g,'')
 if(!key||key.includes('\\'))return
 if(!lex.has(key))lex.set(key,[])
 lex.get(key).push({type,value})
}
for(const [id,name,keys] of catalog)for(const key of [name,...keys])register(key,'icon',id)
scenes.forEach((row,i)=>row[6].split('|').forEach(k=>register(k,'scene',i)))
const aliases=[
 '발표시간 발표자료 발표자 발표회 프레젠테이션 질의응답','전력망 송전망 전력거래소 송전탑','사업공고 발주계획','입찰 비드검토 노비드','제안발표 제안요청서','마감일 제출마감 제출마감일 제출기한 유효기한 마감시간','평가대기 평가결과를기다리는 평가결과를기다려 평가결과대기','낙찰성공 수주성공 수주완료 수주했다 수주했어','미낙찰 낙찰실패 수주실패','계약서 계약조건 계약금 계약관리 재계약','회고록','차량유지비 자동차유지비 차량비용','엔진오일 오일교환 오일교체 윈터타이어 정비소 정비이력 차량정비','고속도로 자동차전용도로 국도 가속페달 주행거리 주행시간 자율주행 운전면허 운전자 도로교통 도로상황 도로공사 도로변','주유소 주유비 주유량 평균연비 실연비 고급휘발유','지출액 소비내역 소비금액','연봉협상 급여명세서 월급명세서','여행계획 여행지 항공권 항공편 비행기표','재생목록 노랫말 노래방 플레이리스트','아이디어회의','소스코드 개발자 개발환경 코딩 자바스크립트 css js html','오동작 오인식 오탐 디버깅 오류메시지','재배포 배포판 업데이트해줘','첨부파일 파일명 파일경로 하위폴더','회의실 회의록 회의일정 정기회의 화상회의 워크숍','업무위임 인수인계서','밤샘 야근중','빗방울 강수량 강수확률 장맛비 비오는날','이메일 지메일 메일함 메일주소 메일발송','작업완료 검증완료 완료했어 해결했어 해결됐어 마무리 끝냈어 끝났다 끝났어 해결완료']
aliases.forEach((words,i)=>words.split(' ').forEach(w=>register(w,'scene',i)))
for(const [id,words] of Object.entries({6:'주의사항',8:'체크리스트',12:'일정표',17:'문서파일',23:'매출액',25:'신용카드 체크카드',26:'전자영수증',31:'전력계통',36:'충전기',44:'코딩',51:'화면설계 화면분할 ui ux',52:'핸드폰',55:'저장경로 설치경로',60:'버전업',61:'포르쉐 벤츠 승용차 스포츠카 전기차 내차 자가용',65:'정비비',66:'자동차엔진',68:'주차장',69:'도로',73:'플레이리스트',75:'구글포토',77:'도서 독서',72:'음원',79:'배경색 배경색상 글자색',80:'두들 캐릭터 일러스트',84:'비오는',85:'폭설량 눈길',96:'구글지도 카카오맵 네이버지도',97:'도로명주소',101:'메일',104:'채팅창 챗지피티',106:'설치링크',109:'수정사항',110:'파일업로드',122:'비교표',126:'데이터분석',135:'정리정돈'}))for(const w of words.split(' '))register(w,'icon',+id)
const actorRules=[
 ['담배 흡연 연기뽕뽕',[11,10]],['안경',[9,8]],['기지개 스트레칭',[10,26]],['장난 놀려 놀리기',[13,26,29]],
 ['음악 노래 플레이리스트',[14,7]],['여행 지도 여정',[23,20]],['오류 버그 에러 디버깅',[17,16,1]],
 ['메일 편지 발송',[20,1]],['계산 비용 가계부 금액 연봉',[24,12,16]],['그림 디자인 두들 자루두들 캐릭터 시안',[15,29,9]],
 ['수주성공 축하 해냈어',[19,26]],['배포 출시',[18,3]],['대기 기다려 기다리는 기다리자 마감',[28,6]],
 ['아이디어 영감',[29,8]],['책 읽어 독서',[22,2]],['설명 알려줘',[12,8]],['야근 새벽',[25,11]],
 ['검토 확인 분석',[16,2,9]],['고민 생각',[8,9]],['안녕 반가워 반갑다',[26,13]],['마무리 고생했다 수고했다 고생했어 수고했어',[26,19]]]
actorRules.forEach(([words],i)=>words.split(' ').forEach(w=>register(w,'actor',i)))
const tail=/^(?:(?:들)?(?:에게서|에게|에서부터|에서는|에서|한테|으로부터|으로써|으로서|으로|부터|까지|처럼|보다|만큼|밖에|마저|조차|이라도|라도|이랑|랑|하고|이라서|라서|이라고|라고|이라는|라는|이란|란|이나|과|와|로|에|만|은|는|이|가|을|를|의|도|나|엔|라|야|아|지|임|요|인데|인데요|입니다|이에요|예요|이다|이야|인가|인가요|일까|일까요|했어|했냐)?(?:까지|부터|만|은|는|도|를|이|요)?|(?:하|해|했|할|한|함|합|되|돼|됐|된|될|됩|됨)(?:다|어|어도|어요|어줘|어봐|어야|었어|었는데|었어요|었어도|었지|었고|었을까|었나|었나요|었지만|었음|지|고|고싶어|게|면|면서|니까|니|자|봐|보자|줘|줘봐|주세요|줄래|볼까|주라|주면|주고|봐줘|서|자고|자마자|는|는데|는데요|려고|세요|기|기로|기가|도록|습니다|니다|나요|냐|을까|라|야|야지|야해|야돼|라니|려면|려는데|요|중|거야|네|네요|잖아|던|더니|길|기전|거나|줄래요|봤어|보니|지마|지말고)?)$/u
const weak=new Set(['정리','확인','확인해','검색','조회','설명','시간','작성','수정','분석','방법','비교','시작','실행','안내','단계','순서','성공','완료','일정','질문','사람','위치','상태','알려줘','검토','생각','궁금','발송','전송','전달','업무','사업','제거','추가','선택','버전','대화','강조','핵심','설정','테스트','해결'])
const carCue=/(?:자동차|차량|운전|주행|고속도로|페달|엑셀레이터|모터스포츠|레이싱|서킷|제동|도로교통|국도|교통|고속화|통행|차선|차로|주유|휘발유|연비|주차장|타이어|엔진오일|스포츠카|승용차|포르쉐|bmw|m340i|g21|제로백|시속|km\/h|마력|rpm|정비소|카센터|차계부|(?:^|\s)(?:내차|차)(?:량|가|를|에|는|의|\s|$))/
const techCue=/(?:서버|인프라|프로그램|소프트웨어|모델|화면|네트워크|코드|버튼|데이터|컴퓨터|브라우저|시스템|스크립트|렌더링|다운로드|업로드|재생|서비스|검색|폴더|파일|디스크|웹사이트|인터넷|처리속도|gpu|cpu|css|js|gpt|api|wcc)/
function allowed(k,t,ctx,car,tech){
 if(/^(경로|속도|가속|스프린트|교체|수리|토크|엔진|마력|차고|랩타임|레이스|정비|유지비|오일|도로|주차|휠|서킷)$/.test(k)){
  if(!car&&(/^(경로|교체|수리|속도|가속|차고|스프린트|토크|레이스)$/.test(k)||tech||/올리브|식용|요리|피부|아로마|샐러드|헤어|식물성|조직|인력|시설|규정|업무|제도|체계|자전거|전동기|기계|설비|건물|보험료/.test(ctx)))return false
  if(k==='주차'&&/(?:\d+|첫째|둘째|셋째|넷째|마지막)\s*주차/.test(ctx))return false
  if(k==='도로'&&/도로\s*(?:돌려|가져|줘|가서|넣|내놔|원상|찾|가져와|갖다|되돌|먹|가져가|제자리)/.test(ctx))return false
 }
 if(k==='유지비'&&!car&&!/차계부|기름값|자동차보험/.test(ctx))return false
 if(k==='정비'&&!car&&/재편|정책|조례|법령|문서|행정|재정비/.test(ctx))return false
 if(k==='비가'&&/비가\s*(?:싸|비싸|들|많|얼마|나와|나가|부족|필요|올랐)/.test(ctx))return false
 if(/^(눈|눈이|눈길)$/.test(k)&&!/내리|내려|내렸|오나|오니|왔|올까|온다|올지|쌓|적설|폭설|강설|겨울|날씨|빙판|미끄|녹|오고|오는/.test(ctx))return false
 if(k==='해'&&!/햇빛|일출|일몰|태양|해가\s*(?:뜨|지|떴|진)/.test(ctx))return false
 if(k==='달'&&!/달빛|보름달|초승달|밤하늘|달이\s*(?:뜨|떴|밝)/.test(ctx))return false
 if(k==='바람'&&/(?:조치|확인|검토|회신|답변|참고|제출|보고|요청|처리|공유|전달|답장|수정|반영|참조|참석|협조|하기|주시기|바라는|하는)\s*바람|바람에|하길|부탁|요망/.test(ctx)&&!/강풍|불어|불고|불지|풍속|바람이|바람을/.test(ctx))return false
 if(k==='지도'&&/학생|교사|교수|지도\s*(?:방침|교사|교육|부탁|편달)|학습|진로/.test(ctx))return false
 if(k==='시각'&&/시각 장애|관점|다른 시각/.test(ctx))return false
 if(k==='소비'&&/시간|전력|전기|토큰|메모리/.test(ctx))return false
 if(k==='코드'&&/우편|할인|인증|쿠폰|바코드|qr/.test(ctx))return false
 if(k==='영감'&&/영감님|영감이야/.test(ctx))return false
 if(k==='장애'&&/지체|시각|청각|장애인/.test(ctx))return false
 if(k==='대기'&&/대기\s*(?:오염|환경|질|농도|중의)|미세먼지/.test(ctx))return false
 if(k==='비드'&&/코로나|covid/.test(ctx))return false
 if(k==='책'&&/책을?\s*묻/.test(ctx))return false
 if(k==='수분'&&/수분\s*(?:후|내|전|동안)/.test(ctx))return false
 if(k==='정리'&&/정리해고/.test(t))return false
 if(k==='카드'&&/트렐로|trello|칸반|ui|레이아웃|디자인/.test(ctx))return false
 return true
}
function recognize(raw){
 if(!raw)return {}
 const text=raw.slice(0,1450).normalize('NFKC').toLowerCase().trim()
 if(memo.has(text))return memo.get(text)
 const result=analyzeKorean(text)
 if(memo.size>=96)memo.delete(memo.keys().next().value)
 memo.set(text,result);return result
}
function analyzeKorean(text){
 const clean=text.replace(/(?:“[^”]*”|‘[^’]*’|"[^"]*"|'[^']*')\s*(?:라는|이라고|란|이란|같은)\s*(?:단어|예시|표현|문구|글자|키워드|말)/g,' ').replace(/https?:\/\/\S+|\S+@\S+\.\S+|`[^`]*`/g,' ').replace(/[ᄀ-ᇿㄱ-ㅎㅏ-ㅣ]+/gu,' ').replace(/(?:엔진\s+오일|전력\s+계통|고속\s+도로|주유\s+소|플레이\s+리스트|자루\s+두들|오인\s+식|마감\s+일|첨부\s+파일)/g,x=>x.replace(/\s/g,''))
 const exact=scenes.findIndex(x=>x[5].toLowerCase()===text)
 if(exact>=0)return {row:scenes[exact]}
 let best=-1,row,actor,rank=-1
 function choose(score,r){if(score>best){best=score;row=r}}
 function art(id){return [catalog[id-1][1],id,0,0,id>=61&&id<=70?4:0]}
 const clauses=clean.split(/[!?。;\n]|\.(?!\d)/u).map(c=>c.replace(/^.*(?:말고|아니라|아니고|제외하고|빼고|대신에?)(?=\s|$)/u,''))
 for(let n=0;n<clauses.length;n++){
  const c=clauses[n].trim().replace(/(?:^|\s)[가-힣a-z0-9]+(?:은|는|이|가)?\s+(?:아닌데|아니야|아닙니다|아니네|아님)(?=\s|$)/gu,' ');if(!c)continue
  const words=c.match(/[\p{L}\p{N}]+/gu)||[]
  const weight=Math.min(4,n)
  const tech=techCue.test(c)
  if(/(?:수주|낙찰|입찰)(?:에|을|이|을\s*받지)?\s*(?:실패|못|안\s*됐|되지|하지\s*못|취소)|미낙찰|유찰/.test(c)){choose(110,scenes[8]);continue}
  if(/미완료|미해결|미배포|(?:완료|해결|성공|배포|출시)(?:가|를|이)?\s*(?:전(?:에|이|$|\s)|못|아직|안\s*됐|되지|하지\s*(?:않|말|마|못)|실패|아니|아님)|(?:아직|못|안)\s*(?:완료|해결|성공|배포)/.test(c)){choose(106,scenes[6]);continue}
  if(/(?:^|\s)(?:해결|완료|성공)(?:했|됐|되었|함|됨|입니다)(?!으면|다면|는지)/.test(c)){choose(101,scenes[29]);actor=actorRules.length-1;rank=100}
  if(/(?:^|\s)(?:고생했|수고했|마무리하자|마무리해|마무리할|끝내자|마치자|마무리하면)/.test(c)){choose(98,scenes[29]);actor=actorRules.length-1;rank=100}
  if(/\d+\s*월\s*\d+\s*일/.test(c))choose(47,art(12))
  if(/\d[\d,.]*\s*(?:억|만)\s*원/.test(c))choose(46,art(21))
  for(let j=0;j<words.length;j++){
   const token=words[j]
   if(token.length>35)continue
   const next=words[j+1]||'',prev=words[j-1]||''
   if(/^(?:말고|빼고|제외|아니고|아닌|아니라|필요없|없이|하지마|금지)/.test(next)||/^(?:아닌|제외한)$/.test(prev)||/(?:하지마|하지말고)$/.test(token))continue
   let match
   for(let count=Math.min(3,words.length-j);count>=1&&!match;count--){
    const head=words.slice(j,j+count-1).join(''),w=words[j+count-1]
    for(let len=Math.min(w.length,14-head.length);len>0;len--){
     const k=head+w.slice(0,len)
     if(!lex.has(k)||!tail.test(w.slice(len)))continue
     if(!allowed(k,token,c,carCue.test(words.slice(Math.max(0,j-3),j+4).join(" ")),tech))break
     match=k;break
    }
   }
   if(!match)continue
   const k=match
   if(/^(수주성공|낙찰|수주완료|완료|성공|해결)$/.test(k)&&/예정|목표|가능성|확률|여부|조건|기원|전략|바라|바람|기대|하면|할까|해야|하자|하고싶|하려면|할수|기다|원해|하고 싶/.test(c)){choose(55,scenes[6]);continue}
   for(const {type,value} of lex.get(k)){
    const score=(weak.has(k)?12:40)+Math.min(k.length,7)*2+weight
    if(type==='actor'){
     if(score>rank){rank=score;actor=value}
    }else if(type==='scene'){
     const bonus=[7,8,12,13,14,21].includes(value)?16:[5,6,22,28].includes(value)?10:0
     choose(score+12+bonus,scenes[value])
    }else{
     const id=value
     if(id===61)choose(score+9,['자동차',61,62,69,4])
     else choose(score,art(id))
    }
   }
  }
 }
 if(row===scenes[8]||row===scenes[6])actor=undefined
 if(row===scenes[7])actor=actorRules.findIndex(([w])=>w.startsWith('수주성공'))
 if(row===scenes[29]&&actor===undefined)actor=actorRules.length-1
 if(!row&&/ㅋ{3}|ᄏ{3}/.test(text)&&actor===undefined)actor=3
 return {row,actor}
}
function topic(s){return recognize(s).row||null}
const accent=document.createElement('style')
accent.textContent=`/* Optional ink details. No layout, font, event or color variable overrides. */
@media screen {
html body :is(main,[role=main],#thread) :is(.markdown,.prose,[data-assistant-message-content]) :is(h1,h2,h3,h4):not(pre *){
 background-image:linear-gradient(176deg,transparent 0 12%,#65f5c452 16% 77%,#65f5c424 81% 90%,transparent 94%)!important;
 background-size:min(11ch,65%) .49em!important;background-position:left 95%!important;background-repeat:no-repeat!important;
}
html body :is(main,[role=main]) :is(.markdown,.prose) li::marker{color:#28927c!important;font-weight:700!important}
html body :is(main,[role=main]) :is(.markdown,.prose) blockquote{box-shadow:inset 3px 0 #65f5c4aa!important}
html body :is(main,[role=main]) :is(.markdown,.prose) th{box-shadow:inset 0 -2px #65f5c485!important}
html body :is(#page-header,header) :is(h1,[data-testid="conversation-title"],[data-thread-title],[data-d-component="title"]){
 text-decoration-line:underline!important;text-decoration-color:#65f5c48c!important;text-decoration-thickness:.23em!important;text-underline-offset:.08em!important;text-decoration-skip-ink:none!important
}
html body :is(#composer-background,[data-testid=composer]:not(:has(#composer-background))):has(:is(#prompt-textarea,[contenteditable=true],textarea)){
 box-shadow:2px 3px 0 #141e3630,0 0 0 1px #141e3614!important;
}
html body :is(#composer-background,[data-testid=composer]:not(:has(#composer-background))):has(:is(#prompt-textarea,[contenteditable=true],textarea)):focus-within{
 box-shadow:2px 3px 0 #65f5c4a8,0 0 0 1px #141e3622!important;
}
html body :is(main,[role=main]) :is([data-user-message-bubble=true],.bg-user-message){
 box-shadow:2px 2px 0 #141e3629!important;border-radius:19px 22px 7px 20px!important;
}
}
`
function applyInk(){
 if(pref.on&&pref.ink){if(!accent.isConnected)(document.head||document.documentElement).append(accent)}
 else accent.remove()
}
// Paint-only add-ons for the existing sidebar and outline. Never replace controls.
// Keep the Clock click target and its metrics. Replace only the paint.
const emblemMask='html body [data-jaroo-brand-source="v3"][data-jaroo-brand-header="true"]::after{opacity:0!important}'
const inlineMask='.fallback-brand .jaroo-brand-emblem{opacity:0!important}'
const puff='M-10 5C-18 4 -17 -7 -10 -8C-10 -16 2 -17 5 -10C15 -13 20 -2 14 4C17 12 6 16 1 11Q-8 16 -10 5Z'
const faceArt='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-111 -94 295 173" fill="none" stroke="#141e36" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+JarooDuo.face(0,-4,0,0,false)+
 '<g transform="translate(10 44) rotate(7)"><path d="M0 -5H76V5H0Z" fill="#fff"/><path d="M0 -5H22V5H0Z" fill="#f6c588" stroke-width="3"/><path d="M71 -5H79V5H71Z" fill="#ff7045" stroke-width="3"/><path data-glow="1" d="M75 -2V2" stroke="#fff2a1" stroke-width="5"/></g>'+
 '<g transform="translate(88 41)" stroke="#394967" stroke-width="4.6" fill="#fff" opacity=".92">'+[0,1,2].map(i=>'<path data-puff="'+i+'" opacity="0" d="'+puff+'"/>').join('')+'</g></svg>'
const faceNode=vector(faceArt)
faceNode.setAttribute('aria-hidden','true')
faceNode.setAttribute('data-jaroo-portrait','true')
faceNode.style.cssText='position:absolute!important;display:block!important;pointer-events:none!important;user-select:none!important;z-index:4!important;overflow:visible!important;max-width:none!important'
let faceStatus='위치 확인 중',faceFrame=0
let plume=[]
function smokeMotion(){
 if(!faceNode.isConnected||!pref.motion){
  for(const a of plume)a.cancel()
  plume=[]
  return
 }
 if(!plume.length){
  faceNode.querySelectorAll('[data-puff]').forEach((n,i)=>{
   const dx=[0,13,-10][i]
   n.style.transformBox='fill-box';n.style.transformOrigin='center'
   plume.push(n.animate([
    {transform:'translate(0px,0px) scale(.18)',opacity:0,offset:0},
    {transform:'translate(3px,-13px) scale(.44)',opacity:.98,offset:.08},
    {transform:'translate('+(20+dx)+'px,-42px) scale(.9)',opacity:.86,offset:.23},
    {transform:'translate('+(13+dx)+'px,-75px) scale(1.18)',opacity:.78,offset:.39},
    {transform:'translate('+(42+dx)+'px,-111px) scale(1.5)',opacity:0,offset:.56},
    {transform:'translate(0px,0px) scale(.18)',opacity:0,offset:1}
   ],{duration:2780,delay:i*720-1560,iterations:Infinity}))
  })
  plume.push(faceNode.querySelector('[data-glow]').animate([{opacity:.15},{opacity:1},{opacity:.15}],{duration:1390,iterations:Infinity}))
 }
 for(const a of plume){a.playbackRate=pref.speed;if(document.hidden)a.pause();else if(a.playState==='paused')a.play()}
}
function hideFace(why){
 faceNode.remove();smokeMotion()
 dress('emblem',null,false,'');dress('inlineLogo',null,false,'');faceStatus=why
}
function positionFace(){
 const clock=document.getElementById('jaroo-clock-overlay-v25'),shadow=clock?.shadowRoot
 if(!pref.on||!pref.sidebar)return hideFace('꺼짐')
 if(modal.open){smokeMotion();return}
 const title=shadow?.querySelector('.brand-title')?.getBoundingClientRect()
 if(!title?.width||!title.height||!clock.offsetWidth||!clock.offsetHeight)return hideFace('시계 헤더 대기 중')
 const area=clock.getBoundingClientRect(),sx=area.width/clock.offsetWidth,sy=area.height/clock.offsetHeight
 if(!sx||!sy||area.width<112||area.right<0||area.left>=innerWidth||title.top<22||title.top>=innerHeight)return hideFace('사이드바 접힘 또는 여백 부족')
 const logo=document.querySelector('[data-jaroo-brand-header="true"]')
 const inline=shadow.querySelector('.jaroo-brand-emblem')?.getBoundingClientRect()
 const local=!!inline?.width
 if(!local&&!logo)return hideFace('로고 대기 중')
 const x=local?inline.left:title.left
 const base=title.top-3*sy
 let height=Math.min(50*sy,base-2,local?inline.height+5*sy:Infinity,(area.right-x-46*sx)*173/295)
 let width=height*295/173,y=base-height+Math.min(3,2.5*sy)
 if(!(height>=19&&x>=0&&x+width<=innerWidth))return hideFace('상단 공간 부족')
 for(const i of [.07,.35,.65,.96])for(const j of [.1,.6,.91]){
  const hit=document.elementFromPoint(x+i*width,y+j*height)
  if(!hit||hit.closest('[role=menu],[role=dialog]'))return
  if(hit===clock||hit===logo||logo?.contains(hit))continue
  if(hit.closest('button,a,[role=button],input,svg,img'))return hideFace('다른 버튼과 겹침')
 }
 const pos=[(x-area.left)/sx-clock.clientLeft,(y-area.top)/sy-clock.clientTop,width/sx,height/sy]
 for(const [i,key] of ['left','top','width','height'].entries()){
  const val=pos[i].toFixed(2)+'px'
  if(faceNode.style.getPropertyValue(key)!==val)faceNode.style.setProperty(key,val,'important')
 }
 if(faceNode.parentNode!==shadow)shadow.append(faceNode)
 dress('emblem',document.head,!local,emblemMask)
 dress('inlineLogo',shadow,local,inlineMask)
 smokeMotion()
 faceStatus='표시 중 · '+Math.round(height)+'px'
}
document.addEventListener('visibilitychange',smokeMotion)
function refreshFace(){
 if(!faceFrame&&pref.on&&pref.sidebar&&!document.hidden)faceFrame=requestAnimationFrame(()=>{faceFrame=0;positionFace()})
}
const inkSearch=`
@media screen{
 :host .toggle-label{background-image:linear-gradient(178deg,transparent 62%,#65f5c464 65% 84%,transparent 88%)}
}`
const skins=new Map()
function dress(key,target,enabled,css){
 const old=skins.get(key)
 if(old&&old.parentNode===target&&target&&enabled)return
 if(old){old.remove();skins.delete(key)}
 if(target&&enabled){const sheet=document.createElement('style');sheet.textContent=css;target.append(sheet);skins.set(key,sheet)}
}
function panels(){
 positionFace()
 dress('search',document.querySelector('[data-ebook-outline-host]')?.shadowRoot,pref.on&&pref.searchPanel,inkSearch)
}

const defaults={sidebar:true,searchPanel:true,ink:true,idle:true,on:true,duo:true,topic:true,events:true,count:3,size:100,speed:1,motion:paused?0:1}
const storeKey='doodle-settings-2'
let pref={...defaults,...(typeof GM_getValue==='function'?GM_getValue(storeKey,{}):{})}
const one=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const editor='#prompt-textarea,[data-testid="composer-input"],[data-testid="composer"] textarea'
const user='[data-message-author-role="user"],[data-author-role="user"],[data-turn="user"],[data-message-role="user"],[data-testid="user-message"],[data-user-message-bubble="true"]'
const bot=user.replaceAll('user','assistant'),both=user+','+bot
const skip='pre,code,script,style,button,textarea,form,input,svg,math,[contenteditable=true],[aria-hidden=true],[hidden],.sr-only,[role=dialog],aside,nav'
const region='[data-testid="conversation-panel"],[data-testid="conversation-thread"],#thread,main,[role=main]'
function read(n){
 let w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),s='',t,k=0
 while((t=w.nextNode())&&s.length<1450&&k++<350)if(!t.parentElement.closest(skip))s+=t.data.slice(0,1450)+' '
 return s.replace(/\s+/g,' ').trim().slice(0,1450)
}
function rect(n){const r=n?.getBoundingClientRect();return r&&r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth?r:null}
let act=-1,moment=1.78,burst=0,eventUntil=0,eventArt=0,eventAct=1,showing=false,frame=0,last=0,work=false,active=false
let timer=0,poll=0,route='',state='배치 대기 중'
let follow=null,scrollFrame=0
const positions=new WeakMap()
// The stage follows activity, never the message under the reading line.
let lastPrompt=null,lastSubject='',lastTouch=performance.now(),lastStart=0,turnNo=0,cycleAt=0,cycle=0
const variants=[[0,8,29,9],[1,15,9],[2,16,12,22],[18,19,3],[4,27],[5,12,23],[6,21,16],[7,10,11]]
function subjects(s,fallback){
 const {actor,row}=recognize(s)
 const group=row?.[0]
 if(group==='음악 추천')return [14,7]
 if(group==='여행 계획')return [23,20]
 if(group==='장애 분석')return [17,16,1]
 if(group==='야근')return [25,11]
 return actorRules[actor]?.[1]||variants[fallback]||[8,9,26,12,0]
}
function reaction(msgs,busy){
 const now=performance.now(),hour=new Date().getHours(),night=hour<6||hour>=22
 const prompt=msgs.findLast(n=>n.matches(user))||msgs.at(-1)
 const subject=pref.topic&&prompt?read(prompt):''
 if(prompt!==lastPrompt||subject!==lastSubject){
  if(lastPrompt&&prompt!==lastPrompt)turnNo++
  lastPrompt=prompt;lastSubject=subject;lastTouch=now;cycleAt=now;cycle=0
 }
 if(busy!==work){
  if(busy)lastStart=now
  else if(pref.events&&now>=eventUntil){eventUntil=now+3200;eventArt=7;eventAct=19}
  work=busy;lastTouch=now
 }
 if(pref.events&&now<eventUntil)return eventAct
 if(pref.events&&busy)return [1,8,28,night?25:16][paused?0:Math.floor((now-lastStart)/8500)%4]
 const idle=pref.idle&&!paused&&now-lastTouch>=30000
 const pool=idle?(night?[25,7,11,10,9]:hour<10?[0,26,10,22,29,11]:hour<18?[9,12,8,13,10,11,29]:[14,11,7,13,22,10]):subjects(subject,topic(subject)?.[4])
 if(!paused&&pref.idle&&now-cycleAt>=15000){cycle++;cycleAt=now}
 return pool[(turnNo+cycle)%pool.length]
}
// A canvas/site can resize the chat without ever resizing the outer window.
function chatBounds(main,mr,edit,anchor,vw){
 let left=Math.max(0,mr.left),right=Math.min(vw,mr.right)
 const parents=new Set()
 for(const node of [anchor,edit]){
  if(!node||!main.contains(node))continue
  for(let p=node.parentElement;p&&p!==main;p=p.parentElement){
   if(parents.has(p))break
   const r=rect(p)
   if(!r||r.height<Math.min(250,mr.height*.45))continue
   const known=p.matches('#thread,[data-testid="conversation-panel"],[data-testid="conversation-thread"],[data-panel-id*="chat"],[data-panel-group-direction] > [data-panel]')
   const both=edit&&anchor&&p.contains(edit)&&p.contains(anchor)
   if(!known&&!both&&!/^(auto|scroll)$/.test(getComputedStyle(p).overflowY))continue
   if(!known&&!both&&p.closest('article,[data-message-author-role],form,pre'))continue
   parents.add(p)
   left=Math.max(left,r.left);right=Math.min(right,r.right)
  }
 }
 return {left,right,parents}
}
// For layouts without a recognized composer, verify the proposed lane against
// actual glyphs and controls, not just the width of a transparent wrapper.
function clearMargin(main,hit){
 const range=document.createRange(), stack=[main]
 let budget=1800
 while(stack.length){
  if(--budget<0)return false
  const node=stack.pop()
  if(node.nodeType===3){
   if(!node.nodeValue.trim())continue
   range.selectNodeContents(node)
   for(const r of range.getClientRects())if(r.width&&r.height&&hit(r))return false
   continue
  }
  if(node.nodeType!==1||node.matches('script,style,template,noscript'))continue
  const r=node.getBoundingClientRect()
  if(r.width&&r.height&&!hit(r))continue
  if(r.width&&r.height&&node.matches('table,pre,img,video,canvas,svg,iframe,button,a,input,textarea,select,[contenteditable=true],[role=button],[role=table],[role=dialog],[data-message-author-role=user] .whitespace-pre-wrap'))return false
  if(node.shadowRoot&&r.width&&r.height)return false
  for(let child=node.lastChild;child;child=child.previousSibling)stack.push(child)
 }
 return true
}
let dockReason=''
function dock(main,mr,cr,vw,H,edges,msgs,action,pane,obstructions,lane){
 dockReason='캐릭터 꺼짐'
 if(!pref.duo)return false
 let left=Math.max(0,mr.left),end=Math.min(mr.right,vw)
 const center=(left+end)/2
 // A centered max-width wrapper is a reading column, not a split boundary.
 for(const node of pane.parents){
  const r=rect(node)
  if(!r||Math.abs((r.left+r.right)/2-center)<32)continue
  left=Math.max(left,r.left);end=Math.min(end,r.right)
 }
 const obstacles=[]
 for(const node of edges){
  const r=rect(node);if(!r||r.right<=left||r.left>=end)continue
  if(r.height>=H*.55&&r.left<=left+12&&r.right<center)left=Math.max(left,r.right)
  else if(r.height>=H*.55&&r.right>=end-16&&r.left>left&&node.matches('iframe,[data-testid*="canvas-panel"],[data-testid*="side-panel"]'))end=Math.min(end,r.left)
  else obstacles.push(r)
 }
 dockReason='대화 칸 '+Math.round(end-left)+'px'
 if(vw<=1360||end-left<1100)return false
 // Prefer live composer/message geometry. Reuse the prompt lane only after checking its contents.
 let right=Infinity
 for(const r of [cr,...msgs.map(n=>rect(one('.markdown,.prose,[data-assistant-message-content],.whitespace-pre-wrap',n)||n))]){
  if(!r||r.width<220||r.width>(end-left)*.9||r.left<left-2||r.right>end+2)continue
  if(r===cr||r.width>=Math.min(480,(end-left)*.4))right=Math.min(right,r.left)
 }
 dockReason='본문 위치 확인 중'
 const fallback=!Number.isFinite(right)
 if(fallback){
  if(!Number.isFinite(lane.column)||lane.end-lane.left<1100||lane.column<=lane.left)return false
  left=Math.max(left,lane.left)
  right=Math.min(lane.column,lane.end)
 }
 dockReason='왼쪽 여백 '+Math.round(right-left)+'px'
 const gap=right-left-42
 const w=Math.floor(Math.min(320*pref.size/100,gap*.94,H*.37))
 if(w<180)return false
 dockReason="본문 또는 패널 보호"
 const x=Math.round(left+20+(gap-w)/2),y=Math.round(H*.52),h=w*.64
 if(y-h/2<Math.max(76,mr.top)||y+h/2>mr.bottom)return false
 const hit=r=>r&&r.left<x+w+10&&r.right>x-10&&r.bottom>y-h/2-10&&r.top<y+h/2+10
 if(obstacles.some(hit)||obstructions.some(hit)||hit(cr))return false
 if((fallback||lane.generic)&&!clearMargin(main,hit)){dockReason='왼쪽 본문 보호';return false}
 for(const n of msgs){
  const r=n.getBoundingClientRect()
  if(!hit(r))continue
  const content=one('.markdown,.prose,[data-assistant-message-content],.whitespace-pre-wrap',n)||n
  if(!hit(content.getBoundingClientRect()))continue
  const range=document.createRange();range.selectNodeContents(content)
  if(Array.from(range.getClientRects()).some(hit))return false
 }
 for(const dx of [.04,.5,.96])for(const dy of [-.45,0,.45]){
  const e=document.elementFromPoint(x+dx*w,y+dy*h)
  if(!e||!main.contains(e)||e.closest('button,a,input,textarea,[contenteditable=true],iframe,aside,nav,[role=dialog],[role=menu],[data-ebook-outline-host],pre,table,img,canvas'))return false
 }
 render(0,action,x,y,w)
 dockReason='표시 좌표 확인 중'
 const painted=cast.getBoundingClientRect()
 return painted.width>=1&&painted.left>=left+10&&painted.right<=right-10&&painted.bottom<=mr.bottom&&painted.top>=mr.top
}

const watch=new ResizeObserver(entries=>{
 if(!active||modal.open)return
 // Re-evaluate before paint, including during divider drags.
 cancelAnimationFrame(scrollFrame);scrollFrame=0;clearTimeout(timer);timer=0
 refreshFace();layout()
})
const watched=new Set()
function track(nodes){
 const next=new Set(nodes.filter(Boolean))
 for(let n of watched)if(!next.has(n)){watch.unobserve(n);watched.delete(n)}
 for(let n of next)if(!watched.has(n)){watch.observe(n);watched.add(n)}
}
function clearSlot(n){positions.delete(n);if(n.hidden)return;n.hidden=true;wipe(n);delete n.dataset.key;if(n===cast){delete n.dataset.pose;showing=false;act=-1}}
function clearAll(){follow=null;slots.forEach(clearSlot);work=false}
function pose(n,i){n.replaceChildren(vector(JarooDuo.draw(i,moment,paused?0:burst,paused)))}
function render(i,id,x,y,w){
 const n=slots[i],h=w*(i?108/170:447/720)
 n.hidden=false
 Object.assign(n.style,{left:Math.round(x)+'px',top:Math.round(y-h/2)+'px',width:Math.round(w)+'px',height:Math.round(h)+'px'})
 if(!i){n.dataset.pose=id;showing=true;if(act!==id){act=id;moment=1.78;burst=1;pose(n,id)}animate();return}
 if(n.dataset.key!==String(id)){wipe(n);n.dataset.key=id;n.append(icon(id,!paused))}
}
function layout(){
 timer=0
 if(!active||document.hidden||modal.open)return
 const W=document.documentElement.clientWidth,H=innerHeight
 if(location.pathname!==route){memo.clear();lastPrompt=null;lastSubject="";cycle=turnNo=0;cycleAt=lastTouch=performance.now();clearAll();eventUntil=0;route=location.pathname}
 state='작은 화면 또는 메뉴 열림'
 const vw=Math.min(W,innerWidth,window.visualViewport?.width||W)
 if(H<260){state='좁은 창 · 여백 그림 숨김 ('+Math.round(vw)+'px)';clearAll();return}
 if(all('dialog[open],[aria-modal=true]:not([hidden]),[role=menu]').some(n=>rect(n)&&n.getAttribute('aria-hidden')!=='true'&&getComputedStyle(n).visibility!=='hidden')){clearAll();return}
 const edit=all(editor).find(n=>rect(n))||all('main form [contenteditable=true],main form textarea').find(n=>rect(n))||one(editor)
 const comp=edit?.closest('#composer-background,[data-testid="composer"]')||all('#composer-background,[data-testid="composer"]').find(n=>rect(n))||edit?.closest('form')||edit
 let cr=rect(comp)||rect(edit)
 const main=edit?.closest('main,[role=main]')||one('main,[role=main]')||one(region)
 const mr=rect(main)
 if(!mr){state='대화 영역을 찾는 중';clearAll();return}
 if(cr&&cr.width>mr.width*.9&&rect(edit)?.width>300)cr=rect(edit)
 if(cr&&cr.width>mr.width*.9)cr=null
 if(cr&&cr.width<Math.min(300,mr.width*.5))cr=null
 const top=Math.max(76,mr.top,rect(one('#page-header,main header'))?.bottom||0),bottom=Math.min(mr.bottom,H-24,cr?.top-14||H-90)
 const edges=all('#stage-sidebar,#slate-sidebar,[data-testid=sidebar],aside,nav[aria-label],[data-ebook-outline-host],[data-testid*="side-panel"],[data-testid*="canvas-panel"],[role=complementary],[role=dialog],#jaroo-v4-quick-panel,iframe')
 const search=one('[data-ebook-outline-host]')?.shadowRoot
 if(search)edges.push(search.querySelector('.panel'))
 const msgs=all(both,main).filter(n=>!n.closest(skip)&&!one(both,n))
 const pane=chatBounds(main,mr,edit,msgs.at(-1),vw)
 let L=pane.left,R=pane.right
 const protectedRects=[]
 for(const e of edges){
  const b=rect(e);if(!b||b.bottom<top||b.top>bottom)continue
  protectedRects.push(b)
  if(b.height<60||b.width<70)continue
  if(b.right<=L||b.left>=R)continue
  const center=cr?(cr.left+cr.right)/2:(L+R)/2
  if(b.right<=center)L=Math.max(L,b.right)
  else if(b.left>=center)R=Math.min(R,b.left)
  else{L=R;break}
 }
 const visible=[],anchors=[],boxes=new Map()
 let a=cr?.left??Infinity,b=cr?.right??-Infinity
 for(let k=msgs.length-1;k>=0;k--){
  const n=msgs[k],r=n.getBoundingClientRect()
  if(r.bottom<top&&r.height>0&&visible.length)break
  if(!r.width||!r.height||r.top>bottom||r.bottom<top||r.right<=L||r.left>=R)continue
  let content=one('.markdown,.prose,[data-assistant-message-content],.whitespace-pre-wrap',n)||n
  let box=rect(content)||r
  anchors.push(content)
  boxes.set(n,box)
  for(const child of all('pre,table,iframe,img,canvas,[role=table]',content).slice(0,32)){
   const t=rect(child);if(t)protectedRects.push(t)
  }
  if(r.width<mr.width*.92){a=Math.min(a,r.left);b=Math.max(b,r.right)}
  a=Math.min(a,box.left);b=Math.max(b,box.right)
  visible.push(n)
 }
 for(const item of all('[class*="thread-content-max-width"],[data-testid="conversation-turn-content"],[data-message-author-role] .markdown',main).slice(-24)){
  const z=rect(item)
  if(z&&z.width>180&&z.width<mr.width*.95){a=Math.min(a,z.left);b=Math.max(b,z.right);anchors.push(item)}
 }
 track([main,comp,edit,...pane.parents,...edges,...visible.slice(0,5),...anchors])
 // A short right-aligned user bubble cannot define the whole reading column.
 const half=cr?cr.width/2:Math.min(380,(R-L)*.37),cx=cr?(cr.left+cr.right)/2:(L+R)/2
 a=Math.min(a,cx-half);b=Math.max(b,cx+half)
 const busy=!!rect(one('[data-testid="stop-button"],[data-testid="stop-streaming-button"],button[aria-label="Stop generating"],button[aria-label="응답 생성 중지"]')) 
 const action=reaction(msgs,busy)
 const docked=dock(main,mr,cr,vw,H,edges,visible,action,pane,protectedRects,{left:L,end:R,column:a,generic:!!edit&&!edit.matches(editor)})
 if(!docked)clearSlot(cast)
 state='대화 또는 입력창의 여백 확인 중'
 if((!visible.length&&(msgs.length||!cr||!edit))||!isFinite(a)||b<=a||bottom-top<120||R<=L){slots.slice(1).forEach(clearSlot);follow=null;state=docked?'자루와 아이 / '+acts[act]:dockReason;return}
 // Choose a real message at the reading line. Keep the geometry in message coordinates.
 const reading=top+(bottom-top)*.43
 const distance=n=>{const r=boxes.get(n);return Math.max(0,r.top-reading,reading-r.bottom)}
 const latest=visible.reduce((best,n)=>!best||distance(n)<distance(best)?n:best,null)
 const idx=msgs.lastIndexOf(latest)
 follow=latest
 const anchor=boxes.get(latest)
 // Long answers use stable sections. Do not clamp their positions to the viewport.
 const step=Math.min(520,Math.max(260,(bottom-top)*.62))
 const offset=anchor?Math.max(0,Math.floor((reading-anchor.top)/step))*step:0
 const section=anchor?Math.min(offset,Math.max(0,Math.floor((anchor.height-1)/step)*step)):0
 const start=anchor?anchor.top+section:top
 const span=anchor?Math.min(step,anchor.height-section):bottom-top
 const at=f=>start+span*f
 let pick=null
 for(let j=idx;j>=0&&j>idx-5;j--){
  if(msgs[j].matches(user)){
   pick=topic(read(msgs[j]));break
  }
 }
 if(!pick&&latest)pick=topic(read(latest))
 if(pick&&latest.matches(bot)&&pref.topic){
  const answer=topic(read(latest).slice(0,520))
  if(answer&&answer[1]!==pick[1]&&!pick.slice(1,4).includes(answer[1])){
   pick=pick.slice();pick[pick[2]?3:2]=answer[1]
  }
 }
 const liveTurn=idx===msgs.length-1||!msgs.length||latest?.matches(user)&&idx===msgs.length-2
 const flash=liveTurn&&pref.events&&performance.now()<eventUntil
 const compact=vw<=1360||R-L<1100
 const outerGap=compact?9:17,innerGap=compact?13:21,minArt=compact?32:56
 const lanes=[{l:L+outerGap,r:a-innerGap},{l:b+innerGap,r:R-outerGap}].map((v,i)=>({...v,i,w:Math.floor(v.r-v.l),used:[]}))
 const taken=new Set(docked?[0]:[])
 function place(i,id,l,w,y){
  const x=i===0?(l.l+l.r-w)/2:l.i?l.l:l.r-w,h=w*.64
  if(x<L+outerGap-1||x+w>R-outerGap+1||!(x+w<=a-innerGap+1||x>=b+innerGap-1))return false
  const guard=compact?8:12
  if(protectedRects.some(t=>x+w+guard>t.left&&x-guard<t.right&&y+h/2+guard>t.top&&y-h/2-guard<t.bottom))return false
  if((i===0 ? y-h/2<top||y+h/2>bottom : y+h/2<=top||y-h/2>=bottom)||l.used.some(([cy,ch])=>Math.abs(y-cy)<(ch+h)/2+23))return false
  for(let dx of [.06,.5,.94])for(let dy of [-.44,0,.44]){
   const py=y+dy*h;if(py<top||py>=bottom)continue
   const e=document.elementFromPoint(x+dx*w,py)
   if(!e||e.closest('button,a,textarea,[contenteditable=true],iframe,aside,nav,[role=dialog],[role=menu],[data-ebook-outline-host],pre,table,img,canvas,'+both)||(!main.contains(e)&&e!==main))return false
  }
  if(i){
   const same=slots.findIndex((n,k)=>k>=i&&n.dataset.key===String(id))
   if(same>i)[slots[i],slots[same]]=[slots[same],slots[i]]
  }
  render(i,id,x,y,w);l.used.push([y,h]);taken.add(i);return true
 }
 // Only prompt artwork is clipped to the scrolling reading area.
 layer.style.cssText='position:absolute;inset:0;clip-path:inset('+top+'px 0 '+Math.max(0,H-bottom)+'px 0)'
 const candidates=[],turns=new Map()
 const previous=slots.slice(1).map(n=>positions.get(n)).filter(Boolean)
 if(pref.topic){
  for(const node of visible){
   let k=msgs.lastIndexOf(node)
   while(k>0&&!msgs[k].matches(user))k--
   const prompt=msgs[k]
   if(turns.has(prompt))continue
   const answer=msgs[k+1]?.matches(bot)?msgs[k+1]:null
   const q=boxes.get(prompt)||prompt.getBoundingClientRect()
   const ar=answer&&(boxes.get(answer)||answer.getBoundingClientRect())
   const scene=topic(read(prompt))||answer&&topic(read(answer))
   if(!scene)continue
   turns.set(prompt,true)
   const arts=scene.slice(1,4).filter(Boolean)
   const first=q.height?q.top+Math.min(q.height/2,110):ar?.top
   if(!Number.isFinite(first))continue
   const add=(id,y,priority,part=-1)=>{
    if(y<=top-55||y>=bottom+55)return
    const old=previous.find(v=>v.prompt===prompt&&v.part===part&&v.id===id)
    candidates.push({id,y,priority,prompt,part,old})
   }
   add(arts[0],first,0)
   if(!ar||ar.height<140)continue
   const response=topic(read(answer).slice(0,520))
   if(scene!==scenes[29]&&response&&response[1]!==arts[0]&&!arts.includes(response[1]))arts[2]=response[1]
   // Fixed spacing, including while streaming. Never scale offsets by answer height.
   const y0=Math.max(first+180,ar.top+125)
   for(let j=Math.max(0,Math.floor((top-y0-55)/360));;j++){
    const y=y0+j*360
    if(y>=Math.min(bottom+55,ar.bottom-12))break
    add(arts[(j+1)%arts.length]||arts[0],y,1,j)
   }
  }
 }
 candidates.sort((a,b)=>(!!b.old-!!a.old)||a.priority-b.priority||Math.abs(a.y-reading)-Math.abs(b.y-reading))
 const transient=flash||busy&&liveTurn&&pref.events
 if(transient)candidates.push({id:flash?eventArt:71,y:at(.48),event:true})
 if(!taken.has(0)&&!candidates.length&&pref.idle&&!turns.size)candidates.push({id:71,y:at(.48)})
 let i=1,topics=0
 const seen=new Set()
 for(const {id,y,event,prompt,part,old} of candidates){
  if(i>4)break
  if(!event&&topics>=pref.count||seen.has(id))continue
  for(const l of old?.side===0?[lanes[0],lanes[1]]:[lanes[1],lanes[0]]){
   if(!l.i&&docked)continue
   if(compact&&l.used.length)continue
   const width=compact?Math.min(l.w,68,Math.round(60*pref.size/100)):Math.min(l.w,160,129*pref.size/100)
   if(width<minArt)continue
   if((event?[y,y+125,y-125]:[y]).some(cy=>place(i,id,l,width,cy))){
    if(prompt)positions.set(slots[i],{prompt,part,id,side:l.i});else positions.delete(slots[i])
    i++;seen.add(id);if(!event)topics++;break
   }
  }
 }
 layer.hidden=false
 // Validate the painted geometry as well as the requested CSS coordinates.
 for(const j of taken){
  if(j===0)continue
  const t=slots[j].getBoundingClientRect()
  if(!t.width||t.left<L+outerGap-2||t.right>R-outerGap+2||!(t.right<=a-innerGap+2||t.left>=b+innerGap-2)||(j===0&&(t.top<top-2||t.bottom>bottom+2)))taken.delete(j)
 }
 const free=lanes.map(l=>Math.max(0,Math.floor(l.w)))
 state=(compact?'소형 · ':'')+'왼쪽 '+free[0]+'px · 오른쪽 '+free[1]+'px　'+(taken.size?(taken.has(0)?'자루와 아이 / '+acts[act]+' · ':'')+(flash?'동작 반응':busy?'답변 생성 중':pick&&pref.topic?pick[0]:'대기 중'):(pref.duo||candidates.length?'안전한 여백 부족':'표시할 그림 없음'))
 if(!docked)state+=" · "+dockReason
 slots.forEach((n,j)=>{if(!taken.has(j))clearSlot(n)})
}
function schedule(ms=125){if(!active||scrollFrame||timer||document.hidden||modal.open)return;timer=setTimeout(layout,ms)}
function resize(){if(active)scroll()}
function event(id,n,ms=1800){
 if(!active||!pref.events||modal.open)return
 lastTouch=cycleAt=performance.now();eventArt=id;eventAct=n;eventUntil=lastTouch+ms;if(act!==n)burst=1;scroll()
}
function input(e){
 const target=e.composedPath?.()[0]||e.target
 if(!target?.closest?.(editor+',#composer-background [contenteditable=true],main form [contenteditable=true],main form textarea'))return
 if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||(!e.isComposing&&e.key.length!==1&&!['Backspace','Delete','Enter'].includes(e.key))))return
 if(e.type==='paste')event(108,16,1800)
 else if(e.type==='keydown'&&e.key==='Enter'&&!e.isComposing&&!e.shiftKey)event(102,20,1400)
 else if(!(eventAct===16&&eventArt===108&&eventUntil>performance.now()))event(78,1,2300)
}
function copied(){event(7,19,2000)}
function click(e){
 lastTouch=performance.now()
 const n=e.target.closest?.('button,[role=button]')
 if(!n)return
 const k=(n.dataset.testid||'')+' '+(n.getAttribute('aria-label')||'')
 if(/send-button|메시지 보내기|send prompt/i.test(k))event(102,20)
 else if(/attach|첨부|composer-plus/i.test(k))event(54,21)
 else if(/copy|복사/i.test(k))copied()
 schedule(50)
}
let demo=-1,preview,caption,grid
function animate(){
 if(frame||paused||document.hidden||!(modal.open?demo>=0:showing&&active))return
 frame=requestAnimationFrame(t=>{
  frame=0
  if(t-last>76){
   const dt=Math.min(.14,(t-last)/1000)*rate;last=t
   moment+=dt;burst=Math.max(0,burst-dt*1.6)
   if(modal.open&&demo>=0)pose(preview,demo)
   else if(!modal.open&&showing&&active)pose(cast,act)
  }
  animate()
 })
}
const obs=new MutationObserver(records=>{
 for(const r of records){
  if(r.target===document.body||r.target.parentElement?.closest(region)||r.target.closest?.(region)){schedule();break}
 }
})
function scroll(){
 if(!modal.open)refreshFace()
 if(!active||document.hidden||modal.open||scrollFrame)return
 clearTimeout(timer);timer=0
 scrollFrame=requestAnimationFrame(()=>{
  scrollFrame=0;clearTimeout(timer);timer=0
  if(follow&&!follow.isConnected)clearAll()
  layout()
 })
}
function apply(){
 cancelAnimationFrame(scrollFrame);scrollFrame=0;applyInk();panels()
 clearTimeout(timer);timer=0;clearInterval(poll);obs.disconnect();track([]);clearAll()
 eventUntil=0;active=!!pref.on;if(!active)state='두들 꺼짐';muted=!active;rate=pref.speed;paused=!pref.motion;energy=pref.motion===2?2:1
 for(let [node,type,fn] of [[window.visualViewport||window,'resize',resize],[window,'resize',resize],[document,'scroll',scroll],...['input','beforeinput','keydown','compositionstart','compositionupdate','compositionend','paste'].map(type=>[document,type,input]),[document,'copy',copied],[document,'click',click]]){
  node.removeEventListener(type,fn,true)
  if(active)node.addEventListener(type,fn,{capture:true,passive:true})
 }
 if(active){
  obs.observe(document.body,{subtree:true,childList:true,characterData:true})
  poll=setInterval(()=>{panels();schedule(0)},850);schedule(0)
 }
 sync();animate()
}
function save(){if(typeof GM_setValue==='function')GM_setValue(storeKey,{...pref});apply()}
function toggle(){pref.on=!pref.on;if(modal.open)modal.close();save()}
function showDemo(id,isDuo=false){
 wipe(preview);demo=isDuo?id:-1;burst=1;moment=1.78
 if(isDuo){pose(preview,id);caption.textContent=actText[id];animate()}
 else{preview.append(icon(id,!paused));caption.textContent=catalog[id-1][1]+' · '+labels[id-1]}
 sync()
}
function settings(){
 if(modal.open){modal.close();return}
 const selected=act>=0?act:0
 modal.replaceChildren();modal.setAttribute('aria-label','두들 설정과 도감')
 const h=el('header',modal)
 el('strong',h,'JAROO × AI  /  DOODLE 2.3.4')
 el('button',h,'닫기  ×').onclick=()=>modal.close()
 el('div',modal,(pref.on?state:'두들 꺼짐')+' · 자루 로고 '+faceStatus,'note')
 const row=()=>el('div',modal,null,'row')
 let r=row()
 for(const [k,s] of Object.entries({on:'두들 켜기',ink:'대화 꾸미기',sidebar:'자루 로고',searchPanel:'Search 밑줄',duo:'자루와 아이',topic:'대화 반응',events:'동작 반응',idle:'대기 두들'})){
  const l=el('label',r),n=el('input',l);n.type='checkbox';n.checked=pref[k];l.append(s)
  n.onchange=()=>{pref[k]=n.checked;save()}
 }
 r=row()
 function select(k,title,items){
  const l=el('label',r,title),n=el('select',l)
  items.forEach(([v,t])=>n.add(new Option(t,v)));n.value=pref[k]
  n.onchange=()=>{pref[k]=+n.value;save();if(demo>=0)showDemo(demo,true);else showDemo(+(preview.firstChild?.dataset.art||1))}
 }
 select('size','크기',[[75,'75%'],[100,'100%'],[120,'120%']])
 select('count','주제 그림',[[1,'1개'],[2,'2개'],[3,'3개']])
 select('speed','속도',[[.5,'0.5×'],[1,'1×'],[1.5,'1.5×'],[2,'2×']])
 select('motion','동작',[[0,'정지'],[1,'기본'],[2,'활발']])
 preview=el('div',modal,null,'preview');caption=el('div',modal,null,'note')
 r=row()
 const art=el('button',r,'두들 150'),duos=el('button',r,'자루와 아이 30'),sc=el('button',r,'상황 30'),q=el('input',r)
 q.placeholder='그림 검색';q.setAttribute('aria-label','그림 검색')
 grid=el('div',modal,null,'grid')
 function list(type){
  grid.replaceChildren();q.hidden=type!==0
  ;[art,duos,sc].forEach((n,i)=>n.classList.toggle('active',i===type))
  const rows=type===0?catalog:type===1?acts:scenes
  rows.forEach((v,i)=>{
   if(!type&&q.value&&!(v[1]+' '+v[2].join(' ')).toLowerCase().includes(q.value.toLowerCase()))return
   const n=el('button',grid)
   if(type===1)n.append(vector(JarooDuo.draw(i,1.78,0,true)))
   else n.append(icon(type?v[1]:v[0],false))
   n.append(type===1?v:type?v[0]:v[1])
   n.onclick=()=>{showDemo(type===0?v[0]:type===1?i:v[4],!!type);if(type===2)caption.textContent=v[0]+' · '+v.slice(1,4).map(x=>catalog[x-1][1]).join(' + ')}
  })
 }
 art.onclick=q.oninput=()=>list(0);duos.onclick=()=>list(1);sc.onclick=()=>list(2)
 el('div',modal,'Alt + Shift + D  켜기·끄기　/　Alt + Shift + I  설정　·　여백이 좁으면 그림이 자동으로 숨겨져.','note')
 clearSlot(cast);layer.hidden=true;modal.showModal();list(0);showDemo(selected,true)
}
modal.onclose=()=>{refreshFace();layer.hidden=true;demo=-1;wipe(preview);modal.replaceChildren();sync();schedule(0);animate()}
document.addEventListener('visibilitychange',()=>{sync();if(!document.hidden){schedule(0);animate()}})
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.repeat||e.isComposing||!e.altKey||!e.shiftKey||e.ctrlKey||e.metaKey)return
 if(e.code==='KeyD')toggle()
 else if(e.code==='KeyI')settings()
},false)
if(typeof GM_registerMenuCommand==='function'){
 GM_registerMenuCommand('두들 켜기 / 끄기  Alt+Shift+D',toggle)
 GM_registerMenuCommand('두들 설정과 도감  Alt+Shift+I',settings)
}
if(typeof GM_addValueChangeListener==='function')GM_addValueChangeListener(storeKey,(_,old,v,remote)=>{
 if(remote){if(modal.open)modal.close();pref={...defaults,...v};apply()}
})
apply()
})()
