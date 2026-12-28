import assert from 'node:assert/strict'
import test from 'node:test'
import vm from 'node:vm'

import {
  CreateRedactor,
  Logger,
  SafeStringify,
  SerializeError,
} from '../dist/index.js'

test('cross-realm promises are tracked until close', async () => {
  let closed = false

  const transport = {
    name: 'cross-realm',
    log() {
      const context = vm.createContext({})
      const promise = vm.runInContext(
        'new Promise(resolve => { globalThis.resolvePromise = resolve })',
        context,
      )
      setTimeout(() => vm.runInContext('resolvePromise()', context), 20)
      return promise
    },
    async close() {
      closed = true
    },
  }

  const logger = new Logger({
    banner: false,
    console: false,
    transports: [transport],
  })

  const started = Date.now()
  logger.info('wait for this write')
  await logger.close()

  assert.equal(closed, true)
  assert.ok(Date.now() - started >= 15, 'close returned before the cross-realm write settled')
})

test('processor failures drop records and report the original source', () => {
  const failures = []
  const logger = new Logger({
    banner: false,
    console: false,
    transports: [{
      name: 'capture',
      log(record) {
        throw new Error(`unexpected dispatch: ${record.message}`)
      },
    }],
    processors: [() => {
      throw new Error('processor boom')
    }],
    onError(error, source, record) {
      failures.push({ error, source, record })
    },
  })

  logger.error('should be dropped', { password: 'hunter2' })

  assert.equal(failures.length, 1)
  assert.equal(failures[0].error.message, 'processor boom')
  assert.equal(failures[0].source, 'processor')
  assert.equal(failures[0].record?.message, 'should be dropped')
})

test('circular references and invalid dates are serialized safely', () => {
  const circular = { name: 'root' }
  circular.self = circular

  const serialized = SafeStringify({
    circular,
    invalidDate: new Date('invalid'),
  })

  assert.match(serialized, /\[Circular\]/)
  assert.match(serialized, /"invalidDate":"Invalid Date"/)

  const cause = new Error('root cause')
  const aggregate = new AggregateError([cause], 'multiple failures')
  const serializedError = SerializeError(aggregate)

  assert.equal(serializedError.name, 'AggregateError')
  assert.equal(serializedError.errors[0].message, 'root cause')
})

test('redaction covers nested keys and Bearer patterns', () => {
  const redactor = CreateRedactor()
  const record = {
    level: 'info',
    severity: 3,
    message: 'Authorization: Bearer abc123',
    timestamp: new Date(),
    meta: {
      nested: {
        password: 'hunter2',
        note: 'Bearer def456',
      },
      map: new Map([['apiKey', 'secret-value']]),
    },
  }

  const redacted = redactor(record)

  assert.equal(redacted.message, 'Authorization: [REDACTED]')
  assert.equal(redacted.meta.nested.password, '[REDACTED]')
  assert.equal(redacted.meta.nested.note, '[REDACTED]')
  assert.equal(redacted.meta.map.get('apiKey'), '[REDACTED]')
})
