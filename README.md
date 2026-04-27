# NutriButler Mobile

一个同时适配手机和电脑的营养周计划小 app：填写偏好、生成七日三餐、整理分批购物清单，并把当前计划分享给朋友。

这个版本从 `nutriplan-rebuilt` 独立复制而来，重点优化了移动端：

- 手机端使用顶部品牌栏、底部 Tab 导航、单列内容流和浮动管家入口。
- 桌面端仍保留侧边栏和宽屏工作台布局。
- 8 个猫猫狗狗头像来自 `public/avatars/`。

## Local

```bash
npm install
npm run dev
```

默认打开 `http://localhost:3000/`。如果原项目已经占用 3000，可以运行：

```bash
npm run dev -- --port=3001
```

然后打开 `http://localhost:3001/`。

## Share

应用会把当前档案和周计划编码进 URL hash。点击「分享计划」后会复制一个链接。

本地链接只适合自己测试；要分享给朋友，需要先部署到公网域名。部署后，同一个「分享计划」按钮复制出的链接会变成 `https://your-domain/...#nutriplan=...`，朋友打开即可还原这份计划。

## Deploy

这是标准 Vite 静态应用，可以部署到 Vercel、Netlify、Cloudflare Pages 或任意静态托管。

```bash
npm run build
```

部署产物在 `dist/`。
