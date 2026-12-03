Hedge Lab — Dashboard de Hedge Cambial
Executar
Abra `index.html` no navegador. Para usar importação CSV/Google Sheets, recomenda-se servir os arquivos por um servidor local ou hospedagem estática.
Arquivos
`index.html`: estrutura do dashboard e navegação.
`style.css`: identidade visual escura, laranja e layout responsivo.
`script.js`: cálculos, gráficos, cenários, importação CSV e exportação do modelo.
Modelo de cálculo
Volume protegido = dívida × percentual protegido.
Resultado da posição futura = volume protegido × (câmbio no vencimento − preço futuro inicial).
Custo líquido = dívida × câmbio no vencimento − resultado da posição futura.
O modelo é didático e não considera custos operacionais, tributos, margem de garantia, ajustes diários ou diferenças de base.
O CSV esperado contém cabeçalhos `cenario,cambio`.