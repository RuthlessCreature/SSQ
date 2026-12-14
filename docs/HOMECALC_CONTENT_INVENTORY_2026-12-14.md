# HomeCalc 现有案例内容盘点（2026-12-14）

本盘点的历史基线是 20 个 `/records/` 页面；当前本地 PR 分支 sitemap 为 33 条 URL，其中 21 个案例页：历史 20 个 URL 合并下线 2 个重叠页，再加 3 个未生产发布的新候选 `/records/flooring-scope-change-check/`、`/records/baseboard-run-cut-plan/` 和 `/records/grout-package-threshold/`。表中正文词数是剥除标签后的粗略计数，只用于排序检查，不是质量分或长度门槛。页面在站或在预览不代表质量验收完成。本表没有独立领域审核、权利证明、现场读者测试或 Google 对页面的定因；**当前合格计数仍为 0/2,000**。

## 逐页处置

| URL | 页面实际要解决的任务 | 初步处置 | 独立价值/风险与下一步 |
| --- | --- | --- | --- |
| `/records/paint-room-takeoff/` | 从各墙面和门窗扣除推导墙面涂料量，区分底漆、面漆和桶数 | 保留，核心样板待复核 | 已有完整假设和覆盖率区间；核查旧版 BEHR TDS 是否仍适用，优先换为当前厂家页面并注明查验日期；测试深链预填值。 |
| `/records/tile-order-record/` | 浴室地面实铺面积、两种箱规、包装临界值 | 保留，核心样板待复核 | 算例与数量对比清晰；引用的 Daltile EC1 sales sheet 标注 ©2012 (2/12)，只可作为历史算例输入，不能佐证当前 SKU/包装。已在页面标出年份并要求现实采购核对当前标签；独立复核其他算术和来源适配仍待办。 |
| `/records/flooring-order-record/` | 连通卧室、衣帽间和走廊合并订货的箱数及布局余量 | 保留，核心样板待复核 | 已修正正文/工具预设数据错配并加回归；包含在 PR 预览，生产尚未部署，不能计生产内容。 |
| `/records/flooring-scope-change-check/` | 下单前后范围变化时保留旧版本并检查整箱阈值是否变化 | 新增 PR 候选；待独立复核 | 新 URL，用 192.50 sq ft 基线、10% allowance、22.40 sq ft/箱的构造值复算：增加 16 sq ft 后从 10 箱升为 11 箱；减少 6 sq ft 后仍为 10 箱。提供版本变更 CSV。14 项测试覆盖算式/页面链接；还未生产发布、独立验稿或真实读者验证，不计合格数。 |
| `/records/baseboard-run-cut-plan/` | 从门洞与固定柜体扣除墙段后，按实际连续长度组合踢脚线库存条 | 新增 PR 候选；待独立复核 | 新 URL，以构造房间推导 36 lf 五段墙线，给出 12 ft 与 16 ft 两种库存条切割表；均需 48 lf 名义库存，并披露精确 12 ft 段对库存可用长度的要求。提供 CSV。15 项测试覆盖几何、整料数量和链接契约；未做专业复核、读者测试或生产验证，不计合格数。 |
| `/records/grout-package-threshold/` | 依据砖尺寸、厚度、缝宽和所选产品公式估算填缝剂，并判断余量是否跨越包装数量边界 | 新增 PR 候选；预览已验证，待独立复核 | 使用 MAPEI 官方公式、官方产品文档与估算器说明，给出 323 sq ft 构造算例、交互复算器和 CSV。明确 K=1.6 不是通用系数，5 kg 包装及 10% reserve 均为需按具体产品/项目核验的示例输入。16 项 Node 测试覆盖公式、单位转换、无余量/有余量的 1→2 包阈值和页面/CSV/sitemap 契约。Preview `1dbab606` 的页面、模块、CSV、索引和 sitemap 均 HTTP 200；浏览器确认结果实时更新。未做独立材料专业复核、真实读者测试、手机断点验证或生产验证，不计合格数。 |
| `/records/drywall-sheet-record/` | 按墙面/顶面分别核算，再比较 4x8/4x10 几何下限与现场排板约束 | 重写并整合两个重复 URL；最新 PR Preview 已验证，待独立复核 | 合并隔墙双面门洞面积核算、两面 10x8 构造几何下限、4x8 共用余料与 4x10 分配、12x9 房间墙/顶分行估算。新增两张分栏响应的几何 SVG、复算 CSV、当前 USG 产品规格页与安装指南来源，明确图示不是获准接缝/安装图。23 项测试通过。Preview `0a75cf76-b4ed-4bc3-a0f2-d311f049165e`（head `8c4743cc038dcdbd93f1fffdae9cd7b0bf1cba2c`）：主记录、两张 SVG、CSV、样式、记录索引、sitemap 均 HTTP 200；两个合并旧 URL 均 HTTP 301 到主记录；浏览器检查了正文、来源链接、表格和图示替代文本。没有做手机视口验证；独立石膏板专业复核、读者任务和生产验证仍未完成，不计质量通过数。 |
| `/records/carton-quote-check/` | 同一范围比较含运费、退货条款的整箱报价 | 保留候选 | 采购决策与面积算例不同；需检查表单/报价模板是否足够可执行并保留原始比较资料。 |
| `/records/measure-l-shaped-floor/` | 将 L 形区域拆为不重叠矩形测面积 | 合并候选 | 与材料工作表“非重叠分区”指导、几何限制有重叠；若保留，新增分解图及错误拆分反例，否则并入工具说明。 |
| `/records/paint-coverage-threshold/` | 用厂家覆盖率区间判断是否跨越整桶边界 | 合并候选 | 与 paint-room 页面现有 250/286/350/400 覆盖率敏感性表高度重叠；把更精确的来源/实验保留在核心案例，避免两篇各自重复结论。 |
| `/records/drywall-stock-sheet-check/` | 比较面积法与按墙面草图排板 | 已并入 `/records/drywall-sheet-record/`；Preview 301 已验证 | 原创内容中的 10x8 双墙 stock-size 几何比较并入主文，明确为下限/面积分配示例而非接缝许可；旧 URL 不再独立计篇，已移出 sitemap、导航和静态正文。Preview `0a75cf76-b4ed-4bc3-a0f2-d311f049165e` 对旧 URL 实测 HTTP 301 到主记录。生产跳转仍未验证。 |
| `/records/tile-layout-cut-register/` | 在 118 x 96 in 构造场景中对照 24 in 模数靠边与居中起排，核对边条及整砖需求 | 保留候选；本地扩写待独立复核 | 本轮新增完整几何算例、页面 cut register、可下载 CSV 和面积法/布局法数量对照；构造数值 20 块布局用砖与 22 块 10% 面积法结果不同，明确忽略缝宽/平整度/门洞等。新增测试覆盖数学关系与 CSV/HTML 对齐，但尚需铺贴专业人士复核、浏览器预览和生产验证。 |
| `/records/tile-batch-spares/` | 完工后按自选维修储备，判断最多能退回多少未开封整箱 | 保留候选；本地扩写待 Preview/独立复核 | 与 delivery reconciliation 的收货阶段不同：此页在施工完成后把未开箱匹配整箱、松散完整匹配砖和切割余片分开，按标签每箱片数及业主自定完整砖最低储备，计算最多可退整箱。构造例 2 箱×10片+3片完整余砖=23片；设最低保留4片，最多退1箱、留下13片。切割余片不进入整砖保底；卖方退货开关必须由当前书面条款确认。新增 CSV、交互计算器和边界断言；全套 Node 回归24/24通过。未作独立专业复核、真实读者测试或生产验证，不计合格数。 |
| `/records/flooring-transition-schedule/` | 清点房间连接口并确定每条过渡件的采购长度/类型 | 保留候选；本轮扩写待独立复核 | 新增 3 个构造开口、两种 profile/SKU 的分组算例、名义余长边界和 CSV register。12 项本地回归通过；Cloudflare PR 预览正文、CSV、sitemap 为 HTTP 200。页面明确非现场测量/产品验证，尚待独立铺装专业复核、移动端检查及生产抓取。未计入质量通过数。 |
| `/records/paint-package-and-color-lines/` | 按不同颜色/产品分组，并比较大/小包装的最低报价组合 | 重写 PR 候选；Preview 已验证，待独立复核 | 新增三条独立订单线（主色、强调色、底漆），逐线按面积×涂层/标签覆盖率+明确额外体积计算，穷举两种包装整数件组合并与仅买大包装报价比较；默认构造报价分别为主色 $74 vs $84、强调色 $32 vs $42、底漆 $16 vs $42。默认规格/报价非当前零售调查，必须由用户替换。来源仅作 BEHR 两类产品的覆盖率示例，不泛化到其他品牌或 primer。21 项 Node 测试通过；PR head `828bde8` 对应 Preview `961c26b8`，案例、模块、CSV、索引、sitemap 均公网 HTTP 200。Production 未更新；仍待独立涂装/采购复核、移动端检查或读者任务验证，不计合格数。 |
| `/records/validate-room-takeoff/` | 下单前由第二人核对批准 takeoff 与实际预填 worksheet 的范围、SKU、箱规和箱数 | 重写 PR 候选；Preview 已验证，待独立复核 | 以 192.50 sq ft、10% allowance、22.40 sq ft/carton 的批准行计算 10 箱；展示替代 23.64 sq ft/carton SKU 虽算得 9 箱，但不属于同一批准订单。新增四项交接检查器、CSV 和三步复核 SOP。19 项测试覆盖匹配行、替代 SKU、显示数量不符和无效 cartons 字段；Preview `058db6de` 页面、模块和 CSV 均 HTTP 200，浏览器确认 MATCH→HOLD→恢复 MATCH。仍待独立编辑复核和读者测试，不计质量通过数。 |
| `/records/separate-wall-and-floor-tile-orders/` | 在不同瓷砖 SKU 与线性收边之间分开下单，并检查短库存长度是否满足连续边线 | 重写 PR 候选；Preview 已验证，待独立复核 | 补充墙地分区取量、SKU 隔离、每条独立 allowance、carton 覆盖及线性材拼缝可行性。构造算例 floor 46 sq ft→50.60→5 cartons、wall 41 sq ft→47.15→5 cartons、11 lf 边线需两根 8 ft stock（仅当拼缝获准）；禁止接缝时明确不可行。新增交互订单行计算器、CSV 和验收清单。18 项测试已通过；Preview `b1851e79` 的案例、两个模块、CSV 均 HTTP 200，浏览器验证允许/禁止拼缝两种结果及默认值。手机视口、铺贴专业独立复核及真实读者测试仍待完成，不计质量通过数。 |
| `/records/measure-sloped-ceiling-for-paint/` | 斜顶、三角墙面分别测量并估算油漆面积 | 重写 PR 候选；Preview 已验证，待独立复核 | 已补充截面尺寸图、对称屋顶两面斜长/面积和双三角端墙公式；构造例 14 ft ridge x 10 ft span x 3 ft rise，屋面 163.27 sq ft，端墙扣 12 sq ft 开口后 18 sq ft。交互计算器按屋面/端墙分别输入覆盖率、涂层数、包装量。20 项 Node 测试通过；PR head `f7e738e` 对应 Preview `16d74b5f`，正文、JS、SVG、CSV、sitemap 均公网 HTTP 200。生产未更新；仍待独立涂装/测量复核、真实读者验证和手机浏览检查，不计质量通过数。 |
| `/records/compare-patch-and-full-primer-quantities/` | 比较不重叠修补区与整面墙底漆范围，并判断厂家覆盖区间是否跨整桶边界 | 重写 PR 候选；Preview 已验证，待独立复核 | 使用 KILZ PVA 公布的 250–400 sq ft/gal 覆盖区间和构造面积，48 sq ft patch scope 为 0.120–0.192 gal；286 sq ft full-wall scope 为 0.715–1.144 gal，示例 1 gal 包装数因此为 1–2。新增双情境计算器和 CSV；引用 Sherwin-Williams 的具体表面准备意见并声明不可泛化，数量工具不决定应做哪种处理。17 项测试通过；Preview `ad7c1186` 的正文、JS 模块和 CSV 均 HTTP 200，浏览器复算及包装规格修改验证通过。手机视口、独立涂装专业复核和读者测试仍待做，不计质量通过数。 |
| `/records/check-plank-direction-before-quoting/` | 用每排起点、尾块和边料测试地板铺设方向 | 保留或与主地板案例拆章 | 与 floor area/transition 不同，但与主地板记录重复风险高；只有真实可复算的两方向 cut register 才独立保留。 |
| `/records/schedule-wall-and-ceiling-panels/` | 墙和天花板板材分开计数/下单 | 已并入 `/records/drywall-sheet-record/`；Preview 301 已验证 | 12x9 room 的 303 sq ft 净墙面与 108 sq ft 天花板面积分开列示，10% allowance 下分别为 11 张 4x8 墙板、4 张 4x8 ceiling area lower bound；旧 URL 不再独立计篇，已移出 sitemap、导航和静态正文。Preview `0a75cf76-b4ed-4bc3-a0f2-d311f049165e` 对旧 URL 实测 HTTP 301 到主记录。生产跳转仍未验证。 |
| `/records/combine-phased-carton-orders/` | 判断跨施工阶段一次买齐还是分次采购 | PR Preview 已验证；仍待独立复核 | 修正旧文将两个阶段分别整箱向上取整、未明确第一阶段余料结转的误导比较。构造例：88+74 sq ft、10% allowance、20 sq ft/carton 得合计 9 箱分配，首阶段分配 5 箱、后续分配 4 箱；实际补货必须先盘点并扣除首阶段后兼容可用的未开封库存，工具不推测余料。新增输入式模型，比较当前/未来报价、分次配送、存储、主观完工概率和取消时书面退货回收值；默认计划情境预期成本为 all-now $538、staged $559.25。独立算式模块与 CSV；总回归 22/22。Preview `f62bf5c2-451e-490c-af0c-d919d39368a0`，页面、模块、CSV、记录索引、sitemap 公网 HTTP 200；浏览器核实默认结果和 100% 完工概率变化。仍待独立复核、手机视口和真实读者任务、生产验证，不计质量通过数。 |
| `/records/reconcile-material-delivery/` | 将采购单、承运记录、现场实数、标签匹配数和可用覆盖量分开核对 | 保留候选；新增交互核对器，待独立复核 | 复用瓷砖页历史包装值（页面已明确不是当前 SKU 证据）作构造到货例：5 箱报告/实数，4 箱确认匹配，覆盖 61.96 sq ft，对 62.30 目标差 0.34；第五箱维持未核验状态。新增输入式核对器分别处理 HOLD exception、count mismatch 和 area short/covered，并把公式及状态优先级写入静态正文。全套 Node 回归 23 项通过。Preview `9792110a-d927-467e-88f6-9592ad23c616` 的正文、模块、CSV、样式、索引和 sitemap 均 HTTP 200；浏览器实际复核 HOLD→AREA COVERED 与 RECONCILE COUNTS。桌面 1280px、手机 375px 已目视检查，手机文档宽 360px、无横向溢出；无浏览器控制台错误。独立领域复核、真实读者任务和生产抓取未完成，不计合格数。 |

