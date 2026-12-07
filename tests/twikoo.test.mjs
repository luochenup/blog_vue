import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
// eslint-disable-next-line test/no-import-node-test -- Exercise browser failures without external services or comment writes.
import test from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'
import * as vue from 'vue'
import { compileScript, parse } from 'vue/compiler-sfc'

const version = '2.0.19'

function evaluate(source, globals = {}) {
	const exports = {}
	const javascript = ts.transpileModule(source, {
		compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
	}).outputText
	vm.runInNewContext(javascript, {
		exports,
		require: name => name === 'vue' ? vue : assert.fail(`Unexpected import: ${name}`),
		...globals,
	})
	return exports
}

function deferred() {
	let resolve
	let reject
	const promise = new Promise((yes, no) => {
		resolve = yes
		reject = no
	})
	return { promise, resolve, reject }
}

async function flush() {
	for (let index = 0; index < 8; index++) {
		await Promise.resolve()
		await vue.nextTick()
	}
}

function createLoader() {
	const scripts = []
	const timers = new Map()
	const elements = new Map()
	const window = {}
	const document = {
		createElement: () => ({ remove() { this.removed = true } }),
		head: { append: script => scripts.push(script) },
		querySelector: selector => elements.get(selector),
	}
	const { useTwikoo } = evaluate(readFileSync(new URL('../app/composables/useTwikoo.ts', import.meta.url), 'utf8'), {
		window,
		document,
		setTimeout(callback, duration) {
			assert.equal(duration, 15000)
			const id = timers.size + 1
			timers.set(id, callback)
			return id
		},
		clearTimeout: id => timers.delete(id),
		useAppConfig: () => ({ twikoo: { envId: 'https://comments.example.test/' } }),
		useRuntimeConfig: () => ({ app: { baseURL: '/blog/' } }),
	})
	return { ...useTwikoo(), window, scripts, timers, elements }
}

test('Twikoo loads from the deployed site once and can retry failed or wrong-version assets', async () => {
	const loader = createLoader()
	const first = loader.load()
	assert.equal(first, loader.load())
	assert.equal(loader.scripts.length, 1)
	assert.equal(loader.scripts[0].src, `/blog/vendor/twikoo/${version}/twikoo.min.js`)
	const rejected = assert.rejects(first, /评论组件暂时无法加载/)
	loader.scripts[0].onerror()
	await rejected
	assert.equal(loader.scripts[0].removed, true)
	assert.equal(loader.timers.size, 0)

	const wrongVersion = loader.load()
	loader.window.twikoo = { version: '1.6.44', init() {} }
	const incompatible = assert.rejects(wrongVersion, /评论组件暂时无法加载/)
	loader.scripts[1].onload()
	await incompatible

	const retry = loader.load()
	loader.window.twikoo = { version, init() {} }
	loader.scripts[2].onload()
	assert.equal((await retry).version, version)
	await loader.load()
	assert.equal(loader.scripts.length, 3)
	assert.equal(loader.timers.size, 0)
})

test('a timed-out script cannot resolve its old request and a fresh request remains retryable', async () => {
	const loader = createLoader()
	const first = loader.load()
	const lateOnload = loader.scripts[0].onload
	const rejected = assert.rejects(first, /评论组件暂时无法加载/)
	loader.timers.values().next().value()
	await rejected
	const retry = loader.load()
	loader.window.twikoo = { version, init() {} }
	lateOnload()
	loader.scripts[1].onload()
	assert.equal((await retry).version, version)
	assert.equal(loader.scripts[0].removed, true)
})

test('global initialization is serialized and skips superseded or disconnected containers', async () => {
	const loader = createLoader()
	const pending = deferred()
	const calls = []
	let active = 0
	let maximum = 0
	loader.window.twikoo = { version, async init(options) {
		active++
		maximum = Math.max(maximum, active)
		calls.push(options)
		if (options.path === '/first')
			await pending.promise
		active--
	} }
	for (const id of ['first', 'old', 'current', 'removed'])
		loader.elements.set(`#${id}`, { isConnected: true })
	const client = await loader.load()
	const first = client.init({ el: '#first', path: '/first' })
	await flush()
	const old = client.init({ el: '#old', path: '/old' })
	const current = client.init({ el: '#current', path: '/current' })
	pending.resolve()
	await Promise.all([first, old, current])
	assert.deepEqual(calls.map(call => call.path), ['/first', '/current'])
	assert.ok(calls.every(call => call.lang === 'zh-CN'))
	assert.equal(maximum, 1)
	loader.elements.get('#removed').isConnected = false
	await client.init({ el: '#removed', path: '/removed' })
	assert.equal(calls.length, 2)
})

test('a rejected initialization does not poison subsequent retries', async () => {
	const loader = createLoader()
	loader.elements.set('#comment', { isConnected: true })
	let calls = 0
	loader.window.twikoo = { version, init() {
		if (++calls === 1)
			throw new Error('backend unavailable')
	} }
	const client = await loader.load()
	await assert.rejects(client.init({ el: '#comment' }), /backend unavailable/)
	await client.init({ el: '#comment' })
	assert.equal(calls, 2)
})

