// PROTOTYPE: batcher and dependency-based invalidation from "Data consistency strategy".
// mode 'spec' follows the ticket to the letter; mode 'amended' adds the candidate fixes.
import { QueryClient, type Query } from '@tanstack/query-core'

export type Summary = { state: 'ok'; label: string } | { state: 'unknown' | 'forbidden' | 'gone' }
export type Resolver = (ids: string[]) => Promise<Record<string, Summary>>
export type Mode = 'spec' | 'amended'

export function createBatcher(resolvers: Record<string, Resolver>, windowMs = 10, max = 100) {
  type Waiter = { resolve: (s: Summary) => void; reject: (e: unknown) => void }
  const pending = new Map<string, Map<string, Waiter[]>>()
  const flush = (type: string) => {
    const batch = [...pending.get(type)!]
    pending.delete(type)
    for (let i = 0; i < batch.length; i += max) {
      const chunk = batch.slice(i, i + max)
      resolvers[type]!(chunk.map(([id]) => id)).then(
        (r) => chunk.forEach(([id, ws]) => ws.forEach((w) => w.resolve(r[id] ?? { state: 'unknown' }))),
        (e) => chunk.forEach(([, ws]) => ws.forEach((w) => w.reject(e))),
      )
    }
  }
  return (type: string, id: string) =>
    new Promise<Summary>((resolve, reject) => {
      let ids = pending.get(type)
      if (!ids) {
        pending.set(type, (ids = new Map()))
        setTimeout(() => flush(type), windowMs)
      }
      ids.set(id, [...(ids.get(id) ?? []), { resolve, reject }])
    })
}

export function createConsistency(resolvers: Record<string, Resolver>, mode: Mode, channelName?: string) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: false } } })
  const load = createBatcher(resolvers)
  const epoch = new Map<string, number>()
  const channel = channelName ? new BroadcastChannel(channelName) : undefined

  const summary = (type: string, id: string) => ({ queryKey: [type, 'summary', id], queryFn: () => load(type, id) })

  // A read that feeds summaries: `begin` before the request, `fill` once it has answered.
  const beginSeed = (type: string) => {
    const startedAt = Date.now()
    const startEpoch = epoch.get(type) ?? 0
    return (id: string, value: Summary) => {
      const key = [type, 'summary', id]
      const existing = client.getQueryState(key)
      if (mode === 'spec') {
        if (existing?.data === undefined) client.setQueryData(key, value)
        return
      }
      if ((epoch.get(type) ?? 0) !== startEpoch) return
      if (existing?.data === undefined || startedAt > existing.dataUpdatedAt) client.setQueryData(key, value, { updatedAt: startedAt })
    }
  }

  const affected = (changes: string[]) => (q: Query) =>
    changes.includes(q.queryKey[0] as string) || ((q.meta?.dependsOn as string[] | undefined) ?? []).some((t) => changes.includes(t))

  async function apply(changes: string[]) {
    changes.forEach((t) => epoch.set(t, (epoch.get(t) ?? 0) + 1))
    const predicate = affected(changes)
    if (mode === 'spec') return client.invalidateQueries({ predicate })
    // invalidateQueries joins a first load already in flight, which may have read the old value.
    const inFlight = client.getQueryCache().findAll({ predicate, fetchStatus: 'fetching' })
    const running = inFlight.map((q) => q.promise?.catch(() => {}))
    await client.invalidateQueries({ predicate })
    if (inFlight.length === 0) return
    await Promise.all(running)
    const started = new Set(inFlight)
    await client.invalidateQueries({ predicate: (q) => started.has(q) })
  }

  async function write<T>(changes: [string, ...string[]], fn: () => Promise<T>) {
    const result = await fn()
    channel?.postMessage(changes)
    const reloads = apply(changes)
    await (mode === 'spec' ? reloads : Promise.race([reloads, new Promise((r) => setTimeout(r, 2_000))]))
    return result
  }

  if (channel) channel.onmessage = (e: MessageEvent) => void apply(e.data)
  return { client, summary, beginSeed, write, close: () => { channel?.close(); client.clear() } }
}
