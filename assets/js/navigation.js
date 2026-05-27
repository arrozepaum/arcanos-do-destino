/* =========================================================
   Navegação dinâmica do Grimório.
   A navegação principal fica limpa: Início, Caminhos, Sistemas e Ficha.
   As listas de Caminhos/Sistemas aparecem apenas dentro de seus subespaços.
   ========================================================= */

(async function () {
  const arcanoNavs = document.querySelectorAll('[data-nav-arcanos]');
  const sistemaNavs = document.querySelectorAll('[data-nav-sistemas]');
  const mainNavs = document.querySelectorAll('[data-nav-main]');
  if (!arcanoNavs.length && !sistemaNavs.length && !mainNavs.length) return;

  const params = new URLSearchParams(window.location.search);
  const currentId = params.get('id');
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const currentHref = `${currentPath}${window.location.search || ''}`;

  try {
    const response = await fetch('data/navigation.json');
    const data = await response.json();

    mainNavs.forEach((nav) => {
      nav.innerHTML = (data.main || []).map((item) => linkTemplate(item, isMainActive(item.href))).join('');
    });

    arcanoNavs.forEach((nav) => {
      nav.innerHTML = (data.arcanos || [])
        .map((item) => linkTemplate(item, currentPath === 'arcano.html' && item.id === currentId))
        .join('');
    });

    sistemaNavs.forEach((nav) => {
      nav.innerHTML = (data.sistemas || [])
        .map((item) => linkTemplate(item, currentPath === 'sistema.html' && item.id === currentId))
        .join('');
    });
  } catch (error) {
    console.warn('Não foi possível carregar data/navigation.json', error);
  }

  function isMainActive(href) {
    if (currentPath === 'index.html' && href === 'index.html') return true;
    if (currentPath === '' && href === 'index.html') return true;
    if (currentPath === 'caminhos.html' && href === 'caminhos.html') return true;
    if (currentPath === 'arcano.html' && href === 'caminhos.html') return true;
    if (currentPath === 'sistemas.html' && href === 'sistemas.html') return true;
    if (currentPath === 'sistema.html' && href === 'sistemas.html') return true;
    if (currentPath === 'ficha.html' && href === 'ficha.html') return true;
    return currentHref === href;
  }

  function linkTemplate(item, active) {
    return `<a class="${active ? 'is-active' : ''}" href="${item.href}">${item.label}</a>`;
  }
})();
