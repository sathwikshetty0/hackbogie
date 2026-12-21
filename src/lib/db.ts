import { createClient } from "@supabase/supabase-js";
import { initial } from "./event";
import { useEffect, useState } from "react";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const db = url && key ? createClient(url, key) : null;
function hydrate(content: typeof initial) {
  return {
    ...content,
    cases: content.cases.map((c) => {
      const base = initial.cases.find((item) => item.id === c.id);
      return base && !c.scenario && !c.question
        ? {
            ...c,
            scenario: base.scenario,
            question: base.question,
            validation: c.validation || base.validation,
          }
        : c;
    }),
  };
}
export function useContent() {
  const [data, set] = useState(initial);
  useEffect(() => {
    if (db)
      db.from("content")
        .select("data")
        .eq("id", 1)
        .maybeSingle()
        .then(({ data }) => {
          if (data) set(hydrate(data.data));
        });
    else set(hydrate(JSON.parse(localStorage.content || "null") || initial));
  }, []);
  return data;
}

// Send only an ID. The server verifies the session and reads the saved application.
export async function syncRegistrations(id?: string): Promise<number> {
  const session = (await db?.auth.getSession())?.data.session;
  if (!session) throw Error("Sign in to sync registrations.");
  const response = await fetch(
    "/api/registrations/sync" + (id ? "?id=" + encodeURIComponent(id) : ""),
    {
      method: "POST",
      headers: { Authorization: "Bearer " + session.access_token },
      keepalive: true,
    },
  );
  if (!response.ok)
    throw Error(
      response.status === 503
        ? "The Google Sheet connection is not configured."
        : "Sync failed. Retry from the control room.",
    );
  return (await response.json()).count;
}
