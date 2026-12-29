# Manual do usuário — Gestão de Estoque Simples

**Versão-alvo: 2.6.22**

Este manual orienta a operação cotidiana de uma pequena loja. Os nomes das áreas e ações correspondem à interface da versão 2.6.22. O aplicativo mantém os dados localmente; não oferece sincronização online nem emissão fiscal oficial.

## Sumário

- [1. Preparação e primeiro acesso](#1-preparação-e-primeiro-acesso)
- [2. Dados locais, persistência e backup](#2-dados-locais-persistência-e-backup)
- [3. Navegação, painel geral e recursos globais](#3-navegação-painel-geral-e-recursos-globais)
- [4. Dashboard de vendas e fiados](#4-dashboard-de-vendas-e-fiados)
- [5. Estoque](#5-estoque)
- [6. Vendas e comprovantes](#6-vendas-e-comprovantes)
- [7. Clientes e fiado](#7-clientes-e-fiado)
- [8. Controle de caixa](#8-controle-de-caixa)
- [9. Financeiro](#9-financeiro)
- [10. Condicionais](#10-condicionais)
- [11. Notas fiscais e documentos](#11-notas-fiscais-e-documentos)
- [12. Relatórios](#12-relatórios)
- [13. Configurações e todas as subabas](#13-configurações-e-todas-as-subabas)
- [14. Pesquisa global e atalhos](#14-pesquisa-global-e-atalhos)
- [15. Conceitos que não devem ser confundidos](#15-conceitos-que-não-devem-ser-confundidos)
- [16. Segurança e privacidade](#16-segurança-e-privacidade)
- [17. Solução de problemas](#17-solução-de-problemas)
- [18. Checklist de rotina](#18-checklist-de-rotina)

## 1. Preparação e primeiro acesso

Na primeira abertura sem dados reconhecidos, o aplicativo mostra uma apresentação com cinco etapas: Visão geral, Estoque, Vendas, Caixa e financeiro, Notas e relatórios. Use **Voltar**, **Próximo** ou as abas diretas para percorrer as prévias; **Começar** abre a configuração inicial.

Informe o **nome da loja** (obrigatório, até 80 caracteres) e selecione **Entrar no aplicativo**. O aplicativo grava os dados iniciais localmente e abre a loja. Em seguida, apresenta um guia rápido de cinco passos, que pode ser avançado, retrocedido, pulado ou fechado. Ao concluir ou fechar, o aplicativo registra que o tutorial foi visto. Se o primeiro salvamento falhar, verifique o espaço disponível no computador.

Se já houver estado carregado ou dados legados detectáveis, o aplicativo abre diretamente. Um erro na inicialização também pode levar à apresentação. Fechar a janela preserva os dados; a desinstalação remove o armazenamento local, conforme o aviso da tela de configurações.

## 2. Dados locais, persistência e backup

No Electron, os dados principais são gravados localmente em `userData/GestaoEstoqueSimplesV26/store-data.json`; os anexos ficam no diretório local `documents`. Há também usos de `localStorage` para dados legados, preferência de menu recolhido e rascunho de venda. O rascunho pode igualmente ser persistido pelo aplicativo. Isso não é sincronização online.

### Criar um backup

1. Use **Backup** na barra superior ou abra **Configurações > Dados e backup > Criar backup integral**.
2. Escolha nome e destino no diálogo do sistema.
3. Guarde o arquivo `.gesbackup` em local separado do computador. Ele inclui estado da loja e anexos.

O cancelamento do diálogo não cria arquivo. Falhas de exportação mostram uma mensagem. Há limites implementados para backup total (2 GB) e número de documentos (10.000). O arquivo exportado não é criptografado: mantenha-o em local seguro.

### Restaurar

Em **Restaurar backup integral**, confirme que aceita substituir os dados e anexos atuais, selecione o arquivo e aguarde. Uma restauração bem-sucedida recarrega o aplicativo. Arquivo inválido, truncado ou incompatível não é aceito; em falha, o aplicativo informa que os dados anteriores foram preservados quando possível. A restauração substitui o estado atual; crie backup antes.

O seletor de arquivo visível na configuração não inicia restauração por si só; use o botão **Restaurar backup integral**. O botão **Exportar dados CSV** não substitui backup: exporta vendas e fiados em CSV, não todos os cadastros e anexos.

## 3. Navegação, painel geral e recursos globais

O menu lateral contém **Painel geral**, **Dashboard vendas**, **Estoque**, **Vendas**, **Clientes & fiado**, **Controle de caixa**, **Financeiro**, **Condicionais**, **Notas fiscais**, **Relatórios** e **Configurações**. Selecionar uma área marca-a como ativa, atualiza título e conteúdo e conserva a posição de rolagem por aba. **Recolher/Expandir menu** muda sua largura e grava a preferência localmente.

### Painel geral

O painel é informativo; seus cartões e listas não alteram estoque ou caixa. Exibe vendas e lucro bruto estimado de hoje, unidades em estoque, valores a receber, gráfico de vendas dos últimos sete dias, até seis produtos no limite/abaixo do estoque mínimo, até seis vendas recentes e resumo financeiro diário. Vendas canceladas não entram nos principais totais e listas. O lucro é estimativa baseada em custo e venda, não lucro contábil confirmado.

A lista de estoque baixo usa o limite configurado e inclui saldo zero. O resumo financeiro mostra receita registrada hoje, recebimentos em dinheiro hoje, saldo esperado do caixa aberto e contas a receber. Sem caixa aberto, saldo esperado é zero. Os atalhos do painel **Cadastrar produto** e **Ver estoque** abrem Estoque; **Ver relatório** abre Relatórios; **Todas as vendas** abre Vendas. Os cartões, gráfico e linhas de produto não têm ação individual no painel.

### Barra superior e alertas

O status do caixa indica aberto/fechado, sem ser botão do painel. **Nova venda** abre o fluxo de venda; não registra venda até a confirmação própria. **Tema escuro/claro** alterna e persiste a aparência. **Backup** abre o fluxo de cópia. Os controles da janela minimizam, maximizam/restauram ou fecham.

**Alertas** abre a central local, que exibe até 40 dos itens mais recentes (a lista mantém no máximo 50) e badge de não lidos. Abrir um alerta marca-o como lido e navega à área associada; **Marcar tudo como lido** limpa a contagem. Podem surgir alertas de estoque baixo, condicional vencida, caixa ainda aberto e necessidade de backup (nunca feito ou com último registro há mais de 30 dias). Alertas não são enviados a serviços externos.

## 4. Dashboard de vendas e fiados

Abra **Dashboard vendas**. Os seletores **Ano** e **Mês** recalculam a exibição ao mudar. O seletor de ano reúne o ano corrente do computador e anos encontrados nas vendas; o mês oferece os 12 meses.

Os cartões mostram vendas no ano selecionado, vendas no ano anterior, variação anual e fiados a receber. O comparativo mensal traz gráfico e tabela por mês, com valores, diferença e variação percentual; a tabela diária compara cada dia do mês escolhido entre os dois anos. O mês escolhido não restringe os totais anuais. Quando o ano anterior não tem vendas, a variação anual é 0,0% e a variação mensal pode aparecer como “—”.

A área de fiados mostra o total aberto e até 12 saldos maiores agrupados por cliente. Considera dívidas não canceladas, desconta pagamentos parciais e limita cada saldo mínimo a zero. Não inclui recebíveis avulsos do módulo Financeiro. Esta tela só consulta dados: pagamentos são registrados em **Clientes & fiado**.

## 5. Estoque

### Cadastrar ou editar produto

Em **Estoque**, selecione **＋ Novo produto**. Preencha **Nome/descrição** (obrigatório), código/SKU, categoria, cor/variação, tamanho, fornecedor, quantidade atual, custo unitário, preço de venda, data de compra e observações. Se o código de um produto novo ficar vazio, é gerado um código `SKU-`. Ao digitar custo, pode ser sugerido preço pelo markup configurado enquanto o preço não tiver sido editado manualmente. Confira os valores e use **Salvar produto**.

A quantidade deve ser inteira e não negativa; custo e preço não podem ser negativos. Na criação com saldo inicial maior que zero, registra-se uma movimentação **Entrada — Saldo inicial**. Ao editar, mudar a quantidade registra **Entrada** ou **Ajuste**, com nota **Ajuste pelo cadastro**; editar outros campos só atualiza o cadastro. Código não é validado como único.

### Localizar e movimentar

A busca examina nome, código, categoria, cor, tamanho e fornecedor. O filtro de situação oferece **Todas situações**, **Disponíveis** (saldo maior que zero), **Estoque baixo** (saldo positivo até o limite) e **Sem estoque** (zero). O filtro de categoria reúne categorias configuradas e categorias existentes.

Na tabela, **Editar** abre o cadastro, **Vender** põe uma unidade no carrinho e abre o checkout (não baixa estoque ainda), **Movimentar** abre o registro de entrada/saída/ajuste e **Excluir** pede confirmação pelo nome. Excluir remove o produto do cadastro; o histórico de vendas permanece.

Em **Movimentar**, escolha **Entrada**, **Saída** ou **Ajuste de saldo**, informe quantidade/saldo final e, se desejar, observação. Entrada soma; saída subtrai; ajuste define o saldo final. Confirme para gravar movimento com data, tipo, quantidade e saldos anterior/final. Entrada e saída exigem quantidade inteira positiva; saída superior ao saldo é bloqueada. Ajuste exige saldo final inteiro não negativo e diferente do saldo atual.

### Indicadores, exportação e impressão

Os cartões mostram unidades disponíveis, produtos cadastrados, valor ao custo e valor potencial de venda. A tabela e nota inferior apresentam custo, preço, saldos e valores estimados. Valor potencial usa preço de venda vezes quantidade; valor ao custo usa custo vezes quantidade.

**Exportar CSV** baixa `estoque.csv` com todos os produtos, mesmo que a tela esteja filtrada. Inclui código, produto, categoria, cor, tamanho, fornecedor, quantidade, custo, preço e valor de estoque (quantidade × preço); usa ponto e vírgula e UTF-8 com BOM. **Imprimir estoque** abre lista imprimível de todos os produtos, também sem aplicar filtros. Nenhum dos dois altera o cadastro ou o saldo.

## 6. Vendas e comprovantes

### Registrar venda

Abra **Vendas** e selecione **Abrir frente de caixa** (também chamado **Venda rápida** na barra). **F2** abre o fluxo se o foco não estiver em campo editável. Busque produto ou código; selecione o item, confira variação, saldo e preço, informe quantidade e use **Adicionar produto ao carrinho**. Enter na busca também adiciona o produto selecionado. O mesmo produto acumula quantidade no carrinho. Só produtos com saldo positivo podem ser escolhidos.

Na tabela, edite quantidade ou preço, use **Remover** para excluir uma linha e **Limpar carrinho** para esvaziar (pede confirmação se houver itens). Selecione cliente (opcional para venda comum), forma de pagamento (**Pix**, **Dinheiro**, **Cartão de débito**, **Cartão de crédito**, **Fiado** ou **Outro**), desconto em reais, valor recebido e observação. Confira total e troco.

**Gerar orçamento** imprime uma prévia com itens, desconto, total, forma preferida, observação e validade de sete dias. O próprio orçamento informa que não é venda, reserva nem baixa de estoque. Para efetivar, use **Dar baixa no estoque e registrar venda**. A venda só se conclui após essa confirmação e validação de carrinho e saldo.

Não se aceita carrinho vazio nem total igual ou inferior a zero. Não se pode vender mais que o saldo; ao confirmar, o saldo é validado novamente. Venda em dinheiro exige caixa aberto e valor recebido suficiente. Fiado exige cliente. Confirmada a venda, o estoque é decrementado e cada item gera movimento de estoque. Dinheiro gera entrada no caixa pelo total; Fiado gera conta a receber vinculada ao cliente. Os outros meios são guardados na venda, mas este fluxo não gera movimento físico de caixa explícito para eles. O rascunho é salvo/restaurado ao reabrir; cancelar ou fechar o diálogo não conclui venda.

### Histórico, cancelamento e comprovante

No histórico, busque por identificador, cliente ou produto e filtre por datas inclusivas e forma de pagamento. A tabela mostra data, ID abreviado, cliente, itens, pagamento, total, lucro bruto e situação. Cartões resumem vendas de hoje, vendas e lucro bruto estimado do mês e ticket médio do mês; consideram vendas ativas, sem depender dos filtros visuais.

**Exportar vendas** gera CSV com data, ID, cliente, itens, pagamento, total, desconto, lucro e status. **Imprimir vendas** abre a relação de vendas ativas (data, cliente, itens, pagamento, total e situação), não um recibo individual.

**Comprovante** abre opções de recibo: **Térmica clássica (80 mm)**, **Térmica compacta (58 mm)** ou **Detalhada (80 mm)**; formato PDF ou PNG. A prévia acompanha as escolhas. **Exportar comprovante** abre o seletor de destino; cancelar não salva arquivo. O recibo mostra loja, número, data/hora, cliente, pagamento, itens, preços, desconto quando positivo, total e, para dinheiro, recebido/troco. Identifica pago ou venda cancelada e traz a declaração **COMPROVANTE NÃO FISCAL**.

**Cancelar** aparece somente em venda ativa e pede confirmação. Para venda em dinheiro, exige caixa aberto e lança saída de estorno; os produtos encontrados são devolvidos ao estoque. O débito associado, se houver, passa a Cancelado. Outros meios não geram estorno de caixa nesse handler. Vendas canceladas deixam as listagens e somas ativas.

## 7. Clientes e fiado

### Cadastro de clientes

Use **＋ Novo cliente** e informe o nome (obrigatório); telefone, e-mail, aniversário, endereço e observações são opcionais. **Salvar cliente** grava; **Editar** abre o cadastro existente. Busca localiza nome, telefone, e-mail ou observações. **Excluir** pede confirmação e remove o cadastro do array de clientes; o fluxo não oferece exclusão de contas fiadas e não apaga vendas associadas. Não há validação de unicidade ou formato de telefone/e-mail.

Cartões mostram clientes cadastrados, contas em aberto, total a receber e condicionais abertas. Na tabela, compras conta vendas ativas associadas; **Em aberto** soma fiados não cancelados.

### Lançar e receber fiado

Use **＋ Lançar fiado**, selecione cliente, informe descrição, total, entrada já paga e vencimento. Descrição vazia vira **Compra fiada**. Cliente existente e total positivo são obrigatórios; entrada não pode ser negativa nem maior que o total. Entrada igual ao total gera conta quitada, não pendente. Se não houver clientes, o aplicativo avisa e oferece abrir cadastro.

Na lista de contas a receber, use **Receber**. Confira o saldo restante, informe valor (preenchido inicialmente com o saldo) e forma (**Pix**, **Dinheiro**, cartões ou **Outro**) e selecione **Registrar pagamento**. O valor deve ser positivo e não exceder o saldo. Pagamentos são registrados com data/hora, valor e forma; podem ser parciais. Somente recebimento em dinheiro cria entrada no caixa, e apenas se o fluxo encontrar sessão aberta conforme sua validação. A lista ignora dívidas canceladas e quitadas, ordena por vencimento e coloca vencimento ausente ao fim.

## 8. Controle de caixa

O **caixa físico** representa dinheiro contado e movimentos de dinheiro da sessão. Não é um extrato bancário nem a soma automática de Pix/cartões.

### Abrir, movimentar e fechar

Em **Controle de caixa**, use **Abrir caixa**. Informe **Saldo inicial / valor contado (R$)** (inicialmente zero) e observação opcional; valor negativo é recusado. **Confirmar** cria sessão com data e hora. **Cancelar** fecha o diálogo sem abrir.

Durante o expediente, **＋ Lançamento** abre **Lançamento manual de caixa**. Escolha Entrada ou Saída, informe valor positivo, categoria (Suprimentos, Retirada, Despesa, Troco ou Outro) e descrição obrigatória; observação/campos disponíveis podem ser preenchidos. **Registrar** só funciona com caixa aberto. A tabela de movimentações mostra horário, descrição, tipo, forma/categoria e valor.

Os cartões apresentam situação, saldo inicial, entradas e saldo esperado: abertura + entradas − saídas. Ao encerrar, use **Fechar caixa**, confira o esperado, informe dinheiro contado (vem preenchido com o esperado) e observação opcional, e confirme. O fechamento grava contado, esperado e diferença (contado menos esperado); divergência não impede fechar nem ajusta o saldo automaticamente.

**Caixas anteriores** lista sessões encerradas e diferença, verde quando inferior a 0,01 em valor absoluto e âmbar nos demais casos. Não há ação de editar ou reabrir. **Imprimir fechamento** imprime a sessão aberta, se houver, como **Conferência parcial de caixa** (sem valor contado, diferença em aberto); sem sessão aberta, imprime o fechamento mais recente. Se não houver nenhum, avisa. A impressão inclui resumo, movimentos, observação e linhas de conferência/assinatura.

Vendas em dinheiro e pagamentos em dinheiro de fiado podem gerar entradas. Cancelamento de venda em dinheiro gera saída de estorno. Baixas financeiras em dinheiro e repasses ligados ao caixa também podem movimentá-lo conforme os fluxos abaixo. Pix e cartões não devem ser contados como dinheiro físico.

## 9. Financeiro

O módulo reúne boletim gerencial, lançamentos avulsos, contas a pagar/receber, repasses internos e orçamentos. Não é contabilidade fiscal. As subabas são **Boletim**, **Lançamentos**, **Contas a pagar**, **A receber / fiados**, **Repasses** e **Orçamentos**.

### Boletim e filtros

Defina datas **De** e **Até**. Os indicadores, gráfico e vencimentos do boletim acompanham o período; filtros não restringem o livro de lançamentos nem as listas próprias de pagar, receber, repasses e orçamentos. O boletim mostra vendas, lucro bruto estimado, despesas baixadas, receitas avulsas, contas a pagar, fiados/recebíveis e resultado estimado; gráfico de até oito categorias de despesas baixadas, até oito contas pendentes próximas do vencimento, resumo e orçamento x realizado.

**Imprimir boletim** prepara impressão com indicadores, lançamentos baixados e resultado. **Imprimir resumo** traz métricas e até dez pendências. **Exportar CSV** exporta todos os lançamentos financeiros, não só o período: data, tipo, descrição, parte, categoria, vencimento, forma, status e valor.

Resultado estimado = lucro bruto + receitas avulsas pagas − despesas pagas. Não inclui automaticamente retiradas, tributos, taxas nem custos não registrados e não é DRE. Pendências não são pagamentos/recebimentos realizados. O gráfico representa despesas pagas, não vendas nem contas pendentes.

### Lançamentos e contas

**＋ Lançamento** abre formulário de saída (despesa/conta a pagar) ou entrada (receita/conta a receber). Informe descrição e valor positivo, direção, categoria, status pendente ou baixado/recebido, parte, forma, data, vencimento, responsável e observações pertinentes. **＋ Nova conta a pagar** abre lançamento definido como saída. A descrição não pode ficar vazia.

Para liquidar pendência, use **Baixar**, **Registrar pagamento** ou **Registrar recebimento** conforme a lista. A baixa é total; este módulo não oferece pagamentos parciais para lançamentos financeiros. Se forma for dinheiro, exige caixa aberto e registra entrada/saída na sessão. Outras formas não geram movimento de caixa físico neste handler. **Comprovante/Recibo** imprime registro pago.

A tabela **A receber / fiados** reúne entradas financeiras pendentes e saldos de dívidas de clientes. Em recebíveis financeiros, registre recebimento aqui. Para pagamentos parciais de dívida de cliente, use **Ver fiado** ou **Abrir clientes & fiado** e faça a operação em Clientes. Não confunda fiado de cliente com receita avulsa.

### Repasses internos

Use **⇄ Repasse** ou **＋ Repasse**. Escolha origem e destino diferentes, tipo, valor positivo, entregador, recebedor e referência. O envio começa como **Pendente de recebimento**. Origem/destino no **Caixa atual** exige sessão aberta e tipo Dinheiro; recebimento no caixa atual também exige caixa aberto. Repasses de Pix/cartão devem ser conciliados pelos recebíveis, não tratados como dinheiro físico.

Na linha pendente, use **Recebido**, confira valor contado, informe conferente e eventual justificativa e confirme. Valor contado não pode ser negativo. Diferença absoluta inferior a 0,005 define **Recebido**; fora disso fica **Em divergência**, com diferença registrada. O fluxo não registra movimento de caixa em origem/destino que não seja o Caixa atual. **Imprimir** imprime o repasse; **Imprimir último comprovante** usa o repasse mais recente.

Repasse interno é transferência entre responsáveis/locais, não receita ou despesa. Não some o mesmo valor novamente como venda.

### Orçamentos

Em **Orçamentos**, planeje valor por mês e categoria. Se já existir categoria no mesmo mês (comparação sem diferenciar maiúsculas/minúsculas), ela é atualizada. **Imprimir** na linha imprime o orçamento; **Imprimir orçamento** imprime todos os do mês da data inicial do filtro. O realizado considera despesas pagas da mesma categoria e mês, pela data da baixa ou do lançamento. **Imprimir gráfico** gera despesas pagas por categoria e tabela de participação. Não altera lançamentos ou caixa.

## 10. Condicionais

Condicional é uma retirada para prova/reserva com prazo, não uma venda concluída nem um fiado por si só. Abra **Condicionais** (atalho Alt+8) e use **＋ Nova condicional**. Informe nome da cliente, produto, quantidade, preço unitário, data de retirada, retorno previsto e observação. Selecione produto com saldo positivo; quantidade mínima é 1 e não pode exceder o disponível. O prazo padrão usa configuração `condDays` (padrão de três dias). O nome é texto livre, não seleção de cadastro de cliente.

**Reservar peças** grava status **Em prova**, reduz o estoque imediatamente e registra movimento **Reserva condicional**. Se não houver produto disponível, não é possível criar reserva. A tabela mostra cliente/contato informado, produto e variação, quantidade, valor, datas, situação e ações; a observação não aparece nas colunas. Busca filtra nome da cliente/produto; filtro de status oferece Todos, Em prova, Vendida e Devolvida. Cartões mostram peças em prova, valor reservado, atrasadas e finalizadas.

Para devolução, use **Devolver** (somente Em prova) e confirme; as unidades retornam ao saldo. Para converter em venda, use **Confirmar** (somente Em prova) e responda se será fiado. Confirmar não baixa estoque de novo: a baixa ocorreu na reserva. A conversão cria venda datada de hoje com pagamento Condicional. Se aceitar fiado, cria conta integral aberta sem vencimento; não registra entrada parcial nem movimento explícito de caixa. Para excluir histórico, use **Excluir** e confirme; se ainda Em prova, recompõe o estoque, mas não cria movimento de estoque para essa devolução. Estados finalizados também podem ser excluídos.

Condicionais vencidas podem gerar alerta local. Valor reservado soma somente registros Em prova; finalizadas são registros que não estão Em prova.

## 11. Notas fiscais e documentos

Esta aba arquiva documentos e oferece um fluxo separado para importar itens de XML para estoque. **Arquivar uma nota/documento não lança estoque, caixa, venda ou recebimento**. O nome da aba não significa emissão fiscal.

### Arquivar, buscar e visualizar

Use **Adicionar documento** para selecionar múltiplos arquivos XML, PDF, PNG, JPEG/JPG ou WebP, até 50 MB cada. Revise o diálogo **Detalhes do documento**: tipo Entrada, Saída ou Outros; fornecedor/cliente; número da nota; data de emissão; valor total e observações. Para XML, o aplicativo tenta preencher metadados do primeiro arquivo selecionado; revise-os. **Guardar documento** grava registro e anexos; **Cancelar** ou × fecha sem salvar.

Cards contam documentos, notas de entrada, notas de saída e valor documentado. A busca procura fornecedor, número ou nome do arquivo; filtro escolhe Todos documentos, Entrada, Saída ou Outros. **Visualizar** abre PDF paginado, imagem ou texto (XML/texto); tipo não renderizável ainda pode ser baixado. Na janela, **Baixar arquivo** salva cópia e **Imprimir / Salvar PDF** abre impressão. **Baixar** na tabela também baixa o anexo. **Excluir** pede confirmação e remove metadados e anexos.

### Importar XML e lançar estoque

Use **Importar XML e lançar estoque**, selecione XML NF-e e confira as linhas. O aplicativo lê nome (`xProd`), quantidade (`qCom`) e custo unitário (`vUnCom`); permita ajustar nome, quantidade, custo e categoria antes de **Aplicar**. Linhas sem nome ou quantidade positiva são ignoradas; quantidades são arredondadas para inteiro, mínimo um.

Produto existente é localizado pelo nome sem diferenciar maiúsculas/minúsculas: a quantidade aumenta e o custo é substituído. Produto novo recebe código `NF-...`, fornecedor NF-e importada, unidade UN, preço sugerido pelo markup e data atual. Cada linha aplicada registra entrada **Entrada NF-e** com observação **Importação XML**. Não cria venda, receita ou movimento de caixa. O XML não precisa ser arquivado antes de importar.

A importação pode falhar se não houver itens de NF-e ou linhas reconhecíveis. PDF danificado/protegido por senha pode não renderizar; tente baixar e abrir em outro leitor. Os anexos ficam localmente; mantenha cópia em outro local.

## 12. Relatórios

Em **Relatórios**, campos **De** e **Até** recalculam os indicadores ao mudar; não há botão separado para aplicar. Na primeira exibição, o período vai da venda ativa mais antiga até hoje; sem vendas ativas, do primeiro dia do mês atual até hoje.

A tela contém: vendas no período e número de transações; lucro bruto estimado; itens vendidos; ticket médio; vendas por dia (até 14 dias com registros mais recentes); até oito produtos mais vendidos; valores por forma de pagamento (vazio aparece como Não informado); e estoque atual por categoria. Estoque por categoria não é histórico e não depende do período. Apesar do texto descritivo mencionar caixa/recebíveis, os painéis implementados são os listados acima e não leem esses dados.

Use **Download de Relatório**, confira datas válidas e início não posterior ao fim, e escolha PDF, Word/DOCX ou PNG. Em seguida, selecione destino no diálogo do sistema. O arquivo detalhado contém período, nome da loja, resumo, vendas por dia, até 100 produtos no detalhamento, formas de pagamento e cada venda/item. Vendas canceladas são excluídas. A exportação só lê dados e grava arquivo; não altera vendas, estoque ou caixa. O documento informa que lucro é estimado e não substitui escrituração contábil ou documento fiscal.

Se PNG exceder 14.000 px de altura, use PDF ou Word. Limites internos incluem 10.000 vendas, 200 itens por venda e HTML de até 25 MB. Cancelar destino não gera arquivo.

## 13. Configurações e todas as subabas

A área Configurações tem as subabas **Dados da loja**, **Operação**, **Dados e backup**, **PDFs**, **Ajuda**, **Atalhos**, **Termos**, **Privacidade**, **Sobre** e **Código-fonte**.

### Dados da loja

Edite nome da loja, nome da responsável, CNPJ (opcional), telefone/WhatsApp, e-mail e endereço; use **Salvar configurações**. Nome vazio é substituído por **Gestão de Estoque Simples**. Nome, contato e endereço podem aparecer em telas e documentos impressos. Essas informações não habilitam emissão fiscal.

### Operação

Ajuste idioma (Português/Brasil, English, Español, Français, Italiano ou Deutsch), fonte (padrão do sistema, Arial, Verdana, Georgia) e tamanho (pequena, padrão, grande, muito grande); aplique/salve as preferências pelo controle de aparência, que informa **Preferências aplicadas**. Tema também pode ser claro/escuro.

Parâmetros operacionais: **Margem sugerida sobre custo** (multiplicador, mínimo 1; fallback 1,8), **Alerta de estoque baixo quando saldo for** (não inferior a zero), **Prazo padrão da condicional** (mínimo 1 dia; padrão 3) e **Limite anual de faturamento** (referência informativa). **Salvar configurações** grava parâmetros. Margem não altera automaticamente preços já cadastrados; limite anual não é um bloqueio fiscal.

Em **Nova categoria**, informe categoria e use **Adicionar**. Categorias cadastradas aparecem como etiquetas com × para remover; não é possível remover a última categoria. Categorias alimentam seletores, mas esse fluxo não movimenta produtos.

### Dados e backup

Use **Criar backup integral**, **Restaurar backup integral** e **Exportar dados CSV** conforme [Dados locais, persistência e backup](#2-dados-locais-persistência-e-backup). A página informa contagens de produtos, clientes, vendas e documentos. **Apagar todos os dados deste aplicativo** exige confirmação e digitar exatamente `APAGAR`; apaga cadastros, vendas, configurações, anexos e dados legados, sem reversão. Faça backup primeiro. O seletor de arquivo visível não inicia restauração; o botão de restauração abre o diálogo efetivo.

### PDFs

Escolha modelo **Clássico**, **Executivo** ou **Minimalista**. **Salvar modelo de PDF** registra a preferência para impressões gerenciais futuras. **Pré-visualizar modelo** monta um documento demonstrativo e abre a impressão; a prévia não cria venda, orçamento real nem movimento. Na impressão, escolha salvar como PDF se desejar arquivo.

### Ajuda

O índice pesquisável da Ajuda reúne perguntas e respostas sobre primeiro acesso, cadastros, cada módulo, botões, operações, impressões, relatórios, backup, privacidade e solução de problemas. A pesquisa global também localiza as perguntas e pode abrir diretamente a resposta selecionada. O contato exibido identifica Lucas Henrique e usa e-mail configurado ou, se ausente, `lucashenriquedef@gmail.com`. Não envie senhas ou dados pessoais de clientes ao relatar problemas.

### Atalhos

A subaba é informativa; veja a lista prática em [Pesquisa global e atalhos](#14-pesquisa-global-e-atalhos).

### Termos

Texto fixo, não editável, informativo e sem substituir orientação jurídica; apresenta contato responsável.

### Privacidade

Aviso fixo sobre dados tratados, armazenamento local e limites de proteção, acompanhado do contato responsável. Não há controles para editar o aviso.

### Sobre

Identifica o produto Gestão de Estoque Simples e informa persistência dos registros neste computador ao fechar, além de avisar que não substitui sistema fiscal oficial, contabilidade ou emissão autorizada de documentos. A versão exibida na tela Sobre é 2.6.22.

### Código-fonte

A tela informa autoria de Lucas Henrique de Freitas Frota, Copyright © 2026 e licença MIT, com condição de manter aviso de copyright e licença ao redistribuir cópias ou partes substanciais. O link **Abrir repositório no GitHub** aponta para `github.com/lucashenriquedef/gestao-de-estoque-simples`.

## 14. Pesquisa global e atalhos

Clique **Pesquisar em todo o app** ou use **Ctrl+K** (Windows/Linux) ou **Cmd+K** (Mac). Digite um ou mais termos; a pesquisa sem acentos pode localizar páginas, subabas, seções, botões e campos de todas as áreas, perguntas e respostas da Ajuda, produtos, clientes, vendas, fiados, condicionais, documentos, estoque, caixa, lançamentos financeiros, repasses, orçamentos e alertas locais. Selecione o resultado para navegar, rolar/destacar um registro, abrir cadastro, executar ação, trocar subaba, expandir uma resposta da Ajuda ou focar um campo/seção, conforme o tipo de resultado. Pesquisa não grava alterações por si só. Clique fora ou pressione **Escape** para fechar.

Atalhos de navegação:

| Atalho | Destino/ação |
|---|---|
| F2 | Nova venda (fora de campo editável) |
| Ctrl+K / Cmd+K | Pesquisa global |
| Escape | Fecha pesquisa |
| Alt+1 | Painel geral |
| Alt+2 | Dashboard de vendas |
| Alt+3 | Estoque |
| Alt+4 | Vendas |
| Alt+5 | Clientes & fiado |
| Alt+6 | Controle de caixa |
| Alt+7 | Financeiro |
| Alt+8 | Condicionais |
| Alt+9 | Notas fiscais e documentos |
| Alt+0 | Configurações |
| Alt+Shift+R | Relatórios |

Atalhos de navegação são ignorados quando foco está em input, textarea, seletor ou conteúdo editável. F2 também não inicia venda nesses campos.

## 15. Conceitos que não devem ser confundidos

- **Venda:** só existe após confirmar **Dar baixa no estoque e registrar venda**. Reduz estoque; pode registrar entrada de caixa se for dinheiro. Vendas comuns por Pix/cartão são registradas como venda, mas não viram dinheiro físico no caixa automaticamente.
- **Condicional:** peça reservada para prova. O saldo baixa ao reservar, não ao confirmar conversão em venda. Devolver recompõe saldo; condicional não é por si só recebimento ou dívida. A conversão cria venda; fiado depende da resposta correspondente.
- **Fiado:** dívida vinculada a cliente, originada em venda fiada ou lançamento de fiado. O saldo é acompanhado e recebido em Clientes & fiado. Pagamento parcial reduz saldo; dinheiro recebido pode entrar no caixa. Não é igual a conta a pagar nem a receita financeira avulsa.
- **Caixa físico:** sessão de dinheiro contado, com saldo inicial, entradas e saídas. O saldo esperado é abertura + entradas − saídas. Pix e cartões não são dinheiro físico e não entram automaticamente nessa sessão.
- **Repasse interno:** transferência registrada entre origem e destino, com confirmação e possível divergência. Não é receita ou despesa; somente movimentos ligados ao Caixa atual afetam fisicamente a sessão conforme as regras do módulo.
- **Anotação financeira:** lançamento avulso de receita/despesa ou obrigação. Categoria “Compras de estoque” é apenas classificação financeira e não adiciona produtos. Baixa em dinheiro movimenta caixa se houver sessão aberta; outros meios não geram movimento físico no fluxo verificado.
- **Nota/documento arquivado:** arquivo e metadados guardados localmente para consulta. Classificar como Entrada não movimenta estoque. Importar XML é uma ação separada que pode criar/atualizar produtos e registrar entrada de estoque.
- **Emissão fiscal oficial:** não é oferecida/garantida por estes fluxos. Comprovante é expressamente **não fiscal**; orçamento também não é venda. A aba Notas fiscais arquiva documentos e importa itens de XML, mas não emite nota fiscal oficial.

## 16. Segurança e privacidade

Os dados e anexos descritos são locais ao computador; os alertas também são locais. Os mapas não comprovam sincronização online, envio a serviços externos ou emissão fiscal. Fechar preserva dados; desinstalar pode removê-los. Faça backups externos regulares e proteja o arquivo `.gesbackup`, que não é criptografado. No Windows, arquivos locais usam proteção DPAPI vinculada ao usuário, mas isso não protege uma cópia exportada sem criptografia.

Antes de apagar dados ou restaurar backup, confira o destino e faça uma cópia atual. Exclusão de produto, cliente, documento, venda ou dados gerais tem efeitos distintos; leia a confirmação. O comando de apagar tudo é irreversível. Evite compartilhar arquivos de backup e dados pessoais de clientes.

## 17. Solução de problemas

- **Não consigo iniciar/salvar dados:** verifique espaço disponível. Falhas de persistência podem mostrar “Falha ao salvar no arquivo do computador.” Feche outras versões e tente novamente quando indicado.
- **Não encontro Backup na barra:** em janelas até 1200 px, o botão pode ficar oculto por layout responsivo. Abra Configurações > Dados e backup.
- **Produto não aparece para venda/reserva:** o fluxo só lista produtos com saldo positivo. Confira estoque e filtros; movimentar estoque exige operação válida.
- **Venda bloqueada por estoque:** atualize o carrinho e confira saldo atual. A confirmação revalida disponibilidade. Venda em dinheiro precisa de caixa aberto e recebimento suficiente; Fiado requer cliente.
- **Não consigo lançar caixa:** abra uma sessão. Lançamento manual requer valor positivo e descrição. Divergência no fechamento não impede encerrar e não é ajustada automaticamente.
- **Não consigo receber fiado:** valor precisa ser positivo e não superior ao saldo. Para pagamento parcial, use Clientes & fiado; recebíveis financeiros avulsos são outro fluxo.
- **Condicional atrasada ou saldo diferente:** confira status, prazo e produto. A reserva reduz saldo imediatamente; devolução soma saldo, e conversão em venda não baixa novamente.
- **Documento não abre:** PDF pode estar danificado ou protegido por senha; baixe e tente em outro leitor. Confirme também se o arquivo ainda existe e se o formato é aceito. GIF não está entre os formatos aceitos para novos anexos.
- **Importação XML sem itens:** confirme que é XML NF-e com linhas de itens. Revise nome e quantidade; linhas sem nome ou quantidade positiva são ignoradas.
- **Backup não restaura:** confirme arquivo íntegro e compatível. A restauração substitui dados; não use arquivo de origem desconhecida. Se falhar, o aplicativo informa preservação dos dados anteriores quando possível.
- **Relatório não gera:** informe datas válidas e início até o fim. Se PNG ficar alto demais, escolha PDF ou Word. Cancelar o destino deixa arquivo não criado.
- **Impressão falha:** tente imprimir/salvar PDF pelo visualizador do sistema, especialmente para anexos PDF. O botão de impressão prepara saída; não altera o cadastro.
- **Pesquisa/atalho não funciona:** feche diálogos ou tire foco de campos editáveis; Escape fecha a pesquisa. Alguns resultados executam uma ação apenas quando selecionados.

## 18. Checklist de rotina

### Abertura
- [ ] Conferir alertas locais: estoque baixo, condicional vencida, caixa aberto e lembrete de backup.
- [ ] Abrir a sessão de caixa e registrar o dinheiro inicial contado.
- [ ] Conferir estoque crítico e prazos de condicionais.
- [ ] Confirmar que produtos, preços e cliente necessários à operação estão cadastrados.

### Durante o expediente
- [ ] Confirmar cada venda pelo botão próprio; não tratar orçamento como venda.
- [ ] Em venda em dinheiro, manter caixa aberto e conferir valor recebido/troco.
- [ ] Em venda fiada, selecionar o cliente; registrar pagamentos parciais na área Clientes & fiado.
- [ ] Registrar entradas, saídas e ajustes de estoque com observação quando útil.
- [ ] Registrar retiradas para prova como condicionais e acompanhar devolução ou conversão.
- [ ] Separar repasses internos de receitas/despesas e de recebimentos de venda.
- [ ] Arquivar documentos; importar XML para estoque somente após revisar itens e valores.

### Fechamento e proteção
- [ ] Conferir movimentações e saldo esperado; contar dinheiro físico.
- [ ] Fechar caixa com valor contado real e registrar observação se houver diferença.
- [ ] Imprimir fechamento ou guardar relatório/CSV quando necessário.
- [ ] Revisar contas pendentes e vencimentos sem confundir pendência com pagamento realizado.
- [ ] Criar backup integral periódico e guardar `.gesbackup` em outro local seguro.
- [ ] Antes de apagar dados ou restaurar, verificar o backup e a confirmação de substituição.
