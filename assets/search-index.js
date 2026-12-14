window.HANDBOOK_SEARCH_INDEX = [
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "1.1 RecyclerView 五大插件化组件架构与微内核哲学",
    "url": "pages/01-architecture-components.html#sec-1-1",
    "text": "1.1 RecyclerView 五大插件化组件架构与微内核哲学 在 Android UI 演进史上，RecyclerView 绝不是 ListView 的简单增强版，而是一次彻底的控制反转（IoC）与微内核插件化重构。传统 ListView 将纵向线性排版、二级视图回收、分割线绘制、Header/Footer 索引偏移、项点击监听与滚动逻辑全部硬编码在一个 4000+ 行的巨型类中，一旦业务要求横向画廊、双列瀑布流、局部删除动画或跨页面共享缓存，几乎无从下手。 RecyclerView 彻底反其道而行之：它自身只保留一个精炼的微内核调度外壳（Core Kernel）——内部由 Recycler（四级缓存）、AdapterHelper（数据变更批处理）、ChildHelper（隐藏动画子项管理）、ViewInfoStore（布局快照存储）四大管家构成，而将数据映射、布局测量、装饰绘制、增删动画、惯性吸附五大正交变化维度全部抽离为可插拔的策略组件。 androidx.recyclerview.widget.RecyclerView (ViewGroup + NestedScrollingChild3) 微内核调度中枢 (Core Kernel) Recycler (四级缓存) Adap"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "RecyclerView vs ListView 核心架构维度的代际跨越",
    "url": "pages/01-architecture-components.html#sec-1-1-vs-listview",
    "text": "架构维度 传统 ListView (AbsListView) AndroidX RecyclerView 工程收益 布局策略 硬编码纵向单列列表，不支持横向、网格与瀑布流 完全委托 LayoutManager（Linear / Grid / Staggered / 自定义） 运行时可动态切换单列/双列，无需重建 Adapter 缓存机制 2 级缓存（ActiveViews + ScrapViews），缓存的是裸 View，需业务手写 setTag ViewHolder 4 级缓存（Scrap / CachedViews / Extension / Pool），缓存对象直接是带状态机的 ViewHolder 免 rebind 微幅回滑"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "1.2 ViewHolder 契约：位置坐标系与完整生命周期",
    "url": "pages/01-architecture-components.html#sec-1-2",
    "text": "1.2 ViewHolder 契约：位置坐标系与完整生命周期 ViewHolder 远不止是一个“缓存 findViewById 引用的 POJO”。在 RecyclerView 内核中，ViewHolder 是四级缓存、预测性动画和跨帧预取的第一公民（First-Class Citizen）：内部携带着 mPosition、mOldPosition、mPreLayoutPosition、mItemId、mItemViewType、mFlags（位标志状态机）、mUnmodifiedPayloads 以及 mNestedRecyclerView 弱引用。 bindingAdapterPosition vs absoluteAdapterPosition vs layoutPosition 从 RecyclerView 1.2.0 起，旧版 getAdapterPosition() 被正式标记 @Deprecated，拆分为语义绝对无歧义的两个属性——这是使用 ConcatAdapter 时最容易踩坑的分水岭： API 属性 坐标系语义 典型使用场景 常见踩坑警示 bindingAdapterPosition 相对于绑定该 ViewHolder 的子 Adapter 自身的局部索引 子"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "bindingAdapterPosition vs absoluteAdapterPosition vs layoutPosition",
    "url": "pages/01-architecture-components.html#sec-1-2-position-api",
    "text": "从 RecyclerView 1.2.0 起，旧版 getAdapterPosition() 被正式标记 @Deprecated，拆分为语义绝对无歧义的两个属性——这是使用 ConcatAdapter 时最容易踩坑的分水岭： API 属性 坐标系语义 典型使用场景 常见踩坑警示 bindingAdapterPosition 相对于绑定该 ViewHolder 的子 Adapter 自身的局部索引 子 Adapter 内部点击事件调用 getItem(pos)、局部删除/更新 在动画删除瞬间或刚调 notifyDataSetChanged() 后可能返回 NO_POSITION (-1)，必须判空校验！ absoluteAdapter"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "Adapter 4 大生命周期回调的精确触发边界",
    "url": "pages/01-architecture-components.html#sec-1-2-lifecycle",
    "text": "很多视频流内存泄漏、自动起播错乱或曝光埋点失准，都源于混淆了 onViewAttachedToWindow、onViewDetachedFromWindow 与 onViewRecycled 的触发时机： Adapter 回调方法 源码精确触发点 是否受 L2 mCachedViews 影响 最佳工程职责 onViewAttachedToWindow(holder) 子 View 进入屏幕可见区被 addView 挂到 Window 时 从 L2 回滑进屏幕会触发 曝光埋点计时起点、可见区视频播放器自动起播检查、恢复 Lottie 动画 onViewDetachedFromWindow(holder) 子 View 滑出可见区被移出"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "1.3 ConcatAdapter 多业务模块化拼装与 ViewType 隔离源码",
    "url": "pages/01-architecture-components.html#sec-1-3",
    "text": "1.3 ConcatAdapter 多业务模块化拼装与 ViewType 隔离源码 在大型电商首页、短视频详情页（顶部 Banner + 金刚区入口 + 活动楼层 + 主 Feed 流 + 底部加载状态 Footer）中，传统单 Adapter 方案把所有业务堆在一个上千行的巨型类里，when (viewType) 臃肿不堪且无法跨页面复用。ConcatAdapter（原名 MergeAdapter）支持将多个完全独立开发的子 Adapter 按顺序无痛拼装进同一个 RecyclerView。 源码剖析：ConcatAdapterController 与两种 ViewTypeStorage ConcatAdapter 并不拷贝合并子列表的数据，而是通过内部核心协调器 ConcatAdapterController 维护一组 NestedAdapterWrapper 包装器，在每次 getItemViewType()、onCreateViewHolder()、onBindViewHolder() 与子 Adapter 局部 notify* 时，实时完成 Local Position ↔ Global Position 以及 Local ViewType ↔ Global ViewTyp"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "源码剖析：ConcatAdapterController 与两种 ViewTypeStorage",
    "url": "pages/01-architecture-components.html#sec-1-3-source",
    "text": "ConcatAdapter 并不拷贝合并子列表的数据，而是通过内部核心协调器 ConcatAdapterController 维护一组 NestedAdapterWrapper 包装器，在每次 getItemViewType()、onCreateViewHolder()、onBindViewHolder() 与子 Adapter 局部 notify* 时，实时完成 Local Position ↔ Global Position 以及 Local ViewType ↔ Global ViewType 的双向映射。 Javaandroidx.recyclerview.widget.ConcatAdapterController — 局"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "生产级 Kotlin ConcatAdapter 拼装与 StableIdMode 选型",
    "url": "pages/01-architecture-components.html#sec-1-3-kotlin-demo",
    "text": "KotlinHomeFeedAssembly.kt — 电商首页多业务模块 ConcatAdapter 拼装 复制 // 方案 A：异构业务模块快速拼装（彼此不共享 ViewHolder，隔离防撞车） val isolatedConfig = ConcatAdapter.Config.Builder() .setIsolateViewTypes(true) .setStableIdMode(ConcatAdapter.Config.StableIdMode.NO_STABLE_IDS) .build() // 方案 B：跨子 Adapter / 跨 Tab 共享 RecycledViewPool（强约定使用 R.layout.xxx"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "1.4 SnapHelper 居中吸附源码剖析与自定义左对齐实战",
    "url": "pages/01-architecture-components.html#sec-1-4",
    "text": "1.4 SnapHelper 居中吸附源码剖析与自定义左对齐实战 无论是横向卡片画廊、日历滚轮还是类似抖音的全屏上下翻页（ViewPager2 底层正是 RecyclerView + LinearLayoutManager + PagerSnapHelper），核心吸附能力都由 SnapHelper 提供。最精妙之处在于它完全没有继承或侵入 RecyclerView，仅靠挂载两个标准监听器便无缝接管了所有滚动终点。 双路径吸附源码机制：OnFlingListener + OnScrollListener 执行 snapHelper.attachToRecyclerView(recyclerView) 后，SnapHelper 建立起两条互补的对齐通道： 惯性抛滑路径（快速甩手 Fling）：手指快速滑动松手后，RecyclerView.fling() 会优先询问 mOnFlingListener.onFling(vx, vy)。SnapHelper 判断速度超过 minFlingVelocity 后截获该事件，调用 findTargetSnapPosition(lm, vx, vy) 预测目标索引，创建 LinearSmoothScroller 并启动 layoutManager.s"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "双路径吸附源码机制：OnFlingListener + OnScrollListener",
    "url": "pages/01-architecture-components.html#sec-1-4-source",
    "text": "执行 snapHelper.attachToRecyclerView(recyclerView) 后，SnapHelper 建立起两条互补的对齐通道： 惯性抛滑路径（快速甩手 Fling）：手指快速滑动松手后，RecyclerView.fling() 会优先询问 mOnFlingListener.onFling(vx, vy)。SnapHelper 判断速度超过 minFlingVelocity 后截获该事件，调用 findTargetSnapPosition(lm, vx, vy) 预测目标索引，创建 LinearSmoothScroller 并启动 layoutManager.startSmoothScroll()；当目标 Vi"
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "LinearSnapHelper vs PagerSnapHelper 核心差异",
    "url": "pages/01-architecture-components.html#sec-1-4-linear-vs-pager",
    "text": "LinearSnapHelper：在 findTargetSnapPosition() 中先通过 OverScroller 算出惯性能滑行的总像素距离，再除以平均单 Item 宽度得出跨越的格数 deltaJump —— 因此大力一甩可以一次跨越多张卡片再居中吸附，适合横向多图画廊。 PagerSnapHelper：忽略 Fling 力度大小，只看滑动方向（正/负），强制目标索引最多 ±1 页（且覆写 calculateTimeForScrolling 将最大翻页时长封顶在 100ms，手感清脆利落），专为整屏翻页设计。 实战：手写左对齐 StartSnapHelper（电商横滑楼层高频需求） 官方自带的两种 SnapHelper "
  },
  {
    "module": "第 01 章 · 五大组件与拼装",
    "title": "实战：手写左对齐 StartSnapHelper（电商横滑楼层高频需求）",
    "url": "pages/01-architecture-components.html#sec-1-4-start-snap",
    "text": "官方自带的两种 SnapHelper 都只支持居中对齐。业务中更常见的是“每张卡片左边缘吸附到容器 paddingStart”，且当滑到最后一张完全露出时不强制往回拉扯。基于 OrientationHelper 仅需 45 行 Kotlin 即可优雅实现： KotlinStartSnapHelper.kt — 生产级左对齐横向吸附（兼容 Decoration 与末项贴右） 复制 class StartSnapHelper : LinearSnapHelper() { private var horizontalHelper: OrientationHelper? = null override fun calculateDistan"
  },
  {
    "module": "第 02 章 · DiffUtil与Payload",
    "title": "2.1 DiffUtil Myers 差分算法原理与源码推演",
    "url": "pages/02-diffutil-listadapter-payload.html#sec-2-1",
    "text": "2.1 DiffUtil Myers 差分算法原理与源码推演 在现代声明式数据流（MVI / MVVM + StateFlow）驱动下，ViewModel 每次吐给 UI 层的都是一份全新的不可变 List&lt;UiModel&gt;。如果直接暴力调 notifyDataSetChanged()，不仅会丢失增删改动画，还会瞬间击穿四级缓存（详见第 7 章）。DiffUtil 解决的核心数学问题是：给定旧列表 $A$（长度 $N$）与新列表 $B$（长度 $M$），如何以最小代价计算出将其转换的最短编辑脚本（Shortest Edit Script, SES）？ 传统最长公共子序列（LCS）动态规划需要填充 $N \\times M$ 的二维表，时间与空间复杂度高达 $O(N \\times M)$；对于 2000 条数据就需要 400 万次比较。AndroidX DiffUtil 采用了与 git diff 同源的经典算法——Eugene W. Myers 线性空间双向差分算法，把复杂度降至 $O((N + M) + D^2)$（其中 $D$ 为实际发生增删的元素总数；绝大多数 UI 刷新 $D$ 极小，因此近似 $O(N)$ 线性！）。 Myers 编辑图：旧列表 [A, B, C,"
  },
  {
    "module": "第 02 章 · DiffUtil与Payload",
    "title": "DiffUtil.java 核心分治骨架源码精读",
    "url": "pages/02-diffutil-listadapter-payload.html#sec-2-1-source",
    "text": "AndroidX DiffUtil 之所以内存极低，是因为它采用了 Myers 论文里的分治线性空间变体（Divide-and-Conquer Linear Space）：不是把整个搜索历史存进二维表，而是用栈 rangeStack 不断找中点对角线 Snake，把大矩形一分为二递归求解： Javaandroidx.recyclerview.widget.DiffUtil.java — calculateDiff() 分治主循环 复制 @NonNull public static DiffResult calculateDiff(@NonNull Callback cb, boolean detectMoves) { final i"
  },
  {
    "module": "第 02 章 · DiffUtil与Payload",
    "title": "2.2 AsyncListDiffer 后台线程切换与防并发竞态源码",
    "url": "pages/02-diffutil-listadapter-payload.html#sec-2-2",
    "text": "2.2 AsyncListDiffer 后台线程切换与防并发竞态源码 虽然 Myers 算法极快，但当列表规模达到 500~2000 条或发生大幅排序变化时，单次 calculateDiff() 依然可能消耗 15~60ms——在 120Hz（8.33ms/帧）屏幕上直接构成严重掉帧！因此 ListAdapter 底层全权委托给 AsyncListDiffer，把耗时的差分运算搬到后台线程池，只把最终轻量的 dispatchUpdatesTo() 切回主线程。 核心亮点：mMaxScheduledGeneration 乐观锁防乱序覆盖 思考一个真实线上场景：用户连续快速输入搜索关键字，第 1ms 提交了包含 1000 条数据的 listA（后台需算 40ms），第 5ms 又提交了只有 3 条数据的 listB（后台仅算 1ms）。listB 先算完并刷新了 UI，35ms 后 listA 才慢悠悠算完——如果不加控制，旧的 listA 就会把最新的 listB 覆盖掉！看 AsyncListDiffer.submitList() 是如何用区区一个自增版本号 runGeneration 优雅化解的： Javaandroidx.recyclerview.widget.AsyncList"
  },
  {
    "module": "第 02 章 · DiffUtil与Payload",
    "title": "核心亮点：mMaxScheduledGeneration 乐观锁防乱序覆盖",
    "url": "pages/02-diffutil-listadapter-payload.html#sec-2-2-generation",
    "text": "思考一个真实线上场景：用户连续快速输入搜索关键字，第 1ms 提交了包含 1000 条数据的 listA（后台需算 40ms），第 5ms 又提交了只有 3 条数据的 listB（后台仅算 1ms）。listB 先算完并刷新了 UI，35ms 后 listA 才慢悠悠算完——如果不加控制，旧的 listA 就会把最新的 listB 覆盖掉！看 AsyncListDiffer.submitList() 是如何用区区一个自增版本号 runGeneration 优雅化解的： Javaandroidx.recyclerview.widget.AsyncListDiffer.java — 后台线程切换与 Generation 防竞态 复制 p"
  },
  {
    "module": "第 02 章 · DiffUtil与Payload",
    "title": "2.3 areItemsTheSame / areContentsTheSame 与 Payload 局部无闪烁刷新实战",
    "url": "pages/02-diffutil-listadapter-payload.html#sec-2-3",
    "text": "2.3 areItemsTheSame / areContentsTheSame 与 Payload 局部无闪烁刷新实战 正确实现 DiffUtil.ItemCallback 的三个方法，是达成“零闪烁 + 零多余绑定 + 零图片重载”的关键。它们之间存在严格的短路调用链： 第一关：areItemsTheSame(oldItem, newItem) —— 判断二者是否代表同一个业务实体（通常比对唯一主键 oldItem.id == newItem.id）。若返回 false，直接视为“删旧增新”，绝不会再调用后面两个方法。 第二关：areContentsTheSame(oldItem, newItem) —— 仅当第一关返回 true 时调用，判断展示给用户的 UI 字段是否完全一致（不可变 data class 直接 oldItem == newItem 即可，切忌把不参与 UI 渲染的调试时间戳放进参与 equals 的属性中）。若返回 true，表示该卡片纹丝不动，零回调、零刷新。 第三关：getChangePayload(oldItem, newItem) —— 仅当第一关 true 且第二关 false 时调用！返回一个非空增量载荷对象（如只包含新点赞数的 FeedPayl"
  },
  {
    "module": "第 02 章 · DiffUtil与Payload",
    "title": "完整生产级 Kotlin 实战：强类型 Payload + 多帧累积消费",
    "url": "pages/02-diffutil-listadapter-payload.html#sec-2-3-code",
    "text": "KotlinFeedListAdapter.kt — ListAdapter + DiffUtil + 强类型 Payload 局部无闪烁标准模板 复制 package com.example.feed.ui import android.view.LayoutInflater import android.view.ViewGroup import androidx.recyclerview.widget.DiffUtil import androidx.recyclerview.widget.ListAdapter import androidx.recyclerview.widget.RecyclerView import c"
  },
  {
    "module": "第 02 章 · DiffUtil与Payload",
    "title": "2.4 超长列表差分调优与 AsyncDifferConfig 协程定制",
    "url": "pages/02-diffutil-listadapter-payload.html#sec-2-4",
    "text": "2.4 超长列表差分调优与 AsyncDifferConfig 协程定制 当业务场景涉及上千条金融行情、IM 消息或离线文件列表时，除了使用 ListAdapter，还应掌握以下两项高阶调优手段： 按需关闭 detectMoves：ListAdapter 内部默认 detectMoves = true。如果你的列表超过 1000 条且业务形态主要是“尾部追加分页 / 顶部插新 / 单条状态变化”，几乎不发生大范围跨位重排，手动在 Dispatchers.Default 协程中调用 DiffUtil.calculateDiff(cb, detectMoves = false)，可彻底规避 findMatchingItem() 的 $O(D^2)$ 二次扫描开销，实测千条乱序变更耗时可下降 60% 以上。 自定义 AsyncDifferConfig 统一复用协程线程池：AsyncDifferConfig.Builder 默认内部新建一个全局静态 2 线程 Executors.newFixedThreadPool(2)。如果你的 App 已经使用 Kotlin Coroutines Dispatchers.Default 管理 CPU 密集型计算，可以直接把 Dispatchers.Def"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "3.1 onMeasure / onLayout 与 AutoMeasure 自动测量机制",
    "url": "pages/03-three-step-layout-fill.html#sec-3-1",
    "text": "3.1 onMeasure / onLayout 与 AutoMeasure 自动测量机制 绝大多数 Android 自定义 ViewGroup 都遵循严格的二段式节奏：onMeasure() 只负责递归测量子 View 算出自身宽高，onLayout() 才负责摆放子 View。但 RecyclerView 遇到了一个鸡生蛋的悖论：它的子 View 是按需创建（Lazy Create）的——如果开发者在 XML 里把 RecyclerView 设为 wrap_content，它必须先跑一遍子项创建与排版，才能知道所有子项加起来究竟有多高！ 为了同时兼顾 match_parent（精确尺寸，MeasureSpec.EXACTLY）的极致速度与 wrap_content（AT_MOST / UNSPECIFIED）的自适应需求，AndroidX RecyclerView 设计了 AutoMeasure 自动测量机制与 mState.mLayoutStep 三态接力状态机，巧妙地把原本属于 onLayout 的前两步（Step 1 &amp; Step 2）按需前移至 onMeasure 中执行。 onMeasure() 双分支源码深度剖析 Javaandroidx.recyclervi"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "onMeasure() 双分支源码深度剖析",
    "url": "pages/03-three-step-layout-fill.html#sec-3-1-measure-source",
    "text": "Javaandroidx.recyclerview.widget.RecyclerView.onMeasure() — 精确尺寸快路径 vs AutoMeasure 慢路径 复制 @Override protected void onMeasure(int widthSpec, int heightSpec) { if (mLayout == null) { defaultOnMeasure(widthSpec, heightSpec); return; } // LinearLayoutManager / GridLayoutManager / StaggeredGridLayoutManager 默认均为 true if (mL"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "onLayout() 与 dispatchLayout() 状态机接力",
    "url": "pages/03-three-step-layout-fill.html#sec-3-1-dispatch-layout",
    "text": "随后系统进入 onLayout() 并调用 dispatchLayout()。借助 mState.mLayoutStep（STEP_START = 1、STEP_LAYOUT = 2、STEP_ANIMATIONS = 4）三态流转，RecyclerView 精确承接 onMeasure() 的进度，避免无谓重复排版： JavaRecyclerView.dispatchLayout() — 三步布局状态机无缝接力 复制 void dispatchLayout() { if (mAdapter == null || mLayout == null) return; mState.mIsMeasuring = false; if (mS"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "3.2 dispatchLayoutStep1 / 2 / 3 预测性动画三步布局深潜",
    "url": "pages/03-three-step-layout-fill.html#sec-3-2",
    "text": "3.2 dispatchLayoutStep1 / 2 / 3 预测性动画三步布局深潜 设想这样一个交互：屏幕当前展示 Item 0, 1, 2, 3，用户点击删除了 Item 1。肉眼期望的丝滑效果是：Item 1 原地淡出，Item 2, 3 平滑上移，同时原本躲在屏幕底部的 Item 4 从屏幕底部边缘优雅向上滑入，而不是在 Item 3 原位置凭空突兀淡入。 这就是 RecyclerView 极具匠心的 Predictive Item Animations（预测性动画）：它把一次布局拆成三步——Step 1（Pre-Layout 预布局）用旧数据集（保留被删项占位，同时多向屏幕下方预排即将滚入的 Item 4）算出每个 ViewHolder 的动画起点坐标；Step 2（Post-Layout 真实布局）应用新数据集算出动画终点坐标；Step 3 借助 ViewInfoStore 比对两份快照，自动生成精准的 Disappear / Appear / Move / Change 动画！ mState.mLayoutStep 跃迁： STEP_START (1) STEP_LAYOUT (2) STEP_ANIMATIONS (4) 重置为 1 Step 1 · Pre-Lay"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "三步布局核心源码逐段精注",
    "url": "pages/03-three-step-layout-fill.html#sec-3-2-step123-code",
    "text": "JavaRecyclerView.java — dispatchLayoutStep1 / Step2 / Step3 核心逻辑精简版 复制 // ==================== STEP 1：预布局（收集起点快照） ==================== private void dispatchLayoutStep1() { mState.assertLayoutStep(State.STEP_START); mViewInfoStore.clear(); // 1. 预处理 AdapterHelper 队列，确定 mRunSimpleAnimations 与 mRunPredictiveAnimations pro"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "3.3 LinearLayoutManager.fill() 锚点定位与按需填充/回收循环",
    "url": "pages/03-three-step-layout-fill.html#sec-3-3",
    "text": "3.3 LinearLayoutManager.fill() 锚点定位与按需填充/回收循环 LinearLayoutManager 是 Android 最经典的列表布局引擎。无论是初次渲染 onLayoutChildren() 还是手指拖动触发 scrollBy()，底层全都围绕两个核心数据结构精密运转：AnchorInfo（锚点） 与 LayoutState（填充游标与像素预算）。 4 步锚点排版法：为什么局部刷新后列表不会跳回顶部？ 确定锚点（updateAnchorInfoForLayout）：优先级从高到低依次为：① 外部挂起的显式滚动目标（mPendingScrollPosition，如调用了 scrollToPositionWithOffset）；② 从当前屏幕可见子 View 中挑出一个未删除的参考项（正向布局优先取最贴近顶部的可见项，反向取底部），记住其 mPosition 和像素坐标 mCoordinate；③ 首次初始化默认落在 position = 0, coordinate = paddingTop。 全员屏内暂存（detachAndScrapAttachedViews(recycler)）：把屏幕上现有所有子 View 临时从 ViewGroup 轻量级剥离"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "4 步锚点排版法：为什么局部刷新后列表不会跳回顶部？",
    "url": "pages/03-three-step-layout-fill.html#sec-3-3-anchor",
    "text": "确定锚点（updateAnchorInfoForLayout）：优先级从高到低依次为：① 外部挂起的显式滚动目标（mPendingScrollPosition，如调用了 scrollToPositionWithOffset）；② 从当前屏幕可见子 View 中挑出一个未删除的参考项（正向布局优先取最贴近顶部的可见项，反向取底部），记住其 mPosition 和像素坐标 mCoordinate；③ 首次初始化默认落在 position = 0, coordinate = paddingTop。 全员屏内暂存（detachAndScrapAttachedViews(recycler)）：把屏幕上现有所有子 View 临时从 ViewGr"
  },
  {
    "module": "第 03 章 · 三步布局与填充",
    "title": "fill() 与 layoutChunk() 核心源码解读",
    "url": "pages/03-three-step-layout-fill.html#sec-3-3-fill-source",
    "text": "Javaandroidx.recyclerview.widget.LinearLayoutManager.java — fill() 与 layoutChunk() 复制 int fill(RecyclerView.Recycler recycler, LayoutState layoutState, RecyclerView.State state, boolean stopOnFocusable) { final int start = layoutState.mAvailable; if (layoutState.mScrollingOffset != LayoutState.SCROLLING_OFFSET_NaN) { i"
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "4.1 四级缓存架构全景与设计哲学",
    "url": "pages/04-four-level-cache.html#sec-4-1",
    "text": "4.1 四级缓存架构全景与设计哲学 RecyclerView 之所以能在 120Hz（每帧仅 8.33ms 预算）高刷屏上丝滑滚动数万条复杂图文卡片，其绝对心脏就是内部类 RecyclerView.Recycler 维护的四级缓存复用状态机。不同于 ListView 简陋的“活跃池 + 废弃池”两级裸 View 缓存，RecyclerView 将“布局期间原位暂存（L1）”、“刚滑出屏幕的免重绑热缓存（L2）”、“业务自定义扩展缓存（L3）”和“跨 position / 跨列表共享的冷对象池（L4）”彻底分层，针对每一种滑动与刷新场景做到了极致的 CPU 与内存平衡。 获取路径：tryGetViewHolderForPositionByDeadline(position, dryRun, deadlineNs) L1 级 Scrap 屏幕内临时暂存（mChangedScrap / mAttachedScrap） • 查找键：position / itemId（仅在 onLayout 期间存在） • 容量：无上限（等于可见项数） ✓ 命中极速返回：免 onCreate，mAttachedScrap 免 onBind（mChangedScrap 仅 Pre-Layout） L2 --> "
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "四级缓存核心属性对比总览表",
    "url": "pages/04-four-level-cache.html#sec-4-1-overview-table",
    "text": "缓存层级 核心字段与数据结构 默认容量 查找维度 命中后是否 rebind 核心存在意义 L1 · Scrap mAttachedScrap (ArrayList)mChangedScrap (ArrayList) 无固定上限（等于屏内子 View 数） position / itemId mAttachedScrap 否；mChangedScrap 仅预布局占位 onLayoutChildren() 重新排版时避免把本来就在屏幕上的 View 销毁重建或重绑 L2 · Cache mCachedViews (ArrayList) 2（DEFAULT_CACHE_SIZE，GapWorker 预取时会动态临时增大） 精确 posit"
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "4.2 Scrap vs Recycle 本质区别：detachAndScrapAttachedViews 剖析",
    "url": "pages/04-four-level-cache.html#sec-4-2",
    "text": "4.2 Scrap vs Recycle 本质区别：detachAndScrapAttachedViews 剖析 源码面试与线上排障中最容易混淆的一对概念就是 Scrap（暂存剥离） 与 Recycle（离屏回收）。它们发生的时机、底层 View 操作与 ViewHolder 状态截然不同： Scrap（面向“仍在屏幕内、只是本帧要重新排版”的 View）：仅发生在 LayoutManager.onLayoutChildren() 开头（例如局部增删改、requestLayout）。调用 detachAndScrapAttachedViews(recycler) 时，视图只做极其轻量的 detachViewFromParent()（不走 onViewDetachedFromWindow），然后由 recycler.scrapView(view) 放进 L1。几微秒后的 fill() 循环立即按原 position 将其取回并 attachViewToParent()，零创建、零重绑、零重走 Attach 回调！ Recycle（面向“已经彻底滑出视口或残余无用”的 View）：发生在滑动 scrollBy() → recycleByLayoutState()，或 Step 3 末尾清"
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "4.3 逐行深潜 tryGetViewHolderForPositionByDeadline() 完整查询源码",
    "url": "pages/04-four-level-cache.html#sec-4-3",
    "text": "4.3 逐行深潜 tryGetViewHolderForPositionByDeadline() 完整查询源码 无论是 LinearLayoutManager.layoutChunk() 正常铺屏，还是 GapWorker 跨帧预取，索要一个 position 对应的 ViewHolder 最终都会收敛到 RecyclerView.Recycler.tryGetViewHolderForPositionByDeadline()。这 150 行 Java 源码堪称 Android UI 框架的巅峰之作： Javaandroidx.recyclerview.widget.RecyclerView.Recycler — 四级缓存 6 步查询与绑定源码精注 复制 @Nullable ViewHolder tryGetViewHolderForPositionByDeadline(int position, boolean dryRun, long deadlineNs) { if (position &lt; 0 || position &gt;= mState.getItemCount()) { throw new IndexOutOfBoundsException(\"Invalid it"
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "4.4 回收链路 recycleViewHolderInternal() 与交互式四级缓存模拟器",
    "url": "pages/04-four-level-cache.html#sec-4-4",
    "text": "4.4 回收链路 recycleViewHolderInternal() 与交互式四级缓存模拟器 当一个子 View 滑出视口或不再被需要时，recycleViewHolderInternal(ViewHolder holder) 精准裁定它是留在昂贵但免重绑的 L2 热缓存（mCachedViews），还是清洗后降级进 L4 共享池（RecycledViewPool），抑或被直接丢弃给 GC。 recycleViewHolderInternal() 核心源码与 FIFO 淘汰 JavaRecyclerView.Recycler.recycleViewHolderInternal() — L2 准入门槛、FIFO 淘汰与 L4 降级 复制 void recycleViewHolderInternal(ViewHolder holder) { if (holder.isScrap() || holder.itemView.getParent() != null) { throw new IllegalArgumentException(\"Scrapped or attached views may not be recycled.\"); } if (holder.isTmpDetach"
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "recycleViewHolderInternal() 核心源码与 FIFO 淘汰",
    "url": "pages/04-four-level-cache.html#sec-4-4-recycle-source",
    "text": "JavaRecyclerView.Recycler.recycleViewHolderInternal() — L2 准入门槛、FIFO 淘汰与 L4 降级 复制 void recycleViewHolderInternal(ViewHolder holder) { if (holder.isScrap() || holder.itemView.getParent() != null) { throw new IllegalArgumentException(\"Scrapped or attached views may not be recycled.\"); } if (holder.isTmpDetached()) { thro"
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "ViewHolder 核心位标志（Flags）状态机速查",
    "url": "pages/04-four-level-cache.html#sec-4-4-flags",
    "text": "标志位 / 字段 含义与打标时机 对四级缓存复用的直接影响 FLAG_BOUND 该 ViewHolder 已成功绑定有效位置的数据 L1/L2 命中时若包含此位且无脏标记，彻底跳过 onBindViewHolder() FLAG_UPDATE 调用了 notifyItemChanged()，数据需局部/全量重绑 回收时无法进 L2（直入 L4）；下次展示必须重走 onBindViewHolder FLAG_INVALID 调用了 notifyDataSetChanged()，数据与位置全部作废 回收时跳过 L2 直入 L4；且若未开启 hasStableIds，L1/L2 全部失效 FLAG_REMOVED 对应 Item 已被删"
  },
  {
    "module": "第 04 章 · 四级缓存内核",
    "title": "⚡ 交互实验台：四级缓存查询命中与回收模拟器",
    "url": "pages/04-four-level-cache.html#sec-4-4-simulator",
    "text": "在下方切换真实业务运行场景，动态调整 mCachedViews 容量、RecycledViewPool 单类型上限、hasStableIds 与 GapWorker 开关，实时推演 tryGetViewHolderForPositionByDeadline() 的命中层级、回调次数与 120Hz 单帧预算占比： ⚡ RecyclerView 四级缓存命中链路模拟器 模拟 tryGetViewHolderForPositionByDeadline() 模拟运行场景 1. 初次首屏冷启动加载 2. 滑出 1 项后立即反向微滑回看 3. 持续高速向下 Fling 滚动新内容 4. 局部刷新 notifyItemChanged(pos, p"
  },
  {
    "module": "第 05 章 · 装饰器与拖拽",
    "title": "5.1 ItemDecoration 三大回调执行时机与渲染图层管线",
    "url": "pages/05-decoration-touchhelper.html#sec-5-1",
    "text": "5.1 ItemDecoration 三大回调执行时机与渲染图层管线 ItemDecoration 是 RecyclerView 插件化设计中最具代表性的“装饰器模式”典范。在不需要污染任何 Item XML 布局、不破坏 Adapter 位置索引的前提下，它精准切入了 RecyclerView 的测量（Measure）、背景层绘制（Draw Under）和前景浮层绘制（Draw Over）三个关键时间点，并支持同时挂载多个装饰器按添加顺序串联叠加。 单帧渲染管线中的 ItemDecoration 精确切入点 ① 测量期：LayoutManager.measureChildWithMargins() → getItemDecorInsetsForChild(child) 遍历所有 Decoration 累加 getItemOffsets() 存入 mDecorInsets ② 底层绘制：RecyclerView.onDraw(canvas) → 遍历调用每个 Decoration.onDraw(c, this, mState)（绘制在所有子 Item 下层！） ③ 子视图绘制：ViewGroup.dispatchDraw(canvas) — 绘制所有可见 Item ViewHolde"
  },
  {
    "module": "第 05 章 · 装饰器与拖拽",
    "title": "mDecorInsets 缓存真相与 invalidateItemDecorations()",
    "url": "pages/05-decoration-touchhelper.html#sec-5-1-insets-cache",
    "text": "为了避免每次滚动测量都重复回调所有 ItemDecoration.getItemOffsets()，RecyclerView 在每个子项的 RecyclerView.LayoutParams 中维护了两个关键字段：final Rect mDecorInsets 与 boolean mInsetsDirty = true。只有当 mInsetsDirty == true 时，getItemDecorInsetsForChild(child) 才会重新遍历装饰器链计算并回写缓存。 ⚠️ 经典错位陷阱：局部插入/删除首尾项后必须刷新 Insets 假如你的装饰器规则是“第 0 项 outRect.top = 16dp，其余项 outRec"
  },
  {
    "module": "第 05 章 · 装饰器与拖拽",
    "title": "5.2 实战：零分配吸顶分组 StickyHeaderDecoration 与网格均分间距",
    "url": "pages/05-decoration-touchhelper.html#sec-5-2",
    "text": "5.2 实战：零分配吸顶分组 StickyHeaderDecoration 与网格均分间距 零对象分配的吸顶分组头（含顶推挤压动效与 ItemAnimator 同步） 下面这份生产级 Kotlin StickyHeaderDecoration 完整整合了三大回调：① getItemOffsets 仅为每组首项顶部撑开 headerHeightPx；② onDraw 绘制随列表滚动的普通组头，并叠加 child.translationY 确保与增删动画同步不脱节；③ onDrawOver 绘制顶部吸顶浮层，当下一组标题靠近时自动向上平滑顶推挤压（Push-Up），且全程复用 Paint 与 FontMetrics 实现 120Hz 零内存分配： KotlinStickyHeaderDecoration.kt — 生产级吸顶分组与顶推挤压装饰器 复制 package com.example.feed.widget import android.graphics.Canvas import android.graphics.Color import android.graphics.Paint import android.graphics.Rect import android.view"
  },
  {
    "module": "第 05 章 · 装饰器与拖拽",
    "title": "零对象分配的吸顶分组头（含顶推挤压动效与 ItemAnimator 同步）",
    "url": "pages/05-decoration-touchhelper.html#sec-5-2-sticky",
    "text": "下面这份生产级 Kotlin StickyHeaderDecoration 完整整合了三大回调：① getItemOffsets 仅为每组首项顶部撑开 headerHeightPx；② onDraw 绘制随列表滚动的普通组头，并叠加 child.translationY 确保与增删动画同步不脱节；③ onDrawOver 绘制顶部吸顶浮层，当下一组标题靠近时自动向上平滑顶推挤压（Push-Up），且全程复用 Paint 与 FontMetrics 实现 120Hz 零内存分配： KotlinStickyHeaderDecoration.kt — 生产级吸顶分组与顶推挤压装饰器 复制 package com.example.feed."
  },
  {
    "module": "第 05 章 · 装饰器与拖拽",
    "title": "网格等宽均分间距公式（终结 GridLayoutManager 列宽不等痛点）",
    "url": "pages/05-decoration-touchhelper.html#sec-5-2-grid-spacing",
    "text": "给 3 列网格加间距时，新手常写“第 0/1 列 outRect.right = 12dp，第 2 列 0”——结果第 2 列卡片比前两列凭空宽了 12dp！原因在于 GridLayoutManager 是先均分总宽度，再从每一列格子内扣除 outRect.left + outRect.right。因此要保证每列卡片内容宽度严格相等，必须让每一列的 left + right 总和恒定： KotlinGridSpacingDecoration.kt — 数学严格等宽的多列网格间距装饰器 复制 class GridSpacingDecoration( private val spanCount: Int, private val spa"
  },
  {
    "module": "第 05 章 · 装饰器与拖拽",
    "title": "5.3 ItemTouchHelper 源码驱动原理与拖拽排序 / 侧滑删除实战",
    "url": "pages/05-decoration-touchhelper.html#sec-5-3",
    "text": "5.3 ItemTouchHelper 源码驱动原理与拖拽排序 / 侧滑删除实战 ItemTouchHelper 是官方提供的列表手势交互引擎，能以极低成本为列表赋予长按拖拽排序（Drag &amp; Drop）和左右侧滑删除（Swipe to Dismiss）能力。翻开 ItemTouchHelper.attachToRecyclerView() 源码，你会惊叹它竟然直接复用了 RecyclerView 已有的三大扩展接口，零侵入内核： addOnItemTouchListener(mOnItemTouchListener)：在事件分发最前端截获手指触摸轨迹，通过 GestureDetectorCompat 识别长按或水平滑动阈值，锁定当前被拖拽/侧滑的目标 ViewHolder。 extends RecyclerView.ItemDecoration：ItemTouchHelper 自己本身就是一个 ItemDecoration！在 onDraw() / onDrawOver() 中逐帧更新目标卡片的 translationX / translationY（与 ItemTouchUIUtil 联动提升 elevation 阴影），并计算与周围卡片的重叠面积，越过阈值时回调 Cal"
  },
  {
    "module": "第 05 章 · 装饰器与拖拽",
    "title": "完整生产级实战：手柄拖拽排序 + 红色底槽侧滑删除",
    "url": "pages/05-decoration-touchhelper.html#sec-5-3-callback-code",
    "text": "实际产品中，拖拽排序往往不仅支持长按，还要求按住右侧“三横线拖拽手柄（Drag Handle）”即时零延迟起拖，同时侧滑时卡片底层平滑露出红色删除背景与图标： KotlinTaskTouchCallback.kt — 生产级拖拽排序、即时手柄起拖与红色底槽侧滑删除 复制 package com.example.task.ui import android.graphics.Canvas import android.graphics.Color import android.graphics.drawable.ColorDrawable import android.graphics.drawable.Drawable import"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "6.1 触摸滑动引擎：onTouchEvent → scrollByInternal → ViewFlinger",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-1",
    "text": "6.1 触摸滑动引擎：onTouchEvent → scrollByInternal → ViewFlinger 用户手指在屏幕上一划，背后驱动着 Android UI 体系中最精密的物理与渲染闭环之一：onInterceptTouchEvent() 判定超越 mTouchSlop 接管事件 → onTouchEvent() 采集位移并交给 VelocityTracker 测算速度 → scrollByInternal() 融合嵌套滑动协议将剩余像素下发 scrollStep()（交由 LayoutManager.scrollVerticallyBy / scrollHorizontallyBy 触发平移与 fill() 填充回收）→ 手指抬起（ACTION_UP）瞬间把初速度移交内部类 ViewFlinger，借助 OverScroller 与 Choreographer 驱动五次缓出（Quintic）惯性减速滑行。 scrollByInternal() 与 ViewFlinger.run() 核心源码剖析 Javaandroidx.recyclerview.widget.RecyclerView — scrollByInternal() 与 ViewFlinger.run() 复"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "scrollByInternal() 与 ViewFlinger.run() 核心源码剖析",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-1-scroll-chain",
    "text": "Javaandroidx.recyclerview.widget.RecyclerView — scrollByInternal() 与 ViewFlinger.run() 复制 // ==================== 1. 跟手滑动中枢：scrollByInternal ==================== boolean scrollByInternal(int x, int y, MotionEvent ev, int type) { int unconsumedX = 0, unconsumedY = 0; int consumedX = 0, consumedY = 0; // 滚动前先消费挂起的 Adapte"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "6.2 GapWorker 跨帧 VSYNC 空闲预取机制源码深潜",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-2",
    "text": "6.2 GapWorker 跨帧 VSYNC 空闲预取机制源码深潜 自 Android 5.0（API 21）引入独立的 RenderThread（渲染线程）以来，一帧的渲染流水线被切分为异步两半：前半段由 UI 主线程执行 Input → Animation → Measure/Layout/Draw（录制 DisplayList），随后通过 syncAndDrawFrame 交棒给 RenderThread 去调用 GPU 光栅化并合成上屏。在 RenderThread 忙碌的这 3~5ms 窗口里，UI 主线程其实是完全空闲发呆的！ GapWorker（间隙工）的设计思想堪称神来之笔：当本帧滚动完毕、UI 主线程刚把 DisplayList 甩给 RenderThread 后，GapWorker 立即抢占主线程空闲窗口，提前把下一帧即将露头的 ViewHolder 完成 createViewHolder + onBindViewHolder 并落盘到 L2 mCachedViews。于是下一帧 VSYNC 到来时，LinearLayoutManager.fill() 直接从 L2 秒取即用，把 5ms 的 XML Inflate 尖刺彻底移出关键帧路径！ 无 GapWorker"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "GapWorker 核心调度四部曲源码剖析",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-2-gapworker-source",
    "text": "UI 主线程通过 ThreadLocal&lt;GapWorker&gt; 持有一个全局 GapWorker 实例，统一调度页面上所有已 attach 的 RecyclerView。执行链路严丝合缝： 登记触发（postFromTraversal）：记录本次滚动方向向量 (dx, dy)，并 view.post(this) 到主线程消息队列——确保它在当前帧 doTraversal() 把渲染任务提交给 RenderThread 后的第一时间立即开跑。 测算截止红线（run()）：扫描所有可见 RV 获取最近一次绘制时间 latestFrameVsyncMs，加上一帧物理周期 mFrameIntervalNs（120Hz 约为 8."
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "6.3 嵌套横向 RecyclerView 必配 initialPrefetchItemCount 源码原理",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-3",
    "text": "6.3 嵌套横向 RecyclerView 必配 initialPrefetchItemCount 源码原理 在应用商店、视频首页、电商大促会场中，最经典的结构莫过于纵向 RecyclerView 嵌套横向 RecyclerView（一排横滑卡片楼层）。未做调优时，每当上下滚动到一个新的横向楼层刚露头 1 像素，帧率曲线上往往会赫然出现一根 15~25ms 的红色尖刺！ 源码真相：默认值 2 如何拖垮嵌套楼层？ 第 4 章我们看到：当外层纵向 RV 预创建楼层 ViewHolder 时，tryGetViewHolderForPositionByDeadline() 会自动调用 findNestedRecyclerView(holder.itemView)，将内层横向 RV 登记在 holder.mNestedRecyclerView 弱引用中。 紧接着 GapWorker.flushTaskWithDeadline() 发现该楼层嵌套了内层 RV，便自动触发 prefetchInnerRecyclerViewWithDeadline(innerRv, deadlineNs)，调用内层 LinearLayoutManager.collectInitialPrefetchPosition"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "源码真相：默认值 2 如何拖垮嵌套楼层？",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-3-why-jank",
    "text": "第 4 章我们看到：当外层纵向 RV 预创建楼层 ViewHolder 时，tryGetViewHolderForPositionByDeadline() 会自动调用 findNestedRecyclerView(holder.itemView)，将内层横向 RV 登记在 holder.mNestedRecyclerView 弱引用中。 紧接着 GapWorker.flushTaskWithDeadline() 发现该楼层嵌套了内层 RV，便自动触发 prefetchInnerRecyclerViewWithDeadline(innerRv, deadlineNs)，调用内层 LinearLayoutManager.collectI"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "6.4 NestedScrollingChild3 嵌套滑动协议与手势冲突治理",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-4",
    "text": "6.4 NestedScrollingChild3 嵌套滑动协议与手势冲突治理 RecyclerView 原生实现了 NestedScrollingChild3，使其能与 CoordinatorLayout、AppBarLayout、SwipeRefreshLayout 与 BottomSheetBehavior 丝滑协同。这套协议的精髓可浓缩为九个字：先问父、再自用、余给父。 三阶段协作与 Child3 升级意义 阶段 1：dispatchNestedPreScroll(dx, dy, consumed, offsetInWindow, type) —— 列表自己滚动前先询问父容器是否要消费（例如 AppBarLayout 折叠头部阶段会先吃掉全部 dy 并写进 consumed[1]）。 阶段 2：自身消费（scrollStep） —— 用剩余位移滚动自身列表，记录已消费 consumedY 与未消费 unconsumedY（如已顶到列表边界）。 阶段 3：dispatchNestedScroll(..., int[] consumed) —— Child3 相比 Child2 最大的工程修复是新增了第 7 个输出参数 consumed 数组！在三层嵌套场景（如 Coordina"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "三阶段协作与 Child3 升级意义",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-4-protocol",
    "text": "阶段 1：dispatchNestedPreScroll(dx, dy, consumed, offsetInWindow, type) —— 列表自己滚动前先询问父容器是否要消费（例如 AppBarLayout 折叠头部阶段会先吃掉全部 dy 并写进 consumed[1]）。 阶段 2：自身消费（scrollStep） —— 用剩余位移滚动自身列表，记录已消费 consumedY 与未消费 unconsumedY（如已顶到列表边界）。 阶段 3：dispatchNestedScroll(..., int[] consumed) —— Child3 相比 Child2 最大的工程修复是新增了第 7 个输出参数 consumed 数"
  },
  {
    "module": "第 06 章 · 滚动与跨帧预取",
    "title": "实战：ViewPager2 + 横向子 RecyclerView 精准角度防冲突方案",
    "url": "pages/06-scroll-gapworker-prefetch.html#sec-6-4-conflict",
    "text": "KotlinHorizontalNestedTouchFix.kt — 零侵入 OnItemTouchListener 解决 ViewPager2 横滑冲突 复制 /** * 挂载到 ViewPager2 内部的横向 RecyclerView 上： * - 用户明显横滑且内层在对应方向仍能滚 → 禁止外层 ViewPager2 抢事件； * - 内层已滑到最左/最右边界，或用户以纵向滑动为主 → 立即放行给外层容器！ */ fun RecyclerView.enableSmoothHorizontalNesting() { var startX = 0f var startY = 0f addOnItemTouchListener("
  },
  {
    "module": "第 07 章 · 动画与notify冲击",
    "title": "7.1 DefaultItemAnimator 四阶段动画引擎时间轴与源码剖析",
    "url": "pages/07-animator-notify-cache.html#sec-7-1",
    "text": "7.1 DefaultItemAnimator 四阶段动画引擎时间轴与源码剖析 在第 3 章的 dispatchLayoutStep3() 末尾，ViewInfoStore 已经将本轮数据变化产生的动画指令精准分发进了 DefaultItemAnimator 的四大待执行队列：mPendingRemovals、mPendingMoves、mPendingChanges 与 mPendingAdditions。紧接着下一帧 VSYNC 到来时，runPendingAnimations() 会按严格的四阶段串并行时间轴调度硬件加速的 ViewPropertyAnimator。 t = 0ms (runPendingAnimations) t = 120ms (Remove 结束) t = 370ms (Move/Change 结束) t = 490ms 阶段 1：Remove 淡出 alpha: 1.0 → 0.0 (默认 120ms) 队列：mPendingRemovals 立即开播 阶段 2：Move 位移 (并行) translationX/Y → 0 (默认 250ms) 延迟 = removeDuration；平滑补位 阶段 3：Change 交叉渐变 (并行) oldVH a"
  },
  {
    "module": "第 07 章 · 动画与notify冲击",
    "title": "7.2 源码真相：supportsChangeAnimations = false 如何根治刷新白闪？",
    "url": "pages/07-animator-notify-cache.html#sec-7-2",
    "text": "7.2 源码真相：supportsChangeAnimations = false 如何根治刷新白闪？ 当你调用不带 Payload 的 adapter.notifyItemChanged(pos) 时，用户往往会看到整张卡片（尤其是高清图片或文字）剧烈“白闪”一下。答案藏在 SimpleItemAnimator 与 DefaultItemAnimator 的 canReuseUpdatedViewHolder() 源码里： JavaSimpleItemAnimator.java &amp; DefaultItemAnimator.java — 原地复用判定源码 复制 // SimpleItemAnimator.java： @Override public boolean canReuseUpdatedViewHolder(@NonNull RecyclerView.ViewHolder viewHolder) { // 只有当 supportsChangeAnimations 为 false，才允许无条件原地复用同一个 ViewHolder！ return !mSupportsChangeAnimations || viewHolder.isInvalid(); } // Defa"
  },
  {
    "module": "第 07 章 · 动画与notify冲击",
    "title": "7.3 notifyDataSetChanged() 摧毁四级缓存源码现场与 hasStableIds 救赎",
    "url": "pages/07-animator-notify-cache.html#sec-7-3",
    "text": "7.3 notifyDataSetChanged() 摧毁四级缓存源码现场与 hasStableIds 救赎 为什么资深工程师在 Code Review 看到 adapter.notifyDataSetChanged() 会如临大敌？直接翻开 RecyclerView.processDataSetCompletelyChanged() 与 Recycler.markKnownViewsInvalid() 源码，感受一次“缓存核爆”的全过程： JavaRecyclerView.java — notifyDataSetChanged() 摧毁 L1 与 L2 缓存的源码现场 复制 void processDataSetCompletelyChanged(boolean dispatchItemsChanged) { mDispatchItemsChangedEvent |= dispatchItemsChanged; mDataSetHasChangedAfterLayout = true; markKnownViewsInvalid(); // 关键摧毁步骤！ } void markKnownViewsInvalid() { // 1. 将当前屏幕上所有可见 ViewHolder 统统"
  },
  {
    "module": "第 07 章 · 动画与notify冲击",
    "title": "hasStableIds = true 的止损边界",
    "url": "pages/07-animator-notify-cache.html#sec-7-3-stable-ids",
    "text": "收益（救回 L1/L2，消除重复 Inflate）：开启 setHasStableIds(true) 并确保 getItemId(position) 返回全局稳定唯一 Long ID 后，markKnownViewsInvalid() 不再清空 L2，屏幕内项也被允许进入 L1 mAttachedScrap，在 tryGetViewHolderForPositionByDeadline() Step 2 通过 getScrapOrCachedViewForId() 找回原 ViewHolder，彻底避免了 L4 溢出重建。 边界（无法免 rebind，也无动画）：所有找回的 ViewHolder 依然带有 FLAG_INVALID "
  },
  {
    "module": "第 07 章 · 动画与notify冲击",
    "title": "7.4 交互实验台：notify* 刷新方式对四级缓存冲击对比器",
    "url": "pages/07-animator-notify-cache.html#sec-7-4",
    "text": "7.4 交互实验台：notify* 刷新方式对四级缓存冲击对比器 在下方切换 7 种常见数据刷新 API，自由组合 hasStableIds 与 supportsChangeAnimations 开关，直观验证不同刷新方案对 L1 Scrap、L2 CachedViews 的真实冲击以及视觉白闪风险： 🧭 notify* 局部/全量刷新缓存冲击决策器 源码行为精准推演 调用的刷新方法 adapter.notifyDataSetChanged() adapter.notifyItemChanged(pos)（无 Payload） adapter.notifyItemChanged(pos, payload) adapter.notifyItemInserted(pos) adapter.notifyItemRemoved(pos) adapter.notifyItemMoved(from, to) ListAdapter.submitList(newList) + Payload setHasStableIds 配置 false（默认） true（重写 getItemId 返回唯一 ID） DefaultItemAnimator.supportsChangeAnimations tru"
  },
  {
    "module": "第 08 章 · 共享池与瀑布流",
    "title": "8.1 ViewPager2 多 Tab 共享 RecycledViewPool 架构与实战",
    "url": "pages/08-nested-pool-staggered.html#sec-8-1",
    "text": "8.1 ViewPager2 多 Tab 共享 RecycledViewPool 架构与实战 在资讯、社交与电商 App 中，最常见的首页骨架是 TabLayout + ViewPager2 承载“推荐 / 关注 / 科技 / 财经 / 娱乐”等多个同构 Feed Fragment。默认情况下，每个 Fragment 内的 RecyclerView 都会各自 new RecycledViewPool()：当用户手指一划切到隔壁 Tab 时，新页面必须从零开始 LayoutInflater.inflate() 一整屏 6~8 张复杂卡片，不仅造成切页瞬时掉帧 80~150ms，还让整个 App 的 View 树内存白白膨胀 5 倍！ 宿主 Activity / 父 Fragment（生命周期强绑定：onDestroy 调 sharedPool.clear()） Tab 1：推荐页 Fragment RecyclerView A（独立 L1/L2） recycleChildrenOnDetach = true 滑离可见区时主动吐出空壳入共享池 Tab 2：关注页 (当前激活) RecyclerView B（独立 L1/L2） setRecycledViewPool(shared) 首屏 "
  },
  {
    "module": "第 08 章 · 共享池与瀑布流",
    "title": "生产级共享池封装与容量测算公式",
    "url": "pages/08-nested-pool-staggered.html#sec-8-1-pool-code",
    "text": "给共享池配置 setMaxRecycledViews(viewType, max) 时，切忌保留默认值 5（多 Tab 切换瞬间就溢出了）。实战推荐测算公式：max = 单屏该类型最大同时可见数 × 1.5 ~ 2.0（如单屏最多展示 8 张常规图文卡，则设为 14~16；视频卡单屏最多 3 张，设为 6~8）： KotlinFeedSharedPoolOwner.kt — 绑定宿主生命周期的多 Tab 共享 RecycledViewPool 复制 package com.example.feed.pool import androidx.lifecycle.DefaultLifecycleObserver import andro"
  },
  {
    "module": "第 08 章 · 共享池与瀑布流",
    "title": "8.2 StaggeredGridLayoutManager 瀑布流换位跳动与顶部留白根治",
    "url": "pages/08-nested-pool-staggered.html#sec-8-2",
    "text": "8.2 StaggeredGridLayoutManager 瀑布流换位跳动与顶部留白根治 小红书、电商推荐流标配的双列瀑布流（StaggeredGridLayoutManager）是线上 UI 投诉率最高的布局管理器——典型症状有二：① 上下往返滑动时，卡片突然从左列瞬移跳到右列，整屏鬼畜抖动；② 滑回最顶部时，左列或右列顶部莫名多出一块空白缺口。 源码真相：checkForGaps() 与 GAP_HANDLING_MOVE_ITEMS_BETWEEN_SPANS 打开 StaggeredGridLayoutManager.java，它在内部维护着 Span[] mSpans（每列一个双向队列）和一张记录历史归属列号的 LazySpanLookup 表。默认情况下，mGapStrategy = GAP_HANDLING_MOVE_ITEMS_BETWEEN_SPANS： 当你向下滑到第 50 项再一路快速滑回顶部时，如果之前某个图片卡片在首次测量时高度还不确定（或者删除/插入了某项），回到第 0/1 项时左右两列顶部可能对不齐，出现几像素高度差。 一旦滚动停下（SCROLL_STATE_IDLE），StaggeredGridLayoutManager.onScrollStateC"
  },
  {
    "module": "第 08 章 · 共享池与瀑布流",
    "title": "源码真相：checkForGaps() 与 GAP_HANDLING_MOVE_ITEMS_BETWEEN_SPANS",
    "url": "pages/08-nested-pool-staggered.html#sec-8-2-root-cause",
    "text": "打开 StaggeredGridLayoutManager.java，它在内部维护着 Span[] mSpans（每列一个双向队列）和一张记录历史归属列号的 LazySpanLookup 表。默认情况下，mGapStrategy = GAP_HANDLING_MOVE_ITEMS_BETWEEN_SPANS： 当你向下滑到第 50 项再一路快速滑回顶部时，如果之前某个图片卡片在首次测量时高度还不确定（或者删除/插入了某项），回到第 0/1 项时左右两列顶部可能对不齐，出现几像素高度差。 一旦滚动停下（SCROLL_STATE_IDLE），StaggeredGridLayoutManager.onScrollStateChanged("
  },
  {
    "module": "第 08 章 · 共享池与瀑布流",
    "title": "四步彻底根治方案（小红书/大厂瀑布流标准落地）",
    "url": "pages/08-nested-pool-staggered.html#sec-8-2-fix-code",
    "text": "KotlinWaterfallRecyclerSetup.kt — 瀑布流零跳动、零顶部留白、通栏 Header 完整治理 复制 // 1. 禁用滚动期间的自动跨列重排（从根源消除往返滑动换位鬼畜！） val waterfallLm = StaggeredGridLayoutManager(2, StaggeredGridLayoutManager.VERTICAL).apply { gapStrategy = StaggeredGridLayoutManager.GAP_HANDLING_NONE } recyclerView.layoutManager = waterfallLm // 关闭变更交叉动画，避免点赞刷新时瀑布流卡片"
  },
  {
    "module": "第 08 章 · 共享池与瀑布流",
    "title": "8.3 超大型异构多类型 Feed 架构与嵌套滚位恢复",
    "url": "pages/08-nested-pool-staggered.html#sec-8-3",
    "text": "8.3 超大型异构多类型 Feed 架构与嵌套滚位恢复 当单个 Feed 页面混合了图文卡、短视频卡、广告卡、横向推荐楼层、直播间预览等 15~30 种异构卡片时，把所有逻辑写进一个巨型 Adapter 会迅速腐化成不可维护的“上帝类”。成熟大厂普遍采用 MultiType Delegate（ItemViewDelegate 注册表模式），配合 ListAdapter 实现高内聚、低耦合的插件化扩展： KotlinMultiTypeDelegateAdapter.kt — 基于类型注册表的可扩展异构 Feed 架构 复制 // 1. 统一异构数据契约（每张卡片提供全局唯一 stableKey 供 DiffUtil 识别） interface FeedCardModel { val stableId: String } // 2. 每种卡片独立实现自己的 Delegate（天然支持分模块开发、互不干扰） abstract class ItemViewDelegate&lt;T : FeedCardModel, VH : RecyclerView.ViewHolder&gt;( val viewTypeLayoutRes: Int // 直接以 R.layout.xxx 作为全局 vie"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "9.1 setHasFixedSize(true) 源码生效边界与 wrap_content 截断真相",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-1",
    "text": "9.1 setHasFixedSize(true) 源码生效边界与 wrap_content 截断真相 recyclerView.setHasFixedSize(true) 恐怕是 Android 界被误解最深的优化开关之一——不少开发者以为它能让“列表滑动更快”。打开 RecyclerView.RecyclerViewDataObserver.triggerUpdateProcessor() 源码，真相立现：它对滑动过程没有任何直接加速，它优化的是局部数据增删改（notifyItemInserted / Removed / Changed / Moved）时的布局重算范围！ JavaRecyclerView.RecyclerViewDataObserver.triggerUpdateProcessor() — setHasFixedSize 唯一核心生效点 复制 // 调用 notifyItemInserted / Removed / Changed / Moved 时均收敛到此方法： void triggerUpdateProcessor() { // 【核心分叉】只有当 mHasFixedSize == true 且已 attach 窗口时才走捷径！ if (POST_UPDA"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "9.2 setItemViewCacheSize() 与 RecycledViewPool 科学调参矩阵",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-2",
    "text": "9.2 setItemViewCacheSize() 与 RecycledViewPool 科学调参矩阵 调整缓存容量不是越大越好，本质上是主线程 CPU（免 onBind / 免 Inflate）与堆内存（Bitmap / View 树常驻）之间的帕累托权衡。特别容易被忽视的差异在于：留在 L2 mCachedViews 中的 ViewHolder 不会回调 onViewRecycled()，因此它会死死强引用着卡片上加载的所有高清大图 Drawable 与业务状态对象！ 业务列表形态 推荐 L2 setItemViewCacheSize 推荐 L4 setMaxRecycledViews 调优核心依据 纯文本 / 轻量设置 / IM 聊天 4 ~ 6 核心类型 8 ~ 12 单卡内存占用极低（&lt;100KB），放大 L2 可让高频上下翻看消息几乎零 rebind 重图文 Feed 流 / 电商瀑布流 维持默认 2 ~ 3 高频卡片 12 ~ 16 严控 L2 防止滞留十几张大图 Bitmap 引发 OOM；把容量配给 L4（入池前会调 onViewRecycled 释放图片） 全屏短视频流（类似抖音） 1 ~ 2 视频卡 3 ~ 4 单卡携带 SurfaceView / Te"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "9.3 消除 CreateView 尖刺：IdleHandler 预热池与 AsyncLayoutInflater",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-3",
    "text": "9.3 消除 CreateView 尖刺：IdleHandler 预热池与 AsyncLayoutInflater 在 120Hz（8.33ms/帧）的严苛约束下，单个复杂 XML 卡片的 LayoutInflater.inflate() 往往就要吃掉 4~8ms——只要同一帧内出现 2 张从未创建过的新 viewType，必然连掉 2~3 帧！工程上成熟的破局方案有两条路线：主线程空闲分帧预热（推荐首选）与后台线程异步预解析。 路线一：IdleHandler 分帧预热 RecycledViewPool（零线程风险，首屏 0 Inflate） 在进入页面等待接口返回的 150~350ms 空白窗口，或首屏渲染完成后的消息队列空闲间隙，利用 Looper.myQueue().addIdleHandler 每次空闲仅预创建 1 个 ViewHolder 塞入 RecycledViewPool，彻底打散峰值耗时，且 100% 运行在主线程、天然兼容一切自定义 View 与系统主题： KotlinPoolPrewarmer.kt — 分帧 IdleHandler 预热 RecycledViewPool（不阻塞首帧与触摸） 复制 package com.example.feed.perf im"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "路线一：IdleHandler 分帧预热 RecycledViewPool（零线程风险，首屏 0 Inflate）",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-3-idle-prewarm",
    "text": "在进入页面等待接口返回的 150~350ms 空白窗口，或首屏渲染完成后的消息队列空闲间隙，利用 Looper.myQueue().addIdleHandler 每次空闲仅预创建 1 个 ViewHolder 塞入 RecycledViewPool，彻底打散峰值耗时，且 100% 运行在主线程、天然兼容一切自定义 View 与系统主题： KotlinPoolPrewarmer.kt — 分帧 IdleHandler 预热 RecycledViewPool（不阻塞首帧与触摸） 复制 package com.example.feed.perf import android.os.Looper import androidx.lifecy"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "路线二：AsyncLayoutInflater 后台线程异步预解析实战与避坑",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-3-async-inflate",
    "text": "如果页面启动时主线程本身极其繁忙（例如首页冷启动同时要初始化大量 SDK），可以使用 AndroidX AsyncLayoutInflater（或其协程升级版）在后台工作线程把超重 XML 提前 inflate 成 View，再回调主线程封装进 ViewHolder 塞进共享 RecycledViewPool： KotlinAsyncPoolPreloader.kt — 后台异步 Inflate 注入 RecycledViewPool 封装 复制 package com.example.feed.perf import android.view.View import android.view.ViewGroup import an"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "9.4 onBindViewHolder 零分配规范、富文本预计算与 Glide 预加载联动",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-4",
    "text": "9.4 onBindViewHolder 零分配规范、富文本预计算与 Glide 预加载联动 onBindViewHolder 120Hz 零对象分配铁律（目标 &lt; 0.8ms） 高速 Fling 期间，主线程每秒要执行 60~120 次 onBindViewHolder()。必须把它当成图形渲染引擎的“热循环（Hot Loop）”来写： 监听器全员前移至 ViewHolder.init：严禁在 onBind 里写 setOnClickListener { ... } 生成匿名 Lambda 对象。 零临时对象与零字符串/日期/正则重计算：严禁在 onBind 中 SimpleDateFormat、Regex、Color.parseColor() 或拼接复杂 SpannableStringBuilder——全部前置到 ViewModel / Repository 的 Dispatchers.Default 协程中产出即拿即用的 UiState 字段！ 长文本后台预排版（PrecomputedTextCompat）：新闻摘要、长评论等动辄消耗 2~4ms 测字（StaticLayout）的文本，利用 AndroidX PrecomputedTextCompat.getTextFu"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "onBindViewHolder 120Hz 零对象分配铁律（目标 &lt; 0.8ms）",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-4-zero-alloc",
    "text": "高速 Fling 期间，主线程每秒要执行 60~120 次 onBindViewHolder()。必须把它当成图形渲染引擎的“热循环（Hot Loop）”来写： 监听器全员前移至 ViewHolder.init：严禁在 onBind 里写 setOnClickListener { ... } 生成匿名 Lambda 对象。 零临时对象与零字符串/日期/正则重计算：严禁在 onBind 中 SimpleDateFormat、Regex、Color.parseColor() 或拼接复杂 SpannableStringBuilder——全部前置到 ViewModel / Repository 的 Dispatchers.Default 协"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "Glide 图片预加载联动与 Fling 节流最佳实践",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-4-glide",
    "text": "图文 Feed 流中，用户看到“图片滑出来白屏半秒才闪现”或者“高速甩动时图片疯狂解码抢占 CPU 掉帧”，可以通过 Glide RecyclerViewPreloader 提前预取 + Fling 高速期动态暂停/恢复 + onViewRecycled 及时清理请求三管齐下彻底解决： KotlinGlideRecyclerIntegration.kt — Glide 预加载联动、高刷 Fling 节流与回收释放 复制 // 1. 绑定 Glide RecyclerViewPreloader：在用户滚动到第 N 项时，后台提前解码第 N+1 ~ N+5 项进内存缓存！ val sizeProvider = FixedPreloadS"
  },
  {
    "module": "第 09 章 · 120Hz极限调优",
    "title": "Perfetto 6 大官方 Trace Tag 精准定位清单",
    "url": "pages/09-120hz-perf-tuning.html#sec-9-4-perfetto",
    "text": "AndroidX RecyclerView 源码已内置高颗粒度 TraceCompat 埋点。抓取 Perfetto 后直接在 Timeline 搜索以下 6 个标签即可秒级锁定瓶颈： Perfetto Trace Tag 源码埋点位置 健康阈值 (120Hz) 超标时的直接优化动作 RV ScrollRecyclerView.scrollStep()&lt; 2.5 ms整体滚动总耗时，展开其子 Slice 继续定位 RV CreateViewAdapter.createViewHolder()&lt; 2.5 ms压平 XML、拆 ViewStub、调大 Pool、加 IdleHandler 预热 RV OnBindViewAd"
  },
  {
    "module": "第 10 章 · 排障与源码索引",
    "title": "10.1 120Hz (8.33ms/帧) 掉帧 4 维诊断决策树与排障 SOP",
    "url": "pages/10-jank-pitfalls-appendix.html#sec-10-1",
    "text": "10.1 120Hz (8.33ms/帧) 掉帧 4 维诊断决策树与排障 SOP 在 60Hz 时代每帧还有 16.67ms 缓冲余量，而如今旗舰机普及的 120Hz 高刷屏把单帧总预算狠狠腰斩到 8.33ms。一旦出现滑动卡顿，切忌凭直觉盲目改代码——先用 Perfetto 录一段 5 秒真实 Fling 滑动 Trace，再顺着下面这棵 4 维诊断决策树逐层下钻，95% 以上的卡顿都能在 10 分钟内精准定位到具体代码行！ 🚨 120Hz 滑动掉帧 / Jank (&gt; 8.33ms) Perfetto 抓取主线程 Trace：定位 RV CreateView / OnBind / Layout / Draw 维度 1：RV CreateView 尖刺 典型特征： • 首次露出新卡片飙升 5~12ms • 横向楼层露头必掉 2~3 帧 根治手段： 1. 压平 XML 层级 / 去嵌套 2. 调大 Pool.setMaxRecycledViews 3. 嵌套横向配 initialPrefetch=N 4. IdleHandler 分帧预热池 5. 多 Tab 共享 RecycledViewPool 目标：Create &lt; 2.5ms 维度 2：RV OnBind 与 GC"
  },
  {
    "module": "第 10 章 · 排障与源码索引",
    "title": "10.2 线上高频踩坑 Top 18（按症状多维实时筛选）",
    "url": "pages/10-jank-pitfalls-appendix.html#sec-10-2",
    "text": "10.2 线上高频踩坑 Top 18（按症状多维实时筛选） 以下 18 条排障档案均提炼自千万级 DAU Android 应用的真实线上 Crash 平台与卡顿工单。点击下方症状分类标签可一键筛选对应排障方案： 全部 Top 18 💥 崩溃 / 越界 🐢 卡顿 / 内存 / OOM ✨ 闪烁 / 跳动 / 错乱 ♻️ 缓存 / 复用失效 📐 布局 / 测量 / 滚位 当前筛选显示 18 / 18 条线上高频踩坑项 #01 Inconsistency detected. Invalid view holder adapter position（线上第一名崩溃）崩溃 · Crash 根因：子线程或异步回调直接修改了 Adapter 绑定的可变 List，却没有立刻同步触发对应 notify*（或 notifyItemRangeInserted 传错数量），导致 mState.mItemCount 与真实 mAdapter.getItemCount() 在布局或滚动阶段对不上，源码在 tryGetViewHolderForPositionByDeadline() 直接抛出 IndexOutOfBoundsException。 Bad子线程改列表 + 延迟 notify// 错误：主线程正在"
  },
  {
    "module": "第 10 章 · 排障与源码索引",
    "title": "10.3 20 个核心源码类精确断点索引表",
    "url": "pages/10-jank-pitfalls-appendix.html#sec-10-3",
    "text": "10.3 20 个核心源码类精确断点索引表 在 Android Studio 中针对 AndroidX recyclerview:1.3.2+ 源码打断点排查疑难杂症时，直接查阅下表定位核心类与入口方法： # 核心类（androidx.recyclerview.widget.*） 推荐断点方法 核心职责与排查场景 01RecyclerViewonMeasure() / dispatchLayoutStep1/2/3()AutoMeasure 分流与三步预测性布局总入口 02RecyclerView.RecyclertryGetViewHolderForPositionByDeadline()四级缓存完整查询、预算校验与绑定决策核心 03RecyclerView.Recycler (回收)recycleViewHolderInternal() / scrapView()Scrap vs Recycle 分流、L2 FIFO 淘汰与 L4 降级 04RecyclerView.RecycledViewPoolgetRecycledView() / putRecycledView()L4 按 viewType 分桶存储与指数移动平均耗时预测 05RecyclerView.ViewHolder"
  },
  {
    "module": "第 10 章 · 排障与源码索引",
    "title": "10.4 架构师级高频深度 QA（8 题精解）",
    "url": "pages/10-jank-pitfalls-appendix.html#sec-10-4",
    "text": "10.4 架构师级高频深度 QA（8 题精解） Q1：RecyclerView 缓存的究竟是 View 还是 ViewHolder？为什么这样设计？ 缓存的是完整的 ViewHolder 对象（而非像 ListView 只缓存裸 View）。核心原因有三：① ViewHolder 封装了 itemView、mItemViewType、mPosition、mItemId、mFlags、mUnmodifiedPayloads 与 mNestedRecyclerView 弱引用，四级缓存校验与预测性动画全依赖这些元数据；② 强制消除了反复 findViewById() 的查找开销；③ 使得 L1/L2 能够精确验证数据是否仍然有效，达成真正的免 rebind 复用。 Q2：滑出屏幕的 ViewHolder 一定是先进入 L2 mCachedViews，满 2 个再进 L4 RecycledViewPool 吗？ 不一定！只有同时满足 3 个条件的 VH 才会先进入 L2：① mViewCacheMax &gt; 0；② holder.isRecyclable() == true；③ 不带有 FLAG_INVALID | FLAG_REMOVED | FLAG_UPDATE | FLAG_A"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#01 Inconsistency detected. Invalid view holder adapter position（线上第一名崩溃）",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-1",
    "text": "根因：子线程或异步回调直接修改了 Adapter 绑定的可变 List，却没有立刻同步触发对应 notify*（或 notifyItemRangeInserted 传错数量），导致 mState.mItemCount 与真实 mAdapter.getItemCount() 在布局或滚动阶段对不上，源码在 tryGetViewHolderForPositionByDeadline() 直接抛出 IndexOutOfBoundsException。 Bad子线程改列表 + 延迟 notify"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#02 瀑布流 StaggeredGridLayoutManager 滚动换位跳动与顶部空白",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-2",
    "text": "根因：瀑布流默认开启 GAP_HANDLING_MOVE_ITEMS_BETWEEN_SPANS，向上回滑时 checkForGaps() 一旦检测到两列参差不齐，就强行把卡片从左列挪到右列重排，导致整屏鬼畜乱跳；且图片加载完才撑开高度会彻底打乱 Span 索引。 Bad默认配置 + 图片 wrap_content"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#03 局部刷新 notifyItemChanged(pos) 导致图片与整张卡片剧烈白闪",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-3",
    "text": "根因：无 Payload 的 notifyItemChanged(pos) 配合默认 supportsChangeAnimations = true，会导致旧 VH 进 mChangedScrap 淡出，同时从 Pool 取出第二个 VH 绑定并淡入，两层半透明叠加透出底色产生白闪。 Bad无 Payload 刷新 + 默认动画"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#04 bindingAdapterPosition == NO_POSITION (-1) 未判空直接越界崩溃",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-4",
    "text": "根因：Item 正在播放删除动画或刚调用完 notifyDataSetChanged() 还没走完下一帧布局时，用户快速连点该 View，bindingAdapterPosition 返回 RecyclerView.NO_POSITION (-1)，直接 list[pos] 瞬间触发 ArrayIndexOutOfBoundsException。 Bad直接索引或捕获 onBind 的 position 形参"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#05 RecyclerView 嵌套在 NestedScrollView 内部导致四级缓存彻底失效与 OOM",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-5",
    "text": "根因：NestedScrollView 在测量子 View 时向下传递 MeasureSpec.UNSPECIFIED，导致 LinearLayoutManager.fill() 认为视口高度无限大（mInfinite = true），一口气把全部 N 条数据全部 onCreateViewHolder + onBindViewHolder，完全丧失复用能力，首次打开卡死数秒甚至 OOM。 根治：彻底拆除外部 NestedScrollView！将页面顶部区域改造成独立 Header 子 Adapter，通过 ConcatAdapter 拼装进单一顶层 RecyclerView（或使用 CoordinatorLayout + AppBa"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#06 ListAdapter.submitList() 传入同一 MutableList 引用导致界面完全无响应",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-6",
    "text": "根因：AsyncListDiffer.submitList(newList) 首行即检查 if (newList == mList) return;。修改原 ArrayList 后把同一引用再次提交，直接短路返回根本不跑 Myers Diff。 根治：每次提交必须构造新集合快照（adapter.submitList(items.toList())），且内部元素变更必须通过 data class.copy(...) 生成新实例。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#07 Cannot call this method while RecyclerView is computing a layout or scrolling",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-7",
    "text": "根因：在 onBindViewHolder()、OnScrollListener.onScrolled()（如滑到底部同步插入 Loading Footer）或 TextWatcher 回调期间，rv.isComputingLayout 正为 true，此时同步调 notify* 会直接抛 IllegalStateException。 Bad在 onScrolled 内同步 notify"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#08 ViewHolder 复用导致 CheckBox 勾选、标签显隐、倒计时或异步图片串台错乱",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-8",
    "text": "根因：L4 RecycledViewPool 复用的是同一个物理 View，上一条数据留下的 visibility = GONE、isChecked = true、旧 OnCheckedChangeListener 或未结束的异步加载任务若没有在 onBindViewHolder 的 if / else 双分支全量重置，就会串台到新条目。 根治：① 所有条件 UI 写齐 if/else 显式覆盖；② 绑 CheckBox 前先 setOnCheckedChangeListener(null) 再设状态再重挂；③ 在 onViewRecycled() 中清理倒计时协程与 Glide.clear()。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#09 在 onBindViewHolder 中高频创建临时对象引发 Young GC 滑动周期性掉帧",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-9",
    "text": "根因：高速 Fling 每秒回调 60~120 次 onBindViewHolder。若在内部反复创建 OnClickListener、SimpleDateFormat、Regex、Color.parseColor()，每秒分配数千短命对象引发 ART 频繁 Young GC，120Hz 屏幕上表现为规律细密微卡顿。 根治：严格落地第 9 章 onBindViewHolder 零对象分配规范，监听器放 ViewHolder.init，格式化与富文本计算全部前置到后台协程。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#10 将共享 RecycledViewPool 设为全局单例或放入 ViewModel 导致 Activity 泄漏",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-10",
    "text": "根因：RecycledViewPool 强持有 ViewHolder → itemView → mContext (Activity) 引用链。放进进程级 object 单例或跨越配置变更的 ViewModel 会令旧 Activity 永久无法被 GC 回收。 根治：共享 Pool 严格归属宿主 Activity 或父 Fragment 持有，并在 onDestroy() 显式调用 sharedPool.clear()。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#11 滥用 holder.setIsRecyclable(false) 导致引用计数不归零、ViewHolder 永久不回收",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-11",
    "text": "根因：mIsRecyclableCount 是个累加引用计数器，每调一次 false 计数 +1；若未成对调 true 减回 0，滑出屏幕的 ViewHolder 会被 recycleViewHolderInternal() 彻底拒收，每滑一条就新造一条直到 OOM！ 根治：99.9% 业务永不调用 setIsRecyclable(false)，用规范状态重置（#08）与合理拆分 viewType 解决。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#12 纵向列表嵌套横向 RecyclerView 未配置 initialPrefetchItemCount 导致露头必卡顿",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-12",
    "text": "根因：内层横向 LinearLayoutManager 默认 initialPrefetchItemCount = 2，而一屏常可见 4~5 张横滑卡，剩余 2~3 张被迫在楼层刚进屏幕的那一帧主线程同步 Inflate，直接击穿 8.33ms 预算。 根治：按第 6 章方案，设置 initialPrefetchItemCount = 向上取整(屏宽可见卡数) + 共享 Pool + recycleChildrenOnDetach = true，并保证外层 onBind 同步注入内层数据。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#13 习惯性用 notifyDataSetChanged() 代替局部刷新，击穿 L1/L2 与 L4 容量上限",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-13",
    "text": "根因：未开启 hasStableIds 时，notifyDataSetChanged() 会清空 L2 并把全屏项打上 FLAG_INVALID 全部踢进默认上限仅 5 的 L4 Pool；一屏 10 张卡直接丢弃 5 张给 GC，紧接着又重新执行 5 次 XML Inflate + 10 次全量重绑！ 根治：全面迁移至 ListAdapter + DiffUtil，或使用精确的 notifyItemRangeInserted / Changed(pos, payload)。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#14 ConcatAdapter 中混用 absoluteAdapterPosition 索引子 Adapter 数据导致越界",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-14",
    "text": "根因：ConcatAdapter 拼装了 Header（2 项）+ FeedList（20 项）时，FeedList 第 0 项的 absoluteAdapterPosition == 2，而 bindingAdapterPosition == 0。子 Adapter 误用全局索引访问自身 List 必然数组越界！ 根治：子 Adapter 内部取自身数据一律用 bindingAdapterPosition；与外层 RV 全局坐标交互才用 absoluteAdapterPosition。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#15 动态插入/删除首尾项后 ItemDecoration 分割线或网格间距错位",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-15",
    "text": "根因：每个子项的 LayoutParams.mDecorInsets 缓存了 getItemOffsets() 结果。删除原第 0 项后，原第 1 项顺延成新第 0 项但 mInsetsDirty 仍为 false，导致首项间距或网格列间距全乱。 根治：涉及改变位置相关装饰规则的增删后，显式调用 recyclerView.invalidateItemDecorations() 刷新全量 mInsetsDirty。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#16 盲目调大 setItemViewCacheSize(20+) 导致图文列表峰值内存翻倍与 OOM",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-16",
    "text": "根因：L2 mCachedViews 为实现免 rebind 不会触发 onViewRecycled()，死死攥住 20 屏高清大图 Bitmap 引用，中低端机极易直接 OOM。 根治：重图文列表保持 L2 为 2~3，把容量预算投向 L4 RecycledViewPool 并在 onViewRecycled() 清理图片请求。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#17 wrap_content 列表错误设置 setHasFixedSize(true) 导致新增条目被截断不可见",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-17",
    "text": "根因：开启 setHasFixedSize(true) 后，notifyItemInserted() 走捷径跳过 requestLayout()，父容器不再重新测量 wrap_content 容器，高度锁死导致新增条目被裁剪隐藏。 根治：凡宽高随子项数自适应的 wrap_content 列表，严禁设置 setHasFixedSize(true)。"
  },
  {
    "module": "第 10 章 · 高频踩坑",
    "title": "#18 scrollToPosition(pos) 无法将目标条目精准滚动到列表顶部",
    "url": "pages/10-jank-pitfalls-appendix.html#pf-18",
    "text": "根因：RecyclerView.scrollToPosition(pos) 语义是“让目标项刚好露进屏幕即可”：目标在下方就停在屏底，已在屏内甚至纹丝不动！ Bad只保证可见，不保证置顶"
  }
];
