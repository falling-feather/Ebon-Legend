# 小黑屋 (Blackbox)

> 致敬 *A Dark Room* 的黑色极简文字冒险 RPG，纯网页端运行。

## 技术栈

| 层         | 选型                             |
| ---------- | -------------------------------- |
| 构建       | Vite 8                          |
| 视图       | React 19 + TypeScript            |
| 数据校验   | Zod                              |
| 测试       | Vitest + @testing-library/react  |
| 代码规范   | ESLint                           |

## 已实现功能

### 引擎层

- **Engine** — 组合所有子系统，驱动初始化、Tick 循环、自动存档
- **StateManager** — 字符串路径读写，stores 数值钳制 `[0, MAX]`，变更即触发保存与事件
- **EventBus** — 泛型发布/订阅
- **Router** — 场景切换与 `onEnter` / `onTick` 生命周期
- **TickScheduler** — 每秒 Tick，支持追赶机制（`maxCatchUpTicks`），为离线收益预留接口

### 房间 (Room)

- 火堆 / 温度 / 饥饿 / 口渴 / 生命值 — 完整生存循环
- 添柴、拾柴、狩猎、吃肉、喝水
- 近战战斗（出拳 + 敌人反击，随机伤害）
- 拳击手 Perk（消耗肉解锁，提升出拳伤害）
- Game Over 判定

### 荒野 (Outside)

- 人口 / 小屋建造
- 伐木工收入链（雇佣后由引擎每秒结算产出）
- 7x7 网格世界探索
- 固定地标：枯井（+水）、熊（触发战斗）、药草（+肉）、商队（+木材）
- 探索日志

### 制造机 (Fabricator)

- 木材 + 铁 → 钢 制造

### 飞船 (Ship)

- 登船交互占位（船体/推进器/进度状态）

### 太空 (Space)

- 进度推进占位

### 存档系统

- **自动存档** — localStorage，每次 Tick 后写入
- **导出/导入** — Base64 编码的分享码，支持复制粘贴
- **Zod 校验** — 导入时结构校验，损坏数据安全回退
- **版本迁移骨架** — `migrations.ts` 预留 v1→v2 迁移逻辑

### 国际化 (i18n)

- 中文 / 英文双语词典
- `t(key)` 函数，当前语言 → 英文回退 → 原始 key
- 语言偏好持久化到 localStorage

### 测试覆盖

- 存档导出/导入往返测试
- Base64 UTF-8 编解码（含中文/emoji）
- StateManager stores 钳位（不低于 0）
- TickScheduler 追赶 Tick 数上限

## 快速启动

**前置条件**：Node.js (LTS) + npm

```bash
# 默认模式：构建 + 预览（http://localhost:4173）
scripts\start.cmd

# 开发模式：Vite HMR（http://localhost:5173）
scripts\start.cmd dev
```

脚本会自动安装依赖、构建并启动服务。

也可手动：

```bash
npm ci
npm run build
npm run preview
```

## 项目结构

```
src/
├── main.tsx                  # 入口
├── App.tsx                   # 根组件：场景切换、引擎初始化
├── App.css / index.css       # 全局样式
├── content/
│   └── content.ts            # 静态数据：物品/配方/工人/地标
├── i18n/
│   └── i18n.ts               # 中英双语词典与 t() 函数
├── game/
│   ├── types.ts              # 全局类型定义
│   ├── engine/
│   │   ├── Engine.ts         # 核心引擎
│   │   └── Router.ts         # 场景路由
│   ├── events/
│   │   ├── EventBus.ts       # 发布/订阅
│   │   └── gameEvents.ts     # 事件类型
│   ├── modules/
│   │   ├── RoomModule.ts     # 房间逻辑
│   │   ├── OutsideModule.ts  # 荒野逻辑
│   │   ├── FabricatorModule.ts
│   │   ├── ShipModule.ts
│   │   ├── SpaceModule.ts
│   │   └── world/
│   │       ├── WorldModule.ts  # 网格世界
│   │       └── PathModule.ts   # 移动寻路
│   ├── state/
│   │   ├── StateManager.ts   # 状态管理
│   │   ├── initialState.ts   # 初始状态
│   │   ├── save.ts           # 导出/导入
│   │   ├── saveSchema.ts     # Zod schema
│   │   ├── migrations.ts     # 版本迁移
│   │   └── base64.ts         # Base64 编解码
│   └── tick/
│       └── TickScheduler.ts  # 定时器
└── ui/
    ├── TerminalScreen.tsx    # 终端式主界面
    ├── MenuBar.tsx           # 顶部菜单栏
    ├── SaveLoadModal.tsx     # 存档弹窗
    └── scenes/
        ├── RoomPlaceholder.tsx
        ├── OutsidePlaceholder.tsx
        ├── FabricatorPlaceholder.tsx
        ├── ShipPlaceholder.tsx
        └── SpacePlaceholder.tsx
```

## 开发路线图

### 阶段一：核心玩法补全

- 房间：升级火堆等级 → 解锁陷阱 → 解锁建筑选项
- 荒野：多种工人类型（猎人/制革匠/铁匠）、建筑解锁链
- 制造机：完整配方系统（骨刀/皮甲/铁剑/钢剑/步枪/子弹等）
- 飞船：修复飞船进度条、资源消耗、事件触发
- 太空：太空战斗系统、终局剧情

### 阶段二：世界探索深化

- 种子随机地图生成（替代当前固定地标）
- 迷雾系统 / 探索进度可视化
- 更多地标类型（废墟/洞穴/沼泽/城市遗迹）
- 路径事件脚本系统（随机遭遇/选择分支）

### 阶段三：战斗与装备

- 装备系统（武器/护甲/饰品槽位）
- 敌人多样化（不同属性/行为模式）
- Boss 战设计
- Perk 技能树扩展

### 阶段四：UI/UX 改善

- 打字机效果 / 文字淡入淡出动画
- 通知/事件弹窗系统
- 资源变化动画（+1/-1 浮动数字）
- 移动端适配与触控优化
- 音效系统（环境音/操作反馈）

### 阶段五：系统完善

- 离线收益计算（基于离线时长补偿资源）
- 多存档槽位
- 存档版本迁移实际逻辑（v1→v2 数据结构变更）
- 成就系统
- 统计面板（游戏时长/击杀数/资源累计）
- 性能优化（大状态树的选择性订阅/memo）
- E2E 测试（Playwright）

## 许可

仅供学习与个人使用。
