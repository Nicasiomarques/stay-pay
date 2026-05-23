#!/bin/bash

echo "🔎 Procurando e removendo OpenCode..."

# Nome do processo/pacote
APP_NAME="opencode"

# Diretórios comuns de configs e cache
TARGET_PATHS=(
  "$HOME/.opencode"
  "$HOME/.config/opencode"
  "$HOME/.local/share/opencode"
  "$HOME/.cache/opencode"
  "$HOME/Library/Application Support/opencode"
  "$HOME/Library/Caches/opencode"
)

# Remove pastas conhecidas
for path in "${TARGET_PATHS[@]}"; do
  if [ -e "$path" ]; then
    echo "🗑️  Removendo: $path"
    rm -rf "$path"
  fi
done

# Remove binários comuns (caso instalado via manual/npm/pip)
BIN_PATHS=(
  "$HOME/.local/bin/opencode"
  "/usr/local/bin/opencode"
  "/usr/bin/opencode"
)

for bin in "${BIN_PATHS[@]}"; do
  if [ -e "$bin" ]; then
    echo "🧨 Removendo binário: $bin"
    rm -f "$bin"
  fi
done

# Remove entradas em shell config (bash/zsh)
SHELL_FILES=(
  "$HOME/.bashrc"
  "$HOME/.zshrc"
  "$HOME/.profile"
)

for file in "${SHELL_FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "🧹 Limpando referências em: $file"
    sed -i.bak "/opencode/d" "$file"
  fi
done

# Histórico de comandos (opcional)
echo "🧽 Limpando histórico do terminal..."
history | grep -v opencode > "$HOME/.bash_history.tmp" && mv "$HOME/.bash_history.tmp" "$HOME/.bash_history"

echo "✅ Remoção concluída. Reinicia o terminal."