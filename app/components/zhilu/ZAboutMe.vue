<script setup lang="ts">
const appConfig = useAppConfig()
const blogConfig = useBlogConfig()

// 自我介绍数据
const aboutMe = {
  name: blogConfig.author.name,
  avatar: blogConfig.author.avatar || appConfig.header.logo,
  bio: blogConfig.author.bio || '热爱技术，热爱生活',
  tags: ['开发者', '博主', '学习者'],
  social: [
    { icon: 'ph:github-logo-bold', text: 'GitHub', url: 'https://github.com/luochenup' },
    { icon: 'ri:qq-line', text: 'QQ', url: 'tencent://AddContact/?fromId=50&fromSubId=1&subcmd=all&uin=969488647' },
    { icon: 'ph:envelope-simple-bold', text: 'Email', url: `mailto:${blogConfig.author.email}` },
  ]
}
</script>

<template>
  <div class="about-me">
    <div class="avatar-section">
      <NuxtImg
        :src="aboutMe.avatar"
        class="avatar"
        :alt="aboutMe.name"
      />
      <div class="name">{{ aboutMe.name }}</div>
      <div class="bio">{{ aboutMe.bio }}</div>
    </div>
    
    <div class="tags-section">
      <span
        v-for="(tag, index) in aboutMe.tags"
        :key="index"
        class="tag"
      >
        {{ tag }}
      </span>
    </div>
    
    <div class="social-section">
      <a
        v-for="(social, index) in aboutMe.social"
        :key="index"
        :href="social.url"
        :title="social.text"
        target="_blank"
        rel="noopener nofollow"
        class="social-link"
      >
        <Icon :name="social.icon" />
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.about-me {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  text-align: center;
  color: var(--c-text);
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.avatar {
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  box-shadow: 0 4px 12px var(--ld-shadow);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: scale(1.05);
  }
}

.name {
  font-family: AlimamaFangYuanTi, "Noto Sans SC", sans-serif;
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--c-text);
}

.bio {
  font-size: 0.9rem;
  color: var(--c-text-2);
  line-height: 1.4;
}

.tags-section {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.tag {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  background-color: var(--c-bg-soft);
  color: var(--c-text-2);
  font-size: 0.8rem;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: var(--c-bg-mute);
    color: var(--c-text);
  }
}

.social-section {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background-color: var(--c-bg-soft);
  color: var(--c-text-2);
  transition: all 0.2s ease;
  
  &:hover {
    background-color: var(--c-bg-mute);
    color: var(--c-text);
    transform: translateY(-2px);
  }
  
  .iconify {
    font-size: 1.2rem;
  }
}
</style>
