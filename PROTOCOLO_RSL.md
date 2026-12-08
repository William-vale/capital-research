# Protocolo proposto — Revisão Sistemática da Literatura

## 1. Identificação
- **Tema:** Pesquisa no Mercado de Capitais.
- **Tipo de produto:** Técnico — plataforma web de apoio à consulta do estado da arte e à identificação de oportunidades de pesquisa.
- **Base bibliográfica principal:** Scopus.
- **Tecnologias:** HTML, CSS e JavaScript.
- **Status:** proposta inicial; requer validação do pesquisador/orientador antes da busca definitiva.

## 2. Objetivo
Mapear e organizar a produção científica relacionada ao mercado de capitais, descrevendo evolução temporal, principais temas, autores, periódicos e abordagens, para apoiar pesquisadores iniciantes na compreensão do estado da arte e na identificação de possíveis oportunidades.

## 3. Pergunta de pesquisa proposta
**Quais são os principais temas, tendências, métodos e lacunas de pesquisa na literatura científica sobre o mercado de capitais?**

A pergunta é ampla para permitir mapeamento inicial. O escopo poderá ser refinado conforme a área de interesse definida com a orientação acadêmica.

## 4. Estratégia de busca inicial
Consulta sugerida para o campo Advanced Search da Scopus:

```text
TITLE-ABS-KEY("capital market*" OR "stock market*" OR "securities market*" OR "equity market*" OR "mercado de capitais" OR "mercado acionário") AND PUBYEAR > 2014 AND PUBYEAR < 2027
```

- **Campos:** título, resumo e palavras-chave (`TITLE-ABS-KEY`).
- **Período sugerido:** 2015–2026.
- **Idiomas sugeridos:** português e inglês.
- **Tipos documentais prioritários:** artigos e revisões em periódicos científicos.

A expressão é sugestão inicial, não estratégia validada nem busca já executada. Testar sinônimos, avaliar precisão/abrangência, ajustar período e registrar a consulta final exatamente como executada.

## 5. Critérios propostos
### Inclusão
1. Artigos científicos e artigos de revisão publicados em periódicos.
2. Estudos relacionados ao mercado de capitais, mercados acionários, valores mobiliários ou temas diretamente associados.
3. Publicações dentro do período definido.
4. Publicações em português ou inglês, se mantida essa delimitação.
5. Registros com metadados suficientes para avaliar título e resumo.

### Exclusão
1. Registros duplicados.
2. Estudos sem relação com a pergunta de pesquisa.
3. Editorial, notícia, resenha, carta, errata ou documento sem natureza científica, conforme escopo aprovado.
4. Publicações fora do período ou dos idiomas delimitados.
5. Registros sem informação mínima para avaliação, após tentativa de complementação.

Os critérios finais devem ser definidos antes da triagem para reduzir decisões ad hoc.

## 6. Processo de seleção
1. Executar consulta Scopus e registrar data, filtros e quantidade de resultados.
2. Exportar registros CSV ou BibTeX com título, autores, ano, fonte, DOI, resumo e palavras-chave.
3. Importar arquivos na plataforma.
4. Deduplicar por DOI; quando ausente, título normalizado + ano. Conferir manualmente.
5. Realizar triagem de título e resumo.
6. Marcar cada registro como incluído, excluído ou dúvida/consultar texto completo.
7. Registrar justificativa para cada exclusão.
8. Consultar textos completos dos registros potencialmente elegíveis e confirmar seleção final.
9. Exportar base e motivos de exclusão para auditoria.

## 7. Dados a extrair
Título; autores; ano; periódico/fonte; DOI e URL; resumo; palavras-chave dos autores e termos indexados; tipo documental; decisão; justificativa/observações.

Para síntese qualitativa, recomenda-se planilha adicional com objetivo, questão investigada, referencial teórico, método, amostra/contexto, resultados, limitações e agenda futura de cada estudo incluído.

## 8. Síntese
A plataforma produz descrições bibliométricas dos metadados disponíveis: distribuição anual, frequência de termos, contagem de registros, deduplicação e andamento da triagem. Oportunidades são exploratórias e devem ser validadas pela leitura dos artigos e avaliação das limitações do corpus.

## 9. Transparência e reprodutibilidade
Registrar data/hora da busca; string exata; base e interface; filtros; total bruto; total após deduplicação; total avaliado, incluído e excluído; razões de exclusão; versões dos arquivos exportados; atualizações do protocolo.

## 10. Limitações
A Scopus é a base principal prevista. Uma única base pode deixar estudos relevantes de fora. A aplicação não acessa diretamente a API Scopus nem substitui a triagem humana. O protocolo permanece proposta até validação e execução efetiva.