test('a missing current container rejects instead of leaving comments loading forever', async () => {
	const loader = createLoader()
	let calls = 0
	loader.window.twikoo = { version, init() {
		calls++
	} }
	const client = await loader.load()
	await assert.rejects(client.init({ el: '#missing' }), /评论容器/)
	loader.elements.set('#available', { isConnected: true })
	await client.init({ el: '#available' })
	assert.equal(calls, 1)
})

function createNode(type, text = '') {
	return {
		type,
		text,
		props: {},
		get id() { return this.props.id },
		children: [],
		parent: null,
		get isConnected() {
			let node = this
			while (node.parent)
				node = node.parent
			return node.type === 'root'
		},
	}
}

const renderer = vue.createRenderer({
	createElement: type => createNode(type),
	createText: text => createNode('text', text),
	createComment: text => createNode('comment', text),
	setText: (node, text) => { node.text = text },
	setElementText: (node, text) => { node.text = text },
	patchProp: (node, key, _, value) => { node.props[key] = value },
	parentNode: node => node.parent,
	nextSibling: node => node.parent?.children[node.parent.children.indexOf(node) + 1] || null,
	insert(node, parent, anchor = null) {
		if (node.parent)
			node.parent.children.splice(node.parent.children.indexOf(node), 1)
		const index = anchor ? parent.children.indexOf(anchor) : parent.children.length
		parent.children.splice(index, 0, node)
		node.parent = parent
	},
	remove(node) {
		node.parent.children.splice(node.parent.children.indexOf(node), 1)
		node.parent = null
	},
})

function mountComments(load, { intersection = true } = {}) {
	const route = vue.reactive({ path: '/article/first' })
	const observers = []
	class Observer {
		constructor(callback) {
			this.callback = callback
			observers.push(this)
		}

		observe(element) { this.element = element }
		disconnect() { this.disconnected = true }
		intersect(value = true) { this.callback([{ isIntersecting: value }]) }
	}
	const { descriptor } = parse(readFileSync(new URL('../app/components/post/Comment.vue', import.meta.url), 'utf8'))
	const source = compileScript(descriptor, { id: 'comment-lifecycle-test', inlineTemplate: true }).content
	const component = evaluate(source, {
		...vue,
		window: intersection ? { IntersectionObserver: Observer } : {},
		IntersectionObserver: Observer,
		useRoute: () => route,
		useTwikoo: () => ({ load, envId: 'https://comments.example.test/' }),
	}).default
	const root = createNode('root')
	const app = renderer.createApp(component)
	app.mount(root)
	function find(type, node = root) {
		if (node.type === type)
			return node
		return node.children.map(child => find(type, child)).find(Boolean)
	}
	return { route, observers, find, app }
}

test('lazy comments cancel an obsolete route and initialize the new path with a fresh container', async () => {
	const pending = deferred()
	const calls = []
	let loads = 0
	const component = mountComments(() => {
		loads++
		return pending.promise
	})
	assert.equal(component.find('section').props.id, 'post-comments')
	assert.equal(component.find('a').props.name, 'twikoo')
	assert.equal(loads, 0)
	component.observers[0].intersect(false)
	assert.equal(loads, 0)
	component.observers[0].intersect()
	const firstId = component.find('div').props.id
	component.route.path = '/article/second'
	await flush()
	const secondId = component.find('div').props.id
	assert.notEqual(firstId, secondId)
	assert.equal(component.find('section').props.id, 'post-comments')
	assert.equal(component.find('a').props.name, 'twikoo')
	assert.equal(component.observers[0].disconnected, true)
	component.observers[0].intersect()
	assert.equal(loads, 1)
	component.observers[1].intersect()
	pending.resolve({ init: options => calls.push(options) })
	await flush()
	assert.equal(calls.length, 1)
	assert.equal(calls[0].path, '/article/second')
	assert.equal(calls[0].el, `#${secondId}`)
	component.app.unmount()
})

test('load failures show a working retry and rapid clicks share one initialization', async () => {
	const retry = deferred()
	let loads = 0
	let initializations = 0
	const component = mountComments(() => ++loads === 1 ? Promise.reject(new Error('offline')) : retry.promise)
	component.observers[0].intersect()
	await flush()
	const button = component.find('button')
	assert.ok(button)
	button.props.onClick()
	button.props.onClick()
	assert.equal(loads, 2)
	retry.resolve({ init: () => {
		initializations++
	} })
	await flush()
	assert.equal(initializations, 1)
	assert.equal(component.find('button'), undefined)
	component.app.unmount()
})

test('comments initialize the actual DOM container when hydration retains a different server id', async () => {
	const pending = deferred()
	const calls = []
	const component = mountComments(() => pending.promise)
	const element = component.find('div')
	const retainedServerId = `${element.id}-server`
	element.props.id = retainedServerId
	component.observers[0].intersect()
	pending.resolve({ init: options => calls.push(options) })
	await flush()
	assert.equal(calls.length, 1)
	assert.equal(calls[0].el, `#${retainedServerId}`)
	component.app.unmount()
})

test('unmounting before the script resolves prevents a stale mount; browsers without observers still load', async () => {
	const pending = deferred()
	let initializations = 0
	let loads = 0
	const component = mountComments(() => {
		loads++
		return pending.promise
	}, { intersection: false })
	assert.equal(loads, 1)
	component.app.unmount()
	pending.resolve({ init: () => {
		initializations++
	} })
	await flush()
	assert.equal(initializations, 0)
})
