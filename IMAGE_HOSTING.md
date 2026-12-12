# 博客与图床域名

图片继续存放在 [luochenup/blog](https://github.com/luochenup/blog)，由 Vercel `blog-image` 项目发布；博客源码仍由 [luochenup/blog_vue](https://github.com/luochenup/blog_vue) 的 `main` 分支触发 Vercel `blog-vue` 部署。不迁移图片，不新增对象存储。

| 用途 | 对外地址 | Vercel 备用地址 |
| --- | --- | --- |
| 博客 | https://luochenup.cn | https://blog-vue-phi.vercel.app |
| 图床 | https://img.luochenup.top | https://blog-image-umber.vercel.app |

## DNS 与 HTTPS

博客域名 `luochenup.cn` 在阿里云管理，使用 `dns15.hichina.com`、`dns16.hichina.com`。博客接入 Vercel `blog-vue` 项目，`www.luochenup.cn` 以 308 跳转到 `https://luochenup.cn`。

| 主机记录 | 类型 | 目标 | TTL |
| --- | --- | --- | --- |
| @ | A | 216.198.79.1 | 10 分钟 |
| www | CNAME | 1d54397e274216db.vercel-dns-017.com | 10 分钟 |

图床域名 `img.luochenup.top` 继续在 Spaceship 管理，使用 `launch1.spaceship.net`、`launch2.spaceship.net`，接入独立 Vercel `blog-image` 项目。

| 主机记录 | 类型 | 目标 | TTL |
| --- | --- | --- | --- |
| img | CNAME | 5500cf665561c9c6.vercel-dns-017.com | 30 分钟 |

HTTPS 证书由 Vercel 自动管理，变更后需在对应项目的 Domains 页面检查状态。Vercel 如提示调整记录，以该项目页面给出的目标为准。不要把另一项目的 CNAME 目标互换。

当前使用 Vercel 自带的 CDN，没有另购 CDN 套餐，也没有启用 EdgeOne。自定义域名本身不代表已获得中国大陆节点或改善了国内访问速度，需在实际国内网络中验证。

## 图片上传与链接

继续按原方式将图片提交到 `luochenup/blog`，Vercel 部署完成后，使用 `https://img.luochenup.top/原文件路径`。例如：

```text
https://img.luochenup.top/obs.webp
```

`image-host.config.json` 中的 `origin` 保留 Vercel 备用域名，`baseURL` 已切换为 `https://img.luochenup.top`。博客配置和文章的 40 处图片链接已切换，39 个不同的图片地址均已通过 HTTP 状态及图片类型校验。旧域名 `luochenup.xyz` 已失效，不再使用。

图床域名不加入 `blog.config.ts` 的 `imageDomains`，Nuxt Image 直接使用图床地址，避免图片经博客项目二次转发。

后续更换域名可以执行：

```bash
pnpm images:cdn https://img.你的域名 --dry-run
pnpm images:cdn https://img.你的域名
```

命令会先校验所有已引用图片，全部通过后才更新配置和文章，保留路径、查询参数及文件名。

## EdgeOne 后续可选方案

2026-12-11 核对的 [EdgeOne 免费套餐服务协议](https://cloud.tencent.com/document/product/1552/118985) 明确限制高比例图片等媒体文件分发，不适合把本项目作为纯图床接入免费套餐，因此未开通。

[套餐对比](https://cloud.tencent.com/document/product/1552/94165) 显示，支持媒体文件的个人版常规价格为 29.9 元/月，含 50 GB 计费流量与 300 万次请求；购买页当日展示首月 9.9 元优惠。价格及优惠以结算时为准。不同区域消耗流量的倍率不同，超额可能产生额外费用。付费接入与购买须另行确认。

如果将来开通支持图床的套餐，可以保持现有图片和 GitHub 上传方式，配置 `img.luochenup.top` 加速，源站填写 `blog-image-umber.vercel.app`、HTTPS 443，回源 Host 同样填写 `blog-image-umber.vercel.app`。完成域名验证和证书签发后，按 EdgeOne 提供的目标修改 `img` 的 CNAME 即可。不要将加速域名本身作为源站，以免循环回源。是否可用中国大陆节点仍取决于域名备案、套餐与接入区域要求。

## 回退

仅撤回博客中的图片自定义域名链接：

```bash
pnpm images:cdn https://blog-image-umber.vercel.app
```

然后发布博客。若未来接入 EdgeOne 后需要退回 Vercel，将 `img` 的 CNAME 恢复为上表目标。Vercel 的流量和请求仍受现有套餐额度约束。
