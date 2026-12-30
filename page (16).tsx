"use client";
import {useEffect,useRef,useState} from 'react';
import Shell from '@/components/Shell';
const fmt=(b:number)=>b>1073741824?(b/1073741824).toFixed(2)+' GiB':b>1048576?(b/1048576).toFixed(2)+' MiB':(b/1024).toFixed(2)+' KiB';
const strip=(s:string)=>s.replace(/\u001b\[[0-9;?]*[a-zA-Z]/g,'').replace(/\r/g,'');
function Spark(p:{d:number[];max:number}){const w=300,h=110;const m=Math.max(p.max,1);const pts=p.d.map((v,i)=>((i/Math.max(p.d.length-1,1))*w)+','+(h-(Math.min(v,m)/m)*(h-8)-4)).join(' ');
 return <svg viewBox={'0 0 '+w+' '+h} preserveAspectRatio="none"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d97757" stopOpacity=".45"/><stop offset="1" stopColor="#d97757" stopOpacity="0"/></linearGradient></defs>{p.d.length>1&&<g><polygon points={'0,'+h+' '+pts+' '+w+','+h} fill="url(#gg)"/><polyline points={pts} fill="none" stroke="#eca583" strokeWidth="2"/></g>}</svg>}
export default function ServerPage({params}:{params:{id:string}}){
 const [lines,setLines]=useState<string[]>([]);const [cmd,setCmd]=useState('');const [err,setErr]=useState('');const [st,setSt]=useState<any>({});const [cpu,setCpu]=useState<number[]>([]);const [mem,setMem]=useState<number[]>([]);const [net,setNet]=useState<number[]>([]);const [state,setState]=useState('offline');const [info,setInfo]=useState<any>(null);
 const ws=useRef<WebSocket|null>(null);const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{fetch('/api/servers').then(r=>r.json()).then(l=>{if(Array.isArray(l))setInfo(l.find((s:any)=>s.uuid===params.id))}).catch(()=>{})},[params.id]);
 useEffect(()=>{let dead=false;let sock:WebSocket|null=null;let retry:any;
  async function token(){const r=await fetch('/api/servers/'+params.id+'/websocket');const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not get console access');return d.data}
  async function connect(){try{const d=await token();setErr('');sock=new WebSocket(d.socket);ws.current=sock;
   sock.onopen=()=>sock&&sock.send(JSON.stringify({event:'auth',args:[d.token]}));
   sock.onmessage=async(m)=>{let p:any;try{p=JSON.parse(m.data)}catch{return}const a=p.args||[];
    if(p.event==='auth success'){sock&&sock.send(JSON.stringify({event:'send logs',args:[null]}));sock&&sock.send(JSON.stringify({event:'send stats',args:[null]}))}
    else if(p.event==='console output')setLines(x=>x.slice(-400).concat(strip(String(a[0]))+'\n'))
    else if(p.event==='status')setState(a[0])
    else if(p.event==='stats'){try{const s=JSON.parse(a[0]);setSt(s);setCpu(x=>x.slice(-40).concat(s.cpu_absolute));setMem(x=>x.slice(-40).concat(s.memory_bytes));setNet(x=>x.slice(-40).concat((s.network&&s.network.rx_bytes)||0))}catch{}}
    else if(p.event==='token expiring'||p.event==='token expired'){try{const n=await token();sock&&sock.send(JSON.stringify({event:'auth',args:[n.token]}))}catch{}}
    else if(p.event==='daemon error'||p.event==='jwt error')setErr(String(a[0]))};
   sock.onclose=()=>{if(!dead)retry=setTimeout(connect,3000)};sock.onerror=()=>{setErr('Console connection failed. In Wings config.yml set allowed_origins to include this site, then restart Wings.')}}
   catch(e:any){setErr(e.message);if(!dead)retry=setTimeout(connect,8000)}}
  connect();return()=>{dead=true;clearTimeout(retry);sock&&sock.close()}},[params.id]);
 useEffect(()=>{if(box.current)box.current.scrollTop=box.current.scrollHeight},[lines]);
 const send=(e:any)=>{e.preventDefault();if(!cmd.trim())return;ws.current&&ws.current.send(JSON.stringify({event:'send command',args:[cmd]}));setCmd('')};
 const power=(s:string)=>ws.current&&ws.current.send(JSON.stringify({event:'set state',args:[s]}));
 const up=Math.floor((st.uptime||0)/1000);const limit=st.memory_limit_bytes||1;
 return <Shell active="overview">
  <div className="smtabs"><a className="on">Console</a><a href="/dashboard">← All servers</a></div>
  <div className="sm-top"><h1><i style={{background:state==='running'?'#86c49a':state==='starting'?'#e3ad5f':'#e0705f'}}/>{info?info.name:'Server'}<span className="pill ok" style={{marginLeft:6,textTransform:'capitalize'}}>{state}</span></h1><div className="pw"><button className="st" title="Start" onClick={()=>power('start')}>▶</button><button className="rs2" title="Restart" onClick={()=>power('restart')}>↻</button><button className="sp" title="Stop" onClick={()=>power('stop')}>■</button></div></div>
  {err&&<div className="g" style={{padding:14,marginBottom:14,color:'#e0705f'}}>{err}</div>}
  <div className="sm-grid"><div className="term"><div className="bd" ref={box}>{lines.length?lines.join(''):'Connecting to console…'}</div><form className="cmd" onSubmit={send}><span>»</span><input value={cmd} onChange={e=>setCmd(e.target.value)} placeholder="Type a command…"/></form></div>
   <div className="g stats"><div className="it"><small>Uptime</small><b>{Math.floor(up/3600)}h {Math.floor(up%3600/60)}m {up%60}s</b></div><div className="it"><small>CPU Load</small><b>{(st.cpu_absolute||0).toFixed(2)}%</b></div><div className="it"><small>Memory</small><b>{fmt(st.memory_bytes||0)}</b><div className="mt"><i style={{width:Math.min(100,((st.memory_bytes||0)/limit)*100)+'%'}}/></div></div><div className="it"><small>Disk</small><b>{fmt(st.disk_bytes||0)}</b></div><div className="it"><small>Network in</small><b>{fmt((st.network&&st.network.rx_bytes)||0)}</b></div><div className="it"><small>Network out</small><b>{fmt((st.network&&st.network.tx_bytes)||0)}</b></div></div></div>
  <div className="charts"><div className="g ch"><h5>CPU Load<span>{(st.cpu_absolute||0).toFixed(1)}%</span></h5><Spark d={cpu} max={Math.max(100,...cpu)}/></div><div className="g ch"><h5>Memory<span>{fmt(st.memory_bytes||0)}</span></h5><Spark d={mem} max={limit}/></div><div className="g ch"><h5>Network<span>{fmt((st.network&&st.network.rx_bytes)||0)}</span></h5><Spark d={net} max={Math.max(1,...net)}/></div></div>
 </Shell>}
