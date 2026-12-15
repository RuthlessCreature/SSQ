# HomeCalc production acceptance ledger

截至 2026-12-15，按独立内容复核、生产部署和正式域名验证口径，累计 **40/40**，差额 **0**。用户已将本次提交目标调整为 40 篇；原 2,000 篇扩展目标不作为本次提交门槛。同一 URL 的重写只计一次。

## 已验收记录

| 记录 | 发布证据 |
| --- | --- |
| `audit-deck-joist-tape-widths` | [PR #2](https://github.com/RuthlessCreature/SSQ/pull/2) |
| `kerdi-band-roll-takeoff`、`estimate-post-hole-concrete-bags`、`estimate-solid-stair-concrete` | [PR #3](https://github.com/RuthlessCreature/SSQ/pull/3) |
| `estimate-drywall-tape-rolls` | [PR #4](https://github.com/RuthlessCreature/SSQ/pull/4) |
| `tile-layout-cut-register`、`record-observed-paint-coverage` | [PR #5](https://github.com/RuthlessCreature/SSQ/pull/5) |
| `flooring-order-record` | [PR #6](https://github.com/RuthlessCreature/SSQ/pull/6) |
| 本批 12 篇，逐篇来源提交、正文 blob、复核人和算式见 [验收清单](../tool-sites/homecalc/reviews/2026-12-15-batch.json) | [PR #7](https://github.com/RuthlessCreature/SSQ/pull/7) |
| 第二批 17 篇，逐篇证据见 [验收清单](../tool-sites/homecalc/reviews/2026-12-15-batch-2.json) | [PR #9](https://github.com/RuthlessCreature/SSQ/pull/9) |
| 第三批 3 篇，逐篇证据见 [验收清单](../tool-sites/homecalc/reviews/2026-12-15-batch-3.json) | [PR #10](https://github.com/RuthlessCreature/SSQ/pull/10) |

PR #7 的 Cloudflare Pages production deployment `0d67a2ca-7256-4498-a888-f73a533a3f8d` 对应 `9832c9f5296d51be4930cc0a2774d7b771c0822f`，deploy success。正式域名 12 个正文、目录与 sitemap 通过；Edge 375/1280 无横向溢出或脚本错误。发现三个隐藏下载控件被 CSS 覆盖，已由 [PR #8](https://github.com/RuthlessCreature/SSQ/pull/8) 修复。production deployment `974e9c9e-62aa-4f78-bbf6-dc4956b0fa6d` 对应 `e3972bf79f68c50076348f21e6b27b980ce88ff8`，deploy success；正式站验证这三个控件初始隐藏、提交后 CSV 可下载。

PR #9 的 production deployment `305255c9-74e0-45d9-bc09-8431eb049a61` 对应 `62fa37a9d5b97ec368c5bd2fd9d7a23da53292ad`，deploy success。正式域名 17 篇目录与 sitemap 核对通过；Edge 375/1280 共 34 次访问、14 个默认表单和 17 次 CSV 下载通过，无脚本错误或横向溢出。

PR #10 的 production deployment `c04b6f84-5666-4795-b5d2-10d26f9f52cf` 对应 `97b425beb9fbd5da60a6841a887b952f95a6c19b`，deploy success。正式站三篇在 375/1280 宽度共六次访问、CSV 下载、canonical、目录及 sitemap 验证通过。全站 sitemap 70 个 URL 均可访问且 canonical 和 H1 存在。

PR #11 的 production deployment `f46ab168-7428-48c3-bea0-c76dfa0a6e81` 对应 `3ca3f930b1670accaa0b4c5e2776119e0d8a4c47`，deploy success。正式首页和 About 均返回 200，并包含 AdSense 后台给出的所有权元标记。正式地板案例的重算入口实测 211.75 sq ft、10 箱，下载 CSV 与结果一致。73 项审计见 [审计报告](HOMECALC_ADSENSE_AUDIT_2026-12-15.md)。

## 未完成的门禁

真实目标读者任务、Google 实际抓取与 Search Console 覆盖、AdSense 后台所有权验证结果仍未确认。此前后台显示需要注意、低价值内容及 ads.txt 未找到；浏览器操作被用户中止，未提交复审，也没有 Ready 证据。另有 18 个公开记录页不在 40 篇逐篇验收清单内。
