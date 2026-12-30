export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {getSettings,saveSettings} from '@/lib/store';import {requireAdmin,fail} from '@/lib/auth';
export async function GET(){try{await requireAdmin();return NextResponse.json(await getSettings())}catch(e:any){return fail(e)}}
export async function PUT(req:Request){try{await requireAdmin();return NextResponse.json(await saveSettings(await req.json()))}catch(e:any){return fail(e)}}
