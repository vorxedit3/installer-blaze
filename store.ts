import fs from 'fs/promises';import path from 'path';import crypto from 'crypto';import {encrypt,decrypt} from './crypto';
const dir=process.env.DATA_DIR||path.join(process.cwd(),'.data');const file=path.join(dir,'store.json');
export type Software={id:string;name:string;logo?:string;eggMatch:string;versionVar:string;versions:string[]};
export type Game={id:string;name:string;logo?:string;softwares:Software[]};
export type Settings={siteName:string;discordUrl:string;free:{memory:number;disk:number;cpu:number;maxMemory:number;maxDisk:number;maxCpu:number;maxServers:number};games:Game[]};
export type User={id:string;email:string;username:string;hash:string;isAdmin:boolean;createdAt:string;ptero:Record<string,number>};
type KeyRow={id:string;label:string;baseUrl:string;secret:string;clientSecret?:string;isDefault?:boolean;logo?:string;location?:string};
export type ServerRow={id:number;uuid:string;name:string;ownerId:string;nodeId:string;software?:string;renewAt:string;suspended?:boolean};
type Store={keys:KeyRow[];users:User[];servers:ServerRow[];settings:Settings};
const TEN_DAYS=10*24*60*60*1000;
const mc=(id:string,name:string,egg:string)=>({id,name,eggMatch:egg,versionVar:'MINECRAFT_VERSION',versions:['latest','1.21.4','1.21.1','1.20.6','1.20.4','1.19.4','1.18.2','1.16.5','1.12.2','1.8.8']});
export const defaultSettings:Settings={siteName:'BlazeNodes Hosting',discordUrl:'https://discord.gg/your-invite',
 free:{memory:1024,disk:10240,cpu:75,maxMemory:4096,maxDisk:20480,maxCpu:200,maxServers:2},
 games:[{id:'minecraft',name:'Minecraft: Java',softwares:[mc('paper','Paper','paper'),mc('purpur','Purpur','purpur'),mc('fabric','Fabric','fabric'),mc('forge','Forge','forge'),mc('vanilla','Vanilla','vanilla')]},
 {id:'bedrock',name:'Minecraft: Bedrock',softwares:[{id:'bds',name:'Bedrock Dedicated',eggMatch:'bedrock',versionVar:'BEDROCK_VERSION',versions:['latest']}]}]};
