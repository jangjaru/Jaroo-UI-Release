// Load after one-ink.js. No storage, network, timers or DOM dependencies.
const JDInk=(()=>{
 const palette={m:'#65f5c4',y:'#ffe080',o:'#ffaa87',p:'#ff9fcc',b:'#83caff',l:'#b8a3ff'};
 const memo=new Map();
 function body(id,paint=true){
   const k=paint?id:-id;
   if(!memo.has(k))memo.set(k,JAROO_ONE_INK[id-1][3].replace(/var\(--([myopbl]),var\(--sheet\)\)/g,(_,c)=>paint?palette[c]:'#eff1f3').replaceAll('var(--sheet)','#eff1f3'));
   return memo.get(k)
 }
 function svg(id,paint=true){
  const box=[1,15,128].includes(id)?'-6 -6 76 76':id===114?'-6 -4 76 76':'-3 -3 70 70';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" data-art="'+id+'" role="img" aria-label="'+JAROO_ONE_INK[id-1][1]+'" fill="none" color="#181b20" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><g>'+body(id,paint)+'</g></svg>'
 }
 function prop(id,paint=true){
  return '<g transform="scale(1.42) translate(-32 -32)" stroke="#181b20" color="#181b20" stroke-width="2.5" fill="none">'+body(({45:169,50:170,150:274})[id]||id,paint)+'</g>'
 }
 return Object.freeze({body,svg,prop})
})();
