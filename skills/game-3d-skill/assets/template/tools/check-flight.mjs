// Regression flights for the original Sunbreak missions. Run with Node >=22.7.
import { strict as assert } from 'node:assert'
import { Flight, bearing, angle, clamp } from '../game/flight.js'
import { heightAt, basin } from '../game/terrain.js'
import { course, dropSites, names } from '../game/config.js'
import { Scene } from '../game/vendor/three.module.min.js'

// Use the rendered triangles for ground contact, without a GPU or browser.
const terrain = basin(new Scene(), {})
const hz = 120 // Same fixed physics step as main.js.
const neutral = { x: 0, y: 0, yaw: 0, power: 0, brake: false }
const events = []
const f = new Flight(heightAt, event => events.push(event))
const count = name => events.filter(e => e === name).length

function launch(mission) {
  events.length = 0
  terrain.pass(mission === 2)
  f.reset(mission)
  assert.equal(f.progress, 0)
  assert.equal(f.score, 0)
  assert.equal(f.health, 100)
  assert.equal(f.time, 0)
  f.mode = 'playing' // The same launch transition as Enter in main.js.
}

function fly(mission) {
  launch(mission)
  let input = neutral
  for (let tick = 0; tick < 140 * hz && f.mode === 'playing'; tick++) {
    const t = tick / hz
    if (mission === 2) {
      // G on approach, short W flare, then Space for rollout.
      if (tick === Math.round(.56 * hz)) f.toggleGear()
      input = { ...neutral, y: Number(t >= 25.08 && t < 25.48), brake: t >= 27.5 }
    } else if (tick % 10 === 0) {
      // Sample a mouse-like stick 12 times a second. Lead the turn and damp bank.
      const [x, y, z] = f.goal
      const distance = Math.hypot(x - f.x, z - f.z)
      const turn = angle(bearing(x - f.x, z - f.z) - f.yaw)
      const bank = turn * (mission === 0 ? 3.6 : 2.1) - .7 * f.roll
      const climb = mission === 0
        ? 2.9 * (y - f.y) / Math.max(80, distance) + .06 * f.roll ** 2
        : (170 - f.y) / 80
      input = { ...neutral, x: clamp(bank, -1, 1), y: clamp(climb, -1, 1) }
      if (mission === 1 && f.ready && f.prediction().error < 25) f.drop()
    }
    f.step(1 / hz, input)
  }
  assert.equal(f.mode, 'complete', f.result || 'Flight timed out')
  assert.equal(f.progress, [course.length, dropSites.length, 2][mission])
  assert.equal(count('complete'), 1)
  assert.equal(count('crash'), 0)
  assert.ok(Number.isSafeInteger(f.score) && f.score > 0)
  assert.equal(f.medal, 'GOLD')
  if (mission === 0) assert.equal(count('gate'), course.length)
  if (mission === 1) {
    assert.equal(count('drop'), dropSites.length)
    assert.equal(count('supply'), dropSites.length)
    assert.ok(f.fuel > 0)
  }
  if (mission === 2) {
    assert.equal(count('touch'), 1)
    assert.ok(f.gearDown && f.landed && f.speed === 0)
  }
}

function test(name, run) {
  try {
    run()
    console.log('PASS', name, f.result, f.medal, f.score, f.details)
  } catch (err) {
    process.exitCode = 1
    console.error('FAIL', name, err.message, {
      mode: f.mode, time: f.time, progress: [f.progress, f.total], score: f.score,
      xyz: [f.x, f.y, f.z], speed: f.speed, fuel: f.fuel, health: f.health,
      details: f.details, warning: f.warning, events: events.slice(-6)
    })
  }
}

// Dive into the lake and retry the same mission to exercise reset after a crash.
test('Dive', () => {
  launch(0)
  for (let i = 0; i < 10 * hz && f.mode === 'playing'; i++)
    f.step(1 / hz, { ...neutral, y: -1 })
  assert.equal(f.mode, 'crashed')
  assert.equal(count('crash'), 1)
  assert.equal(f.health, 0)
})
assert.equal(names.length, 3)
for (const [i, name] of names.entries())
  test(name, () => fly(i))
