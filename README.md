# 胡志明市火锅获客雷达 PRO 使用文档

本项目是一个基于 Vite + React + TypeScript 的前端系统，用于抓取并展示胡志明市相关社交平台潜在客户线索。

## 1. 技术栈

- Vite
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Query
- Framer Motion

## 2. 环境要求

- Node.js 18+（推荐 Node.js 20 LTS）
- npm 9+
- 可访问 Apify API 的网络环境

## 3. 安装依赖

在项目根目录执行：

```bash
npm install
```

## 4. 环境变量配置

在根目录创建（或修改）`.env`：

```env
VITE_APIFY_TOKEN=你的_apify_token
```

说明：
- `VITE_APIFY_TOKEN` 为必填。
- 修改 `.env` 后，需要重启开发服务（`npm run dev`）。

## 5. 本地运行

```bash
npm run dev
```

启动成功后，终端会显示本地地址，例如：

- `http://localhost:8080/`
- 如果 8080 被占用，Vite 会自动切换到 8081 或其他端口，请以终端输出为准。

## 6. 页面使用流程

1. 打开系统首页。
2. 在搜索框输入关键词（可留空，系统会使用热门标签兜底）。
3. 选择区域（建议先用“全胡志明市”）。
4. 点击“立即抓取真线索”。
5. 观察顶部“当前状态”提示（成功、鉴权异常、频控等）。

## 7. 状态提示说明

- `✅ 已连接真实数据流`：抓取成功，已有返回数据。
- `🔐 鉴权失败`：Token 无效、过期或配置未生效。
- `⏳ 频控中（429）`：请求过于频繁，请稍后重试。
- `🧪 已自动回退热门标签，仍无匹配结果`：关键词和热门词都未抓到数据。
- `⚠️ 抓取异常`：网络或上游服务异常，请查看浏览器控制台与 Network。

## 8. 常见问题排查

### Q1: 页面空白或打不开？
- 确认 `npm run dev` 正在运行。
- 确认访问端口与终端显示一致（可能不是 8080）。

### Q2: 一直搜不到用户？
- 先检查 `.env` 是否存在且 `VITE_APIFY_TOKEN` 正确。
- 重启开发服务后再试。
- 先尝试热门关键词：`saigonfood`、`foodyhcm`、`hcmcfood`。
- 在浏览器 Network 查看：
  - `POST /apify-api/v2/acts/.../runs`
  - `GET /apify-api/v2/datasets/.../items`

### Q3: 返回 401/403？
- Token 无效或权限不足，请更换可用 Token。

### Q4: 返回 429？
- 触发频控，等待几分钟后重试，避免连续高频点击。

## 9. 构建与质量检查

```bash
npm run build
npm run lint
```

## 10. 项目结构（核心目录）

```text
src/
  api/              # 接口调用（如 leads.ts）
  pages/home/       # 首页
  components/       # 通用组件
  lib/              # 类型、工具函数、常量
supabase/edge_function/  # Edge Function 与测试
```

## 11. 说明

- 本项目当前主要为前端 + 代理调用 Apify，并非 `node server.js` 形式的独立 Node 后端。
- 若后续接入 Supabase Edge Function，请在 `supabase/edge_function` 下按 Deno 规范补充函数与测试。


关键词：可用：hotpot lau launuong
可以混合输入，系统会自动分词和标准化
例：火锅 saigonfood, foodyhcm / hotpot
