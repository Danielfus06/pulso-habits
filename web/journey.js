(function(root,factory){
  const api=factory(typeof module==='object'?require('./core.js'):root.PulsoCore);
  if(typeof module==='object')module.exports=api;else root.PulsoJourney=api;
})(globalThis,function(C){
  const text=(v,n=160)=>typeof v==='string'?v.trim().slice(0,n):'';
  const date=v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && C.day(new Date(v+'T12:00:00'))===v;
  const list=v=>Array.isArray(v)?v:[];
  function ensure(s){
    const raw=s.journey && typeof s.journey==='object'?s.journey:{};
    const today=C.day(), ids=new Set();
    s.journey={
      alternative:text(raw.alternative)||'Dejar el móvil y dar un paseo corto.',
      purpose:text(raw.purpose,80)||'Leer',
      challenges:list(raw.challenges).filter(x=>x && text(x.id) && !ids.has(x.id) && ids.add(x.id) && text(x.name,80) && date(x.start) && [7,14,30].includes(x.days)).slice(0,100).map(x=>({id:text(x.id),name:text(x.name,80),why:text(x.why),start:x.start,days:x.days,logs:[...new Set(list(x.logs).filter(d=>date(d)&&d>=x.start&&d<=C.shiftDay(x.start,x.days-1)&&d<=today))]})),
      allocations:list(raw.allocations).filter(x=>x && text(x.id) && date(x.day) && x.day<=today && text(x.activity,80) && Number.isInteger(x.minutes)&&x.minutes>0&&x.minutes<=1440).slice(-2000).map(x=>({id:text(x.id),day:x.day,activity:text(x.activity,80),minutes:x.minutes})),
      supportCount:Math.max(0,Math.floor(Number(raw.supportCount)||0)),
      active:raw.active && Number.isFinite(raw.active.deadline) && raw.active.deadline<=Date.now()+60000 && text(raw.active.phrase,500)?{deadline:raw.active.deadline,phrase:text(raw.active.phrase,500),reason:text(raw.active.reason,300),alternative:text(raw.active.alternative),name:text(raw.active.name,80)}:null
    };
    return s.journey;
  }
  function available(s,day=C.day(),now=Date.now()){
    const earned=Math.floor(C.focusMilliseconds(s.focusSessions,day,now)/60000);
    const used=s.journey.allocations.filter(x=>x.day===day).reduce((n,x)=>n+x.minutes,0);
    return {earned,used,remaining:Math.max(0,earned-used)};
  }
  function allocate(s,activity,minutes,now=Date.now()){
    const day=C.day(new Date(now));
    if(!text(activity,80)||!Number.isInteger(minutes)||minutes<1||minutes>available(s,day,now).remaining)return false;
    s.journey.allocations.push({id:crypto.randomUUID(),day,activity:text(activity,80),minutes});return true;
  }
  function challengeStatus(item,today=C.day()){
    const end=C.shiftDay(item.start,item.days-1), done=item.logs.includes(today);
    return {end,done,active:today>=item.start&&today<=end,completed:item.logs.length,percent:Math.round(item.logs.length/item.days*100)};
  }
  function toggleChallenge(item,today=C.day()){
    if(!challengeStatus(item,today).active)return false;
    item.logs=item.logs.includes(today)?item.logs.filter(x=>x!==today):[...item.logs,today];return true;
  }
  function week(s,end=C.day(),now=Date.now()){
    const dates=Array.from({length:7},(_,i)=>C.shiftDay(end,i-6));
    return {dates,habits:dates.reduce((sum,d)=>sum+s.habits.filter(h=>h.logs.includes(d)).length,0),
      focus:dates.reduce((sum,d)=>sum+C.focusMilliseconds(s.focusSessions,d,now)/60000,0),
      socialDays:dates.filter(d=>s.usage[d] && ['manual','android'].includes(s.usage[d].source)),
      social:dates.reduce((sum,d)=>sum+(s.usage[d] && ['manual','android'].includes(s.usage[d].source)?C.usageBreakdown(s.usage[d]).social:0),0),
      activeDays:dates.filter(d=>s.habits.some(h=>h.logs.includes(d))).length};
  }
  return {ensure,available,allocate,challengeStatus,toggleChallenge,week};
});
