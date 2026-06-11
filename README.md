# 你动啊！

情侣 / 夫妻专属健身激励 APP — Monorepo 工程。

## 文档

| 文档 | 说明 |
|------|------|
| [docs/PRD.md](./docs/PRD.md) | 产品需求文档 v1.2 |
| [docs/产品功能介绍.md](./docs/产品功能介绍.md) | 功能说明与心理学依据 |
| [docs/游戏化策划方案.md](./docs/游戏化策划方案.md) | 能量/成就/任务规则与 JSON |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | 技术架构（RN + Expo + NestJS） |
| [docs/测试问题清单.md](./docs/测试问题清单.md) | 测试缺陷与用例 |
| [docs/合规检查清单.md](./docs/合规检查清单.md) | 上架前合规 checklist |

## 工程结构

```
apps/mobile   Expo React Native 客户端
apps/api      NestJS API 服务
packages/     shared-types, constants, game-rules
infra/docker  PostgreSQL + Redis
docs/         产品与架构文档
```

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
pnpm --filter @nidong/api dev      # API http://localhost:3000/api/health
pnpm --filter @nidong/mobile start # Expo 移动端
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
