// Setup guide (owner: tech-lead): copy buttons for code blocks.
import { announce } from '../app/dom.js';

for (const btn of document.querySelectorAll('.code-block__copy')) {
  btn.addEventListener('click', async () => {
    const code = btn.closest('.code-block')?.querySelector('code')?.textContent || '';
    try {
      await navigator.clipboard.writeText(code);
      announce('Copied');
    } catch {
      announce('Copy did not work. Select the text and copy it yourself.');
    }
  });
}
