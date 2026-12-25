import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const dir = mkdtempSync(join(tmpdir(),'arcaday-generator-'));
try {
  execFileSync(process.execPath,['node_modules/typescript/bin/tsc','--target','ES2022','--module','commonjs',
    '--moduleResolution','node','--esModuleInterop','--skipLibCheck','--rootDir','.', '--outDir',dir,'scripts/escape/generate.ts'],{stdio:'inherit'});
  writeFileSync(join(dir,'package.json'),'{"type":"commonjs"}');
  await createRequire(import.meta.url)(join(dir,'scripts/escape/generate.js')).generate();
} finally { rmSync(dir,{recursive:true,force:true}); }
