# Android RecyclerView 内核源码与 120Hz 性能优化电子书

> 基于 AndroidX RecyclerView 1.3.2 / 1.4.x 源码与千万级 DAU 120Hz 生产级调优实践编写的全栈技术电子书：第一篇打通五大插件化组件、ConcatAdapter、SnapHelper 与 DiffUtil Myers 局部无闪烁刷新；第二篇逐行深潜三步预测布局、四级缓存状态机、ItemDecoration/ItemTouchHelper、GapWorker 跨帧预取与四阶段动画引擎；第三篇落地多 Tab 共享缓存池、瀑布流治理、120Hz 极限调优、Top 18 线上踩坑与 20 类源码断点索引。

## 在线阅读与本地打开

- **GitHub Pages 在线电子书**：👉 **https://sangxb.github.io/Android-RecyclerView-Manual/**
- **本地离线阅读**：克隆仓库后直接双击根目录下的 `index.html`，零外部 CDN 依赖，可离线完整阅读全书 10 章，支持进度记忆、字号调节与 `⌘K` 全书搜索。

## 全书分篇目录（共 3 篇 · 10 章）

### 第一篇：插件化架构与数据驱动刷新

| 章 | 标题 | 定位 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **01** | [第 1 章：RecyclerView 五大插件化组件架构、ConcatAdapter 与 SnapHelper](./pages/01-architecture-components.html) | 架构基石 | 五大插件化组件, ViewHolder 契约, ConcatAdapter, SnapHelper |
| **02** | [第 2 章：DiffUtil Myers 差分算法、ListAdapter 与 Payload 局部无闪烁刷新](./pages/02-diffutil-listadapter-payload.html) | 现代刷新范式 | Myers 算法, AsyncListDiffer, ListAdapter, Payload 局部刷新 |
### 第二篇：布局管线、四级缓存与预取引擎深潜

| 章 | 标题 | 定位 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **03** | [第 3 章：三步预测布局（dispatchLayoutStep1/2/3）与按需填充引擎](./pages/03-three-step-layout-fill.html) | 布局管线内核 | AutoMeasure, dispatchLayoutStep1/2/3, AnchorInfo, LinearLayoutManager.fill |
| **04** | [第 4 章：四级缓存复用状态机源码深潜与交互模拟器](./pages/04-four-level-cache.html) | 全书重头戏 | mAttachedScrap, mCachedViews, RecycledViewPool, 交互式缓存模拟器 |
| **05** | [第 5 章：ItemDecoration 绘制引擎与 ItemTouchHelper 拖拽侧滑实战](./pages/05-decoration-touchhelper.html) | 绘制与交互内核 | ItemDecoration, StickyHeaderDecoration, ItemTouchHelper, 拖拽侧滑实战 |
| **06** | [第 6 章：ViewFlinger 滚动引擎、GapWorker 跨帧预取与嵌套滑动](./pages/06-scroll-gapworker-prefetch.html) | 流畅内核 | ViewFlinger, GapWorker, initialPrefetchItemCount, NestedScrollingChild3 |
| **07** | [第 7 章：DefaultItemAnimator 四阶段动画引擎与 notify 缓存影响分析](./pages/07-animator-notify-cache.html) | 动画与刷新内核 | DefaultItemAnimator, supportsChangeAnimations, hasStableIds, notify* 冲击对比器 |
### 第三篇：复杂列表架构、120Hz 调优与排障宝典

| 章 | 标题 | 定位 | 核心关键词 |
| :---: | :--- | :---: | :--- |
| **08** | [第 8 章：多 Tab 共享缓存池、复杂嵌套列表与瀑布流治理实战](./pages/08-nested-pool-staggered.html) | 复杂列表架构 | 共享 RecycledViewPool, ViewPager2, StaggeredGridLayoutManager, 异构 Feed 架构 |
| **09** | [第 9 章：120Hz 极致流畅调优：HasFixedSize 真相、异步 Inflate 与图片联动](./pages/09-120hz-perf-tuning.html) | 120Hz 生产调优 | setHasFixedSize, IdleHandler 预热, AsyncLayoutInflater, Glide 预加载联动 |
| **10** | [第 10 章：120Hz 掉帧诊断树、Top 18 线上踩坑与 20 类源码索引](./pages/10-jank-pitfalls-appendix.html) | 排障圣经 | 120Hz 诊断树, Top 18 线上踩坑, 20 类断点索引, 架构师深度 QA |
