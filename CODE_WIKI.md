# Gobang AI 项目文档

## 项目概述

**项目名称**: gobang-v3 (五子棋AI)
**版本**: 3.0.0-beta.1
**技术栈**: React 18 + Redux Toolkit + Ant Design
**AI算法**: 极小化极大搜索算法 (Minimax Algorithm) + Alpha-Beta剪枝

这是一个纯前端五子棋游戏，AI使用JavaScript实现，运行在浏览器中。

---

## 项目架构

```
/workspace/
├── src/
│   ├── ai/                    # AI核心算法模块
│   │   ├── board.js           # 棋盘类
│   │   ├── minmax.js           # 极小化极大搜索算法
│   │   ├── eval.js             # 评估函数
│   │   ├── shape.js            # 棋形识别
│   │   ├── cache.js            # 缓存机制
│   │   ├── zobrist.js          # Zobrist哈希
│   │   ├── position.js         # 坐标转换工具
│   │   ├── config.js           # AI配置
│   │   └── tests/              # 单元测试
│   ├── components/             # React组件
│   │   ├── board.js            # 棋盘组件
│   │   └── control.js          # 控制面板组件
│   ├── store/                  # Redux状态管理
│   │   ├── store.js            # Store配置
│   │   └── gameSlice.js        # Game状态切片
│   ├── minmax.worker.js        # Web Worker (AI计算)
│   ├── bridge.js               # Worker通信桥接
│   ├── config.js               # 全局配置
│   ├── status.js               # 游戏状态枚举
│   └── App.js                  # 根组件
├── public/                     # 静态资源
├── package.json
└── config-overrides.js
```

---

## 核心模块详解

### 1. AI模块 (`/src/ai/`)

#### 1.1 Board类 (`board.js`)

**职责**: 棋盘状态管理

**构造函数**:
```javascript
constructor(size = 15, firstRole = 1)
```
- `size`: 棋盘大小，默认15x15
- `firstRole`: 先手方，1为黑棋，-1为白棋

**关键方法**:

| 方法 | 说明 |
|------|------|
| `put(i, j, role)` | 在(i,j)位置落子 |
| `undo()` | 悔棋 |
| `isGameOver()` | 判断游戏是否结束 |
| `getWinner()` | 获取获胜方 |
| `getValidMoves()` | 获取所有合法落子位置 |
| `getValuableMoves()` | 获取有价值的落子位置（用于AI剪枝） |
| `evaluate(role)` | 评估当前棋盘得分 |
| `hash()` | 获取Zobrist哈希值 |
| `display(extraPoints)` | 调试用，文本方式显示棋盘 |

**缓存机制**:
- `winnerCache`: 赢家缓存
- `gameoverCache`: 游戏结束状态缓存
- `evaluateCache`: 评估值缓存
- `valuableMovesCache`: 有价值落点缓存

---

#### 1.2 Minimax算法 (`minmax.js`)

**职责**: 极小化极大搜索 + Alpha-Beta剪枝

**核心函数**:

```javascript
const factory = (onlyThree = false, onlyFour = false) => { ... }
```

**导出函数**:

| 函数 | 说明 |
|------|------|
| `minmax(board, role, depth, enableVCT)` | 主入口，VCT增强 |
| `vct` | 连续攻击搜索（Virtual Check Tree） |
| `vcf` | 连续防守搜索（Virtual Check Force） |

**算法特点**:
- 迭代加深搜索
- Alpha-Beta剪枝
- VCT（Virtual Check Tree）算杀
- 缓存机制避免重复计算

**搜索深度**:
- 难度2: 2-10层
- 难度4: 4-12层
- 难度6: 6-14层
- 难度8: 8-16层

---

#### 1.3 评估函数 (`eval.js`)

**类**: `Evaluate`

**职责**: 棋盘评分计算

**棋形常量**:

