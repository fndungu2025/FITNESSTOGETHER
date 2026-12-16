// How it works: install help (owner: tech-lead; spec app-ui.md 6.1, docs/pwa-install.md).
// iOS never fires beforeinstallprompt, so iPhone/iPad always get written steps.
import { onInstallAvailable, promptInstall, isStandalone } from '../app/chrome.js';
import { h } from '../app/dom.js';

const ios = document.querySelector('.install-help__ios');
const android = document.querySelector('.install-help__android');
const section = document.getElementById('install');

const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(navigator.userAgent);

if (isStandalone()) {
  ios?.remove();
  android?.remove();
  section?.append(h('p', { class: 'notice notice--success' }, "You're using the installed app."));
} else {
  // Show the steps for this device first; everyone else sees both.
  if (isIos && android) android.hidden = true;
  if (isAndroid && ios) ios.hidden = true;
  onInstallAvailable(() => {
    const slot = document.getElementById('install-button-slot');
    if (!slot || slot.childElementCount) return;
    const btn = h('button', { class: 'btn btn--primary', type: 'button' }, 'Install the app');
    btn.addEventListener('click', async () => {
      const accepted = await promptInstall();
      slot.replaceChildren(h('p', {}, accepted ? 'Installing. Look for FitnessTogether on your Home Screen.' : 'You can install it later from the browser menu.'));
    });
    slot.append(btn);
  });
}
