# HomeCalc 执行任务卡

依据：[扩展计划和质量门槛](HOMECALC_ADSENSE_100X_PLAN.md)。卡片负责人是角色，未假设已指派人员。状态用 `待办 / 进行中 / 待复核 / 已验收 / 阻塞`；完成必须关联证据。历史测试和草稿不是卡片验收。以下按依赖排期，工时由试点校准。

## HC-01 · P0：建立真实基线

- 执行：Luna，依赖无。读 `adsense-site-auditor` 及其要求、既有 73 项审计、README、源码和当前 Git diff；核对 sitemap、旧页和 Cloudflare 生产项目。保留本地改动和未跟踪报告。
- 产出：仓库/生产 SHA 或部署 ID、URL 分类及证据日期、内容台账起点、未完成任务及权限清单。为每个现有案例标记 `保留 / 重写 / 合并 / 下线` 与理由。
- 验收：32 条 sitemap、20 篇案例和 38 个旧 `noindex` 作为已看到的历史起点；接手时若不一致，列出差异和原因，不覆盖历史分母。任何看不到的私有状态标 `Unknown`。
- **本轮 HC-01 实际核验（2026-12-14）：** Cloudflare production deployment `8d58a0a3-45b6-45a6-a72a-599c4185a9fc` 对应 `main` commit `193cac776efe389773aea2db2bcd55de6d871496`；公网 production sitemap 返回 200，共 32 条 URL、20 个 `/records/` 详情。接手时分支 `codex/homecalc-sample-quality-20261214` 的站点内容 commit 为 `63a5929306076d37013bd038ec3573472c4cfa26`；本地 sitemap XML 可解析，共 34 条 URL、22 个案例详情，74 个 `index.html`、39 个 `noindex` 文件。对应 Pages Preview deployment `3964d03f-7e7b-4ee1-be64-addfd8f72c69` 状态 success，不算生产。`adsense-site-auditor` reference 与既有拒审审计逐项匹配 73/73 个唯一 ID。两份未跟踪历史审计保持未暂存、未修改。AdSense/Search Console 私有后台和真实 Google 抓取仍为 Unknown。
- **生产已知差异（2026-12-14 历史快照）：** 当时生产地板正文没有 `#flooring-order-record` CTA，生产工作表脚本未包含 22.4 sq ft/carton 修复预设，按新门槛计数为`0/2,000`。随后已选择性发布一篇独立验收的新内容，当前分子为`1/2,000`；原20篇基线尚未逐篇重验，不能自动计入。
- 工作表几何边界补了回归：10×10 ft 房间减去 12×5 ft 扣除项，面积函数可算出 40 sq ft / 4 箱；页面同时明确其不检查扣除项能否放入房间、不检查重叠或排版。该测试验证“只按面积算、不得声称几何可行”，不是几何布局验证功能。

## HC-02 · P0：修复文章与计算器契约

- 执行：Luna，依赖 HC-01。接住已有地板修复，核对所有核心案例按钮及页面静态算式；明确工作表的面积算法与布局限制。可证明不可能的输入做校验，无法判断的情况在输入/结果处标出边界。
- 产出：修复、测试和运行记录。若实现能判断矩形包含关系的模式，用明确单间或分区输入；不要用简单边长比较误拦可能旋转放入的矩形。
- 验收：从地板正文点击链接，真实载入 22.4 sq ft/箱、10% allowance、三间尺寸，得到 211.75 sq ft、10 箱、224 sq ft；CSV 一致。独立 Shaw 对比仍是不同预设。覆盖 `10 × 10 ft` 与 `12 × 5 ft` 反例（拒绝或明确标为未经几何验证的估算，不能声称可铺）。原有 `node --test tool-sites/homecalc/tests/order-math.test.mjs` 及新增跨页测试通过。
- 2026-12-14 Preview 实测：从 `/records/flooring-order-record/` 点击“Recalculate this example”后进入 `/tools/material-order/#flooring-order-record`。浏览器实际读取三个 Include 区域 `13.5×11`、`5×2.5`、`9×3.5 ft`，10% allowance、22.4 sq ft/carton；页面显示净面积 192.5 sq ft、含 allowance 211.75 sq ft、10 cartons、采购面积 224 sq ft、超出 12.25 sq ft。2026-12-14 复测的 Preview commit `63a5929306076d37013bd038ec3573472c4cfa26` / deployment `3964d03f-7e7b-4ee1-be64-addfd8f72c69` 从正文 CTA 再次点击并显示同一结果。`orderCsv` 自动断言包含 `"Illustrative flooring carton",22.4,0,10,224,12.25,0`，由同一预设对象计算。下载文件本身本轮未另行实读，因此 CSV 文件端到端仍待核验；生产仍未修复。

## HC-03 · P0：治理遗留内容与可信入口

- 执行：Luna、编辑，依赖 HC-01。按意图逐页核对重叠、断链、发布日期和责任信息；相同任务归并，只有等价后继页才 301，确定不保留的页按现行站点策略正确返回 404/410。隐私说明与实际数据流一致，纠错联系方式实测。
- 产出：旧 URL 处置表、站点导航和索引清单。
- 验收：不把 `noindex` 当审核隔离；sitemap 内没有重定向、旧域、404、`noindex` 或空正文。首页可达四个主题、工具、方法和反馈，桌面及手机通过。

## HC-04 · P1：建立选题、证据与版权台账

- 执行：编辑、资料负责人，依赖 HC-01。每类提交至少 5 个独立用户决策，登记最相近页面、差异、证据类别、来源、授权、公开边界和预计输出。
- 产出：选题卡与来源登记；构造实验数据包或授权脱敏素材。不保存公开网页不需要的工程私料；没有索引/用户数据时不要虚构主题热度。
- 验收：首批候选逐项说明是否要先合并或重写；证据来源能回到原始数据或厂家资料，未经许可素材不进入生产。

## HC-05 · P1：交付四类最小样板

