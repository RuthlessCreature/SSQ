# HomeCalc 现有案例内容盘点（2026-12-14）

本盘点保留原始生产基线 20 个 `/records/` 页面，并于 2026-12-14 重新核对生产与接手时的站点内容快照：Cloudflare 生产 deployment `8d58a0a3-45b6-45a6-a72a-599c4185a9fc` 对应 `main` SHA `193cac776efe389773aea2db2bcd55de6d871496`，生产 sitemap 为 32 条 URL、20 个案例详情；接手时站点内容 commit `63a5929306076d37013bd038ec3573472c4cfa26`（分支 `codex/homecalc-sample-quality-20261214`）的 sitemap 为 34 条 URL、22 个案例详情，本地共有 74 个 `index.html` 和 39 个 `noindex` 页面。该站点内容 SHA 的 Pages Preview deployment `3964d03f-7e7b-4ee1-be64-addfd8f72c69` 状态为 success；Preview 不计入生产数量。表中正文词数是剥除标签后的粗略计数，只用于排序检查，不是质量分或长度门槛。页面在站或在预览不代表质量验收完成。本表没有独立领域审核、权利证明、现场读者测试或 Google 对页面的定因；**生产已按新门槛验收的数量仍为 0/2,000**。

## 逐页处置

| URL | 页面实际要解决的任务 | 初步处置 | 独立价值/风险与下一步 |
| --- | --- | --- | --- |
| `/records/paint-room-takeoff/` | 从各墙面和门窗扣除推导墙面涂料量，区分底漆、面漆和桶数 | 保留，核心样板待复核 | 已有完整假设和覆盖率区间；核查旧版 BEHR TDS 是否仍适用，优先换为当前厂家页面并注明查验日期；测试深链预填值。 |
| `/records/tile-order-record/` | 浴室地面实铺面积、两种箱规、包装临界值 | 保留，核心样板待复核 | 算例与数量对比清晰；引用的 Daltile EC1 sales sheet 标注 ©2012 (2/12)，只可作为历史算例输入，不能佐证当前 SKU/包装。已在页面标出年份并要求现实采购核对当前标签；独立复核其他算术和来源适配仍待办。 |
| `/records/flooring-order-record/` | 连通卧室、衣帽间和走廊合并订货的箱数及布局余量 | 保留，核心样板待复核 | 已修正正文/工具预设数据错配并加回归；包含在 PR 预览，生产尚未部署，不能计生产内容。 |
| `/records/flooring-scope-change-check/` | 下单前后范围变化时保留旧版本并检查整箱阈值是否变化 | 新增 PR 候选；待独立复核 | 新 URL，用 192.50 sq ft 基线、10% allowance、22.40 sq ft/箱的构造值复算：增加 16 sq ft 后从 10 箱升为 11 箱；减少 6 sq ft 后仍为 10 箱。提供版本变更 CSV。14 项测试覆盖算式/页面链接；还未生产发布、独立验稿或真实读者验证，不计合格数。 |
| `/records/baseboard-run-cut-plan/` | 从门洞与固定柜体扣除墙段后，按实际连续长度组合踢脚线库存条 | 新增 PR 候选；待独立复核 | 新 URL，以构造房间推导 36 lf 五段墙线，给出 12 ft 与 16 ft 两种库存条切割表；均需 48 lf 名义库存，并披露精确 12 ft 段对库存可用长度的要求。提供 CSV。15 项测试覆盖几何、整料数量和链接契约；未做专业复核、读者测试或生产验证，不计合格数。 |
| `/records/grout-package-threshold/` | 依据砖尺寸、厚度、缝宽和所选产品公式估算填缝剂，并判断余量是否跨越包装数量边界 | 新增 PR 候选；预览已验证，待独立复核 | 使用 MAPEI 官方公式、官方产品文档与估算器说明，给出 323 sq ft 构造算例、交互复算器和 CSV。明确 K=1.6 不是通用系数，5 kg 包装及 10% reserve 均为需按具体产品/项目核验的示例输入。16 项 Node 测试覆盖公式、单位转换、无余量/有余量的 1→2 包阈值和页面/CSV/sitemap 契约。Preview `1dbab606` 的页面、模块、CSV、索引和 sitemap 均 HTTP 200；浏览器确认结果实时更新。未做独立材料专业复核、真实读者测试、手机断点验证或生产验证，不计合格数。 |
| `/records/thinset-mortar-bag-range/` | 以同一厂家覆盖区间两端计算整袋数量，判断区间是否跨整袋采购边界 | 新增 PR 候选；Preview 已部署并验证，待独立复核 | CUSTOM ProLite TDS 给出 1/4 x 3/8 in 方齿镘刀约 63–70 sq ft/30 lb 袋。构造 270 sq ft 输入对应 4–5 袋，页面计算器和 CSV 记录区间两端；页面明确该范围不是概率、未选镘刀、未计算额外储备，且实际覆盖受工法与现场影响。新增自动断言后全套测试 27/27 通过。提交 `63a5929306076d37013bd038ec3573472c4cfa26` 的 Cloudflare Preview `3964d03f-7e7b-4ee1-be64-addfd8f72c69` 为 success；浏览器确认动态结果 4/5 袋。Production 尚未发布，未完成独立铺贴专业复核、读者任务和 85 分逐篇计分，不计合格数。 |
| `/records/drywall-sheet-record/` | 按墙面/顶面分别核算，再比较 4x8/4x10 几何下限与现场排板约束 | 重写并整合两个重复 URL；最新 PR Preview 已验证，待独立复核 | 合并隔墙双面门洞面积核算、两面 10x8 构造几何下限、4x8 共用余料与 4x10 分配、12x9 房间墙/顶分行估算。新增两张分栏响应的几何 SVG、复算 CSV、当前 USG 产品规格页与安装指南来源，明确图示不是获准接缝/安装图。23 项测试通过。Preview `0a75cf76-b4ed-4bc3-a0f2-d311f049165e`（head `8c4743cc038dcdbd93f1fffdae9cd7b0bf1cba2c`）：主记录、两张 SVG、CSV、样式、记录索引、sitemap 均 HTTP 200；两个合并旧 URL 均 HTTP 301 到主记录；浏览器检查了正文、来源链接、表格和图示替代文本。没有做手机视口验证；独立石膏板专业复核、读者任务和生产验证仍未完成，不计质量通过数。 |
| `/records/carton-quote-check/` | 下单前比较同一批准净面积的两个整箱报价、匹配库存可行性与可比 checkout 总额 | 保留候选；Preview/浏览器验证完成，待独立复核 | 原页面只有静态算例，且 A 报价自提 `$0` 未计买方取货成本。本轮新增用户输入式比较器：两家分别按 label coverage 整箱向上取整，短缺当前确认匹配库存的 quote 不参与最低价比较，再相加用户录入的 net carton price、delivery/collection 和税费。重算构造例：A 为7箱、136.5 sq ft、$339.50；B为6箱、126 sq ft、含$29 delivery共$359；明确 pickup cost / tax / fees会改变结果。测试覆盖可行最低价、仅一家可供、无可行报价、平局、非法输入及CSV列数；全套25/25通过。Cloudflare Preview `3e758045-08db-424f-bcda-63277de84bd4`（head `fb13aa7`）页面、JS、CSV、records index、sitemap均HTTP 200；浏览器核实A短1箱时仅B可行、两家均短货时无可行报价、A取货费升至$20后B以$359对$359.50胜出。375px手机文档宽360px，桌面1280px均无横向溢出，控制台无错误。与 `/records/tile-batch-spares/` 的完工后退货/储备决策不同，不增加 URL；独立采购复核、真实读者任务和生产验证未完成，不计质量合格数。 |
| `/records/measure-l-shaped-floor/` | 将 L 形区域拆为不重叠矩形测面积 | 合并候选 | 与材料工作表“非重叠分区”指导、几何限制有重叠；若保留，新增分解图及错误拆分反例，否则并入工具说明。 |
| `/records/paint-coverage-threshold/` | 用厂家覆盖率区间判断是否跨越整桶边界 | 合并候选 | 与 paint-room 页面现有 250/286/350/400 覆盖率敏感性表高度重叠；把更精确的来源/实验保留在核心案例，避免两篇各自重复结论。 |
| `/records/record-observed-paint-coverage/` | 以同产品、可比底材的试涂面积、涂层数和净容器取用量估计观察速率，并扣除可用同款库存后推算新增包装数 | 首轮独立复核84/100 REJECT；修订复审ACCEPT 88.5/100；本地Edge验证完成，Preview待做 | 与厂家覆盖区间敏感性不同，输入为读者自己的试涂记录；构造示例120 sq ft×2 coats/0.700 gal withdrawn→342.86 sq ft/gal/coat，480 sq ft×2 coats→2.800 gal，零库存按1-gal包买3件；0.800 gal兼容库存则买2件。测量步骤规定先测容器、完工并退回可回收余漆后再测，以单次容器净差为净取用量，不重复扣除。示例/CSV不是现场实测。BEHR i300 PR370仅为产品特异覆盖范围示例，指出其与容器净取用率口径不同，所引TDS修订于2020-06。Node全站测试60/60；本地Edge 375×844/1280×900：默认3包、库存0.8 gal时2包、CSV单位含/coat，无溢出及页面错误。本轮Preview部署及Edge验证已完成；独立复审ACCEPT 88.5/100；真实读者任务及生产验证未完成，不计生产合格数。 |
| `/records/drywall-stock-sheet-check/` | 比较面积法与按墙面草图排板 | 已并入 `/records/drywall-sheet-record/`；Preview 301 已验证 | 原创内容中的 10x8 双墙 stock-size 几何比较并入主文，明确为下限/面积分配示例而非接缝许可；旧 URL 不再独立计篇，已移出 sitemap、导航和静态正文。Preview `0a75cf76-b4ed-4bc3-a0f2-d311f049165e` 对旧 URL 实测 HTTP 301 到主记录。生产跳转仍未验证。 |
| `/records/tile-layout-cut-register/` | 在 118 x 96 in 构造场景中对照 24 in 模数靠边与居中起排，核对边条及整砖需求 | 保留候选；新增可输入的一轴锯缝阈值比较器，独立复审 ACCEPT 88/100；Preview `3bc2e939-946d-4d15-9353-4425a2b34cea` success（commit `ae6bdfe`）；本轮375/1280 Edge验证通过，生产验证待做 | 原原创 SVG 标出两种边条及每排的母砖对应关系；补充决策表：此简化算例中两种起排均为20块母砖，10%面积法为22块名义砖，两者回答不同问题且均不直接等于最终箱数。本轮沿用 URL 新增字段宽度/模数/重复排数/锯缝输入，比较靠墙单边切与居中双边切的切割母砖数；公式明确限制为单一横截面，不跨角、不计算箱数、破损、备用或铺贴规则。将锯缝写入原CSV，0.125 in构造假设下居中余条为1.75 in（两道锯缝）。新增119.8 in失败反例（23.8+2×0.125=24.05 in），并测119.75 in正好边界，四排居中估算24块、靠墙20块。全套Node回归26/26通过，`git diff --check`通过。Cloudflare Preview `edbee1da-77cc-4cfc-b937-6146ae654c73`（代码提交`cba4816de81ba4fd369581066688c125b560582f`）页面、模块、CSS、CSV、两张图、索引、sitemap均HTTP 200；浏览器实际验证默认20/20、临界20/24和零宽输入错误清空旧结果。375px文档宽360px、表单/结果组宽320px无页面溢出；1280px两组并排，控制台错误0。独立复核ACCEPT 88/100；本轮Preview部署已在375/1280 Edge核验；真实读者任务和生产验证未完成，不计质量通过数。 |
| `/records/tile-batch-spares/` | 完工后按自选维修储备，判断最多能退回多少未开封整箱，并比较净回款与可能补购成本 | 候选；代码预览互动验证完成，最终文案修订只做HTTP/自动化验证，待独立复核 | closeout 数量工具把未开箱匹配整箱、松散完整匹配砖和切割余片分开，按标签箱规及业主自定保留量计算最多可退箱数；例 2×10+3=23，保留4时最多退1箱、留13片。新增 SKU/shade/caliber/lot 标签留档清单，引用并限缩为 RAKO 与 Marazzi 的厂商具体说明；新增退货经济计算器，将百分比手续费、固定费用、退货运费从可退箱款中扣除，再与用户输入的可能补购报价比较。公开政策示例分别标明 The Tile Shop 15%（其网页注明2026-08-01生效）及 Wayne Tile 20%/30天/顾客承担寄回运费，强调不同卖家、订单和商品以当前书面条款为准。构造计算为 $100 箱款−$15手续费−$10固定费−$0运费=$75，构造后续报价$145，价差$70，明确不是市场报价。代码 Preview `3c1a0917`（head `ba17fdb`）浏览器核实默认结果及改动费率/运费后的$55净回款、$90价差；375px手机文档宽360px，无横向溢出、无控制台错误。其后修正文案并通过24/24回归的最终代码 commit `ef3f536` Preview `e5c6e5ae-bcfd-46df-ae51-ffbd8fb5c206`，以及台账 commit `59d34c2` Preview `45af4481-375f-46bb-bed8-d660c90092db` 的页面/模块/CSV均HTTP 200；最终提交未再做浏览器交互。独立瓷砖专业复核、真实读者测试及生产验证未完成，不计合格数。 |
| `/records/flooring-transition-schedule/` | 清点房间连接口并确定每条过渡件的采购长度/类型 | 保留候选；本轮扩写待独立复核 | 新增 3 个构造开口、两种 profile/SKU 的分组算例、名义余长边界和 CSV register。12 项本地回归通过；Cloudflare PR 预览正文、CSV、sitemap 为 HTTP 200。页面明确非现场测量/产品验证，尚待独立铺装专业复核、移动端检查及生产抓取。未计入质量通过数。 |
| `/records/match-flooring-offcuts-to-row-starts/` | 将已经核准的每行排头裁切需求与实测同规格尾料按一对一关系匹配，考虑锯缝与产品最小片长 | 新增Preview候选；待独立复核 | Pergo Laminates 07.2026 guide 的>20cm首尾板和≥30cm端缝错位只作具体产品边界，不让工具设计排版；示例8.12/15/20 in remnant供8/11/18 in cut，kerf 0.125 in，正确输出15->8、20->11，18 unmatched。另以穷举24,180个小库存组合对照暴力枚举，验证贪心匹配数为最优；全站59/59通过。commit `3d67ca8e3391fcbe55302a5f58d74584d71ec61d` 的Cloudflare Preview `fd444c95-f075-40d0-8342-42df8d480f32` success，Edge 375/1280实际结果与CSV一致且无横向溢出。RUM CORS错误不影响页面计算。无读者测验、专业复核或生产验证，不计2,000。 |
| `/records/paint-package-and-color-lines/` | 按不同颜色/产品分组，并比较大/小包装的最低报价组合 | 重写 PR 候选；Preview 已验证，待独立复核 | 新增三条独立订单线（主色、强调色、底漆），逐线按面积×涂层/标签覆盖率+明确额外体积计算，穷举两种包装整数件组合并与仅买大包装报价比较；默认构造报价分别为主色 $74 vs $84、强调色 $32 vs $42、底漆 $16 vs $42。默认规格/报价非当前零售调查，必须由用户替换。来源仅作 BEHR 两类产品的覆盖率示例，不泛化到其他品牌或 primer。21 项 Node 测试通过；PR head `828bde8` 对应 Preview `961c26b8`，案例、模块、CSV、索引、sitemap 均公网 HTTP 200。Production 未更新；仍待独立涂装/采购复核、移动端检查或读者任务验证，不计合格数。 |
| `/records/validate-room-takeoff/` | 下单前由第二人核对批准 takeoff 与实际预填 worksheet 的范围、SKU、箱规和箱数 | 重写 PR 候选；Preview 已验证，待独立复核 | 以 192.50 sq ft、10% allowance、22.40 sq ft/carton 的批准行计算 10 箱；展示替代 23.64 sq ft/carton SKU 虽算得 9 箱，但不属于同一批准订单。新增四项交接检查器、CSV 和三步复核 SOP。19 项测试覆盖匹配行、替代 SKU、显示数量不符和无效 cartons 字段；Preview `058db6de` 页面、模块和 CSV 均 HTTP 200，浏览器确认 MATCH→HOLD→恢复 MATCH。仍待独立编辑复核和读者测试，不计质量通过数。 |
| `/records/separate-wall-and-floor-tile-orders/` | 在不同瓷砖 SKU 与线性收边之间分开下单，并检查短库存长度是否满足连续边线 | 重写 PR 候选；Preview 已验证，待独立复核 | 补充墙地分区取量、SKU 隔离、每条独立 allowance、carton 覆盖及线性材拼缝可行性。构造算例 floor 46 sq ft→50.60→5 cartons、wall 41 sq ft→47.15→5 cartons、11 lf 边线需两根 8 ft stock（仅当拼缝获准）；禁止接缝时明确不可行。新增交互订单行计算器、CSV 和验收清单。18 项测试已通过；Preview `b1851e79` 的案例、两个模块、CSV 均 HTTP 200，浏览器验证允许/禁止拼缝两种结果及默认值。手机视口、铺贴专业独立复核及真实读者测试仍待完成，不计质量通过数。 |
| `/records/measure-sloped-ceiling-for-paint/` | 斜顶、三角墙面分别测量并估算油漆面积 | 重写 PR 候选；Preview 已验证，待独立复核 | 已补充截面尺寸图、对称屋顶两面斜长/面积和双三角端墙公式；构造例 14 ft ridge x 10 ft span x 3 ft rise，屋面 163.27 sq ft，端墙扣 12 sq ft 开口后 18 sq ft。交互计算器按屋面/端墙分别输入覆盖率、涂层数、包装量。20 项 Node 测试通过；PR head `f7e738e` 对应 Preview `16d74b5f`，正文、JS、SVG、CSV、sitemap 均公网 HTTP 200。生产未更新；仍待独立涂装/测量复核、真实读者验证和手机浏览检查，不计质量通过数。 |
| `/records/compare-patch-and-full-primer-quantities/` | 比较不重叠修补区与整面墙底漆范围，并判断厂家覆盖区间是否跨整桶边界 | 重写 PR 候选；Preview 已验证，待独立复核 | 使用 KILZ PVA 公布的 250–400 sq ft/gal 覆盖区间和构造面积，48 sq ft patch scope 为 0.120–0.192 gal；286 sq ft full-wall scope 为 0.715–1.144 gal，示例 1 gal 包装数因此为 1–2。新增双情境计算器和 CSV；引用 Sherwin-Williams 的具体表面准备意见并声明不可泛化，数量工具不决定应做哪种处理。17 项测试通过；Preview `ad7c1186` 的正文、JS 模块和 CSV 均 HTTP 200，浏览器复算及包装规格修改验证通过。手机视口、独立涂装专业复核和读者测试仍待做，不计质量通过数。 |
| `/records/check-plank-direction-before-quoting/` | 在矩形房间的两种 plank orientation 间筛查边界排宽、端板长度和粗略母板数 | 重写既有候选；新 Preview 浏览器验证通过，待独立复核与生产验证 | 依据 Pergo Laminate Installation Guide v07.2026 把 50 mm 首末排、>200 mm 首末板和 300 mm 相邻端缝距离作为该品牌示例；计算器只检查前两项，端缝错位明确为未检查。构造例 204.7×161.4 in、54.3×7.5 in plank 下，沿长边方向 22行×4块=88粗算母板，沿短边方向28×3=84；面积下限82。粗算明确不跨排复用边料，不是安装排板或箱数。测试26/26通过；提交 `23a96a32fe3453cb38d992351920addcbd85fd8d` 的 Preview `4abad888-b0a6-409b-9f3a-97a7adf398c6`，页面、JS、CSS、CSV、sitemap 均HTTP 200。浏览器验证默认结果及输入修改后的即时重算；375px 下文档宽360px、指标组各宽320px无页面溢出，1280px 两组并排且无溢出，控制台无错误。仍待地板专业独立复核、读者测试及生产验证，不计质量合格数。 |
| `/records/schedule-wall-and-ceiling-panels/` | 墙和天花板板材分开计数/下单 | 已并入 `/records/drywall-sheet-record/`；Preview 301 已验证 | 12x9 room 的 303 sq ft 净墙面与 108 sq ft 天花板面积分开列示，10% allowance 下分别为 11 张 4x8 墙板、4 张 4x8 ceiling area lower bound；旧 URL 不再独立计篇，已移出 sitemap、导航和静态正文。Preview `0a75cf76-b4ed-4bc3-a0f2-d311f049165e` 对旧 URL 实测 HTTP 301 到主记录。生产跳转仍未验证。 |
| `/records/combine-phased-carton-orders/` | 判断跨施工阶段一次买齐还是分次采购 | PR Preview 已验证；仍待独立复核 | 修正旧文将两个阶段分别整箱向上取整、未明确第一阶段余料结转的误导比较。构造例：88+74 sq ft、10% allowance、20 sq ft/carton 得合计 9 箱分配，首阶段分配 5 箱、后续分配 4 箱；实际补货必须先盘点并扣除首阶段后兼容可用的未开封库存，工具不推测余料。新增输入式模型，比较当前/未来报价、分次配送、存储、主观完工概率和取消时书面退货回收值；默认计划情境预期成本为 all-now $538、staged $559.25。独立算式模块与 CSV；总回归 22/22。Preview `f62bf5c2-451e-490c-af0c-d919d39368a0`，页面、模块、CSV、记录索引、sitemap 公网 HTTP 200；浏览器核实默认结果和 100% 完工概率变化。仍待独立复核、手机视口和真实读者任务、生产验证，不计质量通过数。 |
| `/records/reconcile-material-delivery/` | 将采购单、承运记录、现场实数、标签匹配数和可用覆盖量分开核对 | 保留候选；新增交互核对器，待独立复核 | 复用瓷砖页历史包装值（页面已明确不是当前 SKU 证据）作构造到货例：5 箱报告/实数，4 箱确认匹配，覆盖 61.96 sq ft，对 62.30 目标差 0.34；第五箱维持未核验状态。新增输入式核对器分别处理 HOLD exception、count mismatch 和 area short/covered，并把公式及状态优先级写入静态正文。全套 Node 回归 23 项通过。Preview `9792110a-d927-467e-88f6-9592ad23c616` 的正文、模块、CSV、样式、索引和 sitemap 均 HTTP 200；浏览器实际复核 HOLD→AREA COVERED 与 RECONCILE COUNTS。桌面 1280px、手机 375px 已目视检查，手机文档宽 360px、无横向溢出；无浏览器控制台错误。独立领域复核、真实读者任务和生产抓取未完成，不计合格数。 |

