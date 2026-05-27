# 投屏助手 — Phone Cast Assistant

手机远程控制 App，实现一台手机实时镜像并操控另一台手机的屏幕。

## 架构

```
Phone A (被控端)           Cloudflare Workers          Phone B (控制端)
    |                          |                          |
    |-- 创建房间 (POST) ------>|                          |
    |<-- 房间码 "ABCD" --------|                          |
    |                          |<-- 加入房间 -------------|
    |== WebSocket 信令 ========|== WebSocket 信令 =========|
    |<-> SDP/ICE 交换 -------->|<-> SDP/ICE 交换 -------->|
    |                          |                          |
    |==== WebRTC P2P 直连 ================================>|
    |                          |                          |
    |-- 屏幕视频流 ---------------------------------------->|
    |<-- 触控事件 (DataChannel) ----------------------------|
```

## 项目结构

```
├── signaling-server/          # Cloudflare Workers 信令服务器
│   ├── src/
│   │   ├── index.ts           # Worker 入口 + HTTP 路由
│   │   ├── RoomDO.ts          # Durable Object 房间管理
│   │   └── types.ts           # 共享类型
│   ├── wrangler.toml
│   └── package.json
├── app/                       # Expo React Native App (Android)
│   ├── src/
│   │   ├── screens/           # 首页 / 被控端 / 控制端 / 设置
│   │   ├── services/          # 信令 / WebRTC / 屏幕采集 / 触控注入
│   │   ├── components/        # QR码 / 远程画面 / 触控覆盖层
│   │   ├── hooks/             # useSignaling / useWebRTC / useScreenCapture
│   │   ├── navigation/        # React Navigation 路由
│   │   └── utils/             # 常量 / 类型
│   └── modules/
│       ├── expo-screen-capture/   # 原生屏幕采集模块 (MediaProjection)
│       └── expo-touch-inject/     # 原生触控注入模块 (AccessibilityService)
└── video/                     # HyperFrames 演示视频
    ├── index.html             # 4 场景动画合成
    └── DESIGN.md              # 视觉风格定义
```

## 快速开始

### 1. 部署信令服务器

```bash
cd signaling-server
npm install
npx wrangler login
npx wrangler deploy
```

部署后记下 Workers URL，更新 `app/src/utils/constants.ts` 中的 `SIGNALING_SERVER_URL`。

### 2. 运行 App

```bash
cd app
npm install
npx expo prebuild --platform android
npx expo run:android
```

需要连接实体 Android 设备（模拟器不支持屏幕采集）。

### 3. 渲染演示视频

```bash
cd video
npx hyperframes lint
npx hyperframes validate
npx hyperframes render
```

## 技术栈

| 子系统 | 技术 |
|--------|------|
| 信令服务器 | Cloudflare Workers + Durable Objects + WebSocket Hibernation |
| 移动 App | Expo SDK 52 + React Native + TypeScript |
| 屏幕采集 | Android MediaProjection API (Kotlin Expo Module) |
| 触控注入 | Android AccessibilityService.dispatchGesture() |
| 实时通信 | WebRTC (react-native-webrtc) + RTCDataChannel |
| UI | React Navigation + QR Code 配对 |
| 演示视频 | HyperFrames + GSAP + CSS |

## 核心流程

1. **被控端**打开 App → 创建房间 → 显示 4 位房间码 + QR 码
2. **控制端**扫码或输入房间码 → 加入房间
3. 信令服务器交换 WebRTC offer/answer/ICE candidates
4. P2P 连接建立，被控端 MediaProjection 采集屏幕并推流
5. 控制端全屏显示远程画面，TouchOverlay 捕获触摸事件
6. 触控坐标通过 DataChannel 发回，AccessibilityService 注入操作

## MVP 限制

- 仅支持 Android
- 单点触控（tap + swipe），暂不支持多指手势
- STUN only（局域网 P2P），跨网需加 TURN 服务器
- 房间码 4 位字母，无加密认证（后续可加 JWT）
- 屏幕采集分辨率固定 720p 30fps

## License

MIT