- 执行：编辑、实现人，依赖 HC-02、HC-04。每类先各做一篇完整案例，再扩到每类 5 篇新增；同时重验基线 20 篇。
- 产出：原始输入、公开英文正文、关键决策图表/清单、可重放算例或下载表、工具链接及自动断言。
- 验收：复核者不看作者答案，能从输入得出同一结论；每篇通过计划的 85 分标准与一票否决规则。没有现场资料时如实标示证据类型；四类各有可完成的示范任务。
- 当前推进：本地新增填缝剂包装阈值案例及交互公式计算器，来源与测试记录见 `HOMECALC_CONTENT_INVENTORY_2026-12-14.md`。该页仍是候选，不替代四类样板和独立复核；未部署前不计质量通过数。
- 当前推进：重写现有 patch/full-primer 候选，增加厂商覆盖率区间的桶数敏感性比较、双情境计算器和 CSV；17 项本地测试通过。该工作改进旧 URL，不增加案例计数；待 Preview、公网核验、独立复核与读者任务验证。
- 当前推进：重写墙砖/地砖/线性边材分单页面，新增独立 SKU 算量、线性件拼接约束计算器和 CSV；18 项本地测试通过。该工作改进旧 URL，不增加案例计数；待 Preview、公网核验、独立复核与读者任务验证。
- 当前推进：重写 takeoff 二次审核页，加入 approved-vs-worksheet 范围/SKU/箱规/箱数交接检查器和替代 SKU mismatch 重放；19 项本地测试通过。该工作改进旧 URL，不增加案例计数；待 Preview、公网核验、独立编辑复核与读者任务验证。
- 当前推进：重写既有斜顶油漆案例，增加对称屋顶截面图、坡面及三角端墙独立算量、开口扣除、分涂层交互估算与 CSV。构造算例为 163.27 sq ft 屋面、18.00 sq ft 净端墙；全套 Node 回归 20/20 通过，Preview 页面/模块/图/CSV/sitemap 公网 GET 均 HTTP 200。沿用原 URL，不增加案例数；待独立复核、手机视口和读者测试、生产验证，不计质量通过数。
- 当前推进：重写既有涂料产品/颜色分线案例，增加三条彼此隔离的订单线、两种包装的最低报价组合优化、显式余量情景和 CSV。默认构造值复现主色 $74 对比 $84、accent $32 对比 $42、primer $16 对比 $42；全套 Node 回归 21/21 通过。PR Preview `961c26b8` 的案例、计算模块、CSV、索引和 sitemap 均公网 HTTP 200；沿用原 URL，不增加案例数。待独立复核、手机视口和读者测试、生产验证，不计质量通过数。
- 新增油漆试涂覆盖率候选 `/records/record-observed-paint-coverage/`：以读者输入的测试面积、涂层数和实耗量计算观察单层覆盖率，再估计目标表面油量、整包装数和少买一件的覆盖率阈值。构造输入120 sq ft、2 coats、0.700 gal得到342.86 sq ft/gal/coat；480 sq ft、2 coats需2.800 gal，1-gal包装取3件。BEHR i300 PR370的300–400 sq ft/gal只用作产品特异示例区间，且标出关联TDS修订于2020-06；样例未伪装成实测。全站60/60通过；Preview `770a8ad4` 浏览器完成375/1280视口、有效默认结果、CSV一致、修改后重算和非法输入清旧结果验证。仍待独立涂装复核、真实读者任务和生产验证，不计质量通过数。
- `/records/estimate-post-hole-concrete-bags/`：独立复核首轮REVISE 82.5，原因是CSV缺公式、单孔舍入值乘六与总量有2e-6 cu ft表观差异。已将范围/公式/袋数规则纳入动态及静态CSV，标注总量使用未舍入值；修复无柱模式下disabled输入被FormData漏掉的问题、Blob URL清理及窄浮点边界误进位。第二轮独立复核 ACCEPT 89/100。构造6孔（12 in直径、30 in填充深、4 in方柱）净量10.114306 cu ft；按0.60 cu ft/袋为17袋。QUIKRETE官方数据表确认其80 lb Concrete Mix近似yield为0.60 cu ft；不把Fast-Setting post calculator结果当作同产品基准。全站Node 60/60、语法与diff-check通过；Edge本地375/1280验证默认17袋、无柱20袋、整袋边界恰好2袋/略超为3袋，CSV含公式且无错误/溢出。提交`b718496db2e2363bad0a84921764a7b7d2b3744d`推送后，Cloudflare Pages Preview deployment `38123beb-7fed-466a-91eb-0fa9d6cdd0b6`成功（`https://38123beb.homecalc-xyz.pages.dev`）；正文、模块、CSV、索引和sitemap均HTTP 200，sitemap 62 URLs。Edge真实Preview在375×844/1280×900验证默认17袋、无柱模式20袋、略超边界3袋、CSV方法字段、非法输入清旧CSV；无溢出、页面错误或失败响应。生产该canonical路由仍HTTP 404；没有真实目标读者任务或Google抓取证据，不计生产质量合格数。
- `/records/estimate-solid-stair-concrete/`：新增“已核准的实心等高阶梯截面，按构造尺寸估算总体积及袋装混凝土采购量”案例，区别于圆柱孔几何扣减。构造输入5级、7.25 in rise、10 in tread、48 in宽、0.45 cu ft/袋；截面积1087.5 sq in、体积52200 cu in = 30.208333 cu ft，需68袋，名义余量0.391667 cu ft。示例数据非现场测量；明确排除结构设计、平台/空腔/斜板/钢筋/基础和规范判断。QUIKRETE官方 No. 1101-60 TDS（2022-10修订）支持近似袋产量，产品及规格限定已标注。独立复核首轮87、第二轮83（REVISE，发现低于min的正数仍可经实时输入算成0袋并保留CSV）；修复UI有效性检查、模型最小值校验及清除旧下载后，第三轮 ACCEPT 89/100。全站Node 62/62、JS语法和diff-check通过；Edge 375×844/1280×900默认30.208 cu ft/68袋、改4级为20.139 cu ft/45袋、极小输入提示范围错误并移除CSV，均无溢出/脚本错误。代码提交`1697b02ca076f196ce4f54eedae7537626f76121`已推送；Cloudflare Pages Preview `03974f6e-c939-4a92-b72f-2f473024a2ca` success（`https://03974f6e.homecalc-xyz.pages.dev`），部署commit SHA一致。文章、两个计算模块、CSV、SVG、记录索引与sitemap均公网HTTP 200。生产canonical URL当前HTTP 404，故不计生产合格数；未取得Google抓取、真实读者任务及AdSense复审证据，生产合格数维持`0/2,000`。
- 当前推进：重写两阶段地板订单案例，修正分阶段时未从后续需求中结转首阶段余箱的旧算量表达。新增一次买齐/分批模型，将配送、未来价格、存储、阶段取消概率和假设的退货回收额显式纳入；构造算例的 9 箱是合计计划分配，首阶段分配 5 箱、后续分配 4 箱，但后续实际补货必须先扣阶段边界时可用的未开封库存。默认模型成本 all-now $538、staged $559.25。提交 `8a4decc0995964181f963b9cc4216964b6f6c1de` 的 Node 回归 22/22 通过；Cloudflare Preview `f62bf5c2-451e-490c-af0c-d919d39368a0` 成功，`https://f62bf5c2.homecalc-xyz.pages.dev` 页面、两个 JS 模块、CSV、索引和 sitemap 公网 GET 均 HTTP 200，浏览器默认结果及 100% 完工概率情境已验证。本页沿用旧 URL，未增加案例计数；仍待独立复核、手机视口和真实读者任务、生产部署，不计质量通过数。
- 当前推进：把两个高度重叠的 drywall 页面并入核心记录。整合双面门洞隔墙、两面 10x8 的 4x8/4x10 stock area comparison，以及分列的墙面/天花板例；新增两张可响应缩放的几何 SVG、CSV 和 USG 官方规格/安装指南来源，图示明确不是可施工排板。旧 `/records/drywall-stock-sheet-check/` 和 `/records/schedule-wall-and-ceiling-panels/` 已从导航/sitemap 移除，配置 301 到主记录。专门跨页与算量测试纳入全套 23/23 通过，`git diff --check` 通过。2026-12-14 Preview `0a75cf76-b4ed-4bc3-a0f2-d311f049165e`（head `8c4743cc038dcdbd93f1fffdae9cd7b0bf1cba2c`）：主记录、两张 SVG、CSV、样式、记录索引和 sitemap 均 HTTP 200；两个旧 URL 均 HTTP 301 至主记录；浏览器检查正文、表格、来源链接和图示替代文本。仅为 Preview，不增加合格篇数；手机视口、石膏板专业独立复核、真实读者任务和生产验证仍未完成。
- 当前推进：扩充既有 material-delivery reconciliation 案例：新增逐条录入订单数、送货单数、实点数、匹配可用数、标签覆盖率和规划目标的交互核对器，按 HOLD exception / reconcile counts / coverage short / counts match 分流；正文公开公式与优先顺序，避免计算器变成黑箱。构造例 5 箱记录、5 箱实点、4 箱核实，得 61.96 sq ft 对 62.30 sq ft、差额 0.34；异常箱确认可用后为 77.45 sq ft。第一版 Preview 的浏览器检查发现表单分组过窄，已改为单列并加入 CSS 契约断言。全套 Node 回归 23/23 通过，`git diff --check` 通过。修正版 Cloudflare Preview `9792110a-d927-467e-88f6-9592ad23c616`（head `f14cd91df3e51643afbc18731a6108684beb7320`）正文、模块、CSV、样式、索引、sitemap 均 HTTP 200；浏览器实际核验 HOLD→AREA COVERED 与 RECONCILE COUNTS。桌面 1280px 与手机 375px 已目视检查，手机 `documentWidth=360 < viewport=375`，控制台无错误。沿用现有 URL、不增加篇数；独立复核、真实读者任务和生产验证未完成，当前不计合格数。
- 当前推进：重写既有 tile-batch-spares 记录为“完工后按自定整砖储备计算最多可退整箱”，避免与 delivery reconciliation 的到货核验重复。补入单一产品线 closeout 流程、未开封箱/松散完整匹配砖/切割余片分栏、构造例 `2 cartons x 10 tiles + 3 loose = 23 tiles`，自定保留 4 片时整箱边界为最多 1 箱、退后留 13 片。新增交互算式、CSV、返回资格开关和术语边界；不对维修概率或应留片数作无证据推荐。测试覆盖整箱边界、储备增加、供应商不接受退货、库存低于储备、非法输入及页面/CSV/导航/sitemap 契约；全套 Node 回归 24/24 通过，`git diff --check` 通过。Cloudflare Preview `495720cf-470c-436b-8570-4f4549912f60`（head `92f85da0d93cc53c4c730107609c27a9db3c6e00`）：页面、模块、CSV、记录索引和 sitemap 均 HTTP 200；浏览器默认结果、保留储备升至 14 片的 1→0 箱边界、拒绝退货状态均实际复核。桌面布局已检查；375px 手机 document width 360px，无横向溢出；控制台无错误。沿用既有 URL；独立瓷砖复核、真实读者任务及生产验证未完成，不计质量合格数。
- 本轮继续提升该案例的决策用途：新增包装识别/批次记录字段（SKU、shade/nuance、caliber/size、lot/batch），引用 RAKO 技术目录及 Marazzi FAQ 并限制为厂商具体说明；新增退货价格比较器，按箱款、百分比手续费、固定费用、运费与可能补购报价计算净回款和补购价差。2026-12-14 核对 The Tile Shop 与 Wayne Tile 当前公开政策，仅作各自店铺案例，正文要求用户以实际订单书面条款为准。构造经济算例 `$100 - 15% - $10 - $0 = $75`，可能补购报价 `$145`，价差 `$70`；所有价格明确非市场报价。测试补入负净回款和费率越界，完整 Node 回归24/24通过。代码预览 `3c1a0917`（HEAD `ba17fdb908f203f6408ce76b43f5387d28079ff6`）中浏览器实测默认净回款$75/价差$70，改动为20%手续费、$10固定费、$15运费时净回款$55/价差$90；375px手机视口文档宽360px，无横向溢出、无控制台错误。之后发现并修正文案边界，明确数量计算不含费用、后续价格比较器才处理费用；`ef3f536` 修订 Preview `e5c6e5ae-bcfd-46df-ae51-ffbd8fb5c206` 与最新 docs-only Preview `45af4481-375f-46bb-bed8-d660c90092db` 均部署成功，页面/模块/CSV HTTP 200。最终文案修订运行完整 Node 回归24/24及diff-check通过；最终修订 Preview 未再次浏览器交互测试。仅Preview，未生产部署；独立领域复核与读者测试未完成，不计质量合格数。

