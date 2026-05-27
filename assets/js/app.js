/* =========================================================
   ARCANOS DO DESTINO — APP.JS
   Interações globais: sidebar, revelação, índice, topo.
   ========================================================= */

(function () {
  const body = document.body;
  const sidebarToggle = document.querySelector('[data-sidebar-toggle]');
  const backToTop = document.querySelector('[data-back-to-top]');

  sidebarToggle?.addEventListener('click', () => {
    body.classList.toggle('sidebar-open');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') body.classList.remove('sidebar-open');
  });

  function initRevealAnimations() {
    const elements = document.querySelectorAll('.reveal-on-scroll');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    elements.forEach((element) => observer.observe(element));
  }

  function initBackToTop() {
    if (!backToTop) return;

    const toggle = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 520);
    };

    window.addEventListener('scroll', toggle, { passive: true });
    toggle();

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function slugify(text) {
    return String(text)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function initToc() {
    const toc = document.querySelector('[data-toc]');
    if (!toc) return;

    const headings = [...document.querySelectorAll('.section h2')];
    if (!headings.length) {
      toc.innerHTML = '<span class="muted">Índice será gerado após renderização.</span>';
      return;
    }

    toc.innerHTML = '';
    headings.forEach((heading) => {
      if (!heading.id) heading.id = slugify(heading.textContent);
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent;
      toc.appendChild(link);
    });

    const links = [...toc.querySelectorAll('a')];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((link) => link.classList.toggle('is-active', link.hash === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });

    headings.forEach((heading) => observer.observe(heading));
  }

  window.ArcanosUI = {
    refresh() {
      initRevealAnimations();
      initToc();
      initBackToTop();
    },
    slugify
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.ArcanosUI.refresh();
  });
})();
