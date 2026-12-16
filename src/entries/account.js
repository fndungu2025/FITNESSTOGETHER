import '../app/chrome.js';
import '../app/auth-compat.css';
import { getSession, logOut, deleteMyAccount } from '../lib/auth.js';

const $ = (id) => document.getElementById(id);
const status = (msg) => { const s = $('account-status'); s.textContent = msg; s.hidden = !msg; };

async function render() {
  const session = await getSession();
  $('account-signed-out').hidden = !!session;
  $('account-signed-in').hidden = !session;
  if (session) $('account-email').textContent = session.user?.email || '';
}

$('delete-confirm').addEventListener('input', (e) => {
  $('account-delete').disabled = e.target.value.trim() !== 'DELETE';
});
$('account-logout').addEventListener('click', async () => { await logOut(); render(); });
$('account-delete').addEventListener('click', async () => {
  $('account-delete').disabled = true;
  const r = await deleteMyAccount();
  if (r.ok) {
    try { localStorage.clear(); } catch { /* storage blocked */ }
    try { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); } catch { /* no caches */ }
  }
  status(r.message);
  render();
});
render();