- 当前推进：重写既有 `/records/carton-quote-check/`，不增加 URL：按同一批准净面积核对供应商整箱数、已确认的匹配箱库存、商品金额、配送/取货成本及税费；库存不足的报价不进入最低价胜出比较。正文区分下单前报价与完工后余料退货，并提醒自提成本不能默认等于零。构造 A/B 报价重现 7 箱/$339.50 与 6 箱/$359.00，差额会随真实取货、税费输入改变。新增双报价计算器和 CSV；测试覆盖箱量、供货可行性、短缺、平局、非法输入、CSV列数及页面/CSV/索引/sitemap 契约；全套 Node 回归25/25通过，`git diff --check`通过。提交 `fb13aa747df142e4791fbe0c452914d692f7c8e1` 的 Cloudflare Preview `3e758045-08db-424f-bcda-63277de84bd4` 成功；页面、模块、CSV、记录索引、sitemap HTTP 200。浏览器实测 A 缺1箱时仅B可行、两家均缺货时无可行报价、A加$20取货费后B以$359对$359.50胜出；手机375px文档宽360px，无横向溢出，桌面1280px无溢出、控制台无错误。仅Preview，未生产部署；独立采购复核与真实读者测试未完成，不计质量合格数。
- 当前推进：重写既有 `/records/check-plank-direction-before-quoting/`，不增加 URL：新增方向比较计算器和 CSV，以 clear room dimensions、plank face dimensions 对比两种走向的行数、均衡边界排宽、均衡首末板长度、粗略母板数及面积下限。引用 Pergo Laminate Installation Guide v07.2026 的品牌特定阈值（首末排至少50 mm、首末板长大于200 mm、邻排端缝至少300 mm）；本屏只检查前两项，明确不验证端缝错位、复杂房间、余料跨排复用或箱数。构造示例两方向得88与84粗算母板、面积下限82；非现场数据。首轮 Preview 检查发现 8 列动态结果表在手机上需横向浏览；已改为语义化指标组、窄屏纵向排列，限制用 textContent 输出，并新增结果契约断言。测试26/26通过、`git diff --check`通过。提交 `23a96a32fe3453cb38d992351920addcbd85fd8d` 的 Cloudflare Preview `4abad888-b0a6-409b-9f3a-97a7adf398c6` 成功；页面、JS、CSS、CSV 和 sitemap HTTP 200。浏览器核验默认结果与输入改动后即时重算；375px 下文档宽360px、指标组宽320px且无页面溢出，1280px 下两组并排且无溢出，控制台无错误。仅 Preview，仍待独立地板专业复核、真实读者任务及生产验证，不计质量合格数。
- 当前推进：深化既有 `/records/tile-layout-cut-register/`，不新增 URL：增加一轴瓷砖边条比较器，输入 field width、tile module、重复排数与锯缝，对比靠墙边条和居中双边条的切割母砖估算。对称切料只有在双条宽度加两道锯缝不超过单砖宽时才计为一块来源砖；明确不处理二维角块、接缝、破损、储备或箱数。对原CSV补录0.125 in构造锯缝及扣除两道0.125 in锯缝后的1.75 in余条，并写入119.8 in失败反例和119.75 in恰好边界、靠墙仍为20块。Node回归26/26，`git diff --check`通过；提交 `cba4816de81ba4fd369581066688c125b560582f` 的 Cloudflare Preview `edbee1da-77cc-4cfc-b937-6146ae654c73` 成功，页面/两个模块/CSS/CSV/图/Sitemap HTTP 200。浏览器复算默认20/20、临界20/24、零宽输入清空旧结果；375px文档宽360px、两结果组宽320px无溢出，1280px并排，无控制台错误。仅Preview；独立瓷砖专业复核、读者任务、生产验证未完成，不计质量合格数。

### 本轮新增候选

