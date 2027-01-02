const JarooPen=(()=>{const ink='#141e36';function body(r,c=false,mini=false){return mini?JAROO_PEN_VARIANTS[r[0]][c?2:1]:c?JAROO_PEN_VARIANTS[r[0]][0]:r[3]}
function svg(r,c=false,size=300){
 let mini=size<25
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 80 82" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" color="'+ink+'" stroke="currentColor" stroke-width="'+(mini?2.6:1.6)+'" stroke-linecap="round" stroke-linejoin="round">'+body(r,c,mini)+'</svg>'
}
return {svg,body}
})()
