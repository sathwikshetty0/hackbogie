import { createClient } from "@supabase/supabase-js";
import { GoogleAuth } from "google-auth-library";
import { sheetUpdate, type SavedTeam } from "@/lib/sheetRow";
import { cases } from "@/lib/event";

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return new Response(null, { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const sheet = process.env.GOOGLE_SHEET_ID,
    email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key = process.env.GOOGLE_PRIVATE_KEY;
  if (!url || !anon || !sheet || !email || !key)
    return new Response(null, { status: 503 });
  const id = new URL(req.url).searchParams.get("id");
  if (id !== null && !/^HBG-2027-\d{9}$/.test(id))
    return new Response(null, { status: 400 });
  // Accept no caller-supplied cells. Re-read saved rows with the caller's RLS permissions.
  const db = createClient(url, anon, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  try {
    const {
      data: { user },
      error,
    } = await db.auth.getUser(auth.slice(7));
    if (error || !user) return new Response(null, { status: 401 });
    if (!id && !(await db.rpc("is_admin")).data)
      return new Response(null, { status: 403 });
    const google = new GoogleAuth({
      credentials: {
        client_email: email,
        private_key: key.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const base =
      "https://sheets.googleapis.com/v4/spreadsheets/" +
      encodeURIComponent(sheet);
    let count = 0;
    const { data: content } = await db
      .from("content")
      .select("data")
      .eq("id", 1)
      .maybeSingle();
    const titles: { id: string; title: string }[] =
      content?.data?.cases ?? cases;
    const limit = 200;
    for (;;) {
      const query = db
        .from("applications")
        .select("id,created_at,status,compartment,payload,file")
        .order("id");
      const { data, error } = await (id
        ? query.eq("id", id)
        : query.range(count, count + limit - 1));
      if (error) throw error;
      if (!data?.length) break;
      const updates = (data as SavedTeam[]).map((r) =>
        sheetUpdate(
          r,
          r.payload.problem === "OWN"
            ? "Open innovation"
            : (titles.find((c) => c.id === r.payload.problem)?.title ?? ""),
        ),
      );
      const access = await google.getAccessToken();
      if (!access) throw Error("Google authorization failed");
      const headers = {
        Authorization: "Bearer " + access,
        "Content-Type": "application/json",
      };
      const result = await fetch(base + "/values:batchUpdate", {
        method: "POST",
        headers,
        body: JSON.stringify({ valueInputOption: "RAW", data: updates }),
        signal: AbortSignal.timeout(12000),
      });
      if (!result.ok) throw Error("Sheet update failed");
      count += updates.length;
      if (id || updates.length < limit) break;
    }
    if (id && !count) return new Response(null, { status: 404 });
    return Response.json({ count });
  } catch {
    return new Response(null, { status: 502 });
  }
}