| `/records/laminate-expansion-clearance/` | 按指定产品指南的安装宽度与湿度示例核对浮铺复合地板边界净空，避免把间隙尺寸误作饰条长度 | 新增 PR 候选；Preview 浏览器已验，待独立复核和生产验证 | 依据 Pergo Laminate Installation Guide v07.2026（2026-12-14核对），为 1 mm/m 且最低8 mm、很低相对湿度5 mm、高湿环境至少10 mm三个明确情境提供交互算式。构造样例 4.1×3.6 m 得8 mm；7.2×10.5 m 标准情境得10.5 mm。超13×13 m拒绝计算。正文说明产品/地区特定条件、不代替门洞型材判断、不得把间隙宽度当作线性饰条长度。Node回归28/28、`git diff --check`通过；Preview deployment `04db3621-04e3-4a3a-9e11-11a6b6c5d34b` 页面/两个模块/CSV/sitemap均HTTP 200；浏览器确认默认值、10.5m宽度结果、超界清除结果和高湿10mm情境。尚无手机视口、独立复核、读者测试或生产抓取证据，不计合格数。 |
| `/records/joint-compound-pail-estimate/` | 将待做 joint finishing 的 gypsum-board 面积换算成一个指定 USG 经验覆盖率下的整桶数量 | 新增 PR 候选；Preview和浏览器已验，待独立复核与生产验证 | 使用 USG FAQ 的近似口径：约2个4.5 gal桶/1,000 sq ft。页面标明这是近似覆盖率，不保证不同 compound、finish level、texture、修补或工法可线性照搬。构造值：480 sq ft→4.32 gal→1桶；520→4.68 gal→2桶；提供交互计算和CSV。测试覆盖0/500/500.001/520/1,000 sq ft边界、越界、正文来源、CSV三列和索引/sitemap契约。完整 Node 30/30；Preview deployment `406b9cc9-135c-48c8-8ad0-f4ebe91346d9` 页面/模块/CSV/index/sitemap HTTP 200；浏览器确认520与480面积结果。仍待独立审核、读者任务及生产验证，不计合格数。 |
| `/records/caulk-cartridge-coverage/` | 从适用接缝的实测总长度，按指定 DAP 产品数据与珠径比较整支 cartridge 和 squeeze tube 数量 | 新增 PR 候选；Preview和浏览器已验，待独立复核与生产验证 | DAP ALEX PLUS TDS（文件日期2019-02-25，2026-12-14复查）列出3/16 in珠径下10.1 fl oz cartridge约55 lf、5.5 fl oz tube约30 lf。构造126 lf→3 cartridges或5 tubes；165/166 lf检查3→4 cartridge门槛。正文明确yield约值、不跨产品/珠径外推，并列出TDS中的不适用接缝和尺寸限制。测试覆盖包装舍入、阈值、非法输入、CSV三列及页面/索引/sitemap契约。完整 Node 30/30；Preview deployment `406b9cc9-135c-48c8-8ad0-f4ebe91346d9` 页面/模块/CSV/index/sitemap HTTP 200；浏览器确认126及166 lf结果。仍待独立审核、读者任务及生产验证，不计合格数。 |

## 汇总和下一步

- 原始/当前生产 sitemap 基线案例：20；2026-12-14 生产核对为 32 条 sitemap URL、20 个案例详情。当前工作分支本地快照为 50 条 URL、38 个案例详情；候选内容不等于生产合格内容，新增项目均不得计入生产合格数。
- 初步重叠热点：油漆覆盖率阈值与油漆主案例；石膏板面积与 stock-plan 三页；矩形分区工具与 L 形测量；地板箱量、方向和过渡材料需清楚划分决策边界。
- 外部来源稀少不能单独判为低质。两篇油漆案例已由 2018 BEHR TDS 更新为 BEHR 当前公开覆盖率指引，并标注查验日；瓷砖案例中 Daltile EC1 文件则确认标注 ©2012 (2/12)，页面已把它限为历史算例依据，当前规格需实物标签/供应商确认。
- 当前已获得生产以外的可复算门槛；15 项测试覆盖的只是指定算式/链接契约与构造算例，尚不能替代逐篇作者之外复核、手机浏览、来源权利核验和生产抓取。

### 2026-12-14 cylindrical post-hole concrete candidate

- 新增 `/records/estimate-post-hole-concrete-bags/`，解决同规格圆柱孔中“洞体积减去完整埋入混凝土深度的柱体排量后，需订购多少整袋”这一具体任务；与从已知体积比较袋装/预拌报价的 `/records/compare-bagged-concrete-ready-mix/` 不同。
- 公式对圆孔使用 `π(D/2)^2H`，按输入的圆柱柱或方柱截面积扣除排量，最后按所选产品每袋标称 yield 向上取整。构造例为6个直径12 in、填充深30 in、4 in方柱的孔：净体积10.114306 cu ft；假设每袋标称0.60 cu ft，得17袋、名义余量0.085694 cu ft。以上尺寸不是现场测量或施工建议。
- 页面含可交互计算、原始输入/输出CSV和原创剖面图；限定直孔、同一组几何、柱体贯穿全部填充深度。明确不推断扩底/不规则土孔、部分埋入排量、基础尺寸、冻深、承载/规范或结构适用性。0.60 cu ft来源为 QUIKRETE Concrete Mix 产品数据表中的80 lb袋近似yield；来源只支撑示例包规，不外推为通用值。
- 对照 QUIKRETE 官方 Fast-Setting post calculator：其界面是 Fast-Setting 产品和2/6、3/9、4/12、6/18 in固定柱/孔组合；本页则暴露任意用户尺寸的理想几何、柱体排量扣除与可替换yield。明确两页产品、输入和方法不同，不能拿袋数互作校验；如果用户采用厂商预设与产品，优先使用厂商工具。

