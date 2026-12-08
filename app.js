
(() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const STORE = 'capitalResearchRSL_v1';

    let records = [];
    let duplicates = 0;
    let currentPage = 1;
    let pageSize = 8;
    let activeRecord = null;
    let annualChart = null;
    let termsChart = null;

    const stateLabel = {
        pending: 'Pendente',
        included: 'Incluído',
        excluded: 'Excluído',
        maybe: 'Dúvida'
    };

    // Proteção de conteúdo HTML
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));

    // Normalização de textos
    const norm = s => String(s ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

    const textVal = (obj, keys) => {
        for (const k of keys) {
            const key = Object.keys(obj).find(
                x => norm(x) === norm(k)
            );

            if (key && obj[key]) {
                return String(obj[key]).trim();
            }
        }

        return '';
    };

    const parseAuthors = s => String(s || '')
        .split(/;|\band\b/i)
        .map(x => x.trim())
        .filter(Boolean);

    // =====================================================
    // 1. LEITURA DE ARQUIVOS CSV
    // =====================================================

    function csvParse(text) {
        let rows = [];
        let row = [];
        let cell = '';
        let quoted = false;

        for (let i = 0; i < text.length; i++) {
            const c = text[i];
            const n = text[i + 1];

            if (c === '"' && quoted && n === '"') {
                cell += '"';
                i++;
            } else if (c === '"') {
                quoted = !quoted;
            } else if (c === ',' && !quoted) {
                row.push(cell);
                cell = '';
            } else if (
                (c === '\n' || c === '\r') &&
                !quoted
            ) {
                if (c === '\r' && n === '\n') i++;

                row.push(cell);

                if (row.some(v => v.trim())) {
                    rows.push(row);
                }

                row = [];
                cell = '';
            } else {
                cell += c;
            }
        }

        row.push(cell);

        if (row.some(v => v.trim())) {
            rows.push(row);
        }

        if (!rows.length) return [];

        const headers = rows.shift().map(x => x.trim());

        return rows.map(r =>
            Object.fromEntries(
                headers.map((h, i) => [
                    h,
                    (r[i] || '').trim()
                ])
            )
        );
    }

    // =====================================================
    // 2. LEITURA DE ARQUIVOS BIBTEX
    // =====================================================

    function bibParse(src) {
        const entries = [];

        const re = /@([a-zA-Z]+)\s*\{\s*([^,]+)\s*,([\s\S]*?)\n?\s*\}/g;

        let m;

        while ((m = re.exec(src))) {
            const fields = {
                entrytype: m[1],
                citekey: m[2].trim()
            };

            const body = m[3];

            const fr = /([\w-]+)\s*=\s*(\{([\s\S]*?)\}|"([\s\S]*?)"|([^,\n]+))\s*,?/g;

            let f;

            while ((f = fr.exec(body))) {
                fields[f[1]] = String(
                    f[3] ?? f[4] ?? f[5] ?? ''
                ).replace(/[{}]/g, '').trim();
            }

            entries.push(fields);
        }

        return entries;
    }

    // =====================================================
    // 3. PADRONIZAÇÃO DOS REGISTROS
    // =====================================================

    function mapRecord(o, source = 'Scopus') {
        const title = textVal(o, [
            'Title',
            'Document Title',
            'Article Title',
            'title'
        ]);

        const year = textVal(o, [
            'Year',
            'Publication Year',
            'Cover Date',
            'year'
        ]);

        const authors = textVal(o, [
            'Authors',
            'Author(s) ID',
            'Author',
            'author'
        ]);

        const journal = textVal(o, [
            'Source title',
            'Source Title',
            'Publication Name',
            'Journal',
            'journal'
        ]);

        const doi = textVal(o, ['DOI', 'doi']);

        const abstract = textVal(o, [
            'Abstract',
            'Description',
            'abstract'
        ]);

        const keywords = textVal(o, [
            'Author Keywords',
            'Index Keywords',
            'Keywords',
            'keyword'
        ]);

        const link = textVal(o, [
            'Link',
            'URL',
            'url'
        ]);

        const type = textVal(o, [
            'Document Type',
            'Type',
            'entrytype'
        ]);

        return {
            id: 'r' + Math.random().toString(36).slice(2, 10),
            title: title || '(Título não informado)',
            year: (year.match(/\d{4}/) || [])[0] || '',
            authors,
            journal,
            doi,
            abstract,
            keywords,
            link,
            type,
            source,
            decision: 'pending',
            reason: ''
        };
    }

    // =====================================================
    // 4. IDENTIFICAÇÃO DE DUPLICATAS
    // =====================================================

    function duplicateKey(r) {
        return r.doi
            ? norm(r.doi)
            : norm(r.title) + '_' + r.year;
    }

    function addImported(items, source) {
        const mapped = items
            .map(x => mapRecord(x, source))
            .filter(r =>
                r.title !== '(Título não informado)' || r.doi
            );

        let seen = new Set(records.map(duplicateKey));

        let added = 0;
        let dups = 0;

        for (const r of mapped) {
            const k = duplicateKey(r);

            if (seen.has(k)) {
                dups++;
                continue;
            }

            seen.add(k);
            records.push(r);
            added++;
        }

        duplicates += dups;

        saveLocal();
        render();

        $('statusProtocolo').textContent =
            `Importação concluída: ${added} novos registros e ${dups} duplicatas ignoradas.`;
    }

    // =====================================================
    // 5. IMPORTAÇÃO DOS ARQUIVOS
    // =====================================================

    async function importFiles(files) {
        for (const file of files) {
            try {
                const raw = await file.text();

                if (
                    /\.bib(tex)?$/i.test(file.name) ||
                    /^\s*@\w+\s*\{/m.test(raw)
                ) {
                    const rows = bibParse(raw);

                    addImported(rows, 'Scopus / BibTeX');

                } else {
                    const rows = csvParse(
                        raw.replace(/^\uFEFF/, '')
                    );

                    if (!rows.length) {
                        throw Error('CSV vazio ou sem cabeçalho.');
                    }

                    addImported(rows, 'Scopus / CSV');
                }

            } catch (e) {
                $('statusProtocolo').textContent =
                    `Erro em ${file.name}: ${e.message}`;
            }
        }
    }

    // =====================================================
    // 6. ARMAZENAMENTO LOCAL
    // =====================================================

    function saveLocal() {
        try {
            localStorage.setItem(
                STORE,
                JSON.stringify({
                    records,
                    duplicates,
                    protocol: getProtocol()
                })
            );

        } catch (e) {
            $('statusProtocolo').textContent =
                'Não foi possível salvar no navegador. Exporte os dados para não perdê-los.';
        }
    }

    function getProtocol() {
        return Object.fromEntries(
            [
                'pergunta',
                'baseDados',
                'periodo',
                'expressao',
                'inclusao',
                'exclusao'
            ].map(id => [
                id,
                $(id).value
            ])
        );
    }

    function loadLocal() {
        try {
            const data = JSON.parse(
                localStorage.getItem(STORE) || '{}'
            );

            records = Array.isArray(data.records)
                ? data.records
                : [];

            duplicates = Number(data.duplicates) || 0;

            if (data.protocol) {
                Object.entries(data.protocol).forEach(([k, v]) => {
                    if ($(k)) {
                        $(k).value = v;
                    }
                });
            }

        } catch {
            records = [];
            duplicates = 0;
        }
    }

    // =====================================================
    // 7. INDICADORES BIBLIOMÉTRICOS
    // =====================================================

    function yearCounts() {
        const counts = {};

        records.forEach(r => {
            if (/^\d{4}$/.test(r.year)) {
                counts[r.year] = (counts[r.year] || 0) + 1;
            }
        });

        return Object.entries(counts)
            .sort((a, b) => a[0] - b[0]);
    }

    function keywordCounts() {
        const stop = new Set([
            'the', 'and', 'for', 'with',
            'from', 'this', 'that', 'study',
            'analysis', 'evidence', 'market',
            'markets', 'capital', 'using',
            'based', 'uma', 'com', 'para',
            'sobre', 'dos', 'das', 'theory',
            'model'
        ]);

        const c = {};

        records.forEach(r => {
            String(r.keywords + ';' + r.title)
                .split(/[;,|]/)
                .forEach(t => {
                    let s = t.trim().toLowerCase();

                    if (
                        s.length > 3 &&
                        !stop.has(s) &&
                        !/^[0-9]+$/.test(s)
                    ) {
                        c[s] = (c[s] || 0) + 1;
                    }
                });
        });

        return Object.entries(c)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);
    }

    // =====================================================
    // 8. CONSTRUÇÃO DOS GRÁFICOS
    // =====================================================

    function drawCharts() {
        if (!window.Chart) return;

        const years = yearCounts();

        annualChart?.destroy();

        annualChart = new Chart(
            $('graficoAnual'),
            {
                type: 'bar',

                data: {
                    labels: years.map(x => x[0]),

                    datasets: [{
                        label: 'Publicações',
                        data: years.map(x => x[1]),
                        backgroundColor: '#ff8c36',
                        borderRadius: 4,
                        maxBarThickness: 35
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            display: false
                        },

                        tooltip: {
                            backgroundColor: '#17212d'
                        }
                    },

                    scales: {
                        x: {
                            grid: {
                                display: false
                            },

                            ticks: {
                                color: '#8996a6',
                                font: {
                                    size: 9
                                }
                            }
                        },

                        y: {
                            beginAtZero: true,

                            ticks: {
                                precision: 0,
                                color: '#8996a6',
                                font: {
                                    size: 9
                                }
                            },

                            grid: {
                                color: 'rgba(140,155,175,.12)'
                            }
                        }
                    }
                }
            }
        );

        const terms = keywordCounts();

        termsChart?.destroy();

        termsChart = new Chart(
            $('graficoTermos'),
            {
                type: 'bar',

                data: {
                    labels: terms.map(x => x[0]),

                    datasets: [{
                        data: terms.map(x => x[1]),
                        backgroundColor: '#bd7138',
                        borderRadius: 3,
                        maxBarThickness: 14
                    }]
                },

                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            display: false
                        }
                    },

                    scales: {
                        x: {
                            beginAtZero: true,

                            ticks: {
                                precision: 0,
                                color: '#8996a6',
                                font: {
                                    size: 8
                                }
                            },

                            grid: {
                                color: 'rgba(140,155,175,.1)'
                            }
                        },

                        y: {
                            ticks: {
                                color: '#aab5c1',
                                font: {
                                    size: 9
                                }
                            },

                            grid: {
                                display: false
                            }
                        }
                    }
                }
            }
        );

        $('termosVazios').style.display =
            terms.length ? 'none' : 'block';

        $('periodoAnalise').textContent =
            years.length
                ? `${years[0][0]}–${years[years.length - 1][0]}`
                : 'Aguardando importação';
    }

    // =====================================================
    // 9. ATUALIZAÇÃO DOS INDICADORES
    // =====================================================

    function render() {
        const unique = records.length;

        const inc = records.filter(
            r => r.decision === 'included'
        ).length;

        const exc = records.filter(
            r => r.decision === 'excluded'
        ).length;

        const pend = records.filter(
            r =>
                r.decision === 'pending' ||
                r.decision === 'maybe'
        ).length;

        $('totalPub').textContent = unique + duplicates;

        $('totalUnicos').textContent = unique;

        $('duplicados').textContent =
            `${duplicates} duplicatas ignoradas`;

        $('totalIncluidos').textContent = inc;

        $('taxaInclusao').textContent =
            `${unique ? Math.round(inc / unique * 100) : 0}% dos registros únicos`;

        $('totalPendentes').textContent = pend;

        $('fIdentificados').textContent = unique + duplicates;
        $('fUnicos').textContent = unique;
        $('fIncluidos').textContent = inc;
        $('fExcluidos').textContent = exc;

        [
            ['fUnicos', unique],
            ['fIncluidos', inc],
            ['fExcluidos', exc]
        ].forEach(([id, n]) => {
            const bar = $(id).parentElement.querySelector('i');

            bar.style.width =
                (unique ? Math.min(100, n / unique * 100) : 0) + '%';
        });

        updateYearFilter();
        renderTable();
        drawCharts();
        renderOpportunities();
    }

    // =====================================================
    // 10. FILTRO DE ANO
    // =====================================================

    function updateYearFilter() {
        const sel = $('filtroAno');
        const old = sel.value;

        const ys = [
            ...new Set(
                records.map(r => r.year).filter(Boolean)
            )
        ].sort().reverse();

        sel.innerHTML =
            '<option value="all">Todos os anos</option>' +
            ys.map(y =>
                `<option value="${esc(y)}">${esc(y)}</option>`
            ).join('');

        if (ys.includes(old)) {
            sel.value = old;
        }
    }

    // =====================================================
    // 11. FILTRO DE PUBLICAÇÕES
    // =====================================================

    function filtered() {
        const q = $('filtroTexto').value.toLowerCase();
        const d = $('filtroDecisao').value;
        const y = $('filtroAno').value;

        return records.filter(r =>
            (d === 'all' || r.decision === d) &&
            (y === 'all' || r.year === y) &&
            (
                !q ||
                [
                    r.title,
                    r.authors,
                    r.journal,
                    r.doi,
                    r.keywords,
                    r.abstract
                ].join(' ').toLowerCase().includes(q)
            )
        );
    }

    // =====================================================
    // 12. TABELA DE PUBLICAÇÕES
    // =====================================================

    function renderTable() {
        const rows = filtered();

        const pages = Math.max(
            1,
            Math.ceil(rows.length / pageSize)
        );

        currentPage = Math.min(currentPage, pages);

        const slice = rows.slice(
            (currentPage - 1) * pageSize,
            currentPage * pageSize
        );

        $('corpoPublicacoes').innerHTML =
            slice.length
                ? slice.map(r => `
                <tr>
                    <td>
                        <div class="pub-title">
                            ${esc(r.title)}
                        </div>

                        <div class="pub-meta">
                            ${esc(r.authors || 'Autor não informado')}
                            ·
                            ${esc(r.journal || 'Fonte não informada')}

                            ${r.doi
                        ? `· <a class="doi-link"
                                    target="_blank"
                                    rel="noopener"
                                    href="https://doi.org/${encodeURIComponent(r.doi)}">
                                    DOI
                                   </a>`
                        : ''
                    }
                        </div>
                    </td>

                    <td>${esc(r.year || '—')}</td>

                    <td>${esc(r.source)}</td>

                    <td>
                        <span class="decision ${esc(r.decision)}">
                            ${stateLabel[r.decision]}
                        </span>
                    </td>

                    <td>
                        <button
                            class="triage-btn"
                            data-triage="${esc(r.id)}">
                            Avaliar
                        </button>
                    </td>
                </tr>
            `).join('')
                : `
                <tr>
                    <td colspan="5" class="table-empty">
                        ${records.length
                    ? 'Nenhum resultado para os filtros selecionados.'
                    : 'Nenhuma publicação importada. Exporte os resultados da Scopus em CSV ou BibTeX e importe aqui.'
                }
                    </td>
                </tr>
            `;

        $('contagemTabela').textContent =
            `${rows.length} registros · página ${currentPage}/${pages}`;

        $('paginaAnterior').disabled = currentPage <= 1;
        $('paginaProxima').disabled = currentPage >= pages;
    }

    // =====================================================
    // 13. IDENTIFICAÇÃO DE OPORTUNIDADES
    // =====================================================

    function renderOpportunities() {
        const terms = keywordCounts();

        const included = records.filter(
            r => r.decision === 'included'
        );

        if (!records.length) {
            $('listaOportunidades').innerHTML = `
            <div class="opportunity-card">
                <span class="op-icon">⌕</span>

                <b>Aguardando dados</b>

                <p>
                    Importe publicações para identificar temas
                    recorrentes e tópicos que merecem investigação adicional.
                </p>
            </div>
        `;

            return;
        }

        const allTerms = terms.slice(0, 6);
        const opportunities = [];

        if (allTerms.length) {
            opportunities.push({
                title: 'Temas mais presentes',

                desc:
                    `Termos frequentes nos metadados: ${allTerms.slice(0, 4).map(x => x[0]).join(', ')
                    }. Investigue como esses tópicos se relacionam e evoluem.`
            });
        }

        const years = yearCounts();

        if (years.length > 1) {
            opportunities.push({
                title: 'Evolução temporal',

                desc:
                    `A base cobre ${years[0][0]} a ${years[years.length - 1][0]
                    }. Compare períodos e identifique mudanças na agenda de pesquisa.`
            });
        }

        const noAbstract = records.filter(
            r => !r.abstract
        ).length;

        if (noAbstract) {
            opportunities.push({
                title: 'Metadados incompletos',

                desc:
                    `${noAbstract} registros não possuem resumo. Complemente os metadados antes de concluir a síntese temática.`
            });
        }

        const few = terms
            .filter(x => x[1] === 1)
            .slice(0, 4);

        if (few.length) {
            opportunities.push({
                title: 'Tópicos pouco frequentes',

                desc:
                    `Termos observados uma única vez: ${few.map(x => x[0]).join(', ')
                    }. Verifique nos textos completos se representam linhas emergentes ou apenas variações de indexação.`
            });
        }

        if (included.length) {
            opportunities.push({
                title: 'Corpus incluído',

                desc:
                    `${included.length} estudos foram marcados como incluídos. A leitura integral e a extração padronizada devem fundamentar a síntese final.`
            });
        }

        $('listaOportunidades').innerHTML =
            opportunities.slice(0, 3).map((o, i) => `
            <div class="opportunity-card">
                <span class="op-icon">
                    ${['⌁', '◷', '✧'][i]}
                </span>

                <b>${esc(o.title)}</b>

                <p>${esc(o.desc)}</p>
            </div>
        `).join('');
    }

    // =====================================================
    // 14. MODAL DE TRIAGEM
    // =====================================================

    function openTriage(id) {
        activeRecord = records.find(
            r => r.id === id
        );

        if (!activeRecord) return;

        $('detalheRegistro').innerHTML = `
        <b>${esc(activeRecord.title)}</b>
        <br>

        ${esc(activeRecord.authors)}
        ·
        ${esc(activeRecord.journal)}
        ·
        ${esc(activeRecord.year)}

        <br>

        ${activeRecord.doi
                ? `DOI: ${esc(activeRecord.doi)}<br>`
                : ''
            }

        ${activeRecord.abstract
                ? `<br>${esc(activeRecord.abstract.slice(0, 900))}
                    ${activeRecord.abstract.length > 900 ? '…' : ''}`
                : '<br><i>Resumo não disponível no arquivo importado.</i>'
            }
    `;

        $('decisaoRegistro').value =
            activeRecord.decision;

        $('motivoRegistro').value =
            activeRecord.reason || '';

        $('modalTriagem').classList.add('open');

        $('modalTriagem').setAttribute(
            'aria-hidden',
            'false'
        );
    }

    function closeModal() {
        $('modalTriagem').classList.remove('open');

        $('modalTriagem').setAttribute(
            'aria-hidden',
            'true'
        );

        activeRecord = null;
    }

    // =====================================================
    // 15. EXPORTAÇÃO DE ARQUIVOS
    // =====================================================

    function download(
        name,
        content,
        type = 'text/plain;charset=utf-8'
    ) {
        const blob = new Blob(
            [content],
            { type }
        );

        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');

        a.href = url;
        a.download = name;

        a.click();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );
    }

    // Exportação CSV
    function exportCSV() {
        const cols = [
            'title',
            'authors',
            'year',
            'journal',
            'doi',
            'abstract',
            'keywords',
            'type',
            'source',
            'decision',
            'reason'
        ];

        const quote = v =>
            '"' + String(v ?? '').replace(/"/g, '""') + '"';

        const lines = [
            cols.join(','),

            ...records.map(r =>
                cols.map(c => quote(r[c])).join(',')
            )
        ];

        download(
            'publicacoes-triagem-rsl.csv',
            '\uFEFF' + lines.join('\r\n'),
            'text/csv;charset=utf-8'
        );
    }

    // Backup completo
    function exportAll() {
        download(
            'backup-pesquisa-mercado-capitais.json',

            JSON.stringify({
                exportedAt: new Date().toISOString(),
                protocol: getProtocol(),
                records,
                duplicates
            }, null, 2),

            'application/json;charset=utf-8'
        );
    }

    // =====================================================
    // 16. INICIALIZAÇÃO DO SISTEMA
    // =====================================================

    function init() {

        loadLocal();

        render();

        // Importação de arquivos
        $('importarArquivo').addEventListener(
            'change',
            e => {
                importFiles([...e.target.files]);
                e.target.value = '';
            }
        );

        $('importarTabela').addEventListener(
            'change',
            e => {
                importFiles([...e.target.files]);
                e.target.value = '';
            }
        );

        // Salvar protocolo
        $('salvarProtocolo').addEventListener(
            'click',
            () => {
                saveLocal();

                $('statusProtocolo').textContent =
                    'Protocolo salvo neste navegador.';
            }
        );

        // Copiar expressão de busca
        $('copiarBusca').addEventListener(
            'click',
            async () => {
                try {
                    await navigator.clipboard.writeText(
                        $('expressao').value
                    );

                    $('statusProtocolo').textContent =
                        'Expressão de busca copiada.';

                } catch {
                    $('statusProtocolo').textContent =
                        'Selecione e copie a expressão manualmente.';
                }
            }
        );

        // Navegação até protocolo
        $('abrirProtocolo').addEventListener(
            'click',
            () => $('protocolo').scrollIntoView({
                behavior: 'smooth'
            })
        );

        // Exportar protocolo
        $('baixarProtocolo').addEventListener(
            'click',
            () => download(
                'protocolo-rsl-mercado-capitais.json',

                JSON.stringify(
                    getProtocol(),
                    null,
                    2
                ),

                'application/json'
            )
        );

        // Exportações
        $('exportarCSV').addEventListener(
            'click',
            exportCSV
        );

        $('exportarTudo').addEventListener(
            'click',
            exportAll
        );

        // Filtros
        [
            'filtroTexto',
            'filtroDecisao',
            'filtroAno'
        ].forEach(id => {
            $(id).addEventListener(
                id === 'filtroTexto' ? 'input' : 'change',
                () => {
                    currentPage = 1;
                    renderTable();
                }
            );
        });

        // Abrir triagem
        $('corpoPublicacoes').addEventListener(
            'click',
            e => {
                const b = e.target.closest('[data-triage]');

                if (b) {
                    openTriage(b.dataset.triage);
                }
            }
        );

        // Fechar modal
        $('fecharModal').addEventListener(
            'click',
            closeModal
        );

        $('cancelarTriagem').addEventListener(
            'click',
            closeModal
        );

        $('modalTriagem').addEventListener(
            'click',
            e => {
                if (e.target === $('modalTriagem')) {
                    closeModal();
                }
            }
        );

        // Salvar decisão da triagem
        $('salvarTriagem').addEventListener(
            'click',
            () => {
                if (!activeRecord) return;

                activeRecord.decision =
                    $('decisaoRegistro').value;

                activeRecord.reason =
                    $('motivoRegistro').value.trim();

                saveLocal();

                closeModal();

                render();
            }
        );

        // Paginação
        $('paginaAnterior').addEventListener(
            'click',
            () => {
                currentPage--;
                renderTable();
            }
        );

        $('paginaProxima').addEventListener(
            'click',
            () => {
                currentPage++;
                renderTable();
            }
        );

        // Salvamento automático do protocolo
        [
            'pergunta',
            'baseDados',
            'periodo',
            'expressao',
            'inclusao',
            'exclusao'
        ].forEach(id => {
            $(id).addEventListener(
                'change',
                saveLocal
            );
        });
    }

    // Inicialização após carregamento do HTML
    document.addEventListener(
        'DOMContentLoaded',
        init
    );

})();