## 汇总和下一步

- 原始 sitemap 基线案例：20。初判保留或候选保留 14，合并/重构候选 6；这是对旧 URL 的编辑分流，不是质量通过计数。当前本地 PR 分支有 21 个案例 URL（旧基线 20，合并两个重叠旧页，再加 3 个新候选），共 33 条 sitemap URL；新增候选还没有进入生产，不能把分支 URL 数当作合格数。
- 初步重叠热点：油漆覆盖率阈值与油漆主案例；石膏板面积与 stock-plan 三页；矩形分区工具与 L 形测量；地板箱量、方向和过渡材料需清楚划分决策边界。
- 外部来源稀少不能单独判为低质。两篇油漆案例已由 2018 BEHR TDS 更新为 BEHR 当前公开覆盖率指引，并标注查验日；瓷砖案例中 Daltile EC1 文件则确认标注 ©2012 (2/12)，页面已把它限为历史算例依据，当前规格需实物标签/供应商确认。
- 当前已获得生产以外的可复算门槛；15 项测试覆盖的只是指定算式/链接契约与构造算例，尚不能替代逐篇作者之外复核、手机浏览、来源权利核验和生产抓取。

下一动作：HC-03 按本表处理重叠页前先给每个 URL 指派独立复核者；HC-04 为 14 个保留候选建立证据登记；HC-05 的四类样板已经有在站文章，但需按逐篇质量表重新打分和验证，而不是重复发相似文章。当前 GitHub 草稿 PR #1（分支 `codex/homecalc-sample-quality-20261214`）含 Cloudflare Pages 预览；每次交接要查最新推送 SHA 和部署 ID，不要把预览当成生产部署。没有资料或独立审核人时保持候选，不编造实测。
