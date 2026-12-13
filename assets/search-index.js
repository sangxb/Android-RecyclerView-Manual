window.HANDBOOK_SEARCH_INDEX = [
  {
    "module": "模块 01 · 架构与实战",
    "title": "1.1 RecyclerView 插件化架构总览与设计哲学",
    "url": "pages/01-basics-components.html#sec-1-1",
    "text": "1.1 RecyclerView 插件化架构总览与设计哲学 在 Android UI 体系中，RecyclerView 并不是 ListView 的简单升级版，而是一次彻底的控制反转（IoC）与微内核插件化重构。ListView 将布局排版、视图回收、分割线绘制、点击事件与动画耦合在一个超过 4000 行的巨型类中，导致横向滚动、瀑布流、局部动画几乎无法扩展；而 RecyclerView 自身只保留“滚动调度外壳 + 四级缓存中枢”，将所有变化维度全部抽象为可插拔的策略组件。 androidx.recyclerview.widget.RecyclerView (ViewGroup + ScrollingChild3) 微内核调度中枢 (Core Kernel) Recycler (四级缓存) AdapterHelper (批处理) ChildHelper (隐藏/索引) ViewInfoStore (动画记录) 1. Adapter &amp; ViewHolder 数据映射 · 多 ViewType 生产 onCreate / onBind / Payload ListAdapter · ConcatAdapter 2. LayoutManager 测量 · 排版 · 滑动偏移 ·"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "RecyclerView vs ListView 核心架构对比",
    "url": "pages/01-basics-components.html#sec-1-1-vs-listview",
    "text": "架构维度 传统 ListView (AbsListView) AndroidX RecyclerView 工程收益 布局策略 硬编码纵向列表，不支持横向、网格与瀑布流 完全委托 LayoutManager（Linear / Grid / Staggered / 自定义） 运行时可动态切换单列/双列，无需重建 Adapter 缓存机制 2 级缓存（ActiveViews + ScrapViews），返回的是 View，仍需外部手写 ViewHolder 4 级缓存（Scrap / CachedViews / Extension / Pool），缓存对象直接是 ViewHolder 免 rebind 微幅回滑、跨列表共享 Pool、强制"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "1.2 现代 Kotlin ListAdapter + DiffUtil + Payload 局部刷新实战",
    "url": "pages/01-basics-components.html#sec-1-2",
    "text": "1.2 现代 Kotlin ListAdapter + DiffUtil + Payload 局部刷新实战 在现代 Android 工程中，直接继承 RecyclerView.Adapter 并手动维护可变 MutableList + 散落各处的 notifyItemChanged() 是线上崩溃（如 Inconsistency detected）的首要温床。Google 官方推荐的标准范式是：不可变数据快照（Immutable List） + ListAdapter + DiffUtil.ItemCallback + Payload 增量载荷。 零闪烁点赞/进度更新：完整 Kotlin 实战代码 假设 Feed 流卡片包含大图、标题、点赞数和点赞状态。如果用户点一次赞触发普通 notifyItemChanged(pos)（无 Payload），DefaultItemAnimator 会默认执行“旧 ViewHolder 淡出 + 新 ViewHolder 淡入”的跨视图动画，导致图片和文字剧烈白闪。通过实现 getChangePayload() 并覆写带 payloads: MutableList&lt;Any&gt; 的 3 参数 onBindViewHolder，不仅能跳过整卡"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "零闪烁点赞/进度更新：完整 Kotlin 实战代码",
    "url": "pages/01-basics-components.html#sec-1-2-payload-code",
    "text": "假设 Feed 流卡片包含大图、标题、点赞数和点赞状态。如果用户点一次赞触发普通 notifyItemChanged(pos)（无 Payload），DefaultItemAnimator 会默认执行“旧 ViewHolder 淡出 + 新 ViewHolder 淡入”的跨视图动画，导致图片和文字剧烈白闪。通过实现 getChangePayload() 并覆写带 payloads: MutableList&lt;Any&gt; 的 3 参数 onBindViewHolder，不仅能跳过整卡绑定与图片重载，还能自动让 DefaultItemAnimator 走原地复用通道（canReuseUpdatedViewHolder 返回 tr"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "bindingAdapterPosition vs absoluteAdapterPosition 精准区分",
    "url": "pages/01-basics-components.html#sec-1-2-position-api",
    "text": "从 RecyclerView 1.2.0 开始，老旧的 getAdapterPosition() 已被正式标记为 @Deprecated，拆分为语义绝对清晰的两个属性（特别是在配合 ConcatAdapter 使用时）： API 方法 坐标系语义 典型使用场景 注意事项 bindingAdapterPosition 相对于绑定该 ViewHolder 的那个子 Adapter 的局部位置 子 Adapter 内部点击事件调用 getItem(pos)、局部删除 在 ConcatAdapter 中始终返回子 Adapter 自身索引，不会越界 absoluteAdapterPosition 相对于整棵 RecyclerView 顶层 "
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "1.3 ConcatAdapter 多业务模块化拼装与 ViewType 隔离",
    "url": "pages/01-basics-components.html#sec-1-3",
    "text": "1.3 ConcatAdapter 多业务模块化拼装与 ViewType 隔离 在大型电商首页、社区详情页（顶部 Banner + 公告栏 + 推荐瀑布流 + 评论区 + 底部加载更多 Footer）中，传统做法是把所有业务塞进一个巨型多类型 Adapter，动辄上千行 when (viewType) 逻辑且无法跨模块复用。ConcatAdapter（前身为 MergeAdapter）允许你将多个完全独立的子 Adapter 按顺序无痛拼接为一个列表。 ConcatAdapter.Config 与 ViewTypeStorage 源码机制 ConcatAdapter 并非把子数据拷贝合并，而是内部持有一个 ConcatAdapterController 与一组 NestedAdapterWrapper 包装器，在 getItemViewType()、onCreateViewHolder() 与 onBindViewHolder() 时完成局部索引 ↔ 全局索引与局部 ViewType ↔ 全局 ViewType的双向路由。 KotlinHomeFeedAssembly.kt — 多业务模块 ConcatAdapter 拼装与共享 ViewType 配置 复制 // 场景 A：默认配置"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "ConcatAdapter.Config 与 ViewTypeStorage 源码机制",
    "url": "pages/01-basics-components.html#sec-1-3-config",
    "text": "ConcatAdapter 并非把子数据拷贝合并，而是内部持有一个 ConcatAdapterController 与一组 NestedAdapterWrapper 包装器，在 getItemViewType()、onCreateViewHolder() 与 onBindViewHolder() 时完成局部索引 ↔ 全局索引与局部 ViewType ↔ 全局 ViewType的双向路由。 KotlinHomeFeedAssembly.kt — 多业务模块 ConcatAdapter 拼装与共享 ViewType 配置 复制 // 场景 A：默认配置（推荐用于完全独立的异构业务模块） // isolateViewTypes = tru"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "三种 StableIdMode 选型矩阵",
    "url": "pages/01-basics-components.html#sec-1-3-stable-id",
    "text": "StableIdMode 要求与底层实现 适用场景 NO_STABLE_IDS（默认） 忽略所有子 Adapter 的 getItemId()，ConcatAdapter.hasStableIds() 为 false 绝大多数配合 ListAdapter + DiffUtil 的现代列表 ISOLATED_STABLE_IDS 要求每个子 Adapter 均设置 setHasStableIds(true)；内部用 LongSparseArray 把子 Adapter 的 localId 映射为全局不冲突的 globalId 不同子 Adapter 各自使用自增数据库 ID（容易重叠），但又需要 Stable ID 动画/复用 SHA"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "1.4 SnapHelper 居中吸附原理与自定义平滑对齐",
    "url": "pages/01-basics-components.html#sec-1-4",
    "text": "1.4 SnapHelper 居中吸附原理与自定义平滑对齐 横向卡片轮播（画廊居中吸附）或全屏短视频上下翻页（类似 ViewPager2 底层机制）都离不开 SnapHelper。它的精妙之处在于完全不重写 RecyclerView，仅通过挂载 OnFlingListener 与 OnScrollListener 两个标准钩子，便接管了惯性滑动与松手回弹。 SnapHelper 源码双路径吸附机制 当调用 snapHelper.attachToRecyclerView(recyclerView) 时，内部注册了两条触发通道： 惯性抛滑路径（Fling，手指快速甩动）：RecyclerView.fling() 会优先询问 mOnFlingListener.onFling(velocityX, velocityY)。SnapHelper 拦截该回调，调用 findTargetSnapPosition(layoutManager, vx, vy) 预测惯性停止时的目标索引，构造一个 LinearSmoothScroller（在 onTargetFound 中通过 calculateDistanceToFinalSnap() 计算精确偏移量），启动平滑滚动直达吸附位。 慢速拖拽松手路径（Id"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "SnapHelper 源码双路径吸附机制",
    "url": "pages/01-basics-components.html#sec-1-4-source",
    "text": "当调用 snapHelper.attachToRecyclerView(recyclerView) 时，内部注册了两条触发通道： 惯性抛滑路径（Fling，手指快速甩动）：RecyclerView.fling() 会优先询问 mOnFlingListener.onFling(velocityX, velocityY)。SnapHelper 拦截该回调，调用 findTargetSnapPosition(layoutManager, vx, vy) 预测惯性停止时的目标索引，构造一个 LinearSmoothScroller（在 onTargetFound 中通过 calculateDistanceToFinalSnap() 计算精确"
  },
  {
    "module": "模块 01 · 架构与实战",
    "title": "实战：手写左对齐 StartSnapHelper（电商横滑卡片高频需求）",
    "url": "pages/01-basics-components.html#sec-1-4-start-snap",
    "text": "系统内置的 LinearSnapHelper（一次可跨多页居中）和 PagerSnapHelper（一次最多翻一页居中，ViewPager2 底层正是使用它）默认均按容器中心线对齐。实际业务中横向卡片往往需要“左侧起点对齐（Start Align）”，只需基于 OrientationHelper 覆写两个核心方法即可： KotlinStartSnapHelper.kt — 左对齐横向吸附实现（兼容 Padding 与末项贴底） 复制 class StartSnapHelper : LinearSnapHelper() { private var horizontalHelper: OrientationHelper? = null "
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "2.1 onMeasure / onLayout 与 AutoMeasure 自动测量机制",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-1",
    "text": "2.1 onMeasure / onLayout 与 AutoMeasure 自动测量机制 绝大多数 Android 自定义 ViewGroup 都在 onMeasure() 里测量子 View、在 onLayout() 里摆放子 View。但 RecyclerView 面临一个棘手难题：当开发者在 XML 中把 RecyclerView 设为 wrap_content 时，它必须先知道子 Item 有多高，才能决定自己的测量尺寸——而按需创建和摆放子 Item 的逻辑又全在布局管线里！ 为了同时兼容 match_parent（精确尺寸，MeasureSpec.EXACTLY）和 wrap_content（自适应尺寸，AT_MOST / UNSPECIFIED），AndroidX RecyclerView 引入了 AutoMeasure（自动测量）与 mState.mLayoutStep 三态状态机，巧妙地将原本属于 onLayout 的前两步（Step 1 &amp; Step 2）提前到 onMeasure 中执行。 onMeasure() 双分支源码深度剖析 Javaandroidx.recyclerview.widget.RecyclerView.onMeasure() — "
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "onMeasure() 双分支源码深度剖析",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-1-measure-source",
    "text": "Javaandroidx.recyclerview.widget.RecyclerView.onMeasure() — 精确尺寸 vs AutoMeasure 分流 复制 @Override protected void onMeasure(int widthSpec, int heightSpec) { if (mLayout == null) { defaultOnMeasure(widthSpec, heightSpec); return; } // LinearLayoutManager / GridLayoutManager / StaggeredGridLayoutManager 默认均为 true if (mLayou"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "onLayout() 与 dispatchLayout() 状态机接力",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-1-onlayout-dispatch",
    "text": "进入 onLayout() 后，RecyclerView 调用 dispatchLayout()。借助 mState.mLayoutStep（取值 STEP_START = 1、STEP_LAYOUT = 2、STEP_ANIMATIONS = 4），框架精准接续 onMeasure() 的执行进度，绝不重复跑已经跑过的 Step： JavaRecyclerView.dispatchLayout() — 三步布局状态机分发 复制 void dispatchLayout() { if (mAdapter == null || mLayout == null) return; mState.mIsMeasuring = false; i"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "2.2 dispatchLayoutStep1 / 2 / 3 预测性动画三步布局源码深潜",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-2",
    "text": "2.2 dispatchLayoutStep1 / 2 / 3 预测性动画三步布局源码深潜 想象这样一个画面：屏幕上展示着 Item 0, 1, 2, 3，用户点击删除了 Item 1。此时原本在屏幕下方的 Item 4 应该如何优雅地“从屏幕底部的正确物理位置平滑向上滑入”，而不是凭空突然闪烁出现？ 这就是 RecyclerView 独创的 Predictive Item Animations（预测性动画）：它之所以把一次 onLayout 拆成三步，就是为了让 LayoutManager 在 Step 1（Pre-Layout 预布局）先用“旧数据集 + 被删除项仍在场 + 额外预留即将滚入的项”假装排一次版，记下每个 ViewHolder 的动画起点坐标；再在 Step 2（Post-Layout 真实布局）按新数据集正式排版，记下动画终点坐标；最后在 Step 3 对比两份快照，自动生成丝滑的位移、渐变与交叉动画。 mState.mLayoutStep 跃迁： STEP_START (1) STEP_LAYOUT (2) STEP_ANIMATIONS (4) 重置为 1 Step 1 · Pre-Layout 预布局 1. processAdapterUpdatesAndS"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "三步布局关键源码片段拆解",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-2-step123-code",
    "text": "JavaRecyclerView.java — dispatchLayoutStep1 / Step2 / Step3 核心逻辑精简版 复制 // ==================== STEP 1：预布局（收集起点快照） ==================== private void dispatchLayoutStep1() { mState.assertLayoutStep(State.STEP_START); mViewInfoStore.clear(); // 1. 消费或预处理 AdapterHelper 队列，确定 mState.mRunSimpleAnimations 与 mRunPredictiveAnim"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "2.3 LinearLayoutManager.fill() 锚点定位与按需填充/回收循环",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-3",
    "text": "2.3 LinearLayoutManager.fill() 锚点定位与按需填充/回收循环 LinearLayoutManager 是最常用也最经典的布局管理器。无论首次 onLayoutChildren() 还是手指滑动触发 scrollBy()，底层都是围绕两大核心数据结构运转的：AnchorInfo（锚点） 与 LayoutState（填充游标状态）。 锚点定位（AnchorInfo）与双方向填充策略 当 onLayoutChildren() 被调用时，LinearLayoutManager 并不是傻傻地从第 0 项开始铺到屏幕底部（那样每次数据变化都会把用户滚回顶部！），而是执行精妙的 4 步锚点排版法： 确定锚点（updateAnchorInfoForLayout）：优先读取 mPendingScrollPosition（如外部调用了 scrollToPositionWithOffset）；其次从当前屏幕可见子 View 中挑选一个未删除的参考项（正向布局取最靠近顶部的可见项，反向取底部），记下它的 mPosition 和像素坐标 mCoordinate；若列表首次初始化，则锚点默认落在 position = 0, coordinate = paddingTop。 全员暂存"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "锚点定位（AnchorInfo）与双方向填充策略",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-3-anchor-layoutstate",
    "text": "当 onLayoutChildren() 被调用时，LinearLayoutManager 并不是傻傻地从第 0 项开始铺到屏幕底部（那样每次数据变化都会把用户滚回顶部！），而是执行精妙的 4 步锚点排版法： 确定锚点（updateAnchorInfoForLayout）：优先读取 mPendingScrollPosition（如外部调用了 scrollToPositionWithOffset）；其次从当前屏幕可见子 View 中挑选一个未删除的参考项（正向布局取最靠近顶部的可见项，反向取底部），记下它的 mPosition 和像素坐标 mCoordinate；若列表首次初始化，则锚点默认落在 position = 0, coord"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "fill() 与 layoutChunk() 核心源码解读",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-3-fill-source",
    "text": "Javaandroidx.recyclerview.widget.LinearLayoutManager.java — fill() 与 layoutChunk() 复制 int fill(RecyclerView.Recycler recycler, LayoutState layoutState, RecyclerView.State state, boolean stopOnFocusable) { final int start = layoutState.mAvailable; if (layoutState.mScrollingOffset != LayoutState.SCROLLING_OFFSET_NaN) { i"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "2.4 ItemDecoration 三大回调执行时机与手写吸顶分组实战",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-4",
    "text": "2.4 ItemDecoration 三大回调执行时机与手写吸顶分组实战 ItemDecoration 之所以强大，在于它无需修改任何 Item XML 布局文件，就能在测量（Measure）、背景绘制（Draw Under）和前景浮层绘制（Draw Over）三个关键时间点精准插入自定义逻辑。 三大回调在渲染管线中的精确执行顺序 回调方法 源码触发位置 视觉图层关系 典型应用 getItemOffsets(outRect, view, parent, state) LayoutManager.measureChildWithMargins() → RecyclerView.getItemDecorInsetsForChild(view) 在测量期撑大子 View 的 mDecorInsets（类似给 Item 额外套了一层透明 Padding） 网格均分间距、分组标题预留顶高、分割线高度占位 onDraw(canvas, parent, state) RecyclerView.onDraw(canvas)（在 ViewGroup.dispatchDraw() 绘制所有子 Item 之前） 绘制在 Item 图层之下（若未留 outRect 会被 Item 背景遮挡） 标准分割线、时"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "三大回调在渲染管线中的精确执行顺序",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-4-timing",
    "text": "回调方法 源码触发位置 视觉图层关系 典型应用 getItemOffsets(outRect, view, parent, state) LayoutManager.measureChildWithMargins() → RecyclerView.getItemDecorInsetsForChild(view) 在测量期撑大子 View 的 mDecorInsets（类似给 Item 额外套了一层透明 Padding） 网格均分间距、分组标题预留顶高、分割线高度占位 onDraw(canvas, parent, state) RecyclerView.onDraw(canvas)（在 ViewGroup.dispatchDraw()"
  },
  {
    "module": "模块 02 · 三步布局管线",
    "title": "实战：高性能手写吸顶分组 StickyHeaderDecoration（带顶推挤压动画）",
    "url": "pages/02-layout-draw-pipeline.html#sec-2-4-sticky-code",
    "text": "下面这份生产级 Kotlin StickyHeaderDecoration 完整实现了：① getItemOffsets 为每组首项预留头部高度；② onDraw 绘制普通分组头；③ onDrawOver 绘制顶部吸顶悬浮头，并在下一组标题顶上来时实现丝滑的顶推挤压（Push-Up）动效，且全程零对象分配（复用 Paint 与 Rect）： KotlinStickyHeaderDecoration.kt — 零内存分配的吸顶分组与顶推挤压效果 复制 package com.example.feed.widget import android.graphics.Canvas import android.graphics.Color "
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "3.1 四级缓存架构全景与设计哲学",
    "url": "pages/03-four-level-cache.html#sec-3-1",
    "text": "3.1 四级缓存架构全景与设计哲学 RecyclerView 之所以能在 120Hz（每帧仅 8.33ms 预算）高刷屏上稳定丝滑滚动上万条复杂图文卡片，其绝对核心就是内部类 RecyclerView.Recycler 维护的四级缓存复用体系。与 ListView 简陋的“活跃池 + 废弃池”两级缓存不同，RecyclerView 将“布局期间原位暂存”、“刚滑出屏幕的免重绑热缓存”、“业务自定义扩展缓存”和“跨 position / 跨列表共享的冷对象池”彻底分层，针对每一种滑动与刷新场景做到了极致的 CPU 与内存平衡。 获取路径：tryGetViewHolderForPositionByDeadline(position, dryRun, deadlineNs) L1 级 Scrap 屏幕内临时暂存（mChangedScrap / mAttachedScrap） • 查找键：position / itemId（仅在 onLayout 期间存在） • 容量：无上限（等于屏幕可见项数） ✓ 命中极速返回：不调 onCreate，mAttachedScrap 免调 onBind（mChangedScrap 仅 Pre-Layout 使用） L2 --> Miss（滚动新露出项） L2"
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "四级缓存核心属性对比总览表",
    "url": "pages/03-four-level-cache.html#sec-3-1-overview-table",
    "text": "缓存层级 核心字段与数据结构 默认容量 查找维度 命中后是否 rebind 核心存在意义 L1 · Scrap mAttachedScrap (ArrayList)mChangedScrap (ArrayList) 无固定上限（等于屏内子 View 数） position / itemId mAttachedScrap 否；mChangedScrap 仅预布局占位 onLayoutChildren() 重新排版时避免把本来就在屏幕上的 View 销毁重建或重绑 L2 · Cache mCachedViews (ArrayList) 2（DEFAULT_CACHE_SIZE，GapWorker 预取时会动态临时增大） 精确 posit"
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "3.2 Scrap vs Recycle 本质区别：detachAndScrapAttachedViews 剖析",
    "url": "pages/03-four-level-cache.html#sec-3-2",
    "text": "3.2 Scrap vs Recycle 本质区别：detachAndScrapAttachedViews 剖析 面试与源码排查中最容易混淆的概念就是 Scrap（暂存剥离） 与 Recycle（离屏回收）。二者对应的生命周期阶段、容器去向和 ViewHolder 状态截然不同： Scrap（面向“仍在屏幕内、只是要重新排版”的 View）：仅发生在 LayoutManager.onLayoutChildren() 开始阶段（例如触发 requestLayout、局部增删改、屏幕旋转）。调用 detachAndScrapAttachedViews(recycler) 时，视图只是执行了轻量级的 detachViewFromParent()（不走 onViewDetachedFromWindow），然后由 recycler.scrapView(view) 放进 L1 缓存。紧接着几微秒后的 fill() 循环又会按原 position 把它们秒级取回并 attachViewToParent()，全程零重新创建、零重新绑定、零重走 Attach 回调！ Recycle（面向“已经彻底滑出可见视口”的 View）：发生在手指滑动 scrollBy() → recycleByLayoutSt"
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "3.3 逐行深潜 tryGetViewHolderForPositionByDeadline() 完整查询源码",
    "url": "pages/03-four-level-cache.html#sec-3-3",
    "text": "3.3 逐行深潜 tryGetViewHolderForPositionByDeadline() 完整查询源码 每当 LinearLayoutManager.layoutChunk() 或 GapWorker 预取需要一个位置为 position 的子 View 时，最终都会收敛到 RecyclerView.Recycler.tryGetViewHolderForPositionByDeadline(int position, boolean dryRun, long deadlineNs)。这 150 行 Java 代码堪称整个 Android UI 框架的精华： Javaandroidx.recyclerview.widget.RecyclerView.Recycler — 四级缓存查询核心源码逐段精注 复制 @Nullable ViewHolder tryGetViewHolderForPositionByDeadline(int position, boolean dryRun, long deadlineNs) { if (position &lt; 0 || position &gt;= mState.getItemCount()) { throw new IndexOu"
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "3.4 回收链路 recycleViewHolderInternal() 与 ViewHolder 标志位状态机",
    "url": "pages/03-four-level-cache.html#sec-3-4",
    "text": "3.4 回收链路 recycleViewHolderInternal() 与 ViewHolder 标志位状态机 有借有还，再借不难。当一个子 View 滑出屏幕或不再被需要时，recycleViewHolderInternal(ViewHolder holder) 决定了它应该留在昂贵但免重绑的 L2 热缓存（mCachedViews），还是清洗后降级进入 L4 共享池（RecycledViewPool），抑或被彻底丢弃给 GC。 recycleViewHolderInternal() 核心源码与 FIFO 淘汰 JavaRecyclerView.Recycler.recycleViewHolderInternal() — L2 入队、FIFO 淘汰与 L4 降级 复制 void recycleViewHolderInternal(ViewHolder holder) { // 防御校验：仍在 Scrap 中、或仍在父容器 attach 状态不允许直接 recycle if (holder.isScrap() || holder.itemView.getParent() != null) { throw new IllegalArgumentException(\"Scrapped "
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "recycleViewHolderInternal() 核心源码与 FIFO 淘汰",
    "url": "pages/03-four-level-cache.html#sec-3-4-recycle-source",
    "text": "JavaRecyclerView.Recycler.recycleViewHolderInternal() — L2 入队、FIFO 淘汰与 L4 降级 复制 void recycleViewHolderInternal(ViewHolder holder) { // 防御校验：仍在 Scrap 中、或仍在父容器 attach 状态不允许直接 recycle if (holder.isScrap() || holder.itemView.getParent() != null) { throw new IllegalArgumentException(\"Scrapped or attached views may not be re"
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "ViewHolder 核心位标志（Flags）状态机速查",
    "url": "pages/03-four-level-cache.html#sec-3-4-flags",
    "text": "标志位常量 含义与打标时机 对缓存复用的直接影响 FLAG_BOUND 该 ViewHolder 已成功绑定过有效位置的数据 L1/L2 命中时若包含此位且无脏标记，直接跳过 onBindViewHolder() FLAG_UPDATE 调用了 notifyItemChanged()，数据需局部/全量重绑 回收时无法进入 L2（直接入 L4）；下次展示前必须重走 onBindViewHolder FLAG_INVALID 调用了 notifyDataSetChanged()，对应数据与位置全部作废 回收时跳过 L2 直入 L4；且若未开启 hasStableIds，L1/L2 均无法复用 FLAG_REMOVED 对应 Item 已"
  },
  {
    "module": "模块 03 · 四级缓存内核",
    "title": "交互实验台：四级缓存查询命中与回收模拟器",
    "url": "pages/03-four-level-cache.html#sec-3-4-simulator",
    "text": "在下方切换真实业务操作场景，调整 mCachedViews 容量、RecycledViewPool 单类型上限、hasStableIds 与 GapWorker 开关，实时观察 tryGetViewHolderForPositionByDeadline() 的命中层级、创建/绑定开销与 120Hz 单帧预算占比： ⚡ RecyclerView 四级缓存命中链路模拟器 模拟 tryGetViewHolderForPositionByDeadline() 模拟运行场景 1. 初次首屏冷启动加载 2. 滑出 1 项后立即反向微滑回看 3. 持续高速向下 Fling 滚动新内容 4. 局部刷新 notifyItemChanged(pos, "
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "4.1 触摸滑动引擎：onTouchEvent → scrollByInternal → ViewFlinger 惯性滚动",
    "url": "pages/04-prefetch-scroll.html#sec-4-1",
    "text": "4.1 触摸滑动引擎：onTouchEvent → scrollByInternal → ViewFlinger 惯性滚动 用户手指在列表上轻轻一划，背后串联起一整套精密的物理与渲染闭环：onInterceptTouchEvent 判定滑动阈值 → onTouchEvent 跟踪位移与速度 → scrollByInternal 结合嵌套滑动分发位移 → scrollStep 交给 LayoutManager 平移与按需填充 → 松手后移交 ViewFlinger 借助 OverScroller 与 Choreographer VSYNC 驱动逐帧减速惯性滑行。 触摸跟手与 ViewFlinger 惯性闭环源码剖析 Javaandroidx.recyclerview.widget.RecyclerView — scrollByInternal() 与 ViewFlinger.run() 复制 // ==================== 1. 跟手滑动中枢：scrollByInternal ==================== boolean scrollByInternal(int x, int y, MotionEvent ev, int type) { int uncons"
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "触摸跟手与 ViewFlinger 惯性闭环源码剖析",
    "url": "pages/04-prefetch-scroll.html#sec-4-1-scroll-chain",
    "text": "Javaandroidx.recyclerview.widget.RecyclerView — scrollByInternal() 与 ViewFlinger.run() 复制 // ==================== 1. 跟手滑动中枢：scrollByInternal ==================== boolean scrollByInternal(int x, int y, MotionEvent ev, int type) { int unconsumedX = 0, unconsumedY = 0; int consumedX = 0, consumedY = 0; // 先消费可能挂起的 Adapter"
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "4.2 GapWorker 跨帧 VSYNC 空闲预取机制源码深潜",
    "url": "pages/04-prefetch-scroll.html#sec-4-2",
    "text": "4.2 GapWorker 跨帧 VSYNC 空闲预取机制源码深潜 在 Android 5.0（API 21）引入独立的 RenderThread（渲染线程） 后，一帧的渲染被拆分为两半：前半段由 UI 主线程执行 Input → Animation → Measure/Layout/Draw（构建 DisplayList），然后通过 syncAndDrawFrame 交给 RenderThread 去调 GPU 光栅化；在 RenderThread 忙碌的这 3~5ms 间隙里，UI 主线程其实是彻底空闲发呆的！ RecyclerView 25.1 之后引入的 GapWorker（间隙工）正是瞄准了这段黄金空闲期：当本帧滚动完毕、UI 主线程刚把绘制任务甩给 RenderThread 后，GapWorker 立刻抢占主线程空闲窗口，提前把下一帧即将滚入屏幕的 ViewHolder createViewHolder + onBindViewHolder 好并塞进 L2 mCachedViews！于是等到下一帧 VSYNC 到来时，LinearLayoutManager.fill() 直接从 mCachedViews 毫秒级取出即用，彻底抹平创建复杂卡片引起的尖刺掉帧！ 无 GapWo"
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "GapWorker 核心调度四部曲源码剖析",
    "url": "pages/04-prefetch-scroll.html#sec-4-2-gapworker-source",
    "text": "每个线程（即 UI 主线程）通过 ThreadLocal&lt;GapWorker&gt; 单例持有一个 GapWorker 实例，服务页面内所有已 attach 的 RecyclerView。它的执行链路极其清晰： 登记触发（postFromTraversal）：滑动时记录本次滚动的 (dx, dy) 向量，并 post(this) 到主线程消息队列，确保它在当前帧 doTraversal()（绘制提交 RenderThread）刚结束后的第一时间运行。 计算截止时间（run()）：取当前界面所有活跃 RV 的最近一次绘制时间戳 latestFrameVsyncNs，加上一帧周期 mFrameIntervalNs（如 120Hz "
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "4.3 嵌套横向 RecyclerView 必配 initialPrefetchItemCount 源码原理",
    "url": "pages/04-prefetch-scroll.html#sec-4-3",
    "text": "4.3 嵌套横向 RecyclerView 必配 initialPrefetchItemCount 源码原理 在应用商店、视频 App 或电商首页中，极其常见纵向 RecyclerView 嵌套横向 RecyclerView（一排横滑卡片）的布局结构。如果不做任何调优，当你上下滑动主列表，每当一个新的横向楼层刚露出 1 像素进入屏幕时，往往会突然掉 2~3 帧！ 源码揭秘：为何默认配置下嵌套横向列表首次露出必然卡顿？ 答案藏在 GapWorker.prefetchInnerRecyclerViewWithDeadline() 与 LinearLayoutManager.mInitialPrefetchItemCount 里： 当外层纵向 RV 通过 GapWorker 预取即将进入屏幕的楼层 Item 时，第 3 章源码中 tryGetViewHolderForPositionByDeadline() 已经悄悄扫描并保存了它的 holder.mNestedRecyclerView 弱引用！ 随后 GapWorker.flushTaskWithDeadline() 发现 holder.mNestedRecyclerView != null，就会自动调用内层横向 LinearLayout"
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "源码揭秘：为何默认配置下嵌套横向列表首次露出必然卡顿？",
    "url": "pages/04-prefetch-scroll.html#sec-4-3-why-jank",
    "text": "答案藏在 GapWorker.prefetchInnerRecyclerViewWithDeadline() 与 LinearLayoutManager.mInitialPrefetchItemCount 里： 当外层纵向 RV 通过 GapWorker 预取即将进入屏幕的楼层 Item 时，第 3 章源码中 tryGetViewHolderForPositionByDeadline() 已经悄悄扫描并保存了它的 holder.mNestedRecyclerView 弱引用！ 随后 GapWorker.flushTaskWithDeadline() 发现 holder.mNestedRecyclerView != null，就会自动"
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "4.4 NestedScrollingChild3 嵌套滑动协议与手势冲突治理",
    "url": "pages/04-prefetch-scroll.html#sec-4-4",
    "text": "4.4 NestedScrollingChild3 嵌套滑动协议与手势冲突治理 RecyclerView 原生实现了最新的 NestedScrollingChild3 接口，使其能够与 CoordinatorLayout、NestedScrollView、SwipeRefreshLayout、BottomSheetBehavior 优雅协同。理解它的“先问父、再自用、余给父”三段式协议，是彻底解决复杂手势冲突的钥匙。 NestedScrollingChild3 三阶段协同协议 阶段 1：dispatchNestedPreScroll(dx, dy, consumed, offsetInWindow, type)：在 RecyclerView 自己滚动之前，先礼貌地把总滑动量交给父容器。例如 AppBarLayout 尚未完全折叠时，父容器会先吃掉这部分 dy 并写进 consumed[1]；随后 RecyclerView 扣除父容器吃掉的部分。 阶段 2：自身消耗（scrollStep）：RecyclerView 用剩余的 dy 滚动自身列表，记录实际消耗量 consumedY 与未消耗量 unconsumedY（如已经滑到顶部/底部滑不动了）。 阶段 3：dispatchNeste"
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "NestedScrollingChild3 三阶段协同协议",
    "url": "pages/04-prefetch-scroll.html#sec-4-4-protocol",
    "text": "阶段 1：dispatchNestedPreScroll(dx, dy, consumed, offsetInWindow, type)：在 RecyclerView 自己滚动之前，先礼貌地把总滑动量交给父容器。例如 AppBarLayout 尚未完全折叠时，父容器会先吃掉这部分 dy 并写进 consumed[1]；随后 RecyclerView 扣除父容器吃掉的部分。 阶段 2：自身消耗（scrollStep）：RecyclerView 用剩余的 dy 滚动自身列表，记录实际消耗量 consumedY 与未消耗量 unconsumedY（如已经滑到顶部/底部滑不动了）。 阶段 3：dispatchNestedScroll(dxC"
  },
  {
    "module": "模块 04 · 滑动与预取",
    "title": "实战：ViewPager2 / 横向嵌套 RecyclerView 的精准角度防冲突方案",
    "url": "pages/04-prefetch-scroll.html#sec-4-4-conflict",
    "text": "当 ViewPager2（横向）内部嵌套了包含横向轮播条的子 RecyclerView，或者外层横向列表与内层纵向列表斜向滑动容易误触时，使用以下轻量级 OnItemTouchListener 在 ACTION_MOVE 阶段依据 dx / dy 夹角精确控制 requestDisallowInterceptTouchEvent，零侵入且不破坏 NestedScrolling： KotlinHorizontalNestedTouchFix.kt — 精准方向判定解决 ViewPager2 + 横向 RV 手势冲突 复制 /** * 挂在内层横向 RecyclerView 上： * - 当用户明显横向滑动且内层在对应方向仍可滑动时，禁"
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "5.1 DiffUtil Myers 差分算法原理与大列表后台计算",
    "url": "pages/05-diff-animator-pool.html#sec-5-1",
    "text": "5.1 DiffUtil Myers 差分算法原理与大列表后台计算 为什么 DiffUtil.calculateDiff() 能把任意两个新旧列表精准拆解为最少步骤的 notifyItemInserted / Removed / Moved / Changed 组合，同时比传统动态规划（LCS 的 O(N × M)）快上几个数量级？答案在于它采用了与 git diff 同源的经典算法：Eugene W. Myers 线性空间最短编辑脚本算法（Myers' Difference Algorithm）。 Myers 差分算法复杂度与核心思路 搜索图抽象：把旧列表（长 $N$）放在横轴，新列表（长 $M$）放在纵轴。向右走一步代表删除旧元素，向下走一步代表插入新元素，当 areItemsTheSame(x, y) == true 时可以沿斜对角线（Snake，蛇形捷径）零代价向前滑行。 按编辑步数 $D$ 广度贪心：Myers 算法外层按总编辑距离 $D = 0, 1, 2, \\dots$ 递增搜索，利用双向 k = x - y 对角线数组（CenteredArray）从左上和右下同时夹逼，一旦首尾相遇即找到最短编辑路径。时间复杂度为 O((N + M) + D²)（在实际 UI 更新中，"
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "Myers 差分算法复杂度与核心思路",
    "url": "pages/05-diff-animator-pool.html#sec-5-1-myers",
    "text": "搜索图抽象：把旧列表（长 $N$）放在横轴，新列表（长 $M$）放在纵轴。向右走一步代表删除旧元素，向下走一步代表插入新元素，当 areItemsTheSame(x, y) == true 时可以沿斜对角线（Snake，蛇形捷径）零代价向前滑行。 按编辑步数 $D$ 广度贪心：Myers 算法外层按总编辑距离 $D = 0, 1, 2, \\dots$ 递增搜索，利用双向 k = x - y 对角线数组（CenteredArray）从左上和右下同时夹逼，一旦首尾相遇即找到最短编辑路径。时间复杂度为 O((N + M) + D²)（在实际 UI 更新中，差异项 $D$ 通常远小于列表总长 $N$，近似线性！）。 二次移动探测（detec"
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "5.2 notifyDataSetChanged() vs 精准局部刷新对四级缓存的影响",
    "url": "pages/05-diff-animator-pool.html#sec-5-2",
    "text": "5.2 notifyDataSetChanged() vs 精准局部刷新对四级缓存的影响 在日常代码评审中，老手看到无脑写 adapter.notifyDataSetChanged() 往往立刻打回。这绝不是洁癖——打开 RecyclerView.processDataSetCompletelyChanged() 源码，你会直观看到它对四级缓存造成的“核爆级”破坏。 源码真相：notifyDataSetChanged() 如何摧毁 L1 与 L2 缓存 JavaRecyclerView.java — processDataSetCompletelyChanged() 与 markKnownViewsInvalid() 复制 void processDataSetCompletelyChanged(boolean dispatchItemsChanged) { mDispatchItemsChangedEvent |= dispatchItemsChanged; mDataSetHasChangedAfterLayout = true; markKnownViewsInvalid(); // 关键摧毁步骤！ } void markKnownViewsInvalid() { // 1. "
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "源码真相：notifyDataSetChanged() 如何摧毁 L1 与 L2 缓存",
    "url": "pages/05-diff-animator-pool.html#sec-5-2-ndsc-source",
    "text": "JavaRecyclerView.java — processDataSetCompletelyChanged() 与 markKnownViewsInvalid() 复制 void processDataSetCompletelyChanged(boolean dispatchItemsChanged) { mDispatchItemsChangedEvent |= dispatchItemsChanged; mDataSetHasChangedAfterLayout = true; markKnownViewsInvalid(); // 关键摧毁步骤！ } void markKnownViewsInvalid() { // 1."
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "hasStableIds = true 的救赎与边界",
    "url": "pages/05-diff-animator-pool.html#sec-5-2-stable-ids",
    "text": "如果因为历史遗留代码暂时无法改造成 ListAdapter，必须调用 notifyDataSetChanged()，那么为 Adapter 开启 setHasStableIds(true) 并返回全局唯一 getItemId(position) 可以大幅止损： 屏幕内所有 ViewHolder 被允许进入 L1 mAttachedScrap（而不是被踢进容量只有 5 的 L4 Pool），避免超过 5 个后的重复 onCreateViewHolder。 mCachedViews 不会被清空，在 tryGetViewHolderForPositionByDeadline() 的 Step 2 会通过 getScrapOrCachedV"
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "交互实验台：notify* 刷新方式对四级缓存冲击决策器",
    "url": "pages/05-diff-animator-pool.html#sec-5-2-decider",
    "text": "选择不同的数据更新调用方式，切换 hasStableIds 与 supportsChangeAnimations 配置，即时查看对四级缓存的真实破坏程度、闪烁风险与最佳实践建议： 🧭 notify* 局部/全量刷新缓存冲击决策器 源码行为精准推演 调用的刷新方法 adapter.notifyDataSetChanged() adapter.notifyItemChanged(pos)（无 Payload） adapter.notifyItemChanged(pos, payload) adapter.notifyItemInserted(pos) adapter.notifyItemRemoved(pos) adapter.noti"
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "5.3 DefaultItemAnimator 四阶段动画源码与消除闪烁原理",
    "url": "pages/05-diff-animator-pool.html#sec-5-3",
    "text": "5.3 DefaultItemAnimator 四阶段动画源码与消除闪烁原理 在 dispatchLayoutStep3() 结束时，ViewInfoStore 已经把本轮变更的 ViewHolder 分类送进了 DefaultItemAnimator 的四个待执行队列：mPendingRemovals、mPendingMoves、mPendingChanges、mPendingAdditions。紧接着在下一帧 VSYNC，runPendingAnimations() 会按照严格的四阶段时序编排驱动属性动画。 t = 0ms (runPendingAnimations) t = 120ms (Remove 结束) t = 370ms (Move/Change 结束) t = 490ms 阶段 1：Remove 淡出 alpha: 1.0 → 0.0 (默认 120ms) 队列：mPendingRemovals 立即执行 阶段 2：Move 位移 (并行) translationX/Y → 0 (默认 250ms) 延迟 = removeDuration；填充空位 阶段 3：Change 交叉渐变 (并行) oldVH alpha→0 + newVH alpha→1 (250ms) "
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "源码级揭秘：supportsChangeAnimations = false 为什么能秒治局部刷新白闪？",
    "url": "pages/05-diff-animator-pool.html#sec-5-3-flicker-fix",
    "text": "当你调用不带 Payload 的 notifyItemChanged(pos) 时，SimpleItemAnimator.canReuseUpdatedViewHolder() 的源码长这样： JavaSimpleItemAnimator.java &amp; DefaultItemAnimator.java — 原地复用判定源码 复制 // SimpleItemAnimator.java： @Override public boolean canReuseUpdatedViewHolder(@NonNull RecyclerView.ViewHolder viewHolder) { // 只有当 supportsChangeAni"
  },
  {
    "module": "模块 05 · 差分动画池",
    "title": "5.4 ViewPager2 / 多 Tab 页面共享 RecycledViewPool 实战",
    "url": "pages/05-diff-animator-pool.html#sec-5-4",
    "text": "5.4 ViewPager2 / 多 Tab 页面共享 RecycledViewPool 实战 在信息流 App（如“推荐 / 关注 / 科技 / 财经 / 体育” 5 个同构 Tab 页）中，每个 Fragment 里的 RecyclerView 默认都会各自 new RecycledViewPool()。当用户左右切换 Tab 时，新页面必须从零开始把一屏 6~8 张复杂卡片重新 LayoutInflater.inflate() 一遍，直接造成切 Tab 卡顿 80~150ms，且内存多占 5 倍！ 通过让宿主页（Activity / 父 Fragment）持有唯一的共享 RecycledViewPool 并注入所有子 Tab 的 RecyclerView，切 Tab 时可直接复用前一个 Tab 已经创建好的 ViewHolder 实例，首屏渲染耗时可骤降 60% 以上。 KotlinSharedFeedPoolHost.kt — ViewPager2 多 Tab 共享 RecycledViewPool 生产级封装 复制 package com.example.feed.pool import androidx.recyclerview.widget.LinearLayoutMa"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "6.1 120Hz (8.33ms/帧) 掉帧诊断决策树与核心开关源码真相",
    "url": "pages/06-perf-pitfalls.html#sec-6-1",
    "text": "6.1 120Hz (8.33ms/帧) 掉帧诊断决策树与核心开关源码真相 在传统 60Hz 时代，每一帧拥有 16.67ms 充裕预算；而在如今主流的 120Hz 高刷屏上，从 VSYNC 发出到 RenderThread 提交 GPU 的总预算被腰斩至 8.33ms。一次复杂的 XML LayoutInflater.inflate() 动辄消耗 4~9ms，一次全屏 notifyDataSetChanged() 就能轻松吃掉 2~3 帧。建立系统化的 4 维诊断决策树，是定位线上列表卡顿的第一步。 🚨 120Hz 滑动掉帧 / Jank (&gt; 8.33ms) Perfetto 抓取主线程 Trace：定位 RV CreateView / OnBind / Layout / Draw 维度 1：RV CreateView 尖刺 典型特征： • 首次露出新卡片时飙升 5~12ms • 横向楼层露头必掉 2~3 帧 根治手段： 1. 压平 XML 层级 / 去嵌套 2. 调大 Pool.setMaxRecycledViews 3. 嵌套横向配 initialPrefetch=N 4. 空闲预创建 VH 塞入共享 Pool 5. 多 Tab 共享 RecycledViewPool "
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "源码真相：setHasFixedSize(true) 到底省了什么？为何 wrap_content 下失效？",
    "url": "pages/06-perf-pitfalls.html#sec-6-1-has-fixed-size",
    "text": "几乎每篇优化文章都会让你加一行 recyclerView.setHasFixedSize(true)，却极少有人说清楚它的源码生效路径——甚至有人误以为它能让“滑动更快”！事实是：setHasFixedSize(true) 对滑动过程没有任何直接加速，它只优化 Adapter 局部增删改（notifyItem*）时的布局重算链路！ JavaRecyclerView.RecyclerViewDataObserver.triggerUpdateProcessor() — setHasFixedSize 生效点 复制 // 当你调用 notifyItemInserted / Removed / Changed / Moved 时，最终走到"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "setItemViewCacheSize() 调优黄金法则",
    "url": "pages/06-perf-pitfalls.html#sec-6-1-cache-tuning",
    "text": "recyclerView.setItemViewCacheSize(n) 修改的是 L2 mCachedViews 的容量（默认 2）。调大它的收益与代价非常清晰： 收益：用户往返上下小幅浏览（如商品对比、聊天记录回翻）时，免 onBindViewHolder 的覆盖范围变大，CPU 耗时大幅降低。 代价：每个留在 mCachedViews 中的 ViewHolder 不仅霸占完整 View 树，还强持有着已绑定的所有大图 Drawable / Bitmap 引用与状态对象，不会回调 onViewRecycled() 释放图片资源！盲目设为 20 在中低端机极易直接 OOM。 生产推荐值：纯文本/轻量卡片列表可设为 4~6；重图文/"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "6.2 异步预创建与 onBindViewHolder 零对象分配规范",
    "url": "pages/06-perf-pitfalls.html#sec-6-2",
    "text": "6.2 异步预创建与 onBindViewHolder 零对象分配规范 实战：利用主线程 IdleHandler 预热填充 RecycledViewPool 冷启动进入首页 Feed 流，在首屏网络请求返回前的 200~400ms 空白等待窗口，或者渲染稳定后的空闲时刻，可以借助 Looper.myQueue().addIdleHandler 分帧预创建高频卡片的 ViewHolder 直接灌进 RecycledViewPool，让首屏 onCreateViewHolder 耗时归零： KotlinPoolPrewarmer.kt — 分帧 IdleHandler 预热 RecycledViewPool（不阻塞首帧渲染） 复制 package com.example.feed.perf import android.os.Looper import androidx.lifecycle.DefaultLifecycleObserver import androidx.lifecycle.LifecycleOwner import androidx.recyclerview.widget.RecyclerView /** * 利用主线程消息队列空闲间隙（每空闲周期只创建 1 个 Vie"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "实战：利用主线程 IdleHandler 预热填充 RecycledViewPool",
    "url": "pages/06-perf-pitfalls.html#sec-6-2-precreate",
    "text": "冷启动进入首页 Feed 流，在首屏网络请求返回前的 200~400ms 空白等待窗口，或者渲染稳定后的空闲时刻，可以借助 Looper.myQueue().addIdleHandler 分帧预创建高频卡片的 ViewHolder 直接灌进 RecycledViewPool，让首屏 onCreateViewHolder 耗时归零： KotlinPoolPrewarmer.kt — 分帧 IdleHandler 预热 RecycledViewPool（不阻塞首帧渲染） 复制 package com.example.feed.perf import android.os.Looper import androidx.lifecycle."
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "onBindViewHolder 零对象分配规范 &amp; Perfetto 抓取要点",
    "url": "pages/06-perf-pitfalls.html#sec-6-2-zero-alloc",
    "text": "禁止在 onBindViewHolder 中创建匿名类 / Lambda 监听器：把 setOnClickListener 全部前移到 ViewHolder.init {}（配合 bindingAdapterPosition 动态取最新数据）。 禁止在 onBindViewHolder 中做耗时计算、正则匹配、SimpleDateFormat 格式化与复杂 SpannableStringBuilder 拼接：全部前置到 Repository / ViewModel 的 Dispatchers.Default 协程中，生成可直接赋值的 UI State 字段。 复杂富文本使用 PrecomputedTextCompat：长段文字在后台"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "6.3 线上高频踩坑 Top 18（按症状多维筛选）",
    "url": "pages/06-perf-pitfalls.html#sec-6-3",
    "text": "6.3 线上高频踩坑 Top 18（按症状多维筛选） 以下 18 条踩坑均提炼自千万级 DAU Android 应用的真实 Crash 平台与卡顿工单。点击下方症状分类标签可快速筛选对应排障方案： 全部 Top 18 💥 崩溃 / 越界 🐢 卡顿 / 内存 / OOM ✨ 闪烁 / 跳动 / 错乱 ♻️ 缓存 / 复用失效 📐 布局 / 测量 / 滚位 当前筛选显示 18 / 18 条线上高频踩坑项 #01 Inconsistency detected. Invalid view holder adapter position（线上第一名崩溃）崩溃 · Crash 根因：子线程或异步回调直接修改了 Adapter 绑定的可变 List，却没有立刻同步触发对应的 notify*（或 notifyItemRangeInserted 传错数量），导致 mState.mItemCount 与真实 mAdapter.getItemCount() 在布局或滚动阶段对不上，源码在 tryGetViewHolderForPositionByDeadline() 直接抛出 IndexOutOfBoundsException。 Bad子线程改列表 + 延迟 notify// 错误：主线程正在滑动时，异步"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "6.4 20 个核心源码类断点索引表 &amp; 架构师级高频 QA",
    "url": "pages/06-perf-pitfalls.html#sec-6-4",
    "text": "6.4 20 个核心源码类断点索引表 &amp; 架构师级高频 QA 当你使用 Android Studio Debugger 或阅读 AndroidX recyclerview:1.3.2 源码排查疑难问题时，以下 20 个核心类与精确断点方法可直接带你直击现场： 20 个核心源码类精确断点索引表 # 核心类（androidx.recyclerview.widget.*） 推荐断点方法 核心职责与排查场景 01RecyclerViewonMeasure() / dispatchLayoutStep1/2/3()AutoMeasure 分流与三步预测性布局总入口 02RecyclerView.RecyclertryGetViewHolderForPositionByDeadline()四级缓存完整查询、预算校验与绑定决策核心 03RecyclerView.Recycler (回收)recycleViewHolderInternal() / scrapView()Scrap vs Recycle 分流、L2 FIFO 淘汰与 L4 降级 04RecyclerView.RecycledViewPoolgetRecycledView() / putRecycledView()L4 按 vi"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "20 个核心源码类精确断点索引表",
    "url": "pages/06-perf-pitfalls.html#sec-6-4-class-index",
    "text": "# 核心类（androidx.recyclerview.widget.*） 推荐断点方法 核心职责与排查场景 01RecyclerViewonMeasure() / dispatchLayoutStep1/2/3()AutoMeasure 分流与三步预测性布局总入口 02RecyclerView.RecyclertryGetViewHolderForPositionByDeadline()四级缓存完整查询、预算校验与绑定决策核心 03RecyclerView.Recycler (回收)recycleViewHolderInternal() / scrapView()Scrap vs Recycle 分流、L2 FIFO 淘汰与 L4"
  },
  {
    "module": "模块 06 · 120Hz与排障",
    "title": "架构师级高频深度 QA",
    "url": "pages/06-perf-pitfalls.html#sec-6-4-qa",
    "text": "Q1：RecyclerView 缓存的究竟是 View 还是 ViewHolder？为什么这样设计？ 缓存的是完整的 ViewHolder 对象（而不是像 ListView 只缓存裸 View）。原因有三：① ViewHolder 内部封装了 itemView、mItemViewType、mPosition、mItemId、mFlags、mUnmodifiedPayloads 与 mNestedRecyclerView 弱引用，四级缓存校验与预测性动画全依赖这些元数据；② 强制消除了反复 findViewById() 的查找开销；③ 使得 L1/L2 能够精确判断数据是否依然有效，做到真正的免 rebind 复用。 Q2：滑出屏幕的"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#01 Inconsistency detected. Invalid view holder adapter position（线上第一名崩溃）",
    "url": "pages/06-perf-pitfalls.html#pf-1",
    "text": "根因：子线程或异步回调直接修改了 Adapter 绑定的可变 List，却没有立刻同步触发对应的 notify*（或 notifyItemRangeInserted 传错数量），导致 mState.mItemCount 与真实 mAdapter.getItemCount() 在布局或滚动阶段对不上，源码在 tryGetViewHolderForPositionByDeadline() 直接抛出 IndexOutOfBoundsException。 Bad子线程改列表 + 延迟 notify"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#02 瀑布流 StaggeredGridLayoutManager 滚动换位跳动与顶部空白",
    "url": "pages/06-perf-pitfalls.html#pf-2",
    "text": "根因：瀑布流默认开启 GAP_HANDLING_MOVE_ITEMS_BETWEEN_SPANS，当用户向上回滑发现顶部左右两列参差不齐时，它会强行把卡片从左列挪到右列重排，视觉上就是整屏鬼畜乱跳；且若图片加载完才撑开高度，Span 索引会彻底紊乱。 Bad默认配置 + 图片 wrap_content"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#03 局部刷新 notifyItemChanged(pos) 导致图片与整张卡片剧烈白闪",
    "url": "pages/06-perf-pitfalls.html#pf-3",
    "text": "根因：无 Payload 的 notifyItemChanged(pos) 配合默认 supportsChangeAnimations = true，会导致旧 ViewHolder 进 mChangedScrap 淡出，同时从 Pool 取出新 ViewHolder 绑定并淡入，两层半透明叠加透出背景产生白闪，且图片重新加载。 Bad无 Payload 刷新 + 默认动画"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#04 bindingAdapterPosition == NO_POSITION (-1) 未判空直接越界崩溃",
    "url": "pages/06-perf-pitfalls.html#pf-4",
    "text": "根因：当 Item 正在播放删除动画或刚调用完 notifyDataSetChanged() 还没走完下一帧布局时，用户快速点击了该 View，此时 holder.bindingAdapterPosition 会返回 RecyclerView.NO_POSITION (-1)，直接拿去 list[pos] 瞬间触发 ArrayIndexOutOfBoundsException。 Bad直接索引或捕获 onBind 的 position 形参"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#05 RecyclerView 嵌套在 NestedScrollView 内部导致四级缓存彻底失效与 OOM",
    "url": "pages/06-perf-pitfalls.html#pf-5",
    "text": "根因：NestedScrollView 在测量子 View 时向下传递 MeasureSpec.UNSPECIFIED，导致 LinearLayoutManager.fill() 认为可用视口高度无穷大，一次性把全部 N 条数据全部 onCreateViewHolder + onBindViewHolder 创建出来，完全丧失回收复用能力，内存暴涨且首次打开卡死数秒。 根治：彻底拆除外部 NestedScrollView！将页面顶部区域改造成独立 Header 子 Adapter，通过 ConcatAdapter 统一拼装进单一顶层 RecyclerView（或使用 CoordinatorLayout + AppBarLayout "
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#06 ListAdapter.submitList() 传入同一 MutableList 引用导致界面完全无响应",
    "url": "pages/06-perf-pitfalls.html#pf-6",
    "text": "根因：AsyncListDiffer.submitList(newList) 源码首行即检查 if (newList == mList) return;。修改原 ArrayList 后把同一个对象再次提交，会直接短路返回，根本不触发 Myers Diff。 根治：每次提交都必须构造新的不可变集合（adapter.submitList(currentList.toList())），且列表内元素字段变更必须使用 item.copy(...) 生成新对象实例。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#07 Cannot call this method while RecyclerView is computing a layout or scrolling",
    "url": "pages/06-perf-pitfalls.html#pf-7",
    "text": "根因：在 onBindViewHolder()、OnScrollListener.onScrolled()（例如滑到底部同步触发“加载中”Footer 插入）或 TextWatcher 回调期间，RecyclerView.isComputingLayout() 正处于 true 状态，此时同步调用 notifyItemInserted / notifyDataSetChanged 会直接抛出 IllegalStateException。 Bad在 onScrolled 内同步 notify"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#08 ViewHolder 复用导致 CheckBox 勾选、标签显隐、倒计时或异步图片串台错乱",
    "url": "pages/06-perf-pitfalls.html#pf-8",
    "text": "根因：L4 RecycledViewPool 复用的是同一个物理 View 实例，上一条数据留下的 visibility = GONE、isChecked = true、OnCheckedChangeListener 或尚未回调的异步任务若没有在 onBindViewHolder 的 if / else 双分支全量重置，就会串台到新条目上。 根治：① 所有条件渲染必须写齐 if/else 显式覆盖所有视图状态；② 绑 CheckBox 前先 setOnCheckedChangeListener(null) 再设 isChecked 再重挂监听（或改用 setOnClickListener）；③ 在 onViewRecycled() "
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#09 在 onBindViewHolder 中高频创建临时对象引发 Young GC 滑动周期性掉帧",
    "url": "pages/06-perf-pitfalls.html#pf-9",
    "text": "根因：快速 Fling 时每秒会触发 60~120 次 onBindViewHolder。如果在内部反复 setOnClickListener { ... }、SimpleDateFormat(...)、Regex(...)、Color.parseColor()，每秒分配数千个短命对象，导致 ART 频繁触发并发复制 GC 暂停，在 120Hz 屏幕上表现为规律的微卡顿。 根治：严格执行 6.2 节的 onBindViewHolder 零对象分配铁律：监听器全部移至 ViewHolder.init，颜色/日期/富文本全部缓存或后台预计算。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#10 将共享 RecycledViewPool 设为全局单例或放入 ViewModel 导致 Activity 泄漏",
    "url": "pages/06-perf-pitfalls.html#pf-10",
    "text": "根因：RecycledViewPool 内部持有大量 ViewHolder → itemView → mContext (Activity) 的强引用链。若把 Pool 放进进程级 object 单例或跨越配置变更的 ViewModel，旧 Activity 销毁后永远无法被 GC 回收。 根治：共享 Pool 必须归属宿主 Activity 或父 Fragment 实例持有，并在 onDestroy() 中显式调用 sharedPool.clear()。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#11 滥用 holder.setIsRecyclable(false) 导致引用计数不归零、ViewHolder 永久不回收",
    "url": "pages/06-perf-pitfalls.html#pf-11",
    "text": "根因：不少开发者为了规避图片/视频状态错乱，在 onBindViewHolder 里随手写一句 holder.setIsRecyclable(false)。源码中 mIsRecyclableCount 是个累加计数器：每调一次 false 就 +1，如果没配对调 true 减回 0，滑出屏幕的 ViewHolder 会被 recycleViewHolderInternal() 直接拒收，每滑一条就新创建一条直到 OOM！ 根治：99.9% 的业务永远不要调用 setIsRecyclable(false)；请用状态重置（#08）与正确的 viewType 拆分解决问题。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#12 纵向列表嵌套横向 RecyclerView 未配置 initialPrefetchItemCount 导致露头必卡顿",
    "url": "pages/06-perf-pitfalls.html#pf-12",
    "text": "根因：内层横向 LinearLayoutManager 的默认 initialPrefetchItemCount = 2，而一屏通常可见 4~5 张横滑卡片，导致剩余 2~3 张被迫在楼层刚进入屏幕的那一帧主线程同步 Inflate，瞬间击穿 8.33ms 预算。 根治：按 4.3 节方案，为内层横向 LinearLayoutManager 显式设置 initialPrefetchItemCount = 向上取整(屏宽可见卡片数)，并开启共享 RecycledViewPool + recycleChildrenOnDetach = true。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#13 习惯性用 notifyDataSetChanged() 代替局部刷新，击穿 L1/L2 与 L4 容量上限",
    "url": "pages/06-perf-pitfalls.html#pf-13",
    "text": "根因：未开启 hasStableIds 时，notifyDataSetChanged() 会清空 L2 mCachedViews，并将屏幕上所有子项打上 FLAG_INVALID 直接踢进默认容量仅 5 的 L4 Pool；若一屏有 10 个同类项，超出的 5 个直接丢弃 GC，紧接着又被迫重新 onCreateViewHolder！ 根治：全面迁移至 ListAdapter + DiffUtil，或使用精确的 notifyItemRangeInserted / Changed(pos, payload)。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#14 ConcatAdapter 中混用 absoluteAdapterPosition 索引子 Adapter 数据导致越界",
    "url": "pages/06-perf-pitfalls.html#pf-14",
    "text": "根因：ConcatAdapter 拼装了 Header（2 项）+ FeedList（20 项）时，FeedList 第 0 项的 absoluteAdapterPosition == 2，而 bindingAdapterPosition == 0。若在 FeedListAdapter 内部用 absoluteAdapterPosition 或旧方法取数据，点到最后 2 项时立即数组越界！ 根治：子 Adapter 内部取自身数据一律用 bindingAdapterPosition；与外层 RecyclerView 全局坐标交互（如 scrollToPosition）才用 absoluteAdapterPosition。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#15 动态插入/删除首尾项后 ItemDecoration 分割线或网格间距错位",
    "url": "pages/06-perf-pitfalls.html#pf-15",
    "text": "根因：RecyclerView 在每个子项的 LayoutParams.mDecorInsets 中缓存了 getItemOffsets() 的结果。当你删除了原来的第 0 项，新的第 0 项（原来的第 1 项）如果没有触发重算，仍然保留着旧的 mDecorInsets，导致首项间距或网格列间距全乱。 根治：当涉及改变相邻位置装饰规则的局部增删后，显式调用 recyclerView.invalidateItemDecorations() 刷新全量 mInsetsDirty。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#16 盲目调大 setItemViewCacheSize(20+) 导致图文列表峰值内存翻倍与 OOM",
    "url": "pages/06-perf-pitfalls.html#pf-16",
    "text": "根因：L2 mCachedViews 为了实现免 rebind，不会触发 onViewRecycled()，会死死攥住 20 屏高清大图的 Bitmap / Drawable 引用。对于一张卡片占 4MB 显存/内存的瀑布流，20 个热缓存项直接多吃 80MB 内存。 根治：重图列表保持 setItemViewCacheSize(2~3)，优先通过调大 L4 RecycledViewPool + 在 onViewRecycled() 中释放图片请求来降耗。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#17 wrap_content 列表错误设置 setHasFixedSize(true) 导致新增条目被截断不可见",
    "url": "pages/06-perf-pitfalls.html#pf-17",
    "text": "根因：如 6.1 节源码所示，开启 setHasFixedSize(true) 后，notifyItemInserted() 会走捷径跳过 requestLayout()，父容器不再重新测量 wrap_content 的 RecyclerView，导致它的高度锁死在初始值，新增条目被裁剪在视口外。 根治：凡是宽高依赖子项数量的自适应列表（wrap_content），严禁设置 setHasFixedSize(true)。"
  },
  {
    "module": "模块 06 · 高频踩坑",
    "title": "#18 scrollToPosition(pos) 无法将目标条目精准滚动到列表顶部",
    "url": "pages/06-perf-pitfalls.html#pf-18",
    "text": "根因：RecyclerView.scrollToPosition(pos) 的设计语义是“让目标项刚好滚进屏幕可见区域即可”：若目标在当前视口下方，它只会停在屏幕最底边；若目标已在视口内，甚至纹丝不动！ Bad只保证可见，不保证置顶"
  }
];
