'use client'
import {Action,Load,date,Form,api} from './api'
export function Visits({role}:{role:string}){
return <><h2 id="appointments">Appointments</h2><Load path="appointments">{list=><><div className="row">{['Pending','Confirmed','In-Progress','Completed','Cancelled'].map(status=><small key={status}>{status} · {list.filter((b:any)=>b.status===status).length}</small>)}</div>
{list.map((b:any)=><details className="card" key={b.id}><summary>{date(b.start)} · {role==='operator'?b.patientName:b.doctorName} <small>{b.status}</small></summary><div className="stack mt-5"><p>{b.patientName} · {b.doctorName} · {b.mode} · {b.clinic} · ৳{b.amount}</p>{b.symptoms&&<p>Symptoms · {b.symptoms}</p>}
{b.status==='Pending'&&role==='user'&&<><Form label="Retry payment" submit={async()=>location.assign((await api('pay/'+b.id,{})).url)}/><Action path={'appointments/'+b.id} data={{}} label="Cancel appointment"/></>}
{role==='operator'&&b.status==='Confirmed'&&<Action label="Mark present and begin visit" path={'appointments/'+b.id} data={{status:'In-Progress'}}/>}
{role==='operator'&&b.status==='In-Progress'&&<Form label="Complete visit" submit={d=>api('appointments/'+b.id,{...d,status:'Completed'})}><label>Notes<textarea name="notes" required/></label><label>Prescription<textarea name="prescription"/></label></Form>}
{b.status==='Completed'&&role!=='admin'&&<><p>Notes · {b.notes}</p><p>Prescription · {b.prescription}</p><a href={'/api/pdf/notes/'+b.id}>Download consultation PDF</a></>}</div></details>)}</>}</Load>
{role!=='operator'&&<><h2>Payment history</h2><Load path="payments">{list=>list.map((p:any)=><div className="card" key={p.id}>{p.id} · ৳{p.amount} · {p.status} {p.status==='Verified'&&role==='user'&&<a href={'/api/pdf/invoice/'+p.id}>Download receipt</a>}</div>)}</Load></>}</>}
