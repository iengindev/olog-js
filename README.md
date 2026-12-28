<div align="center">

# olog-js

**Modular, type-safe logger for every JavaScript runtime.**

Node.js · Bun · Deno · Browser · Electron

[![npm](https://img.shields.io/npm/v/@olog-js/core?color=00afff&label=%40olog-js%2Fcore)](https://www.npmjs.com/package/@olog-js/core)
[![license](https://img.shields.io/badge/license-MIT-8a5cf6)](./LICENSE)
[![types](https://img.shields.io/badge/types-TypeScript-3178c6)](#)
[![deps](https://img.shields.io/badge/core%20dependencies-0-17c964)](#)

</div>

## Features

- **Zero dependencies**: the core runs anywhere `globalThis` and `console` exist
- **Transports**: console out of the box, plus any number of your own, each with its own level
- **Processors**: filter, enrich or transform records in a pipeline
- **Secret redaction**: on by default, runs last, fails closed
- **Safe serialization**: circular references, `BigInt`, `Map`/`Set`, `Error` with `cause`
- **Child loggers** with their own context and meta
- **Startup banner** with runtime info, printed through the console transport
- **Never throws**: failures go to `onError`, not to your app
- ESM + CJS, full TypeScript types

## Packages

| Package | Description | Status |
|---|---|---|
| [`@olog-js/core`](./packages/core) | Logger, pipeline, formatters, console transport, banner | ✅ |
| [`@olog-js/nestjs`](./packages/nest) | NestJS module, LoggerService, per-class loggers, request context and HTTP logging | ✅ |
| [`@olog-js/transport-file`](./packages/transports/transport-file) | File transport with batching, size and time rotation | ✅ |
| `@olog-js/transport-*` | stream, HTTP transports, more | 🚧 planned |

[![npm](https://img.shields.io/npm/v/@olog-js/nestjs?color=00afff&label=%40olog-js%2Fnestjs)](https://www.npmjs.com/package/@olog-js/nestjs)
[![npm](https://img.shields.io/npm/v/@olog-js/transport-file?color=00afff&label=%40olog-js%2Ftransport-file)](https://www.npmjs.com/package/@olog-js/transport-file)

## Quick start

```bash
npm install @olog-js/core
```

```ts
import { Logger } from '@olog-js/core'

const logger = new Logger({ level: 'debug', context: 'app' })

logger.info('Server started', { port: 3000 })
logger.child({ context: 'db' }).info('Connected', { password: 'hunter2' }) // → [REDACTED]

await logger.close()
```

Package documentation:

- [Core logger](./packages/core/README.md)
- [NestJS integration](./packages/nest/README.md)
- [File transport](./packages/transports/transport-file/README.md)

## Development

```bash
pnpm install
pnpm build      # build every workspace package and app
pnpm lint       # eslint across the workspace
pnpm --filter @olog-js/core test  # core tests

pnpm --filter @olog-js/testing start       # core and file transport playground
pnpm --filter @olog-js/testing-nest start  # NestJS playground
```

```
apps/
  testing/        core and file transport playground
  testing-nest/   NestJS integration playground
packages/
  core/           @olog-js/core
  nest/           @olog-js/nestjs
  transports/
    transport-file/  @olog-js/transport-file
    *                future transports
```

## Roadmap

- [ ] `@olog-js/transport-*`: stream with backpressure, HTTP with batching and retries
- [ ] Custom levels
- [ ] Lazy messages for expensive debug output
- [x] Core test suite
- [ ] Benchmarks

## License

[MIT](./LICENSE)
