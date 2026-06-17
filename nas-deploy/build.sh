#!/bin/bash
set -e
cd "$(dirname "$0")/.."

echo "==> 构建 React Web 应用..."
CI=false npm run build

echo "==> 复制构建产物到 nas-deploy/build/..."
rm -rf nas-deploy/build
cp -r build nas-deploy/build

echo "==> 构建 Docker 镜像..."
cd nas-deploy
docker build -t gobang-nas:latest .

echo ""
echo "=== 完成 ==="
echo "运行方式："
echo "  cd nas-deploy"
echo "  docker compose up -d"
echo "  然后访问 http://<你的NAS IP>:3080"
