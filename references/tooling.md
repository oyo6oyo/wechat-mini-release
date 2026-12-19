# 官方工具与命令边界

本技能**不绑定某个项目专用 CLI**。与微信交互时优先用官方渠道；下面记录截至 2026-12-20 在本机官方 `wechatide-skill v0.3.9` 文档中核对过的通用入口。

## 1. 先判断有没有官方工具

- 若环境中已加载官方 `wechatide-skill`，先按其说明检查版本关系、登录态与 token 要求，再调用其中注册的工具。
- `wechatide` 命令不存在时，可能是未安装开发者工具、未把官方 CLI 加入 PATH，或当前宿主不允许调用；不要假设可以上传，也不要改写成未核实的“私有上传协议”。
- 若无法自动调用：可给出微信开发者工具 GUI 的「预览 / 上传」和公众平台手工路径。

## 2. 官方 wechatide 常用意图

以下是官方工具的通用调用形状，具体参数以本机 `wechatide <tool> --help` 与官方 skill 当前版本为准：

```text
wechatide -c <clientName> check_wechatide_status --skill-version <官方skill版本>
wechatide -c <clientName> create_preview_qrcode --project <项目绝对路径> --qr-format window
wechatide -c <clientName> upload --project <项目绝对路径> --upload-version <语义化版本> --desc <玩家可读说明>
wechatide -c <clientName> polling_task_result --task-id <既有taskId>
```

- `preview` / `upload` 只有在用户明确要求后才调用。
- `tokenRequired: true` 时，由用户提供官方开发者工具里配置的 CLI 访问令牌；不要猜、不要翻本地凭证，也不要把 token 写进项目或回复。
- `upload` 返回 `pending + taskId`：提醒用户在微信开发者工具内确认；不重发原 upload。稍后只查同一任务的 `polling_task_result`，直到明确终态。
- `wechatide` 上传只负责把代码包提交到微信后台形成开发版本；不代替公众平台提审、备案或发布。

## 3. 官方 GUI 手工替代

没有可用 CLI 或用户更愿意手动操作时：

1. 微信开发者工具打开正确项目，确认类型（小程序/小游戏）与 AppID；
2. 点「预览」扫码做真机检查；
3. 点「上传」，填版本号与备注；
4. 登录 [微信公众平台](https://mp.weixin.qq.com) →「版本管理」核对开发版本、设置体验版；
5. 按页面提交审核，审核通过并满足备案/资质等前提后发布。

## 4. 其他官方途径

- 小程序团队已有 CI/CD 时，可使用微信官方提供的 CI 工具/开放接口，但必须使用项目自身已配置好的凭据与流水线；本技能不代替其权限模型。
- 不把来源不明的第三方上传脚本、共享 AppID、代上传服务用于生产发布。
- 任何命令执行失败都原样记录退出码与关键报错；不要用本地 mock 生成的“成功”结果装饰发布状态。

参考：[微信公众平台](https://mp.weixin.qq.com)、[小程序协同工作和发布](https://developers.weixin.qq.com/miniprogram/dev/framework/quickstart/release.html)。
