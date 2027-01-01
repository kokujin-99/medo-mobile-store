import { z } from "zod";

const patch = z.object({
  status: z.enum(INQUIRY_STATUS).optional(),
  admin_note: z.string().max(2000).transform(cleanText).pipe(z.string().max(1000)).optional(),
});

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const id = idParam(event);
  const input = await patchBody(event, patch);
  const { data, error } = await useServiceDb().from("inquiries").update(input).eq("id", id).select("id,status").maybeSingle();
  if (error) dbFail(error, "Inquiry");
  if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
  await audit(event, me.id, "update", "inquiry", id, input.status ? { status: input.status } : {});
  return data;
});
