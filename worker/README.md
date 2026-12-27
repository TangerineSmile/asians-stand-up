# 网站后台：怎么部署

一个 Cloudflare Worker（`site.js`）管四件事：AI 问答、投稿、讨论、落子总数。审核台也在里面（`/admin`）。

## 部署（网页上做，不用装软件）

1. 登录 dash.cloudflare.com，进 Workers & Pages，打开 `asu-chat-proxy`。
2. Storage & Databases 里新建一个 D1 数据库，名字 `asu-site`。表不用建，程序第一次运行会自己建。
3. 回到 Worker 的 Settings，加三样：
   - Workers AI 绑定，名字 `AI`
   - D1 绑定，名字 `DB`，选 `asu-site`
   - Secret，名字 `ADMIN_KEY`，至少 20 个字符。由 June 自己填、自己保管，不写进任何文件。
4. Edit code，把 `site.js` 整个贴进去，Deploy。
5. 打开 `https://asu-chat-proxy.zhouzongju.workers.dev/admin`，用刚才的密钥登录，能看到空的审核台就对了。

## 上线前要过的几关

- 用真模型问 20 句：危险的话要在网页里就拦住，问能不能告要说由律师判断，资料里没有的要说没有。
- 用手机投一篇稿，审核台能看见，没审过的不公开。
- 都过了，再改网站两行并发布：`assets/api.js` 的 `SITE_API`，`assets/chatbot.js` 的 `RELAY`，都填 Worker 网址。
- 同时改“关于”里的隐私说明：AI 问题会发给 Cloudflare 处理；为了防灌水，会存一个认不出人的编号，大约十分钟后删掉。

## 花多少钱

AI 每天最多回答 600 次（`DAILY`），每人每分钟 6 次（`MINUTE`）。Cloudflare 每天有 10,000 neurons 的免费额度，用完就退回只查资料。要放宽，先问 June。

## 出了问题先关

把 `RELAY` 改回空字符串再发布，网站就退回只查本站资料，别的都不受影响。
