# wechat-mini-release

**微信小程序 / 小游戏通用上架流程 skill**：给 AI agent 和开发者使用的一套平台通用 runbook，覆盖从账号资质、代码检查、真机验收、上传开发版本、提交审核到发布、灰度和回滚的完整流程。

它是流程型 skill，不绑定任何具体产品、游戏、源码目录或私有上传脚本。

## 覆盖内容

| 主题 | 说明 |
|---|---|
| 路线判断 | 先区分微信小程序与微信小游戏，再走对应清单 |
| 通用上架主线 | 账号/主体/类目与资质 → 代码 → 真机 → 上传开发版本 → 提审 → 发布 → 监控/回滚 |
| 小程序清单 | 配置、包体、域名、隐私 API、提审与真机检查 |
| 小游戏清单 | 无变现 / IAA 广告 / IAP 虚拟支付分流、版号/资质/备案提醒、触控音频性能与广告支付真机检查 |
| 审核与发布 | 提审信息、版本状态语义、审核被拒处理、全量/分阶段发布、回滚 |
| 官方工具边界 | 如何使用官方 `wechatide` / 开发者工具 / `miniprogram-ci`，以及 `pending + taskId` 的处理 |
| 官方资料索引 | 列出核对过的微信官方文档链接，并标注核对日期 |

## 安装为 Agent Skill

### DSH 用户技能目录

```powershell
git clone https://github.com/oyo6oyo/wechat-mini-release.git
Copy-Item -Recurse -Force `
  .\wechat-mini-release `
  "$env:USERPROFILE\.dsh\skills\wechat-mini-release"
```

新开一个会话后可直接说：

- “我想做一个微信小程序，帮我把上架流程走一遍，先检查还缺什么。”
- “这是微信小游戏，准备接广告；按通用流程检查资质、备案、真机和提审顺序。”
- “帮我看这个微信项目现在能不能提审，不要直接上传。”
- “上传这个微信小游戏体验版。”——只有这种明确指令才会进入上传步骤。

### 其他支持 `SKILL.md` 的宿主

把本仓库目录放到宿主的 skills 目录，或直接把 [SKILL.md](SKILL.md) 及其 `references/` 提供给 agent。技能内所有引用使用相对路径，不依赖本机路径。

## 使用方式

这是面向 agent 的流程技能，不是一键上架工具。描述你的项目、目标（小程序/小游戏、是否接广告或支付、当前阶段）即可；agent 会先读 [SKILL.md](SKILL.md)，再按需加载：

- [小程序上架清单](references/mini-program.md)
- [小游戏上架清单](references/mini-game.md)
- [审核、发布与回滚](references/review-and-release.md)
- [官方工具与命令边界](references/tooling.md)
- [官方资料索引](references/official-sources.md)

## 核心原则

- **先识别类型**：微信小程序和微信小游戏的配置、资质与能力不同，不混用。
- **以官方当前页面为准**：类目、资质、备案、隐私、审核时效都会变化；本技能不承诺包过或固定时限。
- **状态不混说**：上传开发版本 ≠ 体验版公开 ≠ 已提审 ≠ 审核通过 ≠ 已上线。
- **外部动作需明确授权**：未获用户明确要求，只做只读检查、规划和草稿。
- **敏感操作人工完成**：扫码、管理员确认、资质与隐私声明、提交审核和正式发布由用户完成。
- **工具不绑定**：优先官方 `wechatide` / 开发者工具 / 已有 CI，不要求安装某个专用脚本。
- **隐私与凭证**：不索取或记录密码、验证码、登录二维码、CLI token；文档和仓库不放真实 AppID、用户数据或后台截图。

## 本地校验

仓库自带两个零依赖 Node.js（>= 20）脚本：

```bash
node scripts/check-skill.mjs
node scripts/privacy-check.mjs
```

- `check-skill.mjs`：校验 `SKILL.md` frontmatter、技能名/版本/描述、小程序与小游戏两条路线及全部相对引用是否存在。
- `privacy-check.mjs`：扫描将被 Git 提交的文件，检查疑似凭证、邮箱、真实 AppID、本机路径、二进制/运行产物等；失败时隐藏具体值。

GitHub Actions 会在 Ubuntu 与 Windows、Node 20 与 22 上运行相同检查。

## 资料口径

流程依据核对日期 **2026-12-20** 的微信开放文档与官方 `wechatide-skill v0.3.9` 工具说明整理，来源见 [官方资料索引](references/official-sources.md)。实际账号、类目、资质、备案与发布状态以微信公众平台当时页面为准。本技能不是微信官方产品。

## License

[MIT](LICENSE)
