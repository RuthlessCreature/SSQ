# HomeCalc AdSense audit, 2026-12-15

Decision: not yet confirmed ready for review. Google last reported low-value content; approval is not guaranteed. This is a site audit, not a Google approval. No review submission receipt has been obtained.

The 40 accepted records are listed in [the production ledger](HOMECALC_PRODUCTION_LEDGER.md). The live sitemap has 70 URLs, including 58 records; the remaining 18 records have not received the same individual acceptance. Public checks do not prove actual Google crawling or account settings. The authenticated AdSense page showed Needs attention, low-value content, ads.txt not found, and an ownership verification prompt. PR #11 deployed the metadata and scope corrections successfully; the live homepage and About return the correct tag. Google ownership verification remains unconfirmed.

Sources: [Google content and UX](https://support.google.com/adsense/answer/10015918), [publisher policies](https://support.google.com/adsense/answer/9335564), [site management](https://support.google.com/adsense/answer/12131223). Checklist is the local adsense-site-auditor reference, not a list of guaranteed Google approval conditions.

| ID | Status | Evidence | Next action |
| --- | --- | --- | --- |
| `ADS-ELIG-01` | Unknown | 无法核实申请人年龄及账户资格。公开网站不能证明。 | 在 AdSense 账户中确认申请人为成年人，或由符合条件的监护人申请。 |
| `ADS-ELIG-02` | Unknown | 已存在公开 Publisher ID，但不能证明同一发布者是否还有其他 AdSense 账户。 | 检查现有账户，不要为 HomeCalc 新建重复账户。 |
| `ADS-ELIG-03` | Unknown | 网站有实际工具、案例和方法说明，但 A/B 审核不等于 C-H 的内容与政策审核；不能凭 40 篇数量判定合规。 | 完成 C-H，尤其逐篇验证独特价值、实际采购决策、来源和可复算性。 |
| `ADS-ELIG-04` | N/A | HomeCalc 是独立域名上的静态网站，不是 Blogger、YouTube 或其他托管合作平台。 | 使用普通网站的 AdSense 流程。 |
| `ADS-OWN-01` | Pass | 仓库有实际 HTML 源码，首页和工具页具有正常 `<head>`，具备插入验证代码的路径。[index.html](E:/GitHub/SSQ/tool-sites/homecalc/public/index.html) | 如后台指定代码验证，在现有发布流程中部署对应代码并核对生产 HTML。 |
| `ADS-OWN-02` | Unknown | GitHub 和 Cloudflare 部署控制已验证，AdSense 页面仍要求验证网站所有权。 | 在后台验证元标记并记录结果。 |
| `ADS-OWN-03` | Pass | Edge 实际打开[正式站油漆计算器](https://homecalc.xyz/tools/paint-calculator/)，HTTP 200，正常显示页面标题、9 个输入框和脚本引用。首页 HTML 结构正常。 | 保持正常 JS 与页面结构；此项不代表广告脚本已成功投放。 |
| `ADS-SITE-01` | Unknown | AdSense 后台实见 homecalc.xyz 为需要注意 / 低价值内容；尚未 Ready。 | 部署元标记后在后台验证并申请复审，记录回执。 |
| `ADS-SITE-02` | Pass | 后台提供元标记验证；本次发布在全部 HTML head 放入对应账户标记。后台是否验证成功另看 ADS-SITE-01。 | 生产部署后点击验证网站所有权。 |
| `ADS-TXT-01` | Unknown | 正式 ads.txt 返回 Google DIRECT 记录，但 AdSense 后台显示未找到；不能视为 Google 已识别。 | 检查后台状态，必要时等待 Google 更新并复查。 |
| `ADS-TXT-02` | Pass | 正式站已公开发布 `ads.txt`，与仓库文件一致。 | 保持可访问，定期检查账户 ID 和文件内容。 |
| `ADS-CONTENT-01` | Unknown | 40 篇有逐篇验收与生产证据；另有 18 个记录页未纳入这 40 篇的逐篇验收。抽查内容不能证明全站唯一性与价值。 | 对其余记录继续逐篇复核，合并或修订薄弱页面。 |
| `ADS-CONTENT-02` | Pass | 抽查正文将产品资料与构造案例分开，提供自行计算的表格和判断，而非直接展示厂商文章。 | 保留来源引用和案例输入；未做全站外网逐句版权比对。 |
| `ADS-CONTENT-03` | Pass | 58 个生产记录页均有正文；抓取的正文文本长度约 1,982–7,558 字符。抽查页面含计算步骤，不只是导航。 | 持续检查正文实际解决的问题，不以字数作为合格线。 |
| `ADS-CONTENT-04` | Pass | 首页、目录和 sitemap 中 58 个记录页均返回 200，抽查无施工中占位内容。 | 保持生产发布验收。 |
| `ADS-CONTENT-05` | N/A | 当前未发现广告或赞助位主导内容。58 页未检测到 Google 广告代码，仓库 HTML 也未发现 `adsbygoogle`、`affiliate`、`sponsored`。 | 上广告后重新检查广告与正文的比例。 |
| `ADS-CONTENT-06` | Pass | 正文主要为英文，页面声明 `lang="en"`；[Google 支持语言列表](https://support.google.com/adsense/answer/9727?hl=en)包含英文。 | 保持主要内容语言一致。 |
| `ADS-CONTENT-07` | N/A | 当前为静态内容和本地计算器，Contact 使用邮件链接，未发现公开评论、上传或发帖入口。 | 如增加 UGC，再设置审核和举报机制。 |
| `ADS-CONTENT-08` | Pass | 58 个生产记录页 H1 不重复。仓库 61 篇正文的四词片段相似度检查未发现 Jaccard 超过 0.12 的页面对。此检查不能证明不存在语义重复。 | 继续人工检查相近采购任务，合并仅换参数的页面。 |
| `ADS-UX-01` | Unknown | 三篇新页在 375/1280 宽度完成浏览、表单和下载；未覆盖全站每种交互。 | 继续检查其余页面模板及导航。 |
| `ADS-UX-02` | Pass | 本次发布修正首页和 About 的范围说明，覆盖核心室内工具及相关建材记录；目录和正文可互相访问。 | 生产部署后复查首页和 About。 |
| `ADS-UX-03` | Pass | 生产首页入口指向实际工具和记录页；仓库 61 个记录目录检查本地 `href/src` 未发现缺失目标。58 个生产 sitemap 记录页均为 200。 | 发布后再查生产全部 CTA；本地有但生产 404 的页面不能提前挂到生产导航。 |
| `ADS-UX-04` | Unknown | 三篇新页实际浏览未发现脚本错误或横向溢出；未完整验证第三方行为。 | 上线后继续测试移动端和第三方脚本。 |
| `ADS-UX-05` | Pass | About 有出版范围和内容制作说明，Contact 提供 `contact@homecalc.xyz`，Privacy 说明浏览器计算与 Cloudflare/广告数据，另有 Terms、Disclaimer。 | 确认邮箱实际可收信；站点范围与 About 同步。 |
| `ADS-UX-06` | Pass | 生产 HTML 未发现广告位或伪装广告的按钮；主要 CTA 标明工具、示例和下载用途。此项为静态结构检查。 | 启用广告后重新核对广告标签及布局，避免覆盖导航。 |
| `ADS-CRAWL-01` | Pass | 正式 sitemap 70 个 URL 逐个 GET 均为 200，均有 canonical 和 H1；58 个是记录页。 | 持续检查新页面与链接。 |
| `ADS-CRAWL-02` | Unknown | robots 允许通用访问，模拟广告爬虫可访问；未取得 Google 真实爬虫日志。 | 在 Cloudflare 安全事件与日志中核查真实爬虫。 |
| `ADS-CRAWL-03` | Pass | 正式站上述页面通过普通 GET 返回 HTML；仓库为 Cloudflare Pages 静态输出，[wrangler.toml](E:/GitHub/SSQ/tool-sites/homecalc/wrangler.toml:1) 指向 `public`。页面正文无需 POST 才能读取。 | 保持静态正文可直接访问。 |
| `ADS-CRAWL-04` | Pass | HTTP 首页跳转 1 次到 HTTPS；HTTPS 首页和抽查内容页均 0 次跳转。`www` 首页直接返回 200，不是多跳链；但未做统一主机跳转。 | 可后续统一 `www` 到主域，避免重复入口。 |
| `ADS-CRAWL-05` | Pass | 正式站首页和 `/records/` 的 canonical 分别指向对应的 `https://homecalc.xyz/` 和 `/records/`；抽查 URL 无 session ID。仓库采用固定目录路由。 | 保持固定 slug 和 canonical。 |
| `ADS-CRAWL-06` | Unknown | 本次 DNS/TLS/HTTP 请求成功，抽查响应约 1.4–3.8 秒。单次网络位置测试不能证明持续可用性或全球稳定性。 | 查 Cloudflare 一段时间的 5xx、延迟和可用性记录。 |
| `ADS-CRAWL-07` | Pass | 正式 sitemap 有 70 个 URL，包含 58 个记录页；40 篇另有独立验收账本。 | 用 Search Console 核查真实发现及索引情况。 |
| `ADS-PROG-01` | Unknown | 无法查看账号点击、展示、无效流量记录或所有者行为。公开页面没有广告代码不能证明账户不存在无效点击。 | 在 AdSense 后台查无效流量通知；确认无人点击自有广告或运行刷量。 |
| `ADS-PROG-02` | N/A | 抽查正式首页、记录页无广告位；仓库未搜到 `adsbygoogle`、`pagead2` 等广告嵌入代码。当前无广告位可核查诱导点击文案。 | 启用广告后检查广告周围文案、箭头及奖励机制。 |
| `ADS-PROG-03` | N/A | 当前抽查页面没有可见 Google 广告位；[隐私页源码](E:/GitHub/SSQ/tool-sites/homecalc/public/privacy/index.html:23)亦声明当前无广告投放。没有广告标签可验证。 | 上线广告后检查广告与工具正文的视觉区分。 |
| `ADS-PROG-04` | Unknown | 无流量来源报表、广告投放账户或获客渠道记录。仓库和公开站点不能证明流量来源合法。 | 查 Cloudflare Analytics、获客渠道和付费推广记录，排除买点击、交换流量及垃圾推广。 |
| `ADS-PROG-05` | N/A | 仓库公开目录未发现 Google 广告代码或广告包装器；抽查正式页面亦无广告脚本标记。 | 接入后审核实际广告代码及任何包装逻辑。 |
| `ADS-PROG-06` | N/A | 当前为普通网站，未发现广告嵌入或向软件、邮件、私密页面投放广告的实现。尚无广告位可判定。 | 制定投放页面白名单，禁止工具空状态等无内容页面投放。 |
| `ADS-PROG-07` | N/A | 当前核查对象为网站；仓库 `wrangler.toml` 显示 Cloudflare Pages 部署，没有证据表明此次申请涉及 App WebView。 | 若以后增加 App/WebView，单独审核其规则。 |
| `ADS-PUB-01` | Pass | 公开页面为材料采购与计算内容，未发现违法推广或违法下载 | 新内容继续检查 |
| `ADS-PUB-02` | Unknown | About 声明独立运营；存在厂家资料引用，公开页面不足以证明全部素材版权 | 核对图片、SVG、引用与授权记录 |
| `ADS-PUB-03` | Pass | 抓取正文未发现仇恨、威胁、自伤或暴力鼓吹 | 新增内容继续检查 |
| `ADS-PUB-04` | N/A | 无动物制品销售或动物虐待主题 | 出现相关主题时复核 |
| `ADS-PUB-05` | Unknown | About 明确不冒充厂家、承包商；但其“四类室内材料”范围描述与站内屋面、围栏等内容不完全一致，真实出版主体无法独立确认 | 更新站点范围说明，确认真实运营主体 |
| `ADS-PUB-06` | Pass | 未发现钓鱼表单、虚假收益承诺；联系渠道为邮件 | 保持无误导性收集 |
| `ADS-PUB-07` | Pass | 工具用于数量估算，未发现作弊、未经授权追踪等功能 | 新工具上线前核查 |
| `ADS-PUB-08` | N/A | 无成人服务或性剥削主题 | 保持内容范围 |
| `ADS-PUB-09` | Unknown | `ads.txt` 公开列出 `pub-8433474721209734`，但无法访问账号确认站点绑定与广告请求身份 | 后台核对发布商 ID、站点及代码 |
| `ADS-PUB-10` | N/A | 未发现正在展示的广告位，无法检查遮挡 | 启用广告后检查移动端及桌面端 |
| `ADS-PUB-11` | N/A | 当前未发现广告代码；不代表所有页面均适合投放 | 投放前逐模板评估价值，排除空页、隐私页等非内容页 |
| `ADS-PUB-12` | N/A | 未发现后台或屏外广告 | 上线后检查懒加载和屏外广告 |
| `ADS-PUB-13` | N/A | 无选举、医疗或气候争议内容 | 新增相关内容时复核 |
| `ADS-PUB-14` | N/A | 未发现政治或公共议题误导性合成媒体 | 新增媒体时核对真实性 |
| `ADS-PUB-15` | Pass | 公开内容为材料计算，无儿童性剥削等迹象；未发现公开上传或评论入口 | 保持无未经审核的 UGC |
| `ADS-PUB-16` | N/A | 无灾难、危机事件报道或借事件变现内容 | 不引入利用敏感事件的内容 |
| `ADS-REST-01` | N/A | 无性内容或性产品推广 | 新内容出现时复核 |
| `ADS-REST-02` | N/A | 未发现血腥、暴力或粗俗内容主题 | 新媒体上线前检查 |
| `ADS-REST-03` | N/A | 无武器、枪械或爆炸物主题 | 不引入相关内容 |
| `ADS-REST-04` | N/A | 无烟草、娱乐性药物销售或使用内容 | 新增产品类别时复核 |
| `ADS-REST-05` | N/A | 无酒类销售或不负责任饮酒推广 | 保持现状 |
| `ADS-REST-06` | N/A | 无博彩、付费抽奖内容 | 新商业合作需复核 |
| `ADS-REST-07` | N/A | 无处方药、在线药房或未批准补充剂销售 | 保持现状 |
| `ADS-REST-08` | N/A | 抓取未发现视频广告及遮挡式广告 | 广告启用后验证布局、视频控制及自动播放 |
| `ADS-PRIV-01` | Unknown | [隐私页](https://homecalc.xyz/privacy/)披露 Cloudflare、邮件、浏览器计算及拟启用 Google 广告的数据用途；实际后台处理与执行情况不可完全核实 | 核对真实数据流、保留期及广告启用后的政策 |
| `ADS-PRIV-02` | Pass | 隐私页明确说明第三方可能使用 cookies、web beacons、IP 和设备标识符，并链接 Google 数据说明 | 启用广告时再次核对披露 |
| `ADS-PRIV-03` | Unknown | 当前未发现 Google 广告/分析脚本；共享链接可含输入数据于 URL fragment，正常页面请求不发送 fragment，但未来脚本配置未知 | 检查广告请求、分析事件及 URL，确保不传个人信息 |
| `ADS-PRIV-04` | Unknown | 未观察到 CMP；隐私页仅承诺启用广告后提供选择。无法验证地区、同意状态及后台配置 | 面向 EEA、英国、瑞士投放个性化广告前配置符合 Google 要求的认证 CMP，并测试接受/拒绝 |
| `ADS-PRIV-05` | N/A | 未发现精确定位调用；`_headers` 禁用 geolocation 权限 | 保持禁用；变更时先落实同意与披露 |
| `ADS-PRIV-06` | N/A | 建筑材料采购工具非儿童导向内容；账号儿童标记不可见 | 若受众或产品定位改变，核对账号设置 |
| `ADS-PRIV-07` | N/A | 仓库未发现操作 Google 域 cookies 的自定义脚本 | 接入广告代码时检查包装层 |
| `ADS-PRIV-08` | Unknown | 无可见再营销代码；账号受众列表和个性化设置不可见 | 在 AdSense/关联产品检查受众及敏感类别设置 |
| `ADS-PRIV-09` | Unknown | 站点未发现住房、就业或信贷广告定向代码；广告账号与营销受众设置不可见 | 核查美国、加拿大相关营销定向设置 |
| `ADS-PRIV-10` | Unknown | 未发现已运行的个性化广告；无法确认未来受众数据权限、广告选择和同意配置 | 启用前验证数据权限、隐私选择及 CMP |

Completeness: 73 reference IDs, 73 unique report IDs, none missing. Status counts: Unknown 22, N/A 27, Pass 24.

