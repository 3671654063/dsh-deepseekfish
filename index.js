/**
 * dsh-deepseekfish · Host 半边。
 *
 * 鱼缸本体（canvas 鱼群 + 设置弹窗 + IndexedDB 图片库）全在浏览器里；
 * Host 只提供一个只读小接口给设置里的「关于」页：
 *   GET /dsh-deepseekfish/api/about → { name, version }（版本号实时读本包 package.json）
 * 其它形态（TUI/桌面）没有 webServer，就不注册，也不报错。
 * 注意：Host 代码改动要重启 DSH 才生效；客户端在接口不可用时会用内置兜底版本号，刷新即可看到关于页。
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const API_PREFIX = '/dsh-deepseekfish/api'

/** 实时读 package.json，用户改版本号后刷新页面即可生效，前端不重复写死。 */
function readAbout() {
  try {
    const pkg = JSON.parse(readFileSync(join(HERE, 'package.json'), 'utf8'))
    return {
      name: typeof pkg.name === 'string' ? pkg.name : 'dsh-deepseekfish',
      version: typeof pkg.version === 'string' ? pkg.version : '',
    }
  } catch {
    return { name: 'dsh-deepseekfish', version: '' }
  }
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(value))
}

export function apply(ctx) {
  // webServer 只在 Web 进程里有；其它形态不注册也不报错。
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'prefix',
      path: API_PREFIX,
      handler: (req, res) => {
        const url = new URL(req.url || '/', 'http://dsh-deepseekfish.invalid')
        const route = url.pathname.startsWith(API_PREFIX) ? url.pathname.slice(API_PREFIX.length) : ''
        if (req.method === 'GET' && route === '/about') {
          sendJson(res, 200, readAbout())
          return
        }
        sendJson(res, 404, { error: 'not found' })
      },
    }), 'dsh-deepseekfish: about api')
  })
}