- **2026-12-15 地板端缝序列候选**：新增 `/records/check-plank-joint-sequence/`，补足现有方向筛查不检查相邻排端缝错开的边界。用 Pergo v07.2026 说明做品牌特定示例，提供逐排起始长度输入、裁片与端缝筛查、粗板坯下限及CSV下载；不复用尾料、不声称最优排料/安装批准/箱数。默认构造例 192×48 in、起始 24/36/24/36 in得20个粗板坯和最小12 in错缝；第二排改30 in得6 in。默认阈值11.82 in按图示严格高于300 mm的保守口径；两轮独立复核指出并协助消除换算及残留文案问题。全套Node 51/51。Commit `3be44bb` 对应 Preview `1f3de83c-efa0-4e6e-a1f1-bfd432f3d584` success；页面、模块、CSS、索引及sitemap HTTP 200；真实Preview Edge在375×844、1280×900复核无溢出，CSV实际Blob为5行且数值匹配。Sitemap为54 URL、42个详情页（不含索引）。仍待专业安装者/目标读者任务和生产核验，当前不计目标分子。
- **2026-12-15 drywall seam-tape candidate**：新增 `/records/estimate-drywall-tape-rolls/`，按批准板材布局的实测joint runs（flat、butt、inside corner）求和，并按一个选定兼容tape产品的包装卷长向上取整；不从board area反推接缝，不默认加损耗、拼接、接头搭接或选材。引用USG/CGC指南布局图的12与16 lf示例和胶带适用说明，披露来源年份/加拿大适用边界。构造输入60+48+28+8+8=152 ft，按用户示例250 ft/roll为1卷、名义剩余98 ft。测试52/52；独立复核ACCEPT。Commit `78eb33c` 的 Pages Preview `8068b781-9d60-45c7-9923-54bfc4d2b672` success，正文、JS模块、CSS、索引、sitemap HTTP 200；真实Preview Edge 375×844、1280×900检查通过，250/250.01边界、CSV行数与无效输入行为均复核。生产路由仍404；读者任务未完成，不计生产合格数，累计0/2,000。

- 新增 `/records/laminate-expansion-clearance/`，依据 Pergo Laminate Installation Guide v07.2026 将浮铺净空做成三种湿度情境的可复算工具和 CSV；构造例分别得 8 mm（4.1×3.6 m，标准最低值）与 10.5 mm（7.2×10.5 m，标准宽度公式）。限制跨度不得超过该指南示例的 13 m；正文说明地区/产品条件、配件线性长度与缝宽的区别，不把计算器包装成安装批准。首次测试抓到输入方向和 sitemap 地址问题后均已修正；完整 Node 回归 28/28、`git diff --check` 通过。提交 `e337a297de75c5d0716bcc1629acc37ee23c8fdb` 的 Cloudflare Pages Preview deployment `04db3621-04e3-4a3a-9e11-11a6b6c5d34b` success，预览 URL `https://04db3621.homecalc-xyz.pages.dev`；案例页、两 JS 模块、CSV 和 sitemap 公网 GET 均 HTTP 200。浏览器确认默认 8.0 mm、宽度 10.5 m 时 10.5 mm、超 13 m 清除旧结果并报范围错误、高 RH 情境显示至少 10 mm。仅 Preview，尚无手机视口、独立复核、读者任务或生产抓取证据；生产合格数仍0/2,000。
- 新增 `/records/joint-compound-pail-estimate/`：按 USG FAQ 近似覆盖率估算整桶 joint compound；构造 480 sq ft→1桶、520 sq ft→2桶，静态正文说明估算近似及可能改变材料量的因素，含输入式算量和CSV。
- 新增 `/records/caulk-cartridge-coverage/`：按 DAP ALEX PLUS 技术表的3/16 in珠径覆盖率比较10.1 fl oz cartridge与5.5 fl oz tube；126 lf分别为3支与5支，并列明产品不适用条件和覆盖量近似性，含计算器与CSV。三页由现有完整 Node 回归 30/30 覆盖，含整包装边界及动态CSV列数检查。提交 `94985dbc74fe5daec863030dc842184099d973b6` 对应 Preview deployment `406b9cc9-135c-48c8-8ad0-f4ebe91346d9` success（`https://406b9cc9.homecalc-xyz.pages.dev`）；两篇页面、工具模块、CSV、records index 和 sitemap 公网均 HTTP 200。浏览器默认 USG例520→4.68 gal/2桶，480→4.32 gal/1桶；DAP例126→3 cartridges/5 tubes，166→4/6。未测手机视口；两新页尚待独立领域复核、真实读者任务和生产验证，不计2,000合格篇数。生产仍为main commit `193cac776efe389773aea2db2bcd55de6d871496`，未更新。

- 当前推进（2026-12-15）：新增 `/records/count-batt-packs-by-product-line/`，解决离散 batt piece count 按不同 SKU/包装分别整包舍入并追踪规格内余数；Knauf 官方表格佐证不同框架类型对应的产品尺寸组合，示范包装数量是构造输入而非 Knauf 规格。包含交互计算器、CSV、source/boundary checklist。全套 Node 回归 47/47 通过。提交 `0ecd75e5fb8616c1d7def194d0c9dd15205c3254` 已推送；Pages Preview `de8aa382-78a2-4d11-a43a-3d3343fd02e9` 为 success，新增页、两个 JS、CSV、索引和 sitemap 均 HTTP 200。records index 首次请求一次 500，随后重试 4 次均 200；没有浏览器/手机验收。生产仍是 deployment `8d58a0a3-45b6-45a6-a72a-599c4185a9fc` / commit `193cac7`，生产 sitemap 无该页且该路径 404。独立保温专业复核、真实读者任务或生产部署均未完成，不计合格篇数；当前仍为候选。
- 候选质量迭代（2026-12-15）：把三条示范线改为 29/12→3包、18/8→3包、6/5→2包，总计53件→8包、额外17件按SKU留账，并解释错误地用单一包规除总件数为何会低估。交互表单可新增/删除产品线（最多50），修复窄屏 fieldset/grid 最小宽度；CSV 对用户SKU加 spreadsheet-formula 注入转义。全套 Node 回归仍47/47。Headless Edge 实际在375×844检查初始3行无横向溢出，新增第4行动态结果10包、删除后8包；Blob CSV 中 `=SUM(1,2)` 前缀安全转义，控制台无错误。提交 `128e104dbc459d02510c95ff04153ae66f2e0d3b` 的 Preview `b6a03ddf-c48b-45ae-bbc1-61fcfe95ebce` success；新页、JS、CSV、样式、records index 与 sitemap 公网 GET 均200，Preview sitemap 为50 URL/38案例详情。生产仍未部署；独立保温专业复核和真实读者任务仍缺，不计合格篇数。

## HC-06 · P1：建立构建与内容验收检查

- 执行：Luna、独立 QA，依赖 HC-02、HC-05。检测 canonical、sitemap、链接、重算片段、相似内容、来源字段、CSV 值和恶意公式文本处理；浏览器在至少一档桌面和一档手机宽度执行主流程。
- 产出：检查脚本、逐篇验收清单、失败样例。自动相似性仅用于挑出候选，是否重复由编辑依据任务差异裁决。
- 验收：故意制造「正文十箱、工具九箱」、从 sitemap 指到 `noindex` 页面和断链样例，检查会失败。正文不依赖 JS 才能阅读。修复后测试通过并保存报告。
- 当前已加第一道静态完整性门：`tests/site-integrity.test.mjs` 对 sitemap 中每个 URL 检查唯一性、https 正确主机、磁盘目标存在、canonical 一致、未标 `noindex`、单一 H1、正文非空；每篇 `/records/` 详情还必须从 records 索引可达。另扫描所有 HTML 的本地域名 `href`/`src`，目标必须存在且不能逃出 `public` 根目录。当前三项测试通过。此脚本未覆盖 JS CTA/CSV 运行一致性、语义相似性或浏览器断链故障注入，HC-06 整体仍未验收。

## HC-07 · P1：用真实读者验证内容用途