### 2026-12-15 vinyl siding carton-coverage audit candidate

- 新增 `/records/check-vinyl-siding-carton-coverage/`，不是普通墙面面积换箱数：它核对特定 carton 的 pieces、panel length、exposure、端搭接与箱标覆盖量是否在算术上相符，并标出误差是否跨越整箱阈值。
- 构造例 24片×150 in、7 in exposure、1.25 in overlap，几何净覆盖173.6024 sq ft；假设箱标174 sq ft、面积347.8 sq ft时，标签法2箱、几何法3箱。参数不是实际SKU/报价/测量。页面说明两种口径不能证明标签有误，须核对供应商/厂家当前资料。
- 来源为 CertainTeed 当前安装说明：其不超过12 ft 6 in的横向产品规定搭接1至1.25 in，依温度而异。页面将该值只作为特定厂家说明，工具仍由用户输入 overlap。含交互计算、静态示例CSV和整箱阈值回归；全套测试更新至42项后待运行验收。未完成独立siding专业复核、手机/读者检查、Preview和生产部署，不计质量合格数。

### 2026-12-15 roof projection to sloped area candidate

- 新增 `/records/convert-roof-projection-to-surface-area/`，接在已知斜面面积后分产品线算包装的 roofing orders 页面之前，处理矩形屋面各平面“水平投影 → 实际斜面面积”的几何转换；长度沿ridge，run按水平距离输入并显式含檐口overhang，每个不同pitch/尺寸的plane单独记行。
- 构造双坡例每面50 ft × 18 ft、6:12 pitch：投影900 sq ft，精确因子√1.25，斜面1,006.2306 sq ft；两面合计2,012.4612 sq ft。与Owens Corning公开测量流程中的长度、span含overhang及坡度校正相符；不用来源表格四舍五入替代精确几何因子。不是现场测量，不包括复杂屋形或材料损耗。
- 页面配交互计算、逐plane CSV和原创截面图，并限制复杂hips/valleys/dormers单独拆分或外部测量。当前全套Node回归仍待通过；未推送、Preview、浏览器验收或独立roofing复核，不计质量合格数。

### 2026-12-15 self-leveling underlayment zone-volume candidate

- 新增 `/records/estimate-self-leveler-by-zone/`，将多个不重叠地面区的面积与各自平均厚度换算为体积后求和，再按用户指定的每袋体积取整；不同于既有墙地面积订货页的面积百分比 allowance，也不声称判定地面平整度或找平方案。
- 构造算例：120 sq ft × 1/8 in = 1.25 cu ft；80 sq ft × 3/8 in = 2.50 cu ft；合计3.75 cu ft。ARDEX V 1200官方页列出50 lb袋约覆盖25 sq ft @1/4 in；按该单点口径推得约0.520833 cu ft/袋，仅为近似示例，计算8袋。官方说明表面纹理影响覆盖率；页面披露线性体积换算和现场偏差。
- 提供可输入分区计算器、逐区CSV和来源/适用性边界。全套测试现为41/41、两个模块语法和`git diff --check`通过。尚未推送、Preview/浏览器/手机检查、独立铺装复核、读者测试或生产验证，不计质量合格数。
- 本地全套 Node 回归40/40、两个模块语法检查、`git diff --check`通过；sitemap XML解析后46条 URL、34个案例详情。尚未提交推送、Preview/公网检查、浏览器布局/互动、独立混凝土专业复核、读者任务或生产验证，暂不计质量合格数。

下一动作：HC-02 先完成地板预设与 CSV 一致性核验及四类样板检查，再进入 HC-03 旧页治理、HC-04 独立选题/证据登记和 HC-05 逐篇重验。当前 GitHub 草稿 PR #1（分支 `codex/homecalc-sample-quality-20261214`）含 Cloudflare Pages 预览；每次交接要查最新推送 SHA 和部署 ID，不要把预览当成生产部署。没有资料或独立审核人时保持候选，不编造实测。

### 2026-12-14 drywall fastener estimate candidate

- 新增 `/records/drywall-fastener-count/`，解决一个独立下单任务：已知实际 framing fastening rows 后，按面板沿行长度、端部退距和最大间距估算紧固件数量。USG FAQ 将非防火应用的螺钉示例列为墙面最大16 in、天花板最大12 in；正文将其限制为厂家示例，并要求防火组件查对应 fire test/design。该工具不推断 framing layout、螺钉类型/长度或 code compliance。
- 构造样例为96 in面板、4行、每端3/8 in：墙面示例7个/行、28个；天花板示例9个/行、36个。增加可编辑计算器、CSV和间距临界值测试。初次测试修正了第8个位置的临界跨度并把墙/天花板选择器与默认间距联动；只有完整回归通过后才记录结果。
- 页面为 Cloudflare Pages Preview 候选：提交 `9341f60919f3186c0805ce15e2e840e343f9c28b` 对应 deployment `5699c952-19e7-45e5-b2d7-ef4aa987009b` success，正文、计算模块、CSV、`/records/` 与 sitemap 均公网 HTTP 200。生产未更新；独立复核、手机视口和读者测试未完成，不得计入生产合格篇数。当前本地 sitemap 为38条 URL、其中26个案例详情；质量合格及生产已验证仍为0/2,000。

### 2026-12-14 deck face-screw count candidate

- 新增 `/records/deck-face-fastener-count/`，任务是已确定板材排布后，依据实际 board-piece-to-joist crossings 和螺丝包装数计算面钉采购量。构造例180个交点×2=360颗，按示例100颗/包向上取整为4包、购买400颗。
- 依据 Trex 2024 Decking Installation Guide 的面钉两颗/每个龙骨交点指导及兼容材料表；明确不适用于 Hideaway hidden clips、plug systems、楼梯、fascia 或其他板材/框架系统，要求先核对当前产品说明。含公式模块、交互计算器、阈值 CSV 和测试。
- 本地回归 32/32 通过、JS 语法检查和 `git diff --check` 通过。Commit `2b192a03ef2aafb4fb5525d2c9110fa882e65097` 对应 Pages Preview deployment `685aff7b-f1ae-43e8-a918-583cd840748b` success；正文、计算模块、CSV、records index、sitemap及同批drywall页均公网 HTTP 200。浏览器实测默认180交点→360颗→4包，改成51交点后动态显示102颗→2包；仅桌面视口。本页仍非生产部署，独立复核、读者/手机测试未完成，不计生产合格数量。当前本地 sitemap 39条 URL、27个案例详情，生产合格数0/2,000。

