#!/bin/sh
# Copyright (C) 2026 Lucas Henrique de Freitas Frota. MIT License; see LICENSE.
# Debian invokes postrm with "remove"/"purge" on uninstall and "upgrade" on upgrades.
set -eu

case "${1:-}" in
  remove|purge) ;;
  *) exit 0 ;;
esac

remove_ges_profile() {
  home_dir=$1
  case "$home_dir" in
    /*) ;;
    *) return 0 ;;
  esac
  [ "$home_dir" != "/" ] || return 0
  [ -d "$home_dir" ] || return 0
  [ ! -L "$home_dir" ] || return 0

  config_dir="$home_dir/.config"
  [ -d "$config_dir" ] || return 0
  [ ! -L "$config_dir" ] || return 0

  for target in \
    "$config_dir/GestaoEstoqueSimplesV26" \
    "$config_dir/VitrineGestao" \
    "$config_dir/GestaoEstoqueSimples" \
    "$config_dir/Gestão de Estoque Simples"; do
    if [ -e "$target" ] || [ -L "$target" ]; then
      rm -rf -- "$target"
    fi
  done
  rm -f -- "$config_dir/GestaoEstoqueSimplesV26-migrated.flag"
}

# Root may have run the app manually; normal desktop accounts are selected
# from the system account database (UID 1000..65533).
remove_ges_profile /root
if command -v getent >/dev/null 2>&1; then
  getent passwd | while IFS=: read -r _ _ uid _ _ home_dir _; do
    case "$uid" in
      ''|*[!0-9]*) continue ;;
    esac
    if [ "$uid" -ge 1000 ] && [ "$uid" -lt 65534 ]; then
      remove_ges_profile "$home_dir"
    fi
  done
fi
