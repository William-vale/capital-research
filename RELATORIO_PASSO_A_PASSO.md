# Plataforma web proposta, ainda em desenvolvimento, para apoio à Revisão Sistemática da Literatura (RSL) sobre mercado de capitais.

## 1. Apresentação
O Capital Research é uma plataforma web para apoiar pesquisadores iniciantes no acesso ao estado da arte da literatura científica sobre o mercado de capitais. Organiza metadados bibliográficos, acompanha etapas de seleção da Revisão Sistemática da Literatura (RSL) e apresenta indicadores exploratórios. Foi construída em HTML, CSS e JavaScript. A coleta bibliográfica nesta versão ocorre pela exportação Scopus em CSV/BibTeX e importação no dashboard; não requer R.

## 2. Acesso local
1. Baixe e extraia o ZIP do projeto.
2. Abra `index.html` em Chrome, Edge ou Firefox atualizado.
3. A página apresenta indicadores, gráficos, protocolo, publicações, oportunidades e etapas metodológicas.

Não é necessário instalar dependências. Chart.js e fontes são carregados por CDN, portanto conexão com a internet habilita gráficos e fontes externas. A importação de arquivos locais funciona no navegador.

## 3. Publicação no GitHub Pages
1. Acesse o repositório GitHub do trabalho.
2. Substitua os arquivos antigos pelos arquivos deste projeto.
3. Envie (commit e push) os arquivos para a branch principal, normalmente `main`.
4. Abra **Settings → Pages**.
5. Em **Build and deployment**, selecione **Deploy from a branch**.
6. Escolha branch `main` e pasta `/ (root)` e salve.
7. Aguarde a publicação e abra a URL apresentada pelo GitHub Pages.

O arquivo inicial deve se chamar `index.html` e permanecer na raiz publicada.

## 4. Etapa 1 — Protocolo RSL
1. Acesse **Protocolo RSL**.
2. Ajuste a pergunta de pesquisa.
3. Confirme base, período, idiomas e tipos documentais.
4. Revise expressão de busca e critérios de inclusão/exclusão com o orientador.
5. Clique **Salvar protocolo**.
6. Use **Copiar expressão de busca** e leve a consulta à busca avançada da Scopus.
7. Exporte o protocolo JSON para preservar a versão aprovada.

A expressão carregada é proposta inicial. Registre a versão final realmente executada.

## 5. Etapa 2 — Busca e coleta na Scopus
1. Abra a busca avançada da Scopus pelo link no dashboard.
2. Cole a expressão aprovada e execute a busca.
3. Aplique filtros definidos no protocolo.
4. Registre data, expressão exata e total de resultados.
5. Exporte como CSV ou BibTeX, incluindo título, autores, ano, fonte/periódico, DOI, resumo e palavras-chave quando disponíveis.
6. Salve os arquivos exportados.

O dashboard não realiza login nem consulta a API Scopus. Assim, não armazena credenciais pessoais ou institucionais no navegador e respeita as permissões de acesso da base.

## 6. Etapa 3 — Importação e deduplicação
1. Clique **Importar Scopus CSV / BibTeX**.
2. Selecione um ou mais arquivos exportados.
3. Confira total de registros e duplicatas ignoradas.
4. O sistema tenta identificar duplicatas pelo DOI; sem DOI, usa título normalizado e ano.
5. Confira manualmente títulos semelhantes, versões online/impresso e metadados incompletos.

## 7. Etapa 4 — Triagem
1. Vá a **Publicações e triagem**.
2. Pesquise por título, autor, DOI ou palavra-chave; filtre por ano ou decisão.
3. Clique **Avaliar**.
4. Marque **Incluir**, **Excluir** ou **Dúvida / consultar texto completo**.
5. Registre justificativa para cada exclusão.
6. Salve a decisão.

As decisões ficam no armazenamento local do navegador. Não limpe os dados antes de exportar backup.

