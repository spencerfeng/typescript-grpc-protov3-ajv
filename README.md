# typescript-grpc-protov3-ajv

## Purpose

This repo demonstrates how to use [AJV](https://ajv.js.org/) to validate gRPC response objects at runtime. The JSON Schema used for validation is generated directly from the Protobuf message definitions, ensuring the schema stays consistent with the proto contract.

## AJV Schema

### When to regenerate the schema

Run `npm run generate-schema` whenever you modify the Protobuf message definitions in `proto/hello.proto`. The generated `schema.json` is the source of truth for runtime validation — it must stay in sync with the proto file.

Examples of changes that require regeneration:
- Adding, removing, or renaming a field in a message
- Changing a field's type (e.g. `string` → `int32`)
- Adding `optional` or `repeated` to a field
- Adding or removing an entire message type

### How the schema is generated

The generator (`src/generateSchema.ts`) uses [protobufjs](https://github.com/protobufjs/protobuf.js) to parse the proto file and converts each message into a [JSON Schema](https://json-schema.org/) object:

- Protobuf primitive types map to JSON Schema types (`string` → `"string"`, `bool` → `"boolean"`, integer types → `"integer"`, `float`/`double` → `"number"`).
- `repeated` fields become `{ type: "array", items: <field schema> }`.
- `optional` fields are excluded from the `required` array.
- Nested message types are resolved recursively.

The output is written to `schema.json` at the project root.

```bash
npm run generate-schema
```

### How the schema is used

`src/server.ts` loads `schema.json` at startup and pre-compiles a validator with AJV:

```ts
const schemas = JSON.parse(fs.readFileSync("../schema.json", "utf-8"));
const validateHelloResponse = ajv.compile(schemas["proto.HelloResponse"]);
```

Before each response is sent to the client, the handler calls the compiled validator. If validation fails, a gRPC `INTERNAL` error is returned with the AJV error details instead of the response.

### Workflow summary

```
Edit proto/hello.proto
        ↓
npm run generate-schema   →   schema.json updated
        ↓
npm run server            →   server loads & compiles schema at startup
        ↓
Incoming RPC → build response → validate → send (or return error)
```

## How to Test with grpcurl

Make sure the server is running, then use the following commands.

**List methods:**
```bash
grpcurl -plaintext -import-path proto -import-path proto/vendor -proto hello.proto localhost:50051 list proto.Greeter
```

**Call SayHello:**
```bash
grpcurl -plaintext -import-path proto -import-path proto/vendor -proto hello.proto -d '{"firstName": "John", "lastName": "Doe"}' localhost:50051 proto.Greeter/SayHello
```

Install grpcurl if needed: `brew install grpcurl`

## Load Testing with ghz

[ghz](https://ghz.sh) is a gRPC benchmarking and load testing tool.

### Install ghz

```bash
brew install ghz
```

Or download a binary from the [ghz releases page](https://github.com/bojand/ghz/releases).

### Run a load test against `Greeter/SayHello`

```bash
ghz \
  --insecure \
  --import-paths proto,proto/vendor \
  --proto hello.proto \
  --call proto.Greeter/SayHello \
  --data '{"firstName": "John", "lastName": "Doe"}' \
  localhost:50051
```

### Common options

| Flag | Description |
|------|-------------|
| `--concurrency` / `-c` | Number of concurrent workers (default: 50) |
| `--requests` / `-n` | Total number of requests to send (default: 200) |
| `--duration` / `-z` | Duration of the test, e.g. `30s`, `1m` (overrides `--requests`) |
| `--rps` | Target requests per second (0 = unlimited) |
| `--timeout` / `-t` | Per-request timeout (default: `20s`) |

#### Example: 10 concurrent workers for 30 seconds at 100 RPS

```bash
ghz \
  --insecure \
  --import-paths proto,proto/vendor \
  --proto hello.proto \
  --call proto.Greeter/SayHello \
  --data '{"firstName": "John", "lastName": "Doe"}' \
  --concurrency 50 \
  --duration 30s \
  --rps 1000 \
  localhost:50051
```

### Output formats

ghz defaults to a summary printed to stdout. To save results in other formats:

```bash
# JSON
ghz ... --output results.json --format json

# HTML report
ghz ... --output report.html --format html
```
