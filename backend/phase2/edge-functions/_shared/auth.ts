import { createSupabaseClient } from "./supabase.ts";

export interface AuthUser {
  userId: string;
  tenantId: string;
}

export async function getAuthUser(req: Request): Promise<AuthUser> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    throw new Error("Missing Authorization header");
  }

  const supabase = createSupabaseClient(authHeader);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Invalid or expired token");
  }

  const { data: member, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .limit(1)
    .single();

  if (memberError || !member) {
    throw new Error("User is not a member of any tenant");
  }

  return { userId: user.id, tenantId: member.tenant_id };
}
