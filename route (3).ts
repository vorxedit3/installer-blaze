export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {clientCreds} from '@/lib/store';import {websocket} from '@/lib/pterodactyl';import {ownServer,fail} from '@/lib/auth';
export async function GET(_:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);return NextResponse.json(await websocket(await clientCreds(row.nodeId),row.uuid))}catch(e:any){return fail(e)}}
