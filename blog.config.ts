import type { NitroConfig } from 'nitropack'
import type { FeedEntry } from './app/types/feed'
import redirectList from './redirects.json'

export { zhCN as dateLocale } from 'date-fns/locale/zh-CN'

// 存储 nuxt.config 和 app.config 共用的配置
// 此处为启动时需要的配置，启动后可变配置位于 app/app.config.ts
const blogConfig = {
	title: '落尘up',
	subtitle: '愿你我都做,生活的高手。',
	// 长 description 利好于 SEO
	description: '我是落尘up，一名 OceanBase 技术工程师，也会写点 Java 后端代码。平时喜欢折腾各种技术，有时候写总结，有时候纯粹摸鱼闲聊。这个博客就是我生活和工作的记录本，既有数据库和后端的实用经验，也有一些胡思乱想的小感悟。折腾不止，摸鱼不断，希望在这里能和你一起分享成长，也顺便交到更多朋友。',
	author: {
		name: '落尘up',
		avatar: '/img/avatar.png',
		email: '969488647@qq.com',
		homepage: 'https://blog-vue-phi.vercel.app/',
		bio: 'OceanBase技术工程师，热爱技术分享和生活记录',
	},
	
	about: {
		class_name: '关于页',
		subtitle: '愿你我都做，生活的高手.',
		avatarImg: '/img/avatar.png',
		profile: [
			'我是落尘up，专注于 OceanBase 技术支持与工程实践，持续探索 Java 后端开发。关注技术原理与工程细节，也关注方案在真实场景中的落地。',
			'相信对技术的理解，来自对问题的深入追问与反复验证。在这里，记录数据库与后端开发的实践、探索新技术的过程，尝试把复杂的问题讲清楚，把零散的经验沉淀为可复用的知识。',
			'工作之外，也记录日常与随想。愿在追求技术深度的同时，保有生活的温度；在持续学习与分享中，与同路人一起成长。',
		],
		avatarSkills: {
			left: [
				'📈 Java后端架构',
				'🐬 OceanBase技术支持',
				'🚀 Spring/MyBatis',
				'🔧 JVM调优'
			],
			right: [
				'分布式事务专家 💫',
				'高并发设计能手 🌊',
				'技术文档强迫症 📑',
				'开源社区贡献者 🛠️'
			]
		},
		description: 'Java后端开发工程师 | OceanBase数据库技术支持专家',
		aboutsiteTips: {
			tips: '技术信仰',
			title1: '以代码',
			title2: '构筑世界的 数字基石',
			word: ['分布式', '高可用', '低延迟', '零误差']
		},
		helloAbout: 'Oceanbase',
		skillsTips: {
			tips: '技术矩阵',
			title: 'JVM > SQL > 分布式系统'
		},
		careers: {
			tips: '技术征程',
			title: '从开发到OceanBase',
			list: [
				{ desc: 'EDU,计算机科学与技术', color: '#357ef5' },
				{ desc: 'WORK，Oceanbase技术支持', color: '#357ef5' }
			],
			img: 'https://blog-image-umber.vercel.app/time.png'
		},
		map: {
			title: '技术支援范围',
			StrengthenTitle: '中国·郑州 | 云端支持',
			background: 'https://blog-image-umber.vercel.app/PicGozdark.webp',
			backgroundDark: 'https://blog-image-umber.vercel.app/PicGozdark.webp'
		},
		selfInfo: {
			selfInfoTips1: '生于',
			selfInfoContentYear: 2001,
			selfInfoTips2: '太原工业学院',
			selfInfoContent2: '计算机科学与技术',
			selfInfoTips3: '工作日常',
			selfInfoContent3: 'OB技术支持｜ Debug | 架构分析'
		},
		maxim: {
			maxim_tips: '技术信条',
			maxim_top: '代码即文档',
			maxim_bottom: '架构即艺术'
		},
		buff: {
			buff_tips: '专属Buff',
			buff_top: 'JVM参数调优巫师',
			buff_bottom: 'JAVA开发侦探 🕵️♂️'
		},
		game: {
			game_tips: '爱好游戏',
			game_title: 'cf',
			game_uid: '游戏ID:汶身',
			game_bg: 'https://blog-image-umber.vercel.app/PicGocf.webp'
		},
		comic: {
			comic_tips: '爱好番剧',
			comic_title: '追番',
			comic_list: [
				{
					name: '咒术回战',
					href: 'https://www.bilibili.com/bangumi/media/md28229899/?spm_id_from=666.25.b_6d656469615f6d6f64756c65.1',
					cover: 'https://blog-image-umber.vercel.app/PicGozhoushu.png'
				},
				{
					name: '紫罗兰永恒花园',
					href: 'https://www.bilibili.com/bangumi/media/md8892/?spm_id_from=666.25.b_6d656469615f6d6f64756c65.1',
					cover: 'https://blog-image-umber.vercel.app/PicGoziluolan.png'
				},
				{
					name: '鬼灭之刃',
					href: 'https://www.bilibili.com/bangumi/media/md22718131/?spm_id_from=666.25.b_6d656469615f6d6f64756c65.1',
					cover: 'https://blog-image-umber.vercel.app/PicGoguimie.png'
				},
				{
					name: '间谍过家家',
					href: 'https://www.bilibili.com/bangumi/media/md28237119',
					cover: 'https://blog-image-umber.vercel.app/PicGoan.png'
				},
				{
					name: '火影忍者',
					href: 'https://www.bilibili.com/bangumi/media/md28369403',
					cover: 'https://blog-image-umber.vercel.app/PicGohuoying.png'
				}
			]
		},
		like: {
			like_tips: '技术雷达',
			like_title: '持续关注',
			like_bg: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?ixlib=rb-4.0.3',
			like_bottom: 'OceanBase | 分布式事务 | JVM原理'
		},
		music: {
			music_tips: '音乐偏好',
			music_title: '钢琴曲、民谣、华语流行',
			music_bg: 'https://blog-image-umber.vercel.app/PicGominyao.jpg',
			music_link: '/music'
		}
	}, 
	copyright: {
		abbr: 'CC BY-NC-SA 4.0',
		name: '署名-非商业性使用-相同方式共享 4.0 国际',
		url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans',
	},
	favicon: '/img/avatar.png',
	language: 'zh-CN',
	timeEstablished: '2019-12-07',
	timezone: 'Asia/Shanghai',
	url: 'https://blog-vue-phi.vercel.app/',

	defaultCategory: ['未分类'],

	feed: {
		limit: 50,
	},

	// 在 URL 中隐藏的路径前缀
	hideContentPrefixes: ['/posts'],

	imageDomains: [
		// 自动启用本域名的 Nuxt Image
		// 'www.zhilu.site',
		// '7.isyangs.cn',
		'www.luochenup.top',
		'luochenup.top',
	],

	// 禁止搜索引擎收录的路径
	robotsNotIndex: ['/preview', '/previews/*'],

	scripts: [
		// 自己部署的 Umami 统计服务
		// { 'src': 'https://zhi.zhilu.cyou/zhi.js', 'data-website-id': 'a1997c81-a42b-46f6-8d1d-8fbd67a8ef41', 'defer': true },
		// 自己网站的 Cloudflare Insights 统计服务
		// { 'src': 'https://static.cloudflareinsights.com/beacon.min.js', 'data-cf-beacon': '{"token": "97a4fe32ed8240ac8284e9bffaf03962"}', 'defer': true },
	],

	// 自己部署的 Twikoo 服务
	twikoo: {
		envId: 'https://twikoo-afm5.vercel.app/',
		preload: 'https://twikoo-afm5.vercel.app/',
	},

	// 小说配置
	novel: {
		title: '小说创作',
		subTitle: '落尘的小说世界',
		tips: '记录灵感，分享故事',
		buttonText: '开始阅读',
		buttonLink: '/novel/',
		limit: 50,
		home_novel: true,
		top_background: '/img/novel-bg.jpg',
		novel_list: [
			{
				title: '第一章：开始',
				content: '这是一个示例小说章节的开始...',
				date: '2025/01/15',
				series: '示例小说',
				chapter: 1,
				status: 'published',
				tags: ['示例', '小说', '开始'],
			},
		],
	},
}

