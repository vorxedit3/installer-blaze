export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {addUser} from '@/lib/store';import {hashPw,setSession,fail} from '@/lib/auth';
export async function POST(req:Request){try{const b=await req.json();const email=String(b.email||'').trim();const username=String(b.username||'').trim();const password=String(b.password||'');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw new Error('Enter a valid email');if(!/^[a-zA-Z0-9_]{3,20}$/.test(username))throw new Error('Username: 3-20 letters, numbers or underscore');if(password.length<8)throw new Error('Password must be at least 8 characters');
 const u=await addUser({email,username,hash:hashPw(password)});setSession(u.id);return NextResponse.json({id:u.id,isAdmin:u.isAdmin})}catch(e:any){return fail(e)}}
