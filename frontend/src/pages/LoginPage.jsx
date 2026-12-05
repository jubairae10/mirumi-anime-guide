import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthProvider'

export default function LoginPage() {
  const [email,setEmail]=useState('demo@mirumi.local')
  const [password,setPassword]=useState('MirumiDemo!26')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const submit = async e => { e.preventDefault(); setBusy(true); setError(''); try { await login({email,password}); navigate(location.state?.from || '/library') } catch(err){setError(err.message)} finally{setBusy(false)} }
  return <div className="auth-page page-dark"><div className="auth-card"><span className="auth-icon"><LockKeyhole/></span><span className="eyebrow">WELCOME BACK</span><h1>Pick up where you left off.</h1><p>Sign in to sync your watch progress and use the AI Guide.</p><form onSubmit={submit} className="auth-form"><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<span className="form-error">{error}</span>}<button className="button button-primary button-large" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button></form><div className="demo-credentials"><strong>Local demo account</strong><span>demo@mirumi.local · MirumiDemo!26</span></div><p className="auth-switch">New here? <Link to="/register">Create an account</Link></p></div></div>
}
