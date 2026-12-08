(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const defaults = { debt: 250000, spot: 5.12, future: 5.18, final: 5.42, hedge: 78, maturity: '2027-06-15' };
  let scenarios = [
    { name: 'Queda moderada', rate: 4.85 },
    { name: 'Cenário base', rate: 5.12 },
    { name: 'Câmbio atual', rate: 5.42 },
    { name: 'Alta moderada', rate: 5.70 },
    { name: 'Estresse cambial', rate: 6.05 }
  ];
  let chart;
  const money = (value, currency = 'BRL') => new Intl.NumberFormat('pt-BR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value) || 0);
  const number = value => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(Number(value) || 0);
  const params = () => ({
    debt: Number($('divida').value), spot: Number($('cambioinicial').value),
    future: Number($('futuroinicial').value), final: Number($('cambioFinal').value),
    hedge: Number($('protecao').value)
  });
  // Modelo simplificado de importador: posição comprada em dólar futuro.
  function calculate(p, settlementRate) {
    const protectedUsd = p.debt * p.hedge / 100;
    const uncoveredUsd = p.debt - protectedUsd;
    const costWithoutHedge = p.debt * settlementRate;
    const futuresResult = protectedUsd * (settlementRate - p.future);
    const netCost = costWithoutHedge - futuresResult;
    return { protectedUsd, uncoveredUsd, costWithoutHedge, futuresResult, netCost, savings: futuresResult };
  }
  function valid(p) {
    return Number.isFinite(p.debt) && p.debt > 0 && Number.isFinite(p.spot) && p.spot > 0 &&
      Number.isFinite(p.future) && p.future > 0 && Number.isFinite(p.final) && p.final > 0 &&
      Number.isFinite(p.hedge) && p.hedge >= 0 && p.hedge <= 100;
  }
  function update() {
    const p = params();
    if (!valid(p)) {
      $('status').textContent = 'Confira os campos: dívida e câmbios devem ser positivos; proteção entre 0% e 100%.';
      return;
    }
    const result = calculate(p, p.final);
    $('kpiExposicao').textContent = money(p.debt, 'USD');
    $('kpiProtecao').textContent = number(p.hedge) + '%';
    $('protectionRing').style.background = `conic-gradient(#ff8728 ${p.hedge * 3.6}deg,#27303b 0deg)`;
    $('valorProtegido').textContent = money(result.protectedUsd, 'USD');
    $('valorDescoberto').textContent = money(result.uncoveredUsd, 'USD') + ' sem cobertura';
    $('kpiResultado').textContent = money(result.futuresResult);
    $('resultadoStatus').textContent = result.futuresResult >= 0 ? 'Ganho na posição futura' : 'Perda na posição futura';
    $('resultadoStatus').className = result.futuresResult >= 0 ? 'positive' : 'negative';
    $('kpiCusto').textContent = money(result.netCost);
    $('kpiEconomia').textContent = money(result.savings);
    $('economiaLabel').firstChild.textContent = result.savings >= 0 ? 'Economia estimada ' : 'Custo adicional ';
    $('chartSpot').textContent = money(p.spot);
    $('chartFuture').textContent = money(p.future);
    $('chartFinal').textContent = money(p.final);
    $('tabelaPosicoes').innerHTML = `<tr>
      <td>◉　USD / BRL<br><small>Obrigação de importação · simulação</small></td>
      <td>${money(p.debt, 'USD')}</td><td class="orange">${number(p.hedge)}%</td>
      <td>${money(result.protectedUsd, 'USD')}</td><td>${number(p.future)}</td>
      <td>${new Date(defaults.maturity + 'T12:00:00').toLocaleDateString('pt-BR')}</td></tr>`;
    $('tabelaCenarios').innerHTML = scenarios.map(s => {
      const row = calculate(p, s.rate);
      const sign = row.futuresResult > 0 ? '+' : '';
      return `<tr><td>${escapeHtml(s.name)}</td><td>${number(s.rate)}</td><td>${money(row.costWithoutHedge)}</td>
        <td class="${row.futuresResult >= 0 ? 'positive' : 'negative'}">${sign}${money(row.futuresResult)}</td>
        <td class="orange">${money(row.netCost)}</td></tr>`;
    }).join('');
    drawChart(p);
    $('status').textContent = `Simulação atualizada · ${scenarios.length} cenários carregados. Valores demonstrativos, não cotações em tempo real.`;
  }
  function drawChart(p) {
    if (!window.Chart) { $('status').textContent += ' O gráfico depende de conexão para carregar Chart.js.'; return; }
    if (chart) chart.destroy();
    chart = new Chart($('grafico'), {
      type: 'line',
      data: {
        labels: scenarios.map(s => s.name),
        datasets: [
          { label: 'Custo sem hedge', data: scenarios.map(s => calculate(p, s.rate).costWithoutHedge), borderColor: '#ff8728', backgroundColor: 'rgba(255,135,40,.10)', fill: true, tension: .38, borderWidth: 2, pointRadius: 2, pointHoverRadius: 5 },
          { label: 'Custo com hedge', data: scenarios.map(s => calculate(p, s.rate).netCost), borderColor: '#9aa6b5', backgroundColor: 'transparent', tension: .38, borderWidth: 1.7, pointRadius: 2, pointHoverRadius: 5 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#151c26', titleColor: '#f2f4f7', bodyColor: '#d9e0e8', callbacks: { label: ctx => `${ctx.dataset.label}: ${money(ctx.parsed.y)}` } } },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8490a0', font: { size: 8 }, maxRotation: 0 } },
          y: { grid: { color: 'rgba(130,145,162,.12)' }, border: { display: false }, ticks: { color: '#8490a0', font: { size: 8 }, callback: value => new Intl.NumberFormat('pt-BR', { notation: 'compact' }).format(value) } }
        }
      }
    });
  }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
  function reset() {
    $('divida').value = defaults.debt; $('cambioinicial').value = defaults.spot;
    $('futuroinicial').value = defaults.future; $('cambioFinal').value = defaults.final;
    $('protecao').value = defaults.hedge; $('cenario').value = '0'; update();
  }
  function parseCsvLine(line, separator) {
    const values = []; let value = ''; let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' && line[i + 1] === '"' && quoted) { value += '"'; i++; }
      else if (char === '"') quoted = !quoted;
      else if (char === separator && !quoted) { values.push(value.trim()); value = ''; }
      else value += char;
    }
    values.push(value.trim()); return values;
  }
  function parseCsv(text) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) throw new Error('O CSV precisa ter cabeçalho e ao menos uma linha.');
    const separator = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ',';
    const headers = parseCsvLine(lines.shift(), separator).map(v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''));
    return lines.map(line => { const cells = parseCsvLine(line, separator); return Object.fromEntries(headers.map((key, i) => [key, cells[i] ?? ''])); });
  }
  function parseNumber(value) {
    let raw = String(value ?? '').replace(/\s|R\$|US\$/gi, '');
    if (raw.includes(',') && raw.includes('.')) raw = raw.lastIndexOf(',') > raw.lastIndexOf('.') ? raw.replace(/\./g, '').replace(',', '.') : raw.replace(/,/g, '');
    else raw = raw.replace(',', '.');
    return Number(raw);
  }
  function importCsv(text) {
    try {
      const imported = parseCsv(text).map((row, index) => ({
        name: row.cenario || row.nome || row.name || `Cenário ${index + 1}`,
        rate: parseNumber(row.cambio || row.cambiofinal || row.taxacambio || row.rate)
      })).filter(row => Number.isFinite(row.rate) && row.rate > 0);
      if (!imported.length) throw new Error('Nenhum câmbio válido. Use as colunas cenario,cambio.');
      scenarios = imported;
      $('cenario').innerHTML = imported.map((row, i) => `<option value="${i}">${escapeHtml(row.name)}</option>`).join('');
      $('cenario').value = '0'; $('cambioFinal').value = imported[0].rate; update();
      $('status').textContent = `Importação concluída: ${imported.length} cenários. Valores demonstrativos.`;
    } catch (error) { $('status').textContent = error.message; }
  }
  function downloadTemplate() {
    const csv = '\uFEFFcenario,cambio\nQueda moderada,4.85\nCenario base,5.12\nCambio atual,5.42\nAlta moderada,5.70\nEstresse cambial,6.05';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'modelo-cenarios-hedge.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function init() {
    $('divida').value = defaults.debt; $('cambioinicial').value = defaults.spot;
    $('futuroinicial').value = defaults.future; $('cambioFinal').value = defaults.final;
    $('protecao').value = defaults.hedge;
    $('cenario').innerHTML = scenarios.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
    $('cenario').addEventListener('change', () => { $('cambioFinal').value = scenarios[Number($('cenario').value)].rate; update(); });
    ['divida', 'cambioinicial', 'futuroinicial', 'cambioFinal', 'protecao'].forEach(id => $(id).addEventListener('input', update));
    $('recalcular').addEventListener('click', update); $('resetar').addEventListener('click', reset);
    $('baixarModelo').addEventListener('click', downloadTemplate);
    $('arquivoCSV').addEventListener('change', event => {
      const file = event.target.files[0]; if (!file) return;
      const reader = new FileReader(); reader.onload = () => importCsv(String(reader.result));
      reader.onerror = () => { $('status').textContent = 'Não foi possível ler o arquivo selecionado.'; };
      reader.readAsText(file, 'UTF-8'); event.target.value = '';
    });
    $('carregarURL').addEventListener('click', async () => {
      const url = $('urlCSV').value.trim(); if (!url) { $('status').textContent = 'Informe o link CSV publicado.'; return; }
      try {
        $('status').textContent = 'Carregando planilha...';
        const response = await fetch(url); if (!response.ok) throw new Error('HTTP ' + response.status);
        importCsv(await response.text());
      } catch { $('status').textContent = 'Não foi possível carregar. Publique a planilha como CSV e confira o acesso público/CORS.'; }
    });
    update();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
