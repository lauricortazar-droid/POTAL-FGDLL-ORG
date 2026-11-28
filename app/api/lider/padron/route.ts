import {headers} from 'next/headers';
import {apiError,requireApiProfile,requireSameOrigin} from '../../../lib/portal-api';
import {PortalError} from '../../../lib/directory-store';
import {assertSip,listSip,saveDraft,submitSip,reviewSip,masterRows,linkMaster} from '../../../lib/sip-store';
import {csvRow} from '../../../lib/csv-export';
import {SIP_LABELS} from '../../../lib/sip-model';
export const dynamic='force-dynamic';
const noCache={'cache-control':'private, no-store','x-content-type-options':'nosniff'};
async function auth(){const {profile}=await requireApiProfile();assertSip(profile);const userId=(await headers()).get('oai-authenticated-user-id');if(!userId)throw new PortalError('Inicia sesión nuevamente con ChatGPT.',401);return {profile,userId};}
async function readBody(request:Request){const text=await request.text();if(text.length>64000)throw new PortalError('La solicitud supera el tamaño permitido.',413);try{const b=JSON.parse(text);if(!b||typeof b!=='object'||Array.isArray(b))throw Error();return b;}catch{throw new PortalError('Solicitud no válida.');}}
export async function GET(request:Request){try{
 const {profile,userId}=await auth(),url=new URL(request.url);
 if(url.searchParams.get('view')==='master')return Response.json({rows:await masterRows(profile)},{headers:noCache});
 const data=await listSip(profile,userId),format=url.searchParams.get('format');if(!format)return Response.json(data,{headers:noCache});
 if(!['csv','json','xlsx'].includes(format))throw new PortalError('Formato no válido.');
 const rows=[...data.groups,...data.centers].map(x=>({tipo:x.kind==='group'?'Grupo':'Centro',id_d1:x.id,version:x.version,ultima_verificacion:x.verifiedAt??'',...x.values,...x.privateData}));
 const filename=`padron-autorizado-${new Date().toISOString().slice(0,10)}.${format}`;
 const h={...noCache,'content-disposition':`attachment; filename="${filename}"`};
 if(format==='json')return new Response(JSON.stringify({exportedAt:new Date().toISOString(),records:rows,compliance:data.compliance},null,2),{headers:{...h,'content-type':'application/json; charset=utf-8'}});
 const keys=Array.from(new Set(rows.flatMap(Object.keys)));if(!keys.length)keys.push('tipo','id_d1','version');
 const labels=keys.map(k=>SIP_LABELS[k]||k);
 if(format==='csv')return new Response('\uFEFF'+csvRow(labels)+rows.map(r=>csvRow(keys.map(k=>(r as Record<string,unknown>)[k]))).join(''),{headers:{...h,'content-type':'text/csv; charset=utf-8'}});
 const XLSX=await import('xlsx');const wb=XLSX.utils.book_new();const sheet=XLSX.utils.aoa_to_sheet([labels,...rows.map(r=>keys.map(k=>(r as Record<string,unknown>)[k]??''))]);
 // SheetJS stores user-provided strings as text, never as formulas.
 sheet['!cols']=keys.map(()=>({wch:24}));XLSX.utils.book_append_sheet(wb,sheet,'Padrón autorizado');XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(data.compliance),'Cumplimiento');
 return new Response(XLSX.write(wb,{type:'array',bookType:'xlsx'}),{headers:{...h,'content-type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}});
 }catch(e){const response=apiError(e);response.headers.set('cache-control','private, no-store');return response;}}
export async function POST(request:Request){try{
 requireSameOrigin(request);if(request.headers.get('sec-fetch-site')==='cross-site')throw new PortalError('Abre el formulario desde el Portal FGDLL.',403);
 const {profile,userId}=await auth(),body=await readBody(request);
 const result=body.action==='draft'?await saveDraft(profile,userId,body):body.action==='review'?await reviewSip(profile,{...body,action:body.resolution}):body.action==='link_master'?await linkMaster(profile,{...body,action:body.decision}):body.action==='submit'?await submitSip(profile,userId,body):null;
 if(!result)throw new PortalError('Acción no válida.');return Response.json(result,{status:body.action==='submit'?201:200,headers:noCache});
 }catch(e){const response=apiError(e);response.headers.set('cache-control','private, no-store');return response;}}
