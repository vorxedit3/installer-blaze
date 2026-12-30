import './globals.css';
import './premium.css';
import './dash.css';
import './wiz.css';
import './claude.css';
import './luxe.css';
import Fx from '@/components/Fx';
import type { Metadata } from 'next';
export const metadata: Metadata = { title:'BlazeNodes Hosting', description:'Premium Minecraft server hosting' };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}<Fx/></body></html>}
