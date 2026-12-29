// Clash Verge Rev（电脑）/ FlClash（手机）通用扩展脚本（main(config)）
// 优化点：本机 DNS 被污染、IPv6 不可用、境外 DoH 直连不稳、YouTube 未命中 google 规则集
// 注意：必须同时开启 TUN/VPN 让系统 DNS 走内核，否则脚本里的 DNS 不生效
//
// 手机 FlClash 差异说明：
// - applications 规则集（PROCESS-NAME）依赖客户端是否实现进程匹配，未实现时匹配不到、直接跳过，留着无害
// - listen 用 127.0.0.1 即可（TUN/VPN 劫持 DNS 走内核，不需要对外暴露）
// - IPv6 若手机网络正常，可把 ipv6 改成 true；当前仍按"防污染/防泄漏"保持 false

// 国内DNS服务器（用于直连域名、引导解析、代理节点域名）
const domesticNameservers = [
  "https://dns.alidns.com/dns-query", // 阿里云公共DNS
  "https://doh.pub/dns-query", // 腾讯DNSPod
  "https://doh.360.cn/dns-query" // 360安全DNS
];

// 国外DNS服务器
const foreignNameservers = [
  "https://1.1.1.1/dns-query", // Cloudflare(主)
  "https://1.0.0.1/dns-query", // Cloudflare(备)
  "https://8.8.8.8/dns-query", // Google(主)
  "https://8.8.4.4/dns-query" // Google(备)
];

// DNS配置
const dnsConfig = {
  "enable": true,
  "listen": "127.0.0.1:1053", // 修: 原 0.0.0.0:1053 会暴露到局域网，只服务本机用回环即可
  "ipv6": false,
  "use-system-hosts": false,
  "cache-algorithm": "arc",
  "enhanced-mode": "fake-ip",
  "fake-ip-range": "198.18.0.1/16",
  "fake-ip-filter": [
    "+.lan", "+.local",
    "+.msftconnecttest.com", "+.msftncsi.com",
    "localhost.ptlogin2.qq.com", "localhost.sec.qq.com",
    "localhost.work.weixin.qq.com",
    "geosite:private",
    "geosite:cn"
  ],
  "respect-rules": true,
  "default-nameserver": ["223.5.5.5", "119.29.29.29"],
  "nameserver": foreignNameservers,
  "direct-nameserver": domesticNameservers,
  "proxy-server-nameserver": domesticNameservers,
  "nameserver-policy": {
    // 内网域名（.lan / .local / home.arpa 等）交给路由器 DNS 解析。
    // 原来是丢给国内公共 DoH 的，那些服务器解析不了内网域名，会 NXDOMAIN。
    //
    // ⚠️ 请把这一段换成你自己路由器的地址。
    //    下面预填了几个最常见的默认网关，覆盖大多数家用路由器；
    //    你的不在其中就自己加一个（多个会并发查询、取最快应答，填错不报错，
    //    只是那个 IP 没响应而已，不影响正确的那个）。
    //    完全不知道该填什么：Windows 里执行 ipconfig，看「默认网关」那一行。
    "geosite:private": [
      "192.168.1.1",   // 最常见
      "192.168.0.1",   // 常见
      "192.168.31.1",  // 小米 / Redmi
      "192.168.3.1",   // 华为 / 荣耀
      "192.168.50.1",  // 华硕
      "10.0.0.1"       // OpenWrt / iStoreOS 常见
    ],
    "geosite:cn,geolocation-cn": domesticNameservers,
    "geosite:google,youtube,telegram,gfw,geolocation-!cn": foreignNameservers
  }
};

// 规则集来源：自建镜像（GitHub Actions 每周从上游同步），防上游改名/归档/删库
// 仓库 https://github.com/qiukela4-rgb/clash-rules-mirror （数据在 dist 分支）
// 镜像万一挂了，把下面的 @dist 换回上游即可：
//   loyalsoldier: https://fastly.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/<name>.txt
//   openai:       https://fastly.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/OpenAI/OpenAI.yaml
// 规则集通用配置
const ruleProviderCommon = {
  "type": "http",
  "format": "yaml",
  "interval": 86400,
  "proxy": "节点选择"
};

