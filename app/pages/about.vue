<script setup lang="ts">
const appConfig = useAppConfig()
const blogConfig = useBlogConfig()
const layoutStore = useLayoutStore()

// 设置页面元数据
useHead({
  title: '我说 - ' + appConfig.title,
  meta: [
    { name: 'description', content: blogConfig.about.profile.join('') },
  ],
})

// 确保"我说"页面不显示右侧边栏
layoutStore.setAside([])

// 获取关于页配置
const aboutConfig = blogConfig.about


</script>

<template>
  <div class="about-page">


    <div class="about-content">
      <!-- 个人简介区域 -->
      <div class="profile-section">
        <div class="profile-header">
          <div class="avatar-container">
            <NuxtImg
              :src="aboutConfig.avatarImg"
              :alt="blogConfig.author.name"
              class="avatar"
            />
          </div>
          
          <div class="profile-info">
            <h2 class="profile-name">{{ blogConfig.author.name }}</h2>
            <div class="profile-tags">
              <span class="tag small">OceanBase</span>
              <span class="tag small">Java 后端</span>
              <span class="tag small">工程实践</span>
              <span class="tag small">生活随笔</span>
            </div>
            <div class="profile-bio">
              <p v-for="paragraph in aboutConfig.profile" :key="paragraph">{{ paragraph }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 博客动态 -->
      <div class="blog-dynamics">
        <div class="dynamics-grid">
          <div class="dynamics-card card">
            <div class="dynamics-icon">
              <Icon name="ph:rss-simple-bold" />
            </div>
            <div class="dynamics-content">
              <h4 class="dynamics-title">RSS订阅</h4>
              <p class="dynamics-desc">获取博客最新更新</p>
              <a href="/atom.xml" target="_blank" class="dynamics-link">
                订阅源 →
              </a>
            </div>
          </div>
          
          <div class="dynamics-card card">
            <div class="dynamics-icon">
              <Icon name="ph:files-bold" />
            </div>
            <div class="dynamics-content">
              <h4 class="dynamics-title">OPML导入</h4>
              <p class="dynamics-desc">支持RSS阅读器</p>
              <a href="/luochen.opml" target="_blank" class="dynamics-link">
                下载文件 →
              </a>
            </div>
          </div>
          
          <div class="dynamics-card card">
            <div class="dynamics-icon">
              <Icon name="ph:github-logo-bold" />
            </div>
            <div class="dynamics-content">
              <h4 class="dynamics-title">开源项目</h4>
              <p class="dynamics-desc">基于Nuxt 4构建</p>
              <a href="https://github.com/nuxt/nuxt" target="_blank" class="dynamics-link">
                查看源码 →
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- 技术征程 -->
      <div class="careers-section">
        <div class="careers-content">
          <div class="careers-list">
            <div
              v-for="(career, index) in aboutConfig.careers.list"
              :key="index"
              class="career-item"
              :style="{ '--career-color': career.color }"
            >
              {{ career.desc }}
            </div>
          </div>
          <div class="careers-image">
            <NuxtImg
              :src="aboutConfig.careers.img"
              :alt="aboutConfig.careers.title"
            />
          </div>
        </div>
      </div>












    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 内容保持稳定，页面根节点仍可参与路由过渡。 */
.about-content * {
  transform: none !important;
  transform-origin: center center;
}

/* 允许悬停效果 */
.about-content *:hover {
  transform: none !important;
}

.avatar:hover {
  transform: scale(1.05) !important;
}

.about-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
  transform-origin: center center;
  will-change: auto;
  backface-visibility: hidden;
  perspective: none;
  
  @media (max-width: 768px) {
    padding: 1rem 0.75rem;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
  }
}

.about-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  /* 确保内容区域稳定 */
  transform: none !important;
  transform-origin: center center;
  
  @media (max-width: 768px) {
    gap: 1.5rem;
  }
}

// 个人简介区域
.profile-section {
  padding: 1.5rem;
  background: linear-gradient(135deg, var(--c-bg-soft) 0%, var(--c-bg-mute) 100%);
  border-radius: 1.5rem;
  box-shadow: 0 6px 24px var(--ld-shadow);
  
  @media (max-width: 768px) {
    padding: 1rem;
    border-radius: 1rem;
  }
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }
}

.avatar-container {
  flex-shrink: 0;
  
  @media (max-width: 768px) {
    margin-bottom: 0.5rem;
  }
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  box-shadow: 0 6px 24px var(--ld-shadow);
  transition: transform 0.3s ease;
  
  @media (max-width: 768px) {
    width: 80px;
    height: 80px;
  }
  
  &:hover {
    transform: scale(1.05);
  }
}

