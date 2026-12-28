[Setup]
AppId={{A4D9C129-2B0D-4F4F-9D5D-23A1D7AF60C7}}
AppName=Gestão de Estoque Simples
AppVersion=2.6.12
AppPublisher=Gestão de Estoque Simples
DefaultDirName={localappdata}\Programs\Gestão de Estoque Simples
DefaultGroupName=Gestão de Estoque Simples
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
OutputDir=Output
SetupIconFile={#InstallerIcon}
UninstallDisplayIcon={app}\resources\app.ico
OutputBaseFilename=Gestao-de-Estoque-Simples-Instalador-Windows-x64-2.6.12
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayName=Gestão de Estoque Simples

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "Criar um atalho na Área de Trabalho"; GroupDescription: "Atalhos adicionais:"; Flags: unchecked

#if DirExists(SourcePath + "\\dist\\win-unpacked")
  #define AppFiles "dist\\win-unpacked"
  #define InstallerIcon "assets\\app.ico"
#elif DirExists(SourcePath + "\\win-unpacked")
  #define AppFiles "win-unpacked"
  #define InstallerIcon "win-unpacked\\resources\\app.ico"
#else
  #error "Não encontrei dist\\win-unpacked nem win-unpacked ao lado deste .iss. Execute GERAR-INSTALADOR-WINDOWS.bat na pasta do projeto ou extraia ali o ZIP portátil."
#endif

[Files]
Source: "{#AppFiles}\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{autoprograms}\Gestão de Estoque Simples"; Filename: "{app}\Gestão de Estoque Simples.exe"; WorkingDir: "{app}"; IconFilename: "{app}\resources\app.ico"
Name: "{autodesktop}\Gestão de Estoque Simples"; Filename: "{app}\Gestão de Estoque Simples.exe"; WorkingDir: "{app}"; IconFilename: "{app}\resources\app.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\Gestão de Estoque Simples.exe"; Description: "Abrir Gestão de Estoque Simples"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
; Remove only app-owned data/cache locations for this app and its known legacy versions.
Type: filesandordirs; Name: "{userappdata}\GestaoEstoqueSimplesV26"
Type: filesandordirs; Name: "{userappdata}\VitrineGestao"
Type: files; Name: "{userappdata}\GestaoEstoqueSimplesV26-migrated.flag"
Type: filesandordirs; Name: "{localappdata}\GestaoEstoqueSimplesV26"
Type: filesandordirs; Name: "{localappdata}\GestaoEstoqueSimples"
Type: filesandordirs; Name: "{localappdata}\Programs\Gestão de Estoque Simples"
