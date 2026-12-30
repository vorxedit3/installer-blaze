export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {findUser} from '@/lib/store';import {checkPw,setSession,fail} from '@/lib/auth';
export async function POST(req:Request){try{const b=await req.json();const u=await findUser(String(b.identifier||'').trim());if(!u||!checkPw(String(b.password||''),u.hash))throw new Error('Wrong email/username or password');setSession(u.id);return NextResponse.json({id:u.id,isAdmin:u.isAdmin})}catch(e:any){return fail(e)}}
