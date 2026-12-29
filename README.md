# clash-rules-mirror

Clash / Mihomo 规则集的个人镜像，用于**防止上游规则源失效导致分流退化**。

## 规则文件在哪

在 `dist` 分支（不在默认分支）。每次同步全量重写、单提交孤儿分支，所以仓库体积恒定在 ~10MB，不会随同步次数膨胀。

jsdelivr 地址（Clash 里直接填这个）：

```
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/reject.yaml
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/blackmatrix7/openai.yaml
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/metacubex/openai.yaml
```

## 同步机制

`.github/workflows/sync-rules.yml` 每周日 03:00 UTC 从上游拉取，也可在 Actions 页手动 `Run workflow`。

- 上游：`Loyalsoldier/clash-rules@release`（13 个）+ `blackmatrix7/ios_rule_script@master`（openai）+ `MetaCubeX/meta-rules-dat@meta`（openai，活跃维护）
- 任一下载失败则整个 job 失败，`dist` 分支保持上次成功的内容 —— **这就是兜底**
- `blackmatrix7/ios_rule_script` 已归档，OpenAI 规则集停在 2025-06，只作覆盖补集；活跃维护的 `MetaCubeX` 版本一并同步，两份取并集

## 为什么不全量提交到默认分支

`reject.yaml` 约 6.4MB、`direct.yaml` 约 2.2MB，每周全量提交会让 git 历史一年涨到数百 MB。孤儿分支 + force push 让历史恒为一提交。

## 许可

规则数据版权归上游作者，本仓库仅作原样镜像分发：

- `rules/loyalsoldier/*` — [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules)，GPL-3.0
- `rules/blackmatrix7/openai.yaml` — [blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script)，GPL-2.0

详见 `NOTICE.md`。