- 执行：编辑与站主，依赖 HC-05、HC-06。从小规模定向找目标用户，自愿完成代表性采购任务，记录所用页面、错误、是否得出可解释结果及改进意见。适用时再使用合法且最少化的聚合数据。
- 产出：至少 5 名真实目标用户的脱敏记录或招募缺口、修复清单和基线任务成功率。禁止购买流量、刷指标或杜撰反馈。
- 验收：至少 4/5 能独立完成测量到采购判断的任务，且无严重错单；否则根据观察修文和工具后再测。招募失败不得宣称通过，先继续能独立开展的证据整理。此门槛是内部质检。

## HC-08 · P2/P3：批量生产但不批量放水

- 执行：编辑负责人、实现人、独立复核者，依赖 P1 样板与质量流程。按 `100 → 250 → 500 → 1,000 → 2,000` 更新累计量，每批最多 50 篇。一个选题一条证据链，优先解决已有需求，不达独立发表标准就并入现有内容。
- 产出：各批文章/工具试验、计分证据、退稿原因、生产验证编号、累计数量和剩余差额。
- 验收：逐篇审核、批次抽查、合并去重、正文功能测试均通过。只有最终公网可访问且生产验证的唯一主内容 URL 才计数。工时按实测更新；没有素材或审核人时停止扩量。

## HC-09 · P0 确认 / P1–P4 执行：部署与回滚

- 执行：Luna、Cloudflare 管理者，依赖 HC-01；首发依赖 HC-06。确认 Pages 项目 `homecalc-xyz` 的部署方式及正确生产分支。若 Git 集成发布，按现有流程推送指定范围；若直传，使用已有授权的官方渠道和仓库脚本。不得把 token 写入代码、日志或聊天，不因部署卡住而改 DNS、迁移 Workers 或创建新账号。
- 产出：预览 URL、目标提交 SHA、生产 deployment ID、回滚到上一验证部署的方法和结果抽查。
- 验收：生产明确显示新版本且独立公网抓取成功；首页、四类样板、工作表预设、`ads.txt`、`robots.txt`、sitemap、真 404 和关键资源通过。只成功创建预览不算上线。生产凭据缺失时，请站主通过正常授权渠道处理，保持本地交付并明确阻塞。

## HC-10 · P4：重新做 73 项审计

- 执行：独立 QA，依赖 HC-08、HC-09。加载最新 Google 官方政策与本地技能清单，逐 ID 更新 `Pass / Fail / Unknown / N/A`、证据和动作；另手动或通过授权入口检查 Search Console 与 AdSense。
- 产出：73 项差异报告，内容清单与各批证据、线上版本、站外检查结果、代表页 URL Inspection、Google 账户状态。对于历史超时，记录多点测试与 Cloudflare 事件，不能靠换 User-Agent 判定 Google 已能访问。
- 验收：ID 集合完整并且无重复。无未解决的可控 Blocker；未验证的关键账号、验证或抓取状态不能改标 Pass。历史低价值拒审记录保留，提交前不会要求 Google 状态已 `Ready`；Ads.txt 公网可访问和 AdSense 后台识别分别记。

## HC-11 · P4：申请复审，凭状态收尾
- 执行：具实际 AdSense 权限的站主或已授权代理，依赖 HC-10 与计划送审门槛。核对目标域名、当前审核期与站点详情；如已在审核或按钮不可用，不重复提交。需登录或人工确认时，报告具体阻塞并留出人工步骤。
- 产出：生产部署 ID、提交日期/时区、后台状态、可安全分享的回执记录；未提交时列出可执行下一步。
- 验收：看到后台确认或审核状态变更才写「已送审」，看到 `Ready` 才写「已过审」。再次被拒时归档新的官方通知、生产差异和已核验的缺口，禁止无改动重复申请。

## HC-05 补充记录（2026-12-15：油漆与瓷砖独立复审整改）

- 瓷砖 `/records/tile-layout-cut-register/`：独立复审 ACCEPT 88/100；双锯缝条件、默认剩余1.75 in、119.8 in失败边界和119.75 in正好可行边界已复算。Daltile半砖边条指导已引用，并说明默认11 in边条不代表推荐铺法。全套Node测试60/60通过。Preview deployment `3bc2e939-946d-4d15-9353-4425a2b34cea`（commit `ae6bdfe7`）success；本轮Edge在375×844和1280×900验证119.8→24块、119.75→20块、资产HTTP 200、无溢出/页面错误。仍待真实读者任务和生产验证，不计生产合格篇数。
- 油漆 `/records/record-observed-paint-coverage/`：首轮独立复审 REJECT 84/100。增加“回收漆退回后再测容器，以单次净差作为净取用量”的无歧义步骤，输入标签改成 `Net product withdrawn from container`，CSV单位补齐 `/coat`，增加2.799/2.800 gal库存边界断言。修订后独立复审 ACCEPT 88.5/100；全套Node测试60/60通过。Preview deployment `3bc2e939-946d-4d15-9353-4425a2b34cea`（commit `ae6bdfe7`）success；本轮Edge在375×844和1280×900验证默认3包、库存0.8 gal后2包、CSV单位、资产HTTP 200、无溢出/页面错误。仍待真实读者任务和生产验证；仍为候选。
- 以上仅 Cloudflare Pages Preview，不是生产；生产仍为 deployment `8d58a0a3-45b6-45a6-a72a-599c4185a9fc` / `main` commit `193cac776efe389773aea2db2bcd55de6d871496`。生产质量合格数保持 `0/2,000`。

## 2026-12-15 新增候选记录：Vinyl Siding Accessories

- 新增 `/records/siding-accessory-linear-takeoff/`，只处理配件按线性英尺分项及内角替代方案避免重复计量；与既有 siding carton coverage 页面分开。
- 依据及边界记录在 `HOMECALC_CONTENT_INVENTORY_2026-12-14.md`。全站 Node 回归48/48、两个 JS 模块语法检查、`git diff --check` 已通过。
- 已完成：提交 `aca0c2757e300c76e89da887598e4af4f0cbef9b` 已推送现有 PR 分支；Cloudflare Preview `3ed749df-df3e-49fe-9671-0eb3f64806a9` 成功，commit message 和 hash 与预期一致。候选正文、计算模块、CSV、`/records/`、sitemap均公网 HTTP 200。Edge浏览器在375×844及1280×900确认文档宽度分别等于375、1280；切换三种内角方法后J-channel结果96/114/132 ft均匹配；CSV含132 ft输出，控制台无脚本错误。
- 待办：取得独立 siding 专业复算与真实读者任务记录。仍为 Preview candidate，不在生产，不计入2,000。

## 2026-12-15 新增候选记录：Curtain Pattern Repeat

