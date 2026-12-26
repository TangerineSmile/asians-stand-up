# 自定义域名设置（例如 asiansstandup.org）

按 GitHub 官方文档的顺序做，避免别人抢先占用你的子域名。

1. **先在 GitHub 验证域名**：GitHub 头像 → Settings → Pages → Add a domain，填 `asiansstandup.org`，按提示在域名商那里加一条 TXT 记录，回来点 Verify。
2. **在仓库里填域名**：仓库 Settings → Pages → Custom domain 填 `asiansstandup.org`，点 Save。GitHub 会自动在仓库里加一个 CNAME 文件。
3. **在域名商那里加 DNS 记录**：
   - A 记录，主机名 `@`：185.199.108.153、185.199.109.153、185.199.110.153、185.199.111.153（四条）
   - AAAA 记录，主机名 `@`：2606:50c0:8000::153、2606:50c0:8001::153、2606:50c0:8002::153、2606:50c0:8003::153（四条）
   - CNAME 记录，主机名 `www`：`tangerinesmile.github.io`（不带仓库名）
   - 不要加通配符记录（`*`）。
4. **等 DNS 生效**（几分钟到 24 小时），回到 Settings → Pages，勾选 **Enforce HTTPS**。
5. **告诉 Claude**：把网站里写死的网址（分享卡片、sitemap、robots）从 `https://tangerinesmile.github.io/asians-stand-up/` 换成 `https://asiansstandup.org/`。

来源：GitHub Docs《Managing a custom domain for your GitHub Pages site》。
