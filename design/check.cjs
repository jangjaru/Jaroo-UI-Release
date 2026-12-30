const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),hash=require('crypto')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const lock=JSON.parse(read('manifest.json'))
for(const [file,sha] of Object.entries(lock.files))assert.equal(hash.createHash('sha256').update(fs.readFileSync(__dirname+'/'+file)).digest('hex'),sha,file)
const ctx=vm.createContext({})
for(const f of ['one-ink.js','ink.js','duo.js'])vm.runInContext(read('v'+lock.version+'/'+f),ctx)
const {a,d,r}=vm.runInContext('({a:JAROO_ONE_INK,d:JarooDuo,r:JDInk})',ctx)
assert.equal(a.length,300)
for(let i=1;i<=300;i++){
 assert.equal(a[i-1][0],i)
 const [x,y]=[true,false].map(b=>r.svg(i,b))
 for(const s of [x,y]){assert(!/undefined|NaN|var\(|<script/.test(s));assert(s.includes('stroke-width="2.5"'))}
 assert.equal(x.replace(/fill="#[a-f0-9]+"/gi,''),y.replace(/fill="#[a-f0-9]+"/gi,''))
}
for(let i=0;i<30;i++)assert(!/undefined|NaN|var\(/.test(d.draw(i,1,0,false)))
console.log('OK ·',lock.version,'· 300 × 2 + 30')
