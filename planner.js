(function(root){
const dayMS=86400000;
function dateKey(d){const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function parseDate(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function daysTo(a,b){return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/dayMS)}
function generate(tasks, start, maxHours, days=7){
 const startDate=typeof start==='string'?parseDate(start):new Date(start);
 const limit=Math.max(0.5,Math.min(12,Number(maxHours)||3));
 const active=tasks.filter(t=>!t.done).map(t=>({...t,left:Math.max(.5,Number(t.hours)||1)}));
 const plan=Array.from({length:days},(_,i)=>({date:dateKey(addDays(startDate,i)),slots:[],hours:0}));
 const last=plan[plan.length-1].date;
 const priority={High:3,Medium:2,Low:1};
 const sort=(a,b,day)=>{const urgency=t=>10/(Math.max(0,daysTo(parseDate(day),parseDate(t.due)))+1)+2*(priority[t.priority]||1);return urgency(b)-urgency(a)||a.due.localeCompare(b.due)||a.title.localeCompare(b.title)};
 for(const day of plan){
   let capacity=limit;
   while(capacity>=.499){
    const eligible=active.filter(t=>t.left>.001&&t.due>=day.date).sort((a,b)=>sort(a,b,day.date));
    if(!eligible.length)break;
    const t=eligible[0];const hrs=Math.min(capacity,t.left,1.5);
    let slot=day.slots.find(s=>s.id===t.id);
    if(slot)slot.hours+=hrs;else day.slots.push({id:t.id,title:t.title,courseId:t.courseId,hours:hrs});
    day.hours+=hrs;t.left-=hrs;capacity-=hrs;
   }
 }
 const conflicts=active.filter(t=>t.left>.001&&t.due<=last).map(t=>({id:t.id,title:t.title,due:t.due,remaining:Math.round(t.left*100)/100,overdue:t.due<dateKey(startDate)}));
 const pending=active.filter(t=>t.left>.001&&t.due>last).map(t=>({id:t.id,title:t.title,remaining:Math.round(t.left*100)/100}));
 return {plan,conflicts,pending,totalHours:plan.reduce((a,d)=>a+d.hours,0),totalCapacity:limit*days,scheduled:active.filter(t=>t.left<.001).length}
}
const api={dateKey,parseDate,addDays,daysTo,generate}; if(typeof module!=='undefined')module.exports=api;else root.Planner=api;
})(typeof globalThis!=='undefined'?globalThis:this);
