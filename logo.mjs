import sharp from 'sharp'
const logo=sharp('art/baru/logo-alpha.png')
await logo.clone().resize(760).webp({quality:96,alphaQuality:100}).toFile('public/jawiz.webp')
for(const n of [192,512]) await logo.clone().resize(n,n,{fit:'contain',background:'#401181'}).flatten({background:'#401181'}).png().toFile('public/'+n+'.png')
