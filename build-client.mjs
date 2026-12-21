
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=process.cwd(), dir=fs.mkdtempSync(path.join(os.tmpdir(),'wtf-build-'));
const get=f=>fs.readFileSync(path.join(root,f),'utf8');
const exe=process.env.ESBUILD_BIN??path.join(root,'node_modules','.bin',process.platform==='win32'?'esbuild.cmd':'esbuild');
const write=(f,data)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,data);};
try {
  for(const e of fs.readdirSync(path.join(root,'src'),{recursive:true,withFileTypes:true})){
    if(!e.isFile()||!e.name.endsWith('.js'))continue;
    const f=path.relative(root,path.join(e.parentPath,e.name)).replaceAll('\\','/');
    const s=get(f).replaceAll('import.meta.url',()=>'(new URL("../../'+f+'",import.meta.url).href)').replace(/((?:from\s*|import\s*\(\s*|import\s*)["'](?:\.{1,2}\/)[^"'?]*\.js)\?[^"']+(?=["'])/g,'$1');
    write(path.join(dir,f),s);
  }
  const out=path.join(dir,'client.js');
  execFileSync(exe,[path.join(dir,'src/app/main.js'),'--bundle','--format=esm','--platform=browser','--target=es2022','--minify','--outfile='+out],{stdio:'inherit',shell:process.platform==='win32'&&exe.endsWith('.cmd')});
  const data=fs.readFileSync(out),hash=createHash('sha256').update(data).digest('hex').slice(0,12);
  const html=get('index.html'),matches=[...new Set(html.match(/wildgrid\.[a-f0-9]{12}\.js/g))];
  if(matches.length!==1)throw new Error('Index does not have a single active bundle');
  const name='wildgrid.'+hash+'.js';
  write(path.join(root,'assets/client',name),data);
  write(path.join(root,'index.html'),html.replaceAll(matches[0],name));
  if(matches[0]!==name)fs.rmSync(path.join(root,'assets/client',matches[0]),{force:true});
  console.log(name);
} finally {fs.rmSync(dir,{recursive:true,force:true});}

