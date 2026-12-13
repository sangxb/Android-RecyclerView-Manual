# Android RecyclerView 源码与性能优化详解

> 基于 AndroidX RecyclerView 1.3.2 / 1.4.x 源码与 120Hz 生产级调优实践编写：20% 现代 Kotlin 工程实战（ListAdapter / ConcatAdapter / SnapHelper），80% 内核源码深潜（三步预测布局、四级缓存状态机、GapWorker 跨帧预取、Myers 差分与动画流水线、线上 Top 18 踩坑治理）。

## 在线阅读与本地打开

- **GitHub Pages 在线阅读**：👉 **https://sangxb.github.io/Android-RecyclerView-Manual/**
- **本地离线阅读**：克隆仓库后直接双击根目录下的 `index.html`，零外部 CDN 依赖，可离线完整浏览全部 6 个独立模块并使用跨页搜索与交互工具。

## 模块目录索引

| 编号 | 模块名称 | 权重 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **01** | [模块一：插件化架构总览与现代组件实战](./pages/01-basics-components.html) | 核心实战 · ~20% | ListAdapter, DiffUtil Payload, ConcatAdapter, SnapHelper |
| **02** | [模块二：渲染测量与三步预测布局源码深潜](./pages/02-layout-draw-pipeline.html) | 源码深潜 · ~15% | dispatchLayoutStep1/2/3, AutoMeasure, LinearLayoutManager.fill, StickyDecoration |
| **03** | [模块三：四级缓存复用机制源码深潜（核心）](./pages/03-four-level-cache.html) | 重头戏 · ~22% | mAttachedScrap, mCachedViews, RecycledViewPool, 交互式缓存模拟器 |
| **04** | [模块四：滑动引擎、GapWorker 跨帧预取与嵌套滑动](./pages/04-prefetch-scroll.html) | 流畅内核 · ~15% | ViewFlinger, GapWorker, initialPrefetchItemCount, NestedScrollingChild3 |
| **05** | [模块五：DiffUtil 算法、ItemAnimator 与共享缓存池](./pages/05-diff-animator-pool.html) | 进阶内核 · ~13% | Myers DiffUtil, notify* 冲击决策器, DefaultItemAnimator, 共享 Pool |
| **06** | [模块六：120Hz 丝滑优化、线上 Top 18 踩坑与源码索引](./pages/06-perf-pitfalls.html) | 调优与排障 · ~15% | 120Hz 调优, setHasFixedSize, Top 18 踩坑, 20 类断点索引 |
