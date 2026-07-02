/** Adds a copy button to every code block inside .prose (§blog). Tiny, deferred,
 *  loaded only on pages that render long-form content. */
for (const pre of document.querySelectorAll<HTMLElement>('.prose pre')) {
  if (pre.querySelector('.copy-btn')) continue;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy-btn';
  btn.textContent = 'copy';
  btn.addEventListener('click', async () => {
    const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
    try {
      await navigator.clipboard.writeText(code.replace(/\n$/, ''));
      btn.textContent = 'copied';
    } catch {
      btn.textContent = 'error';
    }
    setTimeout(() => (btn.textContent = 'copy'), 1500);
  });
  pre.appendChild(btn);
}

export {};
