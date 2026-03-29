import * as protobuf from "protobufjs";
import * as fs from "fs";
import * as path from "path";

const PROTO_TO_JSON_SCHEMA_TYPE: Record<string, { type: string }> = {
  string:   { type: "string" },
  bytes:    { type: "string" },
  bool:     { type: "boolean" },
  int32:    { type: "integer" },
  int64:    { type: "integer" },
  uint32:   { type: "integer" },
  uint64:   { type: "integer" },
  sint32:   { type: "integer" },
  sint64:   { type: "integer" },
  fixed32:  { type: "integer" },
  fixed64:  { type: "integer" },
  sfixed32: { type: "integer" },
  sfixed64: { type: "integer" },
  float:    { type: "number" },
  double:   { type: "number" },
};

function buildMessageSchema(
  messageType: protobuf.Type,
  root: protobuf.Root
): Record<string, unknown> {
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const field of Object.values(messageType.fields)) {
    const isOptional = field.options?.["proto3_optional"] === true;
    const isRepeated = field.repeated;

    const primitiveSchema = PROTO_TO_JSON_SCHEMA_TYPE[field.type];
    let fieldSchema: Record<string, unknown>;

    if (primitiveSchema) {
      fieldSchema = { ...primitiveSchema };
    } else {
      // Nested message type — resolve and recurse
      const nestedType = root.lookupType(field.type);
      fieldSchema = buildMessageSchema(nestedType, root);
    }

    if (isRepeated) {
      properties[field.name] = { type: "array", items: fieldSchema };
      // repeated fields are never required (empty array is valid in proto3)
    } else {
      properties[field.name] = fieldSchema;
      if (!isOptional) {
        required.push(field.name);
      }
    }
  }

  const schema: Record<string, unknown> = { type: "object", properties };
  if (required.length > 0) {
    schema.required = required;
  }
  return schema;
}

const protoPath = path.resolve(__dirname, "../proto/hello.proto");
const root = protobuf.loadSync(protoPath);

const messagesToGenerate = [
  "proto.HelloRequest",
  "proto.HelloResponse",
];

const schemas: Record<string, unknown> = {};
for (const fullName of messagesToGenerate) {
  const messageType = root.lookupType(fullName);
  schemas[fullName] = buildMessageSchema(messageType, root);
}

const outputPath = path.resolve(__dirname, "../schema.json");
fs.writeFileSync(outputPath, JSON.stringify(schemas, null, 2));
console.log(`Schemas written to ${outputPath}`);
