import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join,resolve,dirname} from 'node:path';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const cli=resolve(process.env.KNOLO_MODULES||join(root,'node_modules'),'@knolo/cli/bin/knolo.mjs');
for(const name of ['ghostcue','sharedframe','framegrid','flashgap','hanbreak']){
  const base=join(root,'evidence',name);
  for(const op of ['verify','cite']){
    const actual=execFileSync(process.execPath,[cli,'receipt',op,base+'.json','--pack',join(root,'skills.v5')],{encoding:'utf8'});
    assert.deepEqual(JSON.parse(actual),JSON.parse(readFileSync(base+'.'+op+'.txt')));
  }
  console.log(name,'verify and cite matched');
}
