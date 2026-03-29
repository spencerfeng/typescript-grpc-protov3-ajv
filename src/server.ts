import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import Ajv from "ajv";
import * as path from "path";
import * as fs from "fs";

const protoPath = path.resolve(__dirname, "../proto/hello.proto");
const packageDef = protoLoader.loadSync(protoPath);
const proto = grpc.loadPackageDefinition(packageDef) as any;

const schemas = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../schema.json"), "utf-8"));
const ajv = new Ajv();
const validateHelloResponse = ajv.compile(schemas["proto.HelloResponse"]);

const server = new grpc.Server();

server.addService(proto.proto.Greeter.service, {
  sayHello(call: grpc.ServerUnaryCall<any, any>, callback: grpc.sendUnaryData<any>) {
    const { firstName, lastName } = call.request;
    const fullName = `${firstName} ${lastName}`.trim();

    const response = {
      message: `Hello, ${fullName}! Welcome back to the platform. We hope you're having a wonderful day and enjoying all the features we have to offer.`,
      fullName,
      profile: {
        userId: "usr_" + Buffer.from(fullName).toString("hex").slice(0, 12),
        displayName: fullName,
        avatarUrl: `https://avatars.example.com/v2/users/${encodeURIComponent(fullName)}/avatar?size=512&format=webp&quality=90`,
        address: {
          street: "123 Main Street, Suite 400",
          city: "San Francisco",
          state: "CA",
          country: "United States of America",
          postalCode: "94105-1234",
        },
        contactInfo: {
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
          phone: "+1-555-0100",
          alternateEmails: [
            `${firstName.toLowerCase()}@personal.example.com`,
            `${lastName.toLowerCase()}@work.example.com`,
            `${firstName.toLowerCase()}.${lastName.toLowerCase()}@university.edu`,
            `${firstName.toLowerCase()}${lastName.toLowerCase()}@gmail.example.com`,
            `${lastName.toLowerCase()}.${firstName.toLowerCase()}@contractor.example.com`,
            `${firstName.toLowerCase()}_dev@proton.example.com`,
            `${firstName.toLowerCase()}.backup@icloud.example.com`,
            `team.${lastName.toLowerCase()}@company.example.com`,
            `${firstName.toLowerCase()}@alumni.example.org`,
            `notifications.${firstName.toLowerCase()}@example.com`,
          ],
        },
        socialLinks: [
          { platform: "GitHub", url: `https://github.com/${firstName.toLowerCase()}`, followerCount: 142 },
          { platform: "Twitter", url: `https://twitter.com/${firstName.toLowerCase()}`, followerCount: 890 },
          { platform: "LinkedIn", url: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`, followerCount: 523 },
          { platform: "Dev.to", url: `https://dev.to/${firstName.toLowerCase()}`, followerCount: 310 },
          { platform: "Hashnode", url: `https://hashnode.com/@${firstName.toLowerCase()}`, followerCount: 205 },
          { platform: "YouTube", url: `https://youtube.com/@${firstName.toLowerCase()}tech`, followerCount: 4821 },
          { platform: "Twitch", url: `https://twitch.tv/${firstName.toLowerCase()}codes`, followerCount: 1203 },
          { platform: "Mastodon", url: `https://mastodon.social/@${firstName.toLowerCase()}`, followerCount: 87 },
          { platform: "Bluesky", url: `https://bsky.app/profile/${firstName.toLowerCase()}.bsky.social`, followerCount: 412 },
          { platform: "Stack Overflow", url: `https://stackoverflow.com/users/12345/${firstName.toLowerCase()}-${lastName.toLowerCase()}`, followerCount: 678 },
          { platform: "HackerNews", url: `https://news.ycombinator.com/user?id=${firstName.toLowerCase()}`, followerCount: 94 },
          { platform: "Reddit", url: `https://reddit.com/u/${firstName.toLowerCase()}_dev`, followerCount: 1560 },
          { platform: "Medium", url: `https://medium.com/@${firstName.toLowerCase()}`, followerCount: 2034 },
          { platform: "Substack", url: `https://${firstName.toLowerCase()}.substack.com`, followerCount: 789 },
          { platform: "Discord", url: `https://discord.com/users/${firstName.toLowerCase()}#0001`, followerCount: 333 },
        ],
        interests: [
          "distributed systems", "TypeScript", "gRPC", "open source", "coffee",
          "protocol buffers", "Kubernetes", "service mesh", "observability", "SLOs and error budgets",
          "Rust programming", "WebAssembly", "edge computing", "zero-trust networking", "eBPF",
          "database internals", "consensus algorithms", "CRDTs", "event sourcing", "CQRS",
          "functional programming", "type theory", "compiler design", "formal verification", "chaos engineering",
        ],
      },
      metadata: {
        requestId: `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`,
        timestampMs: Date.now(),
        serverVersion: "1.0.0",
        processingTimeMs: Math.floor(Math.random() * 10) + 1,
        featureFlags: [
          "new_greeting_format",
          "extended_profile",
          "response_validation",
          "social_links_v2",
          "interest_graph_enabled",
          "related_users_ml_ranking",
          "stats_extended_metrics",
          "payload_compression_brotli",
          "grpc_keepalive_enabled",
          "protovalidate_strict_mode",
          "request_hedging_enabled",
          "circuit_breaker_active",
          "rate_limit_tier_standard",
          "audit_logging_verbose",
          "experimental_cache_v3",
        ],
      },
      stats: [
        { name: "total_greetings_sent_lifetime", value: 10482, unit: "count" },
        { name: "average_response_time_p50", value: 3.7, unit: "ms" },
        { name: "average_response_time_p95", value: 12.4, unit: "ms" },
        { name: "average_response_time_p99", value: 28.1, unit: "ms" },
        { name: "service_uptime", value: 99.97, unit: "percent" },
        { name: "current_payload_size", value: 6.1, unit: "kb" },
        { name: "grpc_connections_active", value: 84, unit: "count" },
        { name: "grpc_connections_idle", value: 216, unit: "count" },
        { name: "requests_per_second_current", value: 1423.5, unit: "rps" },
        { name: "requests_per_second_peak_24h", value: 3891.2, unit: "rps" },
        { name: "error_rate_5xx", value: 0.003, unit: "percent" },
        { name: "error_rate_4xx", value: 0.12, unit: "percent" },
        { name: "cpu_utilization_current", value: 34.8, unit: "percent" },
        { name: "memory_utilization_current", value: 61.2, unit: "percent" },
        { name: "gc_pause_time_avg", value: 1.9, unit: "ms" },
        { name: "cache_hit_ratio", value: 87.4, unit: "percent" },
        { name: "db_query_time_avg", value: 0.8, unit: "ms" },
        { name: "queue_depth_current", value: 12, unit: "count" },
        { name: "bytes_sent_total_24h", value: 1843200000, unit: "bytes" },
        { name: "bytes_received_total_24h", value: 204800000, unit: "bytes" },
      ],
      relatedUsers: [
        {
          userId: "usr_aabbcc112233",
          fullName: "Jane Smith",
          relationship: "colleague",
          affinityScore: 0.91,
          sharedInterests: ["TypeScript", "gRPC", "distributed systems", "open source", "observability"],
        },
        {
          userId: "usr_ddeeff445566",
          fullName: "Bob Johnson",
          relationship: "friend",
          affinityScore: 0.75,
          sharedInterests: ["distributed systems", "open source", "coffee", "Kubernetes", "chaos engineering"],
        },
        {
          userId: "usr_112233aabbcc",
          fullName: "Alice Chen",
          relationship: "manager",
          affinityScore: 0.85,
          sharedInterests: ["distributed systems", "TypeScript", "open source", "SLOs and error budgets", "service mesh"],
        },
        {
          userId: "usr_223344bbccdd",
          fullName: "Carlos Rivera",
          relationship: "collaborator",
          affinityScore: 0.88,
          sharedInterests: ["Rust programming", "WebAssembly", "compiler design", "type theory", "functional programming"],
        },
        {
          userId: "usr_334455ccdde e",
          fullName: "Priya Patel",
          relationship: "mentor",
          affinityScore: 0.93,
          sharedInterests: ["database internals", "consensus algorithms", "CRDTs", "event sourcing", "formal verification"],
        },
        {
          userId: "usr_445566ddeeff",
          fullName: "Liam O'Brien",
          relationship: "colleague",
          affinityScore: 0.72,
          sharedInterests: ["eBPF", "zero-trust networking", "Kubernetes", "observability"],
        },
        {
          userId: "usr_556677eeffaa",
          fullName: "Yuki Tanaka",
          relationship: "open source contributor",
          affinityScore: 0.79,
          sharedInterests: ["protocol buffers", "gRPC", "TypeScript", "open source"],
        },
        {
          userId: "usr_667788ffaabb",
          fullName: "Sofia Andersen",
          relationship: "conference speaker",
          affinityScore: 0.68,
          sharedInterests: ["distributed systems", "CQRS", "event sourcing", "functional programming", "coffee"],
        },
        {
          userId: "usr_778899aabbcc",
          fullName: "Marcus Thompson",
          relationship: "colleague",
          affinityScore: 0.81,
          sharedInterests: ["edge computing", "WebAssembly", "Rust programming", "chaos engineering"],
        },
        {
          userId: "usr_8899aabbccdd",
          fullName: "Fatima Al-Hassan",
          relationship: "friend",
          affinityScore: 0.77,
          sharedInterests: ["TypeScript", "open source", "coffee", "formal verification", "type theory"],
        },
        {
          userId: "usr_99aabbccddee",
          fullName: "Noah Williams",
          relationship: "former colleague",
          affinityScore: 0.63,
          sharedInterests: ["Kubernetes", "service mesh", "observability", "SLOs and error budgets"],
        },
        {
          userId: "usr_aabbccddeeff",
          fullName: "Elena Kowalski",
          relationship: "collaborator",
          affinityScore: 0.84,
          sharedInterests: ["gRPC", "protocol buffers", "distributed systems", "database internals", "consensus algorithms"],
        },
        {
          userId: "usr_bbccddeeffaa",
          fullName: "James Okonkwo",
          relationship: "mentee",
          affinityScore: 0.70,
          sharedInterests: ["TypeScript", "gRPC", "open source", "Rust programming"],
        },
        {
          userId: "usr_ccddeeffaabb",
          fullName: "Mei-Ling Zhou",
          relationship: "colleague",
          affinityScore: 0.87,
          sharedInterests: ["CRDTs", "event sourcing", "CQRS", "functional programming", "type theory", "compiler design"],
        },
        {
          userId: "usr_ddeeffaabbcc",
          fullName: "Arjun Sharma",
          relationship: "friend",
          affinityScore: 0.82,
          sharedInterests: ["eBPF", "Kubernetes", "zero-trust networking", "observability", "chaos engineering", "service mesh"],
        },
      ],
      tags: [
        "greeting", "api-v1", "authenticated", "standard-tier",
        "grpc-unary", "proto3", "buf-validated", "response-cached",
        "region-us-west-2", "datacenter-sfo1", "node-worker-04", "shard-12",
        "user-segment-developer", "user-segment-active", "ab-test-greeting-v3", "feature-extended-profile",
        "rate-limit-ok", "auth-jwt", "tls-terminated", "load-balanced",
      ],
      greetingCount: 10483,
      isPremiumUser: false,
      confidenceScore: 0.998,
    };

    const valid = validateHelloResponse(response);
    if (!valid) {
      const errors = validateHelloResponse.errors!.map(e => `${e.instancePath} ${e.message}`).join("; ");
      callback({
        code: grpc.status.INTERNAL,
        message: `Invalid response: ${errors}`,
      });
      return;
    }

    callback(null, response);
  },
});

server.bindAsync("0.0.0.0:50051", grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error("Failed to bind server:", err);
    process.exit(1);
  }
  console.log(`gRPC server listening on port ${port}`);
});
