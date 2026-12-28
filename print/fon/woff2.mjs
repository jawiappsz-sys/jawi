import fs from "fs"; import z from "zlib"; const [a,o]=process.argv.slice(2), b=fs.readFileSync(a), n=b.readUInt16BE(12), T={};
for(let i=0;i<n;i++){const p=44+20*i,t=b.toString("latin1",p,p+4),of=b.readUInt32BE(p+4),c=b.readUInt32BE(p+8),l=b.readUInt32BE(p+12),d=b.subarray(of,of+c);T[t]=c<l?z.inflateSync(d):d}
const TG=["cmap","head","hhea","hmtx","maxp","name","OS/2","post","cvt ","fpgm","glyf","loca","prep","CFF ","VORG","EBDT","EBLC","gasp","hdmx","kern","LTSH","PCLT","VDMX","vhea","vmtx","BASE","GDEF","GPOS","GSUB"];
const v=(x)=>{const r=[x&127];while(x>>>=7)r.unshift(x&127|128);return Buffer.from(r)}; const K=Object.keys(T).sort((x,y)=>(TG.indexOf(x)+99)%99-(TG.indexOf(y)+99)%99);
const dir=Buffer.concat(K.map(k=>{const i=TG.indexOf(k),f=(i<0?63:i)|(k==="glyf"||k==="loca"?0xc0:0);return Buffer.concat([Buffer.from([f]),i<0?Buffer.from(k,"latin1"):Buffer.alloc(0),v(T[k].length)])}));
const raw=Buffer.concat(K.map(k=>T[k])), c=z.brotliCompressSync(raw,{params:{[z.constants.BROTLI_PARAM_QUALITY]:11,[z.constants.BROTLI_PARAM_LGWIN]:22,[z.constants.BROTLI_PARAM_MODE]:2,[z.constants.BROTLI_PARAM_SIZE_HINT]:raw.length}});
const h=Buffer.alloc(48); h.write("wOF2",0,"latin1"); b.copy(h,4,4,8); const pad=(-(48+dir.length+c.length)%4+4)%4; h.writeUInt32BE(48+dir.length+c.length+pad,8); h.writeUInt16BE(K.length,12); h.writeUInt32BE(12+16*K.length+K.reduce((s,k)=>s+(T[k].length+3&~3),0),16); h.writeUInt32BE(c.length,20); h.writeUInt16BE(1,24);
fs.writeFileSync(o,Buffer.concat([h,dir,c,Buffer.alloc(pad)])); console.log(o,fs.statSync(o).size);
