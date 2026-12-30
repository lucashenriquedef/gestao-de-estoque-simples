#!/usr/bin/env bash
# Copyright (C) 2026 Lucas Henrique de Freitas Frota. MIT License; see LICENSE.
# AppImage is portable and has no package-manager uninstall hook. This helper
# removes this user's GES profiles and optionally an adjacent GES AppImage.
set -euo pipefail

if [[ -z "${HOME:-}" ]]; then
  echo "Não foi possível identificar a pasta pessoal do usuário." >&2
  exit 1
fi
config_root="${XDG_CONFIG_HOME:-$HOME/.config}"
if [[ "$config_root" != /* ]]; then
  echo "XDG_CONFIG_HOME precisa ser um caminho absoluto." >&2
  exit 1
fi
if [[ -L "$config_root" ]]; then
  echo "Por segurança, XDG_CONFIG_HOME não pode ser um link simbólico." >&2
  exit 1
fi

printf 'Esta ação apagará permanentemente os dados locais do GES deste usuário em:\n  %s/GestaoEstoqueSimplesV26\n  %s/VitrineGestao (legado)\n  %s/GestaoEstoqueSimplesV26-migrated.flag\n' \
  "$config_root" "$config_root" "$config_root"
read -r -p 'Para confirmar, digite APAGAR: ' confirmation
if [[ "$confirmation" != 'APAGAR' ]]; then
  echo 'Operação cancelada; nenhum dado foi removido.'
  exit 0
fi

for target in \
  "$config_root/GestaoEstoqueSimplesV26" \
  "$config_root/VitrineGestao" \
  "$config_root/GestaoEstoqueSimples" \
  "$config_root/Gestão de Estoque Simples"; do
  if [[ -e "$target" || -L "$target" ]]; then
    rm -rf -- "$target"
  fi
done
rm -f -- "$config_root/GestaoEstoqueSimplesV26-migrated.flag"

echo 'Dados locais do GES removidos.'
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
shopt -s nullglob
appimages=()
for candidate in "$script_dir"/Gestao-de-Estoque-Simples-Linux-*.AppImage; do
  if [[ -f "$candidate" && ! -L "$candidate" ]]; then
    appimages+=("$candidate")
  fi
done
if ((${#appimages[@]})); then
  for image in "${appimages[@]}"; do
    read -r -p "Remover também o AppImage localizado ao lado deste script ($(basename -- "$image"))? [s/N] " answer
    case "$answer" in
      s|S|sim|SIM|Sim) rm -f -- "$image"; echo 'Arquivo AppImage removido.' ;;
      *) echo 'Arquivo AppImage mantido.' ;;
    esac
  done
else
  echo 'Nenhum AppImage GES foi encontrado ao lado do script; remova o arquivo AppImage manualmente, se ainda existir.'
fi
