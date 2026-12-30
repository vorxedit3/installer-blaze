export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {currentUser} from '@/lib/auth';
export async function GET(){const u=await currentUser();if(!u)return NextResponse.json({error:'Not logged in'},{status:401});return NextResponse.json({id:u.id,email:u.email,username:u.username,isAdmin:u.isAdmin})}
