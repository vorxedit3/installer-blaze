export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {appCreds,renewServer} from '@/lib/store';import {unsuspendServer} from '@/lib/pterodactyl';import {ownServer,fail} from '@/lib/auth';
export async function POST(_:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);const was=row.suspended;const renewAt=await renewServer(row.id);if(was){await unsuspendServer(await appCreds(row.nodeId),row.id)}return NextResponse.json({ok:true,renewAt})}catch(e:any){return fail(e)}}
