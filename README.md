
# Capital Research — Pesquisa no Mercado de Capitais

### Plataforma Web de Apoio à Revisão Sistemática da Literatura (RSL)

---

## 1. Apresentação do Projeto

O **Capital Research** é uma plataforma web desenvolvida para facilitar o acesso ao estado da arte da literatura científica relacionada ao mercado de capitais.

O projeto tem como público-alvo pesquisadores iniciantes e demais interessados em compreender a evolução da produção científica nessa área, identificar os principais temas estudados e observar possíveis oportunidades para pesquisas futuras.

A plataforma permite organizar publicações científicas, visualizar indicadores bibliométricos, acompanhar o processo de seleção dos artigos e registrar decisões de inclusão e exclusão durante uma Revisão Sistemática da Literatura (RSL).

O sistema foi desenvolvido utilizando **HTML, CSS e JavaScript**, sem necessidade de utilizar a linguagem R para coleta, processamento ou visualização dos dados.

## 2. Objetivos

### Objetivo geral

Desenvolver uma plataforma web que facilite o acesso e a compreensão do estado da arte da literatura científica em mercado de capitais, contribuindo para a identificação de tendências e possíveis oportunidades de pesquisa.

### Objetivos específicos

- Organizar publicações científicas relacionadas ao mercado de capitais.
- Utilizar um protocolo de Revisão Sistemática da Literatura (RSL).
- Realizar buscas bibliográficas na base Scopus.
- Importar e organizar dados bibliográficos em CSV e BibTeX.
- Identificar e eliminar registros duplicados.
- Apresentar indicadores bibliométricos.
- Visualizar a evolução temporal das publicações.
- Identificar palavras-chave e temas recorrentes.
- Registrar decisões de inclusão e exclusão dos estudos.
- Facilitar a identificação exploratória de possíveis oportunidades de pesquisa.

## 3. Metodologia — Revisão Sistemática da Literatura (RSL)

A execução do projeto segue quatro etapas principais.

### Etapa 1 — Definição do protocolo RSL

Inicialmente, estabelece-se um protocolo de pesquisa contendo:

- Pergunta de pesquisa.
- Base bibliográfica.
- Estratégia de busca.
- Período de publicação.
- Critérios de inclusão.
- Critérios de exclusão.

A base bibliográfica principal definida para o projeto é a **Scopus**.

Pergunta de pesquisa proposta:

> Quais são os principais temas, tendências, métodos e lacunas de pesquisa na literatura científica sobre o mercado de capitais?

### Etapa 2 — Busca e coleta de dados

A coleta dos dados bibliográficos será realizada por meio da base Scopus.

O pesquisador deverá executar a expressão de busca definida no protocolo e exportar os resultados em formatos CSV ou BibTeX.

A plataforma realiza a importação desses arquivos utilizando JavaScript.

Os metadados utilizados incluem:

- Título da publicação.
- Autores.
- Ano de publicação.
- Periódico ou fonte.
- DOI.
- Resumo.
- Palavras-chave.
- Tipo de documento.

A aplicação não realiza acesso direto à API Scopus nesta versão. A coleta ocorre por meio da exportação dos resultados disponibilizados pela base.

### Etapa 3 — Desenvolvimento da plataforma

A plataforma foi desenvolvida utilizando tecnologias web:

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização e responsividade |
| JavaScript | Processamento e manipulação dos dados |
| Chart.js | Construção dos gráficos |
| LocalStorage | Armazenamento local dos registros |

O sistema permite importar, organizar, analisar e visualizar os resultados bibliográficos.

### Etapa 4 — Disponibilização da plataforma

A aplicação pode ser disponibilizada publicamente utilizando o GitHub Pages.

Dessa maneira, pesquisadores poderão acessar o dashboard por meio de um navegador, sem necessidade de instalar programas específicos.

## 4. Funcionalidades do Sistema

### 4.1 Dashboard principal

Apresenta uma visão geral da pesquisa, incluindo:

- Total de publicações importadas.
- Total de registros únicos.
- Quantidade de duplicatas identificadas.
- Estudos incluídos.
- Estudos pendentes de avaliação.
- Taxa de inclusão.

