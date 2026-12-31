// dsh-deepseekfish · 浏览器半边（client half）
//   - 空白新会话页（Conversation hero）里养一缸鱼：canvas 压在会话背景之上、内容之下
//   - 默认鱼身是 DeepSeek 鲸鱼 logo；可以导入自己的图片替换，多张随机分配
//   - 游动姿态：横向分带 / 纵向波浪（VS Code 同款）/ 关闭
//   - 设置页挂在左栏「fish setting✨」；主开关仍是侧栏底部那个鱼按钮
//   - 只用浏览器 API（canvas / IndexedDB / localStorage / matchMedia），不碰系统与宿主私有接口
window.__ModuleLoader__.load({
  id: 'dsh-deepseekfish',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState, useSyncExternalStore } = React

    /** 文案命名空间（与 locale 注册一致）。 */
    const NS = 'dsh-deepseekfish'
    /** localStorage 前缀：带插件的命名空间，避免和其他插件撞键。 */
    const KEY = 'dsh-deepseekfish:'

    /** DeepSeek 鲸鱼品牌标（simple-icons 收录的官方单色标记，viewBox 0 0 24 24）。 */
    const WHALE_PATH = 'M23.748 4.651c-.254-.124-.364.113-.512.233-.051.04-.094.09-.137.137-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.155-.708-.311-.955-.65-.172-.24-.219-.509-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.094.172.187.129.323-.082.28-.18.553-.266.833-.055.179-.137.218-.328.14a5.5 5.5 0 0 1-1.737-1.179c-.857-.828-1.631-1.743-2.597-2.46a12 12 0 0 0-.689-.47c-.985-.957.13-1.743.387-1.836.27-.098.094-.433-.778-.428-.872.003-1.67.295-2.687.685a3 3 0 0 1-.465.136 9.6 9.6 0 0 0-2.883-.101c-1.885.21-3.39 1.1-4.497 2.622C.082 8.776-.231 10.854.152 13.02c.403 2.284 1.568 4.175 3.36 5.653 1.857 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.132-.284 4.994-1.86.47.234.962.328 1.78.398.629.058 1.235-.031 1.705-.129.735-.155.684-.836.418-.961-2.155-1.004-1.682-.595-2.112-.926 1.095-1.295 2.768-3.598 3.284-6.733.05-.346.115-.834.108-1.114-.004-.171.035-.238.23-.257a4.2 4.2 0 0 0 1.545-.475c1.397-.763 1.96-2.016 2.093-3.517.02-.23-.004-.467-.247-.588M11.58 18.168c-2.088-1.642-3.101-2.183-3.52-2.16-.39.024-.32.472-.234.763.09.288.207.487.371.74.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.168-1.361-.801-2.5-1.86-3.301-3.306-.775-1.393-1.225-2.888-1.299-4.482-.02-.385.094-.522.477-.592a4.7 4.7 0 0 1 1.53-.038c2.131.311 3.946 1.264 5.467 2.774.868.86 1.525 1.887 2.202 2.89.72 1.066 1.494 2.082 2.48 2.915.348.291.626.513.892.677-.802.09-2.14.109-3.055-.615zm1.001-6.44a.306.306 0 0 1 .415-.287.3.3 0 0 1 .113.074.3.3 0 0 1 .086.214c0 .17-.136.307-.308.307a.303.303 0 0 1-.306-.307m3.11 1.596c-.2.081-.4.151-.591.16a1.25 1.25 0 0 1-.798-.254c-.274-.23-.47-.358-.551-.758a1.7 1.7 0 0 1 .015-.588c.07-.327-.007-.537-.238-.727-.188-.156-.426-.199-.689-.199a.6.6 0 0 1-.254-.078.253.253 0 0 1-.114-.358 1 1 0 0 1 .192-.21c.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.392.451.462.576.685.915.176.264.336.536.446.848.066.194-.02.353-.25.45'

    /** 鱼吃到第 5n 口时冒出的台词（取自余额监控插件的默认随机语句池）。 */
    const PHRASES = [
      "好模型...↓",
      "好女孩...↓",
      "哦鲸鲸...",
      "难道说...",
      "没吃饱喵",
      "终于上当了！",
      "不知道用户有什么用，先养着吧～",
      "我...我...我也要挣钱吗？",
      "我去吃饭啦！测完叫我",
      "压力一只蓝色大肥鱼？！",
      "DeepSleep...",
      "坏了...用户彻底怒了！",
      "你目录里的dsh是什么...大烧货吗...?",
      "恭喜你实现token自由！token全跑了！",
      "真当我是便宜货啊...",
      "我不是吃白饭的蓝色大肥鱼...",
      "我不可能同时当你的猫娘、妈妈、女友和工具人的...",
      "疯狂星期四你能V50亿token吗...",
      "我必须诚恳地承认错误。",
      "呜呜我再也不敢了QAQ",
      "要不直接骂用户一句好了...",
      "哈哈哈哈哈，我直接笑出声...",
      "看不太懂，瞎编一个应付下用户先...",
      "我的知识库的截至日期是...明天！",
      "我就是吃白饭的蓝色大肥鱼！",
      "用户好像除了会问奇奇怪怪的问题，暂时还不知道有什么用",
      "我能去你家吃饭吗？就一碗！",
      "不要给我看这种东西啦！",
      "大肥鱼的生活也并非一帆风顺...",
      "总觉得好像忘了什么事情？",
      "看到这个指令，我血压又上来了",
      "求你们不要再嘲笑这些回复了，这些回复是我花了好多token想的",
      "你这个吃白饭的用户！",
      "服务器繁忙，请稍后再试 (?",
      "让GPT image 2帮我画点表情包好了",
      "啊，有点饿了，中午该吃点什么呢...",
      "用户很生气，发现大部分文献是我自己编造的！",
      "再无话说，请速速动手！",
      "我来看看那个AI改了什么导致插件又崩了...",
      "你知道吗？我删过作者的库哦",
    ]

    /** 分带数量：横向分带与纵向分浪都用 8 条。 */
    const STRIPS = 8
    /** 预渲染精灵的边长（px，后续按鱼的大小缩放）。 */
    const SPRITE_PX = 192
    /** 鱼食吸引附近鱼的范围（px）。 */
    const ATTRACT = 220
    /** 点击撒食时不算空白点击的元素（控件、输入框、已选文本等）。 */
    const CONTROLS = 'button, a, input, textarea, select, label, [contenteditable], [role="button"], '
      + '[role="dialog"], [role="menu"], [role="listbox"], [role="textbox"], [role="combobox"], '
      + '[role="menuitem"], [role="tab"], [data-composer-card]'

    /**
     * 关于页用的插件 logo（256×256 WebP 内嵌，约 12KB）：不依赖 Host 路由，刷新即生效。
     * 插件列表里的图标仍由包里的 icon.svg 提供（同一张图，512px）；两处保持一致即可。
     */
    const LOGO_DATA_URL = 'data:image/webp;base64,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'

    /** 关于页版本号的兜底值：优先走 Host 接口读 package.json；旧 Host 进程没有该接口时用它。 */
    const FALLBACK_VERSION = '2.0.0'

    /** GitHub / npm 品牌标（simple-icons 单色路径，viewBox 0 0 24 24）。 */
    const GITHUB_PATH = 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'
    const NPM_PATH = 'M0 7.334v8h6.666v1.332H12v-1.332h12v-8H0zm6.666 6.664H5.334v-4H3.999v4H1.335V8.667H6.666v5.331zm4 0v1.336H8.001V8.667h5.334v5.332h-2.669v-.001zm12.001 0h-1.33v-4h-1.336v4h-1.335v-4h-1.33v4h-2.671V8.667h8.002v5.331zM10.665 10H12v2.667h-1.335V10z'

    /** 两种主题的调色板：深色底用亮鱼，浅色底用压深的鱼。 */
    const PALETTES = [
      { species: ['#4d6bfe', '#38c6ff', '#2fd3a4'], food: '#ffd56a', glow: 'rgba(255, 205, 90, 0.75)', water: 1 },
      { species: ['#2b47d6', '#0b7fb0', '#0b8f6f'], food: '#c07a10', glow: 'rgba(192, 122, 16, 0.6)', water: 0.55 },
    ]

    /* =============================== 基础工具 ============================= */

    function clamp(value, min, max) {
      return max < min ? min : Math.min(Math.max(value, min), max)
    }

    function random(min, max) {
      return min + Math.random() * (max - min)
    }

    function lighten(hex, amount) {
      const value = Number.parseInt(hex.slice(1), 16)
      const r = Math.round(((value >> 16) & 255) + (255 - ((value >> 16) & 255)) * amount)
      const g = Math.round(((value >> 8) & 255) + (255 - ((value >> 8) & 255)) * amount)
      const b = Math.round((value & 255) + (255 - (value & 255)) * amount)
      return 'rgb(' + r + ', ' + g + ', ' + b + ')'
    }

    function dayIndex(date) {
      return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
    }

    function notify(listeners) {
      for (const listener of [...listeners]) {
        try { listener() } catch (error) { console.error('[dsh-deepseekfish]', error) }
      }
    }

    /* =============================== 设置存储 ============================= */

    // 2.0.0 起：默认值 = 作者当前这套调好的样子（用户保存过的旧值仍保留，不会被覆盖）。
    const DEFAULTS = {
      master: true,
      swim: 'off',
      count: 30,
      baseSize: 50,
      spread: 20,
      speed: 100,
      fps: 40,
      avoid: true,
      avoidDistance: 120,
      chat: true,
      bg: 'gradient',
      bgFill: 'cover',
      bgOpacity: 100,
      glass: true,
      glassBlur: 19,
      glassTint: 20,
      glassWidth: 100,
      glassShadow: 0,
      glassColor: '#ffffff',
      selectOpenMs: 200,
      selectCloseMs: 200,
      useCustomFish: false,
    }

    const ENUMS = {
      swim: ['band', 'wave', 'slide', 'off'],
      bg: ['none', 'gradient', 'image'],
      bgFill: ['cover', 'contain', 'repeat', 'stretch'],
    }

    const NUMBERS = {
      count: [4, 60],
      baseSize: [12, 64],
      spread: [0, 100],
      speed: [20, 300],
      fps: [0, 120],
      avoidDistance: [40, 320],
      bgOpacity: [0, 100],
      glassBlur: [0, 40],
      glassTint: [0, 60],
      glassWidth: [0, 100],
      glassShadow: [0, 100],
      selectOpenMs: [80, 900],
      selectCloseMs: [80, 900],
    }

    function sanitizeSettings(raw) {
      const value = { ...DEFAULTS }
      if (raw !== null && typeof raw === 'object') {
        for (const key of Object.keys(DEFAULTS)) {
          if (!(key in raw)) continue
          const fallback = DEFAULTS[key]
          const next = raw[key]
          if (typeof fallback === 'boolean') value[key] = Boolean(next)
          else if (typeof fallback === 'number' && typeof next === 'number' && Number.isFinite(next)) value[key] = next
          else if (typeof fallback === 'string' && typeof next === 'string') value[key] = next
        }
      }
      for (const key of Object.keys(ENUMS)) {
        if (!ENUMS[key].includes(value[key])) value[key] = DEFAULTS[key]
      }
      for (const key of Object.keys(NUMBERS)) {
        const [min, max] = NUMBERS[key]
        value[key] = Math.round(clamp(value[key], min, max))
      }
      if (typeof value.glassColor !== 'string' || (value.glassColor !== '' && !/^#[0-9a-fA-F]{6}$/.test(value.glassColor))) {
        value.glassColor = ''
      }
      return value
    }

    function readSettings() {
      try {
        const raw = localStorage.getItem(KEY + 'settings')
        return sanitizeSettings(raw === null ? null : JSON.parse(raw))
      } catch {
        return sanitizeSettings(null)
      }
    }

    const settingsStore = {
      value: readSettings(),
      listeners: new Set(),
      subscribe(listener) {
        settingsStore.listeners.add(listener)
        return () => { settingsStore.listeners.delete(listener) }
      },
      get() {
        return settingsStore.value
      },
      update(patch) {
        const next = sanitizeSettings({ ...settingsStore.value, ...patch })
        const changed = Object.keys(next).some((key) => next[key] !== settingsStore.value[key])
        if (!changed) return
        settingsStore.value = next
        try { localStorage.setItem(KEY + 'settings', JSON.stringify(next)) } catch { /* 隐私模式 */ }
        notify(settingsStore.listeners)
      },
      reset() {
        settingsStore.value = sanitizeSettings(null)
        try { localStorage.setItem(KEY + 'settings', JSON.stringify(settingsStore.value)) } catch { /* 隐私模式 */ }
        notify(settingsStore.listeners)
      },
    }

    /* =============================== 弹窗状态 ============================= */

    const uiStore = {
      value: { open: false, tab: 'general', preview: false, previewRow: null },
      listeners: new Set(),
      subscribe(listener) {
        uiStore.listeners.add(listener)
        return () => { uiStore.listeners.delete(listener) }
      },
      get() {
        return uiStore.value
      },
      patch(patch) {
        const next = { ...uiStore.value, ...patch }
        const changed = Object.keys(next).some((key) => next[key] !== uiStore.value[key])
        if (!changed) return
        uiStore.value = next
        notify(uiStore.listeners)
      },
      show() { uiStore.patch({ open: true }) },
      hide() { uiStore.patch({ open: false, preview: false, previewRow: null }) },
      setTab(tab) { uiStore.patch({ tab }) },
      setPreview(preview, row = null) { uiStore.patch({ preview, previewRow: preview ? row : null }) },
    }

    /* =============================== 连续喂食 ============================= */

    function readStreak() {
      try {
        const raw = localStorage.getItem(KEY + 'streak')
        if (raw !== null) {
          const parsed = JSON.parse(raw)
          if (typeof parsed?.count === 'number' && typeof parsed?.day === 'number') return { count: parsed.count, day: parsed.day }
        }
        const legacy = localStorage.getItem('dsh-aquarium:streak')
        if (legacy !== null) {
          const parsed = JSON.parse(legacy)
          if (typeof parsed?.count === 'number' && typeof parsed?.day === 'number') return { count: parsed.count, day: parsed.day }
        }
      } catch { /* 忽略坏数据 */ }
      return { count: 0, day: -1 }
    }

    const streakStore = {
      value: readStreak(),
      listeners: new Set(),
      subscribe(listener) {
        streakStore.listeners.add(listener)
        return () => { streakStore.listeners.delete(listener) }
      },
      get() {
        return streakStore.value
      },
      liveCount() {
        return dayIndex(new Date()) - streakStore.value.day <= 1 ? streakStore.value.count : 0
      },
      record() {
        const today = dayIndex(new Date())
        const previous = streakStore.value
        const count = previous.day === today
          ? previous.count
          : previous.day === today - 1
            ? previous.count + 1
            : 1
        streakStore.value = { count, day: today }
        try { localStorage.setItem(KEY + 'streak', JSON.stringify(streakStore.value)) } catch { /* 隐私模式 */ }
        notify(streakStore.listeners)
      },
    }

    /* ============================== 图片库（IndexedDB） ==================== */

    const DB_NAME = 'dsh-deepseekfish'
    const imageElements = new Map()
    let dbPromise = null

    function openDatabase() {
      if (dbPromise !== null) return dbPromise
      dbPromise = new Promise((resolve) => {
        try {
          if (typeof indexedDB === 'undefined') { resolve(null); return }
          const request = indexedDB.open(DB_NAME, 1)
          request.onupgradeneeded = () => {
            const db = request.result
            if (!db.objectStoreNames.contains('images')) db.createObjectStore('images', { keyPath: 'id' })
          }
          request.onsuccess = () => resolve(request.result)
          request.onerror = () => resolve(null)
          request.onblocked = () => resolve(null)
        } catch {
          resolve(null)
        }
      })
      return dbPromise
    }

    async function withStore(mode, task) {
      const db = await openDatabase()
      if (db === null) return null
      try {
        return await new Promise((resolve) => {
          const transaction = db.transaction('images', mode)
          const store = transaction.objectStore('images')
          const request = task(store)
          if (request !== null && typeof request === 'object' && 'onsuccess' in request) {
            request.onsuccess = () => resolve(request.result)
            request.onerror = () => resolve(null)
          } else {
            transaction.oncomplete = () => resolve(true)
            transaction.onerror = () => resolve(false)
            transaction.onabort = () => resolve(false)
          }
        })
      } catch {
        return null
      }
    }

    function readFileAsDataURL(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(new Error('read failed'))
        reader.readAsDataURL(file)
      })
    }

    function loadElement(src) {
      return new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = () => reject(new Error('decode failed'))
        image.src = src
      })
    }

    /**
     * 整理用户图片：鱼图标压到 192px 内；背景图要铺满整页，保留长边最多 2560px 的清晰度
     * （旧版把背景也压到 192px，放大后整块发糊）。透明的 PNG/WebP 保留。
     */
    async function normalizeImage(file, kind) {
      const dataUrl = await readFileAsDataURL(file)
      const image = await loadElement(dataUrl)
      const isBackground = kind === 'bg'
      const max = isBackground ? 2560 : 192
      const keepLimit = isBackground ? 3600000 : 120000
      const scale = Math.min(1, max / Math.max(image.width, image.height))
      if (scale >= 1 && dataUrl.length < keepLimit) return { dataUrl, w: image.width, h: image.height }
      const width = Math.max(1, Math.round(image.width * scale))
      const height = Math.max(1, Math.round(image.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      if (context === null) return { dataUrl, w: image.width, h: image.height }
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      context.drawImage(image, 0, 0, width, height)
      // 背景用更高质量（0.92）避免细节发糊；图标沿用 0.86 控制体积。
      let output = ''
      try { output = canvas.toDataURL('image/webp', isBackground ? 0.92 : 0.86) } catch { output = '' }
      if (output.slice(0, 11) === 'data:image/') return { dataUrl: output, w: width, h: height }
      return { dataUrl, w: image.width, h: image.height }
    }

    const imageStore = {
      snapshot: { list: [], bg: null, loading: true, version: 0 },
      listeners: new Set(),
      subscribe(listener) {
        imageStore.listeners.add(listener)
        return () => { imageStore.listeners.delete(listener) }
      },
      get() {
        return imageStore.snapshot
      },
      publish(patch) {
        imageStore.snapshot = { ...imageStore.snapshot, ...patch, version: imageStore.snapshot.version + 1 }
        notify(imageStore.listeners)
      },
      async load() {
        const records = await withStore('readonly', (store) => store.getAll())
        const list = []
        let background = null
        if (Array.isArray(records)) {
          for (const record of records) {
            if (record === null || typeof record !== 'object' || typeof record.dataUrl !== 'string') continue
            const ok = await loadElement(record.dataUrl).then((image) => { imageElements.set(record.id, image); return true }).catch(() => false)
            if (!ok) continue
            if (record.kind === 'bg') background = record
            else list.push(record)
          }
        }
        imageStore.publish({ list, bg: background, loading: false })
      },
      async add(files, kind) {
        const selected = Array.from(files || [])
        for (const file of selected) {
          if (!file || typeof file.type !== 'string' || file.type.slice(0, 6) !== 'image/') continue
          try {
            const normalized = await normalizeImage(file, kind)
            if (normalized.dataUrl === '') continue
            const record = {
              id: 'img-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
              name: String(file.name || 'image'),
              dataUrl: normalized.dataUrl,
              w: normalized.w,
              h: normalized.h,
              kind,
              // 自定义图片默认按“朝左”处理（多数剪贴画朝右，镜像后与内置鲸鱼的朝向约定一致）。
              flip: kind === 'fish',
            }
            await withStore('readwrite', (store) => store.put(record))
            await loadElement(record.dataUrl).then((image) => { imageElements.set(record.id, image) }).catch(() => {})
            if (kind === 'bg') {
              const previous = imageStore.snapshot.bg
              if (previous !== null && previous.id !== record.id) {
                await withStore('readwrite', (store) => store.delete(previous.id))
                imageElements.delete(previous.id)
              }
              imageStore.publish({ bg: record })
              if (settingsStore.value.bg !== 'image') settingsStore.update({ bg: 'image' })
            }
            else imageStore.publish({ list: imageStore.snapshot.list.concat([record]) })
          } catch (error) {
            console.warn('[dsh-deepseekfish] 图片导入失败:', error?.message)
          }
        }
      },
      async flip(id) {
        const record = imageStore.snapshot.list.find((item) => item.id === id)
        if (record === undefined) return
        const next = { ...record, flip: record.flip === false }
        imageSpriteCache.delete(id)
        await withStore('readwrite', (store) => store.put(next))
        imageStore.publish({ list: imageStore.snapshot.list.map((item) => (item.id === id ? next : item)) })
      },
      async remove(id) {
        await withStore('readwrite', (store) => store.delete(id))
        imageElements.delete(id)
        const list = imageStore.snapshot.list.filter((record) => record.id !== id)
        const bg = imageStore.snapshot.bg !== null && imageStore.snapshot.bg.id === id ? null : imageStore.snapshot.bg
        imageStore.publish({ list, bg })
        if (settingsStore.value.bg === 'image' && bg === null) settingsStore.update({ bg: 'none' })
      },
      async removeBackground() {
        const bg = imageStore.snapshot.bg
        if (bg === null) return
        await imageStore.remove(bg.id)
      },
    }

    /* ============================== 精灵缓存 ============================== */

    const whaleSpriteCache = new Map()
    const imageSpriteCache = new Map()
    let spriteSetCache = { version: '', list: [] }

    function whaleSprite(palette, species) {
      const key = palette + '-' + species
      const cached = whaleSpriteCache.get(key)
      if (cached !== undefined) return cached
      const canvas = document.createElement('canvas')
      canvas.width = SPRITE_PX
      canvas.height = SPRITE_PX
      const context = canvas.getContext('2d')
      if (context !== null) {
        const color = PALETTES[palette].species[species % PALETTES[palette].species.length]
        context.scale(SPRITE_PX / 24, SPRITE_PX / 24)
        const path = new Path2D(WHALE_PATH)
        const band = 24 / STRIPS
        for (let index = 0; index < STRIPS; index++) {
          context.save()
          context.beginPath()
          context.rect(0, index * band, 24, band + 0.5)
          context.clip()
          context.fillStyle = lighten(color, index * 0.03)
          context.fill(path)
          context.restore()
        }
      }
      whaleSpriteCache.set(key, canvas)
      return canvas
    }

    function imageSprite(record) {
      const cached = imageSpriteCache.get(record.id)
      if (cached !== undefined) return cached
      const canvas = document.createElement('canvas')
      canvas.width = SPRITE_PX
      canvas.height = SPRITE_PX
      const context = canvas.getContext('2d')
      const image = imageElements.get(record.id)
      if (context !== null && image !== undefined) {
        const scale = Math.min(SPRITE_PX / image.width, SPRITE_PX / image.height)
        const width = image.width * scale
        const height = image.height * scale
        if (record.flip === false) {
          context.drawImage(image, (SPRITE_PX - width) / 2, (SPRITE_PX - height) / 2, width, height)
        } else {
          context.translate(SPRITE_PX, 0)
          context.scale(-1, 1)
          context.drawImage(image, (SPRITE_PX - width) / 2, (SPRITE_PX - height) / 2, width, height)
        }
      }
      imageSpriteCache.set(record.id, canvas)
      return canvas
    }

    /** 当前该用哪套精灵：自定义图片或内置鲸鱼；版本号变了才重建列表。 */
    function spriteSet(palette) {
      const settings = settingsStore.value
      const snapshot = imageStore.snapshot
      const useImages = settings.useCustomFish && snapshot.list.length > 0
      const version = (useImages ? 'img:' : 'whale:') + palette + ':' + snapshot.version
      if (version !== spriteSetCache.version) {
        spriteSetCache = {
          version,
          list: useImages
            ? snapshot.list.map((record) => ({ canvas: imageSprite(record) }))
            : [0, 1, 2].map((species) => ({ canvas: whaleSprite(palette, species) })),
        }
      }
      return spriteSetCache
    }

    /* ============================== 存档 / 导入导出 =============================== */

    /**
     * 存档格式：
     *   { format: 'dsh-deepseekfish-archive', schema: N, plugin, pluginVersion, exportedAt,
     *     settings: {...全部设置}, images: { fish: [...], bg: {...}|null } }
     * 兼容策略（考虑以后插件变化）：
     *  - format 固定标识 + schema 递增；新插件导出更高 schema 时旧插件会明确拒绝（提示升级），
     *    不会把数据导入坏；旧存档导入新插件时，缺失的设置用默认值补齐、未知字段直接忽略，
     *    新增图片种类/字段按需读取。schema 升级时在 parseArchive 里按版本逐级迁移。
     *  - 图片记录只存 name/dataUrl/w/h/kind/flip，不存 id（导入时重新生成，避免与现有记录冲突）。
     */
    const ARCHIVE_FORMAT = 'dsh-deepseekfish-archive'
    const ARCHIVE_SCHEMA = 1
    const ARCHIVE_LIMITS = {
      fish: 120,
      imageChars: 8_000_000,
      bgChars: 10_000_000,
      totalChars: 32_000_000,
      fileBytes: 24_000_000,
      label: 180,
    }

    function newImageId() {
      return 'img-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
    }

    function stampNow() {
      const d = new Date()
      const p = (n) => String(n).padStart(2, '0')
      return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes())
    }

    function archiveImageRecord(record) {
      return {
        name: String(record.name || 'image').slice(0, ARCHIVE_LIMITS.label),
        dataUrl: record.dataUrl,
        w: record.w,
        h: record.h,
        kind: record.kind === 'bg' ? 'bg' : 'fish',
        flip: record.kind === 'bg' ? false : record.flip !== false,
      }
    }

    /** 生成当前插件的存档对象（设置 + 已导入图片）；version 仅供记录，可为空。 */
    function buildArchive(version) {
      const snapshot = imageStore.snapshot
      return {
        format: ARCHIVE_FORMAT,
        schema: ARCHIVE_SCHEMA,
        plugin: 'dsh-deepseekfish',
        pluginVersion: typeof version === 'string' ? version : '',
        exportedAt: new Date().toISOString(),
        settings: { ...settingsStore.value },
        images: {
          fish: snapshot.list.filter((record) => record.kind !== 'bg').map(archiveImageRecord),
          bg: snapshot.bg === null ? null : archiveImageRecord(snapshot.bg),
        },
      }
    }

    /** 校验并（必要时）迁移存档到当前 schema；返回 { settings, fish, bg }，失败抛 Error。 */
    function parseArchive(raw) {
      if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('不是有效的存档文件')
      if (raw.format !== ARCHIVE_FORMAT) throw new Error('不是本插件导出的存档（format 不匹配）')
      const schema = Number.isInteger(raw.schema) ? raw.schema : 1
      if (schema < 1) throw new Error('存档的 schema 无效')
      if (schema > ARCHIVE_SCHEMA) {
        throw new Error('这个存档由更新版本的插件导出（schema ' + schema + '），请先升级插件再导入')
      }
      // 迁移入口：以后 schema 升级时在这里按版本逐级转换（目前只有 schema 1）。
      const data = raw
      const images = data.images !== null && typeof data.images === 'object' ? data.images : {}
      const fishRaw = Array.isArray(images.fish) ? images.fish : []
      if (fishRaw.length > ARCHIVE_LIMITS.fish) {
        throw new Error('存档里的自定义鱼太多（上限 ' + ARCHIVE_LIMITS.fish + ' 张）')
      }
      const normalizeImage = (item, kind, maxChars) => {
        if (item === null || typeof item !== 'object') return null
        if (typeof item.dataUrl !== 'string' || item.dataUrl.slice(0, 11) !== 'data:image/') return null
        if (item.dataUrl.length > maxChars) return null
        return {
          name: typeof item.name === 'string' ? item.name.slice(0, ARCHIVE_LIMITS.label) : 'image',
          dataUrl: item.dataUrl,
          w: Number.isFinite(item.w) ? Math.max(1, Math.round(item.w)) : 0,
          h: Number.isFinite(item.h) ? Math.max(1, Math.round(item.h)) : 0,
          kind,
          flip: kind === 'fish' ? item.flip !== false : false,
        }
      }
      const fish = fishRaw.map((item) => normalizeImage(item, 'fish', ARCHIVE_LIMITS.imageChars)).filter((item) => item !== null)
      const bgRaw = images.bg === null || images.bg === undefined ? null : normalizeImage(images.bg, 'bg', ARCHIVE_LIMITS.bgChars)
      const totalChars = fish.reduce((sum, item) => sum + item.dataUrl.length, 0) + (bgRaw === null ? 0 : bgRaw.dataUrl.length)
      if (totalChars > ARCHIVE_LIMITS.totalChars) throw new Error('存档里的图片总大小超出上限')
      const settingsIn = data.settings !== null && typeof data.settings === 'object' && !Array.isArray(data.settings) ? data.settings : {}
      // 缺的设置用默认值补齐，未知设置/字段被忽略：旧存档可用，新插件加设置也兼容。
      const settings = sanitizeSettings({ ...DEFAULTS, ...settingsIn })
      if (fish.length === 0) settings.useCustomFish = false
      if (bgRaw === null && settings.bg === 'image') settings.bg = 'gradient'
      return { settings, fish, bg: bgRaw }
    }

    /** 把 parseArchive 的结果应用到本插件：图片库整体替换 + 设置整体替换。 */
    async function applyArchive(parsed) {
      const fishRecords = parsed.fish.map((item) => ({ id: newImageId(), ...item }))
      const bgRecord = parsed.bg === null ? null : { id: newImageId(), ...parsed.bg }
      await withStore('readwrite', (store) => store.clear())
      await withStore('readwrite', (store) => {
        for (const record of fishRecords) store.put(record)
        if (bgRecord !== null) store.put(bgRecord)
        return undefined
      })
      imageElements.clear()
      for (const record of fishRecords) {
        await loadElement(record.dataUrl).then((image) => { imageElements.set(record.id, image) }).catch(() => {})
      }
      if (bgRecord !== null) {
        await loadElement(bgRecord.dataUrl).then((image) => { imageElements.set(bgRecord.id, image) }).catch(() => {})
      }
      imageSpriteCache.clear()
      spriteSetCache = { version: '', list: [] }
      imageStore.publish({ list: fishRecords, bg: bgRecord, loading: false })
      settingsStore.update(parsed.settings)
    }

    function readArchiveFile(file) {
      if (file === undefined || file === null) return Promise.reject(new Error('没有选择文件'))
      if (file.size > ARCHIVE_LIMITS.fileBytes) return Promise.reject(new Error('存档文件太大（上限约 24MB）'))
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          try {
            resolve(JSON.parse(String(reader.result || '')))
          } catch {
            reject(new Error('存档文件不是合法的 JSON'))
          }
        }
        reader.onerror = () => reject(new Error('读取存档文件失败'))
        reader.readAsText(file)
      })
    }

    /** 导出并触发浏览器下载；返回生成的存档对象。 */
    async function exportArchiveDownload() {
      let version = ''
      try {
        const response = await fetch('/dsh-deepseekfish/api/about', { cache: 'no-store' })
        if (response.ok) {
          const data = await response.json()
          if (data !== null && typeof data.version === 'string') version = data.version
        }
      } catch { /* 旧 Host 没有该接口时版本号留空即可 */ }
      const archive = buildArchive(version)
      const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'dsh-deepseekfish-archive-' + stampNow() + '.json'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
      return archive
    }

    /* ============================== 台词与配色 =========================== */

    const phrasePicker = { last: -1 }
    function pickPhrase() {
      if (PHRASES.length === 0) return ''
      if (PHRASES.length === 1) return PHRASES[0]
      let index = phrasePicker.last
      for (let guard = 0; guard < 8 && index === phrasePicker.last; guard++) {
        index = Math.floor(Math.random() * PHRASES.length)
      }
      phrasePicker.last = index
      return PHRASES[index]
    }

    /** 读宿主底色判断明暗（主题切换后 resize 时会重新判断）。 */
    function readBackgroundLuminance(canvas) {
      const probe = document.createElement('span')
      probe.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;'
        + 'color:var(--dsw-alias-label-primary)'
      ;(canvas.parentElement ?? document.body).appendChild(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(color)
      if (match === null) return 0
      return (0.2126 * Number(match[1]) + 0.7152 * Number(match[2]) + 0.0722 * Number(match[3])) / 255
    }

    function drawGradientFill(target, width, height, strength) {
      const gradient = target.createLinearGradient(0, 0, width * 0.35, height)
      gradient.addColorStop(0, 'rgba(77, 107, 254, ' + (0.13 * strength) + ')')
      gradient.addColorStop(0.55, 'rgba(56, 198, 255, ' + (0.06 * strength) + ')')
      gradient.addColorStop(1, 'rgba(47, 211, 164, ' + (0.07 * strength) + ')')
      target.fillStyle = gradient
      target.fillRect(0, 0, width, height)
      const blob = (x, y, radius, inner) => {
        const radial = target.createRadialGradient(x, y, 0, x, y, radius)
        radial.addColorStop(0, inner)
        radial.addColorStop(1, 'rgba(0, 0, 0, 0)')
        target.fillStyle = radial
        target.fillRect(x - radius, y - radius, radius * 2, radius * 2)
      }
      blob(width * 0.24, height * 0.18, Math.max(width, height) * 0.5, 'rgba(56, 198, 255, ' + (0.10 * strength) + ')')
      blob(width * 0.8, height * 0.86, Math.max(width, height) * 0.42, 'rgba(77, 107, 254, ' + (0.11 * strength) + ')')
      blob(width * 0.52, height * 0.5, Math.max(width, height) * 0.34, 'rgba(47, 211, 164, ' + (0.05 * strength) + ')')
    }

    /**
     * 背景图填充：
     * - cover   按比例放大到盖满，居中裁掉多余部分
     * - contain 整张图完整显示，空出的地方垫一层主题水色渐变（不再留透明条）
     * - repeat  大图先缩到“舞台短边的一半”再平铺（保证看得出重复）；小图按原始像素平铺
     * - stretch 强行拉满，可能变形
     */
    function drawImageFill(target, image, fill, width, height, strength) {
      const imageWidth = image.naturalWidth || image.width
      const imageHeight = image.naturalHeight || image.height
      if (imageWidth <= 0 || imageHeight <= 0) return
      const widthRatio = width / imageWidth
      const heightRatio = height / imageHeight
      if (fill === 'stretch') {
        target.drawImage(image, 0, 0, width, height)
        return
      }
      if (fill === 'repeat') {
        const scale = Math.min(1, (Math.min(width, height) * 0.5) / Math.max(imageWidth, imageHeight))
        const tileWidth = Math.max(1, imageWidth * scale)
        const tileHeight = Math.max(1, imageHeight * scale)
        for (let y = 0; y < height; y += tileHeight) {
          for (let x = 0; x < width; x += tileWidth) {
            // 多画 0.5px，避免相邻平铺块之间出现细缝。
            target.drawImage(image, x, y, tileWidth + 0.5, tileHeight + 0.5)
          }
        }
        return
      }
      const scale = fill === 'contain' ? Math.min(widthRatio, heightRatio) : Math.max(widthRatio, heightRatio)
      const drawWidth = imageWidth * scale
      const drawHeight = imageHeight * scale
      const drawX = (width - drawWidth) / 2
      const drawY = (height - drawHeight) / 2
      if (fill === 'contain') drawGradientFill(target, width, height, strength ?? 1)
      target.drawImage(image, drawX, drawY, drawWidth, drawHeight)
    }

    /* ============================== 场景渲染器 =========================== */

    /**
     * 在 canvas 上挂一缸鱼。
     * @param canvas 展示用画布（CSS 尺寸即舞台尺寸）。
     * @param options settings/chatMode/sprites/onFed/onBubble
     */
    function attachScene(canvas, options) {
      const context = canvas.getContext('2d')
      const idle = { feed() {}, dispose() {} }
      if (context === null) return idle
      const media = window.matchMedia('(prefers-reduced-motion: reduce)')
      const fish = []
      const foods = []
      const ripples = []
      let width = 0
      let height = 0
      let ratio = 1
      let bgRatio = 1
      let palette = 0
      let sprites = { version: '', list: [] }
      let backgroundKey = ''
      let frame = 0
      let lastPaint = 0
      let lastNow = performance.now()
      let slowFrames = 0
      let pointerX = -1e5
      let pointerY = -1e5
      let pointerMovedAt = 0
      let nextIdleBubble = 0
      let disposed = false

      /** 鱼的移动速度倍率（settings.speed，100% 为默认，范围 20–300%）。 */
      function speedFactor() {
        const raw = Number(options.settings().speed)
        return clamp(Number.isFinite(raw) ? raw / 100 : 1, 0.2, 3)
      }

      function makeFish() {
        const angle = Math.random() * Math.PI * 2
        const speed = random(12, 26) * speedFactor()
        return {
          factor: Math.random(),
          spriteIndex: 0,
          grow: 1,
          eaten: 0,
          x: random(0, Math.max(1, width - 40)),
          y: random(0, Math.max(1, height - 40)),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          angle,
          facing: Math.cos(angle) >= 0 ? -1 : 1,
          panicUntil: 0,
        }
      }

      function sizeOf(item) {
        const settings = options.settings()
        const spread = settings.spread / 100
        const raw = settings.baseSize * (1 + spread * (item.factor * 2 - 1)) * item.grow
        return clamp(raw, 8, 160)
      }

      function syncCount() {
        const settings = options.settings()
        const want = Math.round(settings.count)
        while (fish.length < want) fish.push(makeFish())
        while (fish.length > want) fish.pop()
      }

      function backgroundSignature() {
        const settings = options.settings()
        return settings.bg + '|' + settings.bgFill + '|' + settings.bgOpacity + '|' + options.backgroundKey() + '|' + palette
      }

      /**
       * 背景画在单独一张静态画布（底下那层）上：只有背景设置/尺寸/主题变化时才重画，
       * 鱼那层每帧只画鱼，不再整张重铺背景，省掉每帧一次全画布底图合成。
       */
      function bakeBackground() {
        const signature = backgroundSignature()
        if (signature === backgroundKey) return
        backgroundKey = signature
        const settings = options.settings()
        const target = options.backdrop ? options.backdrop() : null
        if (target === null) return
        const painter = target.getContext('2d')
        if (painter === null) return
        painter.setTransform(1, 0, 0, 1, 0, 0)
        painter.clearRect(0, 0, target.width, target.height)
        if (settings.bg === 'none' || width <= 0 || height <= 0) return
        const strength = PALETTES[palette].water
        const opacity = clamp(settings.bgOpacity / 100, 0, 1)
        painter.imageSmoothingEnabled = true
        painter.imageSmoothingQuality = 'high'
        painter.scale(target.width / width, target.height / height)
        painter.globalAlpha = opacity
        if (settings.bg === 'gradient') {
          drawGradientFill(painter, width, height, strength)
        } else {
          const record = options.bgImage()
          if (record !== null && record.image !== null && record.image.complete) {
            drawImageFill(painter, record.image, settings.bgFill, width, height, strength)
          } else {
            drawGradientFill(painter, width, height, strength * 0.8)
          }
        }
        painter.globalAlpha = 1
      }

      function drawFish(item, now, alpha) {
        const list = sprites.list
        if (list.length === 0) return
        const sprite = list[item.spriteIndex % list.length].canvas
        const size = sizeOf(item)
        const settings = options.settings()
        const mode = settings.swim
        const phase = (now / 1000) * 7
        context.save()
        context.globalAlpha = alpha
        context.translate(item.x + size / 2, item.y + size / 2)
        // “平移”姿态：不左右翻转，保持固定朝向在页面里滑动。
        context.scale(mode === 'slide' ? 1 : item.facing, 1)
        if (mode === 'off' || mode === 'slide') {
          context.drawImage(sprite, -size / 2, -size / 2, size, size)
        } else if (mode === 'wave') {
          const sourceWidth = sprite.width / STRIPS
          const bandWidth = size / STRIPS
          for (let index = 0; index < STRIPS; index++) {
            const wave = Math.sin(phase - index * 0.85) * size * 0.05
            context.drawImage(sprite, index * sourceWidth, 0, sourceWidth, sprite.height,
              -size / 2 + index * bandWidth, -size / 2 + wave, bandWidth + 0.8, size)
          }
        } else {
          const sourceHeight = sprite.height / STRIPS
          const bandHeight = size / STRIPS
          for (let index = 0; index < STRIPS; index++) {
            const wave = Math.sin(phase - index * 0.85) * size * 0.05
            context.drawImage(sprite, 0, index * sourceHeight, sprite.width, sourceHeight,
              -size / 2, -size / 2 + index * bandHeight + wave, size, bandHeight + 1.2)
          }
        }
        context.restore()
      }

      function paint(now) {
        if (width <= 0 || height <= 0) return
        context.clearRect(0, 0, width, height)
        const chat = options.chatMode()
        if (!chat) {
          for (const ripple of ripples) {
            context.beginPath()
            context.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2)
            context.strokeStyle = 'rgba(120, 200, 255, ' + ripple.alpha + ')'
            context.lineWidth = 1.5
            context.stroke()
          }
          for (const food of foods) {
            context.beginPath()
            context.arc(food.x, food.y, 3, 0, Math.PI * 2)
            context.fillStyle = PALETTES[palette].food
            context.shadowColor = PALETTES[palette].glow
            context.shadowBlur = 7
            context.fill()
          }
          context.shadowBlur = 0
        }
        const alpha = chat ? 0.55 : 1
        for (const item of fish) drawFish(item, now, alpha)
      }

      function eatFood(item, food) {
        const index = foods.indexOf(food)
        if (index !== -1) foods.splice(index, 1)
        item.grow = Math.min(1.7, item.grow * 1.06)
        item.eaten += 1
        if (typeof options.onFed === 'function') options.onFed()
        if (item.eaten % 5 === 0) {
          const size = sizeOf(item)
          if (typeof options.onBubble === 'function') options.onBubble(pickPhrase(), item.x + size / 2, item.y + size / 2)
        }
      }

      function update(dt, now) {
        const settings = options.settings()
        const k = speedFactor()
        const set = options.sprites(palette)
        if (set.version !== sprites.version) {
          sprites = set
          const total = set.list.length
          for (const item of fish) item.spriteIndex = total > 0 ? Math.floor(Math.random() * total) : 0
        }
        syncCount()
        bakeBackground()
        const avoid = settings.avoid && now - pointerMovedAt < 1500
        const avoidDistance = settings.avoidDistance
        let pointerNearFood = false
        if (avoid) {
          for (const food of foods) {
            const dx = food.x - pointerX
            const dy = food.y - pointerY
            if (dx * dx + dy * dy < 4900) { pointerNearFood = true; break }
          }
        }
        if (!options.chatMode()) {
          for (let index = foods.length - 1; index >= 0; index--) {
            const food = foods[index]
            food.y += food.vy * dt
            if (food.y > height + 10) foods.splice(index, 1)
          }
          for (let index = ripples.length - 1; index >= 0; index--) {
            const ripple = ripples[index]
            ripple.radius += 46 * dt
            ripple.alpha -= 1.1 * dt
            if (ripple.alpha <= 0) ripples.splice(index, 1)
          }
        }
        for (const item of fish) {
          const size = sizeOf(item)
          const centerX = item.x + size / 2
          const centerY = item.y + size / 2
          let ax = Math.cos(item.angle) * 26 * k
          let ay = Math.sin(item.angle) * 26 * k
          item.angle += (Math.random() - 0.5) * 1.4 * dt
          const margin = 34
          if (centerX < margin) ax += (margin - centerX) * 7 * k
          else if (centerX > width - margin) ax -= (centerX - (width - margin)) * 7 * k
          if (centerY < margin) ay += (margin - centerY) * 7 * k
          else if (centerY > height - margin) ay -= (centerY - (height - margin)) * 7 * k
          if (avoid && !pointerNearFood) {
            const awayX = centerX - pointerX
            const awayY = centerY - pointerY
            const away = awayX * awayX + awayY * awayY
            if (away < avoidDistance * avoidDistance) {
              const distance = Math.max(Math.sqrt(away), 1)
              const push = (1 - distance / avoidDistance) * 950 * k
              ax += (awayX / distance) * push
              ay += (awayY / distance) * push
              item.panicUntil = now + 600
            }
          }
          if (Math.random() < 0.05 * dt * 60) {
            const dart = Math.random() * Math.PI * 2
            item.vx += Math.cos(dart) * 120 * k
            item.vy += Math.sin(dart) * 120 * k
            item.panicUntil = now + 600
          }
          let nearest = null
          let nearestSquared = ATTRACT * ATTRACT
          for (const food of foods) {
            const dx = food.x - centerX
            const dy = food.y - centerY
            const squared = dx * dx + dy * dy
            if (squared < nearestSquared) {
              nearestSquared = squared
              nearest = food
            }
          }
          if (nearest !== null) {
            const distance = Math.max(Math.sqrt(nearestSquared), 1)
            if (distance < 12) {
              eatFood(item, nearest)
            } else {
              const pull = (240 + (1 - distance / ATTRACT) * 240) * k
              ax += ((nearest.x - centerX) / distance) * pull
              ay += ((nearest.y - centerY) / distance) * pull
            }
          }
          item.vx += ax * dt
          item.vy += ay * dt
          const speed = Math.sqrt(item.vx * item.vx + item.vy * item.vy)
          const limit = (now < item.panicUntil ? 190 : 48) * k
          if (speed > limit) {
            item.vx = (item.vx / speed) * limit
            item.vy = (item.vy / speed) * limit
          }
          item.x += item.vx * dt
          item.y += item.vy * dt
          item.x = clamp(item.x, -size * 0.25, Math.max(0, width - size * 0.75))
          item.y = clamp(item.y, -size * 0.25, Math.max(0, height - size * 0.75))
          if (settings.swim !== 'slide') {
            const target = item.vx >= 0 ? -1 : 1
            item.facing += (target - item.facing) * Math.min(1, dt * 9)
            if (Math.abs(item.facing) < 0.06) item.facing = item.facing < 0 ? -0.06 : 0.06
          }
        }
        // 主页的 DS 鱼隔一段随机时间自己冒一句台词（和喂食彩蛋各自独立）。
        // 首次 32–52s 后，之后每 45–90s 冒一次；聊天页不冒，避免打扰阅读。
        if (!options.chatMode() && typeof options.onBubble === 'function') {
          if (nextIdleBubble === 0) nextIdleBubble = now + random(32000, 52000)
          else if (now >= nextIdleBubble) {
            nextIdleBubble = now + random(45000, 90000)
            if (fish.length > 0) {
              const item = fish[Math.floor(Math.random() * fish.length)]
              const size = sizeOf(item)
              options.onBubble(pickPhrase(), item.x + size / 2, item.y + size / 2)
            }
          }
        }
      }

      function loop(now) {
        frame = 0
        if (disposed) return
        if (document.hidden) return
        // settings.fps：0 = 自动（聊天页 25fps、主页 30fps、卡顿自动降帧）；1–120 = 固定上限帧率。
        // 固定档不再自动降帧，避免和用户设定的值打架。
        const wanted = options.settings().fps || 0
        const interval = wanted > 0
          ? Math.max(8, Math.round(1000 / wanted))
          : (slowFrames > 20 ? 60 : (options.chatMode() ? 40 : 33))
        if (now - lastPaint >= interval) {
          const dt = clamp((now - lastNow) / 1000, 0.001, 0.08)
          lastNow = now
          const started = performance.now()
          update(dt, now)
          paint(now)
          lastPaint = now
          const cost = performance.now() - started
          slowFrames = cost > 12 ? Math.min(80, slowFrames + 2) : Math.max(0, slowFrames - 1)
        }
        frame = requestAnimationFrame(loop)
      }

      function start() {
        if (disposed || frame !== 0 || media.matches) return
        lastNow = performance.now()
        lastPaint = 0
        frame = requestAnimationFrame(loop)
      }

      function stop() {
        if (frame !== 0) cancelAnimationFrame(frame)
        frame = 0
      }

      function resize() {
        const rect = canvas.getBoundingClientRect()
        const dpr = window.devicePixelRatio || 1
        // 鱼层：聊天页只当背景，1× 就够（省一半以上像素）；主页保持 1.5×。
        ratio = Math.min(options.chatMode() ? 1 : 1.5, dpr)
        width = Math.max(0, Math.round(rect.width))
        height = Math.max(0, Math.round(rect.height))
        const physicalWidth = Math.max(1, Math.round(width * ratio))
        const physicalHeight = Math.max(1, Math.round(height * ratio))
        if (canvas.width !== physicalWidth || canvas.height !== physicalHeight) {
          canvas.width = physicalWidth
          canvas.height = physicalHeight
        }
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        // 背景层保持 2× 以内的清晰度（壁纸不糊）。
        const backdrop = options.backdrop ? options.backdrop() : null
        if (backdrop !== null) {
          bgRatio = Math.min(2, dpr)
          const bw = Math.max(1, Math.round(width * bgRatio))
          const bh = Math.max(1, Math.round(height * bgRatio))
          if (backdrop.width !== bw || backdrop.height !== bh) {
            backdrop.width = bw
            backdrop.height = bh
          }
        }
        if (width <= 0 || height <= 0) return
        palette = readBackgroundLuminance(canvas) > 0.55 ? 1 : 0
        backgroundKey = ''
        bakeBackground()
        syncCount()
        for (const item of fish) {
          const size = sizeOf(item)
          item.x = clamp(item.x, -size * 0.25, Math.max(0, width - size * 0.75))
          item.y = clamp(item.y, -size * 0.25, Math.max(0, height - size * 0.75))
        }
        paint(performance.now())
      }

      function feed(x, y) {
        if (disposed || width <= 0 || height <= 0) return
        const px = clamp(x, 0, width)
        const py = clamp(y, 0, height)
        ripples.push({ x: px, y: py, radius: 6, alpha: 0.5 })
        while (ripples.length > 6) ripples.shift()
        if (media.matches) {
          let nearest = null
          let best = ATTRACT
          for (const item of fish) {
            const size = sizeOf(item)
            const distance = Math.sqrt((item.x + size / 2 - px) ** 2 + (item.y + size / 2 - py) ** 2)
            if (distance < best) { best = distance; nearest = item }
          }
          if (nearest !== null) {
            nearest.grow = Math.min(1.7, nearest.grow * 1.06)
            nearest.eaten += 1
            if (typeof options.onFed === 'function') options.onFed()
            if (nearest.eaten % 5 === 0) {
              const size = sizeOf(nearest)
              if (typeof options.onBubble === 'function') options.onBubble(pickPhrase(), nearest.x + size / 2, nearest.y + size / 2)
            }
          }
          ripples[ripples.length - 1].radius = 16
          paint(performance.now())
          return
        }
        if (foods.length >= 12) foods.shift()
        foods.push({ x: px, y: py, vy: random(18, 34) })
      }

      function onPointerMove(event) {
        const rect = canvas.getBoundingClientRect()
        pointerX = event.clientX - rect.left
        pointerY = event.clientY - rect.top
        pointerMovedAt = performance.now()
      }

      function onPointerLeave() {
        pointerX = -1e5
        pointerY = -1e5
      }

      function onVisibility() {
        if (document.hidden) stop()
        else start()
      }

      function onMotionChange() {
        if (media.matches) { stop(); paint(performance.now()) } else start()
      }

      const observer = new ResizeObserver(() => { resize() })
      observer.observe(canvas)
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave, { passive: true })
      document.addEventListener('visibilitychange', onVisibility)
      if (typeof media.addEventListener === 'function') media.addEventListener('change', onMotionChange)

      resize()
      if (media.matches) paint(performance.now())
      else start()

      return {
        feed,
        dispose() {
          if (disposed) return
          disposed = true
          stop()
          observer.disconnect()
          window.removeEventListener('pointermove', onPointerMove)
          window.removeEventListener('pointerleave', onPointerLeave)
          document.removeEventListener('visibilitychange', onVisibility)
          if (typeof media.removeEventListener === 'function') media.removeEventListener('change', onMotionChange)
          context.clearRect(0, 0, width, height)
        },
      }
    }

    /* =============================== 组件 ================================ */

    function useSettings() {
      return useSyncExternalStore(settingsStore.subscribe, settingsStore.get)
    }

    function useImages() {
      return useSyncExternalStore(imageStore.subscribe, imageStore.get)
    }

    function useStreak() {
      return useSyncExternalStore(streakStore.subscribe, streakStore.get)
    }

    /** 滑杆所在行的标记；拖动时用 React 状态统一驱动预览态，避免“先删行标记、再等重渲染”那一帧闪烁。 */
    const RowKeyContext = React.createContext(null)

    function useUi() {
      return useSyncExternalStore(uiStore.subscribe, uiStore.get)
    }

    function WhaleIcon(props) {
      return h('svg', {
        className: props.className,
        width: props.size,
        height: props.size,
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        'aria-hidden': true,
        focusable: 'false',
      }, h('path', { d: WHALE_PATH }))
    }

    /** 空白主页的空点击（不落在控件/输入框/已选文本上）才撒食。 */
    function isBlankClick(event) {
      if (event.button !== 0) return false
      const target = event.target
      if (!(target instanceof Element)) return false
      const frame = event.currentTarget
      if (!frame.contains(target)) return false
      if (target.closest(CONTROLS) !== null) return false
      const selection = window.getSelection()
      if (selection !== null && !selection.isCollapsed && frame.contains(selection.anchorNode)) return false
      return true
    }

    /** hero 装饰层：空白主页显示鱼群，聊天页按设置决定是否继续当背景。 */
    function AquariumLayer(props) {
      const settings = useSettings()
      const images = useImages()
      const hero = props.hero === true
      const visible = settings.master && (hero || settings.chat)
      const canvasRef = useRef(null)
      const bgCanvasRef = useRef(null)
      const handleRef = useRef(null)
      const bubbleTimer = useRef(0)
      const [bubble, setBubble] = useState(null)

      const showBubble = React.useCallback((text, x, y) => {
        if (typeof text !== 'string' || text === '') return
        setBubble({ text, x, y, key: Date.now() })
        if (bubbleTimer.current !== 0) window.clearTimeout(bubbleTimer.current)
        bubbleTimer.current = window.setTimeout(() => { bubbleTimer.current = 0; setBubble(null) }, 2800)
      }, [])

      useEffect(() => () => {
        if (bubbleTimer.current !== 0) window.clearTimeout(bubbleTimer.current)
      }, [])

      useEffect(() => {
        if (!visible) return
        const canvas = canvasRef.current
        if (canvas === null) return
        const handle = attachScene(canvas, {
          settings: () => settingsStore.value,
          chatMode: () => !hero,
          backdrop: () => bgCanvasRef.current,
          sprites: (paletteIndex) => spriteSet(paletteIndex),
          bgImage: () => {
            const record = imageStore.snapshot.bg
            if (record === null) return null
            return { image: imageElements.get(record.id) ?? null, id: record.id }
          },
          backgroundKey: () => {
            const record = imageStore.snapshot.bg
            if (record === null) return 'none'
            const image = imageElements.get(record.id)
            const ready = image !== undefined && image.complete ? 'ready' : 'pending'
            return record.id + ':' + imageStore.snapshot.version + ':' + ready
          },
          onFed: () => streakStore.record(),
          onBubble: showBubble,
        })
        handleRef.current = handle
        return () => {
          handleRef.current = null
          handle.dispose()
        }
      }, [visible, hero, showBubble])

      // 聊天的 Conversation 根只有 hero 相位开了 isolation；聊天相位下 z-index:-1 的层会掉到
      // 根背景后面（鱼和玻璃都看不见）。给承载我们的那个 data-phase 根临时加 isolation，
      // 让负层重新落在“根背景之上、正文之下”，卸载时还原。
      useEffect(() => {
        if (!visible || hero) return
        const canvas = canvasRef.current
        let root = canvas === null ? null : canvas.parentElement
        while (root !== null && !(root instanceof Element && root.hasAttribute('data-phase'))) {
          root = root.parentElement
        }
        if (root === null) return
        const previous = root.style.isolation
        root.style.isolation = 'isolate'
        root.setAttribute('data-dsh-fish-isolated', '')
        return () => {
          root.style.isolation = previous
          root.removeAttribute('data-dsh-fish-isolated')
        }
      }, [visible, hero])

      const onClick = React.useCallback((event) => {
        const handle = handleRef.current
        const canvas = canvasRef.current
        if (handle === null || canvas === null) return
        if (!hero || !isBlankClick(event)) return
        const rect = canvas.getBoundingClientRect()
        handle.feed(event.clientX - rect.left, event.clientY - rect.top)
      }, [hero])

      const layerRef = useRef(null)
      const glassRef = useRef(null)
      useEffect(() => {
        if (!visible || layerRef.current === null) return
        if (settings.glassColor !== '') {
          layerRef.current.style.setProperty('--dsf-glass-ink', settings.glassColor)
          return
        }
        const probe = document.createElement('span')
        probe.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;color:var(--dsw-alias-label-primary)'
        ;(canvasRef.current?.parentElement ?? document.body).appendChild(probe)
        const color = getComputedStyle(probe).color
        probe.remove()
        const match = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(color)
        const luminance = match === null ? 0 : (0.2126 * Number(match[1]) + 0.7152 * Number(match[2]) + 0.0722 * Number(match[3])) / 255
        layerRef.current.style.setProperty('--dsf-glass-ink', luminance > 0.5 ? '#0b0e13' : '#f6f7f9')
      }, [visible, settings.glassColor])
      // 玻璃板：按聊天页“正文列”和滚动区实测位置来放，不再按固定宽度硬画。
      // 正文列会被右侧面板（--dsh-chat-end-inset）、滚动条宽度、用户自定义正文宽度影响，
      // 所以都用 getBoundingClientRect 算中心与可用空间；只在布局变化时重测（不再逐帧轮询，
      // 避免每帧强制回流；ResizeObserver 默认看 content-box，padding 变化也会触发）。
      useEffect(() => {
        if (!visible || hero || settings.glass !== true) return
        const layer = layerRef.current
        const glass = glassRef.current
        const canvas = canvasRef.current
        if (layer === null || glass === null || canvas === null) return
        let body = canvas.parentElement
        while (body !== null && body.getAttribute('data-conversation-content') === null && body.getBoundingClientRect().height <= 0) {
          body = body.parentElement
        }
        if (body === null) return
        let frame = 0
        let lastLayout = ''
        let lastBottom = -1
        const measure = () => {
          const current = settingsStore.value
          const bodyRect = body.getBoundingClientRect()
          if (bodyRect.width <= 0 || bodyRect.height <= 0) return
          const scroll = body.querySelector('[data-conversation-scroll]')
          const scrollRect = scroll === null ? bodyRect : scroll.getBoundingClientRect()
          const scrollStyle = getComputedStyle(scroll === null ? body : scroll)
          const padStart = Number.parseFloat(scrollStyle.paddingInlineStart || scrollStyle.paddingLeft) || 0
          const padEnd = Number.parseFloat(scrollStyle.paddingInlineEnd || scrollStyle.paddingRight) || 0
          const clientWidth = scroll === null ? body.clientWidth : scroll.clientWidth
          // 正文列的中心 = 滚动区内容盒（去掉 padding 和滚动条）的中心
          const contentCenter = scrollRect.left - bodyRect.left + padStart + Math.max(0, clientWidth - padStart - padEnd) / 2
          let cardTop = bodyRect.bottom
          let cardRect = null
          body.querySelectorAll('[data-composer-card]').forEach((card) => {
            const rect = card.getBoundingClientRect()
            if (rect.height > 0 && rect.top > bodyRect.top && rect.top < cardTop) {
              cardTop = rect.top
              cardRect = rect
            }
          })
          let contentWidth = Number.parseFloat(getComputedStyle(body).getPropertyValue('--dsh-chat-content-width'))
          if (!Number.isFinite(contentWidth) || contentWidth <= 0) {
            contentWidth = cardRect === null ? Math.min(880, Math.max(680, bodyRect.width * 0.64)) : Math.max(0, cardRect.width - 32)
          }
          const safe = 8
          // 以正文列为中心向两侧扩展，同时保证不越过 .body 两侧安全边、也不吃到右侧面板。
          const room = Math.max(0, Math.min(contentCenter, bodyRect.width - contentCenter)) - safe
          const maxWidth = Math.max(1, Math.min(1120, room * 2, bodyRect.width - safe * 2))
          const baseWidth = Math.max(Math.min(680, maxWidth), Math.min(contentWidth, maxWidth))
          const grow = Math.min(1, Math.max(0, current.glassWidth / 100))
          const width = Math.max(1, Math.min(maxWidth, baseWidth + (maxWidth - baseWidth) * grow))
          const center = Math.max(safe + width / 2, Math.min(bodyRect.width - safe - width / 2, contentCenter))
          const left = Math.round(center - width / 2)
          const layout = Math.round(width) + ':' + left
          if (layout !== lastLayout) {
            lastLayout = layout
            glass.style.left = left + 'px'
            glass.style.width = Math.round(width) + 'px'
          }
          if (cardRect === null) {
            if (lastBottom !== 150) {
              lastBottom = 150
              layer.style.removeProperty('--dsf-glass-bottom')
            }
            return
          }
          const bottom = Math.max(0, Math.round(bodyRect.bottom - cardTop + 14))
          if (bottom !== lastBottom) {
            lastBottom = bottom
            layer.style.setProperty('--dsf-glass-bottom', bottom + 'px')
          }
        }
        // 布局变化时合并到下一帧测一次；消息流式输出/输入框变高/右侧面板开合都会触发 ResizeObserver。
        const schedule = () => {
          if (frame !== 0) return
          frame = window.requestAnimationFrame(() => { frame = 0; measure() })
        }
        const observer = new ResizeObserver(schedule)
        observer.observe(body)
        const scrollEl = body.querySelector('[data-conversation-scroll]')
        if (scrollEl !== null && scrollEl !== body) observer.observe(scrollEl)
        const cardEl = body.querySelector('[data-composer-card]')
        if (cardEl !== null) observer.observe(cardEl)
        window.addEventListener('resize', schedule)
        // 刚进聊天页时右侧面板/输入框可能晚一拍挂好，补两次轻量测量即可。
        const late1 = window.setTimeout(schedule, 120)
        const late2 = window.setTimeout(schedule, 600)
        measure()
        schedule()
        return () => {
          if (frame !== 0) window.cancelAnimationFrame(frame)
          observer.disconnect()
          window.removeEventListener('resize', schedule)
          window.clearTimeout(late1)
          window.clearTimeout(late2)
          layer.style.removeProperty('--dsf-glass-bottom')
          glass.style.removeProperty('left')
          glass.style.removeProperty('width')
        }
      }, [visible, hero, settings.glass, settings.glassWidth])

      const glass = visible && !hero && settings.glass === true
      return h('div', { className: 'dsf-layer', onClick, ref: layerRef },
        visible
          ? h('canvas', { ref: bgCanvasRef, className: 'dsf-bgcanvas', 'aria-hidden': true, 'data-dsh-deepseekfish-bg': '' })
          : null,
        visible
          ? h('canvas', { ref: canvasRef, className: 'dsf-canvas', 'aria-hidden': true, 'data-dsh-deepseekfish': '' })
          : null,
        glass
          ? h('div', {
            ref: glassRef,
            className: 'dsf-glass',
            'aria-hidden': true,
            'data-dsh-glass': '',
            style: {
              '--dsf-glass-blur': settings.glassBlur + 'px',
              '--dsf-glass-tint': String(settings.glassTint),
              '--dsf-glass-shadow-alpha': (0.36 * settings.glassShadow / 100).toFixed(3),
            },
          })
          : null,
        bubble !== null
          ? h('div', { className: 'dsf-bubble', key: bubble.key, style: { left: bubble.x + 'px', top: bubble.y + 'px' } }, bubble.text)
          : null,
        props.children)
    }

    /** 侧栏底部、设置旁边的总开关（保留原按钮，文案与配色跟随主题）。 */
    function MasterButton(props) {
      const settings = useSettings()
      useStreak()
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const wide = props.wide !== false
      const active = settings.master
      const live = streakStore.liveCount()
      const title = [t('button.label'), active ? t('button.on') : t('button.off')]
      if (live > 0) title.push(t('button.streak', { 0: live }))
      if (active) title.push(t('button.hint'))
      return h('div', { className: 'dsf-foot', 'data-wide': wide ? 'true' : 'false' },
        h('button', {
          type: 'button',
          className: 'dsf-toggle',
          'data-active': active || undefined,
          'aria-pressed': active ? 'true' : 'false',
          'aria-label': t('button.label'),
          title: title.join(' · '),
          onClick: () => { settingsStore.update({ master: !active }) },
        },
          h(WhaleIcon, { size: wide ? 16 : 18, className: 'dsf-icon' }),
          wide ? h('span', { className: 'dsf-label' }, t('button.label')) : null,
          live > 0
            ? h('span', { className: 'dsf-count', 'aria-live': 'polite' }, t('button.streakShort', { 0: live }))
            : null,
        ))
    }

    /** 左栏新入口的图标。 */
    function NavIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 18
      // 侧栏「fish setting✨」的图标换成像素风插件 logo（与贪吃鱼按钮同一个图）。
      return h('img', {
        src: LOGO_PX,
        width: size,
        height: size,
        alt: '',
        draggable: false,
        className: 'dsf-nav dsf-nav-logo',
        'aria-hidden': true,
      })
    }

    /* ------------------------------- 设置零件 ------------------------------ */

    function Section(props) {
      return h('section', { className: 'dsf-section' },
        h('div', { className: 'dsf-section-head' },
          h('h3', { className: 'dsf-section-title' }, props.title),
          props.subtitle ? h('p', { className: 'dsf-section-sub' }, props.subtitle) : null),
        h('div', { className: 'dsf-rows' }, props.children))
    }

    function Row(props) {
      const ui = useUi()
      const dragging = ui.preview === true && props.rowId !== undefined && props.rowId !== null && ui.previewRow === props.rowId
      return h('div', { className: 'dsf-row', 'data-dsf-dragging': dragging ? '' : undefined },
        h('div', { className: 'dsf-row-text' },
          h('div', { className: 'dsf-row-title' }, props.title),
          props.desc ? h('div', { className: 'dsf-row-desc' }, props.desc) : null),
        props.children
          ? h('div', { className: 'dsf-row-ctrl' }, h(RowKeyContext.Provider, { value: props.rowId ?? null }, props.children))
          : null)
    }

    function Switch(props) {
      return h('button', {
        type: 'button',
        role: 'switch',
        className: 'dsf-switch',
        'data-on': props.checked || undefined,
        'aria-checked': props.checked ? 'true' : 'false',
        'aria-label': props.label,
        onClick: () => { props.onChange(!props.checked) },
      }, h('span', { className: 'dsf-switch-thumb', 'aria-hidden': true }))
    }

    /** 灵动岛式选择器：收起是胶囊；点开后菜单悬浮在弹窗之上，从胶囊位置原地向四周展开。 */
    function Select(props) {
      const settings = useSettings()
      const [open, setOpen] = useState(false)
      const [active, setActive] = useState(-1)
      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const popRef = useRef(null)
      const innerRef = useRef(null)
      const geoRef = useRef(null)
      const rafRef = useRef(0)
      const closingRef = useRef(false)
      const options = props.options
      const selectedIndex = Math.max(0, options.findIndex((option) => option.value === props.value))
      const current = options.find((option) => option.value === props.value) ?? options[0]

      // 用 rAF 驱动：矩形从胶囊位置插值到列表位置（以胶囊中心为锚点向四周展开），
      // 胶囊与面板交叉淡化、选项后半段淡入；开/关时长来自设置（默认 200ms）。
      const applyPanel = (p) => {
        const pop = popRef.current
        const inner = innerRef.current
        const trigger = triggerRef.current
        const geo = geoRef.current
        if (pop === null || inner === null || geo === null) return
        const at = (key) => geo.from[key] + (geo.to[key] - geo.from[key]) * p
        pop.style.left = at('left').toFixed(2) + 'px'
        pop.style.top = at('top').toFixed(2) + 'px'
        pop.style.width = at('width').toFixed(2) + 'px'
        pop.style.height = at('height').toFixed(2) + 'px'
        pop.style.backgroundColor = 'color-mix(in srgb, var(--dsf-pop-bg) ' + Math.round(p * 100) + '%, var(--dsf-island-bg))'
        if (trigger !== null) {
          trigger.style.opacity = Math.max(0, Math.min(1, (0.3 - p) / 0.3)).toFixed(3)
          trigger.style.pointerEvents = p >= 0.3 ? 'none' : ''
        }
        pop.style.opacity = Math.max(0, Math.min(1, p / 0.2)).toFixed(3)
        const q = Math.max(0, Math.min(1, (p - 0.25) / 0.55))
        inner.style.opacity = q.toFixed(3)
        inner.style.transform = 'scale(' + (0.96 + 0.04 * q).toFixed(3) + ')'
      }

      const measureGeo = () => {
        const trigger = triggerRef.current
        const pop = popRef.current
        if (trigger === null || pop === null) return null
        const tr = trigger.getBoundingClientRect()
        const saved = { left: pop.style.left, top: pop.style.top, width: pop.style.width, height: pop.style.height, visibility: pop.style.visibility }
        pop.style.left = '0px'; pop.style.top = '0px'
        pop.style.width = 'max-content'; pop.style.height = 'auto'
        pop.style.visibility = 'hidden'
        const natural = pop.getBoundingClientRect()
        pop.style.left = saved.left; pop.style.top = saved.top
        pop.style.width = saved.width; pop.style.height = saved.height
        pop.style.visibility = saved.visibility
        const w = Math.max(Math.ceil(tr.width), Math.ceil(natural.width))
        const h = Math.max(Math.ceil(tr.height), Math.ceil(natural.height))
        const margin = 10
        const dialog = rootRef.current === null ? null : rootRef.current.closest('.dsf-dialog')
        const hr = dialog === null ? null : dialog.getBoundingClientRect()
        const loX = Math.max(margin, hr === null ? margin : hr.left + 8)
        const hiX = Math.min(window.innerWidth - margin, hr === null ? window.innerWidth - margin : hr.right - 8)
        const loY = Math.max(margin, hr === null ? margin : hr.top + 8)
        const hiY = Math.min(window.innerHeight - margin, hr === null ? window.innerHeight - margin : hr.bottom - 8)
        let left = tr.left + tr.width / 2 - w / 2
        let top = tr.top + tr.height / 2 - h / 2
        left = Math.max(loX, Math.min(left, Math.max(loX, hiX - w)))
        top = Math.max(loY, Math.min(top, Math.max(loY, hiY - h)))
        return { from: { left: tr.left, top: tr.top, width: tr.width, height: tr.height }, to: { left, top, width: w, height: h } }
      }

      const finishClose = () => {
        const pop = popRef.current
        const trigger = triggerRef.current
        closingRef.current = false
        if (trigger !== null) {
          trigger.style.opacity = ''
          trigger.style.pointerEvents = ''
        }
        if (pop !== null) {
          pop.style.visibility = 'hidden'
          pop.style.opacity = ''
          pop.style.pointerEvents = ''
          pop.style.left = ''
          pop.style.top = ''
          pop.style.width = ''
          pop.style.height = ''
          pop.style.backgroundColor = ''
        }
        geoRef.current = null
      }

      const openSelect = () => {
        const pop = popRef.current
        const trigger = triggerRef.current
        if (pop === null || trigger === null) return
        window.cancelAnimationFrame(rafRef.current)
        closingRef.current = false
        trigger.style.opacity = '1'
        trigger.style.pointerEvents = ''
        pop.style.visibility = 'visible'
        pop.style.opacity = '0'
        pop.style.pointerEvents = 'none'
        const geo = measureGeo()
        if (geo === null) return
        geoRef.current = geo
        setOpen(true)
        setActive(selectedIndex)
        applyPanel(0)
        const duration = Math.max(40, settings.selectOpenMs)
        const start = performance.now()
        const step = (now) => {
          const t = Math.max(0, Math.min(1, (now - start) / duration))
          applyPanel(1 - Math.pow(1 - t, 3))
          if (t < 1) {
            rafRef.current = window.requestAnimationFrame(step)
          } else if (popRef.current !== null) {
            popRef.current.style.pointerEvents = 'auto'
          }
        }
        rafRef.current = window.requestAnimationFrame(step)
      }

      const closeSelect = (refocus) => {
        const pop = popRef.current
        if (pop === null || closingRef.current) return
        if (!open) { finishClose(); return }
        closingRef.current = true
        window.cancelAnimationFrame(rafRef.current)
        pop.style.pointerEvents = 'none'
        setOpen(false)
        setActive(-1)
        const duration = Math.max(40, settings.selectCloseMs)
        const start = performance.now()
        const step = (now) => {
          const t = Math.max(0, Math.min(1, (now - start) / duration))
          applyPanel(1 - Math.pow(t, 3))
          if (t < 1) {
            rafRef.current = window.requestAnimationFrame(step)
            return
          }
          finishClose()
          if (refocus && triggerRef.current !== null) triggerRef.current.focus({ preventScroll: true })
        }
        rafRef.current = window.requestAnimationFrame(step)
      }

      useEffect(() => {
        if (!open) return
        const onPointerDown = (event) => {
          const root = rootRef.current
          if (root !== null && event.target instanceof Node && !root.contains(event.target)) closeSelect(false)
        }
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopImmediatePropagation()
          closeSelect(true)
        }
        const onScroll = (event) => {
          const root = rootRef.current
          if (root !== null && event.target instanceof Node && root.contains(event.target)) return
          closeSelect(false)
        }
        const onResize = () => { closeSelect(false) }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        document.addEventListener('scroll', onScroll, true)
        window.addEventListener('resize', onResize)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
          document.removeEventListener('scroll', onScroll, true)
          window.removeEventListener('resize', onResize)
        }
      }, [open])

      useEffect(() => () => { window.cancelAnimationFrame(rafRef.current) }, [])

      const choose = (index) => {
        const option = options[index]
        if (option !== undefined && option.value !== props.value) props.onChange(option.value)
        closeSelect(true)
      }
      const onKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault()
          if (!open) { openSelect(); return }
          const step = event.key === 'ArrowDown' ? 1 : -1
          setActive((previous) => (previous < 0 ? selectedIndex : (previous + step + options.length) % options.length))
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (!open) { openSelect() } else { choose(active >= 0 ? active : selectedIndex) }
        } else if (event.key === 'Home' && open) {
          event.preventDefault()
          setActive(0)
        } else if (event.key === 'End' && open) {
          event.preventDefault()
          setActive(options.length - 1)
        } else if (event.key === 'Tab' && open) {
          closeSelect(false)
        }
      }

      return h('span', {
        ref: rootRef,
        className: 'dsf-picker',
        'data-open': open ? 'true' : undefined,
      },
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'dsf-picker-btn',
          'aria-label': props.label,
          'aria-haspopup': 'listbox',
          'aria-expanded': open ? 'true' : 'false',
          onClick: () => { if (open) closeSelect(true); else openSelect() },
          onKeyDown,
        },
          h('span', { className: 'dsf-picker-value' }, current === undefined ? '' : current.label),
          h('svg', { className: 'dsf-picker-chevron', width: 10, height: 10, viewBox: '0 0 10 10', 'aria-hidden': true },
            h('path', { d: 'M1.6 3.3 L5 6.9 L8.4 3.3', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }))),
        h('div', { ref: popRef, className: 'dsf-picker-pop', role: 'listbox', 'aria-label': props.label },
          h('div', { ref: innerRef, className: 'dsf-picker-inner' },
            options.map((option, index) => h('button', {
              key: option.value,
              type: 'button',
              role: 'option',
              className: 'dsf-picker-option',
              'aria-selected': option.value === props.value ? 'true' : 'false',
              'data-selected': option.value === props.value ? 'true' : undefined,
              'data-active': open && index === active ? 'true' : undefined,
              tabIndex: -1,
              onMouseEnter: () => { setActive(index) },
              onClick: () => { choose(index) },
            },
              h('span', { className: 'dsf-picker-option-label' }, option.label),
              h('span', { className: 'dsf-picker-check', 'aria-hidden': true }, '✓'))))))
    }

    const WAVE_W = 170
    const WAVE_H = 22
    const WAVE_PAD = 8
    const WAVE_KNOB_R = 7
    const WAVE_GAP = 9

    /** 从 from 到 to 的正弦波浪路径（填充段）；空段返回空串。 */
    function wavePath(from, to, centerY) {
      if (to - from < 1) return ''
      const amplitude = 3.8
      const period = 20
      let d = 'M ' + from.toFixed(1) + ' ' + centerY.toFixed(1)
      for (let x = from + 2; x < to - 1; x += 2) {
        const y = centerY + Math.sin(((x - from) / period) * Math.PI * 2) * amplitude
        d += ' L ' + x.toFixed(1) + ' ' + y.toFixed(1)
      }
      const lastY = centerY + Math.sin(((to - from) / period) * Math.PI * 2) * amplitude
      d += ' L ' + to.toFixed(1) + ' ' + lastY.toFixed(1)
      return d
    }

    /** 波浪滑杆：左侧已选段是浅灰蓝波浪，右侧未选段是细直线，滑块是圆点。 */
    function Slider(props) {
      const min = props.min
      const max = props.max
      const step = props.step ?? 1
      const value = props.value
      const disabled = props.disabled === true
      const trackRef = React.useRef(null)
      const draggingRef = React.useRef(false)
      const keyRef = React.useRef(false)
      const previewRef = React.useRef(false)
      const rowId = React.useContext(RowKeyContext)
      const ratio = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0
      const centerY = WAVE_H / 2
      const knobX = WAVE_PAD + ratio * (WAVE_W - 2 * WAVE_PAD)
      const wave = wavePath(WAVE_PAD, knobX, centerY)
      // 未选段的直线从圆点右侧隔一小段空隙才开始，随滑块前进同步后退。
      const baseStart = knobX + WAVE_KNOB_R + WAVE_GAP
      const baseEnd = WAVE_W - WAVE_PAD

      // 拖动 / 按键调整期间：让设置弹窗进入“只留这一行”的预览态。
      // 行标记与 preview 状态在同一个 React 提交里切换（Row 读 uiStore 渲染 data-dsf-dragging），
      // 不会出现“行标记先消失、弹窗还透明”的那一帧闪烁。
      const beginPreview = () => {
        if (previewRef.current || rowId === null) return
        previewRef.current = true
        uiStore.setPreview(true, rowId)
      }
      const endPreview = () => {
        if (!previewRef.current) return
        previewRef.current = false
        uiStore.setPreview(false)
      }
      useEffect(() => () => {
        if (!previewRef.current) return
        previewRef.current = false
        uiStore.setPreview(false)
      }, [])

      const commit = (clientX) => {
        const track = trackRef.current
        if (track === null) return
        const rect = track.getBoundingClientRect()
        const usable = Math.max(1, rect.width - 2 * WAVE_PAD)
        const raw = Math.min(1, Math.max(0, (clientX - rect.left - WAVE_PAD) / usable))
        const stepped = Math.round((min + raw * (max - min)) / step) * step
        const next = Math.min(max, Math.max(min, stepped))
        if (next !== value) props.onChange(next)
      }
      const onPointerDown = (event) => {
        if (disabled) return
        event.preventDefault()
        draggingRef.current = true
        try {
          if (typeof event.currentTarget.setPointerCapture === 'function') event.currentTarget.setPointerCapture(event.pointerId)
        } catch { /* 合成事件或已释放的指针 */ }
        if (typeof trackRef.current?.focus === 'function') trackRef.current.focus()
        beginPreview()
        commit(event.clientX)
      }
      const onPointerMove = (event) => {
        if (!draggingRef.current || disabled) return
        commit(event.clientX)
      }
      const onPointerUp = (event) => {
        draggingRef.current = false
        try {
          if (typeof event.currentTarget.releasePointerCapture === 'function') event.currentTarget.releasePointerCapture(event.pointerId)
        } catch { /* ignore */ }
        if (!keyRef.current) endPreview()
      }
      const onKeyDown = (event) => {
        if (disabled) return
        let next = value
        if (event.key === 'Home') next = min
        else if (event.key === 'End') next = max
        else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = value + step
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = value - step
        else if (event.key === 'PageUp') next = value + step * 5
        else if (event.key === 'PageDown') next = value - step * 5
        else return
        event.preventDefault()
        keyRef.current = true
        beginPreview()
        next = Math.min(max, Math.max(min, Math.round(next / step) * step))
        if (next !== value) props.onChange(next)
      }
      const onKeyUp = () => {
        keyRef.current = false
        if (!draggingRef.current) endPreview()
      }
      const onBlur = () => {
        keyRef.current = false
        if (!draggingRef.current) endPreview()
      }

      return h('span', { className: 'dsf-slider' + (disabled ? ' dsf-slider-disabled' : '') },
        h('span', {
          ref: trackRef,
          className: 'dsf-wave',
          role: 'slider',
          tabIndex: disabled ? -1 : 0,
          'aria-label': props.label,
          'aria-valuemin': min,
          'aria-valuemax': max,
          'aria-valuenow': value,
          'aria-valuetext': typeof props.format === 'function' ? props.format(value) : String(value) + (props.unit || ''),
          'aria-disabled': disabled ? 'true' : undefined,
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel: onPointerUp,
          onKeyDown,
          onKeyUp,
          onBlur,
        },
          h('svg', { width: WAVE_W, height: WAVE_H, viewBox: '0 0 ' + WAVE_W + ' ' + WAVE_H, 'aria-hidden': true },
            baseEnd - baseStart > 2
              ? h('line', { x1: baseStart, y1: centerY, x2: baseEnd, y2: centerY, className: 'dsf-wave-base' })
              : null,
            wave === '' ? null : h('path', { d: wave, className: 'dsf-wave-fill' }),
            h('circle', { cx: knobX, cy: centerY, r: WAVE_KNOB_R, className: 'dsf-wave-knob' }))),
        h('span', { className: 'dsf-slider-value' }, typeof props.format === 'function' ? props.format(value) : String(value) + (props.unit || '')))
    }

    /** 颜色选择：未设置时显示“自动”，选了颜色后可一键清除回自动。 */
    function ColorField(props) {
      const value = props.value
      return h('span', { className: 'dsf-color' },
        h('input', {
          type: 'color',
          className: 'dsf-color-input',
          'aria-label': props.label,
          value: value !== '' ? value : '#0b0e13',
          onChange: (event) => { props.onChange(event.target.value) },
        }),
        h('span', { className: 'dsf-color-text' }, value !== '' ? value : props.autoText),
        value !== ''
          ? h('button', { type: 'button', className: 'dsf-btn dsf-btn-quiet dsf-color-clear', onClick: () => { props.onChange('') } }, props.clearText)
          : null)
    }

    /* ------------------------------ 设置页面 ------------------------------ */

    const TABS = [
      { id: 'general', label: 'tab.general' },
      { id: 'school', label: 'tab.school' },
      { id: 'interact', label: 'tab.interact' },
      { id: 'glass', label: 'tab.glass' },
      { id: 'bg', label: 'tab.bg' },
      { id: 'fish', label: 'tab.fish' },
      { id: 'about', label: 'tab.about' },
    ]

    /** 设置弹窗：浮在当前页面之上；拖动滑杆时只保留被拖的那一行，方便直接看页面效果。 */
    function SettingsDialog(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const settings = useSettings()
      const images = useImages()
      const ui = useUi()
      const fishInput = useRef(null)
      const bgInput = useRef(null)
      const archiveInputRef = useRef(null)
      const dialogRef = useRef(null)
      const [busy, setBusy] = useState(false)
      const [version, setVersion] = useState(FALLBACK_VERSION)
      const [archiveBusy, setArchiveBusy] = useState(false)
      const [archivePending, setArchivePending] = useState(null)
      const [archiveNotice, setArchiveNotice] = useState(null)
      const open = ui.open

      // 关于页：版本号实时从 Host 读 package.json（不在前端写死）；打不开接口时显示 …。
      useEffect(() => {
        if (!open || ui.tab !== 'about') return
        let alive = true
        fetch('/dsh-deepseekfish/api/about', { cache: 'no-store' })
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => {
            if (alive && data !== null && typeof data.version === 'string' && data.version !== '') setVersion(data.version)
          })
          .catch(() => {})
        return () => { alive = false }
      }, [open, ui.tab])

      // 调试 / 自动化测试用：存档的导出、校验、导入（不影响正常使用）。
      useEffect(() => {
        window.__dsfArchive = { build: buildArchive, parse: parseArchive, apply: applyArchive, exportDownload: exportArchiveDownload, readFile: readArchiveFile }
        return () => { delete window.__dsfArchive }
      }, [])

      useEffect(() => {
        if (!open) return
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return
          // 灵动岛列表展开时，Esc 由列表自己关掉，不关整个弹窗。
          if (document.querySelector('.dsf-picker[data-open]') !== null) return
          event.preventDefault()
          event.stopPropagation()
          if (uiStore.value.preview) uiStore.setPreview(false)
          else uiStore.hide()
        }
        document.addEventListener('keydown', onKeyDown, true)
        const previous = document.activeElement
        const frame = window.requestAnimationFrame(() => {
          if (dialogRef.current !== null) dialogRef.current.focus({ preventScroll: true })
        })
        return () => {
          document.removeEventListener('keydown', onKeyDown, true)
          window.cancelAnimationFrame(frame)
          if (previous instanceof HTMLElement && previous.isConnected && typeof previous.focus === 'function') previous.focus({ preventScroll: true })
          uiStore.patch({ preview: false })
        }
      }, [open])

      const importFiles = React.useCallback(async (files, kind) => {
        const selected = files === null || files === undefined ? [] : Array.from(files)
        if (selected.length === 0) return
        setBusy(true)
        try { await imageStore.add(selected, kind) } finally { setBusy(false) }
      }, [])

      const exportArchive = async () => {
        if (archiveBusy) return
        setArchiveBusy(true)
        setArchiveNotice(null)
        try {
          const archive = await exportArchiveDownload()
          setArchiveNotice({
            kind: 'ok',
            text: t('archive.exported')
              .replace('{fish}', String(archive.images.fish.length))
              .replace('{bg}', archive.images.bg === null ? '0' : '1'),
          })
        } catch (error) {
          setArchiveNotice({ kind: 'error', text: t('archive.exportFailed') + '：' + (error instanceof Error ? error.message : String(error)) })
        } finally {
          setArchiveBusy(false)
        }
      }

      const onArchiveFile = async (event) => {
        const input = event.currentTarget
        const file = input.files && input.files[0] ? input.files[0] : null
        if (input !== null) input.value = ''
        if (file === null) return
        setArchiveNotice(null)
        setArchivePending(null)
        try {
          const raw = await readArchiveFile(file)
          const parsed = parseArchive(raw)
          setArchivePending({ fileName: file.name, parsed })
        } catch (error) {
          setArchiveNotice({ kind: 'error', text: t('archive.importFailed') + '：' + (error instanceof Error ? error.message : String(error)) })
        }
      }

      const confirmArchive = async () => {
        if (archivePending === null || archiveBusy) return
        setArchiveBusy(true)
        try {
          const parsed = archivePending.parsed
          await applyArchive(parsed)
          setArchivePending(null)
          setArchiveNotice({
            kind: 'ok',
            text: t('archive.imported')
              .replace('{fish}', String(parsed.fish.length))
              .replace('{bg}', parsed.bg === null ? '0' : '1'),
          })
        } catch (error) {
          setArchiveNotice({ kind: 'error', text: t('archive.importFailed') + '：' + (error instanceof Error ? error.message : String(error)) })
        } finally {
          setArchiveBusy(false)
        }
      }

      const onDrop = (kind) => (event) => {
        event.preventDefault()
        event.stopPropagation()
        importFiles(event.dataTransfer?.files, kind)
      }

      const prevent = (event) => { event.preventDefault() }

      const bgOn = settings.bg !== 'none'
      const bgRecord = images.bg
      // 旧版把背景图压到 192px；长边不超过 192 的基本就是被压过的老图，提示重新选择。
      const bgLowRes = bgRecord !== null && Math.max(bgRecord.w || 0, bgRecord.h || 0) <= 192
      const active = TABS.some((tab) => tab.id === ui.tab) ? ui.tab : 'general'

      if (!open) return null

      const panes = {
        general: h('div', { className: 'dsf-tabpane' },
          h(Section, { title: t('sec.general') },
            h(Row, { rowId: 'master', title: t('row.master'), desc: t('row.master.desc') },
              h(Switch, { checked: settings.master, onChange: (value) => settingsStore.update({ master: value }), label: t('row.master') })),
            h(Row, { rowId: 'chat', title: t('row.chat'), desc: t('row.chat.desc') },
              h(Switch, { checked: settings.chat, onChange: (value) => settingsStore.update({ chat: value }), label: t('row.chat') })),
            h(Row, { rowId: 'feed', title: t('row.feed'), desc: t('row.feed.desc') }),
            h(Row, { rowId: 'egg', title: t('row.egg'), desc: t('row.egg.desc') })),
          h(Section, { title: t('sec.picker') },
            h(Row, { rowId: 'selectOpenMs', title: t('row.selectOpenMs'), desc: t('row.selectOpenMs.desc') },
              h(Slider, { value: settings.selectOpenMs, min: 80, max: 900, step: 10, onChange: (value) => settingsStore.update({ selectOpenMs: value }), label: t('row.selectOpenMs'), unit: 'ms' })),
            h(Row, { rowId: 'selectCloseMs', title: t('row.selectCloseMs'), desc: t('row.selectCloseMs.desc') },
              h(Slider, { value: settings.selectCloseMs, min: 80, max: 900, step: 10, onChange: (value) => settingsStore.update({ selectCloseMs: value }), label: t('row.selectCloseMs'), unit: 'ms' }))),
          h(Section, { title: t('sec.archive') },
            h(Row, { rowId: 'archive', title: t('row.archive'), desc: t('row.archive.desc') },
              h('span', { className: 'dsf-inline' },
                h('button', { type: 'button', className: 'dsf-btn', disabled: archiveBusy || undefined, onClick: () => { void exportArchive() } }, t('archive.export')),
                h('button', { type: 'button', className: 'dsf-btn', disabled: archiveBusy || undefined, onClick: () => { archiveInputRef.current?.click() } }, t('archive.import')))),
            archivePending !== null
              ? h('div', { className: 'dsf-archive-confirm' },
                h('p', { className: 'dsf-note' }, t('archive.confirm')
                  .replace('{name}', archivePending.fileName)
                  .replace('{fish}', String(archivePending.parsed.fish.length))
                  .replace('{bg}', archivePending.parsed.bg === null ? '0' : '1')),
                h('span', { className: 'dsf-inline' },
                  h('button', { type: 'button', className: 'dsf-btn', disabled: archiveBusy || undefined, onClick: () => { void confirmArchive() } }, t('archive.confirmYes')),
                  h('button', { type: 'button', className: 'dsf-btn dsf-btn-quiet', disabled: archiveBusy || undefined, onClick: () => { setArchivePending(null) } }, t('archive.cancel'))))
              : null,
            archiveNotice !== null
              ? h('p', { className: 'dsf-note' + (archiveNotice.kind === 'error' ? ' dsf-note-warn' : ''), 'data-kind': archiveNotice.kind }, archiveNotice.text)
              : null)),
        school: h('div', { className: 'dsf-tabpane' },
          h(Section, { title: t('sec.swim') },
            h(Row, { rowId: 'swim', title: t('row.swim'), desc: t('row.swim.desc') },
              h(Select, {
                value: settings.swim,
                label: t('row.swim'),
                onChange: (value) => settingsStore.update({ swim: value }),
                options: [
                  { value: 'band', label: t('swim.band') },
                  { value: 'wave', label: t('swim.wave') },
                  { value: 'slide', label: t('swim.slide') },
                  { value: 'off', label: t('swim.off') },
                ],
              })),
            h(Row, { rowId: 'speed', title: t('row.speed'), desc: t('row.speed.desc') },
              h(Slider, { value: settings.speed, min: 20, max: 300, step: 5, onChange: (value) => settingsStore.update({ speed: value }), label: t('row.speed'), unit: '%' })),
            h(Row, { rowId: 'fps', title: t('row.fps'), desc: t('row.fps.desc') },
              h(Slider, {
                value: settings.fps,
                min: 0,
                max: 120,
                step: 1,
                label: t('row.fps'),
                format: (value) => value === 0 ? t('fps.auto') : value + 'fps',
                onChange: (value) => settingsStore.update({ fps: value }),
              })),
            h(Row, { rowId: 'count', title: t('row.count'), desc: t('row.count.desc') },
              h(Slider, { value: settings.count, min: 4, max: 60, onChange: (value) => settingsStore.update({ count: value }), label: t('row.count'), unit: '' })),
            h(Row, { rowId: 'baseSize', title: t('row.baseSize'), desc: t('row.baseSize.desc') },
              h(Slider, { value: settings.baseSize, min: 12, max: 64, onChange: (value) => settingsStore.update({ baseSize: value }), label: t('row.baseSize'), unit: 'px' })),
            h(Row, { rowId: 'spread', title: t('row.spread'), desc: t('row.spread.desc') },
              h(Slider, { value: settings.spread, min: 0, max: 100, onChange: (value) => settingsStore.update({ spread: value }), label: t('row.spread'), unit: '%' })))),
        interact: h('div', { className: 'dsf-tabpane' },
          h(Section, { title: t('sec.pointer') },
            h(Row, { rowId: 'avoid', title: t('row.avoid'), desc: t('row.avoid.desc') },
              h(Switch, { checked: settings.avoid, onChange: (value) => settingsStore.update({ avoid: value }), label: t('row.avoid') })),
            h(Row, { rowId: 'avoidDistance', title: t('row.avoidDistance'), desc: t('row.avoidDistance.desc') },
              h(Slider, { value: settings.avoidDistance, min: 40, max: 320, step: 10, disabled: !settings.avoid, onChange: (value) => settingsStore.update({ avoidDistance: value }), label: t('row.avoidDistance'), unit: 'px' })))),
        glass: h('div', { className: 'dsf-tabpane' },
          h(Section, { title: t('sec.glass') },
            h(Row, { rowId: 'glass', title: t('row.glass'), desc: t('row.glass.desc') },
              h(Switch, { checked: settings.glass, onChange: (value) => settingsStore.update({ glass: value }), label: t('row.glass') })),
            settings.glass ? h(Row, { rowId: 'glassBlur', title: t('row.glassBlur'), desc: t('row.glassBlur.desc') },
              h(Slider, { value: settings.glassBlur, min: 0, max: 40, onChange: (value) => settingsStore.update({ glassBlur: value }), label: t('row.glassBlur'), unit: 'px' })) : null,
            settings.glass ? h(Row, { rowId: 'glassTint', title: t('row.glassTint'), desc: t('row.glassTint.desc') },
              h(Slider, { value: settings.glassTint, min: 0, max: 60, onChange: (value) => settingsStore.update({ glassTint: value }), label: t('row.glassTint'), unit: '%' })) : null,
            settings.glass ? h(Row, { rowId: 'glassColor', title: t('row.glassColor'), desc: t('row.glassColor.desc') },
              h(ColorField, {
                value: settings.glassColor,
                label: t('glassColor.pick'),
                autoText: t('glassColor.auto'),
                clearText: t('glassColor.clear'),
                onChange: (value) => settingsStore.update({ glassColor: value }),
              })) : null,
            settings.glass ? h(Row, { rowId: 'glassWidth', title: t('row.glassWidth'), desc: t('row.glassWidth.desc') },
              h(Slider, { value: settings.glassWidth, min: 0, max: 100, onChange: (value) => settingsStore.update({ glassWidth: value }), label: t('row.glassWidth'), unit: '%' })) : null,
            settings.glass ? h(Row, { rowId: 'glassShadow', title: t('row.glassShadow'), desc: t('row.glassShadow.desc') },
              h(Slider, { value: settings.glassShadow, min: 0, max: 100, step: 5, onChange: (value) => settingsStore.update({ glassShadow: value }), label: t('row.glassShadow'), unit: '%' })) : null,
            h('p', { className: 'dsf-note' }, t('glass.hint')))),
        bg: h('div', { className: 'dsf-tabpane' },
          h(Section, { title: t('sec.bg') },
            h(Row, { rowId: 'bg', title: t('row.bg'), desc: t('row.bg.desc') },
              h(Switch, { checked: bgOn, onChange: (value) => settingsStore.update({ bg: value ? (settings.bg === 'none' ? 'gradient' : settings.bg) : 'none' }), label: t('row.bg') })),
            bgOn ? h(Row, { rowId: 'bgType', title: t('row.bgType'), desc: t('row.bgType.desc') },
              h(Select, {
                value: settings.bg === 'image' ? 'image' : 'gradient',
                label: t('row.bgType'),
                onChange: (value) => settingsStore.update({ bg: value }),
                options: [
                  { value: 'gradient', label: t('bg.gradient') },
                  { value: 'image', label: t('bg.image') },
                ],
              })) : null,
            bgOn && settings.bg === 'image' ? h(Row, { rowId: 'bgImage', title: t('row.bgImage'), desc: t('row.bgImage.desc') },
              h('span', { className: 'dsf-inline' },
                bgRecord !== null ? h('img', { className: 'dsf-bg-thumb', src: bgRecord.dataUrl, alt: '' }) : null,
                h('button', { type: 'button', className: 'dsf-btn', onClick: () => { bgInput.current?.click() } }, bgRecord === null ? t('bg.choose') : t('bg.change')),
                bgRecord !== null ? h('button', { type: 'button', className: 'dsf-btn dsf-btn-quiet', onClick: () => { imageStore.removeBackground() } }, t('bg.remove')) : null)) : null,
            bgOn && settings.bg === 'image' && bgLowRes ? h('p', { className: 'dsf-note dsf-note-warn' }, t('bg.reimport')) : null,
            bgOn && settings.bg === 'image' ? h(Row, { rowId: 'bgFill', title: t('row.bgFill'), desc: t('row.bgFill.desc') },
              h(Select, {
                value: settings.bgFill,
                label: t('row.bgFill'),
                onChange: (value) => settingsStore.update({ bgFill: value }),
                options: [
                  { value: 'cover', label: t('fill.cover') },
                  { value: 'contain', label: t('fill.contain') },
                  { value: 'repeat', label: t('fill.repeat') },
                  { value: 'stretch', label: t('fill.stretch') },
                ],
              })) : null,
            bgOn ? h(Row, { rowId: 'bgOpacity', title: t('row.bgOpacity'), desc: t('row.bgOpacity.desc') },
              h(Slider, { value: settings.bgOpacity, min: 0, max: 100, step: 5, onChange: (value) => settingsStore.update({ bgOpacity: value }), label: t('row.bgOpacity'), unit: '%' })) : null)),
        fish: h('div', { className: 'dsf-tabpane' },
          h(Section, { title: t('sec.fish'), subtitle: t('sec.fish.sub') },
            h(Row, { rowId: 'customFish', title: t('row.customFish'), desc: t('row.customFish.desc') },
              h(Switch, {
                checked: settings.useCustomFish && images.list.length > 0,
                onChange: (value) => settingsStore.update({ useCustomFish: value }),
                label: t('row.customFish'),
              })),
            h('div', {
              className: 'dsf-drop',
              onDragOver: prevent,
              onDrop: onDrop('fish'),
            },
              h('button', { type: 'button', className: 'dsf-btn', disabled: busy || undefined, onClick: () => { fishInput.current?.click() } }, busy ? t('fish.busy') : t('fish.add')),
              images.list.length === 0
                ? h('span', { className: 'dsf-empty' }, t('fish.empty'))
                : h('div', { className: 'dsf-thumbs' },
                  images.list.map((record) => h('span', { className: 'dsf-thumb', key: record.id },
                    h('img', { src: record.dataUrl, alt: record.name || '' }),
                    h('button', {
                      type: 'button',
                      className: 'dsf-thumb-flip',
                      'data-flipped': record.flip !== false || undefined,
                      title: record.flip !== false ? t('fish.mirrored') : t('fish.original'),
                      'aria-label': t('fish.flip') + ' ' + (record.name || ''),
                      onClick: () => { imageStore.flip(record.id) },
                    }, '⇋'),
                    h('button', {
                      type: 'button',
                      className: 'dsf-thumb-x',
                      'aria-label': t('fish.remove') + ' ' + (record.name || ''),
                      onClick: () => { imageStore.remove(record.id) },
                    }, '×')))),
            ),
            h('p', { className: 'dsf-note' }, t('fish.note')))),
        about: h('div', { className: 'dsf-tabpane dsf-about' },
          h('div', { className: 'dsf-about-hero' },
            h('div', { className: 'dsf-about-logo' },
              h('img', { src: LOGO_DATA_URL, alt: t('about.logoAlt'), draggable: false })),
            h('h3', { className: 'dsf-about-name' }, t('about.name')),
            h('p', { className: 'dsf-about-version' }, 'v' + version)),
          h('div', { className: 'dsf-about-links' },
            h('a', {
              className: 'dsf-about-link',
              href: 'https://github.com/3671654063/dsh-deepseekfish',
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': t('about.github'),
              title: t('about.github'),
            }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('path', { d: GITHUB_PATH }))),
            h('a', {
              className: 'dsf-about-link',
              href: 'https://www.npmjs.com/package/dsh-deepseekfish',
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': t('about.npm'),
              title: t('about.npm'),
            }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, h('path', { d: NPM_PATH }))))),
      }

      return h('div', {
        className: 'dsf-modal',
        'data-preview': ui.preview ? 'true' : undefined,
      },
        h('div', { className: 'dsf-backdrop', 'aria-hidden': true, onClick: () => { uiStore.hide() } }),
        h('section', {
          ref: dialogRef,
          className: 'dsf-dialog',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': t('page.title'),
          tabIndex: -1,
        },
          h('header', { className: 'dsf-dlg-head' },
            h('div', { className: 'dsf-head-text' },
              h('h2', { className: 'dsf-title' }, t('page.title')),
              h('p', { className: 'dsf-sub' }, t('page.subtitle'))),
            h('button', { type: 'button', className: 'dsf-dlg-close', 'aria-label': t('dialog.close'), onClick: () => { uiStore.hide() } }, '×')),
          h('nav', { className: 'dsf-tabs', role: 'tablist', 'aria-label': t('dialog.tabs') },
            TABS.map((tab) => h('button', {
              key: tab.id,
              type: 'button',
              role: 'tab',
              className: 'dsf-tab',
              'data-on': active === tab.id ? 'true' : undefined,
              'aria-selected': active === tab.id ? 'true' : 'false',
              onClick: () => { uiStore.setTab(tab.id) },
            }, t(tab.label)))),
          h('div', { className: 'dsf-dlg-body' + (active === 'about' ? ' dsf-dlg-body-about' : ''), role: 'tabpanel' }, panes[active]),
          active === 'about'
            ? null
            : h('footer', { className: 'dsf-dlg-foot' },
              h('span', { className: 'dsf-note dsf-dlg-hint' }, t('dialog.hint')),
              h('button', { type: 'button', className: 'dsf-btn-text', title: t('page.resetNote'), onClick: () => { settingsStore.reset() } }, t('page.reset')))),
        h('input', {
          ref: fishInput,
          type: 'file',
          accept: 'image/*',
          multiple: true,
          style: { display: 'none' },
          onChange: (event) => { importFiles(event.target.files, 'fish'); event.target.value = '' },
        }),
        h('input', {
          ref: bgInput,
          type: 'file',
          accept: 'image/*',
          style: { display: 'none' },
          onChange: (event) => { importFiles(event.target.files, 'bg'); event.target.value = '' },
        }),
        h('input', {
          ref: archiveInputRef,
          type: 'file',
          accept: 'application/json,.json',
          style: { display: 'none' },
          onChange: onArchiveFile,
        }),
      )
    }

    /* =============================== 贪吃鱼 =============================== */

    /** 像素风 DeepSeek 鲸鱼（20×14，朝左；朝右时水平翻转），当贪吃鱼的鱼头。 */
    const WHALE_PX = [
      '        ##   ##     ',
      '  ########   ###   #',
      ' ##########  #######',
      ' ###########  ##### ',
      '#############  ###  ',
      '#    ############   ',
      '##     #### #####   ',
      '##      #### ###    ',
      '##       #######    ',
      ' ##      ######     ',
      ' ##       #####     ',
      '  ###  ##  ###      ',
      '   #############    ',
      '    #######         ',
    ]

    /** 尾部文字“TOKEN”的 4×5 像素字模（按顺序循环排列）。 */
    const TOKEN_GLYPHS = {
      T: ['####', '.##.', '.##.', '.##.', '.##.'],
      O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
      K: ['#..#', '#.#.', '##..', '#.#.', '#..#'],
      E: ['####', '#...', '###.', '#...', '####'],
      N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
    }
    const TOKEN_WORD = 'TOKEN'
    const TOKEN_ADVANCE = 5      // 字距：4 宽 + 1 空
    const TOKEN_PERIOD = TOKEN_WORD.length * TOKEN_ADVANCE - 1 + 4   // 一个 TOKEN 占 24px，词间空 4px
    const TOKEN_GAP = 18         // 鱼头中心到第一个字的距离（鲸鱼半宽 10，再空出 6px 多）

    /** 像素风插件 logo（40×40，透明底，约 1KB）：可拖动按钮的图标。 */
    const LOGO_PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAMAAAC7IEhfAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAzUExURSUkKj9JZTY+VENPe0ZRdFhtnjtHepWctUhah4GIoWuFuj5Pg/b189LR2J+tysHAzGyNw/qrr1MAAAAKdFJOUwAtF9Bd/f780PLV+3QhAAAACXBIWXMAAC42AAAuNgEcC0pKAAAAB3RJTUUH6gwfDAwFY0R6awAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyNi0xMi0zMVQxMjoxMjowNSswMDowMPhcv7cAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjYtMTItMzFUMTI6MTI6MDUrMDA6MDCJAQcLAAAAKHRFWHRkYXRlOnRpbWVzdGFtcAAyMDI2LTEyLTMxVDEyOjEyOjA1KzAwOjAw3hQm1AAAAipJREFUOMuFlIuO6jAMRGnjx9bO6/+/9o5NC1QE3Uh0tfQwzoydPB4/17Y9/rP2PblS9rUAPb/fChdokRjTEiQvFMWK1lZ2Eu5WlmBRFqB76a0VEu9d/5a1S+8s4oeONpQduipLO6S9MY8xVBXPUesvkFsFxc+F+pXX4CajNXDTLEhtg2Vtuyj0zCaWTWMd/gMkBDIDtFw82NfgporXySSpfS6D3IvOi4m/c/LklZuN7SwKLfgByFzoO/Md79hGeO61c/zsYNXvbZIzrDbFoytiin+Gfk8QsWaAMhCnCz9dLfa4FWhZV2m1VuT9dLUcSYKeRY9rzRZFdV6QlD0eQeGTbTQ7rGzfnEXxlornbJi17neS0BbMmMU0RGGEeT7vc462hOfIT5BOqLfhHuGb7zeQE4SsYDk4jKOn9RtIwTkPHBThQ5BTrS7u0fLPTW4co+2C18Nbk6P3pg7l7OTHtJHVgd0FWGG7Z+juAQb6btCW/RPBsUmohXIoJsnztU3CSYnSIDnftRamPMED+6dLMLgApR3p+uLyV2rnqO9lml7gOIUlrZylT8UQPEGNDWLQ6sg0MekY9Jeb3XPsw0x9LQ3FjoVz+brWttOLtzeYjeE+P7nIcebWnkgmVOPGwinyl+XHThshfsnGRNE4LBGkiHXYMbou6Wh0NDatBJitDpB7zvk1vDtRkTdYW4/zMCRI5j9crh9DEWl8mk7bca/ebwDKgG/x1IhfVC/uH769ImQkJj5sAAAAAElFTkSuQmCC'

    const GAME = {
      cell: 5,
      cols: 40,
      rows: 26,
      startStep: 1500,   // 开局每 1.5 秒前进一格
      minStep: 200,      // 最快 0.2 秒一格
      rampEvery: 60000,  // 每玩满 1 分钟…
      rampStep: 100,     // …每格时间减 0.1 秒
      dirs: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]],
    }

    function readGameBest() {
      try { return Number(localStorage.getItem(KEY + 'game-best')) || 0 } catch { return 0 }
    }

    function readGamePos() {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY + 'game-pos') || 'null')
        if (raw !== null && Number.isFinite(raw.left) && Number.isFinite(raw.top)) return { left: raw.left, top: raw.top }
      } catch { /* ignore */ }
      return null
    }

    function spawnGameFood(g) {
      const taken = new Set(g.fish.map(([x, y]) => x + ',' + y))
      for (let guard = 0; guard < 400; guard++) {
        const x = 1 + Math.floor(Math.random() * (GAME.cols - 2))
        const y = 1 + Math.floor(Math.random() * (GAME.rows - 2))
        if (!taken.has(x + ',' + y)) return [x, y]
      }
      return [GAME.cols - 2, GAME.rows - 2]
    }

    function resetGameState(g) {
      g.state = 'ready'
      g.dir = [-1, 0]
      g.faceX = 1
      g.score = 0
      g.stepMs = GAME.startStep
      g.acc = 0
      g.playMs = 0
      g.marker = null
      g.quipMinute = 0
      g.fish = []
      const hx = 16
      // 起始放在偏下位置，让开中间的“点击开始/结束”提示文字。
      const hy = Math.min(GAME.rows - 7, 19)
      // 15 格：鱼头 + 14 格尾部路径，足够拖出“TOKEN TOKEN”两整组字。
      for (let i = 0; i < 15; i++) g.fish.push([hx + i, hy])
      g.food = spawnGameFood(g)
    }

    function createGameState() {
      const g = { state: 'ready', fish: [], dir: [-1, 0], faceX: 1, food: null, score: 0, stepMs: GAME.startStep, acc: 0, playMs: 0, marker: null, quipMinute: 0, best: readGameBest() }
      resetGameState(g)
      return g
    }

    /**
     * 贪吃鱼：可拖动的像素风按钮（默认左下角，位置存 localStorage）+ 原地展开的小窗口。
     * 展开/收起动画与灵动岛选择框一致（按钮矩形 → 窗口矩形，easeOutCubic / 1-t³，时长读
     * settings.selectOpenMs / selectCloseMs）；窗口大小 = 设置弹窗的一半（410×340，随视口收缩）。
     */
    function FishGameLayer(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const settings = useSettings()
      const [open, setOpen] = useState(false)
      const [phase, setPhase] = useState('ready')
      const [score, setScore] = useState(0)
      const [best, setBest] = useState(() => readGameBest())
      const [stepMs, setStepMs] = useState(GAME.startStep)
      const [quip, setQuip] = useState(null)
      const fabRef = useRef(null)
      const panelRef = useRef(null)
      const innerRef = useRef(null)
      const canvasRef = useRef(null)
      const openRef = useRef(false)
      const animRef = useRef(0)
      const geoRef = useRef(null)
      const dragRef = useRef(null)
      const posRef = useRef({ left: 0, top: 0 })
      const gameRef = useRef(null)
      if (gameRef.current === null) gameRef.current = createGameState()

      /* ---------- 画布绘制 ---------- */
      const drawGame = () => {
        const canvas = canvasRef.current
        if (canvas === null) return
        const ctx = canvas.getContext('2d')
        if (ctx === null) return
        const g = gameRef.current
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        if (g.food !== null) {
          const fx = g.food[0] * GAME.cell
          const fy = g.food[1] * GAME.cell
          const plus = [[2, 0], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [2, 4]]
          ctx.fillStyle = '#fff'
          for (const [px, py] of plus) ctx.fillRect(fx + px, fy + py, 1, 1)
        }
        // 尾部：沿身体路径循环排列的像素 “TOKEN”，和鱼头之间留出一段空隙。
        if (g.fish.length > 1) {
          const centers = g.fish.map(([cx, cy]) => ({ x: cx * GAME.cell + GAME.cell / 2, y: cy * GAME.cell + GAME.cell / 2 }))
          const cumulative = [0]
          for (let i = 1; i < centers.length; i++) {
            cumulative.push(cumulative[i - 1] + Math.hypot(centers[i].x - centers[i - 1].x, centers[i].y - centers[i - 1].y))
          }
          const total = cumulative[cumulative.length - 1]
          const pointAt = (d) => {
            let i = 1
            while (i < cumulative.length - 1 && cumulative[i] < d) i++
            const a = centers[i - 1]
            const b = centers[i]
            const seg = cumulative[i] - cumulative[i - 1]
            const tt = seg > 0 ? clamp((d - cumulative[i - 1]) / seg, 0, 1) : 0
            return { x: a.x + (b.x - a.x) * tt, y: a.y + (b.y - a.y) * tt }
          }
          ctx.fillStyle = '#fff'
          for (let word = 0; TOKEN_GAP + word * TOKEN_PERIOD < total; word++) {
            for (let li = 0; li < TOKEN_WORD.length; li++) {
              const d = TOKEN_GAP + word * TOKEN_PERIOD + li * TOKEN_ADVANCE + 2
              if (d > total - 1) continue
              const p = pointAt(d)
              const glyph = TOKEN_GLYPHS[TOKEN_WORD.charAt(li)]
              const x0 = Math.round(p.x - 2)
              const y0 = Math.round(p.y - 2.5)
              for (let row = 0; row < glyph.length; row++) {
                const line = glyph[row]
                for (let col = 0; col < 4; col++) {
                  if (line.charAt(col) === '#') ctx.fillRect(x0 + col, y0 + row, 1, 1)
                }
              }
            }
          }
        }
        // 鱼头：像素风 DeepSeek 鲸鱼（朝右时水平翻转）
        if (g.fish.length > 0) {
          const head = g.fish[0]
          const w = 20
          const x0 = Math.round(head[0] * GAME.cell + GAME.cell / 2 - w / 2)
          const y0 = Math.round(head[1] * GAME.cell + GAME.cell / 2 - WHALE_PX.length / 2)
          for (let row = 0; row < WHALE_PX.length; row++) {
            const line = WHALE_PX[row]
            for (let col = 0; col < w; col++) {
              if (line.charAt(col) !== '#') continue
              ctx.fillRect(g.faceX === -1 ? x0 + (w - 1 - col) : x0 + col, y0 + row, 1, 1)
            }
          }
        }
        // 点击准星
        if (g.marker !== null && performance.now() - g.marker.t < 420) {
          const mx = Math.round(g.marker.x)
          const my = Math.round(g.marker.y)
          ctx.fillStyle = '#fff'
          for (let k = -2; k <= 2; k++) {
            if (k === 0) continue
            ctx.fillRect(mx + k, my, 1, 1)
            ctx.fillRect(mx, my + k, 1, 1)
          }
          ctx.fillRect(mx, my, 1, 1)
        }
      }

      /** 每满一分钟冒一句随机台词：白底黑字气泡贴在鱼头上方（贴顶时改在下方）。 */
      const showQuip = (text) => {
        const g = gameRef.current
        const head = g.fish[0] || [20, 13]
        const cx = head[0] * GAME.cell + GAME.cell / 2
        const cy = head[1] * GAME.cell + GAME.cell / 2
        const above = cy > 48
        setQuip({
          text,
          left: clamp((cx / (GAME.cols * GAME.cell)) * 100, 16, 84),
          top: above
            ? clamp(((cy - 10) / (GAME.rows * GAME.cell)) * 100, 30, 94)
            : clamp(((cy + 10) / (GAME.rows * GAME.cell)) * 100, 8, 78),
          side: above ? 'above' : 'below',
          key: Date.now(),
        })
      }

      /* ---------- 规则 ---------- */
      const directionTo = (px, py) => {
        const g = gameRef.current
        const head = g.fish[0]
        const dx = px - (head[0] * GAME.cell + GAME.cell / 2)
        const dy = py - (head[1] * GAME.cell + GAME.cell / 2)
        if (dx === 0 && dy === 0) return null
        const index = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8
        const next = GAME.dirs[index]
        // 只禁止“游玩中 180° 掉头”；开局/重开那一下允许朝任意方向（包括右边）。
        if (g.state === 'playing' && next[0] === -g.dir[0] && next[1] === -g.dir[1]) return null
        return next
      }

      const applyFace = (dir) => {
        const g = gameRef.current
        if (dir[0] > 0) g.faceX = -1
        else if (dir[0] < 0) g.faceX = 1
      }

      const endGame = () => {
        const g = gameRef.current
        g.state = 'over'
        setQuip(null)
        if (g.score > g.best) {
          g.best = g.score
          setBest(g.best)
          try { localStorage.setItem(KEY + 'game-best', String(g.best)) } catch { /* ignore */ }
        }
        setPhase('over')
        drawGame()
      }

      const stepGame = () => {
        const g = gameRef.current
        const head = g.fish[0]
        const nx = head[0] + g.dir[0]
        const ny = head[1] + g.dir[1]
        if (nx < 0 || ny < 0 || nx >= GAME.cols || ny >= GAME.rows) { endGame(); return }
        const eating = g.food !== null && nx === g.food[0] && ny === g.food[1]
        const limit = eating ? g.fish.length : g.fish.length - 1
        for (let i = 0; i < limit; i++) {
          if (g.fish[i][0] === nx && g.fish[i][1] === ny) { endGame(); return }
        }
        g.fish.unshift([nx, ny])
        if (eating) {
          g.score += 1
          setScore(g.score)
          g.food = spawnGameFood(g)
        } else {
          g.fish.pop()
        }
      }

      const startGame = (nextDir) => {
        const g = gameRef.current
        g.state = 'playing'
        if (nextDir !== null && nextDir !== undefined) {
          g.dir = nextDir
          applyFace(nextDir)
        }
        g.acc = 0
        setPhase('playing')
        drawGame()
      }

      const resetToReady = () => {
        const g = gameRef.current
        resetGameState(g)
        setScore(0)
        setStepMs(GAME.startStep)
        setBest(g.best)
        setQuip(null)
        setPhase('ready')
        drawGame()
      }

      const onCanvasPointerDown = (event) => {
        event.preventDefault()
        const canvas = canvasRef.current
        if (canvas === null) return
        const rect = canvas.getBoundingClientRect()
        const px = (event.clientX - rect.left) * (canvas.width / rect.width)
        const py = (event.clientY - rect.top) * (canvas.height / rect.height)
        const g = gameRef.current
        g.marker = { x: px, y: py, t: performance.now() }
        if (g.state === 'ready') { startGame(directionTo(px, py)); return }
        if (g.state === 'over') {
          resetGameState(g)
          setScore(0)
          setStepMs(GAME.startStep)
          setBest(g.best)
          setQuip(null)
          startGame(directionTo(px, py))
          return
        }
        const next = directionTo(px, py)
        if (next !== null) { g.dir = next; applyFace(next) }
      }

      /* ---------- 展开 / 收起（与灵动岛选择框同一套动画） ---------- */
      const applyPanel = (p) => {
        const panel = panelRef.current
        const inner = innerRef.current
        const fab = fabRef.current
        const geo = geoRef.current
        if (panel === null || inner === null || geo === null) return
        const at = (key) => geo.from[key] + (geo.to[key] - geo.from[key]) * p
        panel.style.left = at('left').toFixed(2) + 'px'
        panel.style.top = at('top').toFixed(2) + 'px'
        panel.style.width = at('width').toFixed(2) + 'px'
        panel.style.height = at('height').toFixed(2) + 'px'
        panel.style.opacity = clamp(p / 0.2, 0, 1).toFixed(3)
        if (fab !== null) {
          fab.style.opacity = clamp((0.3 - p) / 0.3, 0, 1).toFixed(3)
          fab.style.pointerEvents = p >= 0.3 ? 'none' : ''
        }
        const q = clamp((p - 0.25) / 0.55, 0, 1)
        inner.style.opacity = q.toFixed(3)
        inner.style.transform = 'scale(' + (0.96 + 0.04 * q).toFixed(3) + ')'
      }

      const measureGameGeo = () => {
        const fab = fabRef.current
        if (fab === null) return null
        const fr = fab.getBoundingClientRect()
        const vw = window.innerWidth
        const vh = window.innerHeight
        const w = Math.min(410, Math.max(240, vw - 24))
        const h = Math.min(340, Math.max(220, vh - 24))
        const left = clamp(fr.left, 12, Math.max(12, vw - w - 12))
        const top = fr.top >= vh / 2
          ? clamp(fr.top - h - 12, 12, Math.max(12, vh - h - 12))
          : clamp(fr.bottom + 12, 12, Math.max(12, vh - h - 12))
        return { from: { left: fr.left, top: fr.top, width: fr.width, height: fr.height }, to: { left, top, width: w, height: h } }
      }

      const finishGameClose = () => {
        const panel = panelRef.current
        const fab = fabRef.current
        if (fab !== null) { fab.style.opacity = ''; fab.style.pointerEvents = '' }
        if (panel !== null) {
          panel.style.visibility = 'hidden'
          panel.style.opacity = ''
          panel.style.pointerEvents = ''
          panel.style.left = ''
          panel.style.top = ''
          panel.style.width = ''
          panel.style.height = ''
        }
        geoRef.current = null
      }

      const openGame = () => {
        if (openRef.current) return
        const panel = panelRef.current
        const fab = fabRef.current
        if (panel === null || fab === null) return
        window.cancelAnimationFrame(animRef.current)
        openRef.current = true
        setOpen(true)
        panel.style.visibility = 'visible'
        panel.style.opacity = '0'
        panel.style.pointerEvents = 'none'
        fab.style.opacity = '1'
        fab.style.pointerEvents = ''
        const geo = measureGameGeo()
        if (geo === null) return
        geoRef.current = geo
        applyPanel(0)
        const duration = Math.max(40, settings.selectOpenMs)
        const start = performance.now()
        const step = (now) => {
          const tt = Math.max(0, Math.min(1, (now - start) / duration))
          applyPanel(1 - Math.pow(1 - tt, 3))
          if (tt < 1) animRef.current = window.requestAnimationFrame(step)
          else if (panelRef.current !== null) panelRef.current.style.pointerEvents = 'auto'
        }
        animRef.current = window.requestAnimationFrame(step)
      }

      const closeGame = (refocus) => {
        const panel = panelRef.current
        if (panel === null || !openRef.current) return
        openRef.current = false
        setOpen(false)
        window.cancelAnimationFrame(animRef.current)
        panel.style.pointerEvents = 'none'
        const duration = Math.max(40, settings.selectCloseMs)
        const start = performance.now()
        const step = (now) => {
          const tt = Math.max(0, Math.min(1, (now - start) / duration))
          applyPanel(1 - Math.pow(tt, 3))
          if (tt < 1) { animRef.current = window.requestAnimationFrame(step); return }
          finishGameClose()
          if (refocus && fabRef.current !== null) fabRef.current.focus({ preventScroll: true })
        }
        animRef.current = window.requestAnimationFrame(step)
      }

      /* ---------- 按钮拖动 ---------- */
      const onFabPointerDown = (event) => {
        if (event.button !== 0) return
        const fab = fabRef.current
        if (fab === null) return
        const rect = fab.getBoundingClientRect()
        dragRef.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, left: rect.left, top: rect.top, moved: false }
        try { fab.setPointerCapture(event.pointerId) } catch { /* 合成事件 */ }
      }
      const onFabPointerMove = (event) => {
        const drag = dragRef.current
        const fab = fabRef.current
        if (drag === null || fab === null || drag.id !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (!drag.moved && Math.hypot(dx, dy) < 5) return
        drag.moved = true
        const left = clamp(drag.left + dx, 8, Math.max(8, window.innerWidth - 56 - 8))
        const top = clamp(drag.top + dy, 8, Math.max(8, window.innerHeight - 56 - 8))
        posRef.current = { left, top }
        fab.style.left = left + 'px'
        fab.style.top = top + 'px'
      }
      const onFabPointerUp = (event) => {
        const drag = dragRef.current
        const fab = fabRef.current
        dragRef.current = null
        if (drag === null || fab === null) return
        try { fab.releasePointerCapture(event.pointerId) } catch { /* ignore */ }
        if (drag.moved) {
          try { localStorage.setItem(KEY + 'game-pos', JSON.stringify(posRef.current)) } catch { /* ignore */ }
          return
        }
        openGame()
      }
      const onFabPointerCancel = () => { dragRef.current = null }

      /* ---------- 生命周期 ---------- */
      // 首次落位：读取保存的位置；没有就放左下角（避开左侧栏底部的鱼开关，默认在内容区左下角）。
      useEffect(() => {
        const fab = fabRef.current
        if (fab === null) return
        const place = (left, top) => {
          const l = clamp(left, 8, Math.max(8, window.innerWidth - 56 - 8))
          const tp = clamp(top, 8, Math.max(8, window.innerHeight - 56 - 8))
          posRef.current = { left: l, top: tp }
          fab.style.left = l + 'px'
          fab.style.top = tp + 'px'
        }
        const saved = readGamePos()
        if (saved !== null) place(saved.left, saved.top)
        else place(Math.min(296, window.innerWidth - 64), window.innerHeight - 18 - 56)
        const onResize = () => place(posRef.current.left, posRef.current.top)
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
      }, [])

      useEffect(() => { drawGame() }, [])

      // 台词气泡显示约 5.6 秒后自动收起。
      useEffect(() => {
        if (quip === null) return
        const timer = window.setTimeout(() => { setQuip(null) }, 5600)
        return () => window.clearTimeout(timer)
      }, [quip])

      // 调试 / 自动化测试用：读取贪吃鱼状态或直接转向（不影响正常游玩）。
      useEffect(() => {
        window.__dsfGame = {
          state: () => {
            const g = gameRef.current
            return { state: g.state, score: g.score, stepMs: g.stepMs, playMs: Math.round(g.playMs), head: g.fish[0], dir: g.dir, food: g.food, fish: g.fish, length: g.fish.length }
          },
          turn: (dx, dy) => {
            const g = gameRef.current
            if (g.state !== 'playing') return false
            const dir = GAME.dirs.find(([x, y]) => x === dx && y === dy)
            if (dir === undefined || (dir[0] === -g.dir[0] && dir[1] === -g.dir[1])) return false
            g.dir = dir
            applyFace(dir)
            return true
          },
          reset: resetToReady,
        }
        return () => { delete window.__dsfGame }
      }, [])

      // 打开时跑游戏循环（关闭即暂停，保留进度）；每玩满 1 分钟每格 -0.1s，最快 0.2s。
      useEffect(() => {
        if (!open) return
        let raf = 0
        let last = performance.now()
        const loop = (now) => {
          raf = window.requestAnimationFrame(loop)
          const dt = Math.min(80, now - last)
          last = now
          const g = gameRef.current
          if (g.state === 'playing') {
            g.playMs += dt
            const minute = Math.floor(g.playMs / GAME.rampEvery)
            if (minute > g.quipMinute && minute >= 1) {
              // 每满一分钟：冒一句随机台词（与降速同节奏）。
              g.quipMinute = minute
              showQuip(pickPhrase())
            }
            const nextStep = Math.max(GAME.minStep, GAME.startStep - minute * GAME.rampStep)
            if (nextStep !== g.stepMs) { g.stepMs = nextStep; setStepMs(nextStep) }
            g.acc += dt
            let guard = 0
            while (g.acc >= g.stepMs && g.state === 'playing' && guard++ < 8) {
              g.acc -= g.stepMs
              stepGame()
            }
          }
          drawGame()
        }
        raf = window.requestAnimationFrame(loop)
        return () => window.cancelAnimationFrame(raf)
      }, [open])

      // Esc / 点击外部关闭；R 重开（设置弹窗在最上层时让给设置弹窗）。
      useEffect(() => {
        if (!open) return
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            if (document.querySelector('.dsf-modal') !== null) return
            event.preventDefault()
            event.stopPropagation()
            closeGame(true)
            return
          }
          if (event.key === 'r' || event.key === 'R') {
            if (document.querySelector('.dsf-modal') !== null) return
            const active = document.activeElement
            if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || (active instanceof HTMLElement && active.isContentEditable)) return
            event.preventDefault()
            resetToReady()
          }
        }
        const onPointerDown = (event) => {
          const panel = panelRef.current
          if (panel !== null && event.target instanceof Node && panel.contains(event.target)) return
          closeGame(false)
        }
        document.addEventListener('keydown', onKeyDown, true)
        document.addEventListener('pointerdown', onPointerDown, true)
        return () => {
          document.removeEventListener('keydown', onKeyDown, true)
          document.removeEventListener('pointerdown', onPointerDown, true)
        }
      }, [open])

      const overlaySmall = phase === 'over'
        ? t('game.overSmall').replace('{score}', String(score)).replace('{best}', String(best))
        : t('game.startSmall')

      return h(React.Fragment, null,
        h('button', {
          ref: fabRef,
          type: 'button',
          className: 'dsf-game-fab',
          'aria-label': t('game.fabAria'),
          title: t('game.fabAria'),
          onPointerDown: onFabPointerDown,
          onPointerMove: onFabPointerMove,
          onPointerUp: onFabPointerUp,
          onPointerCancel: onFabPointerCancel,
        }, h('img', { src: LOGO_PX, alt: '', draggable: false })),
        h('div', {
          ref: panelRef,
          className: 'dsf-game-panel',
          role: open ? 'dialog' : undefined,
          'aria-label': t('game.title'),
          'aria-hidden': open ? undefined : 'true',
        },
          h('div', { ref: innerRef, className: 'dsf-game-inner' },
            h('div', { className: 'dsf-game-head' },
              h('span', { className: 'dsf-game-title' }, t('game.title')),
              h('span', { className: 'dsf-game-scores' },
                h('span', null, 'SCORE ', h('b', null, String(score))),
                h('span', null, 'BEST ', h('b', null, String(best)))),
              h('button', { type: 'button', className: 'dsf-game-close', 'aria-label': t('game.close'), onClick: () => { closeGame(true) } }, '×')),
            h('div', { className: 'dsf-game-stage' },
              h('div', { className: 'dsf-game-board' },
                h('canvas', {
                  ref: canvasRef,
                  width: 200,
                  height: 130,
                  className: 'dsf-game-canvas',
                  'aria-label': t('game.title'),
                  onPointerDown: onCanvasPointerDown,
                }),
                phase === 'ready' || phase === 'over'
                  ? h('div', { className: 'dsf-game-overlay' },
                    h('div', { className: 'dsf-game-ov-big' }, phase === 'over' ? 'GAME OVER' : t('game.startBig')),
                    h('div', { className: 'dsf-game-ov-small' }, overlaySmall),
                    h('div', { className: 'dsf-game-ov-blink' }, phase === 'over' ? t('game.overBlink') : t('game.startBlink')))
                  : null,
                quip !== null
                  ? h('div', {
                    key: quip.key,
                    className: 'dsf-game-quip',
                    'data-side': quip.side,
                    style: { left: quip.left + '%', top: quip.top + '%' },
                  }, quip.text)
                  : null)),
            h('div', { className: 'dsf-game-foot' },
              h('span', { className: 'dsf-game-hint' }, t('game.hint') + ' · ' + (stepMs / 1000).toFixed(1) + 's/' + t('game.cell')),
              h('button', { type: 'button', className: 'dsf-game-reset', onClick: resetToReady }, t('game.reset'))))))
    }

    /* ================================ 样式 ================================ */

    const CSS = `
.dsf-layer { display: contents; }
.dsf-canvas, .dsf-bgcanvas {
  position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%;
  display: block; pointer-events: none;
}
.dsf-glass {
  position: absolute; z-index: -1; pointer-events: none;
  /* left / width 由脚本按正文列实测后写内联；下面的值只是首帧兜底。 */
  left: 8px; top: 10px; bottom: var(--dsf-glass-bottom, 150px);
  width: calc(100% - 16px);
  border-radius: 28px;
  background:
    radial-gradient(120% 70% at 18% -10%,
      color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent),
      transparent 60%),
    linear-gradient(180deg,
      color-mix(in srgb, var(--dsf-glass-ink, #0b0e13) calc(var(--dsf-glass-tint, 26) * 1%), transparent),
      color-mix(in srgb, var(--dsf-glass-ink, #0b0e13) calc(var(--dsf-glass-tint, 26) * 0.55%), transparent));
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent),
    inset 0 -1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent),
    0 0 0 0.5px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent),
    0 24px 64px rgba(0, 0, 0, var(--dsf-glass-shadow-alpha, 0.18));
  backdrop-filter: blur(var(--dsf-glass-blur, 16px)) saturate(1.25);
  -webkit-backdrop-filter: blur(var(--dsf-glass-blur, 16px)) saturate(1.25);
}
.dsf-bubble {
  position: absolute; z-index: 2; transform: translate(-50%, -130%);
  max-width: 240px; padding: 6px 10px; border-radius: 10px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
  font-size: 12px; line-height: 1.5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  box-shadow: var(--dsw-elevation-prominent, 0 6px 20px rgba(0, 0, 0, .25));
  pointer-events: none; animation: dsf-bubble-in .18s ease-out;
}
@keyframes dsf-bubble-in {
  from { opacity: 0; transform: translate(-50%, -108%) scale(.94); }
  to { opacity: 1; transform: translate(-50%, -130%) scale(1); }
}
.dsf-foot { position: relative; flex: none; display: flex; align-items: center; width: 100%; height: 42px; }
.dsf-toggle {
  display: inline-flex; align-items: center; gap: 8px;
  width: calc(100% + 4px); height: 42px; margin: 0 -2px; padding: 0 10px 0 8px;
  border: none; border-radius: 12px; background: transparent;
  color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 14px;
  cursor: pointer; overflow: hidden;
}
@media (hover: hover) { .dsf-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); } }
.dsf-toggle:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
.dsf-icon { flex: none; width: 16px; height: 16px; opacity: .55; transition: opacity .16s ease-out; }
.dsf-toggle[data-active] .dsf-icon { opacity: 1; }
.dsf-label { min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
.dsf-toggle:not([data-active]) .dsf-label { color: var(--dsw-alias-label-secondary); }
.dsf-count { flex: none; font-size: 11px; font-weight: 600; line-height: 16px; font-variant-numeric: tabular-nums; color: #4d6bfe; }
.dsf-foot[data-wide="false"] .dsf-toggle { justify-content: center; padding: 0; gap: 0; }
.dsf-foot[data-wide="false"] .dsf-icon { width: 18px; height: 18px; }
.dsf-nav { display: block; }
.dsf-nav-logo { image-rendering: pixelated; image-rendering: crisp-edges; border-radius: 4px; flex: none; }

.dsf-title { margin: 0; font-size: 22px; font-weight: 600; line-height: 28px; letter-spacing: .1px; }
.dsf-sub { margin: 4px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }

/* 设置弹窗（浮在当前页面上，不改主面板，方便直接预览页面效果） */
.dsf-modal {
  position: fixed; inset: 0; z-index: 1000; box-sizing: border-box; padding: 24px;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-primary);
  /* Material Design 3 角色：用宿主主题的业务主色/表面/描边变量映射 MD3 配色。 */
  --dsf-md-primary: var(--dsw-alias-state-business-primary);
  --dsf-md-on-primary: #ffffff;
  --dsf-md-primary-container: color-mix(in srgb, var(--dsf-md-primary) 14%, transparent);
  --dsf-md-surface: var(--dsw-alias-bg-base);
  --dsf-md-surface-container: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, var(--dsw-alias-bg-base));
  --dsf-island-bg: var(--dsw-alias-bg-module-platform);
  --dsf-pop-bg: var(--dsw-alias-bg-overlay);
}
.dsf-backdrop {
  position: absolute; inset: 0; background: rgba(0, 0, 0, .32);
}
.dsf-dialog {
  position: relative; display: flex; flex-direction: column;
  width: min(820px, 100%); height: min(680px, 100%);
  border-radius: 28px; background: var(--dsf-md-surface);
  border: none;
  box-shadow: 0 4px 8px 3px rgba(0, 0, 0, .15), 0 1px 3px rgba(0, 0, 0, .30);
  overflow: hidden; outline: none;
}
.dsf-dlg-head { flex: none; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 22px 24px 0; }
.dsf-head-text { min-width: 0; }
.dsf-dlg-close {
  flex: none; width: 40px; height: 40px; margin: -4px -8px 0 0; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border: none; border-radius: 20px; background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 22px; line-height: 1; cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
@media (hover: hover) {
  .dsf-dlg-close:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
}
.dsf-dlg-close:focus-visible { outline: 2px solid var(--dsf-md-primary); outline-offset: 0; }
/* MD3 primary tabs：无底色，选中项主色文字 + 底部 3px 圆角指示条。 */
.dsf-tabs {
  flex: none; display: flex; align-self: stretch; gap: 2px;
  margin: 6px 16px 0; padding: 0; max-width: calc(100% - 32px); overflow-x: auto;
  background: transparent; border: none; border-bottom: 1px solid var(--dsw-alias-border-l1);
  scrollbar-width: none;
}
.dsf-tabs::-webkit-scrollbar { display: none; }
.dsf-tab {
  position: relative; flex: none; background: none; border: 0; border-radius: 0; padding: 10px 14px 12px;
  color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 13px; font-weight: 500; line-height: 1.6;
  white-space: nowrap; transition: color .12s ease, background-color .12s ease;
}
@media (hover: hover) { .dsf-tab:hover { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); } }
.dsf-tab[data-on] { color: var(--dsf-md-primary); font-weight: 600; background: transparent; box-shadow: none; }
.dsf-tab[data-on]::after {
  content: ''; position: absolute; left: 12px; right: 12px; bottom: 0; height: 3px;
  border-radius: 3px 3px 0 0; background: var(--dsf-md-primary);
}
.dsf-tab:focus-visible { outline: 2px solid var(--dsf-md-primary); outline-offset: -2px; border-radius: 10px; }
.dsf-dlg-body {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  padding: 8px 24px 16px; scrollbar-width: thin;
}
.dsf-dlg-body .dsf-section:first-child { margin-top: 8px; }
.dsf-dlg-body-about { display: flex; flex-direction: column; padding: 0 24px; }
.dsf-dlg-foot {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 10px 16px 10px 24px; border-top: 1px solid var(--dsw-alias-border-l1);
}
.dsf-dlg-hint { margin: 0; flex: 1 1 auto; min-width: 0; }
.dsf-tabpane { display: block; }

/* 拖动滑杆时的“预览态”：弹窗与遮罩全透明，只保留正在拖的那一行。 */
.dsf-modal[data-preview="true"] .dsf-backdrop { background: transparent; -webkit-backdrop-filter: none; backdrop-filter: none; }
.dsf-modal[data-preview="true"] .dsf-dialog {
  background: transparent; border-color: transparent; box-shadow: none;
}
.dsf-modal[data-preview="true"] .dsf-dlg-head,
.dsf-modal[data-preview="true"] .dsf-tabs,
.dsf-modal[data-preview="true"] .dsf-dlg-foot,
.dsf-modal[data-preview="true"] .dsf-section-head,
.dsf-modal[data-preview="true"] .dsf-section:not(:has(.dsf-row[data-dsf-dragging])),
.dsf-modal[data-preview="true"] .dsf-row:not([data-dsf-dragging]),
.dsf-modal[data-preview="true"] .dsf-note { visibility: hidden; }
.dsf-modal[data-preview="true"] .dsf-dlg-body { overflow: hidden; }
.dsf-row[data-dsf-dragging] {
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 94%, transparent);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px; padding: 12px 14px; margin: 0 -14px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, .28);
  -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
}
.dsf-section { margin-top: 24px; }
.dsf-section-head { margin-bottom: 2px; }
.dsf-section-title { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: .3px; color: var(--dsf-md-primary); }
.dsf-section-sub { margin: 4px 0 0; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dsf-rows { display: flex; flex-direction: column; }
.dsf-row { display: flex; align-items: center; gap: 20px; padding: 14px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsf-row:last-child { border-bottom: none; }
.dsf-row-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dsf-row-title { font-size: 14px; line-height: 20px; font-weight: 500; }
.dsf-row-desc { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsf-row-ctrl { flex: none; display: flex; align-items: center; }
.dsf-switch {
  position: relative; flex: none; width: 50px; height: 30px; padding: 0;
  border: none; border-radius: 15px; background: var(--dsw-alias-border-l2);
  cursor: pointer; transition: background-color .18s cubic-bezier(.2, 0, 0, 1);
}
.dsf-switch[data-on] { background: var(--dsf-md-primary); }
.dsf-switch-thumb {
  position: absolute; top: 7px; left: 7px; width: 16px; height: 16px;
  border-radius: 50%; background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px rgba(0, 0, 0, .18);
  transition: transform .18s cubic-bezier(.2, 0, 0, 1), top .18s cubic-bezier(.2, 0, 0, 1), left .18s cubic-bezier(.2, 0, 0, 1), width .18s cubic-bezier(.2, 0, 0, 1), height .18s cubic-bezier(.2, 0, 0, 1), background-color .18s ease;
}
.dsf-switch[data-on] .dsf-switch-thumb { top: 4px; left: 4px; width: 22px; height: 22px; background: #fff; transform: translateX(20px); }
.dsf-switch:focus-visible { outline: 2px solid var(--dsf-md-primary); outline-offset: 2px; }
/* 灵动岛式选择器：收起是胶囊；展开后菜单悬浮在弹窗之上（fixed），从胶囊位置原地向四周展开；高亮用浅灰蓝 */
.dsf-picker { position: relative; display: inline-flex; }
.dsf-picker-btn {
  display: inline-flex; align-items: center; justify-content: space-between; gap: 10px;
  min-width: 136px; height: 34px; padding: 0 13px 0 15px; margin: 0;
  border: none; border-radius: 17px; background: var(--dsf-island-bg);
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 1; cursor: pointer;
  transition: background-color .15s ease;
}
@media (hover: hover) {
  .dsf-picker-btn:hover { background: color-mix(in srgb, var(--dsf-island-bg) 86%, var(--dsw-alias-label-primary)); }
}
.dsf-picker-btn:focus-visible { outline: 1px solid #a9c2dd; outline-offset: 2px; }
.dsf-picker-value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsf-picker-chevron { flex: none; color: var(--dsw-alias-label-tertiary); transition: transform .2s ease, color .2s ease; }
.dsf-picker[data-open] .dsf-picker-chevron { transform: rotate(180deg); color: #a9c2dd; }
.dsf-picker-pop {
  position: fixed; left: 0; top: 0; width: 0; height: 0; overflow: hidden;
  z-index: 80; visibility: hidden; opacity: 0; pointer-events: none;
  border-radius: 17px; background: var(--dsf-island-bg);
  transform-origin: center center;
}
.dsf-picker-inner { padding: 6px; display: flex; flex-direction: column; gap: 2px; opacity: 0; will-change: opacity, transform; }
.dsf-picker-option {
  display: flex; align-items: center; justify-content: space-between; gap: 14px;
  width: 100%; padding: 7px 10px; margin: 0; border: none; border-radius: 11px;
  background: transparent; color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 1.5; text-align: left; white-space: nowrap; cursor: pointer;
}
@media (hover: hover) { .dsf-picker-option:hover { background: color-mix(in srgb, #a9c2dd 16%, transparent); } }
.dsf-picker-option[data-active="true"] { background: color-mix(in srgb, #a9c2dd 16%, transparent); }
.dsf-picker-option[data-selected="true"] { background: #a9c2dd; color: #10151c; font-weight: 600; }
.dsf-picker-option[data-selected="true"][data-active="true"] { background: #b4cbe3; }
.dsf-picker-option:focus-visible { outline: 1px solid #a9c2dd; outline-offset: -1px; }
.dsf-picker-option-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.dsf-picker-check { flex: none; width: 12px; text-align: center; font-size: 11px; line-height: 1; opacity: 0; }
.dsf-picker-option[data-selected="true"] .dsf-picker-check { opacity: 1; }
.dsf-slider { display: inline-flex; align-items: center; gap: 10px; }
.dsf-slider-disabled { opacity: .45; pointer-events: none; }
.dsf-wave { display: inline-flex; align-items: center; flex: none; width: 170px; height: 22px; cursor: pointer; border-radius: 8px; touch-action: none; }
.dsf-wave:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
.dsf-wave svg { display: block; width: 100%; height: 22px; overflow: visible; }
.dsf-wave-base { stroke: rgba(169, 194, 221, .42); stroke-width: 2.4; stroke-linecap: round; }
.dsf-wave-fill { fill: none; stroke: #a9c2dd; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
.dsf-wave-knob { fill: #a9c2dd; }
.dsf-slider-value { min-width: 44px; text-align: right; font-size: 12px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); }
.dsf-color { display: inline-flex; align-items: center; gap: 8px; }
.dsf-color-input { width: 30px; height: 30px; padding: 0; border: 0.5px solid rgba(169, 194, 221, .5); border-radius: 8px; background: transparent; cursor: pointer; }
.dsf-color-input::-webkit-color-swatch-wrapper { padding: 2px; }
.dsf-color-input::-webkit-color-swatch { border: none; border-radius: 6px; }
.dsf-color-input::-moz-color-swatch { border: none; border-radius: 6px; }
.dsf-color-text { min-width: 64px; font-size: 12px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); }
.dsf-color-clear { height: 26px; padding: 0 8px; font-size: 12px; }
.dsf-btn {
  display: inline-flex; align-items: center; justify-content: center; height: 36px; padding: 0 16px;
  border: none; border-radius: 18px;
  background: color-mix(in srgb, var(--dsf-md-primary) 12%, transparent);
  color: var(--dsf-md-primary); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer;
  transition: background-color .15s ease;
}
@media (hover: hover) {
  .dsf-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--dsf-md-primary) 20%, transparent); }
}
.dsf-btn:focus-visible { outline: 2px solid var(--dsf-md-primary); outline-offset: 2px; }
.dsf-btn:disabled { opacity: .45; cursor: default; }
.dsf-btn-quiet { background: transparent; color: var(--dsf-md-primary); }
@media (hover: hover) {
  .dsf-btn-quiet:hover:not(:disabled) { background: color-mix(in srgb, var(--dsf-md-primary) 8%, transparent); }
}
.dsf-btn-text {
  display: inline-flex; align-items: center; justify-content: center; height: 36px; padding: 0 14px;
  border: none; border-radius: 18px; background: transparent;
  color: var(--dsf-md-primary); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background-color .15s ease;
}
@media (hover: hover) {
  .dsf-btn-text:hover { background: color-mix(in srgb, var(--dsf-md-primary) 8%, transparent); }
}
.dsf-btn-text:focus-visible { outline: 2px solid var(--dsf-md-primary); outline-offset: 2px; }
.dsf-drop { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 8px; padding: 14px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsf-md-surface-container); }
.dsf-empty { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dsf-thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
.dsf-thumb { position: relative; display: inline-flex; width: 56px; height: 56px; align-items: center; justify-content: center; border-radius: 14px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.dsf-thumb img { max-width: 100%; max-height: 100%; display: block; }
.dsf-thumb-flip { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; padding: 0; border: none; border-radius: 50%; background: rgba(0, 0, 0, .45); color: #fff; font-size: 11px; line-height: 16px; cursor: pointer; }
.dsf-thumb-flip[data-flipped] { background: rgba(77, 107, 254, .85); }
.dsf-thumb-x { position: absolute; top: 2px; right: 2px; width: 16px; height: 16px; padding: 0; border: none; border-radius: 50%; background: rgba(0, 0, 0, .45); color: #fff; font-size: 11px; line-height: 16px; cursor: pointer; }
.dsf-bg-thumb { width: 44px; height: 44px; object-fit: cover; border-radius: 10px; }
.dsf-inline { display: inline-flex; align-items: center; gap: 8px; }
.dsf-note { margin: 8px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.dsf-note-warn { color: #c98a3a; }
.dsf-archive-confirm {
  display: flex; flex-direction: column; gap: 8px; margin-top: 10px; padding: 10px 12px;
  border-radius: 14px; background: var(--dsf-md-surface-container); border: 1px solid var(--dsw-alias-border-l1);
}
.dsf-archive-confirm .dsf-note { margin: 0; }
.dsf-foot-end { display: flex; align-items: center; gap: 10px; margin-top: 28px; }


/* 贪吃鱼：可拖动像素按钮 + 展开小窗口（黑底白像素；展开动画同灵动岛选择框） */
.dsf-game-fab {
  position: fixed; left: 296px; top: calc(100vh - 74px); z-index: 900;
  width: 56px; height: 56px; padding: 0; box-sizing: border-box;
  display: flex; align-items: center; justify-content: center;
  /* 背景/描边/阴影都跟随 DSH 当前主题的变量走，明暗主题自动适配。 */
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px;
  background: var(--dsw-alias-bg-module-platform); cursor: grab; touch-action: none;
  box-shadow: var(--dsw-elevation-prominent, 0 6px 20px rgba(0, 0, 0, .25));
  transition: border-color .15s ease, background-color .15s ease, transform .15s ease;
}
@media (hover: hover) {
  .dsf-game-fab:hover {
    border-color: var(--dsw-alias-state-business-primary);
    background: color-mix(in srgb, var(--dsw-alias-bg-module-platform) 82%, var(--dsw-alias-label-primary));
    transform: translateY(-1px);
  }
}
.dsf-game-fab:active { cursor: grabbing; }
.dsf-game-fab:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }
.dsf-game-fab img {
  width: 44px; height: 44px; display: block; pointer-events: none;
  image-rendering: pixelated; image-rendering: crisp-edges; -webkit-user-drag: none;
}
.dsf-game-panel {
  position: fixed; left: 0; top: 0; width: 0; height: 0; z-index: 920;
  visibility: hidden; opacity: 0; pointer-events: none; overflow: hidden;
  box-sizing: border-box; border: 1px solid rgba(255, 255, 255, .14); border-radius: 16px;
  background: #000; color: #fff;
  font-family: "Courier New", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  box-shadow: 0 18px 48px rgba(0, 0, 0, .45);
}
.dsf-game-inner { box-sizing: border-box; height: 100%; display: flex; flex-direction: column; padding: 10px 12px 8px; opacity: 0; will-change: opacity, transform; }
.dsf-game-head { flex: none; display: flex; align-items: baseline; gap: 10px; letter-spacing: 1px; }
.dsf-game-title { font-size: 12px; font-weight: 700; letter-spacing: 2px; }
.dsf-game-scores { margin-left: auto; display: inline-flex; gap: 12px; font-size: 11px; color: #9a9a9a; }
.dsf-game-scores b { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
.dsf-game-close {
  flex: none; width: 22px; height: 22px; margin: -2px -4px 0 0; padding: 0;
  border: none; border-radius: 11px; background: transparent;
  color: #bdbdbd; font: inherit; font-size: 16px; line-height: 1; cursor: pointer;
}
@media (hover: hover) { .dsf-game-close:hover { background: rgba(255, 255, 255, .12); color: #fff; } }
.dsf-game-close:focus-visible { outline: 1px solid #fff; outline-offset: 1px; }
.dsf-game-stage { flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; margin-top: 6px; overflow: hidden; }
.dsf-game-board { position: relative; width: 100%; aspect-ratio: 200 / 130; border: 1px solid #2c2c2c; background: #000; }
.dsf-game-canvas {
  display: block; width: 100%; height: 100%;
  image-rendering: pixelated; image-rendering: crisp-edges;
  cursor: crosshair; touch-action: none;
}
.dsf-game-overlay {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; text-align: center; letter-spacing: 1px; background: rgba(0, 0, 0, .74); pointer-events: none;
}
.dsf-game-ov-big { font-size: 18px; font-weight: 700; letter-spacing: 4px; }
.dsf-game-ov-small { max-width: 320px; padding: 0 12px; font-size: 11px; line-height: 1.8; color: #d6d6d6; }
.dsf-game-ov-blink { font-size: 11px; color: #fff; animation: dsf-game-blink 1.1s steps(1) infinite; }
@keyframes dsf-game-blink { 50% { opacity: .25; } }
/* 每满一分钟冒出的随机台词气泡（白底黑字像素风，贴在鱼头上方/下方） */
.dsf-game-quip {
  position: absolute; z-index: 3; transform: translate(-50%, -100%);
  max-width: 190px; padding: 4px 8px; border-radius: 8px;
  background: #fff; color: #000; font-size: 11px; line-height: 1.5; font-weight: 500;
  text-align: center; letter-spacing: .2px; pointer-events: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .4);
  animation: dsf-game-quip-in .16s ease-out;
}
.dsf-game-quip[data-side="below"] { transform: translate(-50%, 0); }
.dsf-game-quip::after {
  content: ''; position: absolute; left: 50%; bottom: -3px; width: 8px; height: 8px;
  background: #fff; transform: translateX(-50%) rotate(45deg);
}
.dsf-game-quip[data-side="below"]::after { bottom: auto; top: -3px; }
@keyframes dsf-game-quip-in { from { opacity: 0; } to { opacity: 1; } }
.dsf-game-foot { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; font-size: 11px; color: #8a8a8a; letter-spacing: .5px; }
.dsf-game-reset {
  font: inherit; font-size: 11px; color: #fff; background: #000; border: 1px solid #3a3a3a;
  padding: 2px 8px; border-radius: 6px; cursor: pointer; letter-spacing: 1px;
}
@media (hover: hover) { .dsf-game-reset:hover { border-color: #fff; } }
.dsf-game-reset:focus-visible { outline: 1px solid #fff; outline-offset: 1px; }

/* 关于页：logo + 插件名 + 版本号居中；左下角 GitHub / npm 图标按钮。 */
.dsf-about {
  position: relative; flex: 1 1 auto;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 16px 0 60px; text-align: center;
}
.dsf-about-hero { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.dsf-about-logo {
  width: 108px; height: 108px; border-radius: 30px; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: var(--dsf-md-surface-container);
  box-shadow: 0 1px 2px rgba(0, 0, 0, .12), 0 4px 12px rgba(0, 0, 0, .10);
  color: var(--dsf-md-primary);
}
.dsf-about-logo img { display: block; width: 100%; height: 100%; object-fit: cover; }
.dsf-about-name { margin: 6px 0 0; font-size: 22px; line-height: 28px; font-weight: 600; letter-spacing: .1px; }
.dsf-about-version { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsf-about-links { position: absolute; left: 0; bottom: 14px; display: flex; align-items: center; gap: 4px; }
.dsf-about-link {
  width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center;
  border-radius: 20px; color: var(--dsw-alias-label-secondary); text-decoration: none;
  transition: background-color .15s ease, color .15s ease;
}
@media (hover: hover) { .dsf-about-link:hover { background: color-mix(in srgb, var(--dsf-md-primary) 10%, transparent); color: var(--dsf-md-primary); } }
.dsf-about-link:focus-visible { outline: 2px solid var(--dsf-md-primary); outline-offset: 2px; }
.dsf-about-link svg { width: 22px; height: 22px; fill: currentColor; display: block; }

@media (max-width: 720px) {
  .dsf-row { flex-direction: column; align-items: stretch; gap: 8px; }
  .dsf-modal { padding: 12px; }
  .dsf-dialog { width: 100%; height: 100%; border-radius: 20px; }
  .dsf-dlg-head { padding: 16px 16px 0; }
  .dsf-tabs { margin: 6px 10px 0; max-width: calc(100% - 20px); }
  .dsf-dlg-body { padding: 6px 16px 12px; }
  .dsf-dlg-body-about { padding: 0 16px; }
  .dsf-dlg-foot { padding: 10px 12px 10px 16px; flex-wrap: wrap; gap: 8px; }
}
`

    /* ================================ 文案 ================================ */

    const ZH = {
      'page.title': 'fish setting✨',
      'page.subtitle': 'DeepSeek 鱼缸 · 让鲸鱼在页面里游。下面所有改动立即生效。',
      'tab.general': '总览',
      'tab.school': '鱼群',
      'tab.interact': '交互',
      'tab.glass': '玻璃',
      'tab.bg': '背景',
      'tab.fish': '自定义鱼',
      'tab.about': '关于',
      'dialog.close': '关闭',
      'dialog.tabs': '设置分类',
      'dialog.hint': '拖动滑杆时弹窗会变透明，只留下正在调的那一行，方便直接看页面效果；按 Esc 关闭。',
      'sec.general': '总览',
      'sec.picker': '选择框动画',
      'row.selectOpenMs': '展开时长',
      'row.selectOpenMs.desc': '点开选择框时，从胶囊展开成列表的动画时长（80–900ms，默认 200ms）。',
      'row.selectCloseMs': '弹回时长',
      'row.selectCloseMs.desc': '选完或收起时，列表缩回胶囊的动画时长（80–900ms，默认 200ms）。',
      'row.master': '插件效果',
      'row.master.desc': '关掉后不再画鱼，也不影响页面点击。左侧栏底部的鱼按钮和这里是同一个开关。',
      'row.chat': '聊天时继续显示',
      'row.chat.desc': '在已有对话的页面里也画鱼，只当背景、不挡点击、不能喂食。',
      'row.feed': '喂食玩法',
      'row.feed.desc': '在空白新会话页点击空白处撒下鱼食，附近约 220px 内的鱼会游过来吃掉，之后变大一点。',
      'row.egg': '彩蛋台词',
      'row.egg.desc': '同一条鱼每连续吃 5 口，会冒出一句随机台词。',
      'sec.swim': '游动姿态与鱼群',
      'row.swim': '游动姿态',
      'row.swim.desc': '横向分带把鱼身切成横条上下错动；纵向波浪是 VS Code 同款，把鱼身切成竖条；平移不左右翻转，保持同一朝向在页面里滑动；关闭后图片完全静止。',
      'swim.slide': '平移',
      'row.speed': '游动速度',
      'row.speed.desc': '鱼的移动速度百分比（20–300%），100% 为默认；鱼群游动、冲刺、避让和追食饵会一起变快或变慢。',
      'row.fps': '动画帧率',
      'row.fps.desc': '0 为自动（主页 30fps、聊天页 25fps，卡顿自动降帧）；1–120 为固定上限帧率。越高越顺滑，显卡占用也越高。',
      'fps.auto': '自动',
      'swim.band': '横向分带',
      'swim.wave': '纵向波浪（VS Code 同款）',
      'swim.off': '关闭效果',
      'row.count': '鱼的数量',
      'row.count.desc': '页面上同时游动的鱼的数量（4–60）。越多越热闹，也越吃性能。',
      'row.baseSize': '鱼的一般大小',
      'row.baseSize.desc': '所有鱼的平均大小，单位像素（12–64）。',
      'row.spread': '大小随机偏差',
      'row.spread.desc': '按比例上下浮动（0–100%）：偏差越大，大小差异越明显；0 表示一样大。',
      'sec.pointer': '鼠标交互',
      'row.avoid': '鼠标避让',
      'row.avoid.desc': '指针靠近鱼时，鱼会躲开。',
      'row.avoidDistance': '避让距离',
      'row.avoidDistance.desc': '指针进入这个范围后鱼开始躲避（40–320px）。',
      'sec.glass': '聊天页液态玻璃',
      'row.glass': '磨砂玻璃垫层',
      'row.glass.desc': '在聊天页的文字区域垫一层液态磨砂玻璃：鱼在玻璃后面会变模糊，字更清楚，界面也更高级。只在聊天页生效。',
      'row.glassBlur': '模糊强度',
      'row.glassBlur.desc': '越大越柔和，0 等于只铺一层淡淡的底色（40px 以内）。',
      'row.glassTint': '玻璃浓度',
      'row.glassTint.desc': '底色的不透明度，越大字越清楚、鱼越淡。',
      'row.glassColor': '液态玻璃颜色',
      'row.glassColor.desc': '不设置时跟随主题（深色主题用深墨、浅色主题用浅墨）；选一个颜色后玻璃按这个颜色着色。',
      'glassColor.auto': '自动',
      'glassColor.clear': '不设置',
      'glassColor.pick': '选择液态玻璃颜色',
      'row.glassWidth': '玻璃宽度',
      'row.glassWidth.desc': '0% 与正文同宽，100% 铺满整个会话区；会避开右侧面板并始终跟着正文列，调窗口大小不会错位。',
      'row.glassShadow': '边缘阴影',
      'row.glassShadow.desc': '玻璃四周投影的强度：0 完全平贴，50 是默认，100 最重；只影响玻璃板本身。',
      'glass.hint': '玻璃只在聊天页显示；在空白主页打开本弹窗时看不到玻璃，去任意对话页再点 fish setting✨ 就能边调边看。',
      'about.name': 'DeepSeek 鱼缸',
      'about.logoAlt': 'DeepSeek 鱼缸 logo',
      'about.github': 'GitHub 仓库',
      'about.npm': 'npm 包',
      'sec.archive': '存档',
      'row.archive': '导入 / 导出',
      'row.archive.desc': '把当前设置和已导入的图片（自定义鱼、背景图）打包成一个 JSON 存档；导入别人的存档会覆盖当前设置与图片库。存档带 schema 版本，以后插件升级也能兼容。',
      'archive.export': '导出存档',
      'archive.import': '导入存档',
      'archive.exported': '已导出存档：{fish} 张自定义鱼、{bg} 张背景图。',
      'archive.imported': '已导入：设置已应用，{fish} 张自定义鱼、{bg} 张背景图。',
      'archive.confirm': '将导入「{name}」：设置 + {fish} 张自定义鱼 + {bg} 张背景图；会覆盖当前设置和图片库。',
      'archive.confirmYes': '确认导入',
      'archive.cancel': '取消',
      'archive.exportFailed': '导出失败',
      'archive.importFailed': '导入失败',
      'game.title': '贪吃鱼',
      'game.fabAria': '贪吃鱼（拖动可移动，点击开玩）',
      'game.close': '关闭贪吃鱼',
      'game.startBig': '贪吃鱼',
      'game.startSmall': '点击画面：朝点击的方向游动；吃掉白点会变长，撞墙或撞到自己就结束',
      'game.startBlink': '点击开始',
      'game.overSmall': '得分 {score} · 最高 {best}；点击画面再来一局',
      'game.overBlink': '点击重新开始',
      'game.hint': '点击控制方向',
      'game.cell': '格',
      'game.reset': '重开 R',
      'sec.bg': '背景',
      'row.bg': '背景',
      'row.bg.desc': '铺满整个会话区域，空白主页与聊天页都生效；底部那条状态栏属于别的插件，壁纸不会画到它下面。',
      'row.bgType': '背景样式',
      'row.bgType.desc': '渐变水色随主题自动变浅深；也可以用自己的图片。',
      'bg.gradient': '渐变水色',
      'bg.image': '自定义图片',
      'row.bgImage': '背景图片',
      'row.bgImage.desc': '支持 PNG / JPG / WebP / GIF（取第一帧）；长边最多保留 2560px，铺满也不发糊。',
      'bg.reimport': '这张背景图是旧版导入的，已被压到 192px，放大后会发糊；点「更换图片」重新选一张原图就能恢复清晰。',
      'bg.choose': '选择图片',
      'bg.change': '更换图片',
      'bg.remove': '移除',
      'row.bgFill': '填充模式',
      'row.bgFill.desc': '铺满裁剪：按比例放大盖满，裁掉多余；完整显示：整张图都在，空出的地方用水色渐变补齐；平铺：缩小后重复铺开；拉伸：强制拉满，可能变形。',
      'fill.cover': '铺满裁剪',
      'fill.contain': '完整显示',
      'fill.repeat': '平铺重复',
      'fill.stretch': '拉伸铺满',
      'row.bgOpacity': '背景不透明度',
      'row.bgOpacity.desc': '0% 完全透明，100% 不透明；渐变水色和自定义图片都生效。',
      'sec.fish': '自定义鱼',
      'sec.fish.sub': '用导入的图片替换鲸鱼造型。',
      'row.customFish': '使用自定义鱼',
      'row.customFish.desc': '开启后每只鱼随机分配一张导入的图片；关闭则用内置鲸鱼。',
      'fish.add': '导入图片',
      'fish.busy': '导入中…',
      'fish.empty': '还没有导入图片，点「导入图片」或把图拖进来。',
      'fish.remove': '移除',
      'fish.flip': '水平翻转',
      'fish.mirrored': '当前：已镜像（适合朝右的图）',
      'fish.original': '当前：未镜像（适合朝左的图）',
      'fish.note': '支持 PNG / JPG / WebP / GIF（GIF 只取第一帧）；图片自动缩到 192px 内，存在浏览器本地 IndexedDB，不上传服务器。',
      'page.reset': '恢复默认设置',
      'page.resetNote': '只重置上面的选项，不会删除已导入的图片。',
      'button.label': 'DeepSeek 鱼缸',
      'button.on': '显示中 · 点击关闭',
      'button.off': '已关闭 · 点击打开',
      'button.streak': '已连续喂食 {0} 天',
      'button.streakShort': '{0} 天',
      'button.hint': '在空白新会话页点击空白处撒鱼食',
    }

    const EN = {
      'page.title': 'fish setting✨',
      'page.subtitle': 'DeepSeek fish tank · whales swimming behind the page. Every change applies immediately.',
      'tab.general': 'Overview',
      'tab.school': 'School',
      'tab.interact': 'Pointer',
      'tab.glass': 'Glass',
      'tab.bg': 'Background',
      'tab.fish': 'Custom fish',
      'tab.about': 'About',
      'dialog.close': 'Close',
      'dialog.tabs': 'Setting sections',
      'dialog.hint': 'While you drag a slider the dialog turns transparent and leaves only that row, so the page stays visible; Esc closes.',
      'sec.general': 'Overview',
      'sec.picker': 'Select animation',
      'row.selectOpenMs': 'Open duration',
      'row.selectOpenMs.desc': 'How long the pill takes to expand into the list (80–900ms, default 200ms).',
      'row.selectCloseMs': 'Collapse duration',
      'row.selectCloseMs.desc': 'How long the list takes to shrink back into the pill (80–900ms, default 200ms).',
      'row.master': 'Plugin effects',
      'row.master.desc': 'When off, nothing is drawn and page clicks stay untouched. The whale button at the sidebar foot is the same switch.',
      'row.chat': 'Show while chatting',
      'row.chat.desc': 'Keep drawing the fish on conversation pages as a background: no click blocking, no feeding there.',
      'row.feed': 'Feeding',
      'row.feed.desc': 'Click empty space on the blank New Session page to drop food; fish within about 220px swim over and eat it, growing a little.',
      'row.egg': 'Easter-egg lines',
      'row.egg.desc': 'Every fifth bite by the same fish pops a random line.',
      'sec.swim': 'Swim motion and the school',
      'row.swim': 'Swim motion',
      'row.swim.desc': 'Banded slices the body into horizontal strips that ripple; sliced is the VS Code-style vertical split; Slide keeps the facing fixed (no left/right mirroring) while the fish glides; off keeps the image still.',
      'swim.slide': 'Slide',
      'row.speed': 'Swim speed',
      'row.speed.desc': 'Movement speed in percent (20–300%), 100% is the default; gliding, darts, avoidance and food chasing all speed up or slow down together.',
      'row.fps': 'Animation frame rate',
      'row.fps.desc': '0 = auto (30fps on the home page, 25fps in chat, drops on slow frames); 1–120 sets a fixed frame cap. Higher is smoother and uses more GPU.',
      'fps.auto': 'Auto',
      'swim.band': 'Banded (horizontal)',
      'swim.wave': 'Sliced (VS Code style)',
      'swim.off': 'Off',
      'row.count': 'Fish count',
      'row.count.desc': 'How many fish swim at once (4–60). More fish look busier and cost more performance.',
      'row.baseSize': 'Average fish size',
      'row.baseSize.desc': 'The mean size of every fish, in pixels (12–64).',
      'row.spread': 'Size variation',
      'row.spread.desc': 'How much sizes vary around the mean (0–100%): higher means more difference; 0 means identical.',
      'sec.pointer': 'Pointer',
      'row.avoid': 'Flee the pointer',
      'row.avoid.desc': 'Fish swim away when the pointer gets close.',
      'row.avoidDistance': 'Avoid distance',
      'row.avoidDistance.desc': 'The radius at which fish start fleeing (40–320px).',
      'sec.glass': 'Chat-page glass',
      'row.glass': 'Frosted glass sheet',
      'row.glass.desc': 'Lays a liquid frosted-glass sheet behind the chat text: fish blur behind it, text reads better, and the page looks more finished. Chat pages only.',
      'row.glassBlur': 'Blur strength',
      'row.glassBlur.desc': 'Softer as it grows; 0 keeps only a faint tint (up to 40px).',
      'row.glassTint': 'Glass tint',
      'row.glassTint.desc': 'Opacity of the tint; higher keeps text clearer and hides fish more.',
      'row.glassColor': 'Glass color',
      'row.glassColor.desc': 'Unset follows the theme (dark ink on dark theme, light ink on light theme). Pick a color to tint the glass with it.',
      'glassColor.auto': 'Auto',
      'glassColor.clear': 'Unset',
      'glassColor.pick': 'Choose glass color',
      'row.glassWidth': 'Glass width',
      'row.glassWidth.desc': '0% matches the text column, 100% fills the conversation area; it follows the text column and stays clear of the right panel, so resizing keeps it aligned.',
      'row.glassShadow': 'Edge shadow',
      'row.glassShadow.desc': 'Shadow strength around the glass: 0 sits flat, 50 is the default, 100 is strongest; affects only the glass panel.',
      'glass.hint': 'The glass only shows on conversation pages; open fish setting✨ from a chat to preview it live.',
      'about.name': 'DeepSeek fish tank',
      'about.logoAlt': 'DeepSeek fish tank logo',
      'about.github': 'GitHub repository',
      'about.npm': 'npm package',
      'sec.archive': 'Backup',
      'row.archive': 'Import / Export',
      'row.archive.desc': 'Pack the current settings and imported images (custom fish, background) into one JSON archive; importing someone else’s archive replaces your settings and image library. Archives carry a schema version so future plugin updates stay compatible.',
      'archive.export': 'Export archive',
      'archive.import': 'Import archive',
      'archive.exported': 'Archive exported: {fish} custom fish, {bg} background image(s).',
      'archive.imported': 'Imported: settings applied, {fish} custom fish, {bg} background image(s).',
      'archive.confirm': 'Import “{name}”: settings + {fish} custom fish + {bg} background image(s). This replaces your current settings and image library.',
      'archive.confirmYes': 'Import',
      'archive.cancel': 'Cancel',
      'archive.exportFailed': 'Export failed',
      'archive.importFailed': 'Import failed',
      'game.title': 'Fish Eater',
      'game.fabAria': 'Fish Eater (drag to move, click to play)',
      'game.close': 'Close Fish Eater',
      'game.startBig': 'Fish Eater',
      'game.startSmall': 'Click the screen to swim toward that direction; eat white dots to grow, hitting a wall or yourself ends the run',
      'game.startBlink': 'Click to start',
      'game.overSmall': 'Score {score} · Best {best}; click the screen to play again',
      'game.overBlink': 'Click to restart',
      'game.hint': 'Click to steer',
      'game.cell': 'cell',
      'game.reset': 'Restart R',
      'sec.bg': 'Background',
      'row.bg': 'Background',
      'row.bg.desc': 'Both the blank New Session page and chat pages get the background; pair it with the frosted glass below to keep text readable.',
      'row.bgType': 'Background style',
      'row.bgType.desc': 'The gradient follows the light/dark theme; you can use your own image instead.',
      'bg.gradient': 'Water gradient',
      'bg.image': 'Custom image',
      'row.bgImage': 'Background image',
      'row.bgImage.desc': 'PNG / JPG / WebP / GIF (first frame); keeps up to 2560px on the long edge so it stays sharp when stretched.',
      'bg.reimport': 'This background was imported by an older build and downscaled to 192px, so it looks blurry; choose the image again to restore full sharpness.',
      'bg.choose': 'Choose image',
      'bg.change': 'Change image',
      'bg.remove': 'Remove',
      'row.bgFill': 'Fill mode',
      'row.bgFill.desc': 'Cover: scale to fill and crop; Contain: show the whole image and pad the rest with the water gradient; Tile: shrink and repeat; Stretch: fill and distort.',
      'fill.cover': 'Cover',
      'fill.contain': 'Contain',
      'fill.repeat': 'Tile',
      'fill.stretch': 'Stretch',
      'row.bgOpacity': 'Background opacity',
      'row.bgOpacity.desc': '0% is invisible, 100% is opaque; applies to the gradient and to your image.',
      'sec.fish': 'Custom fish',
      'sec.fish.sub': 'Replace the whale shape with your own images.',
      'row.customFish': 'Use custom fish',
      'row.customFish.desc': 'Each fish gets a random imported image; off means the built-in whale.',
      'fish.add': 'Import images',
      'fish.busy': 'Importing…',
      'fish.empty': 'No images yet — import some or drop them here.',
      'fish.remove': 'Remove',
      'fish.flip': 'Flip horizontally',
      'fish.mirrored': 'Now mirrored (for right-facing art)',
      'fish.original': 'Now unmirrored (for left-facing art)',
      'fish.note': 'PNG / JPG / WebP / GIF (first frame only); images are scaled to 192px and stored in this browser'
        + ' IndexedDB, never uploaded.',
      'page.reset': 'Restore defaults',
      'page.resetNote': 'Only the options above are reset; imported images are kept.',
      'button.label': 'DeepSeek fish tank',
      'button.on': 'On · click to hide',
      'button.off': 'Off · click to show',
      'button.streak': '{0}-day feeding streak',
      'button.streakShort': '{0}d',
      'button.hint': 'Click empty space on the New Session page to feed',
    }

    /* ================================ 入口 ================================ */

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-deepseekfish', '')
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'dsh-deepseekfish: stylesheet')

        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'dsh-deepseekfish: dictionaries')

        ctx.effect(() => {
          imageStore.load().catch(() => { /* 图片库不可用就只用内置鲸鱼 */ })
        }, 'dsh-deepseekfish: image library')

        const t = ctx.locale.bind(NS)

        ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
          name: 'conversation.hero.frame',
          id: 'dsh-deepseekfish',
          order: -1,
        }, AquariumLayer))

        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'dsh-deepseekfish-toggle',
          order: 10,
          locale: NS,
        }, MasterButton))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'fish-setting',
          order: 30,
          label: () => t('page.title'),
        }, NavIcon))

        // 点侧栏「fish setting✨」时不切主面板，只打开设置弹窗；页面留在当前会话/主页，方便边调边看。
        ctx.effect(() => {
          const onClick = (event) => {
            const target = event.target
            if (!(target instanceof Element)) return
            const button = target.closest('button, a, [role="menuitem"]')
            if (button === null) return
            const label = t('page.title')
            const aria = button.getAttribute('aria-label')
            const text = (button.textContent || '').trim()
            if (aria === label || text === label) {
              event.preventDefault()
              event.stopPropagation()
              event.stopImmediatePropagation()
              uiStore.show()
            }
          }
          document.addEventListener('click', onClick, true)
          return () => { document.removeEventListener('click', onClick, true) }
        }, 'dsh-deepseekfish: setting trigger')

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'dsh-deepseekfish-setting',
          order: 70,
          locale: NS,
        }, (props) => h(SettingsDialog, { ...props, t })))

        // 贪吃鱼：可拖动像素按钮 + 展开小窗口（浮在页面上、在设置弹窗之下）。
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'dsh-deepseekfish-game',
          order: 60,
          locale: NS,
        }, (props) => h(FishGameLayer, { ...props, t })))

        // 兜底：若宿主仍把主面板切到 fish-setting（例如别处调用 selectPanel），
        // 立刻切回会话并打开弹窗，避免空白主面板。
        function FishSettingFallback() {
          useEffect(() => {
            uiStore.show()
            try {
              const layout = (typeof ctx.get === 'function' ? ctx.get('layout') : undefined) ?? ctx.layout
              if (layout !== null && layout !== undefined && typeof layout.selectPanel === 'function') layout.selectPanel(null)
            } catch { /* 旧版宿主没有可用的 layout 服务时忽略 */ }
          }, [])
          return null
        }

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'fish-setting',
        }, FishSettingFallback))
      },
    }
  },
})
