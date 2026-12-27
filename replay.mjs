// Usage: node replay.mjs [new evidence directory]
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import assert from 'node:assert/strict';

const root = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(process.env.SCRATCH || tmpdir(), 'cue-'));
const out = resolve(process.argv[2] || join(tmp, 'evidence'));
mkdirSync(out);
const pin = JSON.parse(readFileSync(join(root,'pin.json')));
const config = join(tmp,'mcp.json'), auditDir = join(tmp,'audit');
const image = join(root,'skills.v5');
const bins = resolve(process.env.KNOLO_MODULES || join(root,'node_modules'),'@knolo');
const bin = (tool) => join(bins,tool,'bin',tool === 'cli' ? 'knolo.mjs' : 'knolo-mcp.mjs');
const cli = (...args) => execFileSync(process.execPath,[bin('cli'), ...args],{encoding:'utf8'});
writeFileSync(config,JSON.stringify({agentId:'editor',auditDir,mounts:[
  {id:'captions',path:image,...pin,policyPath:join(root,'policy.json'),agents:['editor'],principal:'box:reader'}
]}));
const questions = ['ghostcue','sharedframe','flashgap','framegrid','hanbreak'];
const rpc = (id,method,params) => JSON.stringify({jsonrpc:'2.0',id,method,params});
for (const query of questions) {
  const before = new Set(readdirSync(tmp).includes('audit') ? readdirSync(auditDir) : []);
  const input = [rpc(1,'initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'CueLab',version:'1.0.0'}}),
    rpc(undefined,'notifications/initialized',{}),
    rpc(2,'tools/call',{name:'knolo_search',arguments:{query,limit:1}})].join('\n')+'\n';
  const p = spawn(process.execPath,[bin('mcp'),'--config',config],{stdio:['pipe','pipe','inherit'],timeout:15000});
  const lines=createInterface({input:p.stdout});
  let response;
  try {
    const [start,ready,call]=input.split('\n');
    p.stdin.write(start+'\n');
    for await(const line of lines){
      const msg=JSON.parse(line);
      if(msg.id===1) p.stdin.write(ready+'\n'+call+'\n');
      if(msg.id===2){response=msg;break}
    }
  } finally {p.stdin.end();lines.close();}
  assert.ok(response?.result && !response.result.isError, JSON.stringify(response));
  const names = readdirSync(auditDir).filter(n=>n.endsWith('.json')&&!before.has(n));
  assert.equal(names.length,1);
  const file = join(out,query+'.json');
  cli('receipt','export',names[0].slice(0,-5),'--config',config,'--out',file,'--redact');
  const data = JSON.parse(readFileSync(file));
  assert.equal(data.queryResult?.hits?.length ?? data.receipt?.queryResult?.hits?.length ?? 0,1);
  const verify = cli('receipt','verify',file,'--pack',image);
  const cite = cli('receipt','cite',file,'--pack',image);
  writeFileSync(join(out,query+'.verify.txt'),verify);
  writeFileSync(join(out,query+'.cite.txt'),cite);
  console.log(query,verify.trim());
}
