"use client";
import {useState} from 'react';
export default function Page(){const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);
 async function submit(e:any){e.preventDefault();setBusy(true);setMsg('');const f=new FormData(e.currentTarget);
  const body:any='login'==='register'?{email:f.get('email'),username:f.get('username'),password:f.get('password')}:{identifier:f.get('identifier'),password:f.get('password')};
  try{const r=await fetch('/api/auth/'+'login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok){setMsg(d.error||'Something went wrong');setBusy(false);return}location.href=d.isAdmin?'/admin':'/dashboard'}catch(err:any){setMsg('Network error');setBusy(false)}}
 return <div><div className="Lnav"><div className="Lw"><a href="/" className="Lbrand"><img src="/logo.svg" alt=""/>BlazeNodes</a><a className="pv-btn" href={'login'==='register'?'/login':'/register'}>{'login'==='register'?'Log in':'Create account'}</a></div></div>
  <div className="auth-wrap"><form onSubmit={submit} className="auth-card g"><h1 className="serif" style={{fontWeight:400}}>{'login'==='register'?'Create your account':'Welcome back'}</h1><p>{'login'==='register'?'Get a free Minecraft server in under a minute.':'Log in to manage your servers.'}</p>
  {'login'==='register'?<><label>Email</label><input className="in" name="email" type="email" required/><label>Username</label><input className="in" name="username" required/></>:<><label>Email or username</label><input className="in" name="identifier" required/></>}
  <label>Password</label><input className="in" name="password" type="password" minLength={8} required/>
  <button className="pv-btn cta" disabled={busy} style={{width:'100%',marginTop:14,padding:14}}>{busy?'Please wait…':'login'==='register'?'Create account':'Log in'}</button>{msg&&<p style={{color:'#e0705f',marginTop:14}}>{msg}</p>}</form></div></div>}
