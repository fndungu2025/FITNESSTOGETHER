// Offline page (owner: tech-lead): "Try again" reloads. The service worker serves this page
// in place of the one that failed, so the address bar still shows the wanted page.
document.getElementById('offline-retry')?.addEventListener('click', () => location.reload());