### 2026-12-14 roofing component order candidate

- 新增 `/records/separate-roofing-component-orders/`，把坡面主瓦、檐口/山墙起始瓦、屋脊/斜脊瓦作为不同的测量单位和包装线核算。产品依据为 Owens Corning Duration（98.4 sq ft/square，3 bundles/square）、Starter Strip Plus（约105 linear ft/bundle）和 RIZERidge（约33.3 linear ft/bundle）；按各自来源分开向上取整。
- 构造示例为1,850 sq ft斜面面积+10%情境allowance、200 linear ft starter edges、70 linear ft hip/ridge，分别得63、2、3包。allowance是可改的情景输入，不能当厂家建议；正文强调这些尺寸不是现场实测，计算器不推断屋面几何、不替代waste/layout、code、warranty或安全施工判断。
- 提供三线计算器、原始输入CSV和边界检查。当前 `node --test` 33/33，JS语法和 `git diff --check`通过。显示舍入问题已修复：`984.01 sq ft` 在生产包阈值结果中保留两位小数。最终内容 commit `fb5b64d2d16aef8926cd1d42b756d8738728dcb6` 对应 Preview deployment `4bbab5aa-e3b5-472b-8e56-89292162c454` success；正文、模块、CSV、records index和sitemap均HTTP 200。浏览器确认默认63/2/3包及984.01 sq ft→31 field bundles；桌面检查通过。尚无独立复核、手机/读者测试或生产部署；不计生产合格数。当前 sitemap 40条 URL、28个案例详情；累计仍0/2,000。

### 2026-12-14 attic insulation bag comparison candidate

- 新增 `/records/compare-atticat-insulation-bags/`，按实测阁楼面积并排比较 Owens Corning AttiCat R-30/R-38/R-49/R-60 chart rows。每个 rating 分别按 bags/1,000 sq ft 和 maximum sq ft/bag 计算，再以较大的整袋数量显示，暴露厂家表格取整造成的差异；1200 sq ft构造例分别为18、23、31、38袋，R-49的两个源列分别得30与31袋。
- 正文明确不建议当地R值、不测现有保温层补足量、不代替安装；引用的AttiCat机器/产品覆盖率不外推至其他松散填充材料，并明确本表排除Minnesota-specific additional-bag列。
- 本地回归现为34/34，覆盖四个档位、包装边界、R-49不一致、页面/sitemap和CSV列数。内容提交 `61fe4094294013f84075c6859531edc4c8b0c2f7` 已推送；Cloudflare Pages Preview deployment `31c5cee9-e2ee-463a-a42c-5597b73a7fc6` 对应此 SHA 且状态 success，URL 为 `https://31c5cee9.homecalc-xyz.pages.dev`。案例页、两个计算模块、CSV、records index 与 sitemap 公网 GET 均 HTTP 200。浏览器复核默认1,200 sq ft输出18/23/31/38袋及68.5 sq ft边界处 R-30 按两个舍入列分别得2和1袋、最终采用较高数量；该实测页面输入是功能验收，不是现场测量。尚无独立复核、手机/真实读者测试或生产部署，不计生产合格数。当前本地 sitemap 41条URL、29个案例详情；生产达标仍0/2,000。

### 2026-12-14 bagged concrete vs ready-mix quote candidate

- 新增 `/records/compare-bagged-concrete-ready-mix/`，与现有 bag-vs-ready-mix 定性指南区分：旧指南讨论适用性、人工与现场约束；新页只处理规格/需求量已知后的供应商报价核对——按用户测得表单总体积、明确标注为情境而非建议的 allowance、QUIKRETE Concrete Mix 具体包装出料量，计算整袋数量/剩料体积/总搬运重量；同时用预拌报价方数判断是否足量，再比较用户输入的袋装到手单价、固定费用和配送全包报价。旧指南增加回链。来源为 QUIKRETE 官方 Concrete Mix TDS（40/50/60/80/90 lb yield；90 lb 区域供应）和产品用途/厚度说明。3 yd³构造体积、5% scenario 输入下需85.05 cu ft；80 lb袋约0.60 cu ft，需142袋、11,360 lb，示例总价$1,078；3.5 yd³ delivery quote提供94.5 cu ft，构造全包报价$900，比较结果是后者低$178。所有价格均为演示输入，不称作行情调查；文章不做结构设计、mix强度选择、现场损耗或劳务成本判断。
- 首轮回归发现 surplus 的 IEEE 浮点尾数，已将体积结果规范到六位小数。桌面浏览器复核初版时又抓到 ready-mix adequacy 字段名不匹配：状态提示正确但结果表错误显示不足量；已修正并增加契约断言。最终 `node --test tool-sites/homecalc/tests/order-math.test.mjs` 为35/35通过，覆盖厂家五档袋装 yield、整袋舍入、足量边界、短缺报价不参与比较、无效包装/输入、算例、CSV列数和索引/sitemap及既有指南互链；新增两个 JS `node --check` 和 `git diff --check` 通过。修订提交 `d30087598e3c4e9c4df68003f5fb78a52971ef80` 对应 Cloudflare Preview `a156ec92-c395-4ed7-9032-6d3415e8ca5e`，状态 success；案例、两个模块、CSV、记录索引、sitemap、旧指南公网均 HTTP 200。浏览器默认 85.05 cu ft 需求显示 142×80 lb bags、11,360 lb、bag surplus 0.15 cu ft、ready-mix 3.5 yd³ surplus 9.45 cu ft、$1,078 vs $900；改为3.0 yd³后正确显示81 cu ft不足且不排名，再恢复3.5 yd³。仅检查桌面，没有手机/真实读者测试；仍缺独立混凝土行业复核与生产验证，不计生产合格数。当前分支本地 sitemap 42条URL、30个案例详情，生产合格内容仍为0/2,000。

### 2026-12-14 A/B wallpaper paired-roll order candidate

- 新增 `/records/estimate-ab-wallpaper-paired-rolls/`，仅解决明确标为 A/B、按两种 roll 交替且需等量订购的产品，在已经确认 drop count 和每卷可用 drops 后的平衡订货问题。依据 Graham & Brown 当前 A/B guide（2026-12-14核对），普通壁纸不套用此规则。交互工具按 A 起始的序列将 11 drops 分为 A=6、B=5；每卷经用户确认可用3 drops时，平衡为 A/B各2卷、总4卷、容量余1 drop。构造输入价格 $55/$60 加一次 $18 固定费用，报价算术为 $248；不是市场调查。页面明确不计算房间 strip layout、repeat/cuts、墙高或每卷 yield。
- 提供纯计算模块、交互表单和14列CSV；测试覆盖奇偶drop数、roll-yield边界、错误输入、结果及正文/索引/sitemap/CSV契约。完整 `node --test tool-sites/homecalc/tests/order-math.test.mjs` 36/36通过，JS语法与 `git diff --check`通过。桌面预览互动检查抓到并修正了“1 drops”单复数问题，新增回归后复测通过。最终内容提交 `6d89464c28d0ed3cf07cc2506c1f6975d2c55ae1` 对应 Pages Preview deployment `958517cd-649c-4fed-bf3c-d714e59407bb`，状态 success；正文、两个模块、CSV、记录索引和 sitemap 均 HTTP 200。浏览器确认默认11 drops→A/B各2卷、总4卷、$248；改为13 drops后即时更新为A/B各3卷、总6卷、容量余5 drops。仅桌面功能验证；手机视口、独立壁纸施工复核、真实读者任务和生产部署未完成，因此不计生产质量合格数。候选分支 sitemap 为43条URL、31个案例详情，生产达标内容仍为0/2,000。

### 2026-12-14 flooring article-to-worksheet P0 verification

