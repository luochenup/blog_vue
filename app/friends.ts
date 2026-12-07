import type { FeedGroup } from '~/types/feed'
import { getGhAvatar } from './utils/img'

export default [
{
	name: '网上邻居',
	desc: '连接虚拟与现实的节点，随时上线，随时相遇。',
	entries: [
		
	{
		author: '纸鹿本鹿',
		desc: '纸鹿至麓不知路，支炉制露不止漉',
		link: 'https://blog.zhilu.site/',
		feed: 'https://blog.zhilu.site/atom.xml',
		icon: 'https://unavatar.webp.se/github/L33Z22L11?w=240',
		avatar: 'https://unavatar.webp.se/github/L33Z22L11?w=240',
		archs: ['Nuxt', 'Vercel'],
		date: '2025-08-27',
	},
	{
		author: '梦爱吃鱼',
		desc: '不负心灵，不负今生。',
		link: 'https://blog.bsgun.cn/',
		feed: 'https://blog.bsgun.cn/atom.xml',
		icon: 'https://oss-cdn.bsgun.cn/logo/avatar.256.png',
		avatar: 'https://oss-cdn.bsgun.cn/logo/avatar.256.png',
		archs: ['Nuxt', 'Vercel'],
		date: '2025-08-27',
	},
	{
		author: '张洪Heo',
		desc: '分享设计与科技生活',
		link: 'https://blog.zhheo.com/',
		feed: 'https://blog.zhheo.com/atom.xml',
		icon: 'https://blog.zhheo.com/img/favicon4.0.webp',
		avatar: 'https://bu.dusays.com/2022/12/28/63ac2812183aa.png',
		archs: ['Hexo', '国内 CDN'],
		date: '2024-02-02',
		comment: '知名博主，其博客设计风格被众多人借鉴。',
	},
	{
        author: 'kzhik',
        desc: '分享设计与科技生活',
        link: ' https://www.kzhik.cn/',
        feed: 'https://www.kzhik.cn/resources/rss.xml',
        icon: ' https://www.kzhik.cn/avatar.webp',
        avatar: 'https://www.kzhik.cn/avatar.webp',
        archs: ['Nuxt','服务器'],
        date: '2025-09-03',
        comment: '博主的设计风格超炫酷。',
    },
	{
        author: '落憾_EnLtLH',
        desc: '落人间，破三弦，忆李仙',
        link: ' https://blog.enltlh.me/',
        feed: 'https://www.kzhik.cn/resources/rss.xml',
        icon: 'https://cdn2.enltlh.me/pichub/1/2025/2231d2da22a739df.jpg',
        avatar: 'https://cdn2.enltlh.me/pichub/1/2025/2231d2da22a739df.jpg',
		archs: ['Nuxt', 'Vercel'],
        date: '2025-09-07',
    },
],
}] satisfies FeedGroup[]