- 新增 `/records/curtain-pattern-repeat-yardage/`：从成品帘长及用户指定的上/下制作余量，逐幅按直幅垂直 pattern repeat 向上取整；cut-drop 数量由前序宽度规划提供；可选额外 repeat 按全订单计一次，再按用户输入的卖布增量向上取整。
- 第一轮独立复核给出 REVISE：固定 epsilon 的边界少算、6位小数舍入可能压低订单量，以及原 JOANN PDF 链接失效。已改为 BigInt 十进制单位运算、精确订单量文本，并将依据换为 ERIC 收录 Olson/Swiggum 1982 窗帘制作教材；文中明确它是历史教学资料且非当前布料规格。完整回归49/49，覆盖刚好边界/略超边界、1/8 yd和0.3333333 yd增量、订单额外repeat及CSV。
- 第二轮独立复核 ACCEPT；补充精确等于销售增量的断言，覆盖 9 in = 0.25 yd 且增量为 0.25 yd 时保持 0.25 yd，略超边界仍进位到 0.5 yd。全套 Node 测试49/49通过，`git diff --check`通过。
- 提交 `8c05328f864fd35a6a0211391cab5f962d6d1e3d` 已推送；Cloudflare Pages Preview `4b6681fc-6df1-4a62-9781-d66fe3f5e7f0` 部署成功，URL：`https://4b6681fc.homecalc-xyz.pages.dev`。正文、计算模块、CSV、`/records/`、sitemap均HTTP 200；真实 Preview 上 Edge 在375×844和1280×900实测，默认11.125 yd、整单额外一个repeat为11.875 yd，CSV一致，无溢出、脚本错误或失败响应。
- 生产 `https://homecalc.xyz/records/curtain-pattern-repeat-yardage/` 返回404；故此候选还未上线，不计入2,000。真实窗帘制作者复算、目标读者任务和生产验证仍未完成。与当前窗帘工具相比，它只补充 pattern-repeat cut-length，未形成完整订单。

## 2026-12-15 新增候选记录：KERDI-BAND Roll Takeoff

- 新增 `/records/kerdi-band-roll-takeoff/`，解决浴室瓷砖工程中“已从施工排布确定连续防水带裁切长度后，哪种5-inch卷长能装下这些整条裁切、需要多少卷、当前报价哪种更低”。它与瓷砖箱数、灌浆量、闭工备料不同，属于防水辅材的长度与切料采购决策。
- 只实现厂家列出的 5 in × 16 ft 5 in、33 ft、98 ft 5 in 三种卷长；最多输入20条连续裁切，所有条必须完整放入单卷，不假设端接、不把小段拼起来。小于或等于20条时使用有节点上限的精确装箱搜索；搜索无法证明最少卷数时回退为可行 first-fit 方案，并显示下界，不伪称最优。可填各规格实际每卷报价；CSV 对每个选项只写一次整单总价，避免按接缝明细求和重复计算。
- 构造输入为 96,96,96,60,36 in，总384 in；5m卷的已证明切料为两卷（各192 in），余料合计10 in；33ft卷一卷，余12 in；98ft5in卷一卷，余797 in。原创SVG标明非安装详图，示例CSV由同一函数逐项对照。
- 来源查验日期2026-12-15：Schluter官方 Shower Checklist 列出墙/盘接缝线性英尺项目与上述卷长；Shower System Installation Handbook 说明接缝、预制角件和穿透件的处理。页面明确：2-inch overlap 是横跨接缝的带宽覆盖，不是对每条带长统一加2in；真实裁切端部延伸以核准排布/厂家说明为准；角件、排水口、穿透件、活动/结构缝不计在此卷材长度估算内。
- 独立复核结论 ACCEPT：复核者使用独立暴力装箱对照8,190组输入，未发现卷数差异；检查了来源、安装边界、CSV汇总和隐藏态。作者评分暂定91/100（实用17.5、原创22、复算24.5、来源边界18.5、体验8.5）；这是本站试行评分，不是Google分数线。尚无专业施工者复算或真实目标读者任务记录。
- 全套 Node 回归50/50、两个计算脚本语法检查和 `git diff --check`通过。提交 `3e5057906a6b97769186c1cc742b087d0b703215` 已推送；Cloudflare Pages Preview `e837eb6e-22cf-4e64-8f7b-2aac4b823deb` 部署 success，URL `https://e837eb6e.homecalc-xyz.pages.dev`。正文、两个JS模块、CSS、示例CSV、SVG、`/records/`及sitemap均公网HTTP 200；预览sitemap含41个案例详情。Edge在375×844和1280×900真实预览中核对默认装箱、报价并列最低、CSV整单报价各只出现一次；超长输入清空结果、移除CSV href并隐藏链接；无脚本错误、失败响应或横向溢出。生产 `https://homecalc.xyz/records/kerdi-band-roll-takeoff/` 返回404，故当前仍是Preview候选，不计入2,000。

## 2026-12-15 新增候选记录：Sealant Joint-Volume Takeoff

- 新增 `/records/estimate-sealant-volume-by-joint-size/`，对用户已核准的接缝横截面和长度分别计算矩形近似体积，再按用户输入的包装净容量向上取整。它不设计接缝、不选择密封胶，也不认可施工。
- 独立复核曾 REJECT：修复多段十进制值在整包边界的浮点多算，改用定点 BigInt；去除不准确的29 fl oz换算说法，换成纯假设800 mL包装值；例子改为不暗示产品批准尺寸；加固CSV前导空白公式转义，并对30行上限给出禁用态提示。
- 构造样例：20×10 mm×10 m=2,000 mL；26×13 mm×10 m=3,380 mL；总5,380 mL。按假设800 mL/包为7包、名义剩余220 mL。
- 当前状态：第三轮独立复核 ACCEPT；全站 Node 回归53/53、两个模块语法检查、`git diff --check`通过。提交`f1d43f0eea3aefba190e01d8178d333d773e0ed1`已推送；Cloudflare Preview `e816ee9e-97b5-48c2-b0cb-5e6206f14e5c` success（`https://e816ee9e.homecalc-xyz.pages.dev`）。页面、模块、CSV、索引和sitemap公网HTTP 200；Edge真实Preview 375×844及1280×900无溢出/页面错误，样例5,380 mL/7包/余220 mL，400 mL整包边界2包、402 mL为3包，CSV含402 mL输出，最小0.0001 mL精度已回归。sitemap共56 URLs/44个详情记录。生产canonical路由返回404，未上线，不计生产达标数。

## 2026-12-15 新增候选记录：Deck Board Stock-Option Quote Comparison

- 新增`/records/compare-deck-board-stock-options/`及本地计算模块、交互表格、构造算例CSV、目录和sitemap入口。对每个单板连续行，从用户提供的库存长度/报价中选择可覆盖且价格最低的一项；不足长度时显示No fit。
- 样例按12ft/$18、16ft/$24、10ft/$15匹配5行，共5板/$99、名义余2.75ft。价格只接受美分精度，长度到0.01ft；不跨行使用尾料，不拼接、不含运费税费。来源Trex官方安装指南，只支撑具体品牌间隙边界，不推广通用规格。
- 首轮全套测试55项中候选用例发现CSV fixture格式/标签与实际示例不同；修复后全站Node测试55/55、模块语法检查及`git diff --check`通过。Commit`05994c053b4d9cc9b3416aaeb40845b9624429fb`已推送；Cloudflare Preview deployment`3af89427-c5ff-40fa-8ea5-e248a875f803`success。页面、计算模块、CSV、索引、sitemap HTTP 200。Edge实测375×844及1280×900默认结果均为5行、5块、$99、2.75ft，无横向溢出；仅Cloudflare Insights RUM跨域请求失败，不影响计算器。生产canonical route 404。独立领域复核及目标读者任务未完成，故为Preview candidate，仍不计生产合格数。

## 2026-12-15 新增候选记录：Roof Underlayment Roll Quantity

- 新增`/records/estimate-roof-underlayment-rolls/`，按分开的坡面面积求和，再除以所选产品标签上的有效单卷覆盖率并取整；不以裸卷长×宽替代含搭接覆盖，不估算独立自粘保护层或屋面安装方式。
- 来源Owens Corning DeckDefense官方产品页：250×48 in规格及937 sq ft/roll（with 3-in overlap）。构造算例1,100+774=1,874 sq ft，恰好2卷；超出0.01 sq ft成为3卷。
- 全套Node测试56/56通过，脚本语法、CSV fixture和链接/sitemap静态检查通过。Commit`a6edc21acd50acdda4af596864b9a52f09627f93`已推送，Cloudflare Preview deployment`e7b18ab0-bfc4-4f08-87a7-0738f32cb1e0`success。正文、模块、CSV、索引、sitemap HTTP 200。Edge真实预览375×844及1280×900验证1,874 sq ft→2卷、1,874.01 sq ft→3卷、CSV与正文输入一致，无溢出/页面错误。生产canonical route 404。独立领域复核及目标读者测试仍缺，此候选不计入生产合格数。

