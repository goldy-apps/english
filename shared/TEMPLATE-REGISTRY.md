# Goldy Apps 引用模板归属库

第一优先：金耀魔法英语（goldy-apps/english）。按组件唯一正式归属查找，不以相似页面或备份随机选源。

| 组件 | 归属及正式引用 | 状态 |
|---|---|---|
| 天使场景、动作、换装、首页按钮 | /english/shared-home.html 与正式 index 的标记依赖 | 现有共享入口 |
| 通用顶部表头、底部导航（英语 nav45 定稿） | /english/shared/chrome/current/manifest.json；按 manifest.integration 完整有序引用；[接入模板](chrome/current/INTEGRATION.md)，禁止仅引用三个主文件 | 用户确认视觉；共享接入真机待验 |
| 新人指引、安装、分享、账号、注册、语言锁定 | /english/shared/onboarding/20261215-1332/manifest.json | 英语已接入，候选待真实服务/真机验收 |
| 其他通用模块 | 中央规则本/代码本登记的唯一当前母版；归属迁移另行确认 | 保持现行引用 |

GA-HEADER / GA-NAV 以 current/ 为获准跟随入口，正式定稿修改后共同切换；固定版本用于回滚，旧固定引用不自动迁移。其他模块继续按各自规则。禁止复制后独立维护。

## 公共表头依赖完整性（20261215-1716）
GA-HEADER、GA-NAV 与 GA-FIRST/GA-INSTALL/GA-SHARE/GA-ACCOUNT/GA-REGISTER/GA-FIRST-LANGUAGE-HINT 的关联依赖统一登记在 [current/manifest.json](chrome/current/manifest.json) 的 integration 字段；接入时读取完整样式、脚本顺序、动态依赖、安全及离线清单，不能只取 live 字段。指引克隆表头修复 CSS 和标题自适应 JS 必须成对接入；账号按已批准开放状态处理。每次公共组件修改同时维护依赖清单和接入模板。固定归档不得私自改写，各应用业务、账号授权与原数据保持不变。
