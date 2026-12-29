# clash-rules-mirror

**[中文](#中文) | [English](#english)**

一份开箱可用的 Clash / Mihomo 扩展脚本 + 它依赖的规则集镜像。

A ready-to-use Clash / Mihomo override script, plus the rule-set mirror it depends on.

---

# 中文

两样东西放一起：

1. **一份开箱可用的 Clash / Mihomo 扩展脚本** —— [`Script.js`](./Script.js)，复制粘贴即可
2. **这套脚本依赖的规则集镜像** —— 防止上游规则源改名 / 归档 / 删库导致分流退化

## 一、直接使用脚本

点开 [`Script.js`](./Script.js) → 右上角 **Raw** → 全选复制 → 粘贴到客户端。

脚本里所有规则集地址已经指向本仓库的镜像（`@dist` 分支），**不需要你有自己的 GitHub 或改任何 URL**。

### Clash Verge Rev（Windows / macOS / Linux）

1. 「订阅」页 → 找到 **全局扩展脚本**（右上角脚本图标，或订阅卡片右键菜单）
2. 把全文粘进去 → 保存
3. 重启内核或重新应用配置

> 对应磁盘文件是 `profiles/Script.js`。**只改磁盘文件不会生效**，必须在界面里保存一次，客户端才会重新生成运行配置。

### FlClash（Android / Windows）

1. 「配置」列表 → 长按 / 右键你的机场订阅卡片 → **扩展**
2. 扩展模式切到 **脚本** → 前往配置脚本
3. 右上角 **＋** → 通过 URL 导入，或「从零开始」粘贴全文 → 保存
4. 回到订阅的扩展页，**选中这个脚本** → 返回，重新应用配置

> 只保存脚本、没在订阅里选中 = 不生效。
> 也可以从「工具 / 设置 → 进阶配置 → 脚本」进入同一个页面。

### 必须做的三件事

| # | 项目 | 说明 |
|---|---|---|
| 1 | **开 TUN / VPN** | 手机 FlClash 里叫 VPN。不开的话系统 DNS 不经过内核，脚本里的 DNS 配置全部白写 |
| 2 | **FlClash 要关掉 DNS 覆写** | 进阶配置 → 网络：关闭「覆写 DNS」和「追加系统 DNS」，否则客户端会用默认 DNS 整块替换脚本的 DNS 方案 |
| 3 | **确认内网 DNS 里有你的路由器** | `nameserver-policy` 的 `geosite:private` 已预填 6 个常见默认网关：`192.168.1.1` / `192.168.0.1` / `192.168.31.1` / `192.168.3.1` / `192.168.50.1` / `10.0.0.1`，覆盖大多数家用路由器。`.lan` / `.local` / `home.arpa` 靠它解析。你的网关不在其中就加一个（Windows 下执行 `ipconfig`，看「默认网关」）。**多填无害**——会并发查询、取最快应答，填错只是那个 IP 没响应 |

### 用手机流量能用吗？

**能用，同一份脚本不用改。** TUN / VPN 是应用层接管，所有 App 的出站流量都先过内核，底下是 WiFi 还是蜂窝网络它不关心——分流规则、代理组、DNS 在流量下完全一样。

两个和流量有关、但都不影响正常上网的细节：

- **那 6 个路由器网关在流量下是「死」的**：没有路由，查询会超时。受影响只有 `.lan` / `.local` / `home.arpa` 这类内网域名——在流量下这些名字本来就没有意义。正常上网、刷视频、开网页不走这条路径
- **IPv6 要留意**：国内手机流量基本都有原生 IPv6。脚本里 `ipv6: false`（顶层和 DNS 各一处），内核不返回 AAAA，App 拿不到 IPv6 地址就会走 IPv4 过 VPN。**请让 FlClash 设置里的 IPv6 开关也保持关闭**，跟脚本一致；如果哪天把脚本改成 `ipv6: true`，FlClash 那边也要一起打开。否则硬编码 IPv6 的流量可能绕过 VPN 走蜂窝直连

## 二、脚本做了什么

在原有订阅配置上**整体覆盖** DNS、代理组、规则三块：

- **DNS**：fake-ip 模式；国内直连域名走阿里 / 腾讯 / 360 DoH；境外域名走 IP 形式的 Cloudflare / Google DoH 并经代理查询（`respect-rules`），避免直连被污染；引导 DNS 与代理节点域名只用国内 DNS，避免"代理解析代理自己"死循环
- **分流**：广告拦截 → 微软 / 苹果 → 谷歌服务 → YouTube 单独分组 → 代理 → 直连 → IP 段兜底 → `MATCH` 故障兜底
- **代理组**：`节点选择`（手动）+ 延迟选优 / 故障转移 / 两个负载均衡 + 各业务分组（谷歌、国外媒体、电报、ChatGPT、微软、苹果、广告过滤、全局直连、故障兜底）
- **IPv6**：默认关闭（`ipv6: false`）。手机网络 IPv6 正常且需要的话可以改成 `true`
- **规则集兜底**：体量大的 5 个规则集各配了一份上游副本，镜像拉不到时自动落到上游（见下）

⚠️ 脚本会**完全替换**你订阅里的 `proxy-groups` / `rules` / `dns` / `rule-providers`。如果你已有自己的分流规则，需要手工合并，别直接覆盖。

## 三、规则文件在哪

在 `dist` 分支（不在默认分支）。每次同步全量重写、单提交孤儿分支，所以仓库体积恒定在 ~10MB，不会随同步次数膨胀。

jsdelivr 地址（Clash 里直接填这个）：

```
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/reject.yaml
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/blackmatrix7/openai.yaml
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/metacubex/openai.yaml
```

## 四、同步机制

`.github/workflows/sync-rules.yml` 每周日 03:00 UTC 从上游拉取，也可在 Actions 页手动 `Run workflow`。

- 上游：`Loyalsoldier/clash-rules@release`（13 个）+ `blackmatrix7/ios_rule_script@master`（openai）+ `MetaCubeX/meta-rules-dat@meta`（openai，活跃维护）
- 同步走 `raw.githubusercontent.com`，绕开 jsdelivr 的 CDN 缓存 —— 所以**本镜像通常比 jsdelivr 直连上游更新**（实测 `reject` 一项 jsdelivr 缓存比上游旧 3079 条）
- 任一下载失败则整个 job 失败，`dist` 分支保持上次成功的内容 —— **这就是兜底**
- `blackmatrix7/ios_rule_script` 已归档，OpenAI 规则集停在 2025-06，只作覆盖补集；活跃维护的 `MetaCubeX` 版本一并同步，两份取并集
- jsdelivr 有约 12 小时缓存，同步后不会立刻生效

## 五、三层兜底

| 层 | 机制 | 覆盖场景 |
|---|---|---|
| 1 | **本地缓存** | 源拉不到时内核照常启动、继续用 `path` 里的旧缓存（缓存不会被删）。日常「源失效」基本都被这层挡住 |
| 2 | **规则集镜像** | 上游改名 / 归档 / 删库，镜像里还有一份 |
| 3 | **上游副本** | 换机器 / 清缓存时镜像恰好也拉不到，`*-upstream` 规则接管 |

第 3 层原理：Mihomo 的 provider 只支持单个 `url`，没有原生主备；但 provider 拉取失败不会让内核起不来，只是该 provider 为空、`RULE-SET` 不匹配，于是落到紧跟在后面的上游规则。镜像正常时这条上游规则永远走不到。

第 3 层刻意挂在 `raw.githubusercontent.com`，与镜像用的 jsdelivr **不是同一个主机** —— jsdelivr 整体不可用时它还能救场，而且没有 CDN 缓存、内容最新。下载走 `proxy` 组，所以可达性不成问题。

## 六、为什么不全量提交到默认分支

`reject.yaml` 约 6.4MB、`direct.yaml` 约 2.2MB，每周全量提交会让 git 历史一年涨到数百 MB。孤儿分支 + force push 让历史恒为一提交。

## 七、许可

规则数据版权归上游作者，本仓库仅作原样镜像分发：

- `rules/loyalsoldier/*` — [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules)，GPL-3.0
- `rules/blackmatrix7/openai.yaml` — [blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script)，GPL-2.0
- `rules/metacubex/openai.yaml` — [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat)，GPL-3.0

`Script.js` 为本仓库作者原创，遵循 GPL-3.0。详见 `NOTICE.md`。

---

# English

Two things in one repo:

1. **A ready-to-use Clash / Mihomo override script** — [`Script.js`](./Script.js). Copy, paste, done.
2. **The rule-set mirror it depends on** — so an upstream rename, archiving or deletion never degrades your routing.

## 1. Using the script

Open [`Script.js`](./Script.js) → click **Raw** → select all → copy → paste into your client.

Every rule-set URL inside already points at this repo's mirror (the `@dist` branch). **You do not need a GitHub account of your own, and you do not need to edit any URL.**

### Clash Verge Rev (Windows / macOS / Linux)

1. **Profiles** page → open **Global Extended Script** (script icon in the top-right, or the profile card's context menu)
2. Paste the whole file → Save
3. Restart the core, or re-apply the profile

> The file on disk is `profiles/Script.js`. **Editing the file directly has no effect** — you must save once through the UI so the client regenerates its runtime config.

### FlClash (Android / Windows)

1. **Profiles** list → long-press / right-click your subscription card → **Extension**
2. Switch the extension mode to **Script** → go to config script
3. Tap **＋** → import from URL, or "start from scratch" and paste → Save
4. Go back to the profile's extension page and **select this script** → return and re-apply

> Saving the script without selecting it on the profile does nothing.
> The same page is also reachable via **Tools / Settings → Advanced → Scripts**.

### Three things you must do

| # | Item | Why |
|---|---|---|
| 1 | **Enable TUN / VPN** | Called "VPN" in FlClash on Android. Without it the system DNS bypasses the core and every DNS setting in the script is wasted |
| 2 | **Disable DNS override in FlClash** | Advanced → Network: turn off "Override DNS" and "Append system DNS", otherwise the client replaces the script's DNS block wholesale |
| 3 | **Make sure your router is in the LAN DNS list** | `geosite:private` under `nameserver-policy` ships with 6 common default gateways pre-filled: `192.168.1.1` / `192.168.0.1` / `192.168.31.1` / `192.168.3.1` / `192.168.50.1` / `10.0.0.1` — that covers most home routers. `.lan` / `.local` / `home.arpa` resolve through it. If your gateway is not among them, add it (`ipconfig` on Windows shows the default gateway). **Extra entries are harmless** — they are queried concurrently and the fastest reply wins, so a wrong IP simply never answers |

### Does it work on mobile data?

**Yes — the same script, no changes needed.** TUN / VPN interception happens at the application layer: every app's outbound traffic goes through the core first, and the core does not care whether the link underneath is Wi-Fi or cellular. Routing rules, proxy groups and DNS behave identically on mobile data.

Two mobile-data details, neither of which affects normal browsing:

- **The 6 router gateways are unreachable on mobile data**: there is no route to them, so those queries time out. Only `.lan` / `.local` / `home.arpa` hostnames are affected — and on mobile data those names are meaningless anyway. Normal browsing, video and web traffic never takes that path
- **Watch out for IPv6**: mobile networks in China usually have native IPv6. The script sets `ipv6: false` (in both the top level and the DNS block), so the core returns no AAAA and apps fall back to IPv4 through the VPN. **Keep the IPv6 toggle in FlClash's settings off as well**, matching the script. If you ever change the script to `ipv6: true`, turn that toggle on too — otherwise traffic with a hard-coded IPv6 address may bypass the VPN and go straight out over cellular

## 2. What the script does

It **overwrites** three blocks on top of your existing subscription: DNS, proxy groups, and rules.

- **DNS**: fake-IP mode; domestic direct domains resolve via AliDNS / DNSPod / 360 DoH; foreign domains resolve via IP-form Cloudflare / Google DoH **through the proxy** (`respect-rules`) so they cannot be poisoned on the direct path; bootstrap and proxy-server DNS use domestic resolvers only, avoiding a "proxy resolving the proxy itself" loop
- **Routing**: ad-block → Microsoft / Apple → Google → YouTube (own group) → proxy → direct → IP ranges → `MATCH` fallback
- **Proxy groups**: manual selector, latency test, fallback, two load-balancers, plus per-service groups (Google, foreign media, Telegram, ChatGPT, Microsoft, Apple, ad-block, direct, last-resort)
- **IPv6**: off by default (`ipv6: false`). Turn it on if your mobile network has working IPv6
- **Rule-set fallback**: the five largest rule sets each have an upstream duplicate; if the mirror is unreachable, routing falls through to upstream (details below)

⚠️ The script **replaces** your subscription's `proxy-groups` / `rules` / `dns` / `rule-providers` entirely. If you already have custom routing rules, merge them manually — do not just overwrite.

## 3. Where the rule files live

On the `dist` branch (not the default branch). Every sync rewrites the whole branch as a single orphan commit, so the repo stays at roughly 10 MB instead of growing with each sync.

jsdelivr URLs (put these straight into Clash):

```
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/reject.yaml
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/blackmatrix7/openai.yaml
https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/metacubex/openai.yaml
```

## 4. How syncing works

`.github/workflows/sync-rules.yml` pulls from upstream every Sunday at 03:00 UTC. You can also trigger it manually from the Actions tab via `Run workflow`.

- Upstreams: `Loyalsoldier/clash-rules@release` (13 files) + `blackmatrix7/ios_rule_script@master` (openai) + `MetaCubeX/meta-rules-dat@meta` (openai, actively maintained)
- Syncing goes through `raw.githubusercontent.com`, bypassing jsdelivr's CDN cache — so **this mirror is usually fresher than jsdelivr's own copy of upstream** (measured: jsdelivr's `reject` was 3,079 entries behind upstream)
- If any download fails, the whole job fails and `dist` keeps its last good content — **that is the safety net**
- `blackmatrix7/ios_rule_script` is archived; its OpenAI set froze in June 2025 and now serves only as a coverage supplement. The actively maintained `MetaCubeX` version is mirrored alongside it, and the two are unioned
- jsdelivr caches for about 12 hours, so a sync is not visible immediately

## 5. Three layers of fallback

| Layer | Mechanism | Covers |
|---|---|---|
| 1 | **Local cache** | When a source is unreachable the core still starts and keeps using the old file at `path` (cache is never deleted). This layer absorbs almost every real-world "source is down" event |
| 2 | **Rule-set mirror** | Upstream renamed, archived or deleted — the mirror still has a copy |
| 3 | **Upstream duplicate** | New machine or cleared cache *and* the mirror is unreachable: the `*-upstream` rules take over |

Why layer 3 works: a Mihomo provider accepts only a single `url` — there is no native primary/backup. But a failed provider fetch does **not** stop the core from starting; that provider simply stays empty, its `RULE-SET` never matches, and evaluation falls through to the upstream rule placed right after it. While the mirror is healthy, that upstream rule is never reached.

Layer 3 deliberately points at `raw.githubusercontent.com`, a **different host** from the mirror's jsdelivr — so it still works if jsdelivr as a whole goes down, and it carries no CDN cache, meaning the freshest content. Downloads go through the `proxy` group, so reachability is not a concern.

## 6. Why not commit everything to the default branch

`reject.yaml` is about 6.4 MB and `direct.yaml` about 2.2 MB. Committing them weekly would grow git history by hundreds of MB per year. An orphan branch plus force push keeps history at exactly one commit.

## 7. License

Rule data belongs to its upstream authors; this repo redistributes it verbatim:

- `rules/loyalsoldier/*` — [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules), GPL-3.0
- `rules/blackmatrix7/openai.yaml` — [blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script), GPL-2.0
- `rules/metacubex/openai.yaml` — [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat), GPL-3.0

`Script.js` is original work by this repo's author, licensed GPL-3.0. See `NOTICE.md` for details.
