# PromptBox

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

纯 Web 版的 AI 提示词模板管理器。本地优先、没有后端，数据存在浏览器里，也可以同步到自己的 WebDAV 云盘。部署方式是一个静态站点，放 Cloudflare Pages、Nginx 或者任意对象存储都能跑。

[![Deploy to Cloudflare Pages](https://img.shields.io/badge/Deploy%20to-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare)](https://deploy.workers.cloudflare.com/?repository=https://github.com/zrtnb6/promptbox-web)

## 功能

- **模板管理**：新建、编辑、删除、收藏，按分类、标签、收藏、最近使用筛选，支持全文搜索。
- **变量占位**：正文里写 `{{变量名}}`，使用时在表单里逐项填写，实时拼成最终文本。变量有 7 种类型：单行文本、多行文本、下拉单选、多选、开关、数字、日期。
- **条件块**：`{{#if 变量}}…{{/if}}`、`{{#unless 变量}}…{{/unless}}`、`{{else}}`。变量没填或开关关掉时，整段内容不输出。
- **实时预览**：填变量时同步显示拼装结果，可直接复制。
- **主题**：跟随系统、浅色、深色三档，强调色有蓝、绿、青、紫、玫红、橙、石墨 7 种。
- **导入导出**：JSON 导出备份、导入恢复。导入时可选合并或替换。
- **WebDAV 同步**：上传、拉取、从历史快照恢复。账号密码只存在本机，不会写进同步文件。

## 截图

<div align="center">
  <p><strong>主界面</strong></p>
  <img src="./screenshots/home.png" width="80%" alt="主界面"/>
  <br/><br/>
  <p><strong>编辑页</strong></p>
  <img src="./screenshots/edit.png" width="80%" alt="编辑页"/>
  <br/><br/>
  <p><strong>变量定义</strong></p>
  <img src="./screenshots/variable-definition.png" width="80%" alt="变量定义"/>
  <br/><br/>
  <p><strong>WebDAV 同步</strong></p>
  <img src="./screenshots/webdav.png" width="80%" alt="WebDAV 同步"/>
</div>

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端框架 | React 19 |
| 构建工具 | Vite 8 |
| 状态管理 | Zustand |
| 语言 | TypeScript |
| 同步协议 | WebDAV（原生 fetch 实现，无第三方依赖） |
| 部署目标 | 静态站点（Cloudflare Pages 等） |

## 模板语法

变量用 `{{key}}` 插入，条件块按变量是否有值决定输出哪一段：

```
把下面这段文字改写成{{语气}}，读者是{{读者画像}}。
{{#if 限制字数}}控制在 {{字数}} 字以内。{{/if}}
{{#if 需要示例}}给出一个示例。{{else}}不用示例。{{/if}}
```

占位符名支持字母、数字、下划线、连字符和中文，中间不带空格。改变量名时，正文里的 `{{旧名}}`、`{{#if 旧名}}`、`{{#unless 旧名}}` 会一起改掉。

## 本地运行

```bash
npm install
npm run dev        # 开发服务器，默认 http://localhost:5173
npm run build      # 类型检查 + 生产构建，产物在 dist/
npm run preview    # 本地预览构建产物
```

`dist/` 是纯静态文件，可以直接交给 Nginx、Apache、对象存储 + CDN 或 GitHub Pages。

## 部署到 Cloudflare Pages

### 方式一：Fork 后连接 Git 仓库

1. Fork 本仓库。
2. 登录 [Cloudflare 控制台](https://dash.cloudflare.com/)，左侧进入 **Workers 和 Pages** → **创建应用程序** → **部署 Pages**。
3. 选择 **导入现有 Git 存储库**。也可以用「直接拖放上传」，但 Git 方式能持续自动部署。
4. 构建配置按下表填写：

   | 项目 | 值 |
   | --- | --- |
   | 框架预设 | `Vite` |
   | 构建命令 | `npm run build` |
   | 输出目录 | `dist` |
   | 构建系统版本 | 最新（需要 Node 20 或更高） |

5. 点击 **保存并部署**。构建完成后会拿到一个 `*.pages.dev` 域名，打开就能用。
6. 需要自己的域名时，在 **自定义域** 里绑定。

之后向本仓库 `git push`，Cloudflare 会自动重新构建，不需要手动操作。

### 方式二：Wrangler 命令行

```bash
npm install
npm run build && npm run preview   # 先本地确认构建产物
npx wrangler login                 # 首次需要登录
npx wrangler pages deploy dist
```

## 配置说明

### 数据存储

数据存在浏览器 localStorage，键名 `promptbox.data`；主题和强调色另存一份 `promptbox.ui`，供页面首帧读取，避免刷新闪白。

好处是没有后端、数据不出本机；代价是换浏览器或清缓存会丢。想留住数据，用 JSON 导出备份，或者配好下面的 WebDAV 同步。

### WebDAV 同步

在「设置 → 云端同步（WebDAV）」里填写：

| 字段 | 说明 | 示例 |
| --- | --- | --- |
| 服务器地址 | WebDAV 根地址 | `https://dav.example.com` |
| 账号 | WebDAV 用户名 | `yourname` |
| 密码 | WebDAV 密码 | — |
| 远端文件路径 | 数据文件在云端的路径 | `/promptbox/promptbox.json` |

打开总开关后，可以对单个配置点「测试连接」「上传」「拉取」。另有「改动后自动同步」开关，关掉就只在手动点上传或拉取时才同步。

- **上传**：本机数据写到云端，同时在远端文件所在目录的 `versions/` 下留一个快照。
- **拉取**：把云端数据按字段合并回本机，不覆盖本地独有的内容。
- **历史版本**：`versions/` 最多保留 10 个快照，超出后删掉最早的。在设置页可以选任一快照恢复。

账号密码只存本机 localStorage，不进同步文件，也不发往任何第三方。

### 跨域（CORS）

应用跑在你的站点域名下（比如 `xxx.pages.dev`），向 WebDAV 服务器发请求属于跨域请求。同步时报 `CORS` 或 `Failed to fetch`，需要在 WebDAV 服务端放开：

- 允许来源填你的站点域名（测试阶段可以填 `*`）；
- 允许方法：`GET`、`PUT`、`PROPFIND`、`DELETE`；
- 允许请求头：`Authorization`、`Depth`、`Content-Type`。

网盘不支持 CORS 时，改用 JSON 导入导出手动备份，或者把请求放到同源的反向代理后面。

## 快捷键

| 快捷键 | 作用 |
| --- | --- |
| `Ctrl/⌘ + K` | 聚焦搜索框 |
| `Ctrl/⌘ + N` | 新建模板 |
| `Ctrl/⌘ + B` | 展开或收起侧栏 |
| `Ctrl/⌘ + E` | 进入编辑 |
| `Ctrl/⌘ + Shift + P` | 打开「快速使用」弹窗 |

## 目录结构

```
promptbox/
├── index.html            # 入口 HTML，含首帧主题脚本
├── package.json
├── vite.config.ts        # 静态站点构建配置
├── wrangler.toml         # Cloudflare Pages 配置
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── components/       # 设置、模板列表、编辑器、运行器、图标等
    ├── lib/              # storage / webdav / sync / template 等业务逻辑
    ├── store/            # Zustand 全局状态
    ├── styles/           # 设计令牌与全局样式
    └── types.ts
```

## 常见问题

**部署后打开是空白页？**

检查构建命令是否为 `npm run build`、输出目录是否为 `dist`。`vite.config.ts` 里已设 `base: './'`，放在子路径下也能正常加载。

**数据存在哪里，会不会泄露？**

只在浏览器 localStorage 和你自己配置的 WebDAV 服务器上。WebDAV 账号密码不出本机。

**能多人协同吗？**

不能实时协同。WebDAV 同步是本机与自己云盘之间的备份式同步。多台设备指向同一个远端路径时，「拉取」会按字段合并，同一模板冲突时以 `updatedAt` 较新的为准。删除操作目前不会同步。

**想改名、换图标、加功能？**

Fork 后直接改。纯前端项目，`git push` 之后 Cloudflare 会自动重新部署。

## License

[MITNC-1.0](LICENSE) © 2026 zrtnb6
