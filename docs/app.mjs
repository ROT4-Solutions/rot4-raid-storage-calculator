import {calculate,LEVELS,LABELS} from './raid.mjs';
const $=id=>document.getElementById(id);
const num=id=>$(id).valueAsNumber;
const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
const tb=n=>fmt(n)+' TB';
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
let current=null;
function input(){return {level:$('level').value,disks:num('disks'),spare:num('spare'),sizeTB:num('size'),groups:num('groups'),diskIOPS:num('iops'),readPercent:num('reads')};}
function compare(config){
 const rows=LEVELS.map(level=>{
   const tr=node('tr'); if(level===config.level)tr.className='selected-row';
   tr.append(node('td','RAID '+level));
   try{const c=calculate({...config,level});tr.append(node('td',tb(c.usable)),node('td',fmt(c.efficiency)+'%'),node('td',c.protection),node('td',LABELS[level]));}
   catch{const td=node('td','Not compatible with drive/group count');td.colSpan=4;tr.append(td);}
   return tr;
 });
 $('comparison-body').replaceChildren(...rows);
}
function layout(c){
 const parts=[];
 for(let g=0;g<c.groups;g++){
   const group=node('div',undefined,'disk-group');
   const per=c.redundancy/c.groups;
   for(let i=0;i<c.width;i++){
     const parity=i>=c.width-per, d=node('div',parity?'R':'D','disk'+(parity?' parity':''));
     d.title=parity?'Redundancy capacity equivalent':'Data capacity equivalent';group.append(d);
   }
   parts.push(group);
 }
 if(c.spare){const group=node('div',undefined,'disk-group');for(let i=0;i<c.spare;i++){const d=node('div','S','disk spare');d.title='Hot spare';group.append(d);}parts.push(group);}
 $('disk-layout').replaceChildren(...parts);
 $('array-count').textContent=c.active+' active · '+c.spare+' spare';
 $('layout-note').textContent='D = data equivalent · R = redundancy equivalent · S = spare. Parity is distributed; diagram is a capacity illustration, not physical block placement.';
}
function update(){
 const config=input();$('group-field').hidden=!['50','60'].includes(config.level);
 $('read-value').textContent=config.readPercent+'%';
 compare(config);
 try{
   const c=calculate(config);current=c;$('results').hidden=false;$('error').hidden=true;$('download').disabled=false;
   $('usable').textContent=tb(c.usable);$('raw').textContent=tb(c.raw);$('tib').textContent=fmt(c.usableTiB)+' TiB (binary)';
   $('efficiency').textContent=fmt(c.efficiency)+'%';$('raid-badge').textContent='RAID '+c.level;
   $('usable-legend').textContent=tb(c.usable);$('redundancy').textContent=tb(c.redundancyTB);$('spare-capacity').textContent=tb(c.spareTB);
   const activePercent=(c.raw-c.spareTB)/c.raw*100;
   $('usable-progress').value=c.usable/(c.raw-c.spareTB)*100;
   $('usable-progress').style.flex='0 0 '+activePercent+'%';
   $('capacity-bar').style.background='var(--spare)';
   $('capacity-details').textContent=fmt(c.efficiency)+'% usable · '+fmt(c.redundancyTB/c.raw*100)+'% redundancy · '+fmt(c.spareTB/c.raw*100)+'% spare';
   $('tolerance').textContent=c.protection;$('estimated').textContent=fmt(Math.round(c.estimatedIOPS));$('penalty').textContent='Write penalty '+c.penalty+'× · '+fmt(c.readPercent)+'% reads';
   layout(c);
 }catch(e){current=null;$('results').hidden=true;$('download').disabled=true;$('error').hidden=false;$('error').textContent=e.message;}
}
$('config-form').addEventListener('input',e=>{
 if(e.target.id==='media'&&e.target.value!=='custom')$('iops').value=e.target.value;
 if(e.target.id==='iops')$('media').value='custom';
 update();
});
$('config-form').addEventListener('submit',e=>e.preventDefault());
$('reset').addEventListener('click',()=>{$('config-form').reset();update();});
$('download').addEventListener('click',()=>{
 if(!current)return;
 const report={calculator:'ROT4 RAID & Storage Calculator',version:'1.0.0',generated_at:new Date().toISOString(),...current,limitations:'Theoretical equal-size array model. Excludes filesystem, controller, metadata and rebuild overhead. IOPS are estimates, not benchmarks.'};
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'}));
 const a=node('a');a.href=url;a.download='ROT4-storage-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
update();