### 4.2 Protocolo RSL

Permite consultar e editar os parâmetros da revisão:

- Pergunta de pesquisa.
- Base de dados.
- Período de análise.
- Expressão de busca.
- Critérios de inclusão.
- Critérios de exclusão.

Também permite copiar a expressão de busca e exportar o protocolo.

### 4.3 Importação de publicações

O sistema permite importar arquivos:

- CSV exportado da Scopus.
- BibTeX exportado da Scopus.

Após a importação, os registros são organizados automaticamente.

### 4.4 Deduplicação

A aplicação identifica registros duplicados utilizando:

1. DOI, quando disponível.
2. Título normalizado e ano de publicação, quando não houver DOI.

A identificação automática deve ser conferida pelo pesquisador.

### 4.5 Análise bibliométrica

O dashboard apresenta visualizações relacionadas a:

- Evolução anual das publicações.
- Frequência de palavras-chave.
- Quantidade de registros.
- Distribuição das decisões de triagem.

Os gráficos são atualizados conforme os dados importados.

### 4.6 Triagem dos artigos

Cada publicação pode receber uma das seguintes classificações:

- Pendente.
- Incluído.
- Excluído.
- Dúvida / consultar texto completo.

O pesquisador também pode registrar justificativas para exclusões.

### 4.7 Identificação exploratória de oportunidades

A plataforma apresenta informações que podem auxiliar na identificação de oportunidades de pesquisa, considerando:

- Temas mais recorrentes.
- Termos pouco frequentes.
- Evolução temporal.
- Disponibilidade dos metadados.
- Estudos selecionados para análise.

Essas informações representam pistas exploratórias e não substituem a leitura crítica dos artigos.

### 4.8 Exportação e backup

O sistema disponibiliza:

- Exportação da base de publicações em CSV.
- Exportação completa dos registros e decisões em JSON.
- Exportação do protocolo RSL em JSON.

## 5. Estrutura dos Arquivos

```text
Capital-Research/
│
├── index.html
│
├── style.css
│
├── app.js
│
├── README.md
│
├── PROTOCOLO_RSL.md
│
└── RELATORIO_PASSO_A_PASSO.md
```

### Descrição dos arquivos

| Arquivo | Descrição |
|---|---|
| index.html | Estrutura principal do dashboard |
| style.css | Estilização e identidade visual |
| app.js | Lógica, importação, processamento e gráficos |
| README.md | Documentação geral do projeto |
| PROTOCOLO_RSL.md | Protocolo metodológico da revisão |
| RELATORIO_PASSO_A_PASSO.md | Manual de utilização da plataforma |

## 6. Como Executar o Projeto

### Execução local

1. Baixe ou clone este repositório.
2. Extraia os arquivos, caso tenha baixado um ZIP.
3. Abra a pasta do projeto.
4. Localize o arquivo `index.html`.
5. Abra o arquivo utilizando um navegador atualizado.

Não é necessário instalar R ou configurar um ambiente de desenvolvimento específico.

É recomendada uma conexão com a internet para carregar bibliotecas e fontes externas utilizadas pela interface.

### Execução utilizando servidor local

Também é possível executar o projeto utilizando um servidor HTTP local.

Com Python instalado, execute no terminal:

```bash
python -m http.server 8000
```

Depois, acesse:

```text
http://localhost:8000
```

## 7. Como Utilizar a Plataforma

### Passo 1 — Configurar o protocolo

Acesse a seção Protocolo RSL e revise:

- Pergunta de pesquisa.
- Base Scopus.
- Período.
- Expressão de busca.
- Critérios de inclusão e exclusão.

Salve o protocolo após as alterações.

### Passo 2 — Realizar a busca na Scopus

Acesse a base Scopus e execute a expressão de busca aprovada.

Registre a data da busca, os filtros aplicados e a quantidade de resultados encontrados.

### Passo 3 — Exportar os resultados

Na Scopus, exporte os registros em CSV ou BibTeX.

Sempre que disponíveis, selecione os campos de título, autores, ano, periódico, DOI, resumo e palavras-chave.

