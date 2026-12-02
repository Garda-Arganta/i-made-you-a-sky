// The code lock in front of everything: 6 boxes, one digit each. "Hello!" waits (paused) until it opens.
// shortcut: the code sits in content.js, so anyone reading the page source can find it. Fine for a gift, not for secrets.
(() => {
  const CODE = String(window.CONTENT?.extras?.passcode || '');
  const root = document.documentElement;
  if (!CODE) return;
  root.classList.add('gated');  // set from <head>, before the first paint: the lock is the very first thing on screen

  // 'interactive' = the page is parsed; DOMContentLoaded would wait for the 3D code to download first
  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('readystatechange', fn, { once: true }) : fn());
  ready(() => {
    const gate = document.getElementById('gate');
    const boxes = [...gate.querySelectorAll('input')];
    const ui = window.CONTENT?.ui || {};
    gate.querySelector('.gate-title').textContent = ui.gateTitle || 'Enter the code';
    gate.querySelector('.gate-hint').textContent = ui.gateHint || '';
    boxes[0].focus();

    const check = () => {
      const typed = boxes.map((b) => b.value).join('');
      if (typed.length < boxes.length) return;
      if (typed === CODE) {
        gate.classList.add('open');
        root.classList.remove('gated');  // "Hello!" starts writing itself now
        setTimeout(() => gate.remove(), 1200);
      } else {
        gate.classList.remove('wrong'); void gate.offsetWidth; gate.classList.add('wrong');
        boxes.forEach((b) => { b.value = ''; });
        boxes[0].focus();
      }
    };

    boxes.forEach((b, i) => {
      b.addEventListener('input', () => {
        b.value = b.value.replace(/\D/g, '').slice(-1);
        if (b.value && i < boxes.length - 1) boxes[i + 1].focus();
        check();
      });
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !b.value && i > 0) boxes[i - 1].focus();
        if (e.key === 'ArrowLeft' && i > 0) boxes[i - 1].focus();
        if (e.key === 'ArrowRight' && i < boxes.length - 1) boxes[i + 1].focus();
      });
      b.addEventListener('focus', () => b.select());
      // Pasting the whole code into any box fills all six
      b.addEventListener('paste', (e) => {
        const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, boxes.length);
        if (!digits) return;
        e.preventDefault();
        boxes.forEach((x, k) => { x.value = digits[k] || ''; });
        boxes[Math.min(digits.length, boxes.length - 1)].focus();
        check();
      });
    });
  });
})();
