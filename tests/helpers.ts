import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Talks to the local Supabase stack (`supabase start`); keys come from `supabase status`.
const local = Object.fromEntries(
  execSync("supabase status -o env", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
    .split("\n")
    .flatMap((line) => {
      const m = line.match(/^(\w+)="?(.*?)"?$/);
      return m ? [[m[1], m[2]]] : [];
    }),
);

const url = local.API_URL;
const options = { auth: { persistSession: false, autoRefreshToken: false } };

export const admin = createClient(url, local.SECRET_KEY, options);

export const anon = () => createClient(url, local.PUBLISHABLE_KEY, options);

const password = randomUUID();

export async function createUser(label: string) {
  const email = `${label}-${randomUUID()}@example.test`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  return { id: data.user.id, email };
}

export async function signIn(email: string) {
  const client = anon();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return client;
}