## 2026-12-15 新增候选记录：Bagged vs Bulk Mulch Quote

- 新增`/records/compare-bagged-bulk-mulch-purchases/`：分区面积/新增深度→总体积→袋数与bulk yard数；bulk按供应商最低量/步长进位，单独加入交付费，并算配送费平衡点。页面链接到当前noindex mulch工具及更详细园艺指导。
- 两所大学推广机构来源支持深度背景和树干/茎留空提醒；深度仍为用户输入而非自动推荐。构造样例240×2in +160×1in，共53.3333cu ft；袋装27×2cu ft=$148.50；bulk订2yd×$54+$41配送=$149；break-even配送费$40.50。
- 全套Node测试57/57、计算/交互模块语法、fixture、sitemap、内部链接及diff-check通过。Commit`840575412963c68053eb7377a096efd78f63e7db`已推送；Cloudflare Preview deployment`bd95b86b-5e8e-419e-b2c1-e129a17caf28`success。页面、两个模块、CSV、索引、sitemap HTTP 200；真实Edge预览375×844/1280×900默认53.3333cu ft、27袋=$148.50、bulk 2yd含送货=$149、break-even $40.50；将配送费改到$40后bulk省$0.50，页面无溢出/异常。生产route 404。独立编辑复核和目标读者任务待完成，该候选仍不计生产合格数。

## 2026-12-15 新增候选记录：Flooring Offcut-to-Starter Match

- 新增`/records/match-flooring-offcuts-to-row-starts/`：对“已经排好版的排头切片需求”与“实测同规格尾料”做一对一尺寸匹配，计入锯缝和产品指定最小片长；匹配使用升序两指针贪心以最大化匹配条数。页面明确不解房间排版/相邻行错缝，不把未匹配片数冒充整板订单数量。
- Pergo 2026 laminate guide版本07.2026列出首/尾片>20cm及相邻行端缝至少30cm，本页仅做该品牌示例，min default 7.88in是严格超过20cm的默认输入；不外推所有地板。
- 构造算例8.12/15/20in leftovers、8/11/18in starts、0.125in kerf，实际匹配为15供8、20供11，18仍缺材料；8.12因为比8.125短0.005in而被跳过。独立复核首轮REJECT 84.5/100，指出CSV漏掉未用库存和复算参数；修复后第二轮ACCEPT 90/100。CSV现在列全库存、需求、参数、匹配状态及余量。全套Node测试60/60、语法和`git diff --check`通过；Edge本地375×844/1280×900实测默认2/3匹配、CSV包含关键字段，标签冲突新增行唯一，改输入后清除旧结果，无脚本异常/横向溢出。提交`d77f437a226038e802f185a8ce492c013961d35d`推送后，Pages Preview `d74be061-c17d-49eb-a5a3-90be9dfd410a`部署success（`https://d74be061.homecalc-xyz.pages.dev`）；正文、模块、CSV、索引及sitemap全HTTP 200，Preview sitemap 62 URLs；Edge在375×844/1280×900验证默认2/3匹配、完整CSV、无溢出/脚本错误/失败响应。无真实读者任务、生产部署或Google抓取证据，仅为Preview质量候选，生产合格数不变`0/2,000`。

## 2026-12-15 新增候选记录：Drip-Edge Stock by Run

- 新增 `/records/count-drip-edge-stock-by-run/`，基于每段单独长度、库存件长与搭接，逐段求最少整根数，再求和。避免把多个物理分离的屋顶边缘合并成“总周长除以件长”。不同边缘余料不跨段复用，故不是全局下料优化。
- 用 Owens Corning 2024-02 技术公告中的 2 in minimum lap 作为可替换示范值，明确并非各产品/地区通用规则，需核对本地建筑规范及产品说明；公告另提佛州安装变体。
- 构造案例32、28、24、24 ft，10 ft库存条、2 in lap，分别需要4、3、3、3根；合计13根。首轮复核发现超大输入整数失精，现加run/stock/lap共同1,000,000上限和整数ceil计算，第二轮ACCEPT。测试覆盖三种超界、整件阈值，54/54通过。提交`a7f52ae3d85c0cae8aaa7cf3214e1d2fee50b52b`对应Pages Preview `45f8d921-caf9-4e5a-ae63-eba93c9982ea` success；页面、模块、CSV、索引、sitemap公网200。Edge在375×844/1280×900真实Preview复算默认13根及单边10.01ft后11根，CSV一致，无溢出/页面错误。sitemap57 URLs/45案例详情；生产canonical路由404，未上线，不计生产达标数。

## 2026-12-15 Deck joist-tape width audit candidate

