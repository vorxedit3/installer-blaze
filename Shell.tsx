"use client";
import {useEffect,useState} from 'react';
import Logo from './Logo';
export default function Shell(props:{active:string;title?:string;sub?:string;action?:any;adminOnly?:boolean;children:any}){
 const [me,setMe]=useState<any>(null);
 useEffect(()=>{fetch('/api/auth/me').then(async r=>{if(r.status===401){location.href='/login';return}setMe(await r.json())}).catch(()=>{})},[]);
 async function logout(){await fetch('/api/auth/logout',{method:'POST'});location.href='/'}
 if(!me)return <div className="app"><main className="main"/></div>;
 const L=(href:string,k:string,label:string,ic:string)=><a href={href} className={props.active===k?'on':''}><span>{ic}</span>{label}</a>;
 const blocked=props.adminOnly&&!me.isAdmin;
 return <div className="app"><aside className="side"><div className="brand"><Logo/></div><div className="grp">WORKSPACE</div>{L('/dashboard','overview','Servers','▦')}{L('/dashboard/create','create','New server','＋')}{me.isAdmin&&<div className="grp">ADMIN</div>}{me.isAdmin&&L('/admin','admin','Admin panel','⚙')}
  <div className="free"><b>{me.username}</b>{me.isAdmin?'Administrator':'Free plan · renew every 10 days'}<br/><a onClick={logout} style={{cursor:'pointer',color:'#ecA583',padding:0,display:'inline',fontSize:12}}>Log out</a></div></aside>
  <main className="main">{props.title&&<div className="top"><div><h1>{props.title}</h1>{props.sub&&<p>{props.sub}</p>}</div>{props.action}</div>}{blocked?<div className="gl panel">Admins only.</div>:props.children}</main></div>}
