// @vitest-environment jsdom
import { QueryObserver } from '@tanstack/query-core'
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, test } from 'vitest'
import { createConsistency, type Mode, type Summary } from './consistency'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const ok = (label: string): Summary => ({ state: 'ok', label })

function server() {
  const names: Record<string, string> = {}
  const calls: string[][] = []
  const opts = { delay: 5, fail: false }
  const nameOf = (id: string) => names[id] ?? `P${id}`
  const resolve = async (ids: string[]) => {
    calls.push(ids)
    const snapshot = Object.fromEntries(ids.map((id) => [id, ok(nameOf(id))]))
    const fail = opts.fail
    await sleep(opts.delay)
    if (fail) throw new Error('500')
    return snapshot
  }
  return { names, calls, opts, nameOf, resolve }
}

describe.each<Mode>(['spec', 'amended'])('%s', (mode) => {
  const setup = (channel?: string) => {
    const s = server()
    return { s, c: createConsistency({ project: s.resolve, client: s.resolve }, mode, channel) }
  }
  const watch = (c: ReturnType<typeof setup>['c'], options: any) => {
    const o = new QueryObserver(c.client, options)
    o.subscribe(() => {})
    return o
  }
  const label = (o: any) => o.getCurrentResult().data?.label

  test('scenario 10: 50 React rows, 2 types, one request per type', async () => {
    const { s, c } = setup()
    const Ref = ({ type, id }: { type: string; id: string }) => <i>{(useQuery(c.summary(type, id)).data as any)?.label}</i>
    const el = document.createElement('div')
    const root = createRoot(el)
    root.render(<QueryClientProvider client={c.client as any}>{Array.from({ length: 50 }, (_, i) => <p key={i}><Ref type="project" id={`${i}`} /><Ref type="client" id={`${i % 7}`} /></p>)}</QueryClientProvider>)
    await sleep(150)
    expect(s.calls.map((x) => x.length).sort((a, b) => a - b)).toEqual([7, 50])
    expect(el.textContent).toContain('P49')
    root.unmount()
  })

  test('250 ids split into 3 calls of at most 100', async () => {
    const { s, c } = setup()
    for (let i = 0; i < 250; i++) watch(c, c.summary('project', `${i}`))
    await sleep(60)
    expect(s.calls.map((x) => x.length)).toEqual([100, 100, 50])
  })

  test('scenario 1: rename reloads visible summaries in one request, before the write settles', async () => {
    const { s, c } = setup()
    const a = watch(c, c.summary('project', '1')), b = watch(c, c.summary('project', '2'))
    await sleep(40)
    s.calls.length = 0
    await c.write(['project'], async () => { s.names['1'] = 'New' })
    expect([label(a), label(b)]).toEqual(['New', 'P2'])
    expect(s.calls).toEqual([['1', '2']])
  })

  test('dependsOn: an aggregate of another type reloads, an unrelated query does not', async () => {
    const { c } = setup()
    let dash = 0, other = 0
    watch(c, { queryKey: ['dashboard'], queryFn: async () => ++dash, meta: { dependsOn: ['project'] } })
    watch(c, { queryKey: ['client', 'list'], queryFn: async () => ++other })
    await sleep(20)
    await c.write(['project'], async () => {})
    expect([dash, other]).toEqual([2, 1])
  })

  test('a failed reload leaves the write successful', async () => {
    const { s, c } = setup()
    const a = watch(c, c.summary('project', '1'))
    await sleep(40)
    s.opts.fail = true
    await expect(c.write(['project'], async () => 'saved')).resolves.toBe('saved')
    expect(a.getCurrentResult().isError).toBe(true)
  })

  test('another tab reloads through BroadcastChannel', async () => {
    const name = `ch-${mode}`
    const s = server()
    const t1 = createConsistency({ project: s.resolve }, mode, name), t2 = createConsistency({ project: s.resolve }, mode, name)
    const o = watch(t2 as any, t2.summary('project', '1'))
    await sleep(40)
    await t1.write(['project'], async () => { s.names['1'] = 'New' })
    await sleep(80)
    expect(label(o)).toBe('New')
    t1.close(); t2.close()
  })

  test('RACE A: write lands while the first load of a visible summary is in flight', async () => {
    const { s, c } = setup()
    s.opts.delay = 60
    const a = watch(c, c.summary('project', '1'))
    await sleep(30) // request sent, old value already read by the server
    await c.write(['project'], async () => { s.names['1'] = 'New' })
    expect(label(a)).toBe('New')
  })

  test('RACE B: a slow list read before the write fills a missing summary after it', async () => {
    const { s, c } = setup()
    const fill = c.beginSeed('project')
    const old = s.nameOf('1')
    await c.write(['project'], async () => { s.names['1'] = 'New' })
    fill('1', ok(old))
    const a = watch(c, c.summary('project', '1'))
    await sleep(40)
    expect(label(a)).toBe('New')
  })

  test('slow old response never replaces a newer summary', async () => {
    const { s, c } = setup()
    const fill = c.beginSeed('project')
    const old = s.nameOf('1')
    s.names['1'] = 'New'
    const a = watch(c, c.summary('project', '1'))
    await sleep(40)
    fill('1', ok(old))
    expect(label(a)).toBe('New')
  })

  test('OTHER USER: a detail loaded later shows the new name, the mounted link must agree', async () => {
    const { s, c } = setup()
    const link = watch(c, c.summary('project', '1'))
    await sleep(40)
    s.names['1'] = 'Renamed by someone else'
    const fill = c.beginSeed('project') // detail request starts now
    await sleep(10)
    fill('1', ok(s.nameOf('1')))
    expect(label(link)).toBe('Renamed by someone else')
  })
})

test('MEASURE: default retry, how long does the write stay pending when a reload keeps failing?', async () => {
  const s = server()
  const c = createConsistency({ project: s.resolve }, 'spec')
  const o = new QueryObserver(c.client, { ...c.summary('project', '1'), retry: 3 })
  o.subscribe(() => {})
  await sleep(40)
  s.opts.fail = true
  const t = Date.now()
  await c.write(['project'], async () => {})
  console.log(`pending for ${Date.now() - t} ms`)
}, 20_000)

test('CAP: the write settles after 2 s, and the reload still completes in the background', async () => {
  const s = server()
  const c = createConsistency({ project: s.resolve }, 'amended')
  const o = new QueryObserver(c.client, { ...c.summary('project', '1'), retry: 3 })
  o.subscribe(() => {})
  await sleep(40)
  s.opts.fail = true
  const t = Date.now()
  await c.write(['project'], async () => { s.names['1'] = 'New' })
  const waited = Date.now() - t
  expect(waited).toBeGreaterThan(1_900)
  expect(waited).toBeLessThan(2_300)
  s.opts.fail = false
  await sleep(6_000)
  expect((o.getCurrentResult().data as any).label).toBe('New')
}, 20_000)
