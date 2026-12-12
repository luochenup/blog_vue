# 发布博客

发布仓库：[luochenup/blog_vue](https://github.com/luochenup/blog_vue)，分支为 `main`。Vercel 会在该分支更新后自动构建和部署。

- Vercel 项目：<https://vercel.com/luochenups-projects/luochenup-blog>
- 当前线上地址：<https://luochenup.cn/>
- Vercel 备用地址：<https://luochenup-blog.vercel.app/>

博客主域名为 `luochenup.cn`；站点地址、作者主页、订阅源与 SEO 元数据统一使用该域名，`www.luochenup.cn` 在 Vercel 以 308 跳转到根域名。图床使用 `img.luochenup.top`，见 [IMAGE_HOSTING.md](./IMAGE_HOSTING.md)。

`luochenup.cn` 在阿里云管理，权威 DNS 为 `dns15.hichina.com` 和 `dns16.hichina.com`：

| 主机记录 | 类型 | 记录值 | TTL |
| --- | --- | --- | --- |
| @ | A | 216.198.79.1 | 10 分钟 |
| www | CNAME | 1d54397e274216db.vercel-dns-017.com | 10 分钟 |

以上两个域名接入 Vercel `luochenup-blog` 项目，由 Vercel 管理 HTTPS。变更后需确认 Domains 状态、证书和跳转，DNS 目标以该项目当前页面为准。

在项目根目录使用 Node.js 22 和 pnpm，先安装依赖，再选择检查或发布：

项目在 `package.json` 的 `engines.node` 中声明 Node.js 22，Vercel 据此选择构建运行时。不要在 `.npmrc` 中设置 `use-node-version`，Vercel 会拒绝该配置。本地可通过 `.nvmrc` 切换到 Node.js 22.22.0；`pnpm dev` 会显式使用该版本，发布脚本也会选择已安装的 Node 22，避免 SQLite 原生模块不兼容。开发地址为 `http://localhost:3000/`。

同一目录只运行一个开发服务。如果提示 3000 端口已占用，应复用现有服务，或先在原终端停止后再启动；两个实例即使使用不同端口，也会同时写入 `.nuxt`，导致热更新报 500、`worker exited` 或缓存文件缺失。遇到这些错误，先停止重复实例，再重新启动；仍有文件缺失时，在服务全部停止后清理 `.nuxt` 缓存。运行生产构建或 `nuxt prepare` 前也要先停止开发服务。

```sh
pnpm install --frozen-lockfile
pnpm run deploy --dry-run # 运行测试、刷新数据、构建并准备临时提交，不推送
pnpm run deploy           # 完成相同检查后，推送源码到发布仓库 main
```

发布脚本在临时克隆中保留发布仓库历史，不切换当前工作区分支，不强制推送。检查或构建失败时会停止发布；临时目录在结束后清理。

推送后打开 Vercel 项目，确认最新部署对应本次提交，且状态为 **Ready**，再访问线上地址检查页面及评论。Git 推送成功仅表示源码已更新，**Ready 才表示部署成功**。
