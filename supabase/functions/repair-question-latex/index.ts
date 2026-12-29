import { authorizeMaintenance } from "../_shared/adminGuard.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// Older admin clients may still call this route. Keep all question data
// inside the project and require individual review before changing content.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const denied = await authorizeMaintenance(req, corsHeaders);
  if (denied) return denied;
  return Response.json({ error: "Automatic repair paused. Review questions in Question Health." },
    { status: 409, headers: corsHeaders });
});
