// Browser sign-in for FitnessTogether (D-007). Publishable key only; safe in the page
// because every table has RLS. Syntax-checked; needs a live project to run end to end.
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,             // https://<ref>.supabase.co
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, // sb_publishable_...  (never sb_secret_...)
);
const SITE = window.location.origin;

// Age gate runs BEFORE either button is enabled (legal: no accounts under 13).
export const signUp = (email, password) =>
  supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${SITE}/auth/callback` } });

export const logIn = (email, password) =>
  supabase.auth.signInWithPassword({ email, password });

export const logOut = () => supabase.auth.signOut();

export const continueWithGoogle = () =>
  supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${SITE}/auth/callback`, queryParams: { prompt: 'select_account' } },
  });

// Forgot password: step 1 sends the email; step 2 runs on /auth/reset after the link opens.
export const forgotPassword = (email) =>
  supabase.auth.resetPasswordForEmail(email, { redirectTo: `${SITE}/auth/reset` });
export const setNewPassword = (password) => supabase.auth.updateUser({ password });
supabase.auth.onAuthStateChange((event) => {
  if (event === 'PASSWORD_RECOVERY') window.location.assign('/auth/reset');
});

// Own profile (RLS returns only this user's row). Used to show or hide owner links;
// the real check is always on the server (require-role.mjs), never only in the page.
export async function myRole() {
  const { data } = await supabase.from('profiles').select('role').single();
  return data?.role ?? 'user';
}

// Call a protected Netlify Function with the current access token.
export async function callFunction(name, body) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Sign in first');
  return fetch(`/.netlify/functions/${name}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body ?? {}),
  });
}

export const deleteMyAccount = () => supabase.rpc('delete_my_account');
