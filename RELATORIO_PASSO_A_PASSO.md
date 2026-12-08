# Relatório de utilização — Capital Research

## Situação da proposta

A presente proposta reflete um **potencial produto técnico ainda não concluído**. A plataforma é uma estrutura inicial em desenvolvimento. A execução da revisão na Scopus, a validação do protocolo, a triagem dos estudos e a análise crítica ainda precisam ser realizadas para que existam resultados científicos finais.

## 1. Acessar localmente ou Site

1. Baixe e extraia a pasta do projeto.
2. Mantenha `index.html`, `style.css` e `app.js` na mesma pasta.
3. Abra `index.html` em navegador atualizado.
4. Para executar por servidor local, abra um terminal na pasta e execute `python -m http.server 8000`; depois acesse `http://localhost:8000`.

Site: https://william-vale.github.io/capital-research/

## 2. Configurar o protocolo RSL

1. Abra a seção **Protocolo RSL**.
2. Revise a pergunta de pesquisa, a base, o período, a expressão e os critérios de inclusão e exclusão.
3. Valide a estratégia com a orientação acadêmica antes de executá-la.
4. Salve e exporte o protocolo JSON para manter a versão utilizada.

A expressão preenchida na plataforma é uma proposta inicial. Não deve ser descrita como busca executada ou validada sem a execução efetiva na Scopus.

## 3. Executar e registrar a busca na Scopus

1. Acesse a busca avançada da Scopus pelo link do dashboard.
2. Cole a expressão aprovada e aplique os filtros definidos no protocolo.
3. Registre a data, os filtros e o total bruto retornado.
4. Exporte CSV ou BibTeX com título, autores, ano, fonte, DOI, resumo, palavras-chave, tipo documental e afiliações/país, quando disponíveis.
5. Preserve os arquivos brutos exportados.
6. Na seção **Rastreabilidade da busca e seleção**, registre data, total bruto, filtros e observações e salve.

A plataforma não consulta diretamente a API Scopus nem coleta resultados automaticamente.

## 4. Importar e conferir os dados

1. Clique em **Importar Scopus CSV / BibTeX**.
2. Selecione um ou mais arquivos exportados.
3. Confira a quantidade importada e as duplicatas identificadas.
4. A deduplicação usa DOI; quando não há DOI, usa título normalizado e ano.
5. Revise manualmente possíveis duplicatas e registros semelhantes. A rotina automática é uma assistência, não uma decisão metodológica definitiva.

## 5. Realizar a triagem

1. Na seção **Publicações e triagem**, pesquise por título, autor, DOI ou palavra-chave.
2. Clique em **Avaliar**.
3. Marque Pendente, Incluído, Excluído ou Dúvida / texto completo.
4. Registre justificativa para exclusões.
5. Atualize o status do texto completo e registre limitações ou sugestões futuras apenas quando tiverem sido identificadas no resumo ou no artigo.
6. Salve a decisão.

A decisão final permanece sob responsabilidade do pesquisador. A triagem por título e resumo não substitui a leitura integral dos estudos elegíveis.

## 6. Analisar os indicadores

O dashboard apresenta, conforme a disponibilidade dos metadados:

- Evolução anual das publicações;
- Frequência de palavras-chave;
- Periódicos com mais registros;
- Autores mais recorrentes;
- Tipos documentais;
- Países, somente quando o arquivo possuir um campo explícito de país.

As contagens de autores dependem da forma como os nomes são separados e exportados. Confira nomes homônimos, variações e grafias antes de utilizar os números em uma análise acadêmica.

## 7. Interpretar possíveis oportunidades

O módulo exploratório pode destacar termos pouco frequentes, distribuição temporal, concentração por periódico, ausência de resumos e menções a limitações ou pesquisas futuras encontradas em resumos.

Esses elementos são pistas para leitura e investigação. Frequência baixa ou ausência de uma palavra-chave não comprova lacuna científica. A validação depende da leitura dos textos completos e da comparação crítica dos estudos.

## 8. Exportar e preservar os resultados

- **Exportar CSV:** base bibliográfica, decisões, justificativas e campos de triagem.
- **Exportar base e decisões:** backup JSON com protocolo, execução e registros.
- **Exportar protocolo JSON:** cópia dos parâmetros do protocolo.
- **Exportar relatório de seleção CSV:** resumo dos números registrados na plataforma.

Os números informados manualmente como total bruto da Scopus e os registros efetivamente importados são campos diferentes. Confira diferenças antes de apresentar um fluxograma formal da revisão.

## 9. Publicar no GitHub Pages

1. Envie os arquivos do projeto para a branch `main`.
2. No repositório, abra **Settings → Pages**.
3. Em Build and deployment, selecione **Deploy from a branch**.
4. Selecione `main` e `/(root)` e salve.
5. Aguarde a publicação e teste o endereço fornecido pelo GitHub.

## 10. Armazenamento e limitações

Os registros ficam no LocalStorage do navegador utilizado. Não existe sincronização entre dispositivos ou servidor próprio. Limpar os dados do navegador pode apagar a base; faça backups frequentes.

A plataforma não substitui a Scopus, não realiza coleta automática por API, não avalia automaticamente a qualidade metodológica dos artigos e não produz conclusões científicas sem análise do pesquisador.

## 11. Checklist de conclusão da pesquisa

- [ ] Validar e aprovar o protocolo.
- [ ] Executar a busca na Scopus e registrar data, filtros e total.
- [ ] Preservar os arquivos originais exportados.
- [ ] Importar os registros e conferir duplicatas.
- [ ] Concluir a triagem e justificar exclusões.
- [ ] Consultar os textos completos dos estudos elegíveis.
- [ ] Extrair objetivo, método, resultados, limitações e agenda futura.
- [ ] Validar os indicadores e oportunidades com leitura crítica.
- [ ] Exportar os backups e publicar a versão validada da plataforma.

**Capital Research — potencial produto técnico em desenvolvimento.**
