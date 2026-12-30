export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {appCreds,removeServer} from '@/lib/store';import {deleteServer} from '@/lib/pterodactyl';import {ownServer,fail} from '@/lib/auth';
export async function DELETE(_:Request,{params}:{params:{id:string}}){try{const {row}=await ownServer(params.id);try{await deleteServer(await appCreds(row.nodeId),row.id)}catch(e:any){if(e.status!==404)throw e}await removeServer(row.id);return NextResponse.json({ok:true})}catch(e:any){return fail(e)}}