async function read():Promise<Store>{try{const d=JSON.parse(await fs.readFile(file,'utf8'));return {keys:d.keys||[],users:d.users||[],servers:d.servers||[],settings:{...defaultSettings,...(d.settings||{}),free:{...defaultSettings.free,...((d.settings||{}).free||{})}}}}catch{return {keys:[],users:[],servers:[],settings:defaultSettings}}}
let lock:Promise<any>=Promise.resolve();
async function write(s:Store){await fs.mkdir(dir,{recursive:true});const tmp=file+'.tmp';await fs.writeFile(tmp,JSON.stringify(s,null,2));await fs.rename(tmp,file)}
async function tx<T>(fn:(s:Store)=>T|Promise<T>):Promise<T>{const run=lock.then(async()=>{const s=await read();const r=await fn(s);await write(s);return r});lock=run.catch(()=>{});return run}
const MAX_LOGO=10*1024*1024;
function checkLogo(l?:string){if(l&&l.length>MAX_LOGO*1.4)throw new Error('Logo must be under 10 MB');return l}
export async function getSettings(){return (await read()).settings}
export async function saveSettings(p:Partial<Settings>){return tx(s=>{const n={...s.settings,...p};(n.games||[]).forEach(g=>{checkLogo(g.logo);g.softwares.forEach(x=>checkLogo(x.logo))});s.settings=n;return n})}
export async function listKeys(){const s=await read();return s.keys.map(k=>({id:k.id,label:k.label,baseUrl:k.baseUrl,isDefault:!!k.isDefault,logo:k.logo,location:k.location,hasClientKey:!!k.clientSecret,secret:'••••'+decrypt(k.secret).slice(-6)}))}
export async function publicNodes(){const s=await read();return s.keys.map(k=>({id:k.id,label:k.label,logo:k.logo,location:k.location,isDefault:!!k.isDefault}))}
export async function addKey(label:string,baseUrl:string,secret:string,clientKey?:string,logo?:string,location?:string){return tx(s=>{const row:KeyRow={id:crypto.randomUUID(),label,baseUrl:baseUrl.replace(/\/+$/,''),secret:encrypt(secret),clientSecret:clientKey?encrypt(clientKey):undefined,isDefault:s.keys.length===0,logo:checkLogo(logo),location};s.keys.push(row);return row.id})}
export async function updateKey(id:string,p:{label?:string;logo?:string;location?:string;isDefault?:boolean;clientKey?:string}){return tx(s=>{const k=s.keys.find(x=>x.id===id);if(!k)throw new Error('Node not found');if(p.label)k.label=p.label;if(p.logo!==undefined)k.logo=checkLogo(p.logo);if(p.location!==undefined)k.location=p.location;if(p.clientKey)k.clientSecret=encrypt(p.clientKey);if(p.isDefault){s.keys.forEach(x=>{x.isDefault=false});k.isDefault=true}})}
export async function removeKey(id:string){return tx(s=>{s.keys=s.keys.filter(k=>k.id!==id);if(s.keys.length&&!s.keys.some(k=>k.isDefault))s.keys[0].isDefault=true})}
export async function appCreds(id?:string){const s=await read();const row=(id&&s.keys.find(k=>k.id===id))||s.keys.find(k=>k.isDefault)||s.keys[0];if(!row)throw new Error('No Pterodactyl node configured. Open Admin → Nodes and add your panel URL and API key.');return {id:row.id,label:row.label,baseUrl:row.baseUrl,key:decrypt(row.secret)}}
export async function clientCreds(id?:string){const s=await read();const row=(id&&s.keys.find(k=>k.id===id))||s.keys.find(k=>k.isDefault)||s.keys[0];if(!row)throw new Error('No Pterodactyl node configured.');if(!row.clientSecret)throw new Error('This node has no Client API key. Add one in Admin → Nodes (use a root admin account key).');return {id:row.id,baseUrl:row.baseUrl,key:decrypt(row.clientSecret)}}
export async function hasClientKey(id:string){const s=await read();return !!s.keys.find(k=>k.id===id)?.clientSecret}
export async function countUsers(){return (await read()).users.length}
export async function addUser(u:{email:string;username:string;hash:string}){return tx(s=>{if(s.users.some(x=>x.email.toLowerCase()===u.email.toLowerCase()))throw new Error('Email already registered');if(s.users.some(x=>x.username.toLowerCase()===u.username.toLowerCase()))throw new Error('Username already taken');const user:User={id:crypto.randomUUID(),email:u.email,username:u.username,hash:u.hash,isAdmin:s.users.length===0,createdAt:new Date().toISOString(),ptero:{}};s.users.push(user);return user})}
export async function getUser(id:string){return (await read()).users.find(u=>u.id===id)||null}
export async function findUser(identifier:string){const q=identifier.toLowerCase();return (await read()).users.find(u=>u.email.toLowerCase()===q||u.username.toLowerCase()===q)||null}
export async function setPteroId(userId:string,nodeId:string,pid:number){return tx(s=>{const u=s.users.find(x=>x.id===userId);if(u){u.ptero=u.ptero||{};u.ptero[nodeId]=pid}})}
export async function saveServer(r:{id:number;uuid:string;name:string;ownerId:string;nodeId:string;software?:string}){return tx(s=>{s.servers.push({...r,renewAt:new Date(Date.now()+TEN_DAYS).toISOString(),suspended:false})})}
export async function serversOf(ownerId?:string){const s=await read();return ownerId?s.servers.filter(x=>x.ownerId===ownerId):s.servers}
export async function findServer(idOrUuid:string){const s=await read();return s.servers.find(x=>x.uuid===idOrUuid||String(x.id)===idOrUuid||x.uuid.startsWith(idOrUuid))||null}
export async function removeServer(id:number){return tx(s=>{s.servers=s.servers.filter(x=>x.id!==id)})}
export async function renewServer(id:number){return tx(s=>{const r=s.servers.find(x=>x.id===id);if(!r)throw new Error('Server not found');r.renewAt=new Date(Date.now()+TEN_DAYS).toISOString();r.suspended=false;return r.renewAt})}
export async function dueServers(){const s=await read();return s.servers.filter(x=>!x.suspended&&new Date(x.renewAt).getTime()<Date.now())}
export async function markSuspended(id:number){return tx(s=>{const r=s.servers.find(x=>x.id===id);if(r)r.suspended=true})}
