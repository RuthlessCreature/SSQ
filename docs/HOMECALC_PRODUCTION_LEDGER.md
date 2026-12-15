# HomeCalc production acceptance ledger

截至 2026-12-15，按独立内容复核、生产部署和正式域名验证口径，累计 **20/2,000**，差额 **1,980**。同一 URL 的重写只计一次。生产 URL 总数不等于合格篇数。

## 已验收记录

| 记录 | 发布证据 |
| --- | --- |
| `audit-deck-joist-tape-widths` | [PR #2](https://github.com/RuthlessCreature/SSQ/pull/2) |
| `kerdi-band-roll-takeoff`、`estimate-post-hole-concrete-bags`、`estimate-solid-stair-concrete` | [PR #3](https://github.com/RuthlessCreature/SSQ/pull/3) |
| `estimate-drywall-tape-rolls` | [PR #4](https://github.com/RuthlessCreature/SSQ/pull/4) |
| `tile-layout-cut-register`、`record-observed-paint-coverage` | [PR #5](https://github.com/RuthlessCreature/SSQ/pull/5) |
| `flooring-order-record` | [PR #6](https://github.com/RuthlessCreature/SSQ/pull/6) |
| 本批 12 篇，逐篇来源提交、正文 blob、复核人和算式见 [验收清单](../tool-sites/homecalc/reviews/2026-12-15-batch.json) | [PR #7](https://github.com/RuthlessCreature/SSQ/pull/7) |

PR #7 的 Cloudflare Pages production deployment `0d67a2ca-7256-4498-a888-f73a533a3f8d` 对应 `9832c9f5296d51be4930cc0a2774d7b771c0822f`，deploy success。正式域名 12 个正文、目录与 sitemap 通过；Edge 375/1280 无横向溢出或脚本错误。发现三个隐藏下载控件被 CSS 覆盖，已由 [PR #8](https://github.com/RuthlessCreature/SSQ/pull/8) 修复。production deployment `974e9c9e-62aa-4f78-bbf6-dc4956b0fa6d` 对应 `e3972bf79f68c50076348f21e6b27b980ce88ff8`，deploy success；正式站验证这三个控件初始隐藏、提交后 CSV 可下载。

## 未完成的门禁

真实目标读者任务、Google 实际抓取与 Search Console 覆盖、AdSense 私有后台状态仍未确认。没有提交复审，也没有 Ready 证据。达到 2,000 篇后仍需完成完整 73 项审计及上述检查。
