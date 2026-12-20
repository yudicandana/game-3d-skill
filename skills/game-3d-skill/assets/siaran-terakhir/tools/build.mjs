import {buildSync} from 'esbuild'
import fs from 'node:fs'
const read=f=>fs.readFileSync('game/'+f,'utf8')
const out=buildSync({entryPoints:['game/main.js','game/style.css'],outdir:'bundle',write:false,platform:'browser',bundle:true,minify:true,target:'es2022',loader:{'.woff2':'dataurl'},format:'iife',legalComments:'inline'})
const get=ext=>out.outputFiles.find(o=>o.path.endsWith(ext)).text
const notices=fs.readdirSync('game/vendor').sort().filter(n=>n.endsWith('.txt')).map(n=>read('vendor/'+n)).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;')
const html=read('index.html').replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+get('.css')+'</style>').replace('<script type="module" src="./main.js"></script>',()=>'<template id="license">'+notices+'</template><script>'+get('.js').replace(/<\/script/ig,'<\\/script')+'</script>')
fs.writeFileSync('Siaran-Terakhir.html',html)
console.log('Siaran-Terakhir.html',Buffer.byteLength(html))