.profile-info {
  flex: 1;
  min-width: 0;
  
  @media (max-width: 768px) {
    width: 100%;
  }
}

.profile-name {
  font-family: AlimamaFangYuanTi, "Noto Sans SC", sans-serif;
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--c-text);
  margin: 0 0 0.4rem 0;
  
  @media (max-width: 768px) {
    font-size: 1.5rem;
    margin: 0 0 0.3rem 0;
  }
}

.profile-title {
  font-size: 1rem;
  color: var(--c-text-2);
  margin: 0 0 0.8rem 0;
  font-weight: 500;
}

.profile-bio {
  font-size: 0.95rem;
  color: var(--c-text-2);
  line-height: 1.85;
  margin: 0;

  p {
    margin: 0;
  }

  p + p {
    margin-top: 0.75rem;
  }
  
  @media (max-width: 768px) {
    font-size: 0.9rem;
    line-height: 1.8;
    text-align: left;
    word-break: break-word;
    hyphens: auto;
  }
}

.profile-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  justify-content: flex-start;
  margin-bottom: 0.8rem;
  
  @media (max-width: 768px) {
    justify-content: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
  }
}

.tag {
  padding: 0.5rem 1rem;
  background: #357ef5;
  color: white;
  border-radius: 2rem;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s ease;
  cursor: pointer;
  user-select: none;
  
  &:hover {
    background: #2d6ae8;
    transform: translateY(-2px);
  }
  
  @media (max-width: 768px) {
    min-height: 2.5rem;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      transform: scale(0.95);
      background: #2d6ae8;
    }
  }
  
  &.small {
    padding: 0.3rem 0.8rem;
    font-size: 0.8rem;
    border-radius: 1.5rem;

    @media (max-width: 768px) {
      padding: 0.25rem 0.7rem;
      font-size: 0.75rem;
      border-radius: 1.2rem;
      min-height: 2rem;
    }
  }
}



// 博客动态
.blog-dynamics {
  padding: 1.5rem;
  background: var(--c-bg-soft);
  border-radius: 1rem;
  box-shadow: 0 3px 12px var(--ld-shadow);
  
  @media (max-width: 768px) {
    padding: 1rem;
    border-radius: 0.75rem;
  }
}

.dynamics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.dynamics-card {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  padding: 1.2rem;
  transition: all 0.3s ease;
  
  @media (max-width: 768px) {
    padding: 1rem;
    gap: 0.6rem;
  }
  
  &:hover {
    transform: translateY(-2px);
  }
}

.dynamics-icon {
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--c-accent) 0%, var(--c-primary-soft) 100%);
  border-radius: 0.8rem;
  color: white;
  font-size: 1.3rem;
}

.dynamics-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.dynamics-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--c-text);
  margin: 0;
}

.dynamics-desc {
  font-size: 0.9rem;
  color: var(--c-text-2);
  margin: 0;
  line-height: 1.4;
}

.dynamics-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  background: var(--c-bg-mute);
  color: var(--c-text);
  text-decoration: none;
  border-radius: 0.6rem;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.3s ease;
  width: fit-content;
  
  &:hover {
    background: var(--c-accent);
    color: white;
    transform: translateY(-1px);
  }
}

.section-tips {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  color: white;
  border-radius: 2rem;
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 1rem;
}

.section-title {
  font-family: AlimamaFangYuanTi, "Noto Sans SC", sans-serif;
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--c-text);
  margin-bottom: 1.5rem;
  line-height: 1.3;
}

.faith-words {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: center;
}

.faith-word {
  padding: 0.6rem 1.2rem;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
  border-radius: 1.5rem;
  font-weight: 500;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(79, 172, 254, 0.4);
  }
}

// 技术征程
.careers-section {
  padding: 1.5rem;
  background: linear-gradient(135deg, var(--c-bg-soft) 0%, var(--c-bg-mute) 100%);
  border-radius: 1rem;
  box-shadow: 0 4px 16px var(--ld-shadow);
  
  @media (max-width: 768px) {
    padding: 1rem;
    border-radius: 0.75rem;
  }
}

.careers-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.careers-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  align-items: center;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.careers-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.career-item {
  padding: 0.75rem 1.2rem;
  background: var(--c-bg-mute);
  border-radius: 0.75rem;
  color: var(--c-text);
  font-weight: 500;
  border-left: 4px solid var(--career-color);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateX(8px);
    background: var(--c-bg-soft);
  }
}

.careers-image {
  text-align: center;
  
  img {
    max-width: 100%;
    border-radius: 0.75rem;
    box-shadow: 0 4px 16px var(--ld-shadow);
  }
}












</style>

