# 「你动啊！」技术架构设计

| 属性 | 内容 |
|------|------|
| **文档版本** | v1.0 |
| **撰写角色** | 全栈架构 / 技术负责人 |
| **关联文档** | [PRD.md](./PRD.md)、[游戏化策划方案.md](./游戏化策划方案.md) |
| **适用范围** | MVP v1.0 → v1.2 |
| **撰写日期** | 2026-06-11 |

---

## 目录

1. [架构总览](#1-架构总览)
2. [技术选型](#2-技术选型)
3. [系统分层与模块划分](#3-系统分层与模块划分)
4. [移动端架构](#4-移动端架构)
5. [后端架构](#5-后端架构)
6. [数据架构](#6-数据架构)
7. [核心业务流程](#7-核心业务流程)
8. [游戏化规则引擎](#8-游戏化规则引擎)
9. [基础设施与第三方](#9-基础设施与第三方)
10. [安全与隐私](#10-安全与隐私)
11. [可观测性与埋点](#11-可观测性与埋点)
12. [部署与 CI/CD](#12-部署与-cicd)
13. [仓库与工程结构](#13-仓库与工程结构)
14. [版本演进路线](#14-版本演进路线)
15. [风险与决策记录](#15-风险与决策记录)

---

## 1. 架构总览

### 1.1 设计原则

| 原则 | 说明 |
|------|------|
| **MVP 优先** | 模块化单体，不做微服务；1 万 DAU 内单机 + 托管 DB 足够 |
| **规则可配置** | 能量/成就/阶段阈值走配置表 + 规则引擎，避免硬编码散落 |
| **事件驱动副作用** | 打卡是核心写操作；能量、成就、推送、升级通过领域事件串联 |
| **双人数据强隔离** | 所有业务查询必须带 `couple_id` 鉴权，情侣外零可见 |
| **单人全栈可维护** | 统一 TypeScript 技术栈，Monorepo 共享类型与规则定义 |
| **中国本土合规** | 微信登录、国内云、备案域名、个人信息保护法 |

### 1.2 逻辑架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                         客户端（iOS / Android）                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │  首页看板 │ │  目标管理 │ │  打卡流程 │ │  养成场景 │ │  我的设置 │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ │
│       └────────────┴────────────┴─────┬──────┴────────────┘       │
│                                         │                            │
│              ┌──────────────────────────┴──────────────────────┐    │
│              │  App Shell：导航 / 状态 / 网络 / 推送 / 埋点     │    │
│              └──────────────────────────┬──────────────────────┘    │
└─────────────────────────────────────────┼───────────────────────────┘
                                          │ HTTPS (REST + 可选 WS)
┌─────────────────────────────────────────┼───────────────────────────┐
│                         API Gateway / CDN                            │
│              ┌──────────────────────────┴──────────────────────┐    │
│              │              NestJS API Server                   │    │
│              │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │    │
│              │  │ Auth   │ │ Couple │ │ Goal   │ │CheckIn │  │    │
│              │  └────────┘ └────────┘ └────────┘ └────────┘  │    │
│              │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │    │
│              │  │Companion│ │ Game   │ │ Notify │ │ Media  │  │    │
│              │  └────────┘ └────────┘ └────────┘ └────────┘  │    │
│              └──────────┬───────────────┬──────────────┬─────┘    │
│                         │               │              │          │
│              ┌──────────┴───┐   ┌───────┴────┐  ┌──────┴─────┐   │
│              │  PostgreSQL  │   │   Redis    │  │ 对象存储    │   │
│              │  (主数据)    │   │ 缓存/限流   │  │ OSS/COS    │   │
│              └──────────────┘   └────────────┘  └────────────┘   │
│                         │                                          │
│              ┌──────────┴───────────────────────────────────┐      │
│              │  异步任务：定时结算 / 推送 / 周复盘 / 成就扫描  │      │
│              └──────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────────┘
         │                    │                    │
    微信开放平台          极光/友盟 Push         苹果 IAP / 微信支付宝
```

### 1.3 与 PRD 的对应关系

| PRD 模块 | 架构模块 | MVP |
|----------|----------|-----|
| 微信登录 | `auth` | ✅ |
| 情侣绑定 | `couple` | ✅ |
| 目标管理 | `goal` | ✅ |
| 运动打卡 | `checkin` + `media` | ✅ |
| 双人看板 | `dashboard`（聚合查询） | ✅ |
| 养成系统 | `companion` + `game` | ✅ |
| 成就系统 | `game/achievement` | ✅ |
| 推送 | `notification` | ✅ |
| 奖励券/Nudge/互动墙 | `reward` / `nudge` / `interaction` | v1.1 |
| 订阅 | `subscription` | v1.1 |

---

## 2. 技术选型

### 2.1 选型总表

| 层级 | 选型 | 备选 | 决策理由 |
|------|------|------|----------|
| **移动端 App** | **React Native + Expo (Dev Client)** | Flutter、原生双端 | 单人全栈；TS 与后端共享类型；Expo 加速 MVP |
| **微信小程序** | **Taro 3 + React + TypeScript** | 原生 WXML、uni-app | 与 App 同用 React/TS；Monorepo 共享 `packages/*`；微信生态原生 API |
| **移动端状态** | **Zustand** + React Query (TanStack Query) | Redux Toolkit | 轻量；服务端状态与本地 UI 状态分离 |
| **移动端导航** | **Expo Router** (file-based) | React Navigation 手写 | 与 PRD 页面清单一一映射，Deep Link 开箱即用 |
| **移动端 UI** | **Tamagui** 或 **NativeWind** | 自研组件库 | 设计 token 统一；双端一致 |
| **动画** | **Lottie** + **React Native Reanimated** | Rive | 升级庆祝、能量飞入；Lottie 设计师友好 |
| **后端框架** | **NestJS (Node.js 20 LTS)** | Go + Gin | TS 全栈；模块化契合领域划分；Prisma 生态成熟 |
| **ORM** | **Prisma** | TypeORM | 类型安全；迁移管理简单 |
| **主数据库** | **PostgreSQL 16** | MySQL | JSON 字段存 settings；事务可靠；规则配置表友好 |
| **缓存** | **Redis 7** | — | Session、邀请码、限流、看板热数据、分布式锁 |
| **对象存储** | **腾讯云 COS**（或阿里云 OSS） | — | 打卡图片、头像；CDN 加速；国内访问稳定 |
| **消息队列** | **BullMQ (Redis)** | — | MVP 够用；打卡后异步推送/成就；无需引入 Kafka |
| **API 风格** | **REST JSON** | GraphQL | 资源清晰；移动端场景简单；MVP 迭代快 |
| **实时性** | **轮询 + 下拉刷新**（MVP） | WebSocket | PRD 要求 ≤3s 刷新即可；v1.2 可加 WS 推送看板 |
| **推送** | **极光推送 JPush**（App）+ **微信订阅消息**（小程序） | 友盟、个推 | App 厂商通道；小程序 SM01–SM09 模板 |
| **埋点** | **自建事件表** + 可选 **GrowingIO/神策** | — | MVP 核心事件入库；后期接专业分析 |
| **Monorepo** | **Turborepo + pnpm** | Nx | apps + packages 清晰拆分 |
| **容器化** | **Docker** | — | 本地与生产环境一致 |
| **云服务** | **腾讯云**（轻量/云托管） | 阿里云、Railway | 微信生态 + COS + 备案一站式 |
| **CI/CD** | **GitHub Actions** | GitLab CI | EAS Build 打移动端包；API 自动部署 |

### 2.2 为何不用「纯原生双端」

PRD 写明「首期仅原生双端」，此处定义为 **交付到 App Store / 应用商店的原生安装包**，技术实现采用 **React Native + Expo Dev Client**：

- 单人负责前后端，双原生（Swift + Kotlin）人力成本 ×2，MVP 周期不可控
- 养成动画、表单、列表等 UI 以跨端复用为主，RN 足够
- 微信 SDK、相机、推送均有成熟 RN 桥接；性能瓶颈仅在养成全屏动画，可用 Reanimated + 原生 Lottie 优化
- 若 v2.0 某模块性能不达标，可局部 Native Module 替换，无需全盘重写

### 2.4 微信小程序：为何选 Taro

| 维度 | Taro | 原生小程序 (WXML) | uni-app |
|------|------|-------------------|---------|
| 语法 | **React + TS**（与 App/后端同栈） | WXML/WXSS/JS | Vue 为主 |
| Monorepo | 直接 import `packages/*` | 需复制或构建桥接 | 部分支持 |
| 团队学习 | App 已用 RN+React，**零额外框架** | 需维护第二套 UI 范式 | 需学 Vue |
| 编译 | 编译为 `weapp` 代码上传微信 | 原生 | 编译为 weapp |
| MVP 目标 | 仅 `weapp` 一端 | 仅 weapp | 多端但耦合 |

**结论：** Taro 让小程序与 App 共享 React 思维与 TS 类型，业务规则包（能量、成就）零重复；UI 层因平台差异仍分端实现，但 API Client、类型、常量完全复用。

### 2.5 为何不用微服务

| 维度 | 模块化单体 | 微服务 |
|------|------------|--------|
| DAU 1 万 | 单机 2C4G 可撑 | 过度设计 |
| 事务一致性 | 打卡→能量→成就在同一 DB 事务 | 分布式事务复杂 |
| 运维成本 | 1 个 API + 1 Worker | N 个服务 + 注册发现 |
| 拆分时机 | v2.0 日活 > 10 万或团队 > 3 人 | — |

---

## 3. 系统分层与模块划分

### 3.1 后端领域模块

```
apps/api/src/
├── modules/
│   ├── auth/           # 微信 OAuth、JWT 签发与刷新
│   ├── user/           # 资料、设置、手机号（v1.1）
│   ├── couple/         # 绑定、邀请码、解绑
│   ├── companion/      # 养成物 CRUD、选型确认
│   ├── goal/           # 目标生命周期、接受/拒绝、结算
│   ├── checkin/        # 打卡提交、防刷校验
│   ├── game/           # 能量结算、升级、成就、streak
│   ├── dashboard/      # 首页看板聚合（读模型）
│   ├── notification/   # Push 编排、模板、频控
│   ├── media/          # 图片上传签名、压缩校验
│   ├── subscription/   # IAP / 微信支付宝（v1.1）
│   ├── reward/         # 奖励券（v1.1）
│   ├── nudge/          # 催动（v1.1）
│   └── interaction/    # 互动墙（v1.1）
├── jobs/               # BullMQ 消费者
├── common/             # 守卫、拦截器、异常、DTO
└── config/             # 规则配置加载
```

### 3.2 模块依赖规则

```
checkin → game → companion
checkin → goal (进度更新)
goal → game (周期结算 +50)
game → notification (升级/成就)
couple → companion (绑定后创建)
```

**禁止**：`notification` 直接写业务表；`dashboard` 只做读聚合，不写核心逻辑。

### 3.3 共享包（packages/）

| 包名 | 职责 |
|------|------|
| `@nidong/shared-types` | API DTO、枚举、错误码 |
| `@nidong/game-rules` | 能量规则 E01–E08、阶段阈值、成就条件（与策划方案 11 节对齐） |
| `@nidong/constants` | 运动类型、Push 文案模板 ID |
| `@nidong/api-client` | 移动端自动生成的 API 客户端（可选 openapi-typescript） |

---

## 4. 移动端架构

### 4.1 目录结构

```
apps/mobile/
├── app/                    # Expo Router 页面
│   ├── (auth)/             # 登录、onboarding
│   ├── (tabs)/             # 首页、目标、打卡、养成、我的
│   ├── goal/               # 设目标、详情
│   ├── companion/          # 成长记录、升级庆祝
│   └── _layout.tsx
├── components/
│   ├── companion/          # 养成场景、能量条、Lottie
│   ├── dashboard/          # 看板卡片
│   ├── checkin/            # 快拍、一键表单
│   └── ui/                 # 基础组件
├── hooks/                  # useCheckIn, useCompanion, useCouple
├── services/               # API 封装
├── stores/                 # Zustand：auth、onboarding 进度
├── assets/lottie/          # 养成阶段动画资源
└── utils/                  # 图片压缩、deep link
```

### 4.2 导航与 PRD 页面对照

| PRD 页面 | 路由 |
|----------|------|
| P02 登录 | `/(auth)/login` |
| P03–P05b Onboarding | `/(auth)/onboarding/*` |
| P06 首页 | `/(tabs)/home` |
| P07 目标列表 | `/(tabs)/goals` |
| P10 打卡 | `/(tabs)/checkin` |
| P12 养成 | `/(tabs)/companion` |
| P14 我的 | `/(tabs)/profile` |
| P12c 升级庆祝 | `/companion/level-up` (modal) |

### 4.3 客户端状态策略

| 数据类型 | 方案 | 刷新策略 |
|----------|------|----------|
| 用户信息 / 情侣关系 | React Query + 持久化 MMKV | 登录后拉取；绑定变更 invalidate |
| 看板 / 养成页 | React Query | 进入 Tab 拉取；打卡后 optimistic + invalidate |
| 打卡草稿图 | 本地 MMKV 24h | PRD：上传失败本地暂存 |
| Onboarding 步骤 | Zustand | 仅本地 |
| 升级动画已展示 | 本地标记 + 服务端 `level_up_seen` | 防重复全屏 |

### 4.4 关键 UX 技术点

- **打卡图片**：客户端 `expo-image-manipulator` 压至 ≤500KB 再上传
- **Deep Link**：`nidong://invite/{code}` + Universal Links / App Links
- **养成场景**：按 `type + pet_variant + level` 映射 Lottie 资源；Lv 切换交叉淡入
- **能量动画**：Reanimated 数字滚动 + 粒子（轻量，避免阻塞 JS 线程）

---

## 5. 后端架构

### 5.1 API 设计规范

- Base URL：`https://api.nidong.app/v1`
- 认证：`Authorization: Bearer <access_token>`
- 分页：`?cursor=xxx&limit=20`
- 错误体：`{ "code": "GOAL_LIMIT_EXCEEDED", "message": "..." }`
- 幂等：打卡提交带 `Idempotency-Key`（防双击）

### 5.2 核心 API 清单（MVP）

#### Auth

| Method | Path | 说明 |
|--------|------|------|
| POST | `/auth/wechat` | code 换 token，自动注册 |
| POST | `/auth/refresh` | 刷新 JWT |
| GET | `/auth/me` | 当前用户 + onboarding 状态 |

#### Couple

| Method | Path | 说明 |
|--------|------|------|
| POST | `/couples/invite` | 生成邀请码 |
| POST | `/couples/join` | 输入邀请码绑定 |
| GET | `/couples/current` | 当前情侣信息 |
| DELETE | `/couples/current` | 解绑 |

#### Companion

| Method | Path | 说明 |
|--------|------|------|
| POST | `/companions/proposal` | 提议养成物 |
| POST | `/companions/confirm` | 对方确认 |
| GET | `/companions/current` | 养成物详情 + 能量 |

#### Goal

| Method | Path | 说明 |
|--------|------|------|
| POST | `/goals` | 创建目标 |
| POST | `/goals/:id/accept` | 接受 |
| POST | `/goals/:id/reject` | 拒绝 |
| GET | `/goals` | 列表（进行中/历史） |
| GET | `/goals/:id` | 详情 |

#### CheckIn

| Method | Path | 说明 |
|--------|------|------|
| POST | `/checkins` | 提交打卡（核心写接口） |
| GET | `/checkins` | 动态流分页 |
| POST | `/media/upload-url` | 获取 COS 预签名 URL |

#### Dashboard

| Method | Path | 说明 |
|--------|------|------|
| GET | `/dashboard/home` | 看板聚合（一次请求） |

#### Game

| Method | Path | 说明 |
|--------|------|------|
| GET | `/achievements` | 成就墙 |
| GET | `/companions/energy-logs` | 成长记录 |

### 5.3 打卡接口事务边界（关键）

`POST /checkins` 在**单个数据库事务**内完成：

1. 校验情侣关系、防刷规则（A01–A03）
2. 插入 `CheckIn`
3. 若关联目标 → 更新 `Goal` 进度
4. 调用 `GameService.settleEnergy()` → 写 `EnergyLog`、更新 `Companion.total_energy`
5. 检测双人同日 bonus → 可能追加 EnergyLog
6. 检测升级 → 写 `Companion.level`
7. 检测成就 → 写 `UserAchievement`
8. 提交事务
9. 事务外：投递 BullMQ 任务（Push、埋点）

失败则全部回滚，保证能量与打卡强一致。

### 5.4 定时任务（BullMQ / Cron）

| 任务 | 周期 | 说明 |
|------|------|------|
| `goal-settle` | 每小时 | 到期目标结算 → +50 能量、状态更新 |
| `goal-auto-accept` | 每 15 分钟 | 待接受满 24h 自动接受 |
| `streak-calc` | 每日 00:05 | 个人 streak 快照 |
| `inactive-companion` | 每日 10:00 | 7 日双无打卡 → 「想念你们」状态 |
| `invite-expire` | 每日 | 过期邀请码清理 |
| `weekly-recap` | 周日 20:00 | v1.2 周复盘生成 |

---

## 6. 数据架构

### 6.1 ER 关系（核心）

```
User ─────┬───── Couple ───── Companion
          │         │
          │         ├──── Goal
          │         ├──── CheckIn ─── EnergyLog
          │         └──── (v1.1) RewardCoupon, Nudge, Interaction
          └──── UserAchievement ─── Achievement
```

### 6.2 表设计要点

#### users

```sql
id              UUID PK
wechat_unionid  VARCHAR UNIQUE NOT NULL
wechat_openid   VARCHAR NOT NULL  -- 分 app 可拆 app_openid 表
nickname        VARCHAR(12)
avatar_url      VARCHAR
phone           VARCHAR NULL      -- v1.1
settings        JSONB             -- notification, quiet_hours
onboarding_step ENUM              -- profile|bind|companion|done
created_at      TIMESTAMPTZ
```

#### couples

```sql
id              UUID PK
user_a_id       UUID FK → users
user_b_id       UUID FK → users NULL  -- pending 时为空
status          ENUM pending|active|dissolved
invite_code     VARCHAR(6) UNIQUE
invited_by      UUID
bound_at        TIMESTAMPTZ
dissolved_at    TIMESTAMPTZ
```

#### companions

```sql
id              UUID PK
couple_id       UUID FK UNIQUE      -- 同时仅 1 active
type            ENUM tree|pet
pet_variant     ENUM shiba|cat|blob NULL
name            VARCHAR(8)
level           SMALLINT 1-5
total_energy    INT DEFAULT 0
status          ENUM active|archived
level_up_seen   JSONB               -- 各 level 动画是否已展示
created_at      TIMESTAMPTZ
```

#### goals

```sql
id, couple_id, creator_id, assignee_id
sport_type, target_count, period_days
start_date, end_date, message
status          ENUM pending|active|completed|incomplete|rejected|revoked|ended
current_count   INT DEFAULT 0
accepted_at, rejected_reason
```

#### check_ins

```sql
id, user_id, couple_id, goal_id NULL
type            ENUM photo|quick
photo_url, sport_type, duration_minutes, note
checked_at      TIMESTAMPTZ
energy_awarded  INT
idempotency_key VARCHAR UNIQUE NULL
```

#### energy_logs

```sql
id, companion_id, user_id, couple_id
source          ENUM checkin|goal_checkin|goal_complete|duo_bonus|first_checkin|daily_task|weekly_task
amount          INT
ref_type        VARCHAR           -- checkin|goal|...
ref_id          UUID
rule_id         VARCHAR           -- E01, E03, A01...
created_at      TIMESTAMPTZ
```

#### game_rule_configs（配置化）

```sql
rule_id         VARCHAR PK        -- E01, Lv2_threshold, A04...
version         INT
payload         JSONB             -- { "amount": 10, "priority": "low" }
effective_from  TIMESTAMPTZ
```

策划方案中的数值写入 `game_rule_configs`，`@nidong/game-rules` 包与 DB 保持同步版本号。

### 6.3 索引策略

| 表 | 索引 | 用途 |
|----|------|------|
| check_ins | `(couple_id, checked_at DESC)` | 动态流 |
| check_ins | `(user_id, checked_at::date)` | 防刷、同日计数 |
| energy_logs | `(companion_id, created_at DESC)` | 成长记录 |
| goals | `(couple_id, status)` | 看板 |
| couples | `(invite_code)` WHERE status=pending | 邀请码查询 |

### 6.4 缓存策略（Redis）

| Key | TTL | 内容 |
|-----|-----|------|
| `session:{userId}` | 7d | refresh token 元数据 |
| `invite:{code}` | 7d | 邀请码 → couple_id |
| `dashboard:{coupleId}` | 60s | 看板 JSON（打卡后主动失效） |
| `rate:nudge:{userId}:{date}` | 1d | Nudge 次数 |
| `lock:checkin:{userId}` | 5s | 防并发双击 |

---

## 7. 核心业务流程

### 7.1 微信登录序列

```
App                    API                   微信服务器
 │  wx.login()          │                        │
 │  ─── code ─────────► │  code2session          │
 │                      │ ──────────────────────►│
 │                      │ ◄── openid/unionid ────│
 │                      │  upsert User           │
 │  ◄── JWT + user ──── │                        │
 │  进入 onboarding     │                        │
```

- `unionid` 作为账号唯一键（需微信开放平台绑定移动应用）
- iOS / Android 各建微信移动应用，openid 不同，unionid 统一

### 7.2 情侣绑定序列

```
发起方                           被邀请方
   │ POST /couples/invite            │
   │ → invite_code + deep link       │
   │ ─────── 微信分享 ──────────────►│
   │                                 │ POST /couples/join
   │◄────── WebSocket/轮询 状态变更 ──│
   │ 双方 → companion 选择流程        │
```

### 7.3 打卡 → 能量 → 升级（时序）

```
Mobile          API              GameService        Queue
  │ POST /checkins  │                  │               │
  │ ───────────────►│ BEGIN TX         │               │
  │                 │ validate anti-cheat               │
  │                 │ insert CheckIn   │               │
  │                 │ settleEnergy()──►│               │
  │                 │                  │ EnergyLog    │
  │                 │                  │ update Companion
  │                 │                  │ check level up │
  │                 │                  │ achievements │
  │                 │ COMMIT           │               │
  │◄── response ────│                  │               │
  │  (energy, levelUp, achievements)  │               │
  │                 │ enqueue push ────┼──────────────►│
```

---

## 8. 游戏化规则引擎

### 8.1 设计目标

将 [游戏化策划方案.md](./游戏化策划方案.md) 第 3–6 节规则**集中实现**，避免散落在 Controller。

### 8.2 规则引擎结构

```typescript
// packages/game-rules/src/energy/settle.ts
interface SettleInput {
  userId: string;
  coupleId: string;
  checkIn: { goalId?: string; checkedAt: Date };
  context: {
    todayCheckInCount: number;
    lastCheckInAt?: Date;
    isFirstEverCheckIn: boolean;
    partnerCheckedToday: boolean;
  };
}

interface SettleResult {
  energyLogs: Array<{ ruleId: string; amount: number; source: string }>;
  streakUpdated: boolean;
  duoBonusTriggered: boolean;
}
```

**结算顺序**（与策划 3.2 一致）：

1. E03 关联目标 → 否则 E06 首次 → 否则 E01/E02 递减
2. 防刷 A01/A03 覆盖为 0 能量
3. 事务提交后检测 E05 双人 bonus

### 8.3 成就判定

- **同步判定**（MVP）：打卡事务内检查常量级成就（A01, A04–A06）
- **异步扫描**：关系类成就（A02, A03, A07）在目标状态变更时触发
- 成就定义表 `achievements` + 条件表达式存 JSONB，便于 v1.1 扩展

### 8.4 单元测试要求

`@nidong/game-rules` 必须有 **100% 路径覆盖** 的单元测试：

- 各能量规则组合
- 防刷边界（29min / 31min、同日第 4 次）
- 升级阈值 99→100→101 能量

---

## 9. 基础设施与第三方

### 9.1 服务清单

| 服务 | 提供商 | 用途 |
|------|--------|------|
| 云服务器 | 腾讯云 Lighthouse 2C4G | API + Worker |
| 数据库 | 腾讯云 PostgreSQL 或自建 | 主存储 |
| Redis | 腾讯云 Redis 1G | 缓存/队列 |
| COS | 腾讯云 | 图片 CDN |
| CDN | 腾讯云 | 静态资源、Lottie |
| 域名 + SSL | 腾讯云 DNS + 免费证书 | 备案域名 |
| 推送 | 极光 JPush | APNs + 厂商通道 |
| 微信 | 微信开放平台 | 登录、分享 |
| 短信 | 腾讯云短信（v1.1 手机号） | 验证码 |
| 支付 | 苹果 IAP + 微信支付 | v1.1 订阅 |
| 监控 | 腾讯云可观测 / Sentry | 错误追踪 |

### 9.2 MVP 预估成本（月）

| 项目 | 预估 |
|------|------|
| 服务器 + DB + Redis | ¥200–400 |
| COS + CDN 流量 | ¥50–100（按 1 万 DAU） |
| 极光推送 | 免费档 / ¥0 |
| 域名备案 | ¥50/年摊销 |
| **合计** | **≈ ¥300–500/月** |

### 9.3 第三方 SDK 集成

| 端 | SDK |
|----|-----|
| iOS/Android | `react-native-wechat-lib` 或 Expo 兼容方案 |
| iOS/Android | `jpush-react-native` |
| iOS | `react-native-iap` |
| Android | 微信/支付宝 SDK（v1.1） |

---

## 10. 安全与隐私

### 10.1 认证授权

```
Access Token   TTL: 2h
Refresh Token  TTL: 30d, 存 Redis，可吊销
```

- 所有业务 API 经 `CoupleGuard`：从 JWT 取 `userId` → 查 active `couple_id` → 注入 request context
- 资源级校验：`goal.couple_id === ctx.coupleId`

### 10.2 数据安全

| 项 | 措施 |
|----|------|
| 传输 | TLS 1.2+，证书固定（可选 v1.1） |
| 存储 | 图片私有桶 + 签名 URL（有效期 1h） |
| 敏感字段 | `wechat_openid` 不入客户端日志 |
| 解绑 | 共享数据归档；对方不可再访问 |
| 内容安全 | 昵称/附言/备注接腾讯云 TMS 敏感词过滤 |

### 10.3 合规清单

- [ ] 隐私政策、用户协议（上线前）
- [ ] 个人信息收集清单公示
- [ ] 账号注销流程（v1.1）
- [ ] 微信开放平台审核资质
- [ ] App Store / 应用商店健身类审核说明

---

## 11. 可观测性与埋点

### 11.1 日志与监控

| 类型 | 工具 |
|------|------|
| API 错误 | Sentry |
| 性能 | API P95 延迟告警 > 1s |
| 业务监控 | 打卡成功率、绑定转化率仪表盘 |

### 11.2 埋点事件（与 PRD 12 节对齐）

| 事件 | 属性 | 上报 |
|------|------|------|
| `app_launch` | platform, version | 客户端 → API |
| `wechat_login_success` | is_new_user | 客户端 |
| `couple_bound` | invite_method | 服务端 |
| `companion_confirmed` | type, variant | 服务端 |
| `goal_created` | for_partner, sport_type | 服务端 |
| `checkin_submitted` | type, has_goal, energy | 服务端 |
| `companion_level_up` | level | 服务端 |
| `achievement_unlocked` | achievement_id | 服务端 |

MVP：事件写入 `analytics_events` 表；后期导出至 BI。

---

## 12. 部署与 CI/CD

### 12.1 环境划分

| 环境 | 用途 | 域名 |
|------|------|------|
| dev | 本地 Docker Compose | localhost |
| staging | 测试 / TestFlight 内测 | `api-staging.nidong.app` |
| production | 正式 | `api.nidong.app` |

### 12.2 Docker Compose（本地）

```yaml
services:
  api:      # NestJS, port 3000
  worker:   # BullMQ consumer
  postgres: # 16
  redis:    # 7
  minio:    # 本地模拟 COS（可选）
```

### 12.3 CI/CD 流水线

```
PR → lint + test (game-rules 必过) + typecheck
  → merge main
  → API: Docker build → 腾讯云容器镜像 → 滚动发布
  → Mobile: EAS Build → TestFlight / 蒲公英内测
  → tag release → 商店提审
```

### 12.4 数据库迁移

- Prisma Migrate；**禁止**生产环境 `db push`
- 迁移文件 PR 评审；回滚脚本必备

---

## 13. 仓库与工程结构

### 13.1 Monorepo 总览

```
nidong/                          # 仓库根目录
├── apps/
│   ├── mobile/                  # Expo React Native（iOS/Android）
│   ├── miniprogram/             # Taro 3 微信小程序
│   └── api/                     # NestJS
├── packages/
│   ├── shared-types/
│   ├── game-rules/
│   ├── constants/
│   └── eslint-config/
├── infra/
│   ├── docker/
│   └── scripts/
├── docs/                        # PRD、策划、本架构文档
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

### 13.2 开发阶段排期建议（单人全栈）

| 阶段 | 周期 | 交付 |
|------|------|------|
| **S0 基建** | 1 周 | Monorepo、DB Schema、微信登录、JWT |
| **S1 关系链** | 1.5 周 | 绑定、邀请码、Deep Link、onboarding |
| **S2 核心业务** | 2 周 | 目标 CRUD、打卡、图片上传 |
| **S3 游戏化** | 2 周 | 能量引擎、养成 UI、成就、升级动画 |
| **S4 看板与触达** | 1.5 周 | Dashboard 聚合；极光 Push + 小程序订阅消息 |
| **S4b 小程序** | 2 周 | Taro 五 Tab 与 App 功能对齐；分享/scene 绑定 |
| **S5 三端联调上线** | 1.5 周 | 埋点、跨端测试、App 提审 + 小程序提审 |
| **合计 MVP** | **≈ 9–10 周** | v1.0 三端可上线 |

---

## 14. 版本演进路线

### 14.1 架构演进

| 版本 | 架构变化 |
|------|----------|
| **v1.0 MVP** | 单体 API + 规则包 + RN App + **Taro 小程序** |
| **v1.1** | 加 `subscription`、`reward`、`nudge` 模块；手机号登录 |
| **v1.2** | 周复盘离线生成；可选 WebSocket 实时看板 |
| **v2.0** | 读写分离；HealthKit 同步 Worker；考虑 Flutter 局部重写养成场景 |

### 14.2 扩容触发点

| 指标 | 动作 |
|------|------|
| DAU > 1 万 | API 水平扩容 2 实例 + LB |
| DAU > 5 万 | PostgreSQL 只读副本；Redis 集群 |
| 图片流量大 | COS 独立 CDN 域名 |
| 团队 > 3 人 | 拆分 `game` 为独立服务（仍非必须） |

---

## 15. 风险与决策记录

### 15.1 ADR（Architecture Decision Records）

| ID | 决策 | 理由 | 风险 |
|----|------|------|------|
| ADR-001 | RN + Expo 替代纯原生 | 单人全栈效率 | 极端动画性能；缓解：Reanimated + 原生 Lottie |
| ADR-002 | NestJS 单体 | 事务一致性、迭代速度 | 后期拆分成本；模块边界已预留 |
| ADR-003 | 规则独立 npm 包 | 策划数值变更可测可控 | 需与 DB 配置版本同步 |
| ADR-004 | 打卡同步结算能量 | 用户 3s 内看到反馈 | 事务变长；缓解：索引优化、逻辑纯内存 |
| ADR-005 | MVP 无 WebSocket | 降低复杂度 | 体验略滞后；下拉刷新可接受 |
| ADR-006 | 自然日 = 用户本地 IANA 时区 | 异地情侣友好；双人 bonus 按各自本地有效日判定 | 跨时区边界需内测 |

### 15.2 待确认事项（阻塞开发）

| 项 | 影响 | 建议 |
|----|------|------|
| 微信开放平台企业资质 | 登录、分享 | 提前 2 周申请 |
| 域名备案主体 | API 上线 | 用公司主体备案 |
| 养成物美术资源 | Lottie 资产 | MVP 先 2 宠物（小柴 + 团子）+ 合种树 × 5 阶段 |
| 订阅定价与苹果分成 | v1.1 | 不影响 MVP |
| 是否接入微信服务通知 | Push 补充 | MVP 可仅 App Push |

### 15.3 技术债务预警

- 客户端图片压缩参数需真机调优
- 成就条件 JSON 表达式解析器 MVP 可硬编码，v1.1 泛化
- Dashboard 聚合查询在数据量大时需物化视图或 Redis 缓存加厚

---

## 附录 A：技术栈版本锁定

| 依赖 | 版本 |
|------|------|
| Node.js | 20 LTS |
| pnpm | 9.x |
| Expo SDK | 52+ |
| React Native | 0.76+ |
| NestJS | 10.x |
| Prisma | 5.x |
| PostgreSQL | 16 |
| Redis | 7 |
| TypeScript | 5.4+ |

## 附录 B：错误码规范（节选）

| Code | HTTP | 说明 |
|------|------|------|
| `AUTH_WECHAT_FAILED` | 401 | 微信 code 无效 |
| `COUPLE_ALREADY_BOUND` | 409 | 已绑定他人 |
| `INVITE_EXPIRED` | 410 | 邀请码过期 |
| `GOAL_LIMIT_EXCEEDED` | 422 | 进行中目标 > 3 |
| `CHECKIN_RATE_LIMITED` | 429 | 30 分钟内重复 |
| `CHECKIN_GOAL_DUPLICATE` | 422 | 同日同目标已打卡 |

---

*本文档随 MVP 开发迭代更新。下一步：S1 关系链（微信登录 + 情侣绑定）。*
