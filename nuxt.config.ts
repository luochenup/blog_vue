import process from 'node:process'
import blogConfig, { routeRules } from './blog.config'
import imageHostConfig from './image-host.config.json'
import packageJson from './package.json'

const isVercel = process.env.VERCEL === '1' || process.env.NITRO_PRESET === 'vercel'

// IPX reads remote metadata and then the image; cap each request and disable retries.
const remoteImageFetchOptions: RequestInit & { timeout: number, retry: number } = {
	timeout: 2500,
	retry: 0,
}

// 此处配置无需修改
export default defineNuxtConfig({
	app: {
		head: {
			meta: [
				{ name: 'author', content: [blogConfig.author.name, blogConfig.author.email].filter(Boolean).join(', ') },
				// 此处为元数据的生成器标识，不建议修改
				{ 'name': 'generator', 'content': packageJson.name, 'data-github-repo': packageJson.homepage, 'data-version': packageJson.version },
				{ name: 'mobile-web-app-capable', content: 'yes' },
			],
			link: [
				{ rel: 'icon', href: blogConfig.favicon },
				{ rel: 'alternate', type: 'application/atom+xml', href: '/atom.xml' },
				{ rel: 'preconnect', href: blogConfig.twikoo.preload },
				{ rel: 'stylesheet', href: 'https://lib.baomitu.com/KaTeX/0.16.9/katex.min.css' },
				// 思源黑体 "Noto Sans SC", 思源宋体 "Noto Serif SC", "JetBrains Mono"
				{ rel: 'preconnect', href: 'https://fonts.gstatic.cn', crossorigin: '' },
				{ rel: 'stylesheet', href: 'https://fonts.googleapis.cn/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&family=Noto+Sans+SC:wght@100..900&family=Noto+Serif+SC:wght@200..900&display=swap' },
			],
			templateParams: {
				separator: '|',
			},
			titleTemplate: `%s %separator ${blogConfig.title}`,
			script: blogConfig.scripts,
		},
		rootAttrs: {
			id: 'z-root',
		},
	},

	compatibilityDate: '2024-08-03',

	components: [
		{ path: '~/components/partial', prefix: 'Z' },
		{ path: '~/components/zhilu', prefix: 'Zhilu', global: true },
		'~/components',
	],

	css: [
		'@/assets/css/animation.scss',
		'@/assets/css/article.scss',
		'@/assets/css/color.scss',
		'@/assets/css/main.scss',
		'@/assets/css/reusable.scss',
	],

	features: {
		inlineStyles: false,
	},

	routeRules,

	runtimeConfig: {
		assistant: {
			apiKey: process.env.NUXT_ASSISTANT_API_KEY || '',
			baseUrl: process.env.NUXT_ASSISTANT_BASE_URL || 'https://api.openai.com/v1',
			model: process.env.NUXT_ASSISTANT_MODEL || 'gpt-4.1-mini',
		},
		public: {
			buildTime: new Date().toISOString(),
			dailyDataMode: process.env.NUXT_PUBLIC_DAILY_DATA_MODE || 'api',
		},
	},

	vite: {
		css: {
			preprocessorOptions: {
				scss: {
					additionalData: '@use "@/assets/css/_variable.scss" as *;',
				},
			},
		},
		server: {
			allowedHosts: true,
			hmr: {
				port: 3001,
				protocol: 'ws',
				host: 'localhost',
			},
		},
		build: {
			rollupOptions: {
				output: {
					manualChunks: {
						vendor: ['vue', 'vue-router'],
					},
				},
			},
		},
		optimizeDeps: {
			include: ['vue', 'vue-router', '@nuxt/content'],
		},
		define: {
			'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
			'global': 'globalThis',
		},
		ssr: {
			noExternal: ['@nuxt/icon'],
		},
	},

	// @keep-sorted
	modules: [
		'@nuxt/content',
		'@nuxt/icon',
		'@nuxt/image',
		'@nuxtjs/color-mode',
		'@nuxtjs/seo',
		'@pinia/nuxt',
		'@vueuse/nuxt',
	],

	// 开发服务器配置
	devServer: {
		port: 3000,
		host: 'localhost',
	},

	// 构建优化
	build: {
		transpile: ['vue-tippy', '@nuxt/icon'],
	},

	// 实验性功能
	experimental: {
		payloadExtraction: false,
		renderJsonPayloads: true,
	},

	// Nuxt 4 中 colorMode 配置
	colorMode: {
		preference: 'system',
		fallback: 'light',
		classSuffix: '',
	},

	content: {
		build: {
			markdown: {
				highlight: false,
				// @keep-sorted
				remarkPlugins: {
					'remark-math': {},
					'remark-reading-time': {},
				},
				rehypePlugins: {
					'rehype-katex': {},
				},
				toc: { depth: 4, searchDepth: 4 },
			},
		},
	},

	hooks: {
		'ready': () => {
			console.info(`
================================
${packageJson.name} ${packageJson.version}
${packageJson.homepage}
================================
`)
		},
		'content:file:afterParse': (ctx) => {
			// 在 URL 中隐藏指定目录前缀的路径
			for (const prefix of blogConfig.hideContentPrefixes) {
				const realPath = ctx.content.path as string
				if (realPath.startsWith(prefix)) {
					ctx.content.original_dir = prefix
					ctx.content.path = realPath.replace(prefix, '')
					// 添加调试日志
					console.log(`Path rewritten: ${realPath} -> ${ctx.content.path}`)
				}
			}
		},
	},

	icon: {
		customCollections: [
			{ prefix: 'zi', dir: './app/assets/icons' },
		],
		// componentName: 'Icon',
		// size: '1em',
		class: 'icon',
	},

	image: {
		// Netlify 需要特殊处理
		provider: process.env.NUXT_IMAGE_PROVIDER,
		// 图床图片直接访问 CDN，避免再经过本站的 Vercel/IPX 图片优化。
		domains: blogConfig.imageDomains.filter(domain => domain !== new URL(imageHostConfig.baseURL).hostname),
		ipx: {
			http: { fetchOptions: remoteImageFetchOptions },
		},
		format: ['avif', 'webp'],
		// 手机端优化：添加更多图片格式支持
		quality: 85,
		// 手机端优化：添加响应式图片尺寸
		screens: {
			xs: 320,
			sm: 640,
			md: 768,
			lg: 1024,
			xl: 1280,
			xxl: 1536,
		},
		// 手机端优化：添加预加载支持
		presets: {
			avatar: {
				modifiers: {
					format: 'webp,avif',
					width: 40,
					height: 40,
					quality: 80,
				},
			},
			cover: {
				modifiers: {
					format: 'webp,avif',
					width: 400,
					height: 225,
					quality: 85,
				},
			},
		},
	},

	robots: {
		disableNuxtContentIntegration: true,
		disallow: blogConfig.robotsNotIndex,
	},

	// 静态生成配置
	ssr: true,
	typescript: {
		tsConfig: { compilerOptions: { allowImportingTsExtensions: true } },
	},

	nitro: {
		...(isVercel
			? { preset: 'vercel', vercel: { functions: { maxDuration: 60 } } }
			: { output: { dir: './dist' } }),
		serverAssets: [{ baseName: 'daily-data', dir: '../public/data' }],
		typescript: {
			tsConfig: { compilerOptions: { allowImportingTsExtensions: true } },
		},
		routeRules: {
			'/api/**': {
				headers: {
					'Cache-Control': 'no-cache, no-store, must-revalidate',
				},
			},
			'/api/stats': {
				headers: {
					'Content-Type': 'application/json',
					'Cache-Control': 'no-cache, no-store, must-revalidate',
				},
			},
		},

		// 静态生成配置
		experimental: {
			wasm: true,
		},

		// 性能优化配置
		// 性能优化：减少不必要的检查
		// 这些配置会减少构建时的检查工作

		// 添加调试信息
		debug: process.env.NODE_ENV === 'development',
	},

	site: {
		name: blogConfig.title,
		url: blogConfig.url,
		defaultLocale: blogConfig.language,
	},
})
