<div align="center">
  <img src="icon-256px.png" alt="Logotipo do Gestão de Estoque Simples" width="112">
  <h1>Gestão de Estoque Simples</h1>
  <p>Controle local de estoque, vendas, caixa e financeiro para Windows.</p>
  <p><strong>Versão atual do código: 2.6.19</strong></p>
  <p><a href="https://github.com/lucashenriquedef/gestao-de-estoque-simples">Repositório oficial no GitHub</a></p>
  <p>Projeto criado por <strong>Lucas Henrique de Freitas Frota</strong></p>
</div>

---

## Sobre o projeto

O Gestão de Estoque Simples (GES) é um aplicativo desktop para apoiar a rotina de pequenos comércios. A aplicação é construída com Electron e mantém os dados localmente no computador, sem sincronização automática com outros dispositivos.

Este repositório contém o código-fonte, os recursos gráficos, os arquivos de configuração e os scripts de compilação. Os executáveis e pacotes portáteis não são armazenados no Git; eles são gerados localmente a partir do código.

## Recursos

- Painel geral, produtos, estoque, clientes e vendas.
- Controle de caixa e ferramentas financeiras.
- Armazenamento e visualização de documentos e notas fiscais.
- Relatórios e exportações disponíveis no aplicativo.
- Tema claro/escuro e navegação lateral recolhível.
- Dados mantidos no armazenamento local do computador.

## Requisitos

- Windows x64 para executar a versão compilada.
- Node.js LTS e npm para instalar dependências e compilar.
- Inno Setup (opcional) para gerar um instalador a partir do script `.iss`.

## Executar em modo de desenvolvimento

No Windows, abra o Prompt de Comando ou PowerShell nesta pasta e execute:

```bash
npm install
npm start
```

## Gerar o pacote portátil Windows x64

```bash
npm install
npm run dist:win
```

O Electron Builder gera a pasta `dist/win-unpacked`. Execute `Gestão de Estoque Simples.exe` mantendo junto todos os arquivos dessa pasta.

Também é possível usar `GERAR-EXE-WINDOWS.bat` no Windows. O ZIP portátil não é versionado neste repositório; compacte localmente a pasta `dist/win-unpacked` para distribuí-lo.

## Gerar o instalador

1. Gere primeiro a pasta `dist/win-unpacked` com o comando acima.
2. Abra `Instalador-Gestao-de-Estoque-Simples-2.6.19.iss` no Inno Setup.
3. Compile o script no Inno Setup para obter o instalador.

O script Inno Setup 2.6.19 é fornecido como fonte e precisa ser compilado no Windows com o Inno Setup instalado.

## Estrutura principal

```text
.
├── index.html                 # Interface e lógica da aplicação
├── main.cjs                   # Processo principal do Electron
├── preload.cjs                # Ponte segura entre interface e processo principal
├── package.json               # Dependências e comandos de build
├── package-lock.json          # Versões travadas das dependências
├── assets/                    # Ícone Windows do aplicativo
├── icon-*.png                 # Ícones em vários tamanhos
├── GERAR-*.bat                # Atalhos de build para Windows
├── Instalador-*.iss           # Scripts de instalação Inno Setup
├── REFERENCIAS-FINANCEIRO.md  # Referências funcionais
├── CHANGELOG.md               # Histórico de versões
└── SECURITY.md                # Orientações para reporte de segurança
```

## Dados e privacidade

O aplicativo foi projetado para uso local. Os dados e documentos inseridos no app podem conter informações comerciais ou pessoais e ficam no armazenamento local do computador. Faça backups com cuidado e não publique arquivos de dados, documentos de clientes, credenciais ou cópias do perfil do aplicativo.

O código inclui o endereço de contato de suporte exibido pela própria aplicação. Não inclua dados reais de clientes, cópias de bancos de dados ou anexos ao abrir issues ou pull requests.

## Testes e validação

A versão 2.6.19 foi compilada para Windows x64 e verificada no ambiente de desenvolvimento. Os smoke tests cobriram o recolhimento completo da marca da loja, estabilidade da barra lateral, fechamento repetido do preview sem mudança nas dimensões da janela e sincronização da cor nativa do tema. A animação de janela deve ser confirmada em Windows físico, pois o ambiente de testes Linux/Xvfb não fornece um gerenciador de janelas Windows; o script Inno Setup também deve ser compilado no Windows.

Não há suíte automatizada de testes integrada ao `package.json` no momento.

## Autoria e licença

Projeto criado por **Lucas Henrique de Freitas Frota**. Copyright © 2026 Lucas Henrique de Freitas Frota.

Este projeto está licenciado sob a licença MIT. As redistribuições devem manter o aviso de copyright e o texto da licença. Consulte o arquivo [LICENSE](LICENSE).

## Segurança

Consulte [SECURITY.md](SECURITY.md) para orientações de reporte. Este aplicativo é local e não deve ser considerado um serviço multiusuário ou uma solução de segurança/contabilidade certificada.
