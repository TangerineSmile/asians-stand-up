# 换成 asiansstandup.org 的步骤

June 已决定用 asiansstandup.org（2026-12-26），由她本人购买。按 GitHub 官方文档的顺序做，避免别人抢先占用。

## June 做（在电脑上）

1. **买好域名后，先在 GitHub 验证域名**：GitHub 右上角头像 → Settings → Pages（左边栏 Code and automation 下）→ Add a domain，填 `asiansstandup.org`。GitHub 会给一条 TXT 记录，加到域名商的 DNS 里，回来点 Verify。
2. **在仓库里填域名**：仓库 asians-stand-up → Settings → Pages → Custom domain 填 `asiansstandup.org`，点 Save。
3. **在域名商那里加 DNS 记录**，并删掉域名商默认加的记录（比如停放页的 A 记录）：

| 类型 | 主机名 | 值 |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | tangerinesmile.github.io |

   - www 指向 `tangerinesmile.github.io`，不带仓库名。
   - 不要加通配符记录（`*`）。
4. **等生效**（几分钟到 24 小时），回到 Settings → Pages 勾选 **Enforce HTTPS**（这个选项可能要等一天才出现）。
5. **告诉 Claude 域名已买好、已填好。**

## Claude 做

运行 `domain/switch_domain.py`：把所有页面、分享卡片、sitemap、robots 里的旧网址换成 `https://asiansstandup.org/`，把 CNAME 文件放进网站，重新生成后推送。旧网址 tangerinesmile.github.io/asians-stand-up 会自动跳到新域名。

来源：GitHub Docs《Managing a custom domain for your GitHub Pages site》，2026-12-26 核对。
