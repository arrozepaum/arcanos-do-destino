/* =========================================================
   Renderizador dos sistemas.
   Busca data/sistemas.json e renderiza sistema.html?id=...
   Suporta dados completos com secoes[].html e formato antigo.
   ========================================================= */

(async function () {
  const root = document.querySelector('#sistema-root');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 'horror-sanidade';

  try {
    const response = await fetch('data/sistemas.json');
    const data = await response.json();
    const sistema = data.sistemas.find((item) => item.id === id) || data.sistemas[0];

    document.title = `${sistema.titulo} | Arcanos do Destino`;
    document.body.className = sistema.tema || 'theme-horror';

    root.innerHTML = `
      <section class="hero reveal-on-scroll" id="topo">
        <div class="hero-kicker">Sistema</div>
        <h1>${sistema.titulo}</h1>
        <p>${sistema.heroTexto || sistema.subtitulo || ''}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#${sistema.secoes?.[0]?.id || 'inicio'}">Abrir Sistema</a>
          <a class="btn btn-ghost" href="sistemas.html">Biblioteca de Sistemas</a>
        </div>
      </section>

      ${sistema.essencia ? `<section class="section reveal-on-scroll"><div class="callout callout-gold"><h3>Essência do Sistema</h3><p>${sistema.essencia}</p></div></section>` : ''}

      ${(sistema.secoes || []).map((secao, index) => `
        <section class="section reveal-on-scroll" id="${secao.id}">
          <div class="section-heading"><span class="section-number">${secao.numero || String(index + 1).padStart(2, '0')}</span><h2>${secao.titulo}</h2></div>
          ${secao.html || ''}
          ${secao.texto ? `<p>${secao.texto}</p>` : ''}
          ${secao.callout ? `<div class="callout callout-gold"><h3>${secao.callout.titulo}</h3><p>${secao.callout.texto}</p></div>` : ''}
          ${secao.tabela ? renderTable(secao.tabela) : ''}
        </section>
      `).join('')}
    `;

    window.ArcanosUI?.refresh?.();
  } catch (error) {
    console.error(error);
    root.innerHTML = `<section class="section"><h2>Erro ao carregar Sistema</h2><p>Verifique se o arquivo <code>data/sistemas.json</code> existe e está válido.</p></section>`;
  }

  function renderTable(table) {
    return `
      <div class="table-wrap">
        <table>
          <thead><tr>${table.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${table.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`;
  }
})();
