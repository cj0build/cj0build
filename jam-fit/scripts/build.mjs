import {cp,rm,mkdir,readFile,writeFile} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});await cp('public','dist',{recursive:true});
// New deploys receive a new cache namespace. The service worker waits for old clients to close.
let sw=await readFile('dist/sw.js','utf8');sw=sw.replace("jam-fit-v2.0.0",'jam-fit-'+(process.env.RENDER_GIT_COMMIT||process.env.GITHUB_SHA||Date.now()).toString().slice(0,16));await writeFile('dist/sw.js',sw);
console.log('Static site built in dist/. No production dependencies.');
