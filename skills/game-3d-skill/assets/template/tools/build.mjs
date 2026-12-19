// Bundle the local game into one HTML document with all its license notices.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { buildSync } from 'esbuild'
import { title, series } from '../game/config.js'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const { outputFiles } = buildSync({
  entryPoints: ['game/main.js','game/style.css'], outdir: 'dist',
  bundle: true, minify: true, platform: 'browser', format: 'iife', target: 'es2022',
  legalComments: 'inline', write: false,
  loader: { '.woff2': 'dataurl', '.png': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.webp':'dataurl' }
})
const js = outputFiles.find(f => f.path.endsWith('.js')).text
const css = outputFiles.find(f => f.path.endsWith('.css')).text
if (outputFiles.length !== 2 || /@import|url\(['"]?(?:https?:|\.\.?\/)/i.test(css))
  throw Error('Check the asset loaders. This build must be self-contained.')
const licenses = ['LICENSE', ...readdirSync('game/vendor').sort().filter(f => f.endsWith('.txt')).map(f => 'game/vendor/' + f)]
let html = read('game/index.html').replace(/<link rel="preload"[^>]+>/g,'')
function inline(pattern, content) {
  if (!pattern.test(html)) throw Error('Missing entry in index.html: ' + pattern)
  html = html.replace(pattern, () => content)
}
inline(/<title>[^<]*<\/title>/, '<title>'+escape(title+' — '+series)+'</title>')
inline(/<link rel="stylesheet" href="\.\/style\.css">/, '<style>'+css+'</style>')
inline(/<script type="module" src="\.\/main\.js"><\/script>/,
  '<template id="licenses">'+escape(licenses.map(read).join('\n\n'))+'</template>\n<script>'+
  js.replace(/<\/script/gi, '<\\/script')+'</script>')
mkdirSync('dist',{ recursive: true })
writeFileSync('dist/index.html', html)
console.log('Created dist/index.html (' + Buffer.byteLength(html) + ' bytes)')
