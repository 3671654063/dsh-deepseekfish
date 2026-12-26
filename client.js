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

    const DEFAULTS = {
      master: true,
      swim: 'band',
      count: 24,
      baseSize: 30,
      spread: 30,
      avoid: true,
      avoidDistance: 130,
      chat: true,
      bg: 'gradient',
      bgFill: 'cover',
      bgOpacity: 100,
      glass: true,
      glassBlur: 16,
      glassTint: 26,
      glassWidth: 0,
      glassColor: '',
      selectOpenMs: 200,
      selectCloseMs: 200,
      useCustomFish: false,
    }

    const ENUMS = {
      swim: ['band', 'wave', 'off'],
      bg: ['none', 'gradient', 'image'],
      bgFill: ['cover', 'contain', 'repeat', 'stretch'],
    }

    const NUMBERS = {
      count: [4, 60],
      baseSize: [12, 64],
      spread: [0, 100],
      avoidDistance: [40, 320],
      bgOpacity: [0, 100],
      glassBlur: [0, 40],
      glassTint: [0, 60],
      glassWidth: [0, 100],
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

    /** 把用户图片缩到 192px 内，转成体积更小的 data URL；透明的 PNG/WebP 保留。 */
    async function normalizeImage(file) {
      const dataUrl = await readFileAsDataURL(file)
      const image = await loadElement(dataUrl)
      const max = 192
      const scale = Math.min(1, max / Math.max(image.width, image.height))
      const width = Math.max(1, Math.round(image.width * scale))
      const height = Math.max(1, Math.round(image.height * scale))
      if (scale >= 1 && dataUrl.length < 120000) return { dataUrl, w: image.width, h: image.height }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      if (context === null) return { dataUrl, w: image.width, h: image.height }
      context.drawImage(image, 0, 0, width, height)
      let output = ''
      try { output = canvas.toDataURL('image/webp', 0.86) } catch { output = '' }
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
            const normalized = await normalizeImage(file)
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

    function drawImageFill(target, image, fill, width, height) {
      const widthRatio = width / image.width
      const heightRatio = height / image.height
      if (fill === 'stretch') {
        target.drawImage(image, 0, 0, width, height)
        return
      }
      if (fill === 'repeat') {
        const pattern = target.createPattern(image, 'repeat')
        if (pattern !== null) {
          target.fillStyle = pattern
          target.fillRect(0, 0, width, height)
        }
        return
      }
      const scale = fill === 'contain' ? Math.min(widthRatio, heightRatio) : Math.max(widthRatio, heightRatio)
      const drawWidth = image.width * scale
      const drawHeight = image.height * scale
      target.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight)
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
      let palette = 0
      let sprites = { version: '', list: [] }
      let background = null
      let backgroundKey = ''
      let frame = 0
      let lastPaint = 0
      let lastNow = performance.now()
      let slowFrames = 0
      let pointerX = -1e5
      let pointerY = -1e5
      let pointerMovedAt = 0
      let disposed = false

      function makeFish() {
        const angle = Math.random() * Math.PI * 2
        const speed = random(12, 26)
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

      function bakeBackground() {
        const signature = backgroundSignature()
        if (signature === backgroundKey) return
        backgroundKey = signature
        const settings = options.settings()
        if (settings.bg === 'none' || width <= 0 || height <= 0) { background = null; return }
        const target = document.createElement('canvas')
        target.width = Math.max(1, canvas.width)
        target.height = Math.max(1, canvas.height)
        const painter = target.getContext('2d')
        if (painter === null) { background = null; return }
        const strength = PALETTES[palette].water
        painter.scale(target.width / width, target.height / height)
        if (settings.bg === 'gradient') {
          drawGradientFill(painter, width, height, strength)
        } else {
          const record = options.bgImage()
          if (record !== null && record.image !== null && record.image.complete) {
            painter.globalAlpha = settings.bgOpacity / 100
            drawImageFill(painter, record.image, settings.bgFill, width, height)
            painter.globalAlpha = 1
          } else {
            drawGradientFill(painter, width, height, strength * 0.8)
          }
        }
        background = target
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
        context.scale(item.facing, 1)
        if (mode === 'off') {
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
        if (background !== null) context.drawImage(background, 0, 0, width, height)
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
          let ax = Math.cos(item.angle) * 26
          let ay = Math.sin(item.angle) * 26
          item.angle += (Math.random() - 0.5) * 1.4 * dt
          const margin = 34
          if (centerX < margin) ax += (margin - centerX) * 7
          else if (centerX > width - margin) ax -= (centerX - (width - margin)) * 7
          if (centerY < margin) ay += (margin - centerY) * 7
          else if (centerY > height - margin) ay -= (centerY - (height - margin)) * 7
          if (avoid && !pointerNearFood) {
            const awayX = centerX - pointerX
            const awayY = centerY - pointerY
            const away = awayX * awayX + awayY * awayY
            if (away < avoidDistance * avoidDistance) {
              const distance = Math.max(Math.sqrt(away), 1)
              const push = (1 - distance / avoidDistance) * 950
              ax += (awayX / distance) * push
              ay += (awayY / distance) * push
              item.panicUntil = now + 600
            }
          }
          if (Math.random() < 0.05 * dt * 60) {
            const dart = Math.random() * Math.PI * 2
            item.vx += Math.cos(dart) * 120
            item.vy += Math.sin(dart) * 120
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
              const pull = 240 + (1 - distance / ATTRACT) * 240
              ax += ((nearest.x - centerX) / distance) * pull
              ay += ((nearest.y - centerY) / distance) * pull
            }
          }
          item.vx += ax * dt
          item.vy += ay * dt
          const speed = Math.sqrt(item.vx * item.vx + item.vy * item.vy)
          const limit = now < item.panicUntil ? 190 : 48
          if (speed > limit) {
            item.vx = (item.vx / speed) * limit
            item.vy = (item.vy / speed) * limit
          }
          item.x += item.vx * dt
          item.y += item.vy * dt
          item.x = clamp(item.x, -size * 0.25, Math.max(0, width - size * 0.75))
          item.y = clamp(item.y, -size * 0.25, Math.max(0, height - size * 0.75))
          const target = item.vx >= 0 ? -1 : 1
          item.facing += (target - item.facing) * Math.min(1, dt * 9)
          if (Math.abs(item.facing) < 0.06) item.facing = item.facing < 0 ? -0.06 : 0.06
        }
      }

      function loop(now) {
        frame = 0
        if (disposed) return
        if (document.hidden) return
        const interval = slowFrames > 20 ? 50 : 33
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
        ratio = Math.min(2, window.devicePixelRatio || 1)
        width = Math.max(0, Math.round(rect.width))
        height = Math.max(0, Math.round(rect.height))
        const physicalWidth = Math.max(1, Math.round(width * ratio))
        const physicalHeight = Math.max(1, Math.round(height * ratio))
        if (canvas.width !== physicalWidth || canvas.height !== physicalHeight) {
          canvas.width = physicalWidth
          canvas.height = physicalHeight
        }
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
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
      // 玻璃板：逐帧按聊天页“正文列”和滚动区实测位置来放，不再按固定宽度硬画。
      // 正文列会被右侧面板（--dsh-chat-end-inset）、滚动条宽度、用户自定义正文宽度影响，
      // 所以每次都用 getBoundingClientRect 算中心与可用空间，窗口/面板怎么变都能对齐。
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
        const tick = () => { measure(); frame = window.requestAnimationFrame(tick) }
        measure()
        frame = window.requestAnimationFrame(tick)
        window.addEventListener('resize', measure)
        return () => {
          window.cancelAnimationFrame(frame)
          window.removeEventListener('resize', measure)
          layer.style.removeProperty('--dsf-glass-bottom')
          glass.style.removeProperty('left')
          glass.style.removeProperty('width')
        }
      }, [visible, hero, settings.glass])

      const glass = visible && !hero && settings.glass === true
      return h('div', { className: 'dsf-layer', onClick, ref: layerRef },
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
      return h(WhaleIcon, { size, className: 'dsf-nav' })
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
        pop.style.boxShadow = '0 ' + (16 * p).toFixed(1) + 'px ' + (44 * p).toFixed(1) + 'px rgba(0, 0, 0, ' + (0.34 * p).toFixed(3) + '), 0 ' + (2 * p).toFixed(1) + 'px ' + (8 * p).toFixed(1) + 'px rgba(0, 0, 0, ' + (0.22 * p).toFixed(3) + ')'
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
          pop.style.boxShadow = ''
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
        h('span', { className: 'dsf-slider-value' }, String(value) + (props.unit || '')))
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
    ]

    /** 设置弹窗：浮在当前页面之上；拖动滑杆时只保留被拖的那一行，方便直接看页面效果。 */
    function SettingsDialog(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const settings = useSettings()
      const images = useImages()
      const ui = useUi()
      const fishInput = useRef(null)
      const bgInput = useRef(null)
      const dialogRef = useRef(null)
      const [busy, setBusy] = useState(false)
      const open = ui.open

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

      const onDrop = (kind) => (event) => {
        event.preventDefault()
        event.stopPropagation()
        importFiles(event.dataTransfer?.files, kind)
      }

      const prevent = (event) => { event.preventDefault() }

      const bgOn = settings.bg !== 'none'
      const bgRecord = images.bg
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
              h(Slider, { value: settings.selectCloseMs, min: 80, max: 900, step: 10, onChange: (value) => settingsStore.update({ selectCloseMs: value }), label: t('row.selectCloseMs'), unit: 'ms' })))),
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
                  { value: 'off', label: t('swim.off') },
                ],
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
          h('div', { className: 'dsf-dlg-body', role: 'tabpanel' }, panes[active]),
          h('footer', { className: 'dsf-dlg-foot' },
            h('span', { className: 'dsf-note dsf-dlg-hint' }, t('dialog.hint')),
            h('button', { type: 'button', className: 'dsf-btn dsf-btn-quiet', title: t('page.resetNote'), onClick: () => { settingsStore.reset() } }, t('page.reset')))),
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
      )
    }

    /* ================================ 样式 ================================ */

    const CSS = `
.dsf-layer { display: contents; }
.dsf-canvas {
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
    0 24px 64px rgba(0, 0, 0, .18);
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

.dsf-title { margin: 0; font-size: 18px; font-weight: 600; line-height: 26px; }
.dsf-sub { margin: 3px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }

/* 设置弹窗（浮在当前页面上，不改主面板，方便直接预览页面效果） */
.dsf-modal {
  position: fixed; inset: 0; z-index: 1000; box-sizing: border-box; padding: 24px;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-primary);
  --dsf-island-bg: var(--dsw-alias-bg-module-platform);
  --dsf-pop-bg: var(--dsw-alias-bg-overlay);
}
.dsf-backdrop {
  position: absolute; inset: 0; background: rgba(0, 0, 0, .45);
  -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);
}
.dsf-dialog {
  position: relative; display: flex; flex-direction: column;
  width: min(820px, 100%); height: min(680px, 100%);
  border-radius: 20px; background: var(--dsw-alias-bg-base);
  border: 0.5px solid var(--dsw-alias-border-l1);
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent), 0 24px 80px rgba(0, 0, 0, .35);
  overflow: hidden; outline: none;
}
.dsf-dlg-head { flex: none; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 20px 24px 0; }
.dsf-head-text { min-width: 0; }
.dsf-dlg-close {
  flex: none; width: 30px; height: 30px; margin: -2px -4px 0 0; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border: none; border-radius: 8px; background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 20px; line-height: 1; cursor: pointer;
}
@media (hover: hover) { .dsf-dlg-close:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); } }
.dsf-dlg-close:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
.dsf-tabs {
  flex: none; display: inline-flex; align-self: flex-start; gap: 2px;
  margin: 16px 24px 4px; padding: 2px; max-width: calc(100% - 48px); overflow-x: auto;
  border-radius: 9px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1);
}
.dsf-tab {
  flex: none; background: none; border: 0; border-radius: 7px; padding: 4px 14px;
  color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 13px; line-height: 1.6;
  white-space: nowrap; transition: background .12s ease, color .12s ease;
}
@media (hover: hover) { .dsf-tab:hover { color: var(--dsw-alias-label-primary); } }
.dsf-tab[data-on] {
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-brand-primary);
  font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, .10);
}
.dsf-tab:focus-visible { outline: 1px solid currentColor; outline-offset: 1px; }
.dsf-dlg-body {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  padding: 6px 24px 18px; scrollbar-width: thin;
}
.dsf-dlg-body .dsf-section:first-child { margin-top: 10px; }
.dsf-dlg-foot {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 12px 24px; border-top: 0.5px solid var(--dsw-alias-border-l2);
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
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 14px; padding: 12px 14px; margin: 0 -14px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, .28);
  -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
}
.dsf-section { margin-top: 28px; }
.dsf-section-head { margin-bottom: 4px; }
.dsf-section-title { margin: 0; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dsf-section-sub { margin: 4px 0 0; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dsf-rows { display: flex; flex-direction: column; }
.dsf-row { display: flex; align-items: center; gap: 24px; padding: 14px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l2); }
.dsf-row:last-child { border-bottom: none; }
.dsf-row-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dsf-row-title { font-size: 14px; line-height: 22px; }
.dsf-row-desc { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsf-row-ctrl { flex: none; display: flex; align-items: center; }
.dsf-switch {
  position: relative; flex: none; width: 34px; height: 20px; padding: 0;
  border: none; border-radius: 10px; background: var(--dsw-alias-border-l2);
  cursor: pointer; transition: background-color .14s ease;
}
.dsf-switch[data-on] { background: var(--dsw-alias-state-business-primary); }
.dsf-switch-thumb {
  position: absolute; top: 3px; left: 3px; width: 14px; height: 14px;
  border-radius: 50%; background: var(--dsw-alias-bg-layer-1); transition: transform .14s ease;
}
.dsf-switch[data-on] .dsf-switch-thumb { transform: translateX(14px); }
.dsf-switch:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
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
  display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 12px;
  border: 0.5px solid rgba(169, 194, 221, .5); border-radius: var(--dsw-radius-md);
  background: rgba(169, 194, 221, .08); color: #a9c2dd; font: inherit; font-size: 13px; cursor: pointer;
  transition: background-color .14s ease, border-color .14s ease;
}
@media (hover: hover) {
  .dsf-btn:hover:not(:disabled) { background: rgba(169, 194, 221, .18); border-color: rgba(169, 194, 221, .8); }
}
.dsf-btn:focus-visible { outline: 1px solid #a9c2dd; outline-offset: 2px; }
.dsf-btn:disabled { opacity: .45; cursor: default; }
.dsf-btn-quiet { border-color: transparent; background: transparent; color: rgba(169, 194, 221, .82); }
@media (hover: hover) {
  .dsf-btn-quiet:hover:not(:disabled) { background: rgba(169, 194, 221, .12); border-color: transparent; }
}
.dsf-drop { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 6px; padding: 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); }
.dsf-empty { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dsf-thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
.dsf-thumb { position: relative; display: inline-flex; width: 56px; height: 56px; align-items: center; justify-content: center; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.dsf-thumb img { max-width: 100%; max-height: 100%; display: block; }
.dsf-thumb-flip { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; padding: 0; border: none; border-radius: 50%; background: rgba(0, 0, 0, .45); color: #fff; font-size: 11px; line-height: 16px; cursor: pointer; }
.dsf-thumb-flip[data-flipped] { background: rgba(77, 107, 254, .85); }
.dsf-thumb-x { position: absolute; top: 2px; right: 2px; width: 16px; height: 16px; padding: 0; border: none; border-radius: 50%; background: rgba(0, 0, 0, .45); color: #fff; font-size: 11px; line-height: 16px; cursor: pointer; }
.dsf-bg-thumb { width: 40px; height: 40px; object-fit: cover; border-radius: var(--dsw-radius-sm); }
.dsf-inline { display: inline-flex; align-items: center; gap: 8px; }
.dsf-note { margin: 8px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.dsf-foot-end { display: flex; align-items: center; gap: 10px; margin-top: 28px; }
@media (max-width: 720px) {
  .dsf-row { flex-direction: column; align-items: stretch; gap: 8px; }
  .dsf-modal { padding: 12px; }
  .dsf-dialog { width: 100%; height: 100%; border-radius: 16px; }
  .dsf-dlg-head { padding: 16px 16px 0; }
  .dsf-tabs { margin: 12px 16px 4px; max-width: calc(100% - 32px); }
  .dsf-dlg-body { padding: 4px 16px 14px; }
  .dsf-dlg-foot { padding: 10px 16px; flex-wrap: wrap; gap: 8px; }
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
      'row.swim.desc': '横向分带把鱼身切成横条上下错动；纵向波浪是 VS Code 同款，把鱼身切成竖条；关闭后图片完全静止。',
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
      'glass.hint': '玻璃只在聊天页显示；在空白主页打开本弹窗时看不到玻璃，去任意对话页再点 fish setting✨ 就能边调边看。',
      'sec.bg': '背景',
      'row.bg': '背景',
      'row.bg.desc': '铺满整个会话区域，空白主页与聊天页都生效；底部那条状态栏属于别的插件，壁纸不会画到它下面。',
      'row.bgType': '背景样式',
      'row.bgType.desc': '渐变水色随主题自动变浅深；也可以用自己的图片。',
      'bg.gradient': '渐变水色',
      'bg.image': '自定义图片',
      'row.bgImage': '背景图片',
      'row.bgImage.desc': '支持 PNG / JPG / WebP / GIF（取第一帧）。',
      'bg.choose': '选择图片',
      'bg.change': '更换图片',
      'bg.remove': '移除',
      'row.bgFill': '填充模式',
      'row.bgFill.desc': '图片如何铺满页面。',
      'fill.cover': '覆盖',
      'fill.contain': '适应',
      'fill.repeat': '平铺',
      'fill.stretch': '拉伸',
      'row.bgOpacity': '背景不透明度',
      'row.bgOpacity.desc': '0% 完全透明，100% 不透明。',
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
      'row.swim.desc': 'Banded slices the body into horizontal strips that ripple; sliced is the VS Code-style vertical split; off keeps the image still.',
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
      'glass.hint': 'The glass only shows on conversation pages; open fish setting✨ from a chat to preview it live.',
      'sec.bg': 'Background',
      'row.bg': 'Background',
      'row.bg.desc': 'Both the blank New Session page and chat pages get the background; pair it with the frosted glass below to keep text readable.',
      'row.bgType': 'Background style',
      'row.bgType.desc': 'The gradient follows the light/dark theme; you can use your own image instead.',
      'bg.gradient': 'Water gradient',
      'bg.image': 'Custom image',
      'row.bgImage': 'Background image',
      'row.bgImage.desc': 'PNG / JPG / WebP / GIF (first frame).',
      'bg.choose': 'Choose image',
      'bg.change': 'Change image',
      'bg.remove': 'Remove',
      'row.bgFill': 'Fill mode',
      'row.bgFill.desc': 'How the image covers the page.',
      'fill.cover': 'Cover',
      'fill.contain': 'Contain',
      'fill.repeat': 'Repeat',
      'fill.stretch': 'Stretch',
      'row.bgOpacity': 'Background opacity',
      'row.bgOpacity.desc': '0% is invisible, 100% is opaque.',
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
