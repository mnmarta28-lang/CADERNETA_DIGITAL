// Efeito "pingo de água" ao tocar em botões e ligações com aspecto de botão
document.addEventListener('pointerdown', (e) => {
  const alvo = e.target.closest?.('button, nav a, a[class*="rounded"]');
  if (!alvo || alvo.disabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = alvo.getBoundingClientRect();
  const caixa = document.createElement('div');
  caixa.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;pointer-events:none;z-index:9999;border-radius:${getComputedStyle(alvo).borderRadius}`;
  const lado = Math.max(r.width, r.height) * 2;
  const pingo = document.createElement('div');
  const cor = document.documentElement.classList.contains('dark') ? 'rgb(255 255 255 / .35)' : 'rgb(15 23 42 / .25)';
  pingo.style.cssText = `position:absolute;left:${e.clientX - r.left - lado / 2}px;top:${e.clientY - r.top - lado / 2}px;width:${lado}px;height:${lado}px;border-radius:50%;background:${cor}`;
  caixa.append(pingo);
  // dentro de uma janela, o efeito tem de ficar nela para aparecer por cima
  (alvo.closest('dialog') || document.body).append(caixa);
  pingo.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }],
    { duration: 550, easing: 'ease-out' }).onfinish = () => caixa.remove();
});
