# NOTICE

本仓库不创作规则，只做上游规则文件的原样镜像（unmodified verbatim copies），
供个人 Clash / Mihomo 配置使用，避免上游仓库改名、归档或删库时规则源失效。

## rules/loyalsoldier/*.yaml

- 上游：https://github.com/Loyalsoldier/clash-rules （`release` 分支的 `*.txt`）
- 作者：Loyalsoldier 及其贡献者
- 许可：GNU General Public License v3.0
- 处理：仅改扩展名（`.txt` → `.yaml`），内容未改动。上游 `.txt` 本身就是 YAML payload

## rules/blackmatrix7/openai.yaml

- 上游：https://github.com/blackmatrix7/ios_rule_script （`master` 分支 `rule/Clash/OpenAI/OpenAI.yaml`）
- 作者：blackmatrix7 及其贡献者
- 许可：GNU General Public License v2.0
- 处理：无改动，原样复制
- 备注：该仓库已归档（2025-06 后停更），保留仅为覆盖补集

## rules/metacubex/openai.yaml

- 上游：https://github.com/MetaCubeX/meta-rules-dat （`meta` 分支 `geo/geosite/openai.yaml`）
- 作者：MetaCubeX 及其贡献者
- 许可：GNU General Public License v3.0
- 处理：无改动，原样复制

## Script.js

- 作者：本仓库作者自行编写，**不是**上游规则数据
- 用途：Clash Verge Rev / FlClash 的 `main(config)` 扩展脚本，覆盖订阅配置中的
  DNS、代理组、规则三块
- 无担保：脚本会整体替换目标配置的上述字段，使用前请自行确认，风险自负
- 脚本内引用的规则集均指向本仓库 `dist` 分支，不额外分发第三方内容

## 免责

规则由上游维护，错误与更新滞后均归属上游。本仓库不提供任何担保。