- 在最终候选 Preview `https://b34a7780.homecalc-xyz.pages.dev` 上，从 `/records/flooring-order-record/` 点击 “Recalculate this example” 到 `/tools/material-order/#flooring-order-record`，重新加载深链后确认该 hash 自动载入同一算例：13.5×11、5×2.5、9×3.5 ft，10% allowance，22.4 sq ft/carton。页面显示 net 192.5 sq ft、adjusted 211.75 sq ft、10 cartons、224 sq ft purchased、12.25 sq ft extra。
- 页面 CSV 下载按钮与当前 `lastResult` 调用同一 `orderCsv` 生成器；自动测试断言 worksheet fixture 的 CSV 行包含 `22.4,0,10,224,12.25,0`，对应覆盖率、示例单价、箱数、购买面积、向上取整余量和小计。`node --test tool-sites/homecalc/tests/order-math.test.mjs` 全套36/36通过。此为 Cloudflare Preview 的桌面端端到端核验，不是生产验证；地板修复仍未部署到 `homecalc.xyz`，也未计为生产合格篇数。

### 2026-12-14 measured fence-bay picket count candidate

- 新增 `/records/fence-picket-bay-count/`，处理“每个独立 post-to-post bay 应选多少根 picket 才能落在项目给定间隙范围内”这一单一采购/排布决策。按首末 picket 对齐边界、内部间隙相等建模：`(L - n × w) ÷ (n - 1)`；逐 bay 列出符合用户指定 gap 区间的整数数量。边界、转角、门洞、坡度和板宽误差均明确排除或要求现场复核。
- 参考 Lowe's Garden Gate 项目文章中的 2–3.5 in gap 仅作为该特定示例参数；页面清楚声明不是通用规范，也不默认替用户的设计选值。另以 Lowe's wood-fence guide 的 3.5 in spacer 对照说明间隙依赖具体方案。三个 bay 的构造输入为 96 in/12 根、74 in/9 根、62 in/8 根，5.5 in measured face，逐 bay gap 为 2.7273/3.0625/2.5714 in，总数29；不是实测围栏，也不是报价或安装记录。
- 提供交互式逐 bay 检查、可行整数计数、CSV、原始构造输入 CSV、原创布局图。全套 `node --test tool-sites/homecalc/tests/order-math.test.mjs` 37/37通过，JS语法和 `git diff --check`通过。浏览器实测把首 bay 数量改为14时产生1.4615 in gap并明确提示超出范围；恢复12后显示29根、三 bay 均在范围内。首次桌面截图发现 bay 卡片继承通用四列网格，标签字段被挤窄；随后两次 CSS 修复，最终 Preview 桌面截图确认各 bay 独占一行、三字段清晰。没有真实窄屏 viewport 验收。
- 页面提交 `a9eb15a1dfab9171299f26d8d4c4536e85647f18` 首次预览后，经截图发现布局问题；修订提交 `7bdf56dde22cc96f38f25d95f513e75ddbf29062` 后仍发现外层列数未覆盖；最终代码提交 `4104d37ca4c581a5c069493d6702568c1d41a48f` 对应 Cloudflare Pages Preview `3764d7d4-2508-4ddb-94c5-b0813faa9529`，环境 `preview`、部署 `success`。盘点文档提交 `feaf1f16f2f5a89a566369a0b868739e3fe81032` 也触发 Preview `36e272ef-3c20-4cb3-9490-deedec32e141`，状态 `success`。最终候选页面、样式、两个计算模块、CSV、原创 SVG、记录索引和 sitemap 均 HTTP 200。生产部署和生产抓取未做。
- 仍缺围栏/木工独立专业复核、真实用户任务观察、真实窄屏尺寸验证和生产核对；此内容仅为 Preview 候选，不计入质量通过数。当前工作分支 sitemap 为44条 URL、32个案例详情；生产合格数维持0/2,000。

### 2026-12-15 batt package count candidate

- 新增 `/records/count-batt-packs-by-product-line/`，处理多种预选 fiberglass batt SKU 混在一个项目时，按实际 piece count 和每包片数分别向上取整、登记各 SKU 余数的采购核对任务。它与 AttiCat 的 attic-area/coverage-chart 对比不同：此页只处理离散 batts 且要求先有按 SKU 分组的数量清单；不从面积反推空腔尺寸或产品兼容性。
- Knauf Performance+ EcoBatt 官方产品表用来说明不同框架类型和型号可能对应不同尺寸，并明确区域供应差异；默认示例中的 R 值标签、需求片数与每包片数都标为构造输入，绝非 Knauf 规格或现场测量。页面包含计算器、逐 SKU 公式、CSV 和购买前边界检查。
- 全站 `node --test tool-sites/homecalc/tests/*.test.mjs` 47/47 通过，覆盖分 SKU 整包边界、各行余数、零数量、非法小数、重复标签、CSV 与静态页面/Sitemap 契约。提交 `0ecd75e5fb8616c1d7def194d0c9dd15205c3254` 的 Pages Preview `de8aa382-78a2-4d11-a43a-3d3343fd02e9` 成功；页面、模块、CSV、记录索引和 sitemap 公网均 HTTP 200。索引首轮一度 500，随后独立请求连续 4 次均为 200。未做浏览器交互或手机断点。生产 deployment 仍为 `8d58a0a3-45b6-45a6-a72a-599c4185a9fc` / commit `193cac7`，生产 sitemap 不含该 URL，生产页面为 404。独立专业复核、真实用户任务未完成；本页仍为候选，不计 2,000 合格篇数。
- 同日质量迭代：重做构造算例为29、18、6件，整包结果3、3、2包，购买70件、SKU独立余17件；增加可增删产品线的表单、整包阈值错误示例、Excel公式前缀保护。Node全套47/47；无头Edge在375×844实测页面宽度与视口相等，第4行触发10包、删除后重算8包，生成CSV对以`=`开头的用户标签添加前置转义符。此前一次溢出是本地测试服务器误用`application/octet-stream`提供CSS，修正MIME后复测为无溢出。提交 `128e104dbc459d02510c95ff04153ae66f2e0d3b` 的 Preview `b6a03ddf-c48b-45ae-bbc1-61fcfe95ebce` success；页面、两个模块、示例CSV、样式、records index 和 sitemap 全部公网200；sitemap 为50 URL、38案例详情。仍未生产部署，独立专业复核和真实用户任务未完成，不计合格篇数。

### 2026-12-15 siding accessory linear takeoff candidate

