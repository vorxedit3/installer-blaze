export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {listKeys,addKey,removeKey,updateKey} from '@/lib/store';import {testApp,testClient} from '@/lib/pterodactyl';import {requireAdmin,fail} from '@/lib/auth';
export async function GET(){try{await requireAdmin();return NextResponse.json(await listKeys())}catch(e:any){return fail(e)}}
export async function POST(req:Request){try{await requireAdmin();const b=await req.json();if(!b.label||!b.baseUrl||!b.secret)throw new Error('Name, panel URL and application API key are required');const baseUrl=String(b.baseUrl).trim().replace(/\/+$/,'');
 try{await testApp({baseUrl,key:b.secret})}catch(e:any){throw new Error('Application key rejected: '+e.message+' (check URL and that the key has Users + Servers read/write)')}
 if(b.clientKey){try{await testClient({baseUrl,key:b.clientKey})}catch(e:any){throw new Error('Client key rejected: '+e.message)}}
 return NextResponse.json({id:await addKey(b.label,baseUrl,b.secret,b.clientKey||undefined,b.logo,b.location)})}catch(e:any){return fail(e)}}
export async function PATCH(req:Request){try{await requireAdmin();const {id,...p}=await req.json();await updateKey(id,p);return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
export async function DELETE(req:Request){try{await requireAdmin();const {id}=await req.json();await removeKey(id);return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