// 用于生成 OPML 和友链页面配置
export const myFeed = <FeedEntry>{
	author: blogConfig.author.name,
	sitenick: '摸鱼处',
	title: blogConfig.title,
	desc: blogConfig.subtitle || blogConfig.description,
	link: blogConfig.url,
	feed: new URL('/atom.xml', blogConfig.url).toString(),
	icon: blogConfig.favicon,
	avatar: blogConfig.author.avatar,
	archs: ['Nuxt', 'Vercel'],
	date: blogConfig.timeEstablished,
	comment: '这是我自己',
}

// 将旧页面永久重定向到新页面
const redirectRouteRules = Object.entries(redirectList)
	.reduce<NitroConfig['routeRules']>((acc, [from, to]) => {
		acc![from] = { redirect: { to, statusCode: 301 } }
		return acc
	}, {})

// https://nitro.build/config#routerules
// @keep-sorted
export const routeRules = <NitroConfig['routeRules']>{
	...redirectRouteRules,
	'/api/novels': { prerender: true, headers: { 'Content-Type': 'application/json' } },
	'/api/stats': { headers: { 'Content-Type': 'application/json' } },
	'/atom.xml': { prerender: true, headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } },
	'/favicon.ico': { redirect: { to: blogConfig.favicon } },
	'/luochen.opml': { prerender: true, headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Content-Disposition': 'attachment; filename="subscriptions.opml"' } },
}

export default blogConfig
