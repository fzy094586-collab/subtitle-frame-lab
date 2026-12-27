import {span,audit} from './check.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('./example.srt',import.meta.url),'utf8');
let n=0;
for(const [p,q] of [[24,1],[25,1],[30,1],[60,1],[24000,1001],[30000,1001],[60000,1001]]){
  for(let a=0;a<200;a++)for(let b=a+1;b<=a+100;b++){
    const seen=[];
    for(let k=0;k<20;k++){
      const t=k*1000*q;
      if(t>=a*p && t<b*p)seen.push(k);
    }
    const [lo,hi]=span(a,b,p,q);
    assert.equal(hi-lo,seen.length);
    if(seen.length) assert.equal(lo,seen[0]);
    n++;
  }
}
assert.deepEqual(span(1001000,1001001,30000,1001),[30000,30001]);
const a=audit(src);
assert.deepEqual(a.map(x=>x.flags),[['hanbreak at line 2'],['ghostcue'],['hanbreak at line 2','flashgap at frame 25'],['sharedframe with block 3']]);
assert.deepEqual(audit('\uFEFF'+src.replaceAll('\n','\r\n')),a);
assert.equal(audit(src,'24')[3].flags[0],'time-only with block 3');
assert.equal(audit(src,'60')[1].frames,1);
assert.ok(audit(src.replace('01,000','02,800'))[3].flags.includes('sharedframe with block 1'));
for(const invalid of ['',src.replace('01,000','00,000'),src.replace('01,000','60,000')])assert.throws(()=>audit(invalid));
assert.throws(()=>audit(src,'30/0'));
console.log(n,'intervals matched independent frame enumeration. All SRT fixture checks passed.');
