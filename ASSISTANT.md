# 博客 AI 小助手

博客右下角提供小落的浮窗入口，点击后再展开对话。它可以回答访客关于博客、文章和技术实践的问题。助手与博客共用主题变量，回复内容可以通过配置文件维护。

## 回复流程

助手会通过 SSE 流式返回状态和回答内容：先显示“正在思考”等状态，再逐段呈现答案。配置了 OpenAI API Key 时，流式问题优先交给 OpenAI；没有配置 Key 或模型暂时不可用时，才使用整理好的模板或 `fallback` 分段呈现。

模板适合保存稳定、可审核的博客事实和站内链接，并作为模型不可用时的安全兜底。API Key 只放在服务端运行时配置中，不要放进浏览器代码或提交到仓库。

目前内置 39 类常用问答，覆盖问候、能力与身份介绍、感谢与告别、闲聊、站内导航、订阅、评论、友链、反馈，以及 Java/JVM/数据库/OceanBase 入门。每次回答会给出相关的后续问题；配置 OpenAI 时，同一份公开问答也会作为模型的站点资料，减少联系方式和页面入口答错的情况。前端保持每两字约 85ms 的呈现节奏，不会一次显示完整回复。

## 配置文件

根目录的 `assistant.config.ts` 负责助手的公开内容和行为配置。后端会读取以下字段：

```ts
export default {
  enabled: true,
  name: '落尘助手',
  subtitle: '关于技术与博客，随时问我',
  welcome: '你好，我是落尘助手。你可以问我文章内容、技术实践或博客使用方式。',
  fallback: '这个问题我还没有整理好，你可以换一种问法，或直接查看文章列表。',
  suggestions: [
    '这个博客主要写什么？',
    '有没有 OceanBase 相关的文章？',
    '如何订阅博客更新？',
  ],
  templates: [
    {
      id: 'about-blog',
      question: '这个博客主要写什么？',
      keywords: ['博客', '主要写什么', '介绍'],
      answer: '这里主要记录 OceanBase、Java 后端、工程实践，以及一些生活随笔。',
      links: [{ label: '了解作者', to: '/about' }],
    },
  ],
}
```

字段说明：

- `enabled`：是否显示和启用助手。
- `name`、`subtitle`：助手标题和副标题。
- `welcome`：打开助手时展示的欢迎语。
- `fallback`：模板未命中且模型不可用时的兜底回复。
- `suggestions`：展示在输入框附近的快捷提问。
- `templates`：本地回复列表。每项需要 `id`、`question`、`keywords` 和 `answer`；`links` 可选，用于附加站内跳转链接，每个链接包含 `label` 和 `to`。
- 模板内的 `suggestions`：回答后展示的相关下一问，最多展示 3 条；应指向已有问答，避免点选后又无法回答。
- 模板内的 `matchMode: 'utterance'`：用于问候、感谢等简短交流，只匹配完整表达及少量称呼、语气词。“你好，怎么联系博主”会回答联系诉求，不会只回复问候。其他模板按完整问句和关键词匹配，优先匹配更具体的意图。

建议把可验证、长期稳定的内容放进模板，例如文章入口、订阅方式和联系信息。修改配置后重启开发服务器或重新部署即可生效。

## OpenAI 运行时配置

服务端通过 Nitro `runtimeConfig` 读取以下环境变量：

```bash
NUXT_ASSISTANT_API_KEY=
NUXT_ASSISTANT_BASE_URL=https://api.openai.com/v1
NUXT_ASSISTANT_MODEL=gpt-4.1-mini
```

变量只在服务端使用，不会放入 `runtimeConfig.public`，也不应写入前端配置。可以在本地复制 `.env.example` 为 `.env`，填入自己的值；生产部署时请在 Vercel、Netlify 或其他 Nitro/Serverless 平台的服务端环境变量中配置。

`NUXT_ASSISTANT_BASE_URL` 支持 OpenAI 兼容服务的 API 根地址，`NUXT_ASSISTANT_MODEL` 用于选择模型。项目只提供接入和兜底逻辑，不默认附带 API Key，也不代表真实接口已经配置或验证成功。

## 部署注意事项

问答接口需要 Nitro/Serverless 服务端。使用 `nuxt dev`、Node/Nitro 部署、Vercel Functions 或 Netlify Functions 时可以启用这一能力。纯静态托管不会运行 `/api/assistant`；当前前端在连接失败时会显示连接提示和兜底内容，需要另外部署接口才能使用完整问答。

部署前请确认：

- 生产环境的环境变量已在服务端配置，且没有把 Key 写进仓库或客户端代码。
- `NUXT_ASSISTANT_BASE_URL` 包含 API 根路径（默认是 `https://api.openai.com/v1`）。
- 模板答案不包含需要保密的内部信息；用户输入和模型响应都应按公开客服内容处理。
- 如果不希望调用模型，将 `NUXT_ASSISTANT_API_KEY` 留空，助手会继续使用模板和兜底回复。

## 话术设计参考

以下项目的 Star 数通过 GitHub REST API 于 **2026-12-08** 核实，后续会变化。这里借鉴对话组织方式；小落的中文回复、博客事实和示例均结合本站独立编写，没有整库导入第三方提示词，也没有增加运行时依赖。

| 项目 | 核实时 Star 数 | 许可证 | 本站采用的设计思路 |
| --- | ---: | --- | --- |
| [prompts.chat（原 Awesome ChatGPT Prompts）](https://github.com/f/prompts.chat) | 179,454（约 17.9 万） | 提示词数据 CC0 1.0；源码及站方内容 MIT，详见 [LICENSE](https://github.com/f/prompts.chat/blob/main/LICENSE) | 参考客服与 IT 支持角色的意图分类、友好表达和分步说明；基础寒暄、站内咨询、技术求助分别准备明确回复。 |
| [Prompt Engineering Guide](https://github.com/dair-ai/Prompt-Engineering-Guide) | 80,641（约 8.06 万） | [MIT](https://github.com/dair-ai/Prompt-Engineering-Guide/blob/main/LICENSE.md) | 用指令、已核实的博客上下文、用户问题和输出要求组织模型提示，使用简短问答示例约束回答方式。 |
| [LangGPT](https://github.com/langgptai/LangGPT) | 12,778（约 1.28 万） | [Apache-2.0](https://github.com/langgptai/LangGPT/blob/main/LICENSE)，以 LICENSE 文件为准 | 明确助手身份、目标、规则与回答流程；信息不足时先问一个具体问题，不编造站点能力或个人资料。 |

Star 数据来源：[prompts.chat](https://api.github.com/repos/f/prompts.chat)、[Prompt Engineering Guide](https://api.github.com/repos/dair-ai/Prompt-Engineering-Guide)、[LangGPT](https://api.github.com/repos/langgptai/LangGPT)。

这些项目包含的是提示词与设计方法，不是直接适配本站的现成客服知识库。后续新增话术时，应先确认站内事实和链接，再补齐常见问法、容易混淆的反例及后续提问。

