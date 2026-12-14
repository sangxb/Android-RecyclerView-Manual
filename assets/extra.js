/* ==========================================================================
   Android RecyclerView Technical E-Book — Interactive Simulators
   1. 4-Level Cache Lookup & Hit Simulator (Chapter 04)
   2. notify* Cache Impact Decider (Chapter 07)
   ========================================================================== */
(function () {
  "use strict";

  var esc = (window.HandbookUI && window.HandbookUI.escapeHtml)
    ? window.HandbookUI.escapeHtml
    : function (s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      };

  // ========================================================================
  // Widget 1: 4-Level Cache Lookup & Hit Simulator (Chapter 04)
  // ========================================================================
  function initCacheSimulator() {
    var root = document.getElementById("cache-sim-widget");
    if (!root) return;

    var elScenario = document.getElementById("rv-sim-scenario");
    var elCacheSize = document.getElementById("rv-sim-cache-size");
    var elCacheVal = document.getElementById("rv-sim-cache-size-val");
    var elPoolSize = document.getElementById("rv-sim-pool-size");
    var elPoolVal = document.getElementById("rv-sim-pool-size-val");
    var elStableIds = document.getElementById("rv-sim-stable-ids");
    var elGapWorker = document.getElementById("rv-sim-gapworker");

    var outHit = document.getElementById("rv-sim-hit-level");
    var outHitSub = document.getElementById("rv-sim-hit-sub");
    var outCB = document.getElementById("rv-sim-create-bind");
    var outCBSub = document.getElementById("rv-sim-cb-sub");
    var outCost = document.getElementById("rv-sim-cost");
    var outBudget = document.getElementById("rv-sim-frame-budget");
    var outVerdict = document.getElementById("rv-sim-verdict");
    var barL1 = document.getElementById("rv-sim-bar-l1");
    var barL2 = document.getElementById("rv-sim-bar-l2");
    var barL4 = document.getElementById("rv-sim-bar-l4");
    var outTrace = document.getElementById("rv-sim-trace");

    function update() {
      var sc = elScenario.value;
      var cacheSize = parseInt(elCacheSize.value, 10);
      var poolSize = parseInt(elPoolSize.value, 10);
      var hasStable = elStableIds.value === "true";
      var hasGap = elGapWorker.value === "true";

      elCacheVal.textContent = cacheSize === 2 ? "2 (默认)" : String(cacheSize);
      elPoolVal.textContent = poolSize === 5 ? "5 (默认)" : String(poolSize);

      var hitLevel = "";
      var hitSub = "";
      var cbText = "";
      var cbSub = "";
      var costMs = 0.2;
      var verdict = "";
      var verdictColor = "var(--accent-2)";
      var w1 = 20, w2 = 50, w4 = 30;
      var steps = [];

      if (sc === "init") {
        hitLevel = "四级全 Miss → 新建";
        hitSub = "冷启动无历史缓存";
        cbText = "1 Create / 1 Bind";
        cbSub = "XML Inflate + 全量绑定";
        costMs = 5.4;
        verdict = "首屏冷启动尖刺（可配合 IdleHandler 预热池）";
        verdictColor = "var(--warn-border)";
        w1 = 10; w2 = 10; w4 = 10;
        steps = [
          "Step 0 [mChangedScrap]：非预布局或为空 → Miss",
          "Step 1 [mAttachedScrap / mCachedViews]：冷启动均为空 → Miss",
          "Step 3 [ViewCacheExtension]：未配置 → Skip",
          "Step 4 [RecycledViewPool]：池中无对应 viewType 空壳 → Miss",
          "Step 5 [createViewHolder]：触发 LayoutInflater.inflate() 构造新 ViewHolder (~4.5ms)",
          "Final  [tryBindViewHolderByDeadline]：执行 onBindViewHolder() 绑定首屏数据 (~0.9ms)"
        ];
      } else if (sc === "small_scroll_back") {
        if (cacheSize >= 1) {
          hitLevel = "L2 · mCachedViews";
          hitSub = "精确 position 命中热缓存";
          cbText = "0 Create / 0 Bind";
          cbSub = "免创建、免重绑（最高性价比）";
          costMs = 0.12;
          verdict = "极速零卡顿 ✓";
          verdictColor = "var(--accent-2)";
          w1 = 25; w2 = 55; w4 = 20;
          steps = [
            "滑出阶段：该项滑出屏幕且无脏标记，满足 cacheSize=" + cacheSize + " >= 1 → 存入 L2 mCachedViews",
            "回滑 Step 1 [getScrapOrHiddenOrCachedHolderForPosition]：在 mCachedViews 按 position 精确命中！",
            "校验 validateViewHolderForOffsetPosition()：viewType 与位置均有效 → 通过",
            "Final 绑定检查：holder.isBound() == true 且未标脏 → 彻底跳过 onBindViewHolder()！"
          ];
        } else if (poolSize >= 1) {
          hitLevel = "L4 · RecycledViewPool";
          hitSub = "因 L2 容量为 0 降级入池";
          cbText = "0 Create / 1 Bind";
          cbSub = "免 Inflate，但被迫重新 onBind";
          costMs = 1.05;
          verdict = "退化为 L4 复用（不建议将 CacheSize 设为 0）";
          verdictColor = "var(--warn-border)";
          w1 = 20; w2 = 0; w4 = 80;
          steps = [
            "滑出阶段：由于 mViewCacheMax == 0，滑出项跳过 L2，清洗状态后直接降级进 L4 RecycledViewPool",
            "回滑 Step 1 [mCachedViews]：为空 → Miss",
            "回滑 Step 4 [getRecycledView(type)]：从 L4 池弹出空壳并执行 resetInternal()",
            "Final [tryBindViewHolderByDeadline]：FLAG_BOUND 已清零 → 被迫重新执行 onBindViewHolder()"
          ];
        } else {
          hitLevel = "四级全 Miss → 重建";
          hitSub = "L2 与 L4 容量均为 0";
          cbText = "1 Create / 1 Bind";
          cbSub = "完全失去复用能力！";
          costMs = 5.4;
          verdict = "严重掉帧警告！";
          verdictColor = "var(--danger-border)";
          w1 = 10; w2 = 0; w4 = 0;
          steps = [
            "滑出阶段：L2=0 且 L4=0，滑出项直接丢弃交由 GC 回收",
            "回滑 Step 1~4：全部 Miss",
            "Step 5 [createViewHolder]：被迫重新 Inflate XML + 全量 onBindViewHolder()"
          ];
        }
      } else if (sc === "fast_fling") {
        if (hasGap && cacheSize >= 1) {
          hitLevel = "L2 · GapWorker 预取命中";
          hitSub = "上一帧空闲期已提前 Create+Bind";
          cbText = "0 Create / 0 Bind (本帧)";
          cbSub = "开销已被平摊到上一帧 RenderThread 间隙";
          costMs = 0.22;
          verdict = "120Hz 满帧丝滑 ✓";
          verdictColor = "var(--accent-2)";
          w1 = 15; w2 = 50; w4 = 35;
          steps = [
            "上一帧 VSYNC 间隙：GapWorker.prefetchPositionWithDeadline() 利用主线程空闲提前从 L4 取壳并完成 onBind，写入 L2 mCachedViews",
            "本帧 fill() Step 1：直接在 mCachedViews 中按新 position 命中已预绑定好的 ViewHolder！",
            "Final：本帧主线程零 Create、零 Bind，直接 measure + layout 上屏 (~0.22ms)"
          ];
        } else if (poolSize >= 1) {
          hitLevel = "L4 · RecycledViewPool";
          hitSub = "未命中帧间预取，同步按 viewType 复用";
          cbText = "0 Create / 1 Bind";
          cbSub = "本帧同步执行 onBindViewHolder";
          costMs = 1.15;
          verdict = "常规复用（开启 GapWorker 可更丝滑）";
          verdictColor = "var(--accent)";
          w1 = 15; w2 = 15; w4 = 70;
          steps = [
            "本帧 fill() Step 1：新 position 未在 L1/L2 命中（" + (hasGap ? "L2 容量为 0 限制了预取落盘" : "GapWorker 已关闭") + "）",
            "Step 4 [RecycledViewPool]：按 viewType 从 L4 弹出一个旧卡片空壳",
            "Final [tryBindViewHolderByDeadline]：在本帧主线程同步执行 onBindViewHolder() (~1.1ms)"
          ];
        } else {
          hitLevel = "四级全 Miss → 同步新建";
          hitSub = "L4 池容量耗尽或设为 0";
          cbText = "1 Create / 1 Bind";
          cbSub = "高速滚动中同步 Inflate，必掉帧！";
          costMs = 5.6;
          verdict = "高速 Fling 必卡顿！请调大 Pool 上限";
          verdictColor = "var(--danger-border)";
          w1 = 10; w2 = 5; w4 = 0;
          steps = [
            "Step 1~4：由于 L4 Pool 上限为 0，滑出项全部被 GC 丢弃，无法按 viewType 复用",
            "Step 5 [createViewHolder]：高速滚动时同步 XML Inflate (~4.5ms) + onBind (~1.1ms)",
            "结论：单卡片即吃掉 120Hz 预算的 67%，两张同帧直接掉帧！"
          ];
        }
      } else if (sc === "notify_changed_payload") {
        hitLevel = "L1 · mAttachedScrap";
        hitSub = "canReuseUpdatedViewHolder() = true";
        cbText = "0 Create / 局部 Payload Bind";
        cbSub = "原地复用同一 VH，彻底无闪烁";
        costMs = 0.25;
        verdict = "最优雅的局部更新范式 ✓";
        verdictColor = "var(--accent-2)";
        w1 = 75; w2 = 15; w4 = 10;
        steps = [
          "detachAndScrapAttachedViews()：虽含 FLAG_UPDATE，但 payloads 非空 → canReuseUpdatedViewHolder 返回 true",
          "scrapView()：将该 ViewHolder 放入 L1 mAttachedScrap（而非 mChangedScrap）",
          "Post-Layout Step 1：直接从 mAttachedScrap 秒级取回同一个物理 ViewHolder",
          "Final：仅触发 3 参数 onBindViewHolder(holder, pos, payloads) 刷新局部点赞/数字，无任何白闪！"
        ];
      } else if (sc === "notify_changed_no_payload") {
        hitLevel = "Pre: L1 Changed / Post: L4 Pool";
        hitSub = "同时存在新旧 2 个 ViewHolder 交叉动画";
        cbText = (poolSize >= 1 ? "0" : "1") + " Create / 1 全量 Bind";
        cbSub = "旧 VH 淡出 + 新 VH 淡入（引发白闪）";
        costMs = poolSize >= 1 ? 1.85 : 6.1;
        verdict = "警告：触发双 VH 交叉渐变白闪！";
        verdictColor = "var(--warn-border)";
        w1 = 35; w2 = 15; w4 = 50;
        steps = [
          "scrapView()：无 Payload 且 supportsChangeAnimations 默认 true → 旧 VH 被打入 mChangedScrap",
          "Step 1 Pre-Layout：从 mChangedScrap 取出旧 VH 记录起点坐标，准备淡出 (alpha 1→0)",
          "Step 2 Post-Layout：跳过 mChangedScrap，向 " + (poolSize >= 1 ? "L4 RecycledViewPool 取第二个 VH" : "Step 5 新建第二个 VH") + " 执行全量 onBindViewHolder()",
          "Step 3 动画：两张卡片重叠半透明交叉切换，形成明显白闪；建议传 Payload 或关闭 supportsChangeAnimations！"
        ];
      } else if (sc === "notify_dataset_changed") {
        if (hasStable) {
          hitLevel = "L1/L2 按 stableId 救活";
          hitSub = "FLAG_INVALID 但被 Step 2 找回";
          cbText = "0 Create / 整屏全量 Bind";
          cbSub = "免去重 Inflate，但仍需全屏重绑且无动画";
          costMs = 2.6;
          verdict = "止损模式（仍建议迁移 ListAdapter + DiffUtil）";
          verdictColor = "var(--warn-border)";
          w1 = 60; w2 = 25; w4 = 15;
          steps = [
            "markKnownViewsInvalid()：全屏 VH 与 L2 打上 FLAG_UPDATE | FLAG_INVALID，但因 hasStableIds=true 保留了 L1/L2",
            "Step 2 [getScrapOrCachedViewForId]：按 itemId + viewType 成功匹配回原 ViewHolder，避免 L4 溢出重建",
            "Final：因带有 FLAG_INVALID，屏幕内全部可见卡片被迫逐一重走 onBindViewHolder()"
          ];
        } else {
          hitLevel = "L4 Pool 溢出 + 重复 Create!";
          hitSub = "L1 拒绝 & L2 清空 → 仅前 " + poolSize + " 个进 L4";
          cbText = "高频 Create + 整屏全量 Bind";
          cbSub = "超出一屏 Pool 上限的卡片全部 GC 重建";
          costMs = 7.8;
          verdict = "性能核爆警告！极易击穿 120Hz 帧预算";
          verdictColor = "var(--danger-border)";
          w1 = 0; w2 = 0; w4 = poolSize > 0 ? 45 : 0;
          steps = [
            "markKnownViewsInvalid()：因 hasStableIds=false，直接 recycleAndClearCachedViews() 清空整个 L2！",
            "detachAndScrapAttachedViews()：屏内所有项均带 FLAG_INVALID，无法进 L1，全部踢进 L4 Pool！",
            "L4 溢出丢弃：若一屏展示 10 张卡片，L4 上限为 " + poolSize + "，则有 " + Math.max(0, 10 - poolSize) + " 张卡片直接丢弃给 GC！",
            "紧接着 fill() 铺屏：被迫重新执行 " + Math.max(0, 10 - poolSize) + " 次昂贵的 onCreateViewHolder() + 10 次全量 onBindViewHolder()！"
          ];
        }
      } else if (sc === "custom_extension") {
        hitLevel = "L3 · ViewCacheExtension";
        hitSub = "业务自定义缓存拦截命中";
        cbText = "0 Create / 视业务标志决定 Bind";
        cbSub = "适用于固定位重型广告卡/播放器定制";
        costMs = 0.35;
        verdict = "高级扩展命中（需严防内存泄漏）";
        verdictColor = "var(--accent-purple)";
        w1 = 20; w2 = 25; w4 = 55;
        steps = [
          "Step 0~2 [L1 Scrap / L2 CachedViews]：未命中 → Miss",
          "Step 3 [mViewCacheExtension.getViewForPositionAndType(this, pos, type)]：业务返回自定义持有的 View！",
          "RecyclerView 通过 getChildViewHolder(view) 提取对应 VH（若 View 未绑定 VH 则抛 IllegalArgumentException）",
          "提醒：99% 业务无需实现 L3，自行持有 View 生命周期极易引发内存泄漏或状态同步 Bug"
        ];
      }

      var budgetPct = ((costMs / 8.33) * 100).toFixed(1);
      outHit.textContent = hitLevel;
      outHitSub.textContent = hitSub;
      outCB.textContent = cbText;
      outCBSub.textContent = cbSub;
      outCost.textContent = "~" + costMs.toFixed(2) + " ms";
      outBudget.textContent = "占 120Hz (8.33ms) 预算 " + budgetPct + "%";
      outVerdict.textContent = verdict;
      outVerdict.style.color = verdictColor;

      barL1.style.width = w1 + "%";
      barL2.style.width = w2 + "%";
      barL4.style.width = w4 + "%";

      outTrace.innerHTML =
        "<strong style=\"color:var(--text-primary);display:block;margin-bottom:6px;\">🔬 源码执行轨迹推演（tryGetViewHolderForPositionByDeadline）：</strong>" +
        "<ol style=\"margin:0;padding-left:20px;\">" +
        steps.map(function (line) {
          return "<li style=\"margin-bottom:3px;\">" + esc(line) + "</li>";
        }).join("") +
        "</ol>";
    }

    [elScenario, elCacheSize, elPoolSize, elStableIds, elGapWorker].forEach(function (el) {
      el.addEventListener("input", update);
      el.addEventListener("change", update);
    });
    update();
  }

  // ========================================================================
  // Widget 2: notify* Cache Impact Decider (Chapter 07)
  // ========================================================================
  function initNotifyDecider() {
    var root = document.getElementById("notify-decider-widget");
    if (!root) return;

    var elMethod = document.getElementById("nd-method");
    var elStable = document.getElementById("nd-stable-ids");
    var elChangeAnim = document.getElementById("nd-change-anim");

    var outL1 = document.getElementById("nd-l1-impact");
    var outL1Sub = document.getElementById("nd-l1-sub");
    var outL2 = document.getElementById("nd-l2-impact");
    var outL2Sub = document.getElementById("nd-l2-sub");
    var outFlicker = document.getElementById("nd-flicker-risk");
    var outFlickerSub = document.getElementById("nd-flicker-sub");
    var outRec = document.getElementById("nd-recommendation");

    function update() {
      var method = elMethod.value;
      var hasStable = elStable.value === "true";
      var changeAnim = elChangeAnim.value === "true";

      var l1 = "", l1s = "", l2 = "", l2s = "", fl = "", fls = "", rec = "";

      if (method === "notifyDataSetChanged") {
        if (hasStable) {
          l1 = "全屏入 L1 (带 INVALID)";
          l1s = "按 stableId 找回，仍全屏重绑";
          l2 = "保留但标脏";
          l2s = "命中后也必须重走 onBind";
          fl = "中风险（整屏图片可能重载）";
          fls = "关闭预测性动画，无增删过渡";
          rec = "<strong>诊断结论：</strong>开启 <code>hasStableIds = true</code> 虽避免了 L4 Pool 溢出重 Inflate，但仍会触发<strong>整屏所有可见项全量 <code>onBindViewHolder()</code></strong>，且禁用了一切预测性动画。建议尽快升级为 <code>ListAdapter + DiffUtil</code>。";
        } else {
          l1 = "彻底失效（踢进 L4 Pool）";
          l1s = "超 L4 上限项直接丢弃 GC！";
          l2 = "彻底清空！";
          l2s = "recycleAndClearCachedViews()";
          fl = "高风险（整屏重建 + 闪烁）";
          fls = "伴随 CreateView 尖刺掉帧";
          rec = "<strong>诊断结论：</strong><span style=\"color:var(--danger-border);font-weight:700;\">严禁在常规更新中使用！</span>无 <code>hasStableIds</code> 的 <code>notifyDataSetChanged()</code> 会同时击穿 L1 与 L2，若一屏展示 10 张卡片而 L4 默认上限仅 5，单次调用立刻触发 5 次无谓的 XML Inflate 与 10 次全量重绑。";
        }
      } else if (method === "notifyItemChanged_no_payload") {
        if (changeAnim) {
          l1 = "目标项进 mChangedScrap";
          l1s = "其余屏内项进 mAttachedScrap 免绑";
          l2 = "完全保留";
          l2s = "不破坏离屏回滑热缓存";
          fl = "高风险（触发双 VH 白闪！）";
          fls = "旧 VH 淡出 + 新 VH 淡入重叠";
          rec = "<strong>诊断结论：</strong>虽然保住了其他卡片的 L1/L2 缓存，但因为未传 <code>payload</code> 且 <code>supportsChangeAnimations == true</code>，<code>canReuseUpdatedViewHolder()</code> 返回 <code>false</code>，导致系统额外取第二个 ViewHolder 做交叉淡入淡出，形成经典白闪！<strong>修复：</strong>传入非空 <code>payload</code>，或全局设 <code>supportsChangeAnimations = false</code>。";
        } else {
          l1 = "目标项进 mAttachedScrap";
          l1s = "原地复用同一 VH（仅该项重绑）";
          l2 = "完全保留";
          l2s = "离屏缓存零损耗";
          fl = "极低（无双 VH 白闪）";
          fls = "仅单卡原地刷新，但图片若未判重仍可能重刷";
          rec = "<strong>诊断结论：</strong>关闭 <code>supportsChangeAnimations = false</code> 后，<code>canReuseUpdatedViewHolder()</code> 返回 <code>true</code>，已成功消除双 ViewHolder 交叉白闪！若还想避免重绑整张卡片里的无关视图（如封面图），进一步补充 <code>payload</code> 即可达到满分。";
        }
      } else if (method === "notifyItemChanged_payload") {
        l1 = "全员进 mAttachedScrap";
        l1s = "目标项原地复用，其余项零回调";
        l2 = "完全保留";
        l2s = "零损耗，120Hz 丝滑";
        fl = "零闪烁 ✓";
        fls = "DefaultItemAnimator 自动原地复用";
        rec = "<strong>诊断结论：</strong><span style=\"color:var(--accent-2);font-weight:700;\">黄金最佳实践！</span>即使保留默认的 <code>supportsChangeAnimations = true</code>，只要 <code>payload</code> 非空，<code>DefaultItemAnimator</code> 就会自动返回 <code>true</code> 走原地复用通道，并精准触发 3 参数 <code>onBindViewHolder(holder, pos, payloads)</code> 局部刷新单个按钮或计数文本。";
      } else if (method === "notifyItemInserted") {
        l1 = "全员进 mAttachedScrap";
        l1s = "原可见项全部免 rebind 平滑下移";
        l2 = "按偏移更新 position";
        l2s = "L2 有效缓存自动顺延 +1";
        fl = "零闪烁（预测性滑入动画）";
        fls = "新项淡入 + 下方项平滑 Move";
        rec = "<strong>诊断结论：</strong>对缓存极其友好！<code>AdapterHelper</code> 会自动把受影响区间内 L1/L2 缓存的 <code>mPosition</code> 顺延偏移，现有卡片零重绑。注意：若配合 <code>ItemDecoration</code> 按位置画分割线，插入第 0 项后记得调用 <code>invalidateItemDecorations()</code>。";
      } else if (method === "notifyItemRemoved") {
        l1 = "被删项标 REMOVED，其余进 L1";
        l1s = "下方新滑入项自动触发预测动画";
        l2 = "被删项直入 L4，其余保留";
        l2s = "后续项自动向前顺延 -1";
        fl = "零闪烁（淡出 + 平滑补位）";
        fls = "隐身 VH 在动画结束后归还 L4";
        rec = "<strong>诊断结论：</strong>标准高效局部删除！在 Pre-Layout 阶段，<code>LinearLayoutManager</code> 会把即将从屏幕底部补进来的下一项也算出动画起点，呈现丝滑补位。注意点击回调中必须校验 <code>bindingAdapterPosition != NO_POSITION</code> 防止动画期间连点越界。";
      } else if (method === "notifyItemMoved") {
        l1 = "全员进 mAttachedScrap";
        l1s = "拖拽换位全程免 rebind！";
        l2 = "自动调整索引保留";
        l2s = "极高缓存命中率";
        fl = "零闪烁（纯 translation 平移）";
        fls = "配合 ItemTouchHelper 丝滑跟手";
        rec = "<strong>诊断结论：</strong>拖拽排序神器！只更新 <code>mPosition</code> 并通过 <code>ViewInfoStore</code> 驱动 <code>Move</code> 平移动画，完全不需要重新创建或重新绑定 ViewHolder。";
      } else if (method === "listAdapter_submitList") {
        l1 = "精准路由最优 L1 路径";
        l1s = "未变项 100% 免 rebind";
        l2 = "完整保留 + 精准索引映射";
        l2s = "配合 GapWorker 达成 120Hz 满帧";
        fl = "零闪烁 ✓";
        fls = "后台 Myers Diff + Payload 局部更新";
        rec = "<strong>诊断结论：</strong><span style=\"color:var(--accent-2);font-weight:700;\">现代 Android 工程终极推荐！</span><code>AsyncListDiffer</code> 在后台线程完成 Myers 最短编辑路径计算，并通过 <code>BatchingListUpdateCallback</code> 自动下发最小集合的 <code>Inserted / Removed / Moved / Changed(payload)</code>，同时天然免疫 <code>Inconsistency detected</code> 异步数据不一致崩溃。";
      }

      outL1.textContent = l1;
      outL1Sub.textContent = l1s;
      outL2.textContent = l2;
      outL2Sub.textContent = l2s;
      outFlicker.textContent = fl;
      outFlickerSub.textContent = fls;
      outRec.innerHTML = rec;
    }

    [elMethod, elStable, elChangeAnim].forEach(function (el) {
      el.addEventListener("change", update);
    });
    update();
  }

  initCacheSimulator();
  initNotifyDecider();
})();
