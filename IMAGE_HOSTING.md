# 图床接入

图片继续存放在 [luochenup/blog](https://github.com/luochenup/blog)，由现有 Vercel 部署提供静态文件。不复制图片，不新增对象存储。

- 源站：`https://blog-image-umber.vercel.app`
- 当前访问域名：见 `image-host.config.json` 的 `baseURL`。接入 CDN 前使用 Vercel 地址恢复图片。
- 旧域名 `luochenup.xyz` 已指向域名停放服务，不能继续用作图片链接。

## EdgeOne 控制台

先准备一个可以管理 DNS 的域名，建议使用 `img.你的域名`。`vercel.app` 的子域名只能作为源站，不能替代你自己可验证的加速域名。

1. 在 [腾讯云国内站 EdgeOne 控制台](https://console.cloud.tencent.com/edgeone) 确认免费套餐与接入区域。中国大陆节点通常要求加速域名完成备案；无备案时选择套餐实际允许的境外区域，国内访问效果需要实测。[官方兑换页面](https://edgeone.ai/zh/redemption) 将需要中国大陆加速的用户导向国内站，国际站的免费套餐宣传不能直接视作大陆节点权益。
2. 添加你持有的站点，优先选择 CNAME 接入（以账号实际开放方式为准）。只调整图片子域名，保留现有博客和邮箱记录。
3. 添加图片加速域名，源站类型选择域名，填写 `blog-image-umber.vercel.app`。回源协议使用 HTTPS，回源端口 443，**回源 Host 设置为 `blog-image-umber.vercel.app`**。避免把 CDN 自身域名填入源站，造成循环回源。
4. 按控制台指引完成域名所有权验证和 CNAME 记录；启用托管 HTTPS 证书并确认签发成功。
5. 为图片扩展名设置边缘缓存 30 天、浏览器缓存 1 天，保留查询参数用于版本更新。错误响应不做长时间缓存。文件同名覆盖后，需要刷新对应 CDN URL；优先用新文件名上传。
6. 确认 `https://img.你的域名/obs.webp` 返回图片后，在博客目录执行：

   ```bash
   pnpm images:cdn https://img.你的域名 --dry-run
   pnpm images:cdn https://img.你的域名
   ```

命令会先校验所有已引用图片的 HTTP 状态及图片类型，全部通过后才更新 `blog.config.ts`、Markdown 图片链接和 `image-host.config.json`，保留路径、查询参数及文件名。发布博客后生效。

本图床域名不加入 `blog.config.ts` 的 `imageDomains`，让 Nuxt Image 直接使用 CDN 地址，避免经博客的 Vercel 图片优化服务二次转发。第三方图片的既有处理方式由原配置控制。

## 回退

```bash
pnpm images:cdn https://blog-image-umber.vercel.app
```

新图片仍按原方式提交至 `luochenup/blog`。Vercel 部署完成后，使用当前 `baseURL` 拼接相同文件路径。

CDN 免费不等于源站无限额，源站仍受 Vercel 套餐额度约束。是否已启用中国大陆节点、实际缓存命中情况与访问延迟，需要在账号和国内网络中确认；本地改好链接不代表 EdgeOne 已上线。
