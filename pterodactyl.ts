export type Creds={baseUrl:string;key:string};
async function call(c:Creds,path:string,init:RequestInit={}){
 const res=await fetch(c.baseUrl+path,{...init,headers:{Accept:'application/json','Content-Type':'application/json',Authorization:'Bearer '+c.key,...((init.headers as any)||{})},cache:'no-store'});
 const text=await res.text();let data:any={};try{data=text?JSON.parse(text):{}}catch{data={raw:text}}
 if(!res.ok){const e:any=new Error(data?.errors?.[0]?.detail||data?.error||('Pterodactyl returned '+res.status));e.status=res.status;e.code=data?.errors?.[0]?.code;throw e}
 return data;
}
export const testApp=(c:Creds)=>call(c,'/api/application/users?per_page=1');
export const testClient=(c:Creds)=>call(c,'/api/client');
export async function findUserByEmail(c:Creds,email:string){const d=await call(c,'/api/application/users?filter[email]='+encodeURIComponent(email));return d.data?.[0]?.attributes||null}
export async function createUser(c:Creds,u:{email:string;username:string;password:string}){
 try{const d=await call(c,'/api/application/users',{method:'POST',body:JSON.stringify({email:u.email,username:u.username,first_name:u.username,last_name:'User',password:u.password})});return d.attributes.id as number}
 catch(e:any){const ex=await findUserByEmail(c,u.email);if(ex)return ex.id as number;throw e}
}
export async function findEgg(c:Creds,eggMatch:string){
 const nests=await call(c,'/api/application/nests?include=eggs');
 for(const n of nests.data||[]){for(const e of (n.attributes.relationships?.eggs?.data||[])){if(new RegExp(eggMatch,'i').test(e.attributes.name)){const full=await call(c,'/api/application/nests/'+n.attributes.id+'/eggs/'+e.attributes.id+'?include=variables');return full.attributes}}}
 throw new Error('No egg matching "'+eggMatch+'" found. Import that egg in Pterodactyl first.');
}
async function freeAllocation(c:Creds){
 const nodes=await call(c,'/api/application/nodes');
 for(const n of nodes.data||[]){const a=await call(c,'/api/application/nodes/'+n.attributes.id+'/allocations?per_page=500');const free=(a.data||[]).find((x:any)=>!x.attributes.assigned);if(free)return free.attributes.id as number}
 throw new Error('No free allocation. Add port allocations to a node in Pterodactyl.');
}
export async function createGameServer(c:Creds,o:{userId:number;name:string;eggMatch:string;versionVar:string;version:string;limits:{memory:number;disk:number;cpu:number}}){
 const egg=await findEgg(c,o.eggMatch);const allocation=await freeAllocation(c);
 const env:any={};(egg.relationships?.variables?.data||[]).forEach((v:any)=>{env[v.attributes.env_variable]=v.attributes.default_value});
 env[o.versionVar]=o.version;
 const image=egg.docker_image||Object.values(egg.docker_images||{})[0];
 const body={name:o.name,user:o.userId,egg:egg.id,docker_image:image,startup:egg.startup,environment:env,limits:{memory:o.limits.memory,swap:0,disk:o.limits.disk,io:500,cpu:o.limits.cpu},feature_limits:{databases:0,allocations:1,backups:1},allocation:{default:allocation},start_on_completion:true};
 return call(c,'/api/application/servers',{method:'POST',body:JSON.stringify(body)});
}
export const getServer=(c:Creds,id:number)=>call(c,'/api/application/servers/'+id);
export const deleteServer=(c:Creds,id:number)=>call(c,'/api/application/servers/'+id+'/force',{method:'DELETE'});
export const suspendServer=(c:Creds,id:number)=>call(c,'/api/application/servers/'+id+'/suspend',{method:'POST'});
export const unsuspendServer=(c:Creds,id:number)=>call(c,'/api/application/servers/'+id+'/unsuspend',{method:'POST'});
export const power=(c:Creds,uuid:string,signal:string)=>call(c,'/api/client/servers/'+uuid+'/power',{method:'POST',body:JSON.stringify({signal})});
export const websocket=(c:Creds,uuid:string)=>call(c,'/api/client/servers/'+uuid+'/websocket');
export const resources=(c:Creds,uuid:string)=>call(c,'/api/client/servers/'+uuid+'/resources');
