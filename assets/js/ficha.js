/* =========================================================
   Ficha Grimório — montagem dinâmica, autosave e JSON.
   ========================================================= */

(async function () {
  const storageKey = 'arcanos-do-destino:ficha-rascunho-v2';
  const portraitInput = document.querySelector('[data-portrait-input]');
  const portraitPreview = document.querySelector('[data-portrait-preview]');
  const portraitUpload = document.querySelector('.portrait-upload');
  const removePortraitButton = document.querySelector('[data-remove-portrait]');
  const saveStatus = document.querySelector('[data-save-status]');
  const skillsBody = document.querySelector('[data-skills-body]');
  const positiveList = document.querySelector('[data-positive-list]');
  const negativeList = document.querySelector('[data-negative-list]');
  const pathSelect = document.querySelector('[data-path-select]');
  const jsonInput = document.querySelector('[data-load-json]');

  let portraitData = '';
  let periciasData = [];
  let caracteristicasData = { positivas: [], negativas: [] };
  let progressaoData = [];
  let autosaveTimer = null;

  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
  document.querySelector('[data-load-json-trigger]')?.addEventListener('click', () => jsonInput?.click());
  document.querySelector('[data-save-local]')?.addEventListener('click', () => saveDraft('Rascunho salvo manualmente.'));
  document.querySelector('[data-clear-local]')?.addEventListener('click', clearDraft);
  document.querySelector('[data-save-json]')?.addEventListener('click', exportJson);
  jsonInput?.addEventListener('change', importJson);
  removePortraitButton?.addEventListener('click', clearPortrait);

  portraitInput?.addEventListener('change', () => {
    const file = portraitInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      portraitData = String(reader.result || '');
      applyPortrait();
      scheduleSave();
    };
    reader.readAsDataURL(file);
  });

  document.addEventListener('input', handleFormMutation, true);
  document.addEventListener('change', handleFormMutation, true);

  await initData();
  computeDerivedFields();
  updateSkillTotals();
  updateCharacteristicSummary();
  restoreDraft();
  computeDerivedFields();
  updateSkillTotals();
  updateCharacteristicSummary();

  function handleFormMutation(event) {
    const target = event.target;
    if (!target) return;
    if (target.matches('[data-attribute], [name="sequencia"]')) {
      computeDerivedFields();
      updateSkillTotals();
    }
    if (target.matches('[data-characteristic-checkbox]')) {
      target.closest('.characteristic-card')?.classList.toggle('is-selected', target.checked);
      updateCharacteristicSummary();
    }
    scheduleSave();
  }

  async function initData() {
    try {
      const [periciasResp, caracteristicasResp, progressaoResp, arcanosResp] = await Promise.all([
        fetch('data/pericias.json'),
        fetch('data/caracteristicas.json'),
        fetch('data/progressao.json'),
        fetch('data/arcanos.json')
      ]);

      const periciasJson = await periciasResp.json();
      const caracteristicasJson = await caracteristicasResp.json();
      const progressaoJson = await progressaoResp.json();
      const arcanosJson = await arcanosResp.json();

      periciasData = periciasJson.pericias || [];
      caracteristicasData = {
        positivas: caracteristicasJson.positivas || [],
        negativas: caracteristicasJson.negativas || []
      };
      progressaoData = progressaoJson.pvPorSequencia || [];

      renderPathOptions(arcanosJson.arcanos || []);
      renderSkills();
      renderCharacteristics();
    } catch (error) {
      console.error(error);
      skillsBody.innerHTML = '<tr><td colspan="5">Não foi possível carregar as perícias.</td></tr>';
      positiveList.innerHTML = '<div class="ficha-empty-state">Não foi possível carregar as características.</div>';
      negativeList.innerHTML = '<div class="ficha-empty-state">Não foi possível carregar as características.</div>';
      setStatus('Alguns dados auxiliares não carregaram.', true);
    }
  }

  function renderPathOptions(arcanos) {
    if (!pathSelect) return;
    pathSelect.innerHTML = ['<option value="">Selecione um Caminho</option>'].concat(arcanos.map((arcano) => `<option value="${escapeHtml(arcano.nome)}">${arcano.numero} — ${escapeHtml(arcano.nome)}</option>`)).join('');
  }

  function renderSkills() {
    if (!skillsBody) return;
    skillsBody.innerHTML = periciasData.map((pericia) => {
      const attrLabel = (pericia.atributos || []).join(' / ');
      return `
        <tr data-skill-row data-skill-id="${pericia.id}">
          <td><strong>${escapeHtml(pericia.nome)}</strong></td>
          <td><span class="attr-badge">${escapeHtml(attrLabel)}</span></td>
          <td>${escapeHtml(pericia.descricao || '')}</td>
          <td><input class="skill-rank-input" type="number" name="skill_${pericia.id}" min="0" max="10" value="0" data-skill-rank data-skill-attrs="${escapeHtml(attrLabel)}" /></td>
          <td class="skill-total" data-skill-total>0</td>
        </tr>`;
    }).join('');
  }

  function renderCharacteristics() {
    positiveList.innerHTML = caracteristicasData.positivas.map((item) => characteristicCard(item, 'positiva')).join('');
    negativeList.innerHTML = caracteristicasData.negativas.map((item) => characteristicCard(item, 'negativa')).join('');
  }

  function characteristicCard(item, type) {
    const badgeClass = type === 'positiva' ? 'positive' : 'negative';
    const label = `${item.valor > 0 ? '+' : ''}${item.valor}`;
    return `
      <label class="characteristic-card" data-characteristic-card>
        <div class="characteristic-topline">
          <span class="characteristic-name">
            <input type="checkbox" data-characteristic-checkbox data-type="${type}" data-value="${item.valor}" name="char_${item.id}" />
            <span>${escapeHtml(item.nome)}</span>
          </span>
          <span class="value-badge ${badgeClass}">${label}</span>
        </div>
        <div class="characteristic-effect">${escapeHtml(item.efeito || '')}</div>
      </label>`;
  }

  function getAttributeValue(name) {
    const map = {
      'Vigor': '[name="atributo_vigor"]',
      'Destreza': '[name="atributo_destreza"]',
      'Argúcia': '[name="atributo_argucia"]',
      'Presença': '[name="atributo_presenca"]',
      'Sorte': '[name="atributo_sorte"]'
    };
    const input = document.querySelector(map[name]);
    return Number(input?.value || 0);
  }

  function computeDerivedFields() {
    const vigor = getAttributeValue('Vigor');
    const presenca = getAttributeValue('Presença');
    const sequencia = Number(document.querySelector('[name="sequencia"]')?.value || 9);
    const progress = progressaoData.find((item) => Number(item.sequencia) === sequencia);
    const bonusPV = Number(progress?.bonusPV || 0);
    const pvMax = vigor * 4 + bonusPV * 2;
    const peMax = Number(progress?.peTotal || 0);
    const sanMax = presenca * 2 + sequencia * 2 + 10;

    setDerivedValue('pvMax', pvMax);
    setDerivedValue('peMax', peMax);
    setDerivedValue('sanMax', sanMax);

    syncCurrentIfEmpty('pvAtual', pvMax);
    syncCurrentIfEmpty('peAtual', peMax);
    syncCurrentIfEmpty('sanAtual', sanMax);
  }

  function setDerivedValue(fieldName, value) {
    const input = document.querySelector(`[name="${fieldName}"]`);
    if (!input) return;
    input.value = Number.isFinite(value) ? value : 0;
  }

  function syncCurrentIfEmpty(fieldName, value) {
    const input = document.querySelector(`[name="${fieldName}"]`);
    if (!input) return;
    if (!input.value) input.value = Number.isFinite(value) ? value : 0;
  }

  function updateSkillTotals() {
    document.querySelectorAll('[data-skill-rank]').forEach((input) => {
      const attrs = String(input.dataset.skillAttrs || '').split('/').map((item) => item.trim()).filter(Boolean);
      const base = attrs.reduce((max, attr) => Math.max(max, getAttributeValue(attr)), 0);
      const rank = Number(input.value || 0);
      const total = base + rank;
      const row = input.closest('[data-skill-row]');
      const totalCell = row?.querySelector('[data-skill-total]');
      if (totalCell) totalCell.textContent = String(total);
    });
  }

  function updateCharacteristicSummary() {
    const selected = [...document.querySelectorAll('[data-characteristic-checkbox]:checked')];
    const positive = selected.filter((input) => input.dataset.type === 'positiva');
    const negative = selected.filter((input) => input.dataset.type === 'negativa');
    const total = selected.reduce((sum, input) => sum + Number(input.dataset.value || 0), 0);
    const valid = total >= 0 && positive.length <= 5 && negative.length <= 5;

    document.querySelector('[data-positive-count]').textContent = String(positive.length);
    document.querySelector('[data-negative-count]').textContent = String(negative.length);
    document.querySelector('[data-balance-total]').textContent = `${total > 0 ? '+' : ''}${total}`;

    const status = document.querySelector('[data-balance-status]');
    status.textContent = valid ? 'Válido' : 'Inválido';
    status.classList.toggle('is-valid', valid);
    status.classList.toggle('is-invalid', !valid);
  }

  function saveDraft(message = 'Rascunho salvo automaticamente.') {
    const payload = collectSheetData();
    localStorage.setItem(storageKey, JSON.stringify(payload));
    setStatus(message, false);
  }

  function restoreDraft() {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      setStatus('Nenhum rascunho local encontrado.');
      return;
    }
    try {
      const payload = JSON.parse(raw);
      applySheetData(payload);
      setStatus('Rascunho local restaurado.');
    } catch (error) {
      console.error(error);
      setStatus('Falha ao restaurar rascunho local.', true);
    }
  }

  function clearDraft() {
    const confirmed = window.confirm('Deseja realmente apagar o rascunho salvo localmente?');
    if (!confirmed) return;
    localStorage.removeItem(storageKey);
    setStatus('Rascunho local removido.');
  }

  function scheduleSave() {
    window.clearTimeout(autosaveTimer);
    autosaveTimer = window.setTimeout(() => saveDraft(), 350);
  }

  function exportJson() {
    const payload = collectSheetData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ficha-${slugify(payload.nome || 'personagem')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus('JSON exportado com sucesso.');
  }

  function importJson(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || '{}'));
        applySheetData(payload);
        saveDraft('JSON importado e salvo localmente.');
      } catch (error) {
        console.error(error);
        setStatus('Arquivo JSON inválido.', true);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  function collectSheetData() {
    const fields = {};
    document.querySelectorAll('input[name], textarea[name], select[name]').forEach((element) => {
      if (element.type === 'checkbox') {
        fields[element.name] = element.checked;
      } else {
        fields[element.name] = element.value;
      }
    });

    const selectedCharacteristics = [...document.querySelectorAll('[data-characteristic-checkbox]:checked')].map((input) => input.name.replace(/^char_/, ''));
    const skills = [...document.querySelectorAll('[data-skill-rank]')].map((input) => ({
      id: input.name.replace(/^skill_/, ''),
      rank: Number(input.value || 0)
    }));

    return {
      schema: 'arcanos-do-destino/ficha-v2',
      updatedAt: new Date().toISOString(),
      portraitData,
      fields,
      selectedCharacteristics,
      skills
    };
  }

  function applySheetData(payload) {
    if (!payload) return;
    portraitData = payload.portraitData || '';
    applyPortrait();

    const fields = payload.fields || payload;
    Object.entries(fields).forEach(([name, value]) => {
      const element = document.querySelector(`[name="${CSS.escape(name)}"]`);
      if (!element) return;
      if (element.type === 'checkbox') {
        element.checked = Boolean(value);
      } else {
        element.value = value ?? '';
      }
    });

    document.querySelectorAll('[data-characteristic-checkbox]').forEach((input) => {
      input.checked = false;
      input.closest('.characteristic-card')?.classList.remove('is-selected');
    });

    (payload.selectedCharacteristics || []).forEach((id) => {
      const input = document.querySelector(`[name="char_${CSS.escape(id)}"]`);
      if (!input) return;
      input.checked = true;
      input.closest('.characteristic-card')?.classList.add('is-selected');
    });

    (payload.skills || []).forEach((skill) => {
      const input = document.querySelector(`[name="skill_${CSS.escape(skill.id)}"]`);
      if (input) input.value = skill.rank;
    });

    computeDerivedFields();
    updateSkillTotals();
    updateCharacteristicSummary();
  }

  function applyPortrait() {
    if (!portraitUpload || !portraitPreview) return;
    if (portraitData) {
      portraitUpload.classList.add('has-image');
      portraitUpload.style.backgroundImage = `url(${portraitData})`;
      portraitPreview.textContent = 'Trocar imagem do personagem';
    } else {
      portraitUpload.classList.remove('has-image');
      portraitUpload.style.backgroundImage = '';
      portraitPreview.textContent = 'Adicionar imagem do personagem';
    }
  }

  function clearPortrait() {
    portraitData = '';
    if (portraitInput) portraitInput.value = '';
    applyPortrait();
    scheduleSave();
  }

  function setStatus(message, warning = false) {
    if (!saveStatus) return;
    saveStatus.textContent = message;
    saveStatus.classList.toggle('is-warning', Boolean(warning));
  }

  function slugify(text) {
    return String(text)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
