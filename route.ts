export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import crypto from 'crypto';import {appCreds,clientCreds,hasClientKey,serversOf,getSettings,saveServer,setPteroId} from '@/lib/store';import {getServer,createGameServer,createUser,resources} from '@/lib/pterodactyl';import {requireUser,fail,HttpError} from '@/lib/auth';
export async function GET(){try{const user=await requireUser();const rows=await serversOf(user.isAdmin?undefined:user.id);
 const out=await Promise.all(rows.map(async r=>{try{const c=await appCreds(r.nodeId);const s:any=(await getServer(c,r.id)).attributes;let state:string|null=null;if(await hasClientKey(r.nodeId)){try{const cc=await clientCreds(r.nodeId);state=(await resources(cc,r.uuid)).attributes.current_state}catch{}}
  const daysLeft=Math.max(0,Math.ceil((new Date(r.renewAt).getTime()-Date.now())/86400000));
  return {id:r.id,uuid:r.uuid,name:r.name,software:r.software||'Minecraft',install:s.status,state,memory:s.limits.memory,disk:s.limits.disk,cpu:s.limits.cpu,renewAt:r.renewAt,daysLeft,suspended:!!r.suspended||!!s.suspended}}catch{return null}}));
 return NextResponse.json(out.filter(Boolean))}catch(e:any){return fail(e)}}
export async function POST(req:Request){try{const user=await requireUser();const b=await req.json();const st=await getSettings();const f=st.free;
 const name=String(b.name||'').trim().slice(0,40);if(!name)throw new Error('Give your server a name');
 if(!user.isAdmin){const mine=await serversOf(user.id);if(mine.length>=f.maxServers)throw new Error('You reached the limit of '+f.maxServers+' servers')}
 const game=st.games.find(g=>g.id===b.gameId);const sw=game?.softwares.find(x=>x.id===b.softwareId);if(!game||!sw)throw new Error('Choose a game and software');
 const version=sw.versions.includes(b.version)?b.version:sw.versions[0];
 const clamp=(v:any,d:number,min:number,max:number)=>Math.max(min,Math.min(Number(v)||d,max));
 const limits=user.isAdmin?{memory:clamp(b.memory,f.memory,128,1000000),disk:clamp(b.disk,f.disk,512,10000000),cpu:clamp(b.cpu,f.cpu,10,10000)}:{memory:clamp(b.memory,f.memory,256,f.maxMemory),disk:clamp(b.disk,f.disk,1024,f.maxDisk),cpu:clamp(b.cpu,f.cpu,25,f.maxCpu)};
 const c=await appCreds(b.nodeId);let pid=user.ptero?.[c.id];
 if(!pid){pid=await createUser(c,{email:user.email,username:user.username,password:crypto.randomBytes(12).toString('base64url')+'aA1!'});await setPteroId(user.id,c.id,pid)}
 const created:any=await createGameServer(c,{userId:pid,name,eggMatch:sw.eggMatch,versionVar:sw.versionVar,version,limits});
 await saveServer({id:created.attributes.id,uuid:created.attributes.uuid,name,ownerId:user.id,nodeId:c.id,software:sw.name+' '+version});
 return NextResponse.json({id:created.attributes.id,uuid:created.attributes.uuid})}catch(e:any){return fail(e)}}
