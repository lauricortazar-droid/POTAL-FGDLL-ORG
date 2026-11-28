import 'server-only';
import {PortalError,type PortalProfile} from './directory-store';
import {getRuntimeEnv} from './runtime-env';
import {GROUP_COLUMNS,CENTER_COLUMNS,PRIVATE_FIELDS,SIP_ROLES,SIP_ZONES,candidateMatches,type SipKind} from './sip-model';
type Row=Record<string,any>;
const db=()=>getRuntimeEnv().DB;
const table=(kind:SipKind)=>kind==='group'?'directory_groups':'rehabilitation_centers';
const columns=(kind:SipKind)=>kind==='group'?GROUP_COLUMNS:CENTER_COLUMNS;
const key=(kind:SipKind,id:number)=>`${kind}:${id}`;
const json=(s:unknown)=>JSON.parse(String(s||'{}'));
export function assertSip(p:PortalProfile){if(!p.active||!SIP_ROLES.includes(p.role))throw new PortalError('El padrón requiere un perfil institucional autorizado.',403);}
export function sipKind(value:unknown):SipKind{if(value!=='group'&&value!=='center')throw new PortalError('Tipo de ficha no válido.');return value;}
export function sipId(value:unknown){const n=Number(value);if(!Number.isSafeInteger(n)||n<0)throw new PortalError('Identificador no válido.');return n;}
export function canReviewSip(p:PortalProfile,kind:SipKind,zone:string){return p.active&&(p.role==='admin'||kind==='group'&&(p.role==='council'||p.role==='delegate'&&p.zone===zone));}
export async function entities(p:PortalProfile,kind:SipKind){
 assertSip(p);let where='1=1',params:unknown[]=[];
 if(kind==='group'){
  if(!['admin','council'].includes(p.role)){
   if(p.role==='delegate'){where='zone=?';params=[p.zone||''];}
   else{where='id=?';params=[p.role==='director'?-1:p.groupId??-1];}
  }
 }else if(p.role!=='admin'){where='id=? OR id IN (SELECT center_id FROM center_directors WHERE email=? AND active=1)';params=[p.centerId??-1,p.email];}
 const r=await db().prepare(`SELECT t.*,p.payload_json AS sip_payload,p.version AS sip_version FROM ${table(kind)} t LEFT JOIN sip_profiles p ON p.key=?||':'||t.id WHERE ${where} ORDER BY name,t.id`).bind(kind,...params).all<Row>();
 const items=[];for(const row of r.results??[]){
  const pr=row.sip_payload?{version:row.sip_version,payload_json:row.sip_payload}:null;
  items.push({kind,id:Number(row.id),version:Number(row.version),verifiedAt:row.verified_at,privateVersion:Number(pr?.version||0),values:Object.fromEntries(Object.entries(columns(kind)).map(([k,c])=>[k,String(row[c]??'')])),privateData:pr?json(pr.payload_json):{}});
 }return items;
}
async function entity(p:PortalProfile,kind:SipKind,id:number){const item=(await entities(p,kind)).find(x=>x.id===id);if(!item)throw new PortalError('No tienes acceso a esta ficha.',403);return item;}
function cleanObject(value:unknown,keys:string[]){
 if(!value||typeof value!=='object'||Array.isArray(value))throw new PortalError('Los campos de la ficha no son válidos.');
 const input=value as Row;if(Object.keys(input).some(k=>!keys.includes(k)))throw new PortalError('Se recibieron campos no autorizados.');
 const result:Record<string,string>={};for(const k of keys){const v=input[k]??'';if(typeof v!=='string'||v.length>1600)throw new PortalError('Un campo supera el tamaño permitido.');result[k]=v.trim();}return result;
}
export function validateSip(p:PortalProfile,kind:SipKind,values:unknown,privateData:unknown,complete=true){
 assertSip(p);const v=cleanObject(values,Object.keys(columns(kind))),priv=cleanObject(privateData||{},PRIVATE_FIELDS);
 if(kind==='group'&&v.zone&&!SIP_ZONES.slice(0,5).includes(v.zone))throw new PortalError('Selecciona una zona de grupos válida.');
 if(kind==='group'&&p.role==='delegate'&&v.zone!==p.zone)throw new PortalError('La ficha debe pertenecer a tu zona.',403);
 if(v.status&&!(kind==='group'?['active','suspended','closed']:['published','draft','archived']).includes(v.status))throw new PortalError('Estado operativo inválido.');
 if(complete){for(const k of kind==='group'?['name','zone','city','address','schedules','leaderName','status']:['name','state','city','address','responsibleName','status'])if(!v[k])throw new PortalError(`Completa el campo ${k}.`);}
 for(const k of ['mapsUrl','facebook','website'])if(v[k]){try{if(!['https:','http:'].includes(new URL(v[k]).protocol))throw Error();}catch{throw new PortalError('Escribe enlaces HTTP o HTTPS válidos.');}}
 for(const email of [v.email,priv.internalEmail])if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new PortalError('Escribe un correo válido.');
 for(const phone of [v.phone,v.whatsapp,priv.internalPhone])if(phone&&!/^\+?[\d\s()-]{7,24}$/.test(phone))throw new PortalError('Escribe un teléfono válido con lada.');
 for(const k of ['regularMembers','occasionalMembers','district'])if(priv[k]&&!/^\d{1,6}$/.test(priv[k]))throw new PortalError('Las cantidades deben ser enteros no negativos.');
 if(priv.postalCode&&!/^\d{5}$/.test(priv.postalCode))throw new PortalError('El código postal debe tener cinco dígitos.');
 if(priv.openedOn&&(!/^\d{4}-\d{2}-\d{2}$/.test(priv.openedOn)||Number.isNaN(Date.parse(priv.openedOn))))throw new PortalError('La fecha de apertura no es válida.');
 return {values:v,privateData:priv};
}
async function checkInput(p:PortalProfile,body:Row,complete:boolean){
 const kind=sipKind(body.kind),id=sipId(body.entityId||0);const current=id?await entity(p,kind,id):null;
 if(!id&&p.role==='director'&&kind==='group')throw new PortalError('Tu perfil gestiona centros.',403);
 const valid=validateSip(p,kind,body.values,body.privateData,complete);
 const version=sipId(body.version||0),privateVersion=sipId(body.privateVersion||0);
 if(current&&(version!==current.version||privateVersion!==current.privateVersion))throw new PortalError('La ficha cambió. Recarga y compara tu borrador antes de enviarlo.',409);
 if(!current&&(version||privateVersion))throw new PortalError('Versión incorrecta para un alta.');
 return {kind,id,current,version,privateVersion,...valid};
}
export async function saveDraft(p:PortalProfile,userId:string,body:Row){
 const v=await checkInput(p,body,false);const draftKey=`${userId}:${key(v.kind,v.id)}`,revision=sipId(body.draftRevision||0);
 const payload=JSON.stringify({...v,current:undefined,note:String(body.note||'').slice(0,1200),step:Math.min(7,sipId(body.step||0))});
 if(!revision){try{await db().prepare('INSERT INTO sip_drafts (key,owner_id,owner_email,kind,entity_id,payload_json) VALUES (?,?,?,?,?,?)').bind(draftKey,userId,p.email,v.kind,v.id||null,payload).run();}catch{throw new PortalError('Ya existe un borrador. Recarga para recuperar la última versión.',409);}}
 else{const r=await db().prepare('UPDATE sip_drafts SET payload_json=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE key=? AND owner_id=? AND revision=?').bind(payload,draftKey,userId,revision).run();if(!r.meta.changes)throw new PortalError('El borrador cambió en otro dispositivo. Recarga antes de guardar.',409);}
 return {revision:revision+1};
}
export async function submitSip(p:PortalProfile,userId:string,body:Row){
 if(body.attested!==true||body.publicAuthorized!==true)throw new PortalError('Confirma la revisión y la autorización de los datos públicos.');
 const v=await checkInput(p,body,true);const id=`SIP-${new Date().getUTCFullYear()}-${crypto.randomUUID().toUpperCase()}`;
 const zone=v.kind==='group'?v.values.zone:'Teocalli';
 const open=await db().prepare("SELECT id FROM sip_requests WHERE kind=? AND COALESCE(entity_id,0)=? AND owner_id=? AND status='pending'").bind(v.kind,v.id,userId).first();if(open)throw new PortalError('Ya tienes una solicitud pendiente para esta ficha.',409);
 await db().batch([
  db().prepare('INSERT INTO sip_requests (id,kind,entity_id,zone,name,owner_id,requester_email,requester_name,expected_version,private_version,proposed_json,private_json,original_json,requester_note,open_key) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,v.kind,v.id||null,zone,v.values.name,userId,p.email,p.name,v.version,v.privateVersion,JSON.stringify(v.values),JSON.stringify(v.privateData),JSON.stringify(v.current||{}),String(body.note||'').slice(0,1200),`${userId}:${key(v.kind,v.id)}`),
  db().prepare("INSERT INTO sip_events (request_id,actor_email,action,details_json) VALUES (?,?,'submitted',?)").bind(id,p.email,JSON.stringify({attested:true,publicAuthorized:true})),
  db().prepare('DELETE FROM sip_drafts WHERE key=? AND owner_id=?').bind(`${userId}:${key(v.kind,v.id)}`,userId),
 ]);
 // The admin inbox reads sip_requests directly: durable notification, even without email service.
 return {id,status:'pending'};
}
export async function listSip(p:PortalProfile,userId:string){
 assertSip(p);const [groups,centers]=await Promise.all([entities(p,'group'),entities(p,'center')]);
 const all=await db().prepare('SELECT * FROM sip_requests ORDER BY created_at DESC,id').all<Row>();
 const requests:Row[]=(all.results??[]).filter(r=>r.owner_id===userId||canReviewSip(p,r.kind,r.zone)).map(r=>({...r,canReview:canReviewSip(p,r.kind,r.zone)}));
 const drafts=await db().prepare('SELECT * FROM sip_drafts WHERE owner_id=? ORDER BY updated_at DESC').bind(userId).all<Row>();
 const byZone:Record<string,Row>={};
 for(const item of [...groups,...centers]){const zone=item.kind==='group'?item.values.zone:'Teocalli';const z=byZone[zone]??={zone,total:0,verified:0,pending:0,incomplete:0};z.total++;if(item.verifiedAt&&Date.parse(/Z$|[+-]\d\d:\d\d$/.test(String(item.verifiedAt))?String(item.verifiedAt):String(item.verifiedAt).replace(' ','T')+'Z')>Date.now()-180*86400000)z.verified++;if(!item.values.name||!item.values.city||!item.values.address||!(item.values.whatsapp||item.values.phone||item.values.email))z.incomplete++;if(requests.some(r=>r.kind===item.kind&&r.entity_id===item.id&&r.status==='pending'))z.pending++;}
 return {groups,centers,requests,drafts:drafts.results??[],compliance:Object.values(byZone),isAdmin:p.role==='admin',role:p.role,zone:p.zone};
}
export async function reviewSip(p:PortalProfile,body:Row){
 assertSip(p);const r=await db().prepare('SELECT * FROM sip_requests WHERE id=?').bind(String(body.id)).first<Row>();
 if(!r)throw new PortalError('Solicitud no encontrada.',404);
 if(!canReviewSip(p,r.kind,r.zone))throw new PortalError('No tienes permiso para resolver esta solicitud.',403);
 if(r.status!=='pending')throw new PortalError('Esta solicitud ya fue revisada.',409);
 if(!['approve','reject','request_changes'].includes(body.action))throw new PortalError('Resolución no válida.');
 const note=String(body.note||'').trim().slice(0,1200);if(body.action!=='approve'&&!note)throw new PortalError('Explica la resolución.');
 const v=json(r.proposed_json),priv=json(r.private_json),kind=sipKind(r.kind),t=table(kind),map=columns(kind);
 if(body.action==='approve'&&p.role==='delegate'){
  const orig=json(r.original_json).values||{};
  if(!r.entity_id||['name','zone','leaderName','status'].some(k=>v[k]!==orig[k]))throw new PortalError('Las altas y cambios de nombre, zona, responsable o estado requieren Consejo o Administración.',403);
 }
 if(body.action==='approve')validateSip(p,kind,v,priv,true);
 const token=crypto.randomUUID(),status=body.action==='approve'?'approved':body.action==='reject'?'rejected':'changes_requested';
 const statements=[];
 let condition="id=? AND status='pending'",args:unknown[]=[status,p.email,note,token,r.id];
 if(body.action==='approve'&&r.entity_id){condition+=` AND EXISTS (SELECT 1 FROM ${t} WHERE id=? AND version=?) AND COALESCE((SELECT version FROM sip_profiles WHERE key=?),0)=?`;args.push(r.entity_id,r.expected_version,key(kind,r.entity_id),r.private_version);}
 statements.push(db().prepare(`UPDATE sip_requests SET status=?,reviewer_email=?,review_note=?,review_token=?,open_key=NULL,updated_at=CURRENT_TIMESTAMP WHERE ${condition}`).bind(...args));
 if(body.action==='approve'){
  const keys=Object.keys(map);if(r.entity_id){
   statements.push(db().prepare(`UPDATE ${t} SET ${keys.map(k=>map[k]+'=?').join(',')},version=version+1,verified_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP,updated_by=? WHERE id=? AND EXISTS (SELECT 1 FROM sip_requests WHERE id=? AND review_token=?)`).bind(...keys.map(k=>v[k]),p.email,r.entity_id,r.id,token));
  }else{
   const duplicate=await db().prepare(`SELECT id FROM ${t} WHERE name=? COLLATE NOCASE AND city=? COLLATE NOCASE ${kind==='group'?'AND zone=?':''}`).bind(v.name,v.city,...(kind==='group'?[v.zone]:[])).first();if(duplicate)throw new PortalError('Ya existe una ficha con ese nombre y ciudad. Vincula o actualiza la existente.',409);
   statements.push(db().prepare(`INSERT INTO ${t} (${keys.map(k=>map[k]).join(',')},verified_at,updated_by) SELECT ${keys.map(()=>'?').join(',')},CURRENT_TIMESTAMP,? WHERE EXISTS (SELECT 1 FROM sip_requests WHERE id=? AND review_token=?)`).bind(...keys.map(k=>v[k]),p.email,r.id,token));
   statements.push(db().prepare(`UPDATE sip_requests SET entity_id=(SELECT id FROM ${t} WHERE name=? AND city=? ${kind==='group'?'AND zone=?':''} ORDER BY id DESC LIMIT 1) WHERE id=? AND review_token=?`).bind(v.name,v.city,...(kind==='group'?[v.zone]:[]),r.id,token));
  }
  statements.push(db().prepare(`INSERT INTO sip_profiles (key,kind,entity_id,payload_json,version) SELECT kind||':'||entity_id,kind,entity_id,?,1 FROM sip_requests WHERE id=? AND review_token=? ON CONFLICT(key) DO UPDATE SET payload_json=excluded.payload_json,version=sip_profiles.version+1,updated_at=CURRENT_TIMESTAMP`).bind(JSON.stringify(priv),r.id,token));
 }
 statements.push(db().prepare('INSERT INTO sip_events (request_id,actor_email,action,details_json) SELECT id,?,?,? FROM sip_requests WHERE id=? AND review_token=?').bind(p.email,status,JSON.stringify({note}),r.id,token));
 statements.push(db().prepare("INSERT INTO audit_log (actor_email,action,target_type,target_id,details_json) SELECT ?,?,'sip_request',id,? FROM sip_requests WHERE id=? AND review_token=?").bind(p.email,`sip_${status}`,JSON.stringify({kind}),r.id,token));
 const results=await db().batch(statements) as {meta:{changes:number}}[];
 if(!results[0]?.meta.changes)throw new PortalError('La ficha o la solicitud cambió. Recarga antes de resolver.',409);
 return {id:r.id,status};
}
export async function seedSipMaster(p:PortalProfile){
 assertSip(p);if(p.role!=='admin')throw new PortalError('La conciliación completa requiere Administración.',403);
 const env=getRuntimeEnv() as unknown as Record<string,any>;
 const count=Number(env.SIP_MASTER_PARTS||0);if(!count)return;
 const exists=await db().prepare("SELECT COUNT(*) n FROM sip_master WHERE source_hash=?").bind(String(env.SIP_MASTER_HASH)).first<{n:number}>();if(exists?.n===130)return;
 let b64='';for(let i=0;i<count;i++)b64+=env[`SIP_MASTER_${i}`]||'';
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const text=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 const payload=json(text);if(!Array.isArray(payload.rows)||payload.rows.length!==130)throw new PortalError('La base maestra no coincide con el lote autorizado.',503);
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');if(digest!==env.SIP_MASTER_HASH)throw new PortalError('La integridad de la base maestra no pudo verificarse.',503);
 const groups=await db().prepare('SELECT id,name,zone,city,version FROM directory_groups').all<Row>();const centers=await db().prepare('SELECT id,name,city,version FROM rehabilitation_centers').all<Row>();
 for(let i=0;i<payload.rows.length;i+=20){await db().batch(payload.rows.slice(i,i+20).map((row:Row)=>{const match=candidateMatches(row.record,groups.results??[],centers.results??[]);return db().prepare('INSERT OR IGNORE INTO sip_master (source_id,source_hash,payload_json,kind,match_status,candidates_json) VALUES (?,?,?,?,?,?)').bind(String(row.record.id_grupo),digest,JSON.stringify(row),match.kind,match.status,JSON.stringify(match.candidates));}));}
}
export async function masterRows(p:PortalProfile){await seedSipMaster(p);return (await db().prepare('SELECT * FROM sip_master ORDER BY source_id').all<Row>()).results??[];}
export async function linkMaster(p:PortalProfile,body:Row){
 assertSip(p);if(p.role!=='admin')throw new PortalError('Solo Administración puede conciliar la base maestra.',403);
 const r=await db().prepare('SELECT * FROM sip_master WHERE source_id=?').bind(String(body.sourceId)).first<Row>();if(!r)throw new PortalError('Registro no encontrado.',404);
 const note=String(body.note||'').trim().slice(0,1200);if(!note)throw new PortalError('Documenta el criterio de conciliación.');
 const kind=sipKind(body.kind),id=sipId(body.entityId||0);if(id)await entity(p,kind,id);
 if(!id&&body.action!=='exclude')throw new PortalError('Selecciona la ficha existente o prepara un alta para revisión.');
 await db().batch([
 db().prepare('UPDATE sip_master SET kind=?,entity_id=?,match_status=?,reviewed_by=?,review_note=?,updated_at=CURRENT_TIMESTAMP WHERE source_id=?').bind(kind,id||null,id?'linked':'excluded',p.email,note,r.source_id),
 db().prepare("INSERT INTO audit_log (actor_email,action,target_type,target_id,details_json) VALUES (?,'sip_master_reviewed','sip_master',?,?)").bind(p.email,r.source_id,JSON.stringify({previous:{kind:r.kind,entityId:r.entity_id,status:r.match_status},kind,entityId:id,note})),
 ]);return {ok:true};
}
