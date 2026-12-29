(() => {
  // 1. Escala exata da Capa 1920x1080 no desktop (> 780px); retrato nativo no celular
  const heroFrame = document.getElementById('hero-canvas-frame');
  const MOBILE_BP = 780;
  const scaleHero = () => {
    if (!heroFrame) return;
    if (window.innerWidth <= MOBILE_BP) {
      heroFrame.style.removeProperty('--hero-scale');
      return;
    }
    const w = heroFrame.clientWidth;
    if (w > 0) heroFrame.style.setProperty('--hero-scale', String(w / 1920));
  };
  scaleHero();
  window.addEventListener('resize', scaleHero, { passive: true });
  if (heroFrame && 'ResizeObserver' in window) new ResizeObserver(scaleHero).observe(heroFrame);

  document.addEventListener('DOMContentLoaded', () => {
    // 2. Garantia de Marquee 100% infinito em qualquer monitor (até 4K/ultrawide)
    const marqueeTrack = document.querySelector('.marquee-track');
    const marqueeBar = document.querySelector('.marquee-bar');
    const ensureMarquee = () => {
      if (!marqueeTrack || !marqueeBar) return;
      const halves = marqueeTrack.querySelectorAll('.marquee-half');
      if (halves.length !== 2) return;
      const firstGroup = halves[0].querySelector('.marquee-group');
      if (!firstGroup) return;
      const vpW = marqueeBar.clientWidth;
      const grpW = firstGroup.getBoundingClientRect().width;
      if (vpW <= 0 || grpW <= 0) return;
      const needed = Math.max(3, Math.ceil((vpW + grpW) / grpW));
      halves.forEach((half) => {
        while (half.children.length < needed) {
          const clone = firstGroup.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
          half.appendChild(clone);
        }
      });
      const halfW = halves[0].getBoundingClientRect().width;
      marqueeTrack.style.setProperty('--marquee-duration', `${Math.max(22, halfW / 46).toFixed(2)}s`);
    };
    ensureMarquee();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ensureMarquee);
    window.addEventListener('resize', ensureMarquee, { passive: true });

    // 3. Coordenação dos 3 vídeos Reels (reproduzir um pausa os outros)
    const videos = [...document.querySelectorAll('video')];
    videos.forEach((vid, i) => {
      vid.addEventListener('play', () => {
        videos.forEach((other, j) => { if (i !== j && !other.paused) other.pause(); });
      });
    });

    // 4. Menu mobile acessível (se presente)
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('primary-nav');
    const header = document.querySelector('header');
    if (toggle && nav) {
      const setOpen = (open) => {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        const lbl = toggle.querySelector('.nav-toggle-label');
        if (lbl) lbl.textContent = open ? 'Fechar' : 'Menu';
      };
      toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
      nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
      document.addEventListener('click', (e) => { if (nav.classList.contains('is-open') && header && !header.contains(e.target)) setOpen(false); });
    }

    // 5. Fallback de clique fora do backdrop para <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      document.querySelectorAll('dialog').forEach((dlg) => {
        dlg.addEventListener('click', (e) => {
          if (e.target !== dlg) return;
          const r = dlg.getBoundingClientRect();
          if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close();
        });
      });
    }
  });
})();
