# 早报API接口集成说明

## 概述

本项目已成功集成 [Alapi.cn](https://v2.alapi.cn/api/zaobao) 的早报API接口，用于获取每日早报图片。

## API接口信息

- **接口地址**: `https://v2.alapi.cn/api/zaobao`
- **请求方式**: GET
- **返回格式**: 直接返回PNG图片
- **参数**:
  - `token`: API访问令牌
  - `format`: 返回格式（image）

## 配置说明

### 1. 环境变量配置

在项目根目录创建 `.env` 文件（如果不存在），添加以下配置：

```bash
# 早报API Token
ZAOBAO_TOKEN=your_zaobao_token_here
```

### 2. 获取API Token

1. 访问 [Alapi.cn](https://v2.alapi.cn/)
2. 注册账号并登录
3. 在控制台中找到早报API
4. 获取您的API Token
5. 将Token添加到环境变量中

### 3. 默认配置

如果未设置环境变量，系统将使用默认的演示Token（有限制）：
- 默认Token: `0hbyaty06lzwmdwdzynwqwljems0tx`

## 技术实现

### 核心文件

- **`app/composables/useNews.ts`**: 早报数据获取逻辑
- **`nuxt.config.ts`**: 运行时配置
- **`app/pages/news.vue`**: 早报展示页面

### 数据流程

1. **API调用**: 构建早报API请求URL
2. **CORS处理**: 使用图片代理服务解决跨域问题
3. **图片处理**: 通过代理服务获取可用的图片URL
4. **缓存机制**: 10分钟缓存，避免频繁请求
5. **错误处理**: 完善的错误处理和用户提示

### 数据结构

```typescript
interface ZaobaoData {
  imageUrl: string        // 可用的图片URL
  originalImageUrl: string // 原始API URL
  datatime: string        // 日期时间 (YYYY-MM-DD)
  title: string          // 标题
  description: string    // 描述
  source: string         // 来源
  category: string       // 分类
}
```

## 使用方法

### 在组件中使用

```vue
<template>
  <div v-if="zaobao">
    <img :src="zaobao.imageUrl" :alt="zaobao.title" />
    <h3>{{ zaobao.title }}</h3>
    <p>{{ zaobao.description }}</p>
  </div>
</template>

<script setup>
const { zaobao, zaobaoLoading, zaobaoError, fetchZaobao } = useNews()

// 获取早报数据
onMounted(() => {
  fetchZaobao()
})
</script>
```

### 手动刷新

```javascript
const { refreshZaobao } = useNews()

// 强制刷新早报（忽略缓存）
await refreshZaobao()
```

## 特性

- ✅ **直接图片返回**: 接口直接返回PNG图片，无需额外处理
- ✅ **CORS问题解决**: 使用图片代理服务解决跨域访问问题
- ✅ **安全Token管理**: Token通过环境变量管理，避免泄露
- ✅ **缓存机制**: 10分钟缓存，提升性能
- ✅ **错误处理**: 完善的错误处理和用户提示
- ✅ **类型安全**: 完整的TypeScript类型定义
- ✅ **响应式设计**: 支持移动端和桌面端

## 注意事项

1. **Token安全**: 请勿将API Token提交到代码仓库
2. **请求限制**: 免费版API可能有请求次数限制
3. **图片缓存**: 使用 `URL.createObjectURL()` 创建的URL需要手动释放
4. **网络超时**: 设置了6秒超时，避免长时间等待

## 故障排除

### 常见问题

1. **图片无法显示**
   - 检查网络连接
   - 验证API Token是否正确
   - 查看浏览器控制台错误信息

2. **CORS跨域错误**
   - 系统已自动使用图片代理服务解决
   - 如果仍有问题，检查代理服务是否可用
   - 错误信息：`Origin null is not allowed by Access-Control-Allow-Origin`

3. **请求超时**
   - 检查网络状况
   - 尝试刷新页面

4. **Token无效**
   - 确认Token是否正确
   - 检查Token是否过期

### 调试信息

在浏览器控制台中可以看到详细的调试信息：
- 早报数据获取过程
- 缓存使用情况
- 错误详情

## 更新日志

- **2025-01-XX**: 集成Alapi.cn早报API接口
- **2025-01-XX**: 添加环境变量支持
- **2025-01-XX**: 优化图片处理逻辑
- **2025-01-XX**: 完善错误处理机制