### Passo 4 — Importar os arquivos

Na plataforma, utilize a funcionalidade de importação.

Selecione o arquivo exportado e aguarde o processamento.

### Passo 5 — Conferir duplicatas

Confira os registros duplicados identificados pelo sistema.

A deduplicação automática deve ser revisada manualmente.

### Passo 6 — Realizar a triagem

Avalie cada publicação e registre sua decisão:

- Incluir.
- Excluir.
- Dúvida / consultar texto completo.

Para cada exclusão, registre uma justificativa.

### Passo 7 — Analisar os resultados

Consulte os gráficos e indicadores apresentados no dashboard.

Utilize as informações para compreender a evolução da produção científica e identificar temas que merecem investigação adicional.

### Passo 8 — Exportar os resultados

Ao finalizar uma sessão de trabalho, exporte a base e as decisões para manter um backup.

## 8. Publicação no GitHub Pages

Para disponibilizar a plataforma publicamente:

1. Acesse o repositório no GitHub.
2. Envie todos os arquivos do projeto para a branch `main`.
3. Acesse **Settings**.
4. Selecione **Pages**.
5. Em **Build and deployment**, escolha **Deploy from a branch**.
6. Selecione a branch `main`.
7. Escolha a pasta `/(root)`.
8. Clique em **Save**.

Após a publicação, o GitHub fornecerá o endereço público da aplicação.

O arquivo `index.html` deverá permanecer na raiz do repositório publicado.

## 9. Armazenamento e Segurança dos Dados

A aplicação utiliza o LocalStorage do navegador para preservar:

- Publicações importadas.
- Decisões de triagem.
- Justificativas.
- Configurações do protocolo.

Os dados permanecem no navegador utilizado e não são sincronizados automaticamente entre dispositivos.

Recomenda-se realizar backups frequentes utilizando a opção de exportação JSON.

A aplicação não solicita nem armazena credenciais de acesso à Scopus.

## 10. Limitações do Projeto

Algumas limitações devem ser consideradas:

- A coleta bibliográfica depende da exportação realizada pelo pesquisador na Scopus.
- Não existe integração automática com a API Scopus nesta versão.
- A deduplicação automática pode exigir conferência manual.
- A triagem depende da avaliação do pesquisador.
- Os indicadores são calculados exclusivamente com base nos registros importados.
- A identificação de oportunidades é exploratória.
- O LocalStorage não oferece sincronização entre diferentes computadores.
- A utilização de uma única base bibliográfica pode limitar a abrangência da revisão.

A plataforma não substitui a leitura integral dos artigos, a avaliação da qualidade metodológica ou a interpretação científica dos resultados.

## 11. Resultados Esperados

Espera-se que o Capital Research contribua para facilitar o acesso de pesquisadores iniciantes ao estado da arte da literatura científica em mercado de capitais.

A ferramenta pretende oferecer uma interface organizada para consulta, visualização e acompanhamento da produção científica, além de auxiliar na identificação de temas relevantes e possíveis oportunidades de pesquisa.

Os resultados efetivos dependerão da execução do protocolo RSL, da qualidade dos dados importados e da análise crítica das publicações selecionadas.

## 12. Considerações Finais

O Capital Research foi concebido como um produto técnico de apoio à pesquisa acadêmica.

Sua proposta consiste em aproximar pesquisadores iniciantes da produção científica em mercado de capitais, utilizando uma plataforma web de acesso simplificado.

O desenvolvimento em JavaScript permite que a aplicação organize os dados bibliográficos e apresente indicadores sem depender de ferramentas estatísticas específicas para sua utilização.

A continuidade do projeto envolve a execução da revisão sistemática, a validação dos critérios metodológicos e a atualização da plataforma com os dados efetivamente coletados.

---

**Projeto:** Capital Research — Pesquisa no Mercado de Capitais

**Tipo de produto:** Técnico

**Metodologia:** Revisão Sistemática da Literatura (RSL)

**Base bibliográfica principal:** Scopus

**Tecnologias:** HTML5, CSS3 e JavaScript

**Hospedagem prevista:** GitHub Pages
