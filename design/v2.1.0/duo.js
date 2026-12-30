const JarooDuo=(()=>{
const names=Object.freeze(["커피", "타이핑", "요약", "업데이트", "자동차", "회의", "파일", "휴식", "고민", "안경 고쳐 쓰기", "기지개", "담배 한 대", "아이의 설명", "콧수염 장난", "음악 감상", "스케치", "돋보기 검토", "버그 추적", "로켓 발사", "트로피", "종이비행기", "파일 업로드", "독서", "여행 계획", "계산기", "심야 작업", "손 인사", "운전", "모래시계", "아이디어"])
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
 const prop=(id,x,y,s=1,rot=0)=>g(JDInk.prop(id),x,y,rot,s)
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
return Object.freeze({names,draw,face,ai,coffee,typing,chin,desk,g})})();
if(typeof module!=='undefined')module.exports=JarooDuo;
