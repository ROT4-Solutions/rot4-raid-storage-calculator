import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../docs/raid.mjs';
const base={disks:8,spare:0,sizeTB:4,groups:2,level:'6'};
for(const [level,disks,expected] of [['0',8,32],['1',2,4],['5',8,28],['6',8,24],['10',8,16],['50',8,24],['60',8,16]]){
 test('capacity RAID '+level,()=>{const c=calculate({...base,level,disks});assert.equal(c.usable,expected);assert.equal(c.raw,c.usable+c.redundancyTB+c.spareTB);});
}
test('spare capacity is excluded',()=>{const c=calculate({...base,disks:9,spare:1});assert.equal(c.usable,24);assert.equal(c.spareTB,4);assert.equal(c.efficiency,24/36*100);});
test('TiB conversion',()=>assert.equal(calculate(base).usableTiB,24e12/2**40));
test('RAID 10 odd count rejected',()=>assert.throws(()=>calculate({...base,level:'10',disks:7})));
test('RAID 50 unequal groups rejected',()=>assert.throws(()=>calculate({...base,level:'50',disks:7})));
test('RAID 60 group width rejected',()=>assert.throws(()=>calculate({...base,level:'60',disks:6})));
test('RAID 1 exact pair',()=>assert.throws(()=>calculate({...base,level:'1'})));
test('invalid capacity rejected',()=>assert.throws(()=>calculate({...base,sizeTB:NaN})));
test('invalid spares rejected',()=>assert.throws(()=>calculate({...base,spare:8})));
test('read-only IOPS',()=>assert.equal(calculate({...base,readPercent:100,diskIOPS:100}).estimatedIOPS,800));
test('write-only RAID 6 penalty',()=>assert.equal(calculate({...base,readPercent:0,diskIOPS:150}).estimatedIOPS,200));
test('drive count must be integer',()=>assert.throws(()=>calculate({...base,disks:8.5})));
test('mixed IOPS',()=>assert.ok(Math.abs(calculate({...base,readPercent:50,diskIOPS:100}).estimatedIOPS-800/3.5)<1e-10));
test('RAID 60 group fault model',()=>assert.equal(calculate({...base,level:'60'}).protection,'2 per parity group'));
