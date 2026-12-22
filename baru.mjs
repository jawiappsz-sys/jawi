import sharp from 'sharp'
import fs from 'node:fs'
const src='art/baru/'
await import('./logo.mjs')
for (let f of ['lelaki','bersama'])await sharp(src+f+'.png').resize(f==='lelaki'?1200:650).webp({quality:90}).toFile('public/'+f+'.webp')
for(let f of [1,2,3,4]){
 const file=src+f+'.png'
 if(!fs.existsSync(file))continue
 const {width,height}=await sharp(file).metadata()
 const data=await sharp(file).ensureAlpha().raw().toBuffer()
 function cuts(w,h,axis){
 return [0,...[1,2,3].map(i=>{
 const x=Math.round(i*w/4)
 let best=x,score=Infinity
 for(let a=x-55;a<x+56;a++){
 let sum=Math.abs(a-x)*30
 for(let b=0;b<h;b++){
 const k=(axis?b*w+a:a*h+b)*4
 sum+=Math.max(0,data[k+3]-95)*(255-Math.min(...data.slice(k,k+3)))/255
 }
 if(sum<score){score=sum;best=a}
 }
 return best
 }),w]
 }
 const X=cuts(width,height,true),Y=cuts(height,width,false)
 console.log(f,X,Y)
 for(let i=0;i<16;i++){
 const x=i%4,y=i>>2,p=f===1?6:1
 const tile=sharp(file).extract({left:X[x]+p,top:Y[y]+p,width:X[x+1]-X[x]-2*p,height:Y[y+1]-Y[y]-2*p})
 if(f===4)await tile.resize(224,224,{fit:'contain',background:'white'}).flatten({background:'white'}).greyscale().png().toFile('print/pic/'+i+'.png')
 else await tile.resize(296,296,{fit:'contain',background:'#0000'}).webp({quality:93}).toFile('public/montaj/obj'+(65+16*(f-1)+i)+'.webp')
 }
}
for(const [sheet,ids] of [['a',[15,16,17,21]],['b',[13,14,18,19]]]){
 const file=src+'bab-'+sheet+'.png'
 const {width,height}=await sharp(file).metadata()
 const w=Math.floor(width/2),h=Math.floor(height/2)
 for(const [i,id] of ids.entries())await sharp(file).extract({left:w*(i%2)+7,top:h*(i>>1)+7,width:w-14,height:h-14}).resize(850).webp({quality:91}).toFile('public/montaj/bab'+id+'.webp')
}
