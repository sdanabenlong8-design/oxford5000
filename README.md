# 牛津 5000 词汇自测 · PWA 自托管包

这个文件夹就是一个完整的静态网站，上传到任意支持 HTTPS 的静态托管后，就能安装成真正的手机 PWA：首次打开后页面与图标会缓存到本地，之后启动接近秒开，断网也能用。

## 包含文件

- `index.html`：应用本体（单文件，含全部 6,009 条词库）
- `manifest.webmanifest`：PWA 清单（相对路径，支持部署在域名根目录或子目录）
- `pwa-sw.js`：Service Worker 离线缓存 + 更新提示
- `icon-180.png` / `icon-192.png` / `icon-512.png`：桌面图标
- `README.md`：本说明

## 部署方式（任选一种，都免费且自动 HTTPS）

### 方式一：GitHub Pages（推荐，长期稳定）

1. 登录 GitHub，新建一个仓库（例如 `oxford5000`），选择 Public。
2. 把本文件夹内的全部文件上传到仓库根目录（不要多套一层文件夹）。
3. 打开仓库 `Settings` → `Pages` → `Build and deployment`：
   - Source 选 `Deploy from a branch`
   - Branch 选 `main`，目录选 `/ (root)`，点击 Save。
4. 等待 1–2 分钟，页面顶部会出现网址，形如：
   `https://你的用户名.github.io/oxford5000/`
5. 手机 Chrome 打开这个网址 → 菜单 →「安装应用 / 添加到主屏幕」。

### 方式二：Netlify Drop（最快，无需 Git）

1. 打开 <https://app.netlify.com/drop> 并登录。
2. 把整个 `牛津5000自测_PWA自托管包` 文件夹拖进页面。
3. 等部署完成后会得到一个 `https://xxx.netlify.app` 网址，手机打开并安装即可。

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

然后电脑浏览器打开 `http://localhost:8080/`。`localhost` 也允许注册 Service Worker。

## 安装到手机后的效果

- 第一次打开：正常加载一次，Service Worker 自动缓存页面、清单和图标。
- 之后打开：直接从本地缓存启动，不再每次重新下载 1.9 MB 页面，启动等待明显缩短；飞行模式也能打开。
- 更新方式：以后如果替换了 `index.html` 等文件，把 `pwa-sw.js` 里的 `CACHE = 'ox5000-selfhost-v1'` 版本号加一（例如 `v2`），重新上传即可触发更新提示。

## 旧进度迁移

- 自托管域名和原来的 `doubao.link` 域名属于不同网站，浏览器本地保存的答题进度、收藏夹默认不互通。
- 迁移方法：在原应用里打开「同步到手机」生成同步码 / 二维码，再到新部署的网站里用同一入口接收即可。
- 如果原应用和新网站都使用同一个在线同步功能，也可以继续用同步码在两端同步。

## 注意事项

- 必须通过 `https://`（或本机 `localhost`）访问，`http://` 局域网 IP 无法安装 PWA / 注册 Service Worker。
- 不要单独修改 `manifest.webmanifest` 里的 `start_url`、`scope`、`id`，当前使用相对路径 `./`，放在子目录也能正常工作。
- 如果使用 GitHub Pages 子目录（如 `/oxford5000/`），本包已按相对路径适配，无需修改配置。