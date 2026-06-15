# 你动啊！

情侣 / 夫妻专属健身激励 APP — Monorepo 工程。

## 文档

| 文档 | 说明 |
|------|------|
| [docs/PRD.md](./docs/PRD.md) | 产品需求文档 v1.4 |
| [docs/产品功能介绍.md](./docs/产品功能介绍.md) | 功能说明与心理学依据 |
| [docs/游戏化策划方案.md](./docs/游戏化策划方案.md) | 能量/成就/任务规则与 JSON |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | 技术架构（RN + Taro + NestJS） |
| [docs/测试问题清单.md](./docs/测试问题清单.md) | 测试缺陷与用例 |
| [docs/合规检查清单.md](./docs/合规检查清单.md) | 上架前合规 checklist |

## 工程结构

```
apps/mobile       Expo React Native 客户端（iOS/Android）
apps/miniprogram  Taro 4 微信小程序
apps/api          NestJS API 服务
packages/         shared-types, constants, game-rules
infra/docker      PostgreSQL + Redis
docs/             产品与架构文档
```

## GitHub 配置

### 连接不稳定 / 超时怎么办？

**原则：Git 只用 SSH，不要用 HTTPS。** 实测 HTTPS 易超时，SSH（443 端口）更稳。

```bash
# 1. 诊断当前网络（无需 sudo）
bash infra/scripts/github-network-check.sh

# 2. 若 HTTPS 慢：探测最佳 IP 并写入 hosts（需密码）
bash infra/scripts/optimize-github-network.sh --check
sudo bash infra/scripts/optimize-github-network.sh

# 3. 若有 Clash 等代理：在当前终端启用
source infra/scripts/github-proxy-env.sh

# 4. 推送失败自动重试（最多 5 次）
bash infra/scripts/git-push-retry.sh
```

| 场景 | 推荐方案 |
|------|----------|
| `git push` 超时 | SSH 443 + `git-push-retry.sh` |
| 浏览器打不开 github.com | 开系统代理，或 `sudo` 运行 hosts 脚本 |
| `gh auth login` 超时 | **不要用 gh**，浏览器创建仓库 + SSH 推送 |
| SSH 已认证但 push 失败 | 先在 GitHub 创建空仓库 `nidong` |

远程地址：`git@github.com:JFXBzh/nidong.git`（SSH 已认证账号 JFXBzh）

### 1. 添加 SSH 公钥（已完成可跳过）

https://github.com/settings/ssh/new

### 2. 创建远程仓库

浏览器打开（建议开代理）：https://github.com/new  
- **Owner：** JFXBzh  
- **Repository name：** `nidong`  
- **不要**勾选 README  

### 3. 推送代码

```bash
bash infra/scripts/git-push-retry.sh
# 或
git push -u origin cursor/mvp-s0-monorepo-scaffold
```

---

## 快速启动

### 1. 安装依赖

```bash
corepack enable
pnpm install
```

### 2. 启动基础设施

```bash
cd infra/docker && docker compose up -d
```

### 3. 配置 API 环境

```bash
cp apps/api/.env.example apps/api/.env
cd apps/api && pnpm prisma:generate && pnpm prisma:migrate
```

### 4. 启动开发服务

```bash
pnpm --filter @nidong/api dev          # API http://localhost:3000/api/health
pnpm --filter @nidong/mobile start     # Expo 移动端
pnpm --filter @nidong/miniprogram dev  # 微信小程序 watch 编译 → 微信开发者工具导入 apps/miniprogram
```

### 5. 运行测试

```bash
pnpm test
```

## 技术栈

- **移动端：** React Native + Expo Router + Zustand + TanStack Query
- **后端：** NestJS + Prisma + PostgreSQL + Redis
- **Monorepo：** Turborepo + pnpm

## MVP 核心路径

微信登录 → 绑定 → 选养成物 → 设目标 → 打卡 → 养成成长 → 看进度 → 解锁成就
