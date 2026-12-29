; Copyright (C) 2026 Lucas Henrique de Freitas Frota. MIT License; see LICENSE.
#define AppName "Gestão de Estoque Simples"
#define AppVersion "2.6.23"
#define AppExeName "Gestão de Estoque Simples.exe"

#if DirExists(SourcePath + "\\dist\\win-unpacked")
  #define AppFiles "dist\\win-unpacked"
  #define InstallerIcon "assets\\app.ico"
#elif DirExists(SourcePath + "\\win-unpacked")
  #define AppFiles "win-unpacked"
  #define InstallerIcon "win-unpacked\\resources\\app.ico"
#else
  #error "Não encontrei dist\win-unpacked nem win-unpacked ao lado deste arquivo .iss. Compile-o na pasta do projeto ou extraia ali o ZIP portátil da versão 2.6.23."
#endif

[Setup]
AppId={{A4D9C129-2B0D-4F4F-9D5D-23A1D7AF60C7}}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=Lucas Henrique de Freitas Frota
AppCopyright=Copyright (C) 2026 Lucas Henrique de Freitas Frota
DefaultDirName={localappdata}\Programs\{#AppName}
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
OutputDir=Output-2.6.23
SetupIconFile={#InstallerIcon}
UninstallDisplayIcon={app}\resources\app.ico
OutputBaseFilename=Gestao-de-Estoque-Simples-Instalador-Windows-x64-{#AppVersion}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayName={#AppName}

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "Criar um atalho na Área de Trabalho"; GroupDescription: "Atalhos adicionais:"; Flags: unchecked

[Files]
Source: "{#AppFiles}\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\resources\app.ico"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\resources\app.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Abrir {#AppName}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
; Os nomes abaixo são caminhos exclusivos do GES. A remoção é permanente.
Type: filesandordirs; Name: "{userappdata}\GestaoEstoqueSimplesV26"
Type: filesandordirs; Name: "{userappdata}\VitrineGestao"
Type: filesandordirs; Name: "{userappdata}\GestaoEstoqueSimples"
Type: filesandordirs; Name: "{userappdata}\Gestão de Estoque Simples"
Type: files; Name: "{userappdata}\GestaoEstoqueSimplesV26-migrated.flag"
Type: filesandordirs; Name: "{localappdata}\GestaoEstoqueSimplesV26"
Type: filesandordirs; Name: "{localappdata}\GestaoEstoqueSimples"
Type: filesandordirs; Name: "{localappdata}\Gestão de Estoque Simples"
Type: filesandordirs; Name: "{localappdata}\Programs\{#AppName}"
