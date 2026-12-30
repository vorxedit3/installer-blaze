import crypto from 'crypto';import {cookies} from 'next/headers';import {getUser,findServer} from './store';
export class HttpError extends Error{status:number;constructor(s:number,m:string){super(m);this.status=s}}
export const fail=(e:any)=>Response.json({error:e?.message||'Error'},{status:e?.status||400});
const secret=()=>process.env.ENCRYPTION_KEY||'dev-only-change-me';
const sign=(v:string)=>crypto.createHmac('sha256',secret()).update(v).digest('hex');
export function hashPw(pw:string){const salt=crypto.randomBytes(16).toString('hex');return salt+':'+crypto.scryptSync(pw,salt,64).toString('hex')}
export function checkPw(pw:string,h:string){const [salt,key]=h.split(':');if(!salt||!key)return false;const k=crypto.scryptSync(pw,salt,64);const b=Buffer.from(key,'hex');return k.length===b.length&&crypto.timingSafeEqual(k,b)}
export function setSession(uid:string){const exp=Date.now()+14*86400000;const v=uid+'.'+exp;cookies().set('bn_session',v+'.'+sign(v),{httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='1',path:'/',maxAge:14*86400})}
export function clearSession(){cookies().set('bn_session','',{path:'/',maxAge:0})}
export async function currentUser(){const t=cookies().get('bn_session')?.value;if(!t)return null;const p=t.split('.');if(p.length!==3)return null;const v=p[0]+'.'+p[1];const a=Buffer.from(p[2]);const b=Buffer.from(sign(v));if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;if(Number(p[1])<Date.now())return null;return getUser(p[0])}
export async function requireUser(){const u=await currentUser();if(!u)throw new HttpError(401,'Please log in');return u}
export async function requireAdmin(){const u=await requireUser();if(!u.isAdmin)throw new HttpError(403,'Admins only');return u}
export async function ownServer(idOrUuid:string){const user=await requireUser();const row=await findServer(idOrUuid);if(!row)throw new HttpError(404,'Server not found');if(!user.isAdmin&&row.ownerId!==user.id)throw new HttpError(403,'Not your server');return {user,row}}
