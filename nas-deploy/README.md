# Gobang v3 - NAS 部署包

五子棋桌游应用，专为 NAS（群晖、威联通、绿联、极空间等）优化。

---

## 方式一：Docker 部署（推荐）

### 1. 上传整个目录到 NAS

将整个 `nas-deploy/` 目录上传到 NAS，例如：
```
/volume1/docker/gobang-nas/
```

### 2. SSH 进 NAS 执行构建

```bash
cd /volume1/docker/gobang-nas

# 方式 A：一键构建 + 启动（推荐）
chmod +x build.sh && ./build.sh

# 方式 B：直接用 docker-compose
docker compose up -d --build
```

### 3. 修改端口（可选）

编辑 `docker-compose.yml`，把 `3080:80` 改成你喜欢的端口，例如 `8080:80`。

### 4. 访问应用

浏览器打开 `http://<你的NAS IP>:3080`

---

## 方式二：NAS 内置 Web 服务器（无需 Docker）

如果你的 NAS 自带 Web Station 或 Apache/Nginx：

1. 将 `build/` 目录上传到 NAS 的 Web 共享文件夹
2. 在 Web Station 中添加站点，指向该目录
3. 访问对应 URL 即可

---

## 目录结构

```
nas-deploy/
├── build/           # 五子棋前端（已编译，可直接用 nginx 托管）
├── Dockerfile       # Docker 镜像定义（基于 nginx:alpine ~8MB）
├── docker-compose.yml  # Docker Compose 编排文件
└── build.sh         # 一键构建脚本（构建 Web + 打包镜像）
```

---

## 修改端口

编辑 `docker-compose.yml` 中 `ports` 的左侧数字：

```yaml
ports:
  - "3080:80"   # 外部 3080 → 容器内 80
```

---

## 重新构建（修改后更新）

```bash
./build.sh
```

---

## 性能说明

- 基础镜像：`nginx:alpine`，镜像体积仅 ~10MB
- 静态资源已 gzip 压缩，浏览器缓存 1 年
- 无数据库，无外部依赖，离线可用
- AI 对战在浏览器 Web Worker 中运行，不占用 NAS 资源
