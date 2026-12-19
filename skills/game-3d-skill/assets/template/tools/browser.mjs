// Inspect the actual exported file in Chrome, with networking disabled.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { title, series, names } from '../game/config.js'
const dist = new URL('../dist/', import.meta.url)
const game = new URL('index.html', dist).href
const browser = await chromium.launch(process.env.CHROME_PATH ?
  { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
try {
  const ctx = await browser.newContext({offline:true, viewport:{ width:1280, height:800 }})
  const page = await ctx.newPage()
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message.slice(0,300)))
  page.on('console', m => { if (m.type()==='error') errors.push(m.text().slice(0,300)) })
  page.on('request', r => {
    if (r.url()!==game && !/^(data|blob):/.test(r.url())) errors.push('Extra request: '+r.url().slice(0,160))
  })
  const button = action => page.locator('[data-act="'+action+'"]')
  const shot = name => page.screenshot({path:fileURLToPath(new URL(name+'.jpg',dist)), quality:91, animations:"disabled"})
  await page.goto(game)
  await button('start').waitFor()
  assert.equal(await page.title(), title+' — '+series)
  assert.deepEqual(await page.locator('.route b').allTextContents(), names)
  await page.evaluate(() => document.fonts.ready.then(() => true))
  await shot('menu')
  await button('help').click()
  await page.keyboard.press('h')
  for (let i=0;i<names.length;i++) {
    await page.keyboard.press(String(i+1))
    await page.waitForSelector('[data-id="'+i+'"][aria-pressed=true]')
    await page.keyboard.press('Enter')
    await page.locator('#instruments').waitFor()
    await page.waitForFunction(() => {
      const gl=document.querySelector('#world')?.getContext('webgl2')
      return gl && !gl.isContextLost() && gl.drawingBufferWidth>0
    })
    await page.mouse.move(615,405)
    await page.mouse.down()
    await page.mouse.move(635,400,{steps:5})
    await page.mouse.up()
    if(i===2) await page.keyboard.press('g')
    await page.waitForTimeout(650)
    await shot('mission-'+(i+1))
    await page.keyboard.press('p')
    await button('resume').click()
    await page.keyboard.press('r')
    await button('pause').click()
    await button('menu').click()
    await button('start').waitFor()
  }
  await page.setViewportSize({width:800,height:600})
  await button('select').first().click()
  await button('start').click()
  await button('pause').waitFor()
  await page.waitForTimeout(700)
  await shot('compact')
  assert.deepEqual(errors,[])
  console.log('PASS Chrome offline, '+names.length+' launches, help, pause, resume, retry, compact viewport. See dist/*.jpg.')
} finally {
  await browser.close()
}