// 规则集配置
const ruleProviders = {
  "reject": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/reject.yaml", "path": "./ruleset/loyalsoldier/reject.yaml" },
  "icloud": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/icloud.yaml", "path": "./ruleset/loyalsoldier/icloud.yaml" },
  "apple": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/apple.yaml", "path": "./ruleset/loyalsoldier/apple.yaml" },
  "google": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/google.yaml", "path": "./ruleset/loyalsoldier/google.yaml" },
  "proxy": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/proxy.yaml", "path": "./ruleset/loyalsoldier/proxy.yaml" },
  "direct": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/direct.yaml", "path": "./ruleset/loyalsoldier/direct.yaml" },
  "private": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/private.yaml", "path": "./ruleset/loyalsoldier/private.yaml" },
  "gfw": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/gfw.yaml", "path": "./ruleset/loyalsoldier/gfw.yaml" },
  "tld-not-cn": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/tld-not-cn.yaml", "path": "./ruleset/loyalsoldier/tld-not-cn.yaml" },
  "telegramcidr": { ...ruleProviderCommon, "behavior": "ipcidr", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/telegramcidr.yaml", "path": "./ruleset/loyalsoldier/telegramcidr.yaml" },
  "cncidr": { ...ruleProviderCommon, "behavior": "ipcidr", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/cncidr.yaml", "path": "./ruleset/loyalsoldier/cncidr.yaml" },
  "lancidr": { ...ruleProviderCommon, "behavior": "ipcidr", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/lancidr.yaml", "path": "./ruleset/loyalsoldier/lancidr.yaml" },
  "applications": { ...ruleProviderCommon, "behavior": "classical", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/loyalsoldier/applications.yaml", "path": "./ruleset/loyalsoldier/applications.yaml" },
  "openai": { ...ruleProviderCommon, "behavior": "classical", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/blackmatrix7/openai.yaml", "path": "./ruleset/blackmatrix7/openai.yaml" },
  // blackmatrix7 已归档（2025-06 停更），补一份 MetaCubeX 的活跃版本，两条规则取并集
  "openai-mcx": { ...ruleProviderCommon, "behavior": "domain", "url": "https://fastly.jsdelivr.net/gh/qiukela4-rgb/clash-rules-mirror@dist/rules/metacubex/openai.yaml", "path": "./ruleset/metacubex/openai.yaml" },

  // --- 上游兜底（镜像优先）---
  // Mihomo 的 provider 只支持单个 url，没有原生主备。
  // 这里给体量大的 5 个规则集各配一份上游副本，规则里紧跟在镜像规则之后：
  // 镜像 provider 拿不到内容时（换机/清缓存且镜像拉不到）该 provider 为空、规则不匹配，
  // 于是落到下面这条上游规则；镜像正常时这条永远走不到，等于不生效。
  // 刻意用 raw.githubusercontent（与镜像的 jsdelivr 不同主机）：
  // jsdelivr 整体不可用时能救场，且 raw 无 CDN 缓存、内容最新。下载走 proxy 组，所以可达。
  "reject-upstream": { ...ruleProviderCommon, "behavior": "domain", "url": "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/reject.txt", "path": "./ruleset/upstream/reject.yaml" },
  "direct-upstream": { ...ruleProviderCommon, "behavior": "domain", "url": "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/direct.txt", "path": "./ruleset/upstream/direct.yaml" },
  "proxy-upstream": { ...ruleProviderCommon, "behavior": "domain", "url": "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/proxy.txt", "path": "./ruleset/upstream/proxy.yaml" },
  "gfw-upstream": { ...ruleProviderCommon, "behavior": "domain", "url": "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/gfw.txt", "path": "./ruleset/upstream/gfw.yaml" },
  "google-upstream": { ...ruleProviderCommon, "behavior": "domain", "url": "https://raw.githubusercontent.com/Loyalsoldier/clash-rules/release/google.txt", "path": "./ruleset/upstream/google.yaml" }
};

// 规则
const rules = [
  // 自定义规则
  // B 站直连：走代理时视频分片易下载失败（播放器报 4004 [Dash] downloadError）
  "DOMAIN-SUFFIX,bilibili.com,全局直连",
  "DOMAIN-SUFFIX,bilivideo.com,全局直连",
  "DOMAIN-SUFFIX,bilivideo.cn,全局直连",
  "DOMAIN-SUFFIX,hdslb.com,全局直连",
  "DOMAIN-SUFFIX,biliimg.com,全局直连",
  "DOMAIN-SUFFIX,biliapi.net,全局直连",
  "DOMAIN-SUFFIX,biliapi.com,全局直连",
  "DOMAIN-SUFFIX,b23.tv,全局直连",
  "DOMAIN-SUFFIX,googleapis.cn,节点选择",
  "DOMAIN-SUFFIX,gstatic.com,节点选择",
  "DOMAIN-SUFFIX,xn--ngstr-lra8j.com,节点选择",
  "DOMAIN-SUFFIX,github.io,节点选择",
  "DOMAIN,v2rayse.com,节点选择",

  // 规则集引用
  "RULE-SET,openai,ChatGPT",
  "RULE-SET,openai-mcx,ChatGPT",
  "RULE-SET,applications,全局直连",
  "RULE-SET,private,全局直连",
  "RULE-SET,reject,广告过滤",
  "RULE-SET,reject-upstream,广告过滤",   // 兜底：镜像为空时才生效
  "RULE-SET,icloud,苹果服务",   // 修: 原为「微软服务」，icloud 是苹果域名集
  "RULE-SET,apple,苹果服务",
  "RULE-SET,google,谷歌服务",
  "RULE-SET,google-upstream,谷歌服务",   // 兜底：镜像为空时才生效
  "DOMAIN-SUFFIX,youtube.com,国外媒体",
  "DOMAIN-SUFFIX,youtu.be,国外媒体",
  "DOMAIN-SUFFIX,googlevideo.com,国外媒体",
  "DOMAIN-SUFFIX,ytimg.com,国外媒体",
  "DOMAIN-SUFFIX,ggpht.com,国外媒体",
  "DOMAIN-SUFFIX,youtube-nocookie.com,国外媒体",
  "RULE-SET,proxy,节点选择",
  "RULE-SET,proxy-upstream,节点选择",   // 兜底：镜像为空时才生效
  "RULE-SET,gfw,节点选择",
  "RULE-SET,gfw-upstream,节点选择",     // 兜底：镜像为空时才生效
  "RULE-SET,direct,全局直连",   // 修: 移到 tld-not-cn 之前，避免 direct.txt 里 .io/.jp/.uk 等域名被抢走代理
  "RULE-SET,direct-upstream,全局直连",   // 兜底：镜像为空时才生效
  "RULE-SET,tld-not-cn,节点选择",
  "RULE-SET,lancidr,全局直连,no-resolve",
  "RULE-SET,cncidr,全局直连,no-resolve",
  "RULE-SET,telegramcidr,电报消息,no-resolve",

  // STUN 探测走代理（必须在 MATCH 之前，否则永远匹配不到）
  "DOMAIN-SUFFIX,stun.l.google.com,节点选择",
  "DOMAIN-SUFFIX,stun1.l.google.com,节点选择",
  "DOMAIN-SUFFIX,stun.cloudflare.com,节点选择",
  "DOMAIN-KEYWORD,stun,节点选择",

  // 兜底规则：fake-ip 模式下目标 IP 是 198.18.x.x，no-resolve 时 GEOIP,CN 只对真实 IP 连接生效
  "GEOIP,CN,全局直连,no-resolve",
  "MATCH,故障兜底"
];

// 代理组通用配置
const groupBaseOption = {
  "interval": 300,
  "timeout": 3000,
  "url": "https://www.google.com/generate_204",
  "lazy": true,
  "max-failed-times": 3,
  "hidden": false
};

// 程序入口
function main(config) {
  const proxyCount = config?.proxies?.length ?? 0;
  const proxyProviderCount = typeof config?.["proxy-providers"] === "object" ? Object.keys(config["proxy-providers"]).length : 0;
  if (proxyCount === 0 && proxyProviderCount === 0) {
    throw new Error("配置文件中未找到任何代理");
  }

  config["ipv6"] = false;
  config["dns"] = dnsConfig;

  config["proxy-groups"] = [
    {
      ...groupBaseOption,
      "name": "节点选择",
      "type": "select",
      "proxies": ["延迟选优", "故障转移", "负载均衡(散列)", "负载均衡(轮询)"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/adjust.svg"
    },
    {
      ...groupBaseOption,
      "name": "延迟选优",
      "type": "url-test",
      "tolerance": 100,
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/speed.svg"
    },
    {
      ...groupBaseOption,
      "name": "故障转移",
      "type": "fallback",
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/ambulance.svg"
    },
    {
      ...groupBaseOption,
      "name": "负载均衡(散列)",
      "type": "load-balance",
      "strategy": "consistent-hashing",
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/merry_go.svg"
    },
    {
      ...groupBaseOption,
      "name": "负载均衡(轮询)",
      "type": "load-balance",
      "strategy": "round-robin",
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/balance.svg"
    },
    {
      ...groupBaseOption,
      "name": "谷歌服务",
      "type": "select",
      "proxies": ["节点选择", "延迟选优", "故障转移", "负载均衡(散列)", "负载均衡(轮询)", "全局直连"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/google.svg"
    },
    {
      ...groupBaseOption,
      "name": "国外媒体",
      "type": "select",
      "proxies": ["节点选择", "延迟选优", "故障转移", "负载均衡(散列)", "负载均衡(轮询)", "全局直连"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/youtube.svg"
    },
    {
      ...groupBaseOption,
      "name": "电报消息",
      "type": "select",
      "proxies": ["节点选择", "延迟选优", "故障转移", "负载均衡(散列)", "负载均衡(轮询)", "全局直连"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/telegram.svg"
    },
    {
      ...groupBaseOption,
      "name": "ChatGPT",
      "type": "select",
      "proxies": ["节点选择", "延迟选优", "全局直连"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/chatgpt.svg"
    },
    {
      ...groupBaseOption,
      "name": "微软服务",
      "type": "select",
      "proxies": ["全局直连", "节点选择", "延迟选优", "故障转移", "负载均衡(散列)", "负载均衡(轮询)"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/microsoft.svg"
    },
    {
      ...groupBaseOption,
      "name": "苹果服务",
      "type": "select",
      "proxies": ["节点选择", "延迟选优", "故障转移", "负载均衡(散列)", "负载均衡(轮询)", "全局直连"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/apple.svg"
    },
    {
      ...groupBaseOption,
      "name": "广告过滤",
      "type": "select",
      "proxies": ["REJECT", "DIRECT"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/bug.svg"
    },
    {
      ...groupBaseOption,
      "name": "全局直连",
      "type": "select",
      "proxies": ["DIRECT", "节点选择", "延迟选优", "故障转移", "负载均衡(散列)", "负载均衡(轮询)"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/link.svg"
    },
    {
      ...groupBaseOption,
      "name": "全局拦截",
      "type": "select",
      "proxies": ["REJECT", "DIRECT"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/block.svg"
    },
    {
      ...groupBaseOption,
      "name": "故障兜底",
      "type": "select",
      "proxies": ["节点选择", "全局直连"],
      "icon": "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/first-aid.svg"
    }
  ];

  config["rule-providers"] = ruleProviders;
  config["rules"] = rules;

  return config;
}