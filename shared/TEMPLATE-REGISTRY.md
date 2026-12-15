# Goldy Apps 引用模板归属库

第一优先：金耀魔法英语（goldy-apps/english）。按组件唯一正式归属查找，不以相似页面或备份随机选源。

| 组件 | 归属及正式引用 | 状态 |
|---|---|---|
| 天使场景、动作、换装、首页按钮 | /english/shared-home.html 与正式 index 的标记依赖 | 现有共享入口 |
| 通用顶部表头、底部导航（英语 nav45 定稿） | /english/shared/chrome/current/manifest.json；直接引用 current/goldy-header.css、goldy-header.js、goldy-nav.css | 用户确认视觉；共享接入真机待验 |
| 新人指引、安装、分享、账号、注册、语言锁定 | /english/shared/onboarding/20261215-1332/manifest.json | 英语已接入，候选待真实服务/真机验收 |
| 其他通用模块 | 中央规则本/代码本登记的唯一当前母版；归属迁移另行确认 | 保持现行引用 |

GA-HEADER / GA-NAV 以 current/ 为获准跟随入口，正式定稿修改后共同切换；固定版本用于回滚，旧固定引用不自动迁移。其他模块继续按各自规则。禁止复制后独立维护。