| 常量 | 分值 | 说明 |
|------|------|------|
| `FIVE` | 10000000 | 连五 |
| `FOUR` | 100000 | 活四 |
| `FOUR_FOUR` | 100000 | 双冲四 |
| `FOUR_THREE` | 100000 | 冲四活三 |
| `THREE_THREE` | 50000 | 双三 |
| `BLOCK_FOUR` | 1500 | 冲四 |
| `THREE` | 1000 | 活三 |
| `BLOCK_THREE` | 150 | 眠三 |
| `TWO_TWO` | 200 | 双活二 |
| `TWO` | 100 | 活二 |
| `BLOCK_TWO` | 15 | 眠二 |
| `ONE` | 10 | 活一 |
| `BLOCK_ONE` | 1 | 眠一 |

**关键方法**:

| 方法 | 说明 |
|------|------|
| `move(x, y, role)` | 模拟落子，更新评估状态 |
| `undo(x, y)` | 悔棋，恢复评估状态 |
| `evaluate(role)` | 计算整个棋盘得分 |
| `getMoves(role, depth, onThree, onlyFour)` | 获取有价值的落点 |

---

#### 1.4 棋形识别 (`shape.js`)

**常量**: `shapes` - 定义了所有棋形类型

**核心函数**:

| 函数 | 说明 |
|------|------|
| `getShape()` | 字符串匹配方式识别棋形（易理解但较慢） |
| `getShapeFast()` | 位置遍历方式识别棋形（较快） |
| `isFive(shape)` | 是否为五连 |
| `isFour(shape)` | 是否为四连 |
| `getAllShapesOfPoint()` | 获取某点的所有棋形 |

---

#### 1.5 Zobrist哈希 (`zobrist.js`)

**类**: `ZobristCache`

**职责**: 棋盘状态哈希，用于缓存和去重

**方法**:
- `togglePiece(x, y, role)`: 落子时更新哈希
- `getHash()`: 获取当前棋盘哈希值

---

#### 1.6 缓存 (`cache.js`)

**类**: `Cache`

**职责**: FIFO缓存，存储搜索结果

**特点**:
- 先入先出淘汰策略
- 默认容量100万条

---

### 2. Web Worker模块 (`/src/minmax.worker.js`)

**职责**: 在独立线程中执行AI计算，避免阻塞UI

**导出函数**:

| 函数 | 说明 |
|------|------|
| `start(board_size, aiFirst, depth)` | 初始化游戏，AI先手时落子 |
| `move(position, depth)` | 玩家落子后，AI计算并落子 |
| `undo()` | 悔棋（撤销双方各一步） |
| `end()` | 结束游戏 |

---

### 3. 组件模块 (`/src/components/`)

#### 3.1 Board组件 (`board.js`)

**职责**: 棋盘UI渲染

**功能**:
- 15x15棋盘绘制
- 棋子渲染（黑/白）
- 最后落子位置高亮
- 落子序号显示（可选）
- AI思考中加载提示

#### 3.2 Control组件 (`control.js`)

**职责**: 游戏控制面板

**功能**:
- 开始/悔棋/认输按钮
- AI先手开关
- 难度选择（搜索深度）
- 序号显示开关
- 调试面板（显示评分、思考路径等）

---

### 4. 状态管理 (`/src/store/`)

#### 4.1 Store配置 (`store.js`)

使用Redux Toolkit配置Store。

#### 4.2 Game Slice (`gameSlice.js`)

**State结构**:

```javascript
{
  board: [[0, ...], ...],      // 棋盘状态，0空，1黑，-1白
  aiFirst: true,               // AI是否先手
  currentPlayer: null,          // 当前落子方
  winner: null,                // 获胜方
  history: [],                  // 历史记录
  status: STATUS.IDLE,          // 游戏状态
  sessionId: null,
  size: 15,                     // 棋盘大小
  loading: false,               // AI计算中
  depth: 4,                     // 搜索深度
  index: false,                 // 是否显示序号
  score: 0,                     // AI评估分
  path: [],                     // AI思考路径
  currentDepth: 0,              // 当前搜索深度
  debug: false,                 // 调试模式
}
```

**Async Thunks**:

| Thunk | 说明 |
|-------|------|
| `startGame` | 开始新游戏 |
| `movePiece` | 落子 |
| `endGame` | 认输 |
| `undoMove` | 悔棋 |

---

### 5. Worker通信桥接 (`/src/bridge.js`)

**职责**: 封装Web Worker通信

**函数**:

| 函数 | 说明 |
|------|------|
| `start(board_size, aiFirst, depth)` | 开始游戏 |
| `move(position, depth)` | 落子 |
| `end()` | 结束 |
| `undo()` | 悔棋 |

---

## 依赖关系图

```
App.js
├── Board.js (组件)
│   └── useSelector(game state)
├── Control.js (组件)
│   └── useSelector(game state)
└── store/
    └── gameSlice.js
        ├── bridge.js (Worker通信)
        │   └── minmax.worker.js
        │       ├── ai/board.js
        │       ├── ai/minmax.js
        │       ├── ai/eval.js
        │       ├── ai/shape.js
        │       ├── ai/cache.js
        │       ├── ai/zobrist.js
        │       └── ai/position.js
        └── config.js
```

---

## 运行方式

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm start
```
启动本地开发服务器，默认端口3000。

### 生产构建
```bash
npm run build
```
生成optimized production build到`build/`目录。

### 运行测试
```bash
npm test
```

---

## 配置说明

### 全局配置 (`/src/config.js`)
```javascript
export const board_size = 15;  // 棋盘大小
```

### AI配置 (`/src/ai/config.js`)
```javascript
export const config = {
  enableCache: true,      // 是否开启缓存
  pointsLimit: 20,         // 每层最多搜索节点数
  onlyInLine: false,       // 是否只搜索一条线上的点位
  inlineCount: 4,          // 最近多少个点位能算作一条线
  inLineDistance: 5,       // 判断是否在一条线上的最大距离
}
```

### 游戏状态 (`/src/status.js`)
```javascript
export const STATUS = {
  IDLE: 'idle',    // 游戏未开始
  GAMING: 'gaming', // 游戏中
}
```

---

## AI算法原理

### 1. 极小化极大算法 (Minimax)
- 假设对手总是做出最优选择
- 最大化己方得分的同时最小化对手得分
- 递归搜索直到达到指定深度

### 2. Alpha-Beta剪枝
- 减少搜索树节点数
- 当`alpha >= beta`时剪枝

### 3. 迭代加深 (Iterative Deepening)
- 从浅层开始搜索，逐步加深
- 保证找到更深的解

### 4. Zobrist哈希
- 快速计算棋盘状态唯一标识
- 用于缓存和去重

### 5. VCT算杀
- 连续攻击搜索
- 寻找必胜路径

---

## 文件清单

| 文件路径 | 说明 |
|----------|------|
| `src/App.js` | 根组件 |
| `src/index.js` | 入口文件 |
| `src/ai/board.js` | 棋盘类 |
| `src/ai/minmax.js` | 极小化极大算法 |
| `src/ai/eval.js` | 评估函数 |
| `src/ai/shape.js` | 棋形识别 |
| `src/ai/cache.js` | 缓存 |
| `src/ai/zobrist.js` | Zobrist哈希 |
| `src/ai/position.js` | 坐标转换 |
| `src/ai/config.js` | AI配置 |
| `src/components/board.js` | 棋盘组件 |
| `src/components/control.js` | 控制面板 |
| `src/store/store.js` | Redux Store |
| `src/store/gameSlice.js` | 游戏状态切片 |
| `src/minmax.worker.js` | Web Worker |
| `src/bridge.js` | Worker通信 |
| `src/config.js` | 全局配置 |
| `src/status.js` | 状态枚举 |
