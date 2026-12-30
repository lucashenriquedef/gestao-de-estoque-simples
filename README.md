<div align="center">
  <img src="icon-256px.png" alt="Logotipo do Gestão de Estoque Simples" width="112">
  <h1>Gestão de Estoque Simples</h1>
  <p>Controle local de estoque, vendas, caixa e financeiro para Windows e Linux.</p>
  <p><strong>Versão atual do código: 2.6.23</strong></p>
  <p><a href="docs/manual-usuario-2.6.22.pdf">Baixar o manual completo em PDF</a></p>
  <p><a href="https://github.com/lucashenriquedef/gestao-de-estoque-simples">Repositório oficial no GitHub</a></p>
  <p>Projeto criado por <strong>Lucas Henrique de Freitas Frota</strong></p>
</div>

---

## Sobre o projeto

O Gestão de Estoque Simples (GES) é um aplicativo desktop para apoiar a rotina de pequenos comércios. A aplicação é construída com Electron e mantém os dados localmente no computador, sem sincronização automática com outros dispositivos. Há pacotes Windows x64 e Linux x64.

Este repositório contém o código-fonte, os recursos gráficos, os arquivos de configuração e os scripts de compilação. Os executáveis e pacotes portáteis não são armazenados no Git; eles são gerados localmente a partir do código.

## Recursos

- Painel geral, produtos, estoque, clientes e vendas.
- Controle de caixa e ferramentas financeiras.
- Armazenamento e visualização de documentos e notas fiscais.
- Pesquisa global de páginas, funções, registros e tópicos da Ajuda.
- Manual completo em PDF, disponível no app e neste repositório.
- Relatórios e exportações disponíveis no aplicativo.
- Tema claro/escuro e navegação lateral recolhível.
- Dados mantidos no armazenamento local do computador.

## Requisitos

- Windows x64 ou Linux x64 para executar os pacotes publicados.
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
2. Abra `Instalador-Gestao-de-Estoque-Simples-2.6.23.iss` no Inno Setup.
3. Compile o script no Inno Setup para obter o instalador.

O script Inno Setup 2.6.23 é fornecido como fonte e precisa ser compilado no Windows com o Inno Setup instalado. Na desinstalação ele remove os perfis locais conhecidos do GES e o marcador de migração; feche o aplicativo antes de desinstalar.

## Linux x64: AppImage e DEB

Em uma máquina Linux x64, instale as dependências com `npm ci` e gere os dois formatos com:

```bash
npm run dist:linux
```

Os artefatos são gerados em `dist/`: `Gestao-de-Estoque-Simples-Linux-x86_64-2.6.23.AppImage` e `Gestao-de-Estoque-Simples-Linux-amd64-2.6.23.deb`. Para abrir o AppImage: `chmod +x arquivo.AppImage` e execute-o. Para instalar o DEB: `sudo apt install ./arquivo.deb`. Os mesmos pacotes estão disponíveis na [release 2.6.23](https://github.com/lucashenriquedef/gestao-de-estoque-simples/releases/tag/v2.6.23).

O pacote DEB limpa os perfis conhecidos do GES de `/root` e dos diretórios pessoais locais ao ser removido (`apt remove` ou `apt purge`); uma atualização normal do pacote não apaga os dados. Essa remoção é permanente. O AppImage não possui desinstalador nativo: use `Desinstalar-GES-AppImage-Linux.sh`, digite `APAGAR` e, se o AppImage estiver na mesma pasta, escolha também removê-lo. Se estiver em outro local, exclua o arquivo AppImage manualmente após executar o auxiliar.

## Estrutura principal

```text
.
├── index.html                 # Interface e lógica da aplicação
├── main.cjs                   # Processo principal do Electron
├── preload.cjs                # Ponte segura entre interface e processo principal
├── pdf-preview.js             # Renderização local dos PDFs com PDF.js
├── pdf-preview-loader.js      # Carregador da biblioteca de PDF
├── THIRD-PARTY-LICENSES/      # Licenças de dependências de código aberto
├── package.json               # Dependências e comandos de build
├── package-lock.json          # Versões travadas das dependências
├── assets/                    # Ícone Windows do aplicativo
├── icon-*.png                 # Ícones em vários tamanhos
├── build/linux-deb-postrm.sh  # Limpeza de dados ao remover o DEB
├── Desinstalar-GES-AppImage-Linux.sh # Auxiliar de limpeza do AppImage
├── GERAR-*.bat                # Atalhos de build para Windows
├── Instalador-*.iss           # Scripts de instalação Inno Setup
├── REFERENCIAS-FINANCEIRO.md  # Referências funcionais
├── CHANGELOG.md               # Histórico de versões
└── SECURITY.md                # Orientações para reporte de segurança
```

## Dados e privacidade

O aplicativo foi projetado para uso local. Os dados e documentos inseridos no app podem conter informações comerciais ou pessoais e ficam no armazenamento local do computador. No Windows, o banco local usa DPAPI; no Linux, os arquivos são restringidos ao usuário do sistema (permissões locais), mas não recebem a mesma criptografia DPAPI. Faça backups com cuidado e não publique arquivos de dados, documentos de clientes, credenciais ou cópias do perfil do aplicativo.

O código inclui o endereço de contato de suporte exibido pela própria aplicação. Não inclua dados reais de clientes, cópias de bancos de dados ou anexos ao abrir issues ou pull requests.

## Testes e validação

Validação da 2.6.23 em perfil descartável do Electron: o diálogo só habilita a confirmação após digitar `APAGAR`; depois da ação, o estado persistido retornou vazio, não havia chaves em `localStorage`, e o app voltou à tela de boas-vindas. Também foi testado o fluxo de configuração do nome da loja, seguido pelo tutorial de cinco passos, com gravação do novo estado. Para Linux, os dois pacotes x64 foram compilados; `file` confirmou o AppImage como ELF x86-64 e `dpkg-deb --info` confirmou o pacote como `amd64`, além de identificar o hook `postrm`. O build foi feito neste ambiente ARM64 e, por isso, a execução gráfica do binário x64 não foi testada aqui; a validação de pacote e metadados também é executada no runner Ubuntu x86_64 do GitHub Actions. `node --check`, `bash -n`, `sh -n`, validação YAML e `git diff --check` passaram.

A compilação do instalador NSIS foi tentada, mas este ambiente Linux não possui Wine (`spawn wine ENOENT`); a compilação/execução do Inno Setup e o teste real de instalação/desinstalação e remoção de pastas exigem Windows. Portanto, a limpeza do desinstalador foi validada por inspeção da configuração, mas não por execução no Windows. Não há suíte automatizada de testes integrada ao `package.json` no momento.

## Autoria e licença

Projeto criado por **Lucas Henrique de Freitas Frota**. Copyright © 2026 Lucas Henrique de Freitas Frota.

Este projeto está licenciado sob a licença MIT. As redistribuições devem manter o aviso de copyright e o texto da licença. Consulte o arquivo [LICENSE](LICENSE). O renderizador PDF usa [PDF.js](https://github.com/mozilla/pdf.js), distribuído localmente pelo pacote `pdfjs-dist` sob Apache-2.0; a licença também é fornecida em `THIRD-PARTY-LICENSES/PDF.js-LICENSE.txt` e empacotada com o aplicativo.

## Segurança

Consulte [SECURITY.md](SECURITY.md) para orientações de reporte. Este aplicativo é local e não deve ser considerado um serviço multiusuário ou uma solução de segurança/contabilidade certificada.
