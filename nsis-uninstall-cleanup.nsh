; Copyright (C) 2026 Lucas Henrique de Freitas Frota. MIT License; see LICENSE.
; Remove only GES-owned current and legacy profiles during uninstall.
!macro customUnInstall
  RMDir /r "$APPDATA\GestaoEstoqueSimplesV26"
  RMDir /r "$APPDATA\VitrineGestao"
  RMDir /r "$APPDATA\GestaoEstoqueSimples"
  Delete "$APPDATA\GestaoEstoqueSimplesV26-migrated.flag"
  RMDir /r "$LOCALAPPDATA\GestaoEstoqueSimplesV26"
  RMDir /r "$LOCALAPPDATA\GestaoEstoqueSimples"
!macroend
