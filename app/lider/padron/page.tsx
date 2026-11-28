import {redirect} from 'next/navigation';
import {requireChatGPTUser} from '../../chatgpt-auth';
import {getPortalProfile} from '../../lib/directory-store';
import PadronClient from './padron-client';
export const dynamic='force-dynamic';
export default async function Page(){
 const user=await requireChatGPTUser('/lider/padron');
 const profile=await getPortalProfile(user.email,user.displayName);
 if(!profile)redirect('/solicitar-acceso?return_to=%2Flider%2Fpadron');
 if(!['admin','council','delegate','leader','osg','director'].includes(profile.role))redirect('/lider?access=denied');
 return <PadronClient/>;
}
