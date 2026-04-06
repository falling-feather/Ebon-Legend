# 小黑屋 (Blackbox)

致敬 *A Dark Room* 的纯网页文字冒险 / 放置类游戏：白底排版、多场景切换、事件与通知系统，数据与逻辑在浏览器内运行（localStorage 存档）。

## 技术栈

| 层 | 选型 |
| --- | --- |
| 构建 | Vite 8 |
| 视图 | React 19 + TypeScript |
| 数据校验 | Zod |
| 测试 | Vitest + @testing-library/react |
| 代码规范 | ESLint |

## 本地启动

**环境**：Node.js（建议 LTS）与 npm。

### 方式一：npm 脚本（跨平台）

```bash
# 安装依赖（有 lock 文件时推荐）
npm ci
# 或
npm install

# 开发：热更新，默认 http://localhost:5173
npm run dev

# 生产构建 + 本地预览（先 build 再 preview，默认 http://localhost:4173）
npm run build
npm run preview
```

### 方式二：Windows 一键脚本

在项目根目录执行 `scripts\start.cmd`（内部调用 `scripts\start.ps1`）：自动检查 Node/npm，有 `package-lock.json` 时优先 `npm ci`。

| 命令 | 说明 |
| --- | --- |
| `scripts\start.cmd` | 默认：**安装依赖 → build → `vite preview`**（约 `http://localhost:4173`） |
| `scripts\start.cmd dev` | 开发服务器（HMR，约 `http://localhost:5173`） |
| `scripts\start.cmd host` | 构建后以 `vite preview --host` 启动，**局域网**其它设备可访问 |
| `scripts\start.cmd devhost` | 开发服务器 + `--host` |
| `scripts\start.cmd preview skip` | 跳过 `npm install`（已有 `node_modules` 时加快启动） |
| `scripts\start.cmd help` | 打印用法 |

跨平台可直接用 npm：`npm run dev:host`、`npm run preview:host`。

### 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 开发服务器 |
| `npm run dev:host` | 开发服务器，监听所有网卡（局域网调试） |
| `npm run build` | `tsc -b` + Vite 打包，输出到 `dist/` |
| `npm run preview` | 预览 `dist`（需先 build） |
| `npm run preview:host` | 预览 + 局域网可访问 |
| `npm run test` | 运行单元测试 |
| `npm run lint` | ESLint |

### Git 远程仓库（首次推送）

若本机尚未配置 `origin`，在项目根目录执行（将 URL 换成你的仓库地址）：

```powershell
.\scripts\setup-git-remote.ps1 -RemoteUrl https://github.com/你的用户名/blackbox.git -Push
```

仅添加远程、暂不推送时去掉 `-Push`；推送前需先在托管平台创建空仓库。

## 部署（静态站点）

### 服务器 / 本机「零命令」一键跑起来

脚本会依次：**安装依赖 → `npm run build` → `vite preview --host`**（默认 **4173** 端口，监听所有网卡，便于公网 / 局域网访问）。

| 环境 | 操作 |
| --- | --- |
| Windows | 双击 **`scripts\一键部署并启动.cmd`**（已装过依赖可 **`一键部署并启动.cmd skip`**） |
| Linux | 仓库根目录执行 **`chmod +x scripts/deploy-and-serve.sh`**，再 **`./scripts/deploy-and-serve.sh`**（或末尾加 **`skip`**） |

关闭终端窗口或 `Ctrl+C` 即停止服务。生产环境长期运行建议把 **`dist/`** 交给 Nginx/Caddy 等托管，而不是长期用 `vite preview`。

---

构建产物为纯静态文件，任意静态托管即可。

1. **构建**

   ```bash
   npm ci
   npm run build
   ```

2. **上传目录**：将 **`dist/`** 整包作为网站根目录部署（不要漏掉 `index.html` 与资源子目录）。

3. **常见托管示例**

   - **GitHub Pages**：用 Actions 或本地 `npm run build` 后，将 `dist` 推到 `gh-pages` 分支，或使用 `peaceiris/actions-gh-pages` 等；若站点不在仓库根路径，需在 `vite.config.ts` 中设置 `base: '/仓库名/'`。
   - **Netlify / Vercel**：构建命令 `npm run build`，发布目录 `dist`。
   - **Nginx**：`root` 指向 `dist`，并配置 SPA 回退（单页应用）：

     ```nginx
     location / {
       try_files $uri $uri/ /index.html;
     }
     ```

4. **路由注意**：当前为前端路由 + 单入口，部署在非根路径时务必配置 Vite 的 `base`，与托管平台的子路径一致。

## 功能概览

- **引擎**：Tick、状态管理、场景路由、自动存档、通知与事件管线（含战斗 / 遭遇等子管理器）。
- **场景与模块**：房间、室外、制造机、飞船、太空等；大地图探索、路径与负重、村庄经济与制造链等（详见 `src/game/modules/`）。
- **事件**：`src/content/events/` 下分类数据，由引擎异步加载并驱动 `EventPanel` 等 UI。
- **存档**：localStorage 自动保存；支持导出/导入（Base64 + Zod 校验）。
- **国际化**：中英双语，`t(key)`，语言可持久化。

## 项目结构（节选）

```
src/
├── main.tsx
├── App.tsx
├── content/
│   ├── content.ts
│   └── events/              # 事件数据（global / room / outside 等）
├── i18n/
├── game/
│   ├── engine/Engine.ts
│   ├── events/              # EventManager、Combat、Encounter 等
│   ├── modules/             # Room / Outside / World / Path / Ship / Space / …
│   └── state/               # 状态、存档、迁移、Schema
└── ui/
    ├── Header.tsx
    ├── Notifications.tsx
    ├── EventPanel.tsx
    ├── StoresPanel.tsx
    ├── GameButton.tsx
    ├── SaveLoadModal.tsx
    └── scenes/              # 各场景占位与布局
```

## 许可

仅供学习与个人使用。
