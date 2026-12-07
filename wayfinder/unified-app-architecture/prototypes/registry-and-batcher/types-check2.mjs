// PROTOTYPE: which typing of the registry compiles, and which catches a wrong target?
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'

const root = import.meta.dirname
const COMPILERS = {
  'ts5.7': ['npx', ['--prefix', root, '--no-install', 'tsc']],
  'ts7.0': ['npx', ['--prefix', join(root, 'ts7'), '--no-install', 'tsc']],
}

const contract = ({ trait, perObject, lazy }) => `
${perObject
  ? `export interface ObjectTypes {}
export interface Traits {}
export type ObjectType = Extract<keyof ObjectTypes, string>
export type Trait = Extract<keyof Traits, string>`
  : `export interface Register {}
type Reg = Register extends { registry: infer R } ? R : Record<string, ObjectDescriptorBase>
export type ObjectType = Extract<keyof Reg, string>
type TraitsOf<D> = D extends { traits: readonly (infer T)[] } ? T : never
export type Trait = TraitsOf<Reg[keyof Reg]>`}
export type Relation<OT, TR> = {
  id: string; cardinality: 'many-to-one' | 'one-to-one' | 'many-to-many'; field: string; label: string
  target: { type: OT } | { trait: TR }
  inverse: { label: string; order: number; filterParam: string } | { oneWay: 'no-view' | 'audit' | 'catch-all'; reason: string }
}
export type ObjectDescriptorBase<OT = string, TR = string> = {
  name: string; route: string; labelField: string; traits?: readonly string[]; relations: readonly Relation<OT, TR>[]
}
${lazy ? `export interface ObjectDescriptor { name: string; route: string; labelField: string; traits?: readonly string[]; relations: readonly Relation<ObjectType, ${trait}>[] }` : `export type ObjectDescriptor = ObjectDescriptorBase<ObjectType, ${trait}>`}
export declare function defineObject<const D extends ObjectDescriptor>(d: D): D
export declare function defineObjectLoose<const D extends ObjectDescriptorBase>(d: D): D
export type NonEmpty<T> = readonly [T, ...T[]]
export declare function defineWrite(o: { changes: NonEmpty<ObjectType> }): void
export declare function ObjectRef(p: { type: ObjectType; id: string }): void
`

const inverse = `inverse: { label: 'x', order: 1, filterParam: 'p' }`
const body = (target, trait) => ({
  project: `{ name: 'project', route: '/projects/$id', labelField: 'name', traits: ['commentable'], relations: [] }`,
  quote: `{ name: 'quote', route: '/quotes/$id', labelField: 'number', relations: [{ id: 'quote.project', cardinality: 'many-to-one', field: 'projectId', label: 'P', target: { type: '${target}' }, ${inverse} }] }`,
  comment: `{ name: 'comment', route: '/comments/$id', labelField: 'id', relations: [{ id: 'comment.subject', cardinality: 'many-to-one', field: 'subjectId', label: 'S', target: { trait: '${trait}' }, ${inverse} }] }`,
})

const wrap = {
  satisfies: (n, b) => `import type { ObjectDescriptor } from '@/shared/object-registry'\nexport const ${n} = ${b} as const satisfies ObjectDescriptor\n`,
  annotated: (n, b) => `import type { ObjectDescriptor } from '@/shared/object-registry'\nexport const ${n}: ObjectDescriptor = ${b}\n`,
  define: (n, b) => `import { defineObject } from '@/shared/object-registry'\nexport const ${n} = defineObject(${b})\n`,
  loose: (n, b) => `import { defineObjectLoose } from '@/shared/object-registry'\nexport const ${n} = defineObjectLoose(${b})\n`,
}

const VARIANTS = {
  'lazy interface, annotated, untyped trait': { wrap: 'annotated', trait: 'string', lazy: true },
  'lazy interface, annotated, typed trait': { wrap: 'annotated', trait: 'Trait', lazy: true },
  'lazy interface, satisfies, untyped trait': { wrap: 'satisfies', trait: 'string', lazy: true },
  'loose + XLink in ref': { wrap: 'loose', trait: 'Trait', assembly: true, link: true },
}

const usage = `import { defineWrite, ObjectRef } from '@/shared/object-registry'
ObjectRef({ type: 'quote', id: '1' }); defineWrite({ changes: ['quote'] })
// @ts-expect-error unknown type
ObjectRef({ type: 'nope', id: '1' })
// @ts-expect-error empty list
defineWrite({ changes: [] })
// @ts-expect-error unknown type
defineWrite({ changes: ['nope'] })
`

const CASES = { good: ['project', 'commentable'], 'wrong type': ['projet', 'commentable'], 'wrong trait': ['project', 'comentable'] }
// Type cycles can depend on which file is checked first.
const ORDERS = { "objects-first": ["src/objects/**/*","src/shared/**/*","src/app/**/*"] }

for (const [variant, v] of Object.entries(VARIANTS)) {
  for (const [kase, [target, trait]] of Object.entries(CASES)) {
    for (const [order, include] of Object.entries(ORDERS)) {
      const dir = join(root, 'out', `${variant}-${kase}-${order}`.replace(/[^\w-]+/g, '_'))
      const put = (p, s) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), s) }
      put('tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, skipLibCheck: true, noEmit: true, types: [], paths: { '@/*': ['./src/*'] } }, include }))
      put('src/shared/object-registry/index.ts', contract(v))
      for (const [n, b] of Object.entries(body(target, trait))) {
        const aug = v.perObject ? `declare module '@/shared/object-registry' { interface ObjectTypes { ${n}: true } ${n === 'comment' ? 'interface Traits { commentable: true }' : ''} }\n` : ''
        put(`src/objects/${n}/ref/index.ts`, wrap[v.wrap](n, b) + aug + (v.link ? `import { ObjectRef } from '@/shared/object-registry'\nexport const Link = (id: string) => ObjectRef({ type: '${n}', id })\n` : ''))
      }
      put('src/app/registry.ts', `import { project } from '@/objects/project/ref'
import { quote } from '@/objects/quote/ref'
import { comment } from '@/objects/comment/ref'
${v.assembly ? "import type { ObjectDescriptor } from '@/shared/object-registry'\n" : ''}export const registry = { project, quote, comment }
${v.perObject ? '' : "declare module '@/shared/object-registry' { interface Register { registry: typeof registry } }\n"}${v.assembly ? 'registry satisfies Record<string, ObjectDescriptor>\n' : ''}`)
      put('src/app/usage.ts', usage)
      for (const [name, [cmd, args]] of Object.entries(COMPILERS)) {
        const r = spawnSync(cmd, [...args, '-p', dir, '--pretty', 'false'], { encoding: 'utf8', cwd: dir })
        const errs = (r.stdout + r.stderr).split('\n').filter((l) => /error/i.test(l)).map((l) => l.replace(/^.*?src\//, 'src/').slice(0, 170))
        const expected = kase === 'good' ? r.status === 0 : r.status !== 0 && !errs.some((e) => /TS7022|TS2502|TS2456|TS2578/.test(e))
        console.log(`${expected ? 'PASS' : 'FAIL'} | ${variant} | ${kase} | ${order} | ${name}${!expected ? '\n      ' + (errs.slice(0, 3).join('\n      ') || 'no error reported') : ''}`)
      }
    }
  }
}
