# Protocolo proposto — Revisão Sistemática da Literatura

> **Status:** protocolo inicial proposto, ainda sujeito à validação e à execução. Este documento não representa uma revisão já realizada.

## 1. Identificação
- **Tema:** Pesquisa no Mercado de Capitais.
- **Tipo de produto:** Técnico — potencial plataforma web de apoio à consulta do estado da arte e à identificação exploratória de oportunidades.
- **Base bibliográfica principal proposta:** Scopus.
- **Tecnologias previstas:** HTML, CSS e JavaScript.

## 2. Objetivo
Mapear e organizar a produção científica relacionada ao mercado de capitais, descrevendo evolução temporal, temas, autores, periódicos e abordagens, para apoiar pesquisadores iniciantes na compreensão do estado da arte e na formulação de questões de pesquisa.

## 3. Pergunta de pesquisa proposta
**Quais são os principais temas, tendências, métodos e lacunas de pesquisa na literatura científica sobre o mercado de capitais?**

A pergunta é ampla para permitir mapeamento inicial e deverá ser refinada com a orientação acadêmica, se necessário.

## 4. Estratégia de busca inicial

```text
TITLE-ABS-KEY("capital market*" OR "stock market*" OR "securities market*" OR "equity market*" OR "mercado de capitais" OR "mercado acionário") AND PUBYEAR > 2014 AND PUBYEAR < 2027
```

- **Campos:** título, resumo e palavras-chave (`TITLE-ABS-KEY`).
- **Período sugerido:** 2015–2026.
- **Idiomas sugeridos:** português e inglês.
- **Tipos documentais prioritários:** artigos e revisões em periódicos científicos.

A expressão é apenas uma versão inicial. Deve ser testada na Scopus, revisada quanto à precisão e abrangência e congelada antes da busca definitiva. Não afirmar que foi executada enquanto não houver registro da busca.

## 5. Critérios propostos

### Inclusão
1. Artigos científicos e artigos de revisão publicados em periódicos.
2. Estudos relacionados ao mercado de capitais, mercados acionários, valores mobiliários ou temas diretamente associados à pergunta.
3. Publicações dentro do período aprovado.
4. Publicações nos idiomas aprovados.
5. Registros com metadados suficientes para avaliação de título e resumo.

### Exclusão
1. Registros duplicados.
2. Estudos sem relação com a pergunta de pesquisa.
3. Editorial, notícia, resenha, carta, errata ou documento sem natureza científica, conforme escopo aprovado.
4. Publicações fora do período ou dos idiomas delimitados.
5. Registros sem informação mínima para avaliação, após tentativa de complementação.

Os critérios finais devem ser definidos antes da triagem para reduzir decisões ad hoc.

## 6. Procedimento de execução e registro
1. Registrar a versão do protocolo e sua data de aprovação.
2. Executar a consulta na Scopus e salvar a expressão exata.
3. Registrar data/hora, filtros, idiomas, tipos documentais e total retornado.
4. Exportar os registros em CSV ou BibTeX, incluindo título, autores, ano, fonte, DOI, resumo, palavras-chave, tipo documental e afiliação/país, quando disponíveis.
5. Preservar os arquivos brutos exportados.
6. Importar os arquivos na plataforma e registrar total importado.
7. Deduplicar prioritariamente por DOI; sem DOI, usar título normalizado + ano, com conferência manual.
8. Realizar triagem de título e resumo, registrando decisão e justificativa.
9. Consultar texto completo dos registros potencialmente elegíveis e atualizar a decisão.
10. Registrar razões de exclusão em cada etapa, sem misturar exclusões por duplicidade com exclusões por elegibilidade.
11. Exportar base, decisões e registro metodológico para auditoria.

## 7. Campos de extração
Título; autores; ano; periódico/fonte; DOI; URL; resumo; palavras-chave dos autores; termos indexados; tipo documental; afiliações/países, quando disponíveis; decisão; justificativa; status do texto completo; limitações e agenda futura identificadas pelo pesquisador.

Para síntese qualitativa, recomenda-se planilha complementar com objetivo, questão investigada, referencial teórico, método, amostra/contexto, resultados, limitações e agenda futura de cada estudo incluído.

## 8. Síntese e análise bibliométrica
A plataforma pode descrever distribuição anual, periódicos, autores, tipos documentais, países identificáveis e frequência de palavras-chave. Cada análise depende da disponibilidade e consistência dos campos exportados. Contagens de autores podem variar conforme a forma de separação e normalização dos nomes; devem ser revisadas.

## 9. Identificação de oportunidades
Temas pouco frequentes, mudanças temporais e menções a limitações ou trabalhos futuros podem orientar leitura aprofundada. Não constituem, isoladamente, lacunas científicas. Uma lacuna deve ser sustentada pela leitura dos textos completos, comparação de resultados, avaliação de limitações e contextualização do campo.

## 10. Transparência e reprodutibilidade
Registrar: versão do protocolo; data/hora da busca; base e interface; string exata; filtros; total bruto; arquivos originais; total importado; duplicatas; registros únicos; decisões de título/resumo; textos completos consultados; incluídos finais; exclusões e motivos.

## 11. Limitações
A Scopus é a única base principal proposta nesta versão; outras fontes podem conter estudos não recuperados. A aplicação não acessa diretamente a API Scopus, não realiza avaliação automatizada de qualidade metodológica e não substitui a triagem humana. O protocolo permanece proposta até validação e execução efetiva.
