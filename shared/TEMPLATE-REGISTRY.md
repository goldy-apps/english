# Goldy Apps 引用模板归属库

第一优先：金耀魔法英语（goldy-apps/english）。按组件唯一正式归属查找，不以相似页面或备份随机选源。

| 组件 | 归属及正式引用 | 状态 |
|---|---|---|
| 天使场景、动作、换装、首页按钮 | /english/shared-home.html 与正式 index 的标记依赖 | 现有共享入口 |
| 通用顶部表头、底部导航（英语 nav45 定稿） | /english/shared/chrome/current/manifest.json；统一引用 current/goldy-loader.js，由 manifest.integration 自动加载；[接入模板](chrome/current/INTEGRATION.md) | 用户确认视觉；共享接入真机待验 |
| 新人指引、安装、分享、账号、注册、语言锁定 | /english/shared/onboarding/20261215-1332/manifest.json | 英语已接入，候选待真实服务/真机验收 |
| 其他通用模块 | 中央规则本/代码本登记的唯一当前母版；归属迁移另行确认 | 保持现行引用 |

GA-HEADER / GA-NAV 以 current/ 为获准跟随入口，正式定稿修改后共同切换；固定版本用于回滚，旧固定引用不自动迁移。其他模块继续按各自规则。禁止复制后独立维护。

## 公共表头依赖完整性（20261215-1716）
GA-HEADER、GA-NAV 与 GA-FIRST/GA-INSTALL/GA-SHARE/GA-ACCOUNT/GA-REGISTER/GA-FIRST-LANGUAGE-HINT 的关联依赖统一登记在 [current/manifest.json](chrome/current/manifest.json) 的 integration 字段；接入时读取完整样式、脚本顺序、动态依赖、安全及离线清单，不能只取 live 字段。指引克隆表头修复 CSS 和标题自适应 JS 必须成对接入；账号按已批准开放状态处理。每次公共组件修改同时维护依赖清单和接入模板。固定归档不得私自改写，各应用业务、账号授权与原数据保持不变。

## 统一公共加载入口（2026-12-15）
所有新接入及迁移应用只保留 `/english/shared/chrome/current/goldy-loader.js` 作为公共表头、指引、主题、分享及主导航的统一加载入口，应用适配器先运行。加载器以 `current/manifest.json` 为唯一依赖来源；每次更新公共母版及依赖同步更新 dependencyRevision，已接入应用联网刷新即可跟随，不再逐仓库补公共引用。必须显式声明账号模式 local/enabled，保留原授权范围、品牌、主题、真实路由及数据。迁移时删除旧公共引用标签而非删除历史归档或业务代码；不得与手工接入同时加载。PWA 共享静态缓存按路径自动处理，离线仅用已缓存版本；已打开页面不强制热替换。未迁移应用需一次性接入，实际部署和真机验收独立确认。