## 8. Etapa 5 — Análise
A visão geral apresenta registros importados, únicos, duplicatas, estudos incluídos e pendentes, distribuição anual, palavras-chave frequentes e andamento da triagem. Oportunidades apresenta pistas exploratórias derivadas dos metadados. Não são conclusões científicas automáticas: devem ser confrontadas com leitura integral e síntese crítica.

## 9. Etapa 6 — Exportação e backup
- **Exportar CSV:** base de publicações com decisão e justificativa.
- **Exportar base e decisões:** backup JSON com protocolo, registros e decisões.
- **Exportar protocolo JSON:** configuração da revisão.

Recomenda-se exportar backup ao final de cada sessão e manter cópias dos arquivos originais Scopus.

## 10. Estrutura técnica
| Arquivo | Finalidade |
|---|---|
| `index.html` | Estrutura da interface e seções |
| `style.css` | Identidade visual, componentes e responsividade |
| `app.js` | Importação, deduplicação, triagem, gráficos e exportação |
| `PROTOCOLO_RSL.md` | Protocolo metodológico proposto |
| `README.md` | Instalação, execução e limitações |

## 11. Metodologia do produto
A construção acompanha as etapas propostas: (1) definição de protocolo RSL; (2) busca e coleta na Scopus com exportação de metadados; (3) desenvolvimento de plataforma web em JavaScript para organizar e disponibilizar resultados; e (4) publicação em hospedagem estática, como GitHub Pages.

## 12. Resultados esperados e limitações
Espera-se facilitar o acesso de pesquisadores iniciantes ao panorama da literatura em mercado de capitais e apoiar a identificação de temas que merecem investigação. A ferramenta não substitui a base Scopus, a leitura dos artigos nem a avaliação metodológica. Como a pesquisa ainda precisa ser executada, não se afirmam resultados empíricos ou conclusões sobre o estado da arte. Os indicadores refletem o corpus somente após importação de dados reais e conclusão da triagem.

## 13. Checklist de conclusão
- [ ] Validar pergunta e protocolo com orientador.
- [ ] Testar e aprovar expressão de busca.
- [ ] Executar busca Scopus e registrar data/filtros.
- [ ] Exportar e preservar arquivos originais.
- [ ] Importar todos os resultados relevantes.
- [ ] Conferir duplicatas.
- [ ] Concluir triagem e justificar exclusões.
- [ ] Ler textos completos dos estudos elegíveis.
- [ ] Realizar extração padronizada e síntese crítica.
- [ ] Exportar dados, decisões e backups.
- [ ] Publicar dashboard e testar acesso público.
- [ ] Atualizar relatório com números reais e limitações observadas.


## Situação atual da proposta

A presente proposta reflete o desenvolvimento de um potencial produto técnico, denominado Capital Research, concebido para apoiar pesquisadores iniciantes no acesso ao estado da arte da literatura científica sobre o mercado de capitais.

É importante destacar que o produto ainda não se encontra concluído. A plataforma apresentada representa uma estrutura inicial em desenvolvimento, cujas funcionalidades, metodologia de Revisão Sistemática da Literatura (RSL) e recursos de análise bibliométrica ainda dependem de validação, aprimoramento e aplicação com dados científicos efetivamente coletados.

Da mesma forma, a pesquisa bibliográfica ainda deverá ser executada conforme o protocolo RSL estabelecido, incluindo a realização das buscas na base Scopus, a seleção dos estudos, a análise dos resultados e a identificação fundamentada de possíveis oportunidades de pesquisa.

Portanto, os indicadores, gráficos e análises disponibilizados pela plataforma possuem caráter demonstrativo enquanto não forem alimentados e validados com os dados reais da revisão.

O resultado esperado é a construção de uma plataforma web de acesso público que reúna informações sobre a produção científica em mercado de capitais, facilitando a compreensão do estado da arte e auxiliando na identificação de possíveis caminhos para pesquisas futuras.
