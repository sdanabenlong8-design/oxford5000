# 牛津 5000 词汇自测 · PWA 自托管包（v23）

这个文件夹就是一个完整的静态网站，上传到任意支持 HTTPS 的静态托管后即可安装为手机 PWA：首次打开自动缓存，之后启动接近秒开，断网也能使用。

## 包含文件

- `index.html`：应用本体（单文件，内嵌 gzip 压缩的 6,009 条词库，加载后自动解压）
- `manifest.webmanifest`：PWA 清单（相对路径；含「每日一练 / 错题复习 / 弱项报告」3 个长按快捷入口）
- `pwa-sw.js`：Service Worker（缓存优先 + 后台更新；发现新版本时只在顶部提示，不打断答题）
- `icon-180.png` / `icon-192.png` / `icon-512.png`：桌面图标
- `README.md`：本说明

## v23 主要更新

1. **备份与恢复增强**：设置里显示上次导出/备份时间；导入前自动保存当前数据快照，并显示导入前后的条目数量；导入有误可一键恢复上一份备份。
2. **更新提示不打断**：检测到新版本时在顶部安全区显示「立即刷新 / 稍后」，不再自动刷新；设置里可手动点「检查更新」。
3. **首次加载更快**：词库由明文改为 gzip 压缩内嵌，页面体积约减半，启动时在本地解压。
4. **学习计划**：今日任务下显示本周已打卡天数、最长连续天数，以及今天到期该复习的词条预览。
5. **PWA 体验**：支持长按图标快捷入口；已安装时隐藏安装引导；显示离线缓存状态与断网提示。
6. **弱项分析更细**：弱项报告新增单词/短语拆分掌握率、词性正确率（动词、名词、形容词等），最弱清单扩展到 50 条，并新增「50 词冲刺」。

## 部署方式（任选一种，都免费且自动 HTTPS）

### 方式一：GitHub Pages（推荐，长期稳定）

1. 登录 GitHub，新建一个仓库（例如 `oxford5000`），选择 Public。
2. 把本文件夹内的全部文件上传到仓库根目录（不要多套一层文件夹）。
3. 打开仓库 `Settings` → `Pages` → `Build and deployment`：
   - Source 选 `Deploy from a branch`
   - Branch 选 `main`，目录选 `/ (root)`，点击 Save。
4. 等待 1–2 分钟，页面顶部会出现形如 `https://你的用户名.github.io/oxford5000/` 的网址。
5. 手机 Chrome 打开这个网址 → 菜单 →「安装应用 / 添加到主屏幕」。

本项目当前线上地址：<https://sdanabenlong8-design.github.io/oxford5000/>

### 方式二：Netlify Drop（最快，无需 Git）

1. 打开 <https://app.netlify.com/drop> 并登录。
2. 把整个 `牛津5000自测_PWA自托管包` 文件夹拖进页面。
3. 部署完成后会得到 `https://xxx.netlify.app` 网址，手机打开并安装即可。

### 方式三：Vercel / Cloudflare Pages

- 导入仓库或直接上传本文件夹，Framework Preset 选 Other / None，构建命令留空，输出目录填 `.`。
- 部署完成后使用分配的 `https://` 域名访问并安装。

### 方式四：自己的服务器 / 宝塔 / Nginx

- 把本文件夹所有文件放到站点根目录（或任意子目录）。
- 必须启用 HTTPS（Service Worker 只允许 HTTPS 或 `localhost`）。
- 建议为 `.webmanifest` 配置 `Content-Type: application/manifest+json`。

## 本地预览（可选）

在该文件夹内执行：

```bash
python -m http.server 8080
```

然后电脑浏览器打开 `http://localhost:8080/`。`localhost` 同样允许注册 Service Worker。

## 安装到手机后的效果

- 第一次打开：正常加载一次，Service Worker 自动缓存页面、清单和图标，设置里会显示「已离线缓存 · 可断网使用」。
- 之后打开：优先读取本地缓存，启动明显更快；飞行模式也能打开并答题。
- 更新方式：以后替换了 `index.html` 等文件，把 `pwa-sw.js` 里的 `CACHE = 'ox5000-selfhost-v2'` 版本号加一（例如 `v3`）后重新上传，已安装的应用顶部会出现「立即刷新 / 稍后」提示。

## 旧进度迁移

- 不同域名之间，浏览器本地保存的答题进度、收藏夹默认不互通。
- 迁移方法：在旧地址打开「同步到手机」生成同步码或二维码，再到新地址用同一入口接收即可。

## 注意事项

- 必须通过 `https://`（或本机 `localhost`）访问，`http://` 局域网 IP 无法安装 PWA 或注册 Service Worker。
- 不要单独修改 `manifest.webmanifest` 里的 `start_url`、`scope`、`id`，当前使用相对路径 `./`，放在子目录也能正常工作。
- 如果使用 GitHub Pages 子目录（如 `/oxford5000/`），本包已按相对路径适配，无需修改配置。