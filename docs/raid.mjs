/** Pure, deterministic RAID capacity model. Storage quantities are decimal bytes. */
export const LEVELS = Object.freeze(['0','1','5','6','10','50','60']);
export const LABELS = Object.freeze({'0':'Striping','1':'Two-way mirror','5':'Single parity','6':'Dual parity','10':'Striped mirrors','50':'Striped RAID 5 groups','60':'Striped RAID 6 groups'});
export function calculate({level, disks, spare=0, sizeTB, groups=2, diskIOPS=150, readPercent=70}) {
  if (!LEVELS.includes(level)) throw new RangeError('Select a supported RAID level.');
  if (!Number.isInteger(disks)||disks<2||disks>256||!Number.isInteger(spare)||spare<0||spare>=disks) throw new RangeError('Use 2–256 drives with fewer spares than installed drives.');
  if (!Number.isFinite(sizeTB)||sizeTB<=0||sizeTB>1000) throw new RangeError('Drive capacity must be greater than zero and at most 1,000 TB.');
  if (!Number.isFinite(diskIOPS)||diskIOPS<=0||diskIOPS>1e7||!Number.isFinite(readPercent)||readPercent<0||readPercent>100) throw new RangeError('Check IOPS and read percentage.');
  const active=disks-spare;
  let data, redundancy, groupCount=1, width=active, protection, penalty;
  switch (level) {
    case '0': data=active; if(active<2) throw new RangeError('RAID 0 needs at least 2 active drives.'); protection='None'; penalty=1; break;
    case '1': if(active!==2) throw new RangeError('This RAID 1 model requires exactly 2 active drives.'); data=1; protection='Any 1 active drive'; penalty=2; break;
    case '5': if(active<3) throw new RangeError('RAID 5 needs at least 3 active drives.'); data=active-1; protection='Any 1 active drive'; penalty=4; break;
    case '6': if(active<4) throw new RangeError('RAID 6 needs at least 4 active drives.'); data=active-2; protection='Any 2 active drives'; penalty=6; break;
    case '10': if(active<4||active%2) throw new RangeError('RAID 10 needs an even number of active drives (at least 4).'); data=active/2; groupCount=active/2; width=2; protection='1 per mirror pair'; penalty=2; break;
    case '50':
    case '60': {
      const parity=level==='50'?1:2;
      if(!Number.isInteger(groups)||groups<2||groups>32||active%groups!==0||active/groups<parity+2) throw new RangeError('Use equal-sized groups: at least 2 groups with '+(parity+2)+' active drives each.');
      groupCount=groups; width=active/groups; data=active-groups*parity; protection=parity+' per parity group'; penalty=parity===1?4:6; break;
    }
  }
  redundancy=active-data;
  const raw=disks*sizeTB, usable=data*sizeTB, spareTB=spare*sizeTB, redundancyTB=redundancy*sizeTB;
  const readFraction=readPercent/100;
  const estimatedIOPS=active*diskIOPS/(readFraction+(1-readFraction)*penalty);
  return {level,disks,active,spare,sizeTB,groups:groupCount,width,data,redundancy,raw,usable,spareTB,redundancyTB,efficiency:usable/raw*100,usableTiB:usable*1e12/2**40,protection,penalty,estimatedIOPS,readPercent,diskIOPS};
}
