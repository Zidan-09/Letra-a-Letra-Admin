
#!/bin/bash

set -e

cd "$(dirname "$0")/.."

CONTAINER_NAME="adminlal"
IMAGE_NAME="adminlal"

echo "==> Construindo imagem Docker..."
sudo docker build --no-cache -t "$IMAGE_NAME" .

echo "==> Removendo container anterior, se existir..."
sudo docker rm -f "$CONTAINER_NAME" 2>/dev/null || true

echo "==> Iniciando novo container..."
sudo docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  --network proxy \
  "$IMAGE_NAME"

echo "==> Deploy concluído com sucesso!"
