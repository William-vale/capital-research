(() => {
    'use strict';

    const STORAGE_KEY = 'capitalResearchRSL_v2';
    const $ = (id) => document.getElementById(id);
    const state = {
        records: [], duplicates: 0, importedTotal: 0,
        execution: { searchDate: '', rawCount: '', filters: '', notes: '' },
        charts: {}, page: 1, pageSize: 10, activeRecordId: null
    };

    const LABELS = {
        pending: 'Pendente', included: 'Incluído',
        excluded: 'Excluído', maybe: 'Dúvida / texto completo'
    };
    const norm = (value) => String(value ?? '')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]/g, '');
    const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
    const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
    const value = (id) => $(id)?.value ?? '';

    function getField(obj, aliases) {
        const keys = Object.keys(obj || {});
        for (const alias of aliases) {
            const found = keys.find((key) => norm(key) === norm(alias));
            if (found && String(obj[found] ?? '').trim()) return String(obj[found]).trim();
        }
        return '';
    }

    // CSV com detecção de separador e suporte a aspas, aspas escapadas e quebras de linha.
    function detectDelimiter(text) {
        const first = text.split(/\r?\n/, 1)[0] || '';
        const candidates = [',', ';', '\t'];
        return candidates.map((d) => ({ d, count: first.split(d).length }))
            .sort((a, b) => b.count - a.count)[0].d;
    }

    function parseCSV(text) {
        const delimiter = detectDelimiter(text.replace(/^\uFEFF/, ''));
        const rows = [];
        let row = [], cell = '', quoted = false;
        const input = text.replace(/^\uFEFF/, '');
        for (let i = 0; i < input.length; i++) {
            const c = input[i], next = input[i + 1];
            if (c === '"' && quoted && next === '"') { cell += '"'; i++; }
            else if (c === '"') quoted = !quoted;
            else if (c === delimiter && !quoted) { row.push(cell); cell = ''; }
            else if ((c === '\n' || c === '\r') && !quoted) {
                if (c === '\r' && next === '\n') i++;
                row.push(cell);
                if (row.some((v) => v.trim())) rows.push(row);
                row = []; cell = '';
            } else cell += c;
        }
        row.push(cell);
        if (row.some((v) => v.trim())) rows.push(row);
        if (rows.length < 2) return [];
        const headers = rows.shift().map((h) => h.trim());
        return rows.map((cells) => Object.fromEntries(headers.map((h, i) => [h, (cells[i] ?? '').trim()])));
    }

    // Leitor BibTeX com captura de campos entre chaves ou aspas.
    function parseBibTeX(source) {
        const entries = [];
        const input = source.replace(/%[^\n]*/g, '');
        const start = /@([a-zA-Z]+)\s*[{(]/g;
        let match;
        while ((match = start.exec(input))) {
            const openIndex = start.lastIndex - 1;
            const open = input[openIndex];
            const close = open === '{' ? '}' : ')';
            let depth = 1, quoted = false, escaped = false, end = openIndex + 1;
            for (; end < input.length && depth > 0; end++) {
                const ch = input[end];
                if (ch === '"' && !escaped) quoted = !quoted;
                if (!quoted) { if (ch === open) depth++; if (ch === close) depth--; }
                escaped = ch === '\\' && !escaped;
                if (ch !== '\\') escaped = false;
            }
            const body = input.slice(openIndex + 1, end - 1);
            const comma = body.indexOf(',');
            if (comma < 0) continue;
            const citekey = body.slice(0, comma).trim();
            const fieldsText = body.slice(comma + 1);
            const obj = { entrytype: match[1], citekey };
            const fieldRe = /([\w-]+)\s*=\s*/g;
            let fm;
            while ((fm = fieldRe.exec(fieldsText))) {
                const fieldName = fm[1].toLowerCase();
                let pos = fieldRe.lastIndex;
                while (/\s/.test(fieldsText[pos] || '')) pos++;
                let result = '';
                const opener = fieldsText[pos];
                if (opener === '{' || opener === '"') {
                    const closer = opener === '{' ? '}' : '"';
                    let d = opener === '{' ? 1 : 0, q = opener === '"', j = pos + 1;
                    for (; j < fieldsText.length; j++) {
                        const ch = fieldsText[j];
                        if (opener === '{') { if (ch === '{') d++; if (ch === '}') d--; if (d === 0) break; }
                        else if (ch === '"' && fieldsText[j - 1] !== '\\') break;
                    }
                    result = fieldsText.slice(pos + 1, j).replace(/[\r\n]+/g, ' ').trim();
                    fieldRe.lastIndex = j + 1;
                } else {
                    const j = fieldsText.indexOf(',', pos);
                    result = fieldsText.slice(pos, j < 0 ? fieldsText.length : j).trim();
                    fieldRe.lastIndex = j < 0 ? fieldsText.length : j;
                }
                obj[fieldName] = result;
            }
            entries.push(obj);
            start.lastIndex = end;
        }
        return entries;
    }

    function mapRecord(raw, sourceName) {
        const authors = getField(raw, ['Authors', 'Author', 'author', 'creator']);
        const affiliations = getField(raw, ['Authors with affiliations', 'Author Affiliations', 'Affiliations', 'Affiliation']);
        const country = getField(raw, ['Country', 'Countries', 'Affiliation Country', 'Country of affiliation']);
        const title = getField(raw, ['Title', 'Document Title', 'Article Title', 'title']);
        const yearRaw = getField(raw, ['Year', 'Publication Year', 'Cover Date', 'PY', 'year']);
        return {
            id: `rec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
            title: title || '(Título não informado)',
            authors,
            year: (yearRaw.match(/\b(19|20)\d{2}\b/) || [''])[0],
            journal: getField(raw, ['Source title', 'Source Title', 'Publication Name', 'Journal', 'journal']),
            doi: getField(raw, ['DOI', 'doi']).replace(/^https?:\/\/(dx\.)?doi\.org\//i, ''),
            abstract: getField(raw, ['Abstract', 'Description', 'abstract']),
            keywords: getField(raw, ['Author Keywords', 'Index Keywords', 'Keywords', 'keyword']),
            indexedKeywords: getField(raw, ['Index Keywords', 'Indexed Keywords']),
            link: getField(raw, ['Link', 'URL', 'url']),
            type: getField(raw, ['Document Type', 'Type', 'entrytype']),
            affiliations, country,
            source: sourceName,
            decision: 'pending', reason: '',
            fullTextStatus: 'not_checked', researchGaps: '',
            importedAt: new Date().toISOString()
        };
    }

    function duplicateKey(record) {
        if (record.doi) return `doi:${norm(record.doi)}`;
        return `title:${norm(record.title)}:${record.year || 'sem-ano'}`;
    }

    function mergeRecord(existing, incoming) {
        // Complementa metadados vazios sem sobrescrever decisões já registradas.
        ['authors', 'journal', 'year', 'doi', 'abstract', 'keywords', 'indexedKeywords', 'link', 'type', 'affiliations', 'country']
            .forEach((key) => { if (!existing[key] && incoming[key]) existing[key] = incoming[key]; });
    }

    function importRows(rows, sourceName) {
        let added = 0, duplicateCount = 0;
        const index = new Map(state.records.map((r, i) => [duplicateKey(r), i]));
        rows.map((r) => mapRecord(r, sourceName)).filter((r) => r.title !== '(Título não informado)' || r.doi)
            .forEach((record) => {
                const key = duplicateKey(record);
                if (index.has(key)) {
                    duplicateCount++;
                    mergeRecord(state.records[index.get(key)], record);
                } else {
                    index.set(key, state.records.length);
                    state.records.push(record);
                    added++;
                }
            });
        state.importedTotal += rows.length;
        state.duplicates += duplicateCount;
        save(); render();
        setText('statusProtocolo', `Importação: ${added} novos registros; ${duplicateCount} duplicatas identificadas nesta importação.`);
    }

    async function importFiles(files) {
        for (const file of files) {
            try {
                const raw = await file.text();
                const isBib = /\.(bib|bibtex)$/i.test(file.name) || /^\s*@\w+\s*[{(]/m.test(raw);
                const rows = isBib ? parseBibTeX(raw) : parseCSV(raw);
                if (!rows.length) throw new Error('Nenhum registro válido foi identificado. Confira o formato e os cabeçalhos.');
                importRows(rows, isBib ? 'Scopus / BibTeX' : 'Scopus / CSV');
            } catch (error) {
                setText('statusProtocolo', `Falha ao importar ${file.name}: ${error.message}`);
            }
        }
    }

    function getProtocol() {
        return Object.fromEntries(['pergunta', 'baseDados', 'periodo', 'expressao', 'inclusao', 'exclusao'].map((id) => [id, value(id)]));
    }

    function readExecutionForm() {
        state.execution = {
            searchDate: value('dataBusca'), rawCount: value('quantidadeBruta'),
            filters: value('filtrosBusca'), notes: value('observacoesBusca')
        };
    }

    function save() {
        try {
            readExecutionForm();
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                version: 2, records: state.records, duplicates: state.duplicates,
                importedTotal: state.importedTotal, protocol: getProtocol(), execution: state.execution
            }));
        } catch (error) {
            setText('statusProtocolo', 'Não foi possível salvar no navegador. Exporte um backup JSON.');
        }
    }

    function load() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            // Migra a versão anterior sem descartar registros e decisões existentes.
            const legacy = JSON.parse(localStorage.getItem('capitalResearchRSL_v1') || 'null');
            const data = saved || legacy;
            if (!data) return;
            state.records = Array.isArray(data.records) ? data.records.map((r) => ({
                fullTextStatus: 'not_checked', researchGaps: '', indexedKeywords: '', affiliations: '', country: '', ...r
            })) : [];
            state.duplicates = Number(data.duplicates) || 0;
            state.importedTotal = Number(data.importedTotal) || state.records.length + state.duplicates;
            state.execution = { ...state.execution, ...(data.execution || {}) };
            Object.entries(data.protocol || {}).forEach(([id, v]) => { if ($(id)) $(id).value = v; });
            Object.entries({
                dataBusca: state.execution.searchDate, quantidadeBruta: state.execution.rawCount,
                filtrosBusca: state.execution.filters, observacoesBusca: state.execution.notes
            })
                .forEach(([id, v]) => { if ($(id)) $(id).value = v ?? ''; });
        } catch (error) { console.warn('Não foi possível recuperar os dados locais.', error); }
    }

    function countBy(getter, splitPattern = null) {
        const counts = new Map();
        state.records.forEach((record) => {
            const raw = getter(record) || '';
            const values = splitPattern ? raw.split(splitPattern) : [raw];
            [...new Set(values.map((v) => v.trim()).filter(Boolean))].forEach((item) => {
                counts.set(item, (counts.get(item) || 0) + 1);
            });
        });
        return [...counts.entries()].sort((a, b) => b[1] - a[1]);
    }

    function yearCounts() {
        return countBy((r) => r.year).filter(([year]) => /^\d{4}$/.test(year)).sort((a, b) => Number(a[0]) - Number(b[0]));
    }

    function authorCounts() {
        return countBy((r) => r.authors, /;|\||\band\b/i).slice(0, 10);
    }

    function journalCounts() { return countBy((r) => r.journal).slice(0, 10); }
    function typeCounts() { return countBy((r) => r.type || 'Tipo não informado').slice(0, 8); }
    function countryCounts() {
        return countBy((r) => r.country, /;|\||\n/)
            .filter(([name]) => name.length < 60).slice(0, 10);
    }

    function keywordCounts() {
        const stop = new Set(['the', 'and', 'for', 'with', 'from', 'this', 'that', 'study', 'analysis', 'evidence', 'market', 'markets', 'capital', 'using', 'based', 'uma', 'com', 'para', 'sobre', 'dos', 'das', 'theory', 'model', 'research']);
        const counts = new Map();
        state.records.forEach((r) => {
            const terms = `${r.keywords || ''};${r.indexedKeywords || ''}`.split(/[;,|]/);
            terms.map((t) => t.trim().toLowerCase()).filter((t) => t.length > 3 && !stop.has(t) && !/^\d+$/.test(t))
                .forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
        });
        return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
    }

    function drawChart(id, type, labels, values, options = {}) {
        const canvas = $(id);
        if (!canvas || !window.Chart) return;
        state.charts[id]?.destroy();
        const horizontal = options.horizontal === true;
        state.charts[id] = new Chart(canvas, {
            type,
            data: {
                labels, datasets: [{
                    label: options.label || 'Registros', data: values,
                    backgroundColor: options.colors || '#d98243', borderRadius: 4,
                    borderWidth: 0, maxBarThickness: horizontal ? 17 : 34
                }]
            },
            options: {
                indexAxis: horizontal ? 'y' : 'x', responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false }, tooltip: { backgroundColor: '#17212d' } },
                scales: type === 'doughnut' ? {} : {
                    x: { beginAtZero: true, grid: { display: !horizontal, color: 'rgba(140,155,175,.1)' }, ticks: { color: '#8996a6', font: { size: 9 }, precision: 0 } },
                    y: { beginAtZero: true, grid: { display: horizontal, color: 'rgba(140,155,175,.1)' }, ticks: { color: '#aab5c1', font: { size: 9 }, precision: 0 } }
                }
            }
        });
    }

    function drawCharts() {
        const years = yearCounts(), terms = keywordCounts(), journals = journalCounts(), authors = authorCounts(), types = typeCounts(), countries = countryCounts();
        drawChart('graficoAnual', 'bar', years.map((x) => x[0]), years.map((x) => x[1]), { label: 'Publicações' });
        drawChart('graficoTermos', 'bar', terms.map((x) => x[0]), terms.map((x) => x[1]), { horizontal: true });
        drawChart('graficoPeriodicos', 'bar', journals.map((x) => x[0]), journals.map((x) => x[1]), { horizontal: true });
        drawChart('graficoAutores', 'bar', authors.map((x) => x[0]), authors.map((x) => x[1]), { horizontal: true });
        drawChart('graficoTipos', 'doughnut', types.map((x) => x[0]), types.map((x) => x[1]));
        drawChart('graficoPaises', 'bar', countries.map((x) => x[0]), countries.map((x) => x[1]), { horizontal: true });
        if ($('termosVazios')) $('termosVazios').style.display = terms.length ? 'none' : 'block';
        if ($('paisesVazios')) $('paisesVazios').style.display = countries.length ? 'none' : 'block';
        setText('periodoAnalise', years.length ? `${years[0][0]}–${years[years.length - 1][0]}` : 'Aguardando importação');
    }

    function updateYearFilter() {
        const select = $('filtroAno'); if (!select) return;
        const old = select.value;
        const years = [...new Set(state.records.map((r) => r.year).filter(Boolean))].sort().reverse();
        select.innerHTML = '<option value="all">Todos os anos</option>' + years.map((y) => `<option value="${esc(y)}">${esc(y)}</option>`).join('');
        if (years.includes(old)) select.value = old;
    }

    function filteredRecords() {
        const query = value('filtroTexto').toLowerCase(), decision = value('filtroDecisao'), year = value('filtroAno');
        return state.records.filter((r) => (decision === 'all' || r.decision === decision) &&
            (year === 'all' || r.year === year) && (!query || [r.title, r.authors, r.journal, r.doi, r.keywords, r.abstract, r.country].join(' ').toLowerCase().includes(query)));
    }

    function renderTable() {
        const rows = filteredRecords(), pages = Math.max(1, Math.ceil(rows.length / state.pageSize));
        state.page = Math.min(state.page, pages);
        const slice = rows.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
        const body = $('corpoPublicacoes'); if (!body) return;
        body.innerHTML = slice.length ? slice.map((r) => `<tr>
      <td><div class="pub-title">${esc(r.title)}</div><div class="pub-meta">${esc(r.authors || 'Autor não informado')} · ${esc(r.journal || 'Fonte não informada')} ${r.doi ? `· <a class="doi-link" target="_blank" rel="noopener" href="https://doi.org/${encodeURIComponent(r.doi)}">DOI</a>` : ''}</div></td>
      <td>${esc(r.year || '—')}</td><td>${esc(r.source || '—')}</td>
      <td><span class="decision ${esc(r.decision)}">${LABELS[r.decision] || 'Pendente'}</span></td>
      <td><button class="triage-btn" data-triage="${esc(r.id)}">Avaliar</button></td></tr>`).join('') : `<tr><td colspan="5" class="table-empty">${state.records.length ? 'Nenhum resultado para os filtros selecionados.' : 'Nenhuma publicação importada. Importe CSV ou BibTeX exportado da Scopus.'}</td></tr>`;
        setText('contagemTabela', `${rows.length} registros · página ${state.page}/${pages}`);
        if ($('paginaAnterior')) $('paginaAnterior').disabled = state.page <= 1;
        if ($('paginaProxima')) $('paginaProxima').disabled = state.page >= pages;
    }

    function renderFlow() {
        const included = state.records.filter((r) => r.decision === 'included').length;
        const excluded = state.records.filter((r) => r.decision === 'excluded').length;
        const maybe = state.records.filter((r) => r.decision === 'maybe').length;
        const identified = state.importedTotal || state.records.length + state.duplicates;
        const counts = {
            fIdentificados: identified, fUnicos: state.records.length, fIncluidos: included, fExcluidos: excluded,
            flowIdentificados: identified, flowDuplicados: state.duplicates, flowUnicos: state.records.length,
            flowIncluidos: included, flowExcluidos: excluded, flowDuvida: maybe
        };
        Object.entries(counts).forEach(([id, n]) => setText(id, n));
        [['fUnicos', state.records.length], ['fIncluidos', included], ['fExcluidos', excluded]].forEach(([id, n]) => {
            const bar = $(id)?.parentElement?.querySelector('.funnel-track i');
            if (bar) bar.style.width = `${identified ? Math.min(100, n / identified * 100) : 0}%`;
        });
    }

    function extractResearchSignals(text) {
        const phrases = [
            /(?:future research|further research|future studies|research agenda|avenues for future research)[^.!?]{0,240}[.!?]?/ig,
            /(?:limitation|limitations|limited by|this study is limited)[^.!?]{0,240}[.!?]?/ig,
            /(?:pesquisas futuras|trabalhos futuros|agenda de pesquisa|limita[cç][õo]es)[^.!?]{0,240}[.!?]?/ig
        ];
        const found = [];
        phrases.forEach((re) => { let m; while ((m = re.exec(text || '')) && found.length < 5) found.push(m[0].trim()); });
        return [...new Set(found)];
    }

    function renderOpportunities() {
        const target = $('listaOportunidades'); if (!target) return;
        if (!state.records.length) {
            target.innerHTML = '<div class="opportunity-card"><b>Aguardando dados reais</b><p>Importe publicações exportadas da Scopus. Nenhum resultado científico é presumido nesta versão.</p></div>';
            return;
        }
        const terms = keywordCounts(), years = yearCounts(), journals = journalCounts();
        const noAbstract = state.records.filter((r) => !r.abstract).length;
        const rare = terms.filter(([, count]) => count <= 2).slice(-5);
        const recentYear = years.length ? years[years.length - 1][0] : null;
        const recentRecords = recentYear ? state.records.filter((r) => r.year === recentYear).length : 0;
        const signals = state.records.flatMap((r) => extractResearchSignals(r.abstract)).slice(0, 5);
        const cards = [];
        if (terms.length) cards.push({ title: 'Temas pouco frequentes no corpus', text: rare.length ? `Termos com até duas ocorrências: ${rare.map(([t, n]) => `${t} (${n})`).join(', ')}.` : 'Não há termos de baixa frequência suficientes para destacar.', caveat: 'Baixa frequência é apenas uma pista; não demonstra ausência de estudos nem lacuna científica.' });
        if (years.length > 1) cards.push({ title: 'Distribuição temporal', text: `Os registros cobrem ${years[0][0]} a ${years[years.length - 1][0]}. No ano mais recente presente na base (${recentYear}), há ${recentRecords} registros.`, caveat: 'A interpretação de crescimento exige considerar a data de busca e possíveis anos incompletos.' });
        if (journals.length) cards.push({ title: 'Concentração por periódico', text: `Fontes mais frequentes: ${journals.slice(0, 3).map(([j, n]) => `${j} (${n})`).join('; ')}.`, caveat: 'A concentração depende dos metadados de fonte e não representa, por si só, qualidade ou relevância.' });
        if (signals.length) cards.push({ title: 'Menções a limitações e pesquisas futuras', text: signals.join(' '), caveat: 'Trechos extraídos automaticamente de resumos; confira o contexto no artigo completo antes de utilizar.' });
        if (noAbstract) cards.push({ title: 'Completude dos metadados', text: `${noAbstract} de ${state.records.length} registros não possuem resumo no arquivo importado.`, caveat: 'Considere complementar os metadados para reduzir limitações na triagem e na síntese.' });
        if (!cards.length) cards.push({ title: 'Base importada', text: `${state.records.length} registros únicos disponíveis para análise.`, caveat: 'A interpretação depende da triagem e leitura crítica dos estudos.' });
        target.innerHTML = cards.slice(0, 5).map((c) => `<article class="opportunity-card"><b>${esc(c.title)}</b><p>${esc(c.text)}</p><span class="caveat">${esc(c.caveat)}</span></article>`).join('');
    }

    function render() {
        const included = state.records.filter((r) => r.decision === 'included').length;
        const pending = state.records.filter((r) => r.decision === 'pending' || r.decision === 'maybe').length;
        setText('totalPub', state.importedTotal || state.records.length + state.duplicates);
        setText('totalUnicos', state.records.length);
        setText('duplicados', `${state.duplicates} duplicatas identificadas`);
        setText('totalIncluidos', included);
        setText('taxaInclusao', `${state.records.length ? Math.round(included / state.records.length * 100) : 0}% dos registros únicos`);
        setText('totalPendentes', pending);
        updateYearFilter(); renderFlow(); renderTable(); drawCharts(); renderOpportunities();
        renderExecutionStatus();
    }

    function renderExecutionStatus() {
        const ex = state.execution;
        const hasData = ex.searchDate || ex.rawCount !== '' || ex.filters || ex.notes;
        setText('statusExecucao', hasData ? `Registro local salvo. Data: ${ex.searchDate || 'não informada'} · Total bruto informado: ${ex.rawCount || 'não informado'}.` : 'Nenhuma execução de busca foi registrada.');
    }

    function openTriage(id) {
        const record = state.records.find((r) => r.id === id); if (!record) return;
        state.activeRecordId = id;
        $('detalheRegistro').innerHTML = `<b>${esc(record.title)}</b><div class="detail-meta">${esc(record.authors || 'Autores não informados')} · ${esc(record.journal || 'Fonte não informada')} · ${esc(record.year || 'Ano não informado')}</div>${record.doi ? `<div class="detail-meta">DOI: ${esc(record.doi)}</div>` : ''}<div class="detail-abstract">${esc(record.abstract || 'Resumo não disponível no arquivo importado.')}</div>`;
        $('decisaoRegistro').value = record.decision || 'pending';
        $('motivoRegistro').value = record.reason || '';
        if ($('textoCompleto')) $('textoCompleto').value = record.fullTextStatus || 'not_checked';
        if ($('lacunasRegistro')) $('lacunasRegistro').value = record.researchGaps || '';
        $('modalTriagem').classList.add('open'); $('modalTriagem').setAttribute('aria-hidden', 'false');
    }

    function closeModal() { $('modalTriagem')?.classList.remove('open'); $('modalTriagem')?.setAttribute('aria-hidden', 'true'); state.activeRecordId = null; }
    function download(filename, content, mime = 'text/plain;charset=utf-8') {
        const blob = new Blob([content], { type: mime }), url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
    }
    function exportCSV() {
        const columns = ['title', 'authors', 'year', 'journal', 'doi', 'abstract', 'keywords', 'indexedKeywords', 'type', 'country', 'affiliations', 'source', 'decision', 'reason', 'fullTextStatus', 'researchGaps'];
        const quote = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const csv = [columns.join(','), ...state.records.map((r) => columns.map((c) => quote(r[c])).join(','))].join('\r\n');
        download('capital-research-publicacoes-triagem.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
    }
    function exportAll() {
        readExecutionForm();
        download('capital-research-backup-rsl.json', JSON.stringify({ exportedAt: new Date().toISOString(), protocol: getProtocol(), execution: state.execution, records: state.records, duplicates: state.duplicates, importedTotal: state.importedTotal }, null, 2), 'application/json;charset=utf-8');
    }
    function exportProtocol() { download('protocolo-rsl-mercado-capitais.json', JSON.stringify({ ...getProtocol(), execution: state.execution }, null, 2), 'application/json;charset=utf-8'); }
    function exportFlow() {
        const rows = [
            ['Etapa', 'Quantidade', 'Observação'],
            ['Registros importados (contagem de arquivos)', state.importedTotal, 'Pode diferir do total bruto da Scopus'],
            ['Total bruto informado pela Scopus', state.execution.rawCount, 'Informado manualmente pelo pesquisador'],
            ['Duplicatas identificadas', state.duplicates, 'Deduplicação automática; revisar manualmente'],
            ['Registros únicos', state.records.length, 'Registros mantidos após deduplicação'],
            ['Incluídos', state.records.filter((r) => r.decision === 'included').length, 'Decisão registrada na plataforma'],
            ['Excluídos', state.records.filter((r) => r.decision === 'excluded').length, 'Conferir justificativa individual'],
            ['Dúvida / texto completo', state.records.filter((r) => r.decision === 'maybe').length, 'Aguardando decisão final']
        ];
        const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
        download('registro-fluxo-selecao-rsl.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
    }

    function bindEvents() {
        ['importarArquivo', 'importarTabela'].forEach((id) => $(id)?.addEventListener('change', (e) => { importFiles([...e.target.files]); e.target.value = ''; }));
        $('salvarProtocolo')?.addEventListener('click', () => { save(); setText('statusProtocolo', 'Protocolo salvo localmente neste navegador.'); });
        $('copiarBusca')?.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(value('expressao')); setText('statusProtocolo', 'Expressão de busca copiada.'); }
            catch { setText('statusProtocolo', 'Não foi possível copiar automaticamente. Selecione e copie a expressão manualmente.'); }
        });
        $('abrirProtocolo')?.addEventListener('click', () => $('protocolo')?.scrollIntoView({ behavior: 'smooth' }));
        $('baixarProtocolo')?.addEventListener('click', exportProtocol);
        $('exportarCSV')?.addEventListener('click', exportCSV);
        $('exportarTudo')?.addEventListener('click', exportAll);
        $('salvarExecucao')?.addEventListener('click', () => { save(); setText('statusExecucao', 'Registro da busca salvo localmente. Confirme se os dados correspondem à execução real na Scopus.'); });
        $('exportarFluxo')?.addEventListener('click', exportFlow);
        ['pergunta', 'baseDados', 'periodo', 'expressao', 'inclusao', 'exclusao', 'dataBusca', 'quantidadeBruta', 'filtrosBusca', 'observacoesBusca'].forEach((id) => $(id)?.addEventListener('change', save));
        ['filtroTexto', 'filtroDecisao', 'filtroAno'].forEach((id) => $(id)?.addEventListener(id === 'filtroTexto' ? 'input' : 'change', () => { state.page = 1; renderTable(); }));
        $('corpoPublicacoes')?.addEventListener('click', (e) => { const btn = e.target.closest('[data-triage]'); if (btn) openTriage(btn.dataset.triage); });
        $('fecharModal')?.addEventListener('click', closeModal); $('cancelarTriagem')?.addEventListener('click', closeModal);
        $('modalTriagem')?.addEventListener('click', (e) => { if (e.target === $('modalTriagem')) closeModal(); });
        $('salvarTriagem')?.addEventListener('click', () => {
            const record = state.records.find((r) => r.id === state.activeRecordId); if (!record) return;
            record.decision = value('decisaoRegistro'); record.reason = value('motivoRegistro').trim();
            record.fullTextStatus = value('textoCompleto'); record.researchGaps = value('lacunasRegistro').trim();
            save(); closeModal(); render();
        });
        $('paginaAnterior')?.addEventListener('click', () => { state.page = Math.max(1, state.page - 1); renderTable(); });
        $('paginaProxima')?.addEventListener('click', () => { state.page++; renderTable(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    }

    function init() { load(); bindEvents(); render(); }
    document.addEventListener('DOMContentLoaded', init);
})();