- 新增 `/records/siding-accessory-linear-takeoff/`，处理 vinyl siding 配件报价算量，而不是面板面积/纸箱覆盖率。页面把 starter strip、outside cornerpost、inside-corner treatment 与其他 J-channel runs 分列；用户必须选择 inside-cornerpost、single J（仅在具体节点要求时）或 two J 之一。内角替代为 J-channel 时的倍数依 CertainTeed 的 siding measurement guidance，未把多个替代安装法相加。
- CertainTeed 官方测量页列明 starter strip 沿建筑底边、J-channel 按门窗/檐口/山墙斜边等具体收口处测、角柱按角长测；并注明使用 J-channel 替代 inside cornerpost 时需把内角长度加倍计入 J-channel。安装指南另示 inside corner 的 cornerpost、single J 和 two J 具体节点。来源为 [How to Measure Vinyl Siding](https://www.certainteed.com/how-measure-vinyl-siding) 和 [Vinyl Siding Installation Guide](https://docs.certainteed.com/print/189481?raw_file=true#page=29)，查验日期 2026-12-15；范围限制为厂家特定说明。
- 构造值：starter 160 ft，外角柱40 ft，内角18 ft，其它J runs 96 ft；内角三种选法产生 J 总长96/114/132 ft。它只输出线性英尺，不估棒数，不处理接头搭接、裁切复用、损耗、SKU兼容、闪水设计或现场尺寸。
- 加入纯计算模块、互动选择器、CSV、records 索引和 sitemap；全套 `node --test tool-sites/homecalc/tests/*.test.mjs` 为48/48，通过 JS 语法检查和 `git diff --check`。测试验证互斥选择、倍数、负数/非有限输入拒绝、CSV列数、文章/索引/sitemap契约。提交 `aca0c2757e300c76e89da887598e4af4f0cbef9b` 推送后，Cloudflare Preview `3ed749df-df3e-49fe-9671-0eb3f64806a9` success；候选正文、计算模块、CSV、records index和sitemap公网HTTP 200。Edge浏览器在375×844及1280×900确认无横向溢出；内角方法切换输出J-channel 96/114/132 ft均正确，生成的CSV内容通过检查，无页面脚本错误。仍未独立专业复核、真实读者任务或生产验证；不得计入2,000篇质量合格数。

### 2026-12-15 curtain pattern-repeat yardage candidate

- 新增 `/records/curtain-pattern-repeat-yardage/`，承接现有窗帘宽度/布幅估算之后的窄决策：已知 cut-drop 数、成品长度与制作余量后，按 straight vertical repeat 取整每幅裁剪长度；可另填“整个订单额外 repeat”作为供应商/裁剪人员指定的用户输入，最后按卖布增量向上取整。不是完整窗帘订单或裁剪单，不推断drop数、不处理half-drop、横向repeat、motif起点、接缝布局、lining或缩水。
- 来源为 Olson & Swiggum, *Resource Book for Window Treatment Construction [and] Rod Installation* (1982), ERIC ED224906，按其直幅repeat裁剪worksheet和“整笔订单可加一repeat”的示例实现；已声明为历史教学教材而非当前商品规格。链接核对日期2026-12-15。废弃原JOANN链接，因为线上已重定向到迎宾页。
- 构造输入82 in完成长度+6 in顶部余量+8 in底边=96 in基础cut；25 in垂直repeat→4 repeats/幅、100 in/幅；4幅是400 in/36=11.111111 yd。1/8 yd是示例销售增量，得11.125 yd；如用户另填whole-order +1 repeat，则增加25 in、总11.805556 yd并按同一示例增量得11.875 yd。数值均非现场裁剪/下单记录。
- 独立第一轮复核要求修复：epsilon对极小超界少算，六位舍入可能向下修改订单量，JOANN源链接失效。已采用12位小数刻度 BigInt，去除epsilon，对正好/略超边界分别测试；订单量通过精确十进制文本显示/导出。独立第二轮复核 ACCEPT，要求的恰好销售增量断言及略超边界断言均通过。全套 Node 测试49/49，JS语法、`git diff --check`通过。
- 提交 `8c05328f864fd35a6a0211391cab5f962d6d1e3d` 的 Cloudflare Pages Preview `4b6681fc-6df1-4a62-9781-d66fe3f5e7f0` 部署成功（`https://4b6681fc.homecalc-xyz.pages.dev`）。正文、计算模块、CSV、`/records/`、sitemap均HTTP 200；真实 Preview 上 Edge 于375×844和1280×900验证默认11.125 yd、整单额外一个repeat为11.875 yd及CSV一致性，无横向溢出、脚本错误或HTTP失败响应。
- 生产 `https://homecalc.xyz/records/curtain-pattern-repeat-yardage/` 返回404；尚未做真实窗帘制作者复算或目标读者任务，也未生产验证，不计入2,000合格数。

### 2026-12-15 KERDI-BAND roll takeoff candidate

- **内容记录**：canonical `/records/kerdi-band-roll-takeoff/`；任务是从经项目排布确认的连续条带裁切长度，比较同宽5-inch防水带的三种厂家卷长、卷数、不可复用余料及用户输入报价。与既有瓷砖箱量、 grout、closeout spare 页面不同；最接近的内容是一般性浴室瓷砖清单，未见既有防水条带切料/包装选择页。
- **证据类型**：构造确定性对照，不冒充测量项目。原始输入为 Wall A/B/C 各96 in、Pan A 60 in、Transition A 36 in；总384 in。厂家三种roll长度为197、396、1181 in；精确装箱分别为2卷/余10in、1卷/余12in、1卷/余797in。CSV包含每条run的卷分配，并以空值避免将整单quote总价重复写在每个run行。
- **来源**：Schluter官方 [Shower Checklist](https://assets.schluter.com/asset/570120892212/document_et7f22qrc90kn31g218fpjv97i/Shower%20Checklist.pdf#page=1) 与 [Shower System Installation Handbook](https://assets.schluter.com/asset/570120892212/document_i2tt9fh4sp2n562jmirhppbv4o/Shower%20System%20Installation%20Handbook.pdf#page=41)，核验日期2026-12-15。当前价格完全由使用者填写；没有现场测量、购买或施工记录。
- **原创资产与边界**：精确装箱搜索（有节点预算；超预算回退为可行首适应方案并报告下界）、互动run ledger、含原始输入与结果的CSV、原创建构示意图。每条输入必须是含排布端部延伸后的连续裁条；不拼接卷材余料。只比5-inch带；不估算角件、排水口/管道密封件、固件渗透或活动缝材料，不判定施工/系统/规范合格。把横向2in接缝搭接与裁条长度分开表述。
- **复核及临时评分**：独立审阅 ACCEPT；以独立暴力装箱程序比较8,190组输入，无卷数不一致。CSV总价只输出一次的回归、无效长度时撤掉旧结果和下载链接的界面行为均已加验。暂定作者分数91/100：实用17.5/20，原创22/25，复算24.5/25，来源边界18.5/20，体验8.5/10。尚缺专业施工者复算、真实用户任务，不计2,000合格数。
- **部署证据**：提交 `3e5057906a6b97769186c1cc742b087d0b703215` 的 Cloudflare Preview `e837eb6e-22cf-4e64-8f7b-2aac4b823deb` success（`https://e837eb6e.homecalc-xyz.pages.dev`）。正文、两个JS模块、CSS、CSV、SVG、索引和sitemap均HTTP 200；当时 sitemap 中 `/records/` 含索引共41个URL，即40个详情页。375×844和1280×900 Edge预览检查通过：装箱、报价并列、CSV不重复订单总价、超长输入清空结果及隐藏下载，均无页面错误、失败响应和横向溢出。生产新路由当前HTTP 404；未生产验证，不计生产合格篇数。

### 2026-12-15 laminate joint-sequence candidate

- 新增 `/records/check-plank-joint-sequence/`，补充现有 plank direction 页未验证相邻排端缝错开的具体任务。输入一条矩形净跨、实测 plank length、来自所选产品说明的最小端裁长度/最小错缝值和逐排起始裁切长度；逐排输出余端、全板、相邻排最小端缝距离及不复用尾料的粗板坯数量。Pergo Installation Guide v07.2026 的 >200 mm 首尾板长度与至少300 mm相邻排错缝仅作该品牌示例，不外推为行业规则；工具默认取图示更严格口径11.82 in（严格高于300 mm），不是将11.81 in当作精确换算。
- 构造示例 192 in run、48 in plank、starts 24/36/24/36 in 得20粗板坯、最小相邻排错缝12 in；starts第二排改30 in后错缝6 in，小于所选11.82 in阈值。值不代表现场测量、安装放样或下单记录。没有优化跨排余料、没有 carton conversion。
- 两轮独立复核确认算术与差异化成立，并发现11.81 in略低于300 mm及一处残留旧值；默认值已改为11.82 in、说明改为图示严格高于300 mm的保守口径，并清理旧文案。全套Node测试51/51。Preview `1f3de83c-efa0-4e6e-a1f1-bfd432f3d584` success；页面、计算模块、样式、索引、sitemap均HTTP 200。Edge在375×844和1280×900实测无横向溢出；默认结果20粗板坯，CSV下载内容为5行并与表格一致。Sitemap共54 URL、42个详情页（不含索引）；生产canonical route仍404，且无真实读者任务证据，质量达标计数仍0/2,000。

### 2026-12-15 drywall seam-tape candidate

- 新增 `/records/estimate-drywall-tape-rolls/`。用户输入实际板缝清单（flat/tapered、butt、inside corner）、每段长度和一个兼容胶带SKU的卷长；程序用0.01 ft整数单位合计并向上取整。交互表单可增删、按joint class汇总、CSV含明细与汇总，CSV标签加公式注入转义。示例152ft / 250ft-per-roll = 1 roll，名义余量98ft；不含损耗、接头搭接、施工选材或安装批准。
- 来源为USG/CGC官方安装及 finishing guide中的板材布局/接缝线性长度图示（12和16 lf）、平缝与内角贴带步骤，以及USG paper joint tape产品页。2014年加拿大指南仅用于说明布局变更缝长的原理，明确不外推为现行美国产品规格。无现场测量或工具使用用户数据。
- 独立复核ACCEPT；认为与 drywall-sheet-record、joint-compound estimate、delivery reconciliation任务不重复。全套Node 52/52，module syntax及`git diff --check`通过。Cloudflare Pages Preview `8068b781-9d60-45c7-9923-54bfc4d2b672` success；正文、计算模块、CSS、索引、sitemap均HTTP 200。Edge在真实Preview的375×844和1280×900无横向溢出；预置输出152ft/1卷/98ft；250.00ft为1卷、250.01ft为2卷；CSV 7行；无效输入清理旧结果/下载链接。production route仍404，无真实读者任务，不计2,000达标数。当前branch sitemap 55 URLs、43个record详情（不含索引），生产质量通过仍0/2,000。

### 2026-12-15 sealant joint-volume candidate

- 新增 `/records/estimate-sealant-volume-by-joint-size/`，对已确认的矩形近似横截面按不同宽度、密封深度与长度分行计算，合计后按输入包装净容量向上取整。与 `/records/caulk-cartridge-coverage/` 的固定产品 bead-diameter 线性覆盖表采用不同输入；独立索引价值尚待编辑确认。
- 构造数据：20×10 mm×10 m=2,000 mL；26×13 mm×10 m=3,380 mL；总5,380 mL，按假设800 mL/包得7包、名义余220 mL。800 mL仅为假设值，不对应真实产品；无现场尺寸、报价或实际耗量。Sika U.S. [Sikasil-728 NS Product Data Sheet](https://usa.sika.com/dam/dms/us01/x/sikasil_-728_ns.pdf)仅作产品特异设计/覆盖依据。
- 独立复核前两轮 REJECT 的问题已修复，第三轮 ACCEPT。定点BigInt避免小数边界误进位；界面和CSV以4位小数保留最低支持体积0.0001 mL；修正包容量换算说法、案例说明、公式前缀清洗和30行按钮状态。全站Node 53/53、模块语法和`git diff --check`通过。提交`f1d43f0eea3aefba190e01d8178d333d773e0ed1`的Cloudflare Preview deployment `e816ee9e-97b5-48c2-b0cb-5e6206f14e5c` success；正文、模块、CSV、索引、sitemap公网200。Edge真实Preview 375×844及1280×900无横向溢出/页面错误，5,380 mL/7包/余220 mL，400/402 mL整包边界结果正确，CSV吻合。sitemap56 URLs/44个详情；生产canonical路由404，未生产部署，不计入`0/2,000`分子。

### 2026-12-15 drip-edge stock-count candidate

- 新增 `/records/count-drip-edge-stock-by-run/`，对每条连续屋檐/山墙边分别按`max(1,ceil((L-J)/(S-J)))`计算库存金属滴水边数量；不同边段余料不跨段复用。与roof shingle packages/roof-plane area不同，是线性库存件及搭接计量决策。
- Owens Corning Drip Edge Installation Technical Bulletin 10022496-C（2024-02）支持相邻滴水边接头至少搭接2 in的特定厂家示例，并注明当地规范与Florida variation。网页将lap留作用户输入，不外推为普遍法规。公开来源链接已HTTP 200。
- 构造运行32/28/24/24 ft、stock 10 ft、lap 2 in：13根、9个接头，108 ft净长、130 ft购买长度、1.50 ft lap、20.50 ft理论剩余。无现场测量、项目报价或切料复用证据。首轮独立复核发现大数JS整数失精，按run/stock/lap上限1,000,000加入校验，改用整数单位ceil，补足lap超界断言后第二轮ACCEPT。全站54/54，JS语法、diff-check通过。提交`a7f52ae3d85c0cae8aaa7cf3214e1d2fee50b52b`的Preview `45f8d921-caf9-4e5a-ae63-eba93c9982ea` success；页面、模块、CSV、索引、sitemap公网200。Edge真实预览375×844/1280×900默认13根/108ft/1.50ft接头搭接，单段改为10.01ft后11根/86.01ft，CSV一致，无溢出/页面错误。sitemap57 URLs/45详情；生产路由404，不计生产质量合格数。

### 2026-12-15 cylindrical post-hole concrete bag estimate

- 新增 `/records/estimate-post-hole-concrete-bags/`，对应“孔尺寸、填充深度和柱体排量已测/核准后，按所选袋装产品yield估算采购袋数”。它从几何推导体积，与已知体积下比较袋装/预拌报价的案例不同。仅建模直圆柱孔、全深方/圆柱post；不判断结构、设计孔深、土壤、规范或施工方法。
- 构造样例：6个12in直径、30in混凝土填充深的圆孔，减去居中4in方柱；净体积10.114306 cu ft，按QUIKRETE Concrete Mix 80lb袋近似yield 0.60 cu ft得17袋，名义yield余0.085694 cu ft。不是现场尺寸或现场余量。官方资料还确认QUIKRETE Fast-Setting计算器的固定post/hole组合对应不同产品；本页不把它当同产品报价基准。
- 独立复核第一轮REVISE 82.5/100：指出CSV缺公式及单孔6位舍入结果乘数与总计存在0.000002 cu ft差。已增加CSV scope和gross/post/net/whole-bag规则、统一公式字段变量名，明确总数使用未舍入的单孔结果；修复无post模式的FormData缺省、撤销旧Blob URL，以及窄浮点边界误进位。第二轮独立复核ACCEPT 89/100（实用18.5/20、原创21/25、复算22/25、来源19/20、体验8.5/10）。
- 全套Node测试60/60、两个模块语法和`git diff --check`通过。Edge本地375×844/1280×900验证默认17袋、无post排量20袋、正好两袋与略超边界进位为3袋；动态CSV有全套公式/参数/结果，无页面脚本错误及横向溢出。提交`b718496db2e2363bad0a84921764a7b7d2b3744d`对应Cloudflare Pages Preview `38123beb-7fed-466a-91eb-0fa9d6cdd0b6`成功；正文、模块、CSV、索引和sitemap HTTP 200，sitemap 62 URLs；Edge真实Preview 375×844/1280×900默认17袋、无post20袋、略超边界3袋、CSV方法字段均正确，无溢出/脚本错误/失败响应。生产canonical路由仍404，未生产验证；没有真实读者任务或Google抓取证据，生产合格数不变`0/2,000`。

### 2026-12-15 deck joist-tape width audit candidate

- 新增`/records/audit-deck-joist-tape-widths/`：根据Trex Protect公开分类，将single joist、double-beam、rim/stair/flat-blocking线性段分入1-5/8、3-1/8、11 in宽度，再核对各宽度50 ft卷的总长度容量。与防水带裁切装箱不同，本页处理deck框架表面分类与宽度SKU错配检查，不做结构选型。原稿将3-1/8 in扩大写成泛称beams；来源核对后已限制到官方所述all double beams。由于较早安装单和当前产品页对double joist表述不一致，页面/工具排除该类别并要求人工核对当前书面说明。
- 构造输入2×12 ft single joists、1×16 ft double beam、1×16 ft rim，需求24/16/16 ft；3/1/1卷库存的长度容量150/50/50 ft，名义余量126/34/34 ft。总长度下限不证明多段裁切可行；宽度间余量不能互换。页面限定Trex产品示例，明确RainEscape不兼容及不代替安装/规范审查。
- 来源为Trex Protect官方product guidance、May 2022和2020年U.S. installation sheets，查验日期2026-12-15；May 2022 PDF的实际官方文件名已核准并HTTP 200。当前产品页仅用于宽度与卷长；RainEscape不兼容归于May 2022安装单；double-joist旧版差异明确披露，算法排除该类别。独立复核先REVISE 84、83，修正范围、HTML alt、台账、有效来源URL及RainEscape归属后，于提交`78126ead24779972a36443c929f461352c7f76b9`给出ACCEPT。全站Node 63/63、语法/diff-check通过；Cloudflare Preview `0a45deaa-073f-4243-b667-ffa899604082` success，正文、模块、CSV、SVG、索引、sitemap HTTP 200；生产canonical route仍404，无真实读者任务或生产抓取证据，不计入`0/2,000`。

### 2026-12-15 solid stair concrete takeoff candidate

- 新增`/records/estimate-solid-stair-concrete/`，任务限定为已核准尺寸的实心等高阶梯截面体积和袋装量，不做楼梯结构/施工设计。五级示例rise 7.25 in、tread 10 in、width 48 in；层数系数和为15，截面积1,087.5 sq in，总体积52,200 cu in = 30.208333 cu ft。按QUIKRETE Concrete Mix No. 1101-60官方TDS的约0.45 cu ft/60 lb bag，向上取整68袋，名义余量0.391667 cu ft。输入是构造算例，不是现场测量/报价。
- 正文给出完整可复算步骤、原创阶梯截面图、交互计算器和自包含CSV。明确排除平台、空腔、斜板/板式楼梯、基础、钢筋、结构/规范判断；需先由合格设计/项目文件确认几何模型和材料。
- 独立复核首轮87/100、第二轮REVISE 83/100，抓到小于HTML min的输入仍可实时计算并保留CSV；UI现执行`checkValidity()`并清空旧下载，数学模型也重复校验最小边界。第三轮独立复核ACCEPT 89/100；复核者在Edge对rise、tread、width、yield输入`1e-200`均验证报错且无0袋/无CSV。全套Node 62/62、模块语法和`git diff --check`通过，Edge 375×844及1280×900无横向溢出/脚本错误。代码提交`1697b02ca076f196ce4f54eedae7537626f76121`已推送；Cloudflare Pages Preview deployment`03974f6e-c939-4a92-b72f-2f473024a2ca`对应相同SHA且success（`https://03974f6e.homecalc-xyz.pages.dev`）。页面、两个模块、CSV、原创SVG、records index和sitemap公网GET均HTTP 200。生产canonical route返回404，无Google抓取或真实目标读者任务证据，不计生产质量合格数。
