# HomeCalc 100 倍高质量内容与 AdSense 复审计划

## 目标和边界

目标站：[homecalc.xyz](https://homecalc.xyz/)。工作目录：`E:/GitHub/SSQ/tool-sites/homecalc`，生产项目为 Cloudflare Pages `homecalc-xyz`。这份计划只定义工作和验收，不是已执行或已通过审核的报告。

**数量目标：从基线 20 篇独立采购案例，做到 2,000 篇通过质量验收并在线可访问的独立原创内容。** 使用同一计数口径，不将工具使用次数、采购项目数、总 URL 数或字数代替内容数。基线 20 是当前 sitemap 的 `/records/` 详情页数，并不表示这 20 篇已过新门槛；原有内容只有重验后才计入分子。删除或合并后，目标仍是累计达标 2,000 篇。

**质量目标：全部内容通过下述逐篇标准，并把首批试点的可复算率、来源核查率和用户任务成功率冻结为后续批次的质量下限。** 内容量的 100 倍可精确计量；没有公认的质量倍数尺，不虚报“质量提升 100 倍”。浏览量、复访、下载和索引覆盖另作运营证据，不替代内容量和质量。

**审核目标：做出能提交的生产版本，并在 AdSense 请求一次正式复审；Google 显示 `Ready` 才算过审。** Google 要求独特实质价值、良好体验和清晰导航，未把 2,000 篇设为门槛。Google Search 的规模化内容政策针对大量主要为操纵排名、几乎无新增用户价值的页面；不能因为有配额就发布参数、地名、单位或 SKU 换皮页。参考：[AdSense 内容和用户体验](https://support.google.com/adsense/answer/10015918)、[Google 发布商政策](https://support.google.com/adsense/answer/10502938)、[Google Search 垃圾内容政策](https://developers.google.com/search/docs/essentials/spam-policies#scaled-content)、[有帮助、可靠、以用户为先的内容](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)。

## 接手现场

| 项目 | 已知状态与边界 |
| --- | --- |
| 基线 | 本地核对：72 个 `index.html`、38 个 `noindex`、sitemap 32 条，其中 20 篇 `/records/`。记录新的基线快照，但不以总 URL 计扩张。 |
| 本地改动 | 候选内容分支保留52篇详情，按URL与正式站sitemap对比有28篇不在其中；不能据此声称已验收或上线。两份既有未跟踪审计文档保持未修改、未暂存。独立发布分支从 `main` 单独组装已验收小批次。 |
| 已知缺陷 | 原案例 `192.5 → 211.75 sq ft`，按 `22.4 sq ft/箱` 为 10 箱，生产历史版本的重算入口曾载入另一组包装得 9 箱。接手需测试实际页面链接到预设再到结果，不要把只测 JS 预设当成端到端覆盖。 |
| 工具边界 | 工作表合算带符号矩形面积，不能天生知道重叠、扣减能否放进房间、排版或余料复用。先修提示和可证明的校验，再做布局能力；无法确定的情况不能假装已校验。 |
| 外部状态 | 本轮 Pages 发布通过 GitHub PR #3、#4 和 #5；生产部署、AdSense 后台与 Google 抓取分开记账。AdSense/Search Console 私有状态和真实 Google 抓取仍 Unknown；没有复审回执，不声称已送审或过审。历史公网首轮 13/32 超时、部分重试恢复，不足以指认爬虫被拦。 |

### HC-01 接手复核（2026-12-14）

- 接手时站点内容快照：分支 `codex/homecalc-sample-quality-20261214`，内容 commit `63a5929306076d37013bd038ec3573472c4cfa26`；其 Cloudflare Pages Preview deployment `3964d03f-7e7b-4ee1-be64-addfd8f72c69` 状态 `success`。Preview 不代表生产。
- 接手时生产快照（2026-12-14）：Cloudflare Pages deployment `8d58a0a3-45b6-45a6-a72a-599c4185a9fc`，`main` commit `193cac776efe389773aea2db2bcd55de6d871496`。公网生产 sitemap 为 32 条 URL、20 个案例详情；接手分支 sitemap 为 34 条 URL、22 个案例详情。分支源有 74 个 `index.html`、39 个 `noindex` 页面。
- 地板修复尚未进入生产：生产正文缺少 `/tools/material-order/#flooring-order-record` 深链，生产工作表脚本未包含 22.4 sq ft/carton 预设。分支 Preview 从正文点击重算后已实测 192.5 sq ft 净面积、211.75 sq ft 含 allowance、22.4 sq ft/carton、10 箱、224 sq ft；同一预设的自动 CSV 测试断言结果行 `"Illustrative flooring carton",22.4,0,10,224,12.25,0`。本轮没有实读下载文件，不能写成 CSV 文件端到端已验收。
- `adsense-site-auditor` 已加载；requirements reference 与 2026-12-07 审计均有 73 个唯一 ID，集合完全相同。两份未跟踪历史审计文件未修改、未暂存。接手时按新标准计数为 `0/2,000`；本轮生产发布后为 `7/2,000`。AdSense/Search Console 私有状态及真实 Google 抓取仍 Unknown。

### 当前生产账本（2026-12-15）

- 最新 Cloudflare Pages production deployment：`f3cdc7b0-d5e9-46d8-b8fb-78cfa36bbd03`，状态 `success`，对应 `main` SHA `ef086c33cc4efacafbc52ef8c24c277ee4ac7093`；生产分支别名含 `https://homecalc.xyz` 与 `https://www.homecalc.xyz`。
- 本轮 PR [#3](https://github.com/RuthlessCreature/SSQ/pull/3) squash 合并，只发布三篇此前独立复核 ACCEPT 的内容；没有合入 134-commit 候选分支。三篇 canonical、记录目录、sitemap，以及对应计算模块、CSV、SVG 均在生产域名 HTTP 200；sitemap 含三条 canonical。
- Edge 生产交互检查覆盖 375×900 与 1280×900：KERDI-BAND 示例为 2 rolls，改一段输入后结果重算；post-hole 示例为 17 bags；solid-stair 示例为 68 bags。无页面错误及横向溢出。发布批次 Node 回归 7/7 通过。
- 随后 PR [#4](https://github.com/RuthlessCreature/SSQ/pull/4) 发布 drywall joint-tape measured seam register 记录。独立复核 ACCEPT；主例152 ft/250 ft卷长=1卷，151.99 ft卷长边界=2卷。Cloudflare Preview deployment `1dbc9f59-71c3-4249-8072-6eac4aaf2244` 与 commit `4913ff703ad17ece667c84af77560dd343d31c8a` 匹配并 success；生产部署与 canonical、JS、目录和 sitemap 均HTTP 200。Edge生产375px/1280px复算一致，无溢出或页面错误；批次全套 Node 回归8/8。
- 随后 PR [#5](https://github.com/RuthlessCreature/SSQ/pull/5) 通过独立 ACCEPT，升级已有 tile-layout canonical 并新增 paint-trial canonical。Preview 发现并修复窄屏 SVG 溢出；最终 Preview `f75370ab-a868-47d9-8b6c-6cfe703e9962` success，Node 10/10。生产两页及模块、CSV、SVG、目录、sitemap均HTTP 200；Edge 375px/1280px复算一致，无溢出或页面错误。
- 本轮累计生产合格内容 `7/2,000`，差额 `1,993`。其中 PR #5 的两篇包含一篇原URL升级和一篇新URL，不是净增两条URL。正式站 sitemap 共26篇记录详情，不能把其余未按新门槛复核的页面全部计为合格。这是站内质量门槛和生产路由口径，不是 Google 索引、用户流量或 AdSense 许可证明。未查证 Google 抓取、Search Console 与 AdSense 状态；未申请复审。

## 选题和样板

首批围绕地板、瓷砖、油漆、石膏板。每类先做 5 个独立任务，示范从测量、选购到验收的多个决策，不按长尾关键词拆文章。下表是提案：与现有 `/records/` 重叠则优先重写或合并，由不同问题补足新增数量。

| 栏目 | 5 个候选任务 | 样板资产 |
| --- | --- | --- |
| 地板 | 连通房间整箱边界、转向后尾料复用、门口过渡线去重、补货风险分账、按施工阶段合并箱单 | 房间标注图、批次表、同规格复算预设和裁切对照 |
| 瓷砖 | 不足整箱边界、居中方案对边条宽度的影响、墙地分购物料、箱损补货、交付盘点 | 网格图、切片复用表、箱批核对表 |
| 油漆 | 不同底面覆盖率试算、点补与整面底漆比较、双颜色分包、斜顶面积、实测小样外推的限制 | 墙面量表、覆盖率敏感性表、SKU/色号订单表 |
| 石膏板 | 4x8 与 4x12 搬运/拼缝比较、墙顶分板、洞口不等于节省整板、分批库存、交付缺件替换 | 板材示意图、摆板表、材料领用与退料表 |

每项选择一个主证据类别：`实测项目`（有授权脱敏原始记录）、`台架或小样实验`（给实验方法和原始输入）、`确定性对照实验`（明确构造、不冒充现场，给公式和原始数据）。厂家资料可支撑规格，但单独摘录规格不算原创内容。取不到资料就换题，不伪造照片、订单、项目、价格、测试结果、审核经历或专业资质。

### 逐篇质量门槛

| 维度 | 分值 | 最低交付 |
| --- | ---: | --- |
| 实用性 | 20 | 说明谁在什么情况下做什么决策，包含明确输出或检查动作。 |
| 独立原创价值 | 25 | 有独立结论和决定因素，有可查原始记录、原创图表、实验对照或交互工具；指出与最接近旧文的差异。 |
| 可复算和正确性 | 25 | 输入、单位、假设、公式或方法、输出和反例都能复核；有按钮时自动验证正文、预设、CSV 与工具一致。 |
| 来源和边界 | 20 | 外部事实给直接来源、型号及核查日期；清楚区分实测/构造/厂家规格，披露风险和不适用条件；权利证明可审计。 |
| 使用体验 | 10 | 可读英文正文、清晰导航、手机可用、至少一个服务于本任务的工具、原始数据下载、图或清单。 |

发布合格线：总分至少 85/100，且各项至少 70%（按 0.5 分记分）；纯换皮、抄袭、虚假来源、重大计算/安全错误、不能履行 CTA 承诺、无法说明独立用途一票否决。每篇均由作者之外的复核者复算和签字；没有独立复核能力则留在候选区。批次另抽 10%，最少 5 篇（小批不足 5 全检），覆盖全部证据类型和边界案例；发现重大问题冻结批次并排查同类内容。以上为站方标准，不是 Google 分数线。

每篇登记 `id, canonical_url, cluster, task, distinct_decision, nearest_existing, evidence_type, source_refs, source_check_date, asset_rights, inputs, expected_outputs, reproducibility_check, editor, reviewer, score, state, commit, deploy_id, verified_at`。发布清单只按 `生产已验证` 的唯一规范 URL 计数；同一内容的翻译、下载、预设、参数、摘要和附属 FAQ 不重复计数。候选和退稿不进入 sitemap 或生产目录。敏感资料仅在受控来源库维护，公网页不泄露地址、个人身份或原始报价隐私。

## 阶段、停线和资源

| 阶段 | 内容累计目标 | 放行条件 |
| --- | ---: | --- |
| P0 基线与修复 | 盘点 20 篇现有案例 | 冻结内容台账；保留现有改动；修工具/案例不符、关键说明、链接和旧页边界；确认预览与生产发布路径。 |
| P1 试点 | 20 篇新增样板，另把现有 20 篇逐一复验、重写或合并；总计目标 40 篇，缺口按独立选题补 | 4 类全部可复算，编辑复核 100%；至少 5 位真实目标读者做代表任务，以能完成测量到采购判断的实际记录评估，记录失败而不虚报。 |
| P2 有证据地扩展 | 100 → 250 → 500 篇 | 每个里程碑重新确认不同任务、证据来源和编辑产能；核对第一批实际需求、订阅/复访或使用反馈（没有数据就写 Unknown）。 |
| P3 规模生产 | 1,000 → 2,000 篇 | 分批上线，每个发布批次不超过 50 篇；批次独立复核、抽检、生产抓取和回滚记录齐全；达到数字不自动放行。 |
| P4 送审与跟进 | 2,000 篇生产已验证 | 73 项全审、无未解决的阻断项；生产、抓取和后台许可核对完成才送审。若站主明确授权提前复审，记录该次里程碑，不能把它说成 100 倍目标已完成。 |

试点记录真实工时和退稿率，再确定日期与资源。量级举例：若 20 篇旧文全部达标，仍须新增 1,980 篇；按每篇合计 4–8 人时仅作容量假设，为 7,920–15,840 人时，试点之后重估，不能把它写成实际用时或承诺工期。不锁死每个栏目配额；证据不足时冻结栏目的扩展，把数字缺口公开留在台账，不拿水文填补。

**停止条件：** 找不到独立任务或可靠证据、无法独立验稿、出现同类批量错算、生产内容低于质量标准、关键页不可抓取或错误版本上线。跨页错误或生产回归影响采购结果时回滚到上一验证部署；未上线的批次退回重审。网站可继续做本地内容工作，但不能把没有凭据说成已部署、没有后台回执说成已送审。

## 已验证进展（2026-12-14 最新内容批次）

### 本轮工作（2026-12-14，drywall fastener 候选）

- 新增 `/records/drywall-fastener-count/`，将紧固件计数与 drywall sheet-area/stock-size 内容区分开。工具只根据用户确认的实际 fastening row 数、单行长度、最大间距与端部退距计数；提供 USG 非防火墙面/天花板 spacing 示例、计算器、CSV 和边界测试。
- 页面数据采用构造算例，不是现场经验；USG 指引不能替代防火系统的 fire-test design、当地规范或具体面板说明。该候选未经独立复核、手机/读者测试，也未进入预览或生产，因此不计入质量门槛和 2,000 目标。
- 本轮新增前分支有25个案例页，本地增加1页为26；当前 sitemap 为38条 URL。Commit `9341f60919f3186c0805ce15e2e840e343f9c28b` 已推送，Cloudflare Pages Preview deployment `5699c952-19e7-45e5-b2d7-ef4aa987009b` success；正文、模块、CSV、records index 与 sitemap 均公网 HTTP 200。该页未进生产，独立复核、手机/读者测试仍缺；累计按生产可访问且逐篇验收的唯一 URL 统计仍为0/2,000。
- 后续批次新增 `/records/deck-face-fastener-count/`：按用户实数板材—龙骨交点计数，限定 Trex 面钉指导，两颗/交点，依实物包装数向上取整。Commit `2b192a03ef2aafb4fb5525d2c9110fa882e65097` 对应 Cloudflare Pages Preview deployment `685aff7b-f1ae-43e8-a918-583cd840748b` success；页面、JS、CSV、索引和 sitemap 均 HTTP 200；浏览器核对180交点→360颗→4包及51交点→102颗→2包。分支 sitemap 39条 URL、27个案例详情。只验桌面，独立领域复核、读者/手机验证和生产抓取仍缺；累计生产达标仍0/2,000。
- 新增屋面订单页 `/records/separate-roofing-component-orders/`，使用 Owens Corning 三种匹配产品资料分别计算主瓦面积包、Starter Strip Plus 边缘长度包和 RIZERidge 屋脊/斜脊长度包；构造例结果63/2/3包。内容修复提交 `fb5b64d2d16aef8926cd1d42b756d8738728dcb6` 对应 Cloudflare Preview deployment `4bbab5aa-e3b5-472b-8e56-89292162c454` success，关键页面和资源 HTTP 200。浏览器校验默认值和精确边界984.01 sq ft→31包，解决之前将输入显示为984.0的精度隐藏问题。本地33/33测试通过，仅桌面检查；独立复核、读者/手机验证、生产部署缺失，仍不计入达标数量。
- 新增 AttiCat attic bag 对照候选 `/records/compare-atticat-insulation-bags/`：在同一实测面积下并排比较官方R-30/38/49/60 coverage table 两种舍入口径，显示更大整袋数；不推荐当地R值或估算给现有保温层补足量。来源表有 Minnesota 专项列，本页明确排除并提示按当地表另核。本地全回归34/34，仍待预览部署、浏览器/手机和独立复核，当前不计目标数量。

以下部署证据对应此前已验证批次；文档更新本身可能触发新的 Pages 预览。后续接手时仍须重新读取最新分支 SHA 和部署状态。

- 内容基线仍是原有 20 个案例；当前 PR 分支 sitemap 为 34 条 URL、其中 22 个案例 URL，包含 2 个新候选页面 `/records/flooring-scope-change-check/` 和 `/records/baseboard-run-cut-plan/`。**通过新质量门槛且生产验证的累计数为 0/2,000**，不把样板、预览或内容扩写冒充合格篇数。
- GitHub 草稿 PR：[RuthlessCreature/SSQ#1](https://github.com/RuthlessCreature/SSQ/pull/1)，分支 `codex/homecalc-sample-quality-20261214`。本轮最新站点内容提交 `b1e4c9a73d1cf5fd3da78b90b692d5178d090542` 已推送。
- Cloudflare Pages 预览 deployment `2a86d357-21f6-4d96-8f8f-05e9f373185d` 对应站点内容提交 `b1e4c9a`，状态 `success`；预览地址为 `https://2a86d357.homecalc-xyz.pages.dev`。踢脚线文章、CSV、索引和 sitemap 已用公网 HTTP 200 检查。该预览不等于生产发布。
- Cloudflare production deployment `8d58a0a3-45b6-45a6-a72a-599c4185a9fc` 仍是 `main` 的 `193cac776efe389773aea2db2bcd55de6d871496`（2026-11-26）；本次没有更新生产。
- 当前 `node --test tool-sites/homecalc/tests/order-math.test.mjs` 为 15/15 通过；`git diff --check` 通过；sitemap XML 可解析且共 34 条 URL。测试覆盖有限的静态契约和算例，不代替浏览器全流程、独立专业复核或真实读者测试。
- Daltile EC1 链接文件标注 ©2012 (2/12)，因此只作历史算例数据引用；两篇油漆页面的 BEHR 覆盖范围已换为当前官方公开指引并注明查验日。实物规格仍需现场标签核对。
- 两份未跟踪的历史审计文档留在工作区，未纳入 PR。Google Search Console 与 AdSense 后台当前状态仍未重新验证，未申请复审。

### 填缝剂内容批次（2026-12-14，预览已核验）

- 新增 `/records/grout-package-threshold/`，包含可交互计算器、公式单位转换、示范阈值算例、CSV、来源和适用边界。页面所用 MAPEI 公式与官方资料一致；K 系数、reserve 和包装规格均明确为需按具体产品/项目核验的输入。
- `node --test tool-sites/homecalc/tests/order-math.test.mjs` 为 16/16 通过，`git diff --check` 通过。测试证明代码算例和静态页面契约，不构成独立专业复核或读者测试。
- 内容提交 `3c48773490ccf214c445ef2fec606303fd210ff6` 已推送到现有草稿 PR 分支。Cloudflare Pages Preview deployment `1dbab606-f85f-433d-b8ce-65e4667ee4f1` 状态 `success`，URL `https://1dbab606.homecalc-xyz.pages.dev`；本次没有触碰生产。
- 该 Preview 的案例页、两个模块、CSV、案例索引和 sitemap 均经公网 GET 返回 HTTP 200。浏览器默认值复核为 5.24 kg/2 个 5 kg 包；将 reserve 设为 0 后动态结果为 4.76 kg/1 包，之后已恢复默认示例。视觉检查限于桌面视口，手机断点仍待检查。
- 当前分支 sitemap 35 条 URL、其中 23 个案例页；合格内容仍为 0/2,000。此候选仍需独立材料专业复核、真实读者测试和后续生产验证；生产部署和 AdSense 状态没有变化。

### Primer 范围敏感性重写（2026-12-14，本地待预览）

- 重写既有 `/records/compare-patch-and-full-primer-quantities/`，不是新增 URL。引用 KILZ PVA 产品页覆盖区间 250–400 sq ft/gal，以构造 patch 面积 48 sq ft 和整面 286 sq ft 展示结果区间；在示例 1 gal 包装下，整面需求从 1 桶跨至 2 桶。补充双范围交互计算器、可下载 CSV、产品指导差异说明和计算局限。
- 引用 Sherwin-Williams 表面准备指导作为品牌特定例子，明确它不是所有底漆/墙面通用规范；是否点涂或整面处理必须依据所选系统，不由面积计算器裁决。
- `node --test tool-sites/homecalc/tests/order-math.test.mjs` 为 17/17 通过，`git diff --check` 通过。页面提交 `90dfd86ff414d8851eeeab57878581fd65d8e866` 已推送。Cloudflare Pages Preview deployment `ad7c1186-0fa3-4627-b3c3-03da35863a96` 状态 `success`，URL `https://ad7c1186.homecalc-xyz.pages.dev`；案例正文、两个 JS 模块和 CSV 均经公网 GET 返回 HTTP 200。浏览器默认值及包装规格改动后的动态结果已验证。此项重写旧候选，不增加 23 个案例 URL 总数；手机视口、独立专业复核、真实读者测试及生产验证仍未完成，不计质量通过数。

### Tile Surface Order Lines 重写（2026-12-14，本地待预览）

- 重写既有 `/records/separate-wall-and-floor-tile-orders/`，不新增 URL。页面和工具分别计算 floor tile、wall tile 两个 SKU 的 carton rounding，以及 edge profile 的线性库存/拼缝可行性；增加可复算 CSV 和下单核对清单。
- 新单测曾发现非法字符串可被 truthy 判断误当成“允许拼接”，已改为只接收布尔输入；补了整根长度和极短输入的浮点边界断言。当前 18/18 测试通过，`git diff --check` 通过。
- 页面提交 `7838e97264e8e783ff3600774a8382906a50757b` 已推送。Cloudflare Pages Preview deployment `b1851e79-5e3e-4aba-9ee8-9a65b03df095` 状态 `success`，URL `https://b1851e79.homecalc-xyz.pages.dev`；案例正文、两个 JS 模块和 CSV 均经公网 GET 返回 HTTP 200。浏览器验证了默认箱数和拼缝关闭时的不可行状态，随后恢复默认值。该重写不增加 23 个案例 URL 总数；手机视口、独立瓷砖专业复核、真实读者测试及生产验证仍待完成，不计质量通过数。

### Takeoff Handoff Audit 重写（2026-12-14，本地待预览）

- 重写既有 `/records/validate-room-takeoff/`，不增加 URL。案例围绕已披露的 flooring order inputs 建立批准行；工具逐项比较 net area/allowance、SKU/coverage、worksheet 显示箱数与其输入重算结果。替代 23.64 sq ft/carton SKU 本身算术可成立，但输出必须判为不同订单，不能沿用批准行的箱数。
- 新增匹配默认行、替代 SKU、错误显示箱数和无效字段的自动断言；本地 `node --test tool-sites/homecalc/tests/order-math.test.mjs` 为 19/19 通过，`git diff --check` 通过。它验证订单行契约，不验证真实场地测量、SKU 标签真实性或铺设布局。
- 内容提交 `535b859b7d4f54d2833424c3a12f79a0b2b50981` 已推送。Cloudflare Pages Preview deployment `058db6de-8e8b-414b-9c3e-2b5bec531642` 状态 `success`，URL `https://058db6de.homecalc-xyz.pages.dev`；案例、计算器模块和 CSV 均经公网 GET 返回 HTTP 200。浏览器验证了 MATCH→HOLD（替代 SKU 的独立算式仍正确）→恢复 MATCH。此项不增加 23 个案例 URL 总数；仍待独立编辑复核、读者任务测试、手机视口和生产验证，不计质量通过数。

### Sloped Ceiling Paint 重写（2026-12-14，PR Preview 已验证）

- 重写既有 `/records/measure-sloped-ceiling-for-paint/`，不增加案例 URL。构造场景为 ridge length 14 ft、span 10 ft、rise 3 ft；斜长 5.83095 ft、两面屋顶净面积 163.27 sq ft、扣除 12 sq ft 开口后的双三角端墙面积 18.00 sq ft。
- 增加尺寸截面 SVG、开口分别扣减、屋面/端墙分开输入 coverage/coats/package 的计算器，以及原始输入与输出 CSV。将 coverage 和包装明确作为示例输入，不冒充厂家保证或现场测量。
- `node --test tool-sites/homecalc/tests/order-math.test.mjs` 为 20/20 通过；覆盖几何算例、过大开口拒绝、非整数涂层拒绝、页面/CSV/索引/sitemap 契约。`git diff --check` 通过；PowerShell XML 解析通过，sitemap 共 35 条 URL。桌面本地浏览器已确认页面渲染及默认计算值，尚未验证手机断点。
- 提交 `f7e738e69974c45e10a152aba14c74d9ce8e23d8` 已推送至草稿 PR #1。Cloudflare Pages Preview deployment `16d74b5f-0bcd-4d1b-b47e-5b5e3969250a` 状态 `success`，URL `https://16d74b5f.homecalc-xyz.pages.dev`；页面、JS 模块、SVG 图、CSV 和 sitemap 均经公网 GET 返回 HTTP 200。桌面本地浏览器核对页面内容和默认动态结果。Production 仍为 `main` 的 `193cac776efe389773aea2db2bcd55de6d871496`；本次未部署生产。仍需手机视口、独立测量/涂装复核和真实读者任务记录，不计质量通过内容。

### Paint Package / Color Lines 重写（2026-12-14，PR Preview 已验证）

- 重写既有 `/records/paint-package-and-color-lines/`，不增加案例 URL。将“颜色/产品不能混单”变成三条独立订单线，并用用户可替换的覆盖率、面积、涂层、余量、两种包装规格和报价比较最低成本整数件组合。
- 默认构造报价给出主色 1.486 gal：一加仑加两夸脱共 $74，对照两加仑 $84；强调色 0.480 gal：两夸脱 $32，对照一加仑 $42；primer 0.168 gal：一夸脱 $16，对照一加仑 $42。额外 0.25 gal 会将主色最低成本选择改为两加仑 $84。价格和包装规格均非零售调查；不合并颜色/SKU。
- 当前 `node --test tool-sites/homecalc/tests/order-math.test.mjs` 为 21/21，覆盖分线、成本最小组合、额外量改变决策、非法规格顺序和页面/CSV/sitemap 契约；官方 BEHR coverage guide 已现场核对，并仅作为产品特定例子。提交 `828bde8c3624efe940f2f154f0a87f814ccb5438` 已推送；Cloudflare Preview deployment `961c26b8-bcd4-4005-be22-9e024b09176f` 成功，URL `https://961c26b8.homecalc-xyz.pages.dev`，案例/模块/CSV/索引/sitemap 均 HTTP 200。Production 未更新。仍待独立采购/涂装复核、手机视口和真实读者测试，不计合格内容。

**送审证据包：** 内容台账、首批和最新批次的复算报告、73 项完整差异审计、Cloudflare Pages 生产部署 ID/提交 SHA、站外 HTTP 和正文版本验证、Search Console 代表页实时检查/索引结果、AdSense 实际站点状态和提交回执。小样测试、模拟 Google UA、公网 `ads.txt` 与 Search Console 索引都不是 AdSense 审核结果。操作以 [Google 的站点送审指引](https://support.google.com/adsense/answer/12176698)及实际后台状态为准。

执行入口：[任务卡](HOMECALC_ADSENSE_100X_TASKS.md) | [Luna 接手提示词](HOMECALC_LUNA_HANDOFF_PROMPT.md) | [既有 73 项审计](2026-12-07-homecalc-adsense-rejection-audit.md)。

### 2026-12-14 新增候选

- 新增 `/records/laminate-expansion-clearance/`：按 Pergo Laminate Installation Guide v07.2026 对照标准、很低相对湿度和高湿三种边界净空示例，提供输入式计算和 CSV。完整 Node 回归 28/28、`git diff --check` 通过；Commit `e337a29` 对应 Pages Preview `04db3621-04e3-4a3a-9e11-11a6b6c5d34b` success，页面/模块/CSV/sitemap 公网 GET 200。浏览器核验默认8.0 mm、宽度10.5 m时10.5 mm、超13 m报错清除旧结果、高RH显示10.0 mm；未测手机视口。此次只增加1个分支候选，尚待独立复核、读者任务和生产抓取，**生产合格数仍为0/2,000**。
- 新增 `/records/joint-compound-pail-estimate/` 与 `/records/caulk-cartridge-coverage/` 两个不同采购任务页，分别引用 USG 近似接缝剂覆盖率与 DAP 产品指定珠径下的包装覆盖率；各自含英文正文、交互计算器、CSV 和测试。完整 Node 回归 30/30，含整包装阈值和CSV列数断言。Commit `94985db` 的 Cloudflare Preview deployment `406b9cc9-135c-48c8-8ad0-f4ebe91346d9` success；页面、工具模块、CSV、records index和sitemap公网GET 200。浏览器已复算两页默认及阈值变化；未测手机视口。分支 sitemap 为37 URL、25个案例详情；两页尚待独立复核、读者测试和生产抓取，生产合格数仍为**0/2,000**。
- 新增 `/records/estimate-post-hole-concrete-bags/`：从圆柱孔体积扣除同深度方/圆柱post displacement，再按当前产品yield计算整袋数；含逐步复算、来源边界、输入/输出CSV、原创截面图及交互工具。构造6孔场景得10.114306 cu ft、按示例0.60 cu ft/袋为17袋；页面明示非现场测量/基础设计。全套40/40测试、JS语法、diff-check通过；当前工作分支sitemap为46 URL、34个案例详情。代码尚未推送或生成Preview，本项尚无公网/浏览器/手机验证、独立复核及生产部署证据；**生产质量合格仍为0/2,000**。

### 2026-12-15 laminate joint-sequence candidate

- 新增 `/records/check-plank-joint-sequence/`，填补“方向页只检查边界尺寸、不检查相邻排端缝错开”的明确空缺。用户输入净跨、实测板长、选定产品说明中的最小裁片长度/错缝距离及逐排起始裁切长度；页面逐排计算端裁片、全板、相邻排最近端缝距离和“不复用尾料”的粗板坯数。示例 192 in 净跨、48 in 板长、起始长度 24/36/24/36 in：4排共20块粗板坯、示例错缝最小12 in；把第二排改为30 in则最近端缝仅6 in，未通过11.82 in筛查。
- 引用 Pergo Laminate Installation Guide v07.2026 的具体说明（首尾板长度>200 mm、相邻排端缝至少300 mm；图示为>300 mm），只作为品牌特定示范，不泛化为所有产品要求。因 300 mm=11.811... in，工具采用严格高于300 mm的11.82 in默认筛查值。内容标明构造输入、非安装图、非最优尾料排料、非箱数。两轮独立复核、手机/桌面Preview交互已完成；真实目标读者任务和生产验证待完成。
- 独立复核两轮发现并推动修正：11.81 in低于300 mm；11.82 in为300.228 mm。已采用图示严格高于300 mm的保守筛查口径，并清除残留旧值文案。复核确认示例算术正确、与方向页任务不同；真实Preview Edge 375×844及1280×900实测均无横向溢出，CSV输出5行且默认行值一致。修改前sitemap为53条URL、41个案例详情；当前为54条、42个案例详情（`/records/`索引不计详情）。Preview `1f3de83c-efa0-4e6e-a1f1-bfd432f3d584` success，正文/模块/CSS/索引/sitemap均HTTP 200。生产canonical route仍404；读者任务待完成，Preview和本地候选不计生产合格数，累计仍0/2,000。测试环境的Cloudflare Insights RUM请求失败，页面脚本无错误。

### 2026-12-15 drywall tape seam-register candidate

- 新增 `/records/estimate-drywall-tape-rolls/`：针对已批准板材布局后按实际平缝、butt joint、内角的逐条线性长度清单核算一类兼容胶带需要多少整卷。与 drywall 面积/板数、腻子按面积估桶、到货盘点分属不同环节；不能从地面面积推断接缝长度。
- 来源：USG/CGC Sheetrock 安装指南的布局图标注替代板材排布对应12与16 linear ft接缝，并分别说明平缝/内角埋带；USG paper joint tape 产品页描述其用于平缝和内角。2014年加拿大指南仅支撑“布局影响缝长”的解释，不被当成现行美国规格。包装长度与接缝尺寸都由用户输入。
- 构造清单为平缝60+48ft、butt joint28ft、内角8+8ft，总152ft；按构造标签250ft/roll示例为1卷、名义余量98ft。无默认损耗率、接头搭接、选材或施工批准。全套Node回归52/52、两个模块语法检查和`git diff --check`通过；独立复核ACCEPT。Cloudflare Preview `8068b781-9d60-45c7-9923-54bfc4d2b672` 对应提交`78eb33c`且部署success。页面、两个模块、CSS、索引、sitemap均HTTP 200；Edge真实Preview 375×844及1280×900无溢出，250.00ft恰好1卷、250.01ft为2卷，CSV 7行，非法输入清理旧结果。测试环境Cloudflare Insights RUM请求失败，主功能无页面错误。Production route仍404；目标读者任务未完成，候选不计入0/2,000生产合格数。当前sitemap55条URL、43个案例详情（不含`/records/`索引）。

### 2026-12-15 sealant joint-volume candidate

- 新增 `/records/estimate-sealant-volume-by-joint-size/`，按用户已核准的接缝宽度、密封深度和长度计算矩形近似体积，再按输入包装净容量取整；这与 DAP 固定 bead 规格的线性覆盖率计算输入不同，但独立索引价值仍需独立编辑确认。
- 构造例：20×10 mm×10 m=2,000 mL；26×13 mm×10 m=3,380 mL；合计5,380 mL，假设包装800 mL得7包、名义余220 mL。800 mL是虚构算术输入，不表示实际销售包装；无测量、报价或实测耗用。
- 依据 Sika U.S. [Sikasil-728 NS Product Data Sheet](https://usa.sika.com/dam/dms/us01/x/sikasil_-728_ns.pdf)，仅用于示范特定产品有自己的 joint design、包规和尺寸相关coverage；不外推为普适设计。工具不决定接缝、背衬、产品兼容性或施工。
- 独立复核前两轮 REJECT 的缺陷均已修正，第三轮 ACCEPT：整包边界采用定点BigInt；结果/CSV保留4位体积小数，最小支持输入`0.1×0.1 mm × 0.01 m`输出`0.0001 mL`；示例和来源限制已澄清，CSV前导公式防护与30行提示已加固。全站Node测试53/53、模块语法检查与`git diff --check`通过。提交`f1d43f0eea3aefba190e01d8178d333d773e0ed1`已推送；Cloudflare Preview deployment `e816ee9e-97b5-48c2-b0cb-5e6206f14e5c` success，URL `https://e816ee9e.homecalc-xyz.pages.dev`。正文、两个模块、CSV、records索引和sitemap均公网200，sitemap56条URL/44个详情记录。Edge真实Preview在375×844和1280×900无溢出/页面错误，样例5,380mL/7包/余220mL，400mL整包边界2包，402mL进位3包，CSV相符。生产canonical路由仍404，不计生产合格数。

### 2026-12-15 drip-edge stock by run candidate

- 新增 `/records/count-drip-edge-stock-by-run/`：按各独立屋檐/山墙边实测长度、选定库存条长度和接头搭接量分别计算金属 drip-edge 条数。公式为`max(1, ceil((L-J)/(S-J)))`，再汇总各运行数量；不将角落/间隔跨段拼成一条，不假定不同屋边的余料可重复利用。
- Owens Corning February 2024 Drip Edge Installation Technical Bulletin 10022496-C 表示相邻金属件最小搭接2 in，并提示地方规范及佛州特殊安装选项。来源只支持2 in的厂家案例，页面把搭接作为用户可替换值，不将其泛化为法规。
- 构造值32/28/24/24 ft、10 ft stock、2 in overlap，按边分别为4/3/3/3根，总13根、9个接头、108 ft净长、130 ft采购长度、1.50 ft接头搭接、20.50 ft名义剩余。首轮独立复核发现输入无限上限可能令JS整数失精，现按输入端和工具端共同限制至1,000,000 ft/in，采用整数单位ceil公式；第二轮ACCEPT。回归测试现含长度、stock、lap三类超界拒绝。全站测试54/54、脚本语法与diff-check通过。提交`a7f52ae3d85c0cae8aaa7cf3214e1d2fee50b52b`的Cloudflare Preview deployment `45f8d921-caf9-4e5a-ae63-eba93c9982ea` success（`https://45f8d921.homecalc-xyz.pages.dev`）；正文、模块、CSV、索引、sitemap公网200，sitemap57条/45个案例详情。Edge真实预览375×844和1280×900无溢出/JS错误，默认13根/108ft/1.5ft lap，修改单段到10.01ft后11根/86.01ft，CSV一致。生产路由404，未生产上线，不计质量合格数。

### 2026-12-15 deck board stock-option quote candidate

- 新增 `/records/compare-deck-board-stock-options/`：针对每条已确认“必须由单块板连续覆盖”的所需裁切长度，按输入的库存板长和单价分配最低报价且长度足够的选项；显示未覆盖行、名义余料及分 SKU 板数。与 deck face-fastener 页面任务不同；不跨行回收余料、不拼接、不做排料或结构判断。
- 来源为 Trex 官方产品下载页与 2024 Decking Installation Guide “Gapping and Overhang”章节，支持按特定产品指南处理 end-to-end 和 width-to-width gaps。裁切长度、库存规格和报价由使用者按项目/商家资料输入；页面没有编造零售价格，明确当前指南和其他品牌要求可能不同。该来源只支撑产品边界说明，不替代领域复核。
- 构造例5行，所需长度11.5、11.5、15.5、15.5、9.25 ft；选用输入报价12ft/$18、16ft/$24、10ft/$15，合计5板/$99、名义余料2.75ft。首轮测试暴露CSV样例行名和字段格式与代码导出不一致，已修复。全站Node测试55/55、两个模块语法检查、`git diff --check`及静态链接/sitemap完整性测试通过。提交`05994c053b4d9cc9b3416aaeb40845b9624429fb`已推送。Cloudflare Preview deployment `3af89427-c5ff-40fa-8ea5-e248a875f803` success，URL `https://3af89427.homecalc-xyz.pages.dev`；正文、模块、CSV、`/records/`索引、sitemap均HTTP 200。Edge真实Preview在375×844与1280×900算得5行覆盖/$99/2.75ft余料且无横向溢出；浏览器记录Cloudflare Insights RUM跨域失败，但主功能无JS异常。生产canonical URL返回404。独立领域复核和真实目标读者任务仍待完成；本地/Preview均不计入2,000。生产合格累计仍`0/2,000`。

### 2026-12-15 roof underlayment roll candidate

- 新增 `/records/estimate-roof-underlayment-rolls/`：按屋面坡面分项面积之和与用户确认的垫层产品“每卷覆盖面积”计算整卷数量。区别于既有屋面瓦组件包数、坡度换算和金属滴水边条数；不从裸卷长宽推有效覆盖，也不决定附加自粘层、排版、规范或储备量。
- Owens Corning DeckDefense 官方产品页给出250 ft × 48 in卷、937 sq ft覆盖并明确该覆盖含3-in overlap；裸矩形名义面积1,000 sq ft。此937只作为对应产品示例，覆盖值须随具体包装/说明替换，不泛化到其他产品。来源于 https://www.owenscorning.com/en-us/roofing/components/products/deck-defense ，查验日期2026-12-15。
- 构造输入为1,100+774=1,874 sq ft，按937 sq ft/roll刚好2卷；1,874.01则为3卷。全站Node测试56/56、两个模块语法、diff-check、CSV样例及静态链接/sitemap测试通过。提交`a6edc21acd50acdda4af596864b9a52f09627f93`已推送；Cloudflare Preview deployment `e7b18ab0-bfc4-4f08-87a7-0738f32cb1e0` success，URL `https://e7b18ab0.homecalc-xyz.pages.dev`；页面、模块、CSV、索引和sitemap均HTTP 200。Edge真实Preview在375×844及1280×900复核默认2卷、1100.01+774面积输入后3卷、CSV与正文算例一致，无横向溢出和页面异常。生产canonical URL返回404。独立领域复核和目标读者任务仍待完成；本地/Preview均不计入2,000。生产合格数仍为`0/2,000`。

### 2026-12-15 bagged vs bulk mulch quote candidate

- 新增 `/records/compare-bagged-bulk-mulch-purchases/`：对多个分别选定面积/新增厚度的花坛分区核算体积；袋装整袋取整；散装按供应商最低量和订单步长取整，再加入实际配送费；给出两种输入报价的总价及bulk delivery break-even fee。与单区乘面积的noindex mulch工具相比，新增同订单多深度分区和供应商商务条款的采购选择。
- 园艺边界依据 Penn State Extension home-fruit planting 的2–3 in settled mulch说明及避免接触树干/茎；UMN Extension general landscaping 2–4 in guidance与树干留空圈建议。明确因植物、地区、材料不同，深度是用户输入不是本工具处方。来源：https://extension.psu.edu/applying-mulches-in-home-fruit-plantings 和 https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health ，查验日2026-12-15。
- 构造样例：240 sq ft×2 in + 160 sq ft×1 in =53.3333 cu ft；2 cu ft/袋、$5.50/袋=27 bags/$148.50；bulk $54/yd、0.5yd增量、1yd最低量需2yd；配送$41时总额$149.00、delivery break-even $40.50。Node全套57/57、两个模块语法、CSV样例、链接和sitemap测试通过。Commit`840575412963c68053eb7377a096efd78f63e7db`已推送；Cloudflare Preview deployment `bd95b86b-5e8e-419e-b2c1-e129a17caf28` success。页面、模块、CSV、索引、sitemap均HTTP 200；Edge真实预览375×844及1280×900默认结果袋装省$0.50，改配送费至$40后散装省$0.50，break-even $40.50、CSV相符、无横向溢出和页面异常。生产canonical URL返回404。独立编辑复核和真实目标读者任务仍缺，不计2,000；生产合格数仍0/2,000。

### 2026-12-15 flooring remnant-to-starter match candidate

- 新增 `/records/match-flooring-offcuts-to-row-starts/`，针对“布局已批准、排头裁片已列清单后，手头的同规格尾料能否供给这些裁片”进行一对一匹配。每个测量尾料和排头需求最多用一次，按长度升序找最短可容纳项；考虑用户输入锯缝和产品规定的最小片长。不会设计全屋排版、验证排缝或计算新板总采购数；新料可为多个未匹配短裁片共用、余料可能再次利用，页面明确不推断这些。
- 依据 Pergo Laminate Installation Guide version 07.2026 page 4：此特定指南示例要求首尾板长>20 cm、相邻排端缝距至少30 cm。工具预设7.88 in是严格超过20 cm的保守换算；对照排缝规则仅提醒另核，不将Pergo规则推广到其他牌子。
- 构造例：尾料8.12/15/20 in，排头8/11/18 in，锯缝0.125 in；8.12无法供8.0+0.125，升序匹配改用15供8、20供11，18未匹配。修正页面叙述后全站Node 58/58、模块语法、fixture/本地链接/sitemap和diff-check通过。之后新增性质测试：对长度1-5千分之一英寸单位的所有至多3条尾料/裁片组合（24,180个案例），将贪心匹配数与暴力枚举最优匹配数逐一比较，59/59全站回归通过。Commit `3d67ca8e3391fcbe55302a5f58d74584d71ec61d` 已推送；Cloudflare Pages Preview `fd444c95-f075-40d0-8342-42df8d480f32` success，URL `https://fd444c95.homecalc-xyz.pages.dev`。Edge真实Preview 375×844与1280×900计算结果及CSV一致，默认2/3匹配，无横向溢出。浏览器有Cloudflare Insights RUM CORS错误，未见计算功能故障。独立 laminate 专业复核、真实读者任务、生产部署/验证仍未完成，不计2,000。生产合格仍0/2,000。
- 修复复核指出的CSV独立复算缺口：现在完整导出所有测量尾料（包括未用库存）、排头需求、锯缝/最小片长/母板长度、状态、分配关系和余量；页面明确额外修边不计入那一刀kerf。独立复核 ACCEPT 90/100（实用18/20、原创22/25、复算22.5/25、来源边界19/20、体验8.5/10）。全站Node 60/60、模块语法和`git diff --check`通过。Edge本地375×844/1280×900实际交互默认2/3匹配，CSV 10行含全部参数和未使用尾料；标签冲突时新行唯一，输入变化清空结果/CSV，无页面错误和横向溢出。提交`d77f437a226038e802f185a8ce492c013961d35d`已推送；Cloudflare Pages Preview deployment `d74be061-c17d-49eb-a5a3-90be9dfd410a` success，URL `https://d74be061.homecalc-xyz.pages.dev`。线上正文、模块、CSV、索引、sitemap均HTTP 200；sitemap 62 URLs；Edge真实Preview两种视口默认2/3匹配、CSV含全量10行及参数、无脚本错误、失败响应或横向溢出。生产canonical URL仍非本部署目标，之前记录为404；本次不发布生产。该 ACCEPT 仅为站内候选质量门槛，仍无Google抓取、AdSense后台状态、真实读者任务证据；生产合格数保持0/2,000。

### 2026-12-15 measured paint-trial coverage candidate

- 新增 `/records/record-observed-paint-coverage/`，针对“先做可比小块试涂后，如何用实耗量判断整面采购包装数”这一读者自有数据任务。输入测试面积、试涂层数、实际消耗体积、目标面积/涂层、已选包装尺寸及准确产品标签区间；按`trial area × trial coats / gallons used`得观察单层覆盖率，再将目标总面积-涂层数除以观察率并向上取整包装。输出覆盖率是否落入用户填入的标签范围、标称余量及少买一件所需的覆盖率阈值。
- 依据BEHR当前`i300 Interior Semi-Gloss PR370`产品页（2026-12-15核对），其产品特异示例区间为300–400 sq ft/gal，并说明依赖施工法/底材孔隙度且未含喷涂损失。链接的PDF TDS修订于2020-06，页面已明确其版本并要求以当前容器标签/说明复核；不推广为所有涂料通用值。
- 构造值120 sq ft试涂×2 coats/0.700 gal得342.86 sq ft/gal/coat；480 sq ft目标×2 coats需2.800 gal，按1-gal包装为3件、标称余0.200 gal；买2件的临界观察覆盖率为480 sq ft/gal/coat。构造输入/CSV均声明非现场测量。新增可交互计算器、计算CSV、计算流程SVG，并从既有标签范围页面增加导流链接。浏览器验收时发现默认 coverage range 输入因HTML `min` 与 `step`基准不一致而无法提交，已修正并增加静态契约回归；又发现无效编辑会保留旧结果，改为输入变更时清除结果/下载。全站Node回归60/60、两模块语法检查、`git diff --check`通过；含整包边界、标签区间内/外、输入精度和fixture复算。Commit `398ee0cd8b5d3a54af35afcc7286b190f2ed9a1b` 已推送；Cloudflare Preview `770a8ad4-6325-4e06-81b6-b7e1510fa970` success。正文、两个模块、CSV、SVG、索引、sitemap HTTP 200；Edge 375×844/1280×900实际验证默认2.800 gal/3包、CSV一致、0.251 gal输入变为2包、非法0输入清旧结果、无横向溢出。Insights RUM CORS/资源错误为外部遥测，不影响页面。分支sitemap 62 URLs/50详情；生产canonical URL 404。独立涂装专业复核和真实读者任务仍缺，不计生产`0/2,000`分子。
