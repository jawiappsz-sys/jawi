const fs=require('fs'),{chromium}=require("playwright")
const font=(name,f,w,lang="latin")=>"@font-face{font-family:"+name+";src:url(data:font/woff2;base64,"+fs.readFileSync('node_modules/@fontsource/'+f+'/files/'+f+'-'+lang+'-'+w+'-normal.woff2').toString('base64')+")}"
const css=font('Body','nunito',700)+font('Big','baloo-2',800)+font('Jawi','noto-naskh-arabic',500,'arabic')+`
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font:17px Body,Jawi;color:#302350}
article{height:296.7mm;padding:12mm 14mm;position:relative;break-after:page}
header,footer,.row,h2,.line,.tr{display:flex;align-items:center;gap:12px}
header{background:#f1ebff;border-radius:26px;border-bottom:4px solid #d4c8ff;padding:17px 20px;position:relative}
header div{flex:1}
.logo{font:34px Big;color:#652ac8;letter-spacing:-2px}
.logo span{color:#429201}
.tag{font:16px Big;letter-spacing:1px;color:#6537b2}
h1,h2{font:28px/1.15 Big;margin:0}
h2{font-size:23px;margin:10px 0 6px;color:#512399}
h2 span{font:16px Body;color:#473b63}
i{font:21px Big;color:white;text-align:center;background:#6b38c7;border-radius:13px;width:37px;line-height:37px}
.line{margin:12px 0}
.line span{flex:1;border-bottom:1px solid #76668d;height:20px}
.match{display:grid;grid-template-columns:1fr 1fr;gap:6px 200px;position:relative}
.match div{display:flex;align-items:center;justify-content:space-between;border:1.5px solid #c6b8eb;border-radius:13px;padding:0 14px;height:44px}
.match div:nth-child(even){border-color:#8cbe69;flex-direction:row-reverse}
.match b{height:11px;width:11px;border:2px solid #643aac;border-radius:50%}
bdi{font:28px/1.4 Jawi;direction:rtl;white-space:pre}
.tr{height:55px;border-bottom:1px dashed #a09cb1;justify-content:space-between}
.tr bdi{width:29%;text-align:center;font-size:34px}
.tr bdi:has(+bdi){color:#b7b4bd}
.tr strong{width:24%;font-weight:normal}
.tr div{flex:1}
.row{border-bottom:1px solid #d4cdea;height:53px;font-size:16px}
.row>div{flex:1.8}
.row label{flex:1;display:flex;align-items:center;justify-content:center;min-width:0;text-align:center;font-size:15px}
.row bdi{font-size:24px}
.good{background:#e3f8be;border-radius:10px;min-height:37px}
.challenge{border-radius:18px;padding:13px 20px;background:#f3fae9;margin-top:12px;border:1px solid #abc985}
.challenge h2{margin:0 0 5px;color:#336323}
.challenge i{background:#417821}
.challenge section{height:55px;border-bottom:1px dashed #7b9a59;text-align:right}
.challenge bdi{font-size:33px}
footer{position:absolute;bottom:11mm;left:14mm;right:14mm;justify-content:space-between;border-top:2px solid #e3dcf8;padding-top:9px;font-size:14px;color:#5c4c79}
.note{background:#f1ebff;border-radius:18px;padding:14px 20px;line-height:1.45;margin-top:16px;font-size:16px}
.key .match{column-gap:40px}
.key .match div{flex-direction:row;border-color:#c6b8eb}
.key .tr{height:50px}
.key .row{height:53px}
.key .challenge{margin-top:12px}
.key .challenge section{text-align:left}
.key h2{margin-top:13px}
.key .challenge h2{margin-top:0}
article{padding:10mm 15mm;color:#111}
header{padding:0 0 5px;border-bottom:2px solid black;border-radius:0}
header,.note,.challenge,.good{background:white}
h2,.challenge h2,h2 span,.tag,footer,i,.challenge i{color:#111}
h1{font-size:30px}
h2{font-size:22px;margin:12px 0 6px}
i,.challenge i{background:white;border:1.5px solid black;line-height:29px;width:32px;border-radius:10px}
.match div,.match div:nth-child(even),.key .match div,.match b,.challenge{border-color:#222}
.row,.tr,.line span,.challenge section{border-color:#888}
.tr bdi:has(+bdi){color:#aaa}
.challenge{padding:10px 16px}
footer{border-top:1px solid #aaa;bottom:11mm;padding-top:4px;font-size:13px}
footer img{position:absolute;left:50%;transform:translateX(-50%);bottom:-7px;filter:grayscale(1)}
footer{height:48px}
.note{border:1px dashed #888}
.good{border:1.5px solid #111}
`
const image=(f,type='png')=>'data:image/'+type+';base64,'+fs.readFileSync(f).toString('base64')
const brand=image('../public/jawiz.webp','webp')
const pictures=[8,10,7,14,12,11,13,9,10,11,4,15,5,6,7,8,2,14,7,12,0,3]
const lines=fs.readFileSync('data.txt','utf8').trim().split('\n')
const ans="123 213 321 123 231 312 132 213 312 123 231 123 231 312 132 231 213 123 231 312 123 213".split(" ")
const fmt=s=>s.replace(/[؀-ۿݢـ]+/g,a=>'<bdi>'+a+'</bdi>')
const head=(id,name,subtitle)=>'<h2><i>'+id+'</i>'+name+' <span>'+subtitle+'</span></h2>'
const pages=ans.map((answers,i)=>{
const [title,words,...q]=lines.slice(i*7,i*7+7),pairs=words.split('|').map(w=>w.split('=')),[prompt,solution]=q[3].split('|'),n=i+1
if(!q[4]||pairs.length!==7||lines.length!==154) throw Error(title)
const order=[[2,3,1,0],[1,0,3,2],[3,2,0,1]][i%3]
return [false,true].map(key=>`<article class="${key?'key':''}">
<header><div><div class="tag">BAB ${String(n).padStart(2,'0')} &nbsp; / &nbsp; ${key?'SKEMA JAWAPAN':'LEMBARAN KERJA'}</div><h1>${title}</h1></div><img width="73" height="73" src="${image('pic/'+pictures[i]+'.png')}"/></header>
${key?'':'<div class="line">Nama <span style="flex:2"></span> Tarikh <span></span></div>'}
${head('A','Cari pasangan',key?'Baca setiap pasangan dengan kuat.':'Sambungkan titik bagi padanan yang betul.')}
<div class="match">${pairs.slice(0,4).map(([r,j],k)=>key?`<div>${r}<bdi>${j}</bdi></div>`:`<div>${r}<b></b></div><div><bdi>${pairs[order[k]][1]}</bdi><b></b></div>`).join('')}</div>
${head('B','Jom tulis',key?'Semak bentuk, sambungan dan kedudukan titik.':'Tekap tulisan kelabu. Tulis semula di ruang kosong.')}
${pairs.slice(4).map(([r,j])=>`<div class="tr"><strong>${r}</strong><div></div>${key?'':'<bdi>'+j+'</bdi>'}<bdi>${j}</bdi></div>`).join('')}
${head('C','Pilih satu',key?'Jawapan ditandakan dengan tanda betul.':'Bulatkan jawapan yang betul.')}
${q.slice(0,3).map((s,k)=>{let [question,...options]=s.split('|');return '<div class="row"><div>'+fmt(question)+'</div>'+options.map((o,m)=>key&&m+1==answers[k]?'<label class="good">✓ &nbsp;'+fmt(o)+'</label>':'<label>'+fmt(o)+'</label>').join('')+'</div>'}).join('')}
<div class="challenge">${head('D','Cabaran mini','')}${prompt}<section>${key?'<bdi style="direction:'+(i===19?'ltr;display:flex;gap:18px':'rtl')+'">'+(i===19?solution.split(/ +/).map(n=>'<span>'+n+'</span>').join(''):solution)+'</bdi>':''}</section></div>
${key?'<div class="note"><strong>Nota untuk pembimbing</strong><br>'+q[4]+'</div>':''}
<footer><img src="${brand}" width="77"><span>JawiZ &nbsp; • &nbsp; Bab ${n} &nbsp; / &nbsp; ${key?'Jawapan':'Latihan'}</span><span>${key?'1 markah setiap jawapan':'Markah &nbsp; ______ &nbsp; / &nbsp; 11'}</span></footer>
</article>`)
})
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
const p=await browser.newPage()
async function print(page,name){
await p.setContent('<!doctype html><html lang="ms"><meta charset="utf-8"><title>JawiZ • '+name+'</title><style>'+css+'</style><body>'+page.join(''))
await p.evaluate(()=>document.fonts.ready)
const gaps=await p.evaluate(()=>Array.from(document.querySelectorAll('article')).map(a=>a.lastElementChild.getBoundingClientRect().top-a.lastElementChild.previousElementSibling.getBoundingClientRect().bottom))
if(name==='semua')console.log(await p.evaluate(()=>Array.from(document.querySelectorAll('.row>*')).filter(e=>e.offsetHeight>53||e.scrollWidth>e.offsetWidth+1).map(e=>e.textContent)));if(Math.min(...gaps)<7) console.log(name,gaps)
await p.pdf({path:'../public/pdf/'+name+'.pdf',preferCSSPageSize:true,printBackground:true})
}
for(let i=0;i<pages.length;i++)await print(pages[i],i+1)
await print(pages.map(x=>x[0]),'latihan')
await print(pages.map(x=>x[1]),'skema')
await print([...pages.map(x=>x[0]),...pages.map(x=>x[1])],'semua')
await browser.close()
})()
