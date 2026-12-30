#!/bin/bash
set -eu
cd "$(dirname "$0")"
umask 077
base="$HOME/.palm-skydive"
test -f "$base/qwen/config.json" || { echo '请先安装本地 Qwen 模型，详见 README'; exit 1; }
mkdir -p "$HOME/.slidemotion"
if [ ! -f "$HOME/.slidemotion/key" ]; then openssl rand -hex 32 >"$HOME/.slidemotion/key"; fi
export MLX_VLM_SERVER_API_KEY="$(cat "$HOME/.slidemotion/key")"
export HF_HUB_OFFLINE=1
exec "$base/vision/bin/python" -m mlx_vlm.server --host 127.0.0.1 --port 18943 --model "$base/qwen" --log-level WARNING
