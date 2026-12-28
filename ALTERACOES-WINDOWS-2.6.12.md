# Gestão de Estoque Simples para Windows — versão 2.6.12

## Ajustes desta edição

- A cada abertura do aplicativo é exibida uma tela breve de boas-vindas com animação, frase variável e indicador de carregamento; a apresentação de primeiro acesso continua após essa tela.
- Corrigido o vínculo que fazia **Imprimir resumo** gerar o mesmo documento que **Imprimir boletim**.
- O boletim financeiro mantém os lançamentos detalhados e indicadores do período escolhido.
- O resumo executivo agora possui métricas próprias, ticket médio, quantidade de peças, margem estimada e pendências para acompanhamento.
- O gráfico financeiro apresenta visualização e tabela de despesas baixadas por categoria, com total e participação percentual no período.
- Orçamentos, comprovantes de repasse e outros impressos financeiros continuam usando seus próprios dados e formatos.
- Atualizada a versão dos pacotes e instruções do instalador Inno Setup para 2.6.12.

## Validação

- Testado no Electron com abertura limpa: a animação aparece, conclui e encaminha à apresentação inicial.
- Testados com dados controlados os conteúdos gerados por boletim, resumo executivo e gráfico financeiro; títulos, estruturas e dados são diferentes e coerentes.
- Verificadas a sintaxe dos scripts JavaScript embutidos, as verificações `node --check` do processo principal e do preload e os hashes CSP dos scripts inline.
