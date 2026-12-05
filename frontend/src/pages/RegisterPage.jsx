import { ArrowRight, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthProvider'

export default function RegisterPage() {
  const [form,setForm]=useState({display_name:'',email:'',password:''})
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const { register } = useAuth(); const navigate=useNavigate()
  const change=e=>setForm({...form,[e.target.name]:e.target.value})
  const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{await register(form);navigate('/moods')}catch(err){const data=err.data||{};setError(data.email?.[0]||data.password?.[0]||err.message)}finally{setBusy(false)}}
  return <div className="auth-page page-dark"><div className="auth-card"><span className="auth-icon"><UserPlus/></span><span className="eyebrow">START TRACKING</span><h1>Build a watch history worth remembering.</h1><p>Your account stores progress, ratings, favorites and AI conversations.</p><form onSubmit={submit} className="auth-form"><label>Display name<input name="display_name" value={form.display_name} onChange={change} placeholder="Jae"/></label><label>Email<input name="email" type="email" value={form.email} onChange={change} required/></label><label>Password<input name="password" type="password" value={form.password} onChange={change} minLength="8" required/><small>Use at least 8 characters. Django password validation also applies.</small></label>{error&&<span className="form-error">{error}</span>}<button className="button button-primary button-large" disabled={busy}>{busy?'Creating…':'Create account'} <ArrowRight size={17}/></button></form><p className="auth-switch">Already tracking? <Link to="/login">Sign in</Link></p></div></div>
}
