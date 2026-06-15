# @nidong/miniprogram

你动啊！微信小程序 — **Taro 4 + React + TypeScript**

与 iOS/Android App 功能一致，共享 Monorepo 内的 `@nidong/constants`、`@nidong/shared-types`、`@nidong/game-rules`。

## 开发

```bash
# 在仓库根目录
pnpm install
pnpm --filter @nidong/game-rules build
pnpm --filter @nidong/constants build
pnpm --filter @nidong/shared-types build

# 启动小程序 dev（watch 编译）
pnpm --filter @nidong/miniprogram dev

# 生产构建
pnpm --filter @nidong/miniprogram build
```

## 微信开发者工具

1. 打开 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入项目：选择 `apps/miniprogram` 目录
3. `project.config.json` 中 `miniprogramRoot` 指向 `dist/`
4. 将 `appid` 改为你的小程序 AppID（开发可用测试号）

## 环境变量

复制 `.env.example` 为 `.env.development` / `.env.production`：

| 变量 | 说明 |
|------|------|
| `TARO_APP_API_BASE_URL` | 后端 API 地址 |
| `TARO_APP_TMPL_SM01` … `SM06` | 订阅消息模板 ID |

## 目录结构

```
src/
├── pages/          # 5 Tab 页面（home / goals / checkin / companion / me）
├── services/       # API 客户端
├── utils/          # 订阅消息等工具
├── app.config.ts   # 全局配置 + tabBar
└── app.ts          # 入口
config/             # Taro 编译配置
dist/               # 编译输出（导入微信开发者工具）
```

## 订阅消息

模板清单见 [PRD §10.2.1](../../docs/PRD.md)。
