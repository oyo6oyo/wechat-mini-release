# 官方资料索引

核对日期：2026-12-20。官方页面会更新；下方“最后编辑”只是抓取时页面显示，不代表永久不变。

## 小程序

- [小程序协同工作和发布](https://developers.weixin.qq.com/miniprogram/dev/framework/quickstart/release.html) — 预览 → 上传代码 → 提交审核 → 发布；全量发布/分阶段发布。页面显示最后编辑 2026-11-12。
- [用户隐私保护指引填写说明](https://developers.weixin.qq.com/miniprogram/dev/framework/user-privacy/) — 哪些情况需要指引、现网/提审版本填写入口、与真实隐私接口一致性。最后编辑 2026-07-28。
- [微信小程序平台运营规范](https://developers.weixin.qq.com/miniprogram/product/) — 注册提交、运营规范与平台规则总入口。
- [微信小程序平台常见拒绝情形](https://developers.weixin.qq.com/miniprogram/product/reject.html) — 驳回常见原因参考。
- [备案操作指引](https://developers.weixin.qq.com/miniprogram/product/record/record_guidelines.html) — 小程序备案入口与流程参考。

## 小游戏

- [小游戏接入指南](https://developers.weixin.qq.com/minigame/introduction/guide/) — 注册、名称、类目、认证、适龄、审核、资质、备案等索引。
- [版本审核](https://developers.weixin.qq.com/minigame/introduction/guide/bbsh.html) — 版本提交流程、隐私/适龄/版本说明等；指出审核通过后仍需在“小程序备案”完成后才可发布。最后编辑 2026-04-01。
- [IAA 游戏指引](https://developers.weixin.qq.com/minigame/introduction/guide/iaa.html) — 广告变现路线；类目差异与前置顺序。最后编辑 2026-08-26。
- [IAP 游戏指引](https://developers.weixin.qq.com/minigame/introduction/guide/iap.html) — 虚拟支付路线；需先确认具备出版号核发单等，列出注册、认证、资质、审核、备案与实名流程。最后编辑 2026-08-26。
- [小游戏备案](https://developers.weixin.qq.com/minigame/introduction/guide/nrjs.html) — 单机/联机、备案状态、名称/主体一致性、审核参考时长。最后编辑 2026-11-16。
- [小游戏备案材料示例](https://developers.weixin.qq.com/minigame/product/record/record_material.html) — 备案材料准备。

## 后台入口

- [微信公众平台](https://mp.weixin.qq.com) — 实际账号、类目、资质、备案、开发版本、体验版、提审、审核与发布状态均以登录后的页面为准。

## 如何更新本技能

当官方页面与本清单不一致时，以官方最新内容为准；更新相应 reference 的步骤、核对日期，并运行 `node scripts/check-skill.mjs` 与 `node scripts/privacy-check.mjs`。不要把某一次后台页面截图、真实 AppID、账号或客户数据提交到仓库。
