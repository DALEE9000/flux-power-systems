const fs = require("node:fs")
const read = p=>fs.readFileSync(p,'utf8')
const put = (p,s)=>fs.writeFileSync(p,s)
fs.mkdirSync('vendor/fonts',{recursive:true})
const cp=(from,to)=>fs.copyFileSync('node_modules/'+from,'vendor/'+to)
// Ship the verification library with the course. Launchers never run npm.
cp('jose/LICENSE.md','jose-license.md')
require('esbuild').buildSync({
 stdin:{contents:"export {createRemoteJWKSet, jwtVerify} from 'jose'",resolveDir:process.cwd()},
 bundle:true,format:'esm',platform:'node',target:'node22',outfile:'vendor/jose.mjs',
 banner:{js:'// Generated from jose. See jose-license.md and build.js.'}
})
cp('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','inter.woff2')
cp('@fontsource-variable/inter/LICENSE','inter-license.txt')
cp('lucide-static/LICENSE','lucide-license.txt')
cp('katex/LICENSE','katex-license.txt')
cp('katex/dist/katex.min.js','katex.min.js')
const css=read('node_modules/katex/dist/katex.min.css').replace(/,url\([^)]*\.woff\) format\("woff"\),url\([^)]*\.ttf\) format\("truetype"\)/g,'')
put('vendor/katex.min.css',css)
for (const f of fs.readdirSync("node_modules/katex/dist/fonts")) if(f.endsWith("woff2")) cp("katex/dist/fonts/"+f,"fonts/"+f)
const icons = {}
for (const id of `menu list-collapse x search bookmark book-open chevron-down chevron-right chevron-left arrow-right arrow-left clock clock-3 box circuit-board rotate-ccw maximize minimize zap activity lightbulb sigma circle-check-big notebook-pen check check-check circle-help arrow-up-right library files panel-left mouse-pointer-2 graduation-cap cable battery plus minus flask-conical external-link target scroll-text pencil ruler square-check circle-dot dot timer bolt award party-popper info pause play chart-spline network sliders-horizontal scan-line brain-circuit wind arrow-left-right messages-square send-horizontal settings-2 trash-2 copy sparkles paperclip chevrons-up-down`.split(" ")) {
 const path='node_modules/lucide-static/icons/'+id+'.svg'
 if(fs.existsSync(path)) icons[id]=read(path).split(/<svg[^>]+>/)[1].split("</svg>")[0].trim()
 else console.log('Unavailable icon:',id)
}
put('vendor/icons.js',"const icons = "+JSON.stringify(icons))
if(!fs.existsSync('app.js'))process.exit()
let out=read('index.html')
const uri=p=>'data:'+(p.endsWith('.woff2')?'font/woff2':'image/png')+';base64,'+fs.readFileSync(p).toString('base64')
out=out.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>'<style>'+read(p).replace(/url\(([^)]+\.woff2)\)/g,(_,f)=>'url('+uri((p.startsWith('vendor/')?'vendor/':'')+f)+')')+'</style>')
out=out.replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>'+read(p).replaceAll('</script','<\\/script')+'</script>')
out=out.replaceAll(/assets\/[a-z]+\.png/g,path=>uri(path))
const licenses=['inter','katex','lucide'].map(name=>read('vendor/'+name+'-license.txt')).join('\n')
put("Flux - Power Systems.html",out+'\n<!--\n'+licenses.replaceAll('--','—')+'\n-->')
