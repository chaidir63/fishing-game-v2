import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
export async function launch(){
 let chromium;
 try{({chromium}=await import('playwright-core'));}
 catch{({chromium}=await import('/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright-core/index.mjs'));}
 const temp=mkdtempSync(resolve(tmpdir(),'gilded-')),policy=resolve(temp,'webgl-policy');
 writeFileSync(policy,'hatch-webgl-allowed-domains-v1\n');
 const sha=createHash('sha256').update(readFileSync(policy)).digest('hex');
 const server=spawn(process.execPath,['serve.ts','--stdio'],{cwd:resolve('.'),stdio:['pipe','pipe','pipe']});
 let requestId=0;const pending=new Map();
 createInterface({input:server.stdout}).on('line',line=>{const r=JSON.parse(line);pending.get(r.id)?.(r);pending.delete(r.id);});
 server.stderr.on('data',data=>process.stderr.write(data));
 let browser;try{browser=await chromium.launch({executablePath:'/opt/meta-chromium/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-crash-reporter','--disable-crashpad-for-testing','--no-zygote','--single-process','--hatch-webgl-allowed-domains-file='+policy,'--hatch-webgl-allowed-domains-sha256='+sha]});}catch(error){server.kill();throw error;}
 const context=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
 // No sockets are opened: local page requests use the starter server's stdio mode.
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.hostname!=='localhost')throw new Error('Unexpected network request '+url);
  const response=await new Promise(ok=>{const id=++requestId;pending.set(id,ok);server.stdin.write(JSON.stringify({id,path:url.pathname+url.search})+'\n');});
  await route.fulfill({status:response.status,contentType:response.contentType,body:Buffer.from(response.body,'base64')});
 });
 const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
 return {page,errors,async close(){await browser.close();server.kill();}};
}
