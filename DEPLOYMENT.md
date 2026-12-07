# 发布博客

发布仓库：[luochenup/blog_vue](https://github.com/luochenup/blog_vue)，分支为 `main`。Vercel 会在该分支更新后自动构建和部署。

- Vercel 项目：<https://vercel.com/luochenups-projects/blog-vue>
- 当前线上地址：<https://blog-vue-phi.vercel.app/>

原自定义域名已过期，当前使用上述 Vercel 临时域名。

在项目根目录使用 Node.js 22 和 pnpm，先安装依赖，再选择检查或发布：

```sh
pnpm install --frozen-lockfile
pnpm run deploy --dry-run # 运行测试、刷新数据、构建并准备临时提交，不推送
pnpm run deploy           # 完成相同检查后，推送源码到发布仓库 main
```

发布脚本在临时克隆中保留发布仓库历史，不切换当前工作区分支，不强制推送。检查或构建失败时会停止发布；临时目录在结束后清理。

推送后打开 Vercel 项目，确认最新部署对应本次提交，且状态为 **Ready**，再访问线上地址检查页面及评论。Git 推送成功仅表示源码已更新，**Ready 才表示部署成功**。
