import { readdirSync, readFileSync, statSync } from 'node:fs'
const files=readdirSync('dist',{recursive:true})
const refs=new Set()
const errors=[]
for(const file of files){
  if(/ \d+\.\w+$/.test(file))errors.push('Numbered duplicate in output '+file)
  if (/\.(js|html|css|txt|xml|json|webmanifest)$/i.test(file)) {
    const text = readFileSync('dist/' + file, 'utf8')
    const override = process.env.SITE_ORIGIN
    const content = override ? text.replaceAll(override + '/', '') : text
    if (/\baves?-adventures-web\.pages\.dev/i.test(content))
      errors.push('Legacy Pages hostname in ' + file)
  }
  if(!/\.(js|html|css)$/.test(file)) continue
  const code=readFileSync('dist/'+file,'utf8')
  for(const [url] of code.matchAll(/\/(?:assets|library|world)\/[\w./-]+\.(?:webp|png|svg|woff2?|wav|mp3|js|css)/g))refs.add(url)
}
for(const path of refs)if(!statSync('dist'+path,{throwIfNoEntry:false})?.size)errors.push('Missing or empty '+path)
if(errors.length)throw Error(errors.join('\n'))
console.log(refs.size+' distinct literal runtime references verified')
