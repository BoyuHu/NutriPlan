# NutriButler Rebuilt

一个不依赖 API key 也能完整演示的营养周计划小 app：填写偏好、生成七日三餐、整理分批购物清单，并把当前计划分享给朋友。

## Local

```bash
npm install
npm run dev
```

打开 `http://localhost:3000/`。

## Share

应用会把当前档案和周计划编码进 URL hash。点击「分享计划」后会复制一个链接。

本地链接只适合自己测试；要分享给朋友，需要先部署到公网域名。部署后，同一个「分享计划」按钮复制出的链接会变成 `https://your-domain/...#nutriplan=...`，朋友打开即可还原这份计划。

## Deploy

这是标准 Vite 静态应用，可以部署到 Vercel、Netlify、Cloudflare Pages 或任意静态托管。

```bash
npm run build
```

部署产物在 `dist/`。
