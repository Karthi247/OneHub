import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import PageBackButton from '../components/common/PageBackButton';

export default function CalendarPage(){
  const {showToast}=useToast(); const navigate=useNavigate(); const [items,setItems]=useState([]); const [loading,setLoading]=useState(true); const [view,setView]=useState('Month'); const [cursor,setCursor]=useState(()=>new Date()); const [selected,setSelected]=useState(null);
  const load=async()=>{try{setLoading(true);const res=await activityService.getActivities({category:'calendar',size:100,sort:'occurredAt,asc'});setItems(res?.data?.content||[]);}catch(e){showToast(e.message||'Could not load calendar updates','error');}finally{setLoading(false);}};
  const markRead=async(id,isRead,{automatic=false}={})=>{try{await activityService.markAsRead(id,isRead);setItems(prev=>prev.map(item=>item.id===id?{...item,read:isRead}:item));setSelected(prev=>prev?.id===id?{...prev,read:isRead}:prev);if(!automatic)showToast(`Marked as ${isRead?'read':'unread'}`,'success');}catch(e){showToast(e.message||'Could not update read status','error');}};
  useEffect(()=>{load();},[]);
  const range=useMemo(()=>{const start=new Date(cursor);start.setHours(0,0,0,0);if(view==='Month'){start.setDate(1);const end=new Date(start);end.setMonth(end.getMonth()+1);return [start,end];} if(view==='Week'){start.setDate(start.getDate()-start.getDay());const end=new Date(start);end.setDate(end.getDate()+7);return[start,end];}const end=new Date(start);end.setDate(end.getDate()+1);return[start,end];},[cursor,view]);
  const events=items.filter((item)=>{const d=new Date(item.occurredAt);return d>=range[0]&&d<range[1];});
  const move=(direction)=>setCursor((prev)=>{const next=new Date(prev);if(view==='Month')next.setMonth(next.getMonth()+direction);else next.setDate(next.getDate()+direction*(view==='Week'?7:1));return next;});
  return <div className="workspace-page"><PageBackButton/><header className="page-header"><div><h1 className="page-title"><CalendarDays size={21} color="var(--accent)"/>Calendar</h1><p className="page-subtitle">Your connected calendar activity, alongside the events OneHub has received.</p></div></header>
    <section className="card calendar-shell"><div className="calendar-toolbar"><button className="btn btn-secondary btn-sm" onClick={()=>setCursor(new Date())}>Today</button><button className="btn btn-ghost btn-icon" aria-label="Previous period" onClick={()=>move(-1)}><ChevronLeft size={18}/></button><button className="btn btn-ghost btn-icon" aria-label="Next period" onClick={()=>move(1)}><ChevronRight size={18}/></button><h2>{view==='Month'?cursor.toLocaleDateString(undefined,{month:'long',year:'numeric'}):view==='Week'?`${range[0].toLocaleDateString(undefined,{month:'short',day:'numeric'})} – ${new Date(range[1].getTime()-86400000).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}`:cursor.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</h2><div className="calendar-views">{['Month','Week','Day'].map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v}</button>)}</div></div>
      <div className="calendar-feed"><div className="calendar-feed-heading"><strong>{view} updates</strong><span>{events.length} items</span></div>{loading?<LoadingSkeleton count={4} height="66px"/>:events.length?events.map(item=><div className="calendar-event" key={item.id}><span className="calendar-event-date"><Clock3 size={14}/>{new Date(item.occurredAt).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</span><ActivityCard activity={item} onSelect={setSelected} onCreateTask={(update)=>navigate('/tasks',{state:{prefillTitle:update.title}})}/></div>):<EmptyState icon={CalendarDays} title="No calendar updates in this period" description="Connect Google Calendar to bring calendar activity into OneHub."/>}</div>
    </section><p className="workspace-note">The backend currently provides calendar-category activity updates, not event records or a calendar sync API. This view shows received updates rather than a full event grid.</p>
    <ActivityDetailDrawer activity={selected} isOpen={!!selected} onClose={()=>setSelected(null)} onToggleRead={markRead}/>
  </div>;
}
