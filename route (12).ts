export const dynamic='force-dynamic';
import {NextResponse} from 'next/server';import {getSettings,publicNodes} from '@/lib/store';
export async function GET(){const s=await getSettings();return NextResponse.json({siteName:s.siteName,discordUrl:s.discordUrl,free:s.free,games:s.games,nodes:await publicNodes()})}
