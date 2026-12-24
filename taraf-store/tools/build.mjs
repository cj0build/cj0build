import {cp,mkdir,readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});await cp('public','dist',{recursive:true});
for(const name of await readdir('dist/assets'))if(name.endsWith('.b64')){await writeFile(join('dist/assets',name.slice(0,-4)),Buffer.from(await readFile(join('dist/assets',name),'utf8'),'base64'));await rm(join('dist/assets',name));}
const hash=createHash('sha256');for(const name of ['index.html','styles.css','app.mjs','core.mjs','catalogue.mjs','experience.mjs','experience-core.mjs','experience.css','release.mjs','sw.js','manifest.webmanifest'])hash.update(await readFile(join('dist',name)));
for(const name of (await readdir('dist/assets')).sort())hash.update(await readFile(join('dist/assets',name)));
const sw=await readFile('dist/sw.js','utf8');await writeFile('dist/sw.js',sw.replace('__BUILD_HASH__',hash.digest('hex').slice(0,12)));
console.log('Taraf static build: dist/');
