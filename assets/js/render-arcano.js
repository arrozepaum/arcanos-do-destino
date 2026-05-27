/* =========================================================
   Renderizador dos Caminhos.
   Busca data/arcanos.json e renderiza arcano.html?id=...
   Suporta dados completos com sections[].html e formato antigo.
   ========================================================= */

(async function () {
  const root = document.querySelector('#arcano-root');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 'tolo';

  try {
    const response = await fetch('data/arcanos.json');
    const data = await response.json();
    const arcano = data.arcanos.find((item) => item.id === id) || data.arcanos[0];

    document.title = `${arcano.numero} — ${arcano.nome} | Arcanos do Destino`;
    document.body.className = arcano.tema || 'theme-arcane';

    root.innerHTML = `
      <section class="hero reveal-on-scroll" id="topo">
        <div class="hero-kicker">${arcano.titulo || `Caminho ${arcano.numero}`}</div>
        <h1>${arcano.nome}</h1>
        <p>${arcano.heroTexto || arcano.subtitulo || ''}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#visao">Visão Geral</a>
          <a class="btn btn-ghost" href="#resumo">Resumo</a>
          <a class="btn btn-ghost" href="caminhos.html">Guia dos Arcanos</a>
        </div>
      </section>

      <section class="section reveal-on-scroll" id="carta">
        <div class="section-heading"><span class="section-number">✦</span><h2>${arcano.subtitulo || 'Caminho Arcano'}</h2></div>
        <div class="path-panel">
          <div class="arcane-card-frame">
            <img src="${arcano.imagem}" alt="Carta ${arcano.nome}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=&quot;callout&quot;><strong>Imagem não encontrada.</strong><p>Coloque a carta em ${arcano.imagem}</p></div>'" />
          </div>
          <div class="meta-list">
            ${Object.entries(arcano.meta || {}).map(([label, value]) => `
              <div class="meta-item"><strong>${label}</strong><span>${value}</span></div>
            `).join('')}
          </div>
        </div>
        ${arcano.essencia ? `<div class="callout callout-gold"><h3>Essência</h3><p>${arcano.essencia}</p></div>` : ''}
      </section>

      ${(arcano.sections || []).map((secao, index) => `
        <section class="section reveal-on-scroll" id="${secao.id}">
          <div class="section-heading"><span class="section-number">${secao.numero || String(index + 1).padStart(2, '0')}</span><h2>${secao.titulo}</h2></div>
          ${secao.html || ''}
        </section>
      `).join('')}

      ${(!arcano.sections || !arcano.sections.length) ? renderFallback(arcano) : ''}
    `;

    window.ArcanosUI?.refresh?.();
  } catch (error) {
    console.error(error);
    root.innerHTML = `<section class="section"><h2>Erro ao carregar Arcano</h2><p>Verifique se o arquivo <code>data/arcanos.json</code> existe e está válido.</p></section>`;
  }

  function renderFallback(arcano) {
    return `
      <section class="section reveal-on-scroll" id="narrativa">
        <div class="section-heading"><span class="section-number">02</span><h2>Estilo Narrativo</h2></div>
        <p>${arcano.narrativa || ''}</p>
      </section>
      <section class="section reveal-on-scroll" id="habilidades">
        <div class="section-heading"><span class="section-number">03</span><h2>Habilidades de Exemplo</h2></div>
        <div class="grid cards-grid">
          ${(arcano.habilidades || []).map((habilidade) => `
            <article class="ability-card">
              <span class="eyebrow">${habilidade.tipo}</span>
              <h3>${habilidade.nome}</h3>
              <p>${habilidade.efeito}</p>
            </article>
          `).join('')}
        </div>
      </section>`;
  }
})();
