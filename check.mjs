// Exact half-open sampling. Inputs are milliseconds and a rational FPS.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export function span(a,b,p,q){
  const frame = t => Number((BigInt(t)*BigInt(p)+1000n*BigInt(q)-1n)/(1000n*BigInt(q)));
  return [frame(a),frame(b)];
}
function ms(s){
  const m=/^(\d{2}):([0-5]\d):([0-5]\d),(\d{3})$/.exec(s);
  if(!m) throw Error('Invalid SRT timestamp '+s);
  return ((+m[1]*60 + +m[2])*60 + +m[3])*1000 + +m[4];
}
export function audit(text,rate='25'){
  if(!/^[1-9]\d{0,6}(\/[1-9]\d{0,6})?$/.test(rate)) throw Error('Use integer FPS or P/Q');
  const [p,q=1]=rate.split('/').map(Number);
  if(p/q>1000) throw Error('Unsupported rate');
  const rows=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/).map((part,i)=>{
    const [id,t='',...lines]=part.split('\n');
    if(!/^\d+$/.test(id)||!lines.length) throw Error('Malformed block '+(i+1));
    const times=t.trim().split(/\s+-->\s+/);
    if(times.length!==2) throw Error('Malformed range in block '+(i+1));
    const [a,b]=times.map(ms);
    if(a>=b) throw Error('Nonpositive duration in block '+(i+1));
    const [start,end]=span(a,b,p,q);
    const flags=[];
    if(start===end) flags.push('ghostcue');
    for(let j=1;j<lines.length;j++){
      if(/^[，。！？）》”]/u.test(lines[j].trim())||/[（《“]$/u.test(lines[j-1].trim()))
        flags.push('hanbreak at line '+(j+1));
    }
    return {block:i+1,id,a,b,start,end,frames:end-start,flags};
  }).sort((x,y)=>x.a-y.a);
  let active=[],stop;
  for(const r of rows){
    active=active.filter(x=>x.b>r.a);
    for(const x of active){
      const common=Math.min(r.end,x.end)-r.start;
      r.flags.push((common>0?'sharedframe':'time-only')+' with block '+x.block);
    }
    active.push(r);
    if(!r.frames)continue;
    if(stop!==undefined && r.start===stop+1) r.flags.push('flashgap at frame '+stop);
    stop=Math.max(stop??0,r.end);
  }
  return rows;
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const file=process.argv[2]??new URL('./example.srt',import.meta.url);
  const rows=audit(readFileSync(file,'utf8'),process.argv[3]);
  if(process.argv.includes('--json'))console.log(JSON.stringify(rows,null,2));
  else console.table(rows.map(r=>({block:r.block,ms:r.a+'–'+r.b,first:r.start,stop:r.end,count:r.frames,review:r.flags.join(', ')})));
}
