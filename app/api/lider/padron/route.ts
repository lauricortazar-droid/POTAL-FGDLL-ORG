import { canManageGroup, getDirectoryGroup, groupsForProfile, listDirectoryChanges, PortalError, submitDirectoryChange } from "../../../lib/directory-store";
import { apiError, readJson, requireApiProfile, requireSameOrigin } from "../../../lib/portal-api";
export const dynamic = "force-dynamic";

async function authorized() {
  const { profile } = await requireApiProfile();
  if (!["leader", "osg", "delegate", "council", "admin"].includes(profile.role)) throw new PortalError("El padrón requiere un perfil institucional autorizado.", 403);
  return profile;
}
const noCache = { "cache-control": "private, no-store" };
export async function GET() {
  try {
    const profile = await authorized();
    const [groups, changes] = await Promise.all([groupsForProfile(profile), listDirectoryChanges(profile)]);
    return Response.json({ groups, requests: changes.filter(row => String(row.requester_email).toLowerCase() === profile.email.toLowerCase()).map(row => ({
      id: String(row.id), groupName: String(row.group_name), status: String(row.status), createdAt: String(row.created_at), note: String(row.review_note ?? "")
    })) }, { headers: noCache });
  } catch (e) { return apiError(e); }
}
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const profile = await authorized();
    const body = await readJson(request);
    const groupId = Number(body.groupId), version = Number(body.version);
    if (!Number.isSafeInteger(groupId) || groupId < 1 || !Number.isSafeInteger(version) || version < 0) throw new PortalError("Ficha o versión no válida.");
    if (body.attested !== true || body.publicAuthorized !== true) throw new PortalError("Confirma la revisión y autorización de los datos de contacto institucional.");
    const group = await getDirectoryGroup(groupId);
    if (!group || !canManageGroup(profile, group)) throw new PortalError("No tienes acceso a esta ficha.", 403);
    const proposal = body.proposal;
    if (!proposal || typeof proposal !== "object" || Array.isArray(proposal)) throw new PortalError("Propuesta no válida.");
    if (body.confirmUnchanged === true && Object.keys(proposal).length) throw new PortalError("La confirmación sin cambios no admite modificaciones.");
    const note = "[SIP] " + (body.confirmUnchanged === true ? "Confirmación sin cambios. " : "Actualización de ficha. ") + String(body.note ?? "").slice(0, 950);
    const result = await submitDirectoryChange(profile, { groupId, proposal: proposal as Record<string, unknown>, note, expectedVersion: version, forcePending: true, confirmUnchanged: body.confirmUnchanged === true });
    return Response.json(result, { status: 201, headers: noCache });
  } catch (e) { return apiError(e); }
}
