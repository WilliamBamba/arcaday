import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const entry=process.env.MODE==='production'?'production':'generate';
const dir=mkdtempSync(join(tmpdir(),'escape-v2-'));
try {
 execFileSync(process.execPath,['node_modules/typescript/bin/tsc','--target','ES2022','--module','commonjs','--moduleResolution','node','--esModuleInterop','--skipLibCheck','--rootDir','.','--outDir',dir,`scripts/escape/v2/${entry}.ts`],{stdio:'inherit'});
 writeFileSync(join(dir,'package.json'),'{"type":"commonjs"}');
 const mod=createRequire(import.meta.url)(join(dir,`scripts/escape/v2/${entry}.js`));
 await (entry==='production'?mod.produce:mod.generate)();
} finally {rmSync(dir,{recursive:true,force:true});}
