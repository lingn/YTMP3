# YouTube Converter (Production Template, Next.js)

一个可直接上线的 YouTube 转换前端模板：
- 支持粘贴 YouTube 链接并在当前页内嵌转换
- 支持多转换服务器自动切换（不跳出当前页面）
- 支持 iframe 兼容策略配置，降低第三方拒绝嵌入概率

## 本地启动

```bash
npm install
npm run dev
```

浏览器打开：`http://localhost:3000`

## 核心环境变量

在项目根目录创建 `.env.local`：

```bash
# 必填：你的转换入口模板，{url} 会替换成编码后的 YouTube 链接
NEXT_PUBLIC_CONVERTER_URL_TEMPLATE="https://your-converter-domain.com/convert?url={url}"

# 推荐：多个转换服务器模板（按顺序回退，逗号或换行分隔）
NEXT_PUBLIC_CONVERTER_URL_TEMPLATES="https://a.example.com/convert?url={url},https://b.example.com/convert?url={url}"

# 可选：iframe sandbox（某些第三方如 clickapi 会拒绝带 sandbox 的嵌入，默认留空）
NEXT_PUBLIC_IFRAME_SANDBOX=""

# 可选：iframe referrerPolicy（某些第三方会拒绝 no-referrer，默认留空）
NEXT_PUBLIC_IFRAME_REFERRER_POLICY=""

# 可选：站点正式域名，用于 canonical / og:url
NEXT_PUBLIC_SITE_URL="https://your-domain.com"
```

## 生产策略说明

- 默认兼容优先：iframe 默认不加 `sandbox/referrerPolicy`，避免被第三方拒绝嵌入。
- 无感回退：当当前服务器超时未加载时，自动切换下一个转换服务器（仍在当前页面）。
- 同源限制说明：无法改写第三方 iframe 内部广告链接，只能控制你自己发起的链接与策略。

## 合规建议

- 请仅处理你有权处理的内容，并遵守版权法规与平台条款（例如 YouTube ToS）。
- 避免使用强制循环跳转、伪装按钮等高风险策略，容易触发浏览器拦截和广告封禁。
