# Histórico de alterações

## 2.6.23

- “Apagar todos os dados” ganhou confirmação visível e agora limpa registros, anexos, dados legados, armazenamento local do Chromium e cache; ao reiniciar, reapresenta as boas-vindas e a configuração inicial da loja.
- Script Inno Setup e macro NSIS removem os perfis locais e o marcador de migração próprios do GES ao desinstalar, evitando que dados antigos reapareçam na instalação seguinte.
- Distribuição Linux x64 em AppImage e DEB; o DEB limpa perfis GES ao remover, sem apagar dados durante atualização, e o AppImage acompanha um auxiliar de desinstalação confirmado pelo usuário.
- Atualização da versão exibida e dos metadados do pacote.

## 2.6.22

- Exportação PDF dos comprovantes de venda ajustada para medir a altura do conteúdo renderizado e manter larguras de recibo térmico de 58 mm ou 80 mm; prévia interna preservada.
- Ajuda ampliada para 34 tópicos, com filtro próprio, e busca global capaz de localizar perguntas e abrir a resposta correspondente.
- Manual completo em PDF incluído no aplicativo, com download por diálogo seguro, e publicado junto ao código-fonte.
- Atualização da versão exibida, do pacote e do script-fonte do Inno Setup.

## 2.6.21

- Botão Movimentar do Estoque substituído por um diálogo próprio, com entrada, saída e ajuste de saldo, validação de quantidade e histórico da movimentação.
- Preview de notas fiscais reorganizado em janela maior, com dimensionamento após a abertura para evitar páginas renderizadas pequenas e com aparência quase vazia.
- Removido o rótulo “Pré-visualização do documento” acima do arquivo.
- Atualização da versão exibida e dos metadados de distribuição.

## 2.6.20

- Pré-visualização de PDFs reimplementada com PDF.js local, renderização multipágina em canvas e impressão pelo fluxo nativo do aplicativo; não depende de CDN nem do visualizador PDF embutido do Electron.
- Recolhimento da barra lateral com transição de largura/padding controlada, sem animar botões ou propriedades que causam tremor.
- Logotipo original incluído junto a “Armazenamento local”; ao recolher no desktop, permanece somente o logotipo.
- Atualização da versão visível para 2.6.20.
- Mantidas as ações existentes de Estoque: Novo produto, Exportar CSV e Imprimir estoque.

## 2.6.19

- Recolhimento do menu agora oculta por completo o nome da loja, sem deixá-lo cortado.
- Fechamento imediato e previsível do X na pré-visualização de notas fiscais, sem animação de escala.
- Sincronização da cor nativa da janela com o tema para reduzir flashes brancos ao minimizar e maximizar.

## 2.6.18

- Remoção do monograma G decorativo da navegação e da tela de boas-vindas.
- Indicador visual do estado do caixa movido para o cabeçalho, ao lado da pesquisa.
- Estabilização do menu recolhível e dos controles de maximizar/restaurar.
- Animações consistentes e carregamento visível para diálogos e pré-visualização de documentos.
- Atualização da versão exibida no aplicativo e nos metadados do pacote.

## 2.6.17

- Inclusão de créditos e aviso de direitos autorais de Lucas Henrique de Freitas Frota.
- Nova seção Código-fonte em Configurações, com informações da autoria, licença MIT e link para o GitHub.
- Abertura externa permitida apenas para o repositório oficial do projeto.
- Atualização da versão e dos metadados do aplicativo e do instalador.

## 2.6.16

- Atualização do número de versão na aplicação e nos metadados do pacote.
- Remoção das ações obsoletas de exportação CSV e impressão geral de relatórios.
- Ajustes na visualização de notas fiscais e documentos.
- Padronização de estados hover nos temas claro e escuro.
- Ajustes no layout do controle de caixa e no indicador de status no rodapé.
- Redução do flash visual ao minimizar e restaurar a janela.
- Atalhos Enter para salvar, com proteção contra submissão duplicada.
- Atualização automática dos dados financeiros ao alterar o período.
- Posição de rolagem independente por aba.
- Botão de salvar configurações restrito às abas Dados da loja e Operação.
- Preservação do menu lateral recolhível e dos tooltips responsivos introduzidos na 2.6.15.

## 2.6.15

- Menu lateral recolhível com tooltips quando recolhido.
- Ajustes responsivos e de acessibilidade, mantendo navegação e rodapé utilizáveis em larguras menores.