- 新增本地候选`/records/audit-deck-joist-tape-widths/`。核心决策是依Trex Protect公开分类，将测量长度分入1-5/8 in joist、3-1/8 in double-beam、11 in rim tape三条宽度产品线，再分别核对50 ft卷的长度容量；不设计deck结构。
- 构造算例两条12 ft single joists、一条16 ft double beam、一条16 ft rim：分宽需求24/16/16 ft；3/1/1卷库存的总长容量150/50/50 ft，名义余量126/34/34 ft。总长度卷数只是下限，不证明离散裁切可行；余量不能跨宽度互换。明确Trex RainEscape不兼容及其他安装/规范边界。因2020安装单和当前产品页对double joist表述不同，计算器明确排除double joists并要求核对当前书面说明；3-1/8仅适用于页面明确列出的all double beams。此限定贯穿输入、数学键、CSV、图示和测试。独立复核还抓到新增行标签会与手动命名冲突，现改为单调递增并检查已用标签；边界单测与Edge命名序列验证唯一。
- 来源为Trex Protect官方product guidance与U.S. installation sheet，查验日期2026-12-15。该任务与KERDI-BAND装箱区分：KERDI-BAND宽度固定、核心为连续条卷材切料；本页的核心是deck表面分类和宽度SKU错配审计。
- 新增逐段录入、分宽结果表、CSV、原创width-map SVG、目录及sitemap。Node 63/63、模块语法和`git diff --check`通过；Edge桌面/375px验证动态改分类、库存短缺、无效输入清除CSV；结果表可横向滚动，整页无溢出或脚本错误。
- 最终版提交`78126ead24779972a36443c929f461352c7f76b9`已推送，独立复核ACCEPT（仅代表内容/来源归属复核）。全站Node 63/63、相关模块语法与`git diff --check`通过。Cloudflare Pages Preview deployment`0a45deaa-073f-4243-b667-ffa899604082`对应相同SHA且success（`https://0a45deaa.homecalc-xyz.pages.dev`）；正文、数学/交互模块、CSV、SVG、记录索引和sitemap均HTTP 200，May 2022官方Trex PDF经HTTP HEAD核验200。Edge 375px检查已有先前同代码验证，最终修订未改计算器交互。生产canonical路由仍404；没有生产抓取、真实读者任务或AdSense回执，不计入`0/2,000`。
- **生产发布（2026-12-15）**：为避免合并含134个提交的大分支，基于`main`单独组装此一篇已ACCEPT内容，PR [#2](https://github.com/RuthlessCreature/SSQ/pull/2) squash合并为`a4b34e8fbb329e2ffab017c1a1f2f06208e65bfb`。Cloudflare Pages production deployment `7465a544-f56e-428b-bc0b-a558d84a09c7` success。生产canonical正文、math/calculator/CSV/SVG、索引、sitemap和两个内部关联页共9个HTTP GET均200，canonical与sitemap entry存在。Edge 375×844验证默认分宽输出、新增singleJoist行、置零库存显示36 ft短缺、页面无横向溢出/JS错误。此页现按目标口径计1篇；Google真实抓取、目标读者实测和AdSense后台仍Unknown/未完成；没有申请复审。

## 2026-12-15 生产发布批次：三篇独立复核记录

- 发布范围仅含 `/records/kerdi-band-roll-takeoff/`、`/records/estimate-post-hole-concrete-bags/`、`/records/estimate-solid-stair-concrete/`；三篇均已有独立 ACCEPT。独立复核确认此次删除 feature-only 交叉链接后，页面范围和安全边界仍准确。
- 发布 PR [#3](https://github.com/RuthlessCreature/SSQ/pull/3) 从 `codex/homecalc-accepted-batch-prod` 对 `main` 发起，head SHA `4773cd497e96cdf727ac266b77e10a32a6f13491`，squash 合并 SHA `5c68100039e1bfeb8378419bcfd0aaae80a0302e`。没有将 134-commit 内容分支整体合并。
- Cloudflare Pages production deployment `c79962da-6be6-4a2e-86c7-6940209d0203` 对应上述 main SHA，部署 `success`。生产正式域名下三篇正文、对应 6 个 JS 模块、3 个 CSV、3 个 SVG、`/records/`、`/sitemap.xml`均 HTTP 200；sitemap 包含三条 canonical。
- Edge 在 375×900 与 1280×900 检查正式域名：KERDI-BAND 示例 2 rolls，修改测量长度后结果更新；post-hole 17 bags；solid stair 68 bags。无横向溢出和页面脚本错误。发布批次回归 `node --test tool-sites/homecalc/tests/*.test.mjs` 为 7/7 pass。
- 新增生产合格数 `3`，累计 `4/2,000`，差额 `1,996`。尚无目标读者任务、Google 实际抓取/Search Console 覆盖或 AdSense 后台回执证据；这次不是提交复审，不能称为已送审/已通过。

## 2026-12-15 生产发布：Drywall joint-tape seam register

- 内容任务：在已批准的 drywall panel layout 后登记各段 flat/tapered、butt、inside-corner 实测接缝，按一个兼容 tape SKU 的包装标注卷长向上取整。它不从板面积推断接缝、不估算损耗、不替用户选 finishing system。构造输入 60+48+28+8+8=152 ft；250 ft 卷为1卷，名义余98 ft。
- 来源核查：USG/CGC Sheetrock Installation and Finish Guide示意同一12-ft span在两个布局中分别出现12与16 linear ft接缝；来源是2014加拿大指南，仅支持布局示意差异，不泛化为美国规范。USG纸带产品页支持其产品用于平缝与内角。页面链接已改为当前官方PDF资产，并写明来源地域/年代限制。无现场测量、客户报价或安装背书。
- 发布 PR [#4](https://github.com/RuthlessCreature/SSQ/pull/4) 只含此记录及测试/目录/sitemap变更。独立复核 ACCEPT；发现151.99-ft卷长边界缺自动测试后已增加断言。`node --test tool-sites/homecalc/tests/*.test.mjs` 8/8通过。
- Preview deployment `1dbc9f59-71c3-4249-8072-6eac4aaf2244` 对应最终分支SHA `4913ff703ad17ece667c84af77560dd343d31c8a`，状态success。Edge Preview 375×900/1280×900验证152ft/250ft=1卷、152ft/151.99ft=2卷、CSV含5个接缝段和汇总共7行，无溢出/脚本错误。
- squash合并SHA `5452132bfbe8a56aafc491848b089a436923d6f9`；Cloudflare Pages production deployment `ed8dd40c-c440-4131-b845-3c6e04e0e29a` success。正式域名正文、计算模块、目录、sitemap HTTP 200；canonical在sitemap中。Edge正式域名375×900/1280×900复算相同，无横向溢出或页面错误。
- 新增生产合格记录1篇，累计 `5/2,000`，差额 `1,995`。真实目标读者任务、Google抓取/Search Console和AdSense后台状态仍未确认；本次未提交复审。

## 2026-12-15 生产发布：瓷砖切割与涂料试涂

- PR [#5](https://github.com/RuthlessCreature/SSQ/pull/5) 升级已有 `/records/tile-layout-cut-register/`，并新增 `/records/record-observed-paint-coverage/`。前者为原URL实质重写，后者是新URL，不把同一页重复计数。两篇均为构造算例，不是现场测量或报价。
- 瓷砖：118×96 in、24 in模数、4行、0.125 in锯缝，靠墙与居中均需20块理想母砖；居中两条11 in边条后剩1.75 in。119.75 in为恰好容纳边条的边界，119.8 in时居中需24块、靠墙仍20块。Daltile的半砖说明仅作布局检查依据，不将示例当安装建议。
- 涂料：120 sq ft、两遍、净取用0.700 gal，得到342.86 sq ft/gal/coat；480 sq ft两遍需2.800 gal，按1-gal包买3件，若有0.800 gal兼容库存则买2件。BEHR PR370资料为特定产品示例，2020 TDS的300-400 sq ft/gal不含喷涂损耗；不把标签范围当实测结果。
- 最终独立复核 ACCEPT。Node全套10/10、模块语法、`git diff --check`通过。首个Preview发现375px图像横向溢出，已修复picture宽度并加回归断言；最终 Preview `f75370ab-a868-47d9-8b6c-6cfe703e9962` 对应 `b9e1d028454dd80d1f1c71ec8b96738b0239f29a` success。Edge 375px/1280px复算、CSV和无溢出/脚本错误均通过。
- squash SHA `ef086c33cc4efacafbc52ef8c24c277ee4ac7093`，Cloudflare Pages production deployment `f3cdc7b0-d5e9-46d8-b8fb-78cfa36bbd03` success。正式域名两篇正文、模块、CSV、SVG、CSS、目录及sitemap共14条HTTP请求200；两个canonical均在sitemap。Edge生产375px/1280px验证20/24块、3/2包且无页面错误或溢出。
- 生产合格累计 `7/2,000`，差额 `1,993`。2026-12-15正式sitemap共38条URL、26个记录详情；候选分支52个记录详情文件，其中28个URL不在生产sitemap。候选数量不能替代逐篇验收及生产验证。真实读者任务、Google抓取/Search Console和AdSense后台状态仍未确认；未申请复审。

## 2026-12-15 生产验证：地板整箱采购

- PR [#6](https://github.com/RuthlessCreature/SSQ/pull/6) 合并 SHA `c0d5bb3a7a1732d4b7d394ce7151658bbb5f6035`；Cloudflare Pages production deployment `407566d6-3c66-4b52-b137-9f417be1e694` 的 deploy 状态为 success。
- 独立复核先因未报价被当作零价退稿；修复后复核 ACCEPT。未知价格显示 Not quoted，CSV 单价与小计留空，真实零价仍可表达。11/11 测试通过。
- 正式域名 Edge 375px 从正文点击重算并下载 CSV：192.5 sq ft 净面积，10% 后 211.75 sq ft，22.4 sq ft/箱需 10 箱，合计 224 sq ft，余 12.25 sq ft。页面无溢出或脚本错误，CSV 数量一致，canonical 在 sitemap 中。
- 原 URL 实质升级，生产合格累计 `8/2,000`，差额 `1,992`。未申请复审，真实 Google 抓取与 AdSense 状态仍未确认。
