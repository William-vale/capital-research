# Hedge Lab — Simulador de Hedge Cambial

Dashboard web responsivo para acompanhar uma obrigação em moeda estrangeira e simular proteção cambial. A interface foi organizada para desktop e celular, com navegação compacta, indicadores, gráfico, posição, simulador e importação de cenários.

## Executar localmente

1. Baixe ou clone o repositório.
2. Abra `index.html` em um navegador moderno. Para importar uma planilha por URL, execute por um servidor local ou hospede os arquivos em HTTPS.
3. A conexão com a internet é necessária para carregar Chart.js e as fontes externas.

## Arquivos

- `index.html`: estrutura semântica e navegação do dashboard.
- `style.css`: tema escuro, cartões, tabelas e comportamento responsivo.
- `script.js`: cálculos de hedge, indicadores, gráfico, cenários e importação/exportação CSV.

## Modelo matemático (importador)

- Exposição protegida (USD) = dívida (USD) × percentual de hedge.
- Custo sem hedge (BRL) = dívida (USD) × câmbio no vencimento.
- Resultado da posição futura (BRL) = exposição protegida × (câmbio no vencimento − preço futuro contratado).
- Custo líquido (BRL) = custo sem hedge − resultado da posição futura.

O modelo representa uma posição comprada em dólar futuro para proteger uma obrigação de importação. Se o dólar sobe acima do preço contratado, a posição futura gera resultado positivo; se cai, gera resultado negativo. O cálculo é didático e não considera ajuste diário, margem de garantia, basis, custos de corretagem, tributos, rolagem ou risco de contraparte.

## Importar cenários

O CSV deve conter as colunas `cenario,cambio`. Exemplo:

```csv
cenario,cambio
Queda moderada,4.85
Cenario base,5.12
Alta moderada,5.70
```

É possível selecionar um arquivo CSV ou informar o endereço de uma planilha Google Sheets publicada como CSV. A importação por URL depende das permissões de publicação e da política CORS do provedor.

## Dados e limitações

Os valores iniciais e cenários são **demonstrativos**. O projeto não consulta uma cotação cambial em tempo real e não deve exibir os valores de exemplo como dados de mercado. O gráfico compara o custo estimado sem hedge e com hedge nos cenários importados.

Ferramenta educacional; não constitui recomendação de investimento, consultoria financeira ou oferta de instrumento derivativo.
