/* =========================================================
   Home dinâmica: lista todos os Caminhos e Sistemas.
   ========================================================= */

(async function () {
  const arcanosGrid = document.querySelector('[data-home-arcanos]');
  const sistemasGrid = document.querySelector('[data-home-sistemas]');

  if (arcanosGrid) {
    try {
      const response = await fetch('data/arcanos.json');
      const data = await response.json();
      arcanosGrid.innerHTML = (data.arcanos || []).map((arcano) => `
        <a class="library-card arcano-library-card" href="arcano.html?id=${arcano.id}">
          <div class="library-card-media">
            <img src="${arcano.imagem}" alt="${arcano.nome}" loading="lazy" />
            <span class="library-badge">Caminho ${arcano.numero}</span>
            <div class="library-title-overlay"><strong>${arcano.nome}</strong></div>
          </div>
          <div class="library-card-body">
            <p>${arcano.subtitulo || arcano.essencia || ''}</p>
          </div>
        </a>
      `).join('');
      window.ArcanosUI?.refresh?.();
    } catch (error) {
      arcanosGrid.innerHTML = `<div class="callout"><strong>Erro ao carregar Arcanos.</strong><p>Verifique o arquivo data/arcanos.json.</p></div>`;
    }
  }

  if (sistemasGrid) {
    try {
      const response = await fetch('data/sistemas.json');
      const data = await response.json();
      sistemasGrid.innerHTML = (data.sistemas || []).map((sistema) => `
        <a class="library-card system-library-card" href="sistema.html?id=${sistema.id}">
          <div class="library-card-body">
            <span class="eyebrow">Sistema</span>
            <h3>${sistema.titulo}</h3>
            <p>${sistema.subtitulo || sistema.essencia || sistema.heroTexto || ''}</p>
          </div>
        </a>
      `).join('');
      window.ArcanosUI?.refresh?.();
    } catch (error) {
      sistemasGrid.innerHTML = `<div class="callout"><strong>Erro ao carregar Sistemas.</strong><p>Verifique o arquivo data/sistemas.json.</p></div>`;
    }
  }
})();
