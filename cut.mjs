import sharp from 'sharp'
import fs from 'node:fs'
fs.mkdirSync('png/montaj',{recursive:true})
const tiles=[]
for(let i=0;i<10;i++){
 const src='art/montaj/'+i+'.png'
 const {width:w,height:h,channels:c}=await sharp(src).metadata()
 const n=i<6?2:4
 console.log(i,w,h,c)
 const data=await sharp(src).ensureAlpha().raw().toBuffer()
 for(let r=0;r<n;r++)for(let j=0;j<n;j++){
 const idx=i<6?i*4+r*2+j+1:(i-6)*16+r*4+j+1
 const name=i<6?'bab'+idx:'obj'+idx
 let l=Math.round(w*j/n),t=Math.round(h*r/n),right=Math.round(w*(j+1)/n),bt=Math.round(h*(r+1)/n)
 if(n===2){l+=9;t+=9;right-=9;bt-=9}
 else{
 // Find quiet gutters nearest the expected edges of each isolated icon.
 const cut=(x,vert)=>{
 let best=x,score=Infinity
 for(let a=x-30;a<=x+30;a++){
 let sum=Math.abs(a-x)*10
 for(let b=vert?t:l;b<(vert?bt:right);b++)sum+=data[(vert?b*w+a:a*w+b)*4+3]
 if(sum<score){score=sum;best=a}
 }
 return best
 }
 if(j>0)l=cut(l,true)
 if(j<3)right=cut(right,true)
 if(r>0)t=cut(t,false)
 if(r<3)bt=cut(bt,false)
 }
 const file='png/montaj/'+name+'.png'
 await sharp(src).extract({left:l,top:t,width:right-l,height:bt-t}).png().toFile(file)
 const out='public/montaj/'+name+'.webp'
 if(n===2)await sharp(file).resize(850).webp({quality:85}).toFile(out)
 else await sharp(file).trim({threshold:38}).resize(284,284,{fit:'contain',background:'#0000'}).webp({quality:90}).toFile(out)
 tiles.push({input:await sharp(out).resize(n===2?256:111,n===2?144:111,{fit:'contain',background:'#0000'}).png().toBuffer(),left:n===2?((idx-1)%4)*264+4:((idx-1)%8)*132+10,top:n===2?Math.floor((idx-1)/4)*152+4:930+Math.floor((idx-1)/8)*122})
 }
}
await sharp({create:{width:1056,height:1910,channels:3,background:'#efe7ff'}}).composite(tiles).png().toFile('Montaj.png')
await sharp('Montaj.png').resize(735).png().toFile('qa/cuts.png')
