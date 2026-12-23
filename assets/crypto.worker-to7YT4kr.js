(function() {
  "use strict";
  var ContractType = /* @__PURE__ */ ((ContractType2) => {
    ContractType2["Experimental"] = "Experimental";
    ContractType2["Fundamental"] = "Fundamental";
    return ContractType2;
  })(ContractType || {});
  var ContractCategory = /* @__PURE__ */ ((ContractCategory2) => {
    ContractCategory2["Physical"] = "Physical";
    ContractCategory2["Mental"] = "Mental";
    return ContractCategory2;
  })(ContractCategory || {});
  var ContractStatus = /* @__PURE__ */ ((ContractStatus2) => {
    ContractStatus2["Active"] = "Active";
    ContractStatus2["Archived"] = "Archived";
    ContractStatus2["Suspended"] = "Suspended";
    return ContractStatus2;
  })(ContractStatus || {});
  var LogStatus = /* @__PURE__ */ ((LogStatus2) => {
    LogStatus2["Exempt"] = "Exempt";
    LogStatus2["Fulfilled"] = "Fulfilled";
    LogStatus2["Partial"] = "Partial";
    LogStatus2["Breached"] = "Breached";
    LogStatus2["Insight"] = "Insight";
    return LogStatus2;
  })(LogStatus || {});
  const DELTA_GZIP_FORMAT = "ATLAS_DELTA_GZIP_V1";
  const DELTA_COMPACT_FORMAT = "ATLAS_DELTA_COMPACT_V1";
  const DELTA_COMPACT_SCHEMA_VERSION = 1;
  const OP_TYPE_TO_CODE = {
    ADD_CONTRACT: 0,
    SET_STATUS: 1,
    ADD_INSIGHT: 2,
    ADD_AMENDMENT: 3,
    UPSERT_LOG: 4,
    PATCH_FRICTION: 5
  };
  const CODE_TO_OP_TYPE = {
    0: "ADD_CONTRACT",
    1: "SET_STATUS",
    2: "ADD_INSIGHT",
    3: "ADD_AMENDMENT",
    4: "UPSERT_LOG",
    5: "PATCH_FRICTION"
  };
  const LOG_STATUS_TO_SHORT = {
    Fulfilled: "F",
    Partial: "P",
    Breached: "B",
    Exempt: "E",
    Insight: "I"
  };
  const SHORT_TO_LOG_STATUS = {
    F: "Fulfilled",
    P: "Partial",
    B: "Breached",
    E: "Exempt",
    I: "Insight"
  };
  function utf8Encode(text) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(text);
    }
    const bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) {
      bytes[i] = text.charCodeAt(i) & 255;
    }
    return bytes;
  }
  function utf8Decode(bytes) {
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder().decode(bytes);
    }
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      out += String.fromCharCode(bytes[i]);
    }
    return out;
  }
  function getJsonUtf8ByteSize(value) {
    try {
      return utf8Encode(JSON.stringify(value)).length;
    } catch {
      return 0;
    }
  }
  function encodeUint8ToBase64(bytes) {
    if (typeof Buffer !== "undefined") {
      return Buffer.from(bytes).toString("base64");
    }
    const CHUNK_SIZE = 32768;
    const parts = [];
    for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
      const chunk = bytes.subarray(i, Math.min(i + CHUNK_SIZE, bytes.length));
      parts.push(String.fromCharCode(...chunk));
    }
    return btoa(parts.join(""));
  }
  function decodeBase64ToUint8(base64) {
    if (typeof Buffer !== "undefined") {
      return new Uint8Array(Buffer.from(base64, "base64"));
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  async function runByteTransformStream(bytes, stream) {
    const writer = stream.writable.getWriter();
    const reader = stream.readable.getReader();
    const writePromise = (async () => {
      const bufferCopy = bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength
      );
      await writer.write(new Uint8Array(bufferCopy));
      await writer.close();
    })();
    const chunks = [];
    let totalLength = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        chunks.push(value);
        totalLength += value.byteLength;
      }
    }
    await writePromise;
    const merged = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return merged;
  }
  async function compressUtf8Gzip(text) {
    if (typeof CompressionStream !== "function") {
      return null;
    }
    try {
      const rawBytes = utf8Encode(text);
      const stream = new CompressionStream("gzip");
      return await runByteTransformStream(rawBytes, stream);
    } catch {
      return null;
    }
  }
  async function decompressUtf8Gzip(compressedBytes) {
    if (typeof DecompressionStream !== "function") {
      throw new Error("DecompressionStream(gzip) is unavailable in this runtime.");
    }
    const stream = new DecompressionStream("gzip");
    const plainBytes = await runByteTransformStream(compressedBytes, stream);
    return utf8Decode(plainBytes);
  }
  function internString(value, table, map) {
    const existing = map.get(value);
    if (existing !== void 0) return existing;
    const idx = table.length;
    table.push(value);
    map.set(value, idx);
    return idx;
  }
  function resolveInternedString(ref, table) {
    if (typeof ref === "number") {
      return table[ref] ?? "";
    }
    return String(ref ?? "");
  }
  function buildCanonicalPatchForOp(op) {
    switch (op.op) {
      case "ADD_CONTRACT":
        if (!op.contract) return null;
        return {
          op: "add",
          path: `/contracts/${op.contract.contract_id}`,
          value: op.contract
        };
      case "SET_STATUS":
        if (!op.target_id || op.status === void 0) return null;
        return {
          op: "replace",
          path: `/contracts/${op.target_id}/status`,
          value: op.status
        };
      case "ADD_INSIGHT":
        if (!op.target_id || !op.insight) return null;
        return {
          op: "add",
          path: `/contracts/${op.target_id}/insights/${op.insight.id}`,
          value: op.insight
        };
      case "ADD_AMENDMENT":
        if (!op.target_id || !op.amendment) return null;
        return {
          op: "add",
          path: `/contracts/${op.target_id}/amendments/${op.amendment.id}`,
          value: op.amendment
        };
      case "UPSERT_LOG":
        if (!op.log) return null;
        return {
          op: "add",
          path: `/execution_logs/${op.log.log_id}`,
          value: op.log
        };
      case "PATCH_FRICTION":
        if (op.friction_note === void 0) return null;
        return {
          op: "replace",
          path: `/execution_logs/${op.target_id}/friction_note`,
          value: op.friction_note
        };
    }
  }
  function isSimpleValueEqual(a, b) {
    if (a === b) return true;
    if (a === null || b === null || typeof a !== typeof b) return false;
    if (typeof a !== "object") return false;
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  function packExecutionLogForWire(log, opHlc, contractTable, contractMap) {
    const statusStr = String(log.status || "Fulfilled");
    const shortStatus = LOG_STATUS_TO_SHORT[statusStr] ?? statusStr;
    const wire = {
      l: String(log.log_id),
      c: internString(String(log.contract_id || ""), contractTable, contractMap),
      dt: String(log.date || ""),
      m: log.metric_value ?? null,
      s: shortStatus
    };
    if (typeof log.friction_note === "string" && log.friction_note.length > 0) {
      wire.f = log.friction_note;
    }
    if (typeof log.updatedAt === "string" && log.updatedAt.length > 0 && log.updatedAt !== opHlc) {
      wire.u = log.updatedAt;
    }
    if (typeof log.previous_hash === "string" && log.previous_hash.length > 0 && log.previous_hash !== "GENESIS") {
      wire.ph = log.previous_hash;
    }
    if (typeof log.hash === "string" && log.hash.length > 0) {
      wire.ha = log.hash;
    }
    if (log.isPersonalInsight === true) {
      wire.pi = 1;
    }
    if (log.is_tampered === true) {
      wire.tp = 1;
    }
    if (typeof log.metric_actual === "number") {
      wire.ma = log.metric_actual;
    }
    if (typeof log.metric_target === "number") {
      wire.mt = log.metric_target;
    }
    return wire;
  }
  function unpackExecutionLogFromWire(wire, opHlc, contractTable) {
    const resolvedStatus = SHORT_TO_LOG_STATUS[wire.s] ?? wire.s;
    const restoredUpdatedAt = typeof wire.u === "string" ? wire.u : opHlc;
    return {
      log_id: wire.l,
      contract_id: resolveInternedString(wire.c, contractTable),
      date: wire.dt,
      metric_value: wire.m ?? null,
      status: resolvedStatus,
      friction_note: typeof wire.f === "string" ? wire.f : "",
      ...wire.pi === 1 ? { isPersonalInsight: true } : {},
      ...restoredUpdatedAt ? { updatedAt: restoredUpdatedAt } : {},
      previous_hash: typeof wire.ph === "string" && wire.ph ? wire.ph : "GENESIS",
      hash: typeof wire.ha === "string" ? wire.ha : "",
      ...wire.tp === 1 ? { is_tampered: true } : {},
      ...typeof wire.ma === "number" ? { metric_actual: wire.ma } : {},
      ...typeof wire.mt === "number" ? { metric_target: wire.mt } : {}
    };
  }
  function packCompactDeltaOps(ops) {
    const deviceTable = [];
    const deviceMap = /* @__PURE__ */ new Map();
    const contractTable = [];
    const contractMap = /* @__PURE__ */ new Map();
    const packedOps = ops.map((op) => {
      const devIdx = internString(String(op.device_id || ""), deviceTable, deviceMap);
      const opCode = OP_TYPE_TO_CODE[op.op] ?? 4;
      const isContractTarget = op.op === "ADD_CONTRACT" || op.op === "SET_STATUS" || op.op === "ADD_INSIGHT" || op.op === "ADD_AMENDMENT";
      const targetRef = isContractTarget ? internString(String(op.target_id || ""), contractTable, contractMap) : String(op.target_id || "");
      const wire = {
        i: op.op_id,
        d: devIdx,
        h: op.hlc,
        o: opCode,
        t: targetRef
      };
      if (op.contract) wire.c = op.contract;
      if (op.status !== void 0) wire.st = op.status;
      if (op.insight) wire.in = op.insight;
      if (op.amendment) wire.am = op.amendment;
      if (op.log) {
        wire.lg = packExecutionLogForWire(op.log, op.hlc, contractTable, contractMap);
      }
      if (op.friction_note !== void 0) wire.fn = op.friction_note;
      if (op.date !== void 0) wire.dt = op.date;
      const canonical = buildCanonicalPatchForOp(op);
      if (canonical && op.patch) {
        if (op.patch.op !== canonical.op) {
          wire.po = op.patch.op;
        }
        if (op.patch.path !== canonical.path) {
          wire.pt = op.patch.path;
        }
        if (!isSimpleValueEqual(op.patch.value, canonical.value)) {
          wire.p = op.patch;
        }
      } else if (op.patch) {
        wire.p = op.patch;
      }
      return wire;
    });
    return {
      v: DELTA_COMPACT_SCHEMA_VERSION,
      dt: deviceTable,
      ct: contractTable,
      ops: packedOps
    };
  }
  function unpackCompactDeltaOps(payload) {
    const deviceTable = Array.isArray(payload == null ? void 0 : payload.dt) ? payload.dt : [];
    const contractTable = Array.isArray(payload == null ? void 0 : payload.ct) ? payload.ct : [];
    const packedOps = Array.isArray(payload == null ? void 0 : payload.ops) ? payload.ops : [];
    return packedOps.map((wire) => {
      const opType = CODE_TO_OP_TYPE[wire.o] ?? "UPSERT_LOG";
      const targetId = resolveInternedString(wire.t, contractTable);
      const unpackedLog = wire.lg ? unpackExecutionLogFromWire(wire.lg, wire.h, contractTable) : void 0;
      const baseOp = {
        op_id: wire.i,
        device_id: resolveInternedString(wire.d, deviceTable),
        hlc: wire.h,
        op: opType,
        target_id: targetId,
        ...wire.c ? { contract: wire.c } : {},
        ...wire.st !== void 0 ? { status: wire.st } : {},
        ...wire.in ? { insight: wire.in } : {},
        ...wire.am ? { amendment: wire.am } : {},
        ...unpackedLog ? { log: unpackedLog } : {},
        ...wire.fn !== void 0 ? { friction_note: wire.fn } : {},
        ...wire.dt !== void 0 ? { date: wire.dt } : {}
      };
      let restoredPatch;
      if (wire.p) {
        restoredPatch = wire.p;
      } else {
        const canonical = buildCanonicalPatchForOp(baseOp) || {
          op: "add",
          path: `/operations/${wire.i}`,
          value: null
        };
        restoredPatch = {
          op: wire.po || canonical.op,
          path: wire.pt || canonical.path,
          value: canonical.value
        };
      }
      return {
        ...baseOp,
        patch: restoredPatch
      };
    });
  }
  function isCompressedDeltaLedgerWire(payload) {
    if (!payload || typeof payload !== "object") return false;
    const candidate = payload;
    return candidate.delta_format === DELTA_GZIP_FORMAT || candidate.delta_format === DELTA_COMPACT_FORMAT;
  }
  async function compressDeltaLedgerPayload(ledger) {
    const operations = Array.isArray(ledger == null ? void 0 : ledger.operations) ? ledger.operations : [];
    const rawBytes = getJsonUtf8ByteSize(ledger);
    if (operations.length === 0) {
      return {
        wirePayload: ledger,
        stats: {
          rawBytes,
          wireBytes: rawBytes,
          savedBytes: 0,
          compressionRatio: 1,
          encoding: "raw"
        }
      };
    }
    const compactPayload = packCompactDeltaOps(operations);
    const compactJson = JSON.stringify(compactPayload);
    const metaBase = {
      version: ledger.version,
      updated_at: ledger.updated_at,
      client_salt: ledger.client_salt,
      ...ledger.compacted_up_to ? { compacted_up_to: ledger.compacted_up_to } : {},
      ...Array.isArray(ledger.compacted_op_ids) && ledger.compacted_op_ids.length > 0 ? { compacted_op_ids: ledger.compacted_op_ids } : {},
      ops_count: operations.length,
      raw_bytes: rawBytes
    };
    const compactWire = {
      ...metaBase,
      delta_format: DELTA_COMPACT_FORMAT,
      encoding: "compact+json",
      compressed_bytes: utf8Encode(compactJson).length,
      compact_payload: compactPayload
    };
    const compactWireBytes = getJsonUtf8ByteSize(compactWire);
    let bestWire = compactWireBytes < rawBytes ? compactWire : ledger;
    let bestBytes = compactWireBytes < rawBytes ? compactWireBytes : rawBytes;
    let bestEncoding = compactWireBytes < rawBytes ? "compact+json" : "raw";
    const gzipBytes = await compressUtf8Gzip(compactJson);
    if (gzipBytes && gzipBytes.length > 0) {
      const gzipWire = {
        ...metaBase,
        delta_format: DELTA_GZIP_FORMAT,
        encoding: "gzip+base64",
        compressed_bytes: gzipBytes.length,
        payload_b64: encodeUint8ToBase64(gzipBytes)
      };
      const gzipWireBytes = getJsonUtf8ByteSize(gzipWire);
      if (gzipWireBytes < bestBytes) {
        bestWire = gzipWire;
        bestBytes = gzipWireBytes;
        bestEncoding = "gzip+base64";
      }
    }
    const savedBytes = Math.max(0, rawBytes - bestBytes);
    return {
      wirePayload: bestWire,
      stats: {
        rawBytes,
        wireBytes: bestBytes,
        savedBytes,
        compressionRatio: rawBytes > 0 ? Number((bestBytes / rawBytes).toFixed(4)) : 1,
        encoding: bestEncoding
      }
    };
  }
  async function decompressDeltaLedgerPayload(payload) {
    if (!payload || typeof payload !== "object") {
      return payload;
    }
    if (!isCompressedDeltaLedgerWire(payload)) {
      return payload;
    }
    let operations = [];
    if (payload.delta_format === DELTA_GZIP_FORMAT && typeof payload.payload_b64 === "string") {
      const compressedBytes = decodeBase64ToUint8(payload.payload_b64);
      const compactJson = await decompressUtf8Gzip(compressedBytes);
      const compactPayload = JSON.parse(compactJson);
      operations = unpackCompactDeltaOps(compactPayload);
    } else if (payload.compact_payload && typeof payload.compact_payload === "object") {
      operations = unpackCompactDeltaOps(payload.compact_payload);
    }
    return {
      version: payload.version,
      updated_at: payload.updated_at,
      client_salt: payload.client_salt,
      ...typeof payload.compacted_up_to === "string" ? { compacted_up_to: payload.compacted_up_to } : {},
      ...Array.isArray(payload.compacted_op_ids) ? { compacted_op_ids: payload.compacted_op_ids } : {},
      operations
    };
  }
  const ATLAS_BUNDLE_VERSION = 3;
  const E2EE_FORMAT_VERSION = "ATLAS_E2EE_V1";
  const E2EE_LOCAL_EMERGENCY_FORMAT = "ATLAS_E2EE_LOCAL_V1";
  const E2EE_ALGORITHM = "AES-GCM-256";
  const E2EE_KDF = "PBKDF2-SHA256";
  const E2EE_PBKDF2_ITERATIONS = 15e4;
  const PBKDF2_FALLBACK_CHUNK_ITERATIONS = 15e3;
  const WORKER_MERKLE_SALT = "ATLAS_MERKLE_V4";
  const L1_PIN_PBKDF2_PREFIX = "pbkdf2_v1:";
  const L1_PIN_PBKDF2_ITERATIONS = 1e5;
  class WorkerCryptoError extends Error {
    constructor(code, message, clientSalt) {
      super(message);
      this.name = "WorkerCryptoError";
      this.code = code;
      this.clientSalt = clientSalt;
    }
  }
  function getSubtleProvider() {
    var _a;
    if (typeof globalThis !== "undefined" && ((_a = globalThis.crypto) == null ? void 0 : _a.subtle)) {
      return globalThis.crypto;
    }
    throw new Error("Web Crypto API (SubtleCrypto) is unavailable in this environment.");
  }
  function isInsideCryptoWebWorker() {
    if (typeof globalThis === "undefined") return false;
    const workerGlobalCtor = globalThis.WorkerGlobalScope;
    return typeof workerGlobalCtor === "function" && globalThis instanceof workerGlobalCtor;
  }
  function yieldToMainThread(onYield) {
    onYield == null ? void 0 : onYield();
    return new Promise((resolve) => {
      const ric = globalThis.requestIdleCallback;
      if (typeof ric === "function") {
        ric(() => resolve(), { timeout: 16 });
        return;
      }
      setTimeout(resolve, 0);
    });
  }
  function bytesToHex(bytes) {
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function bytesToBase64(bytes) {
    if (typeof Buffer !== "undefined") {
      return Buffer.from(bytes).toString("base64");
    }
    const CHUNK_SIZE = 32768;
    const parts = [];
    for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
      const chunk = bytes.subarray(i, Math.min(i + CHUNK_SIZE, bytes.length));
      parts.push(String.fromCharCode(...chunk));
    }
    return btoa(parts.join(""));
  }
  function base64ToBytes(base64) {
    if (typeof Buffer !== "undefined") {
      return new Uint8Array(Buffer.from(base64, "base64"));
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  function toArrayBuffer(bytes) {
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  }
  const SHA256_IV = new Uint32Array([
    1779033703,
    3144134277,
    1013904242,
    2773480762,
    1359893119,
    2600822924,
    528734635,
    1541459225
  ]);
  const SHA256_K = new Uint32Array([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]);
  function sha256CompressBlock(state, w) {
    for (let i = 16; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const s0 = (w15 >>> 7 | w15 << 25) ^ (w15 >>> 18 | w15 << 14) ^ w15 >>> 3;
      const s1 = (w2 >>> 17 | w2 << 15) ^ (w2 >>> 19 | w2 << 13) ^ w2 >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
    }
    let a = state[0];
    let b = state[1];
    let c = state[2];
    let d = state[3];
    let e = state[4];
    let f = state[5];
    let g = state[6];
    let h = state[7];
    for (let i = 0; i < 64; i++) {
      const S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7);
      const ch = e & f ^ ~e & g;
      const temp1 = h + S1 + ch + SHA256_K[i] + w[i] >>> 0;
      const S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
      const maj = a & b ^ a & c ^ b & c;
      const temp2 = S0 + maj >>> 0;
      h = g;
      g = f;
      f = e;
      e = d + temp1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = temp1 + temp2 >>> 0;
    }
    state[0] = state[0] + a >>> 0;
    state[1] = state[1] + b >>> 0;
    state[2] = state[2] + c >>> 0;
    state[3] = state[3] + d >>> 0;
    state[4] = state[4] + e >>> 0;
    state[5] = state[5] + f >>> 0;
    state[6] = state[6] + g >>> 0;
    state[7] = state[7] + h >>> 0;
  }
  function sha256FullBytes(data, wScratch) {
    const state = new Uint32Array(SHA256_IV);
    const padded = new Uint8Array(Math.ceil((data.length + 9) / 64) * 64);
    padded.set(data, 0);
    padded[data.length] = 128;
    const totalBitsHi = Math.floor(data.length * 8 / 4294967296);
    const totalBitsLo = data.length * 8 >>> 0;
    const view = new DataView(padded.buffer);
    view.setUint32(padded.length - 8, totalBitsHi, false);
    view.setUint32(padded.length - 4, totalBitsLo, false);
    for (let offset = 0; offset < padded.length; offset += 64) {
      for (let i = 0; i < 16; i++) {
        wScratch[i] = view.getUint32(offset + i * 4, false);
      }
      sha256CompressBlock(state, wScratch);
    }
    const digest = new Uint8Array(32);
    const outView = new DataView(digest.buffer);
    for (let i = 0; i < 8; i++) {
      outView.setUint32(i * 4, state[i], false);
    }
    padded.fill(0);
    return digest;
  }
  function finalizeSha256FromMidstate(midstate, remainder, prefixBytesCount, wScratch, outWords) {
    outWords.set(midstate);
    const padded = new Uint8Array(Math.ceil((remainder.length + 9) / 64) * 64);
    padded.set(remainder, 0);
    padded[remainder.length] = 128;
    const totalBytes = prefixBytesCount + remainder.length;
    const totalBitsHi = Math.floor(totalBytes * 8 / 4294967296);
    const totalBitsLo = totalBytes * 8 >>> 0;
    const view = new DataView(padded.buffer);
    view.setUint32(padded.length - 8, totalBitsHi, false);
    view.setUint32(padded.length - 4, totalBitsLo, false);
    for (let offset = 0; offset < padded.length; offset += 64) {
      for (let i = 0; i < 16; i++) {
        wScratch[i] = view.getUint32(offset + i * 4, false);
      }
      sha256CompressBlock(outWords, wScratch);
    }
    padded.fill(0);
  }
  async function derivePbkdf2Sha256256BitChunked(secretBytes, saltBytes, iterations, chunkSize = PBKDF2_FALLBACK_CHUNK_ITERATIONS, onYield) {
    const wScratch = new Uint32Array(64);
    const keyBlock = new Uint8Array(64);
    const padBlock = new Uint8Array(64);
    const ipadMidstate = new Uint32Array(SHA256_IV);
    const opadMidstate = new Uint32Array(SHA256_IV);
    const innerState = new Uint32Array(8);
    const outerState = new Uint32Array(8);
    const uWords = new Uint32Array(8);
    const tWords = new Uint32Array(8);
    try {
      if (secretBytes.length > 64) {
        const hashedKey = sha256FullBytes(secretBytes, wScratch);
        keyBlock.set(hashedKey, 0);
        hashedKey.fill(0);
      } else {
        keyBlock.set(secretBytes, 0);
      }
      for (let i = 0; i < 64; i++) padBlock[i] = keyBlock[i] ^ 54;
      for (let i = 0; i < 16; i++) {
        wScratch[i] = (padBlock[i * 4] << 24 | padBlock[i * 4 + 1] << 16 | padBlock[i * 4 + 2] << 8 | padBlock[i * 4 + 3]) >>> 0;
      }
      sha256CompressBlock(ipadMidstate, wScratch);
      for (let i = 0; i < 64; i++) padBlock[i] = keyBlock[i] ^ 92;
      for (let i = 0; i < 16; i++) {
        wScratch[i] = (padBlock[i * 4] << 24 | padBlock[i * 4 + 1] << 16 | padBlock[i * 4 + 2] << 8 | padBlock[i * 4 + 3]) >>> 0;
      }
      sha256CompressBlock(opadMidstate, wScratch);
      const saltPlusIndex = new Uint8Array(saltBytes.length + 4);
      saltPlusIndex.set(saltBytes, 0);
      saltPlusIndex[saltBytes.length + 3] = 1;
      finalizeSha256FromMidstate(ipadMidstate, saltPlusIndex, 64, wScratch, innerState);
      saltPlusIndex.fill(0);
      outerState.set(opadMidstate);
      wScratch.fill(0, 0, 16);
      for (let i = 0; i < 8; i++) wScratch[i] = innerState[i];
      wScratch[8] = 2147483648;
      wScratch[15] = 768;
      sha256CompressBlock(outerState, wScratch);
      uWords.set(outerState);
      tWords.set(uWords);
      const effectiveChunk = Math.max(1e3, Math.round(chunkSize));
      for (let iter = 2; iter <= iterations; iter++) {
        innerState.set(ipadMidstate);
        wScratch.fill(0, 0, 16);
        for (let i = 0; i < 8; i++) wScratch[i] = uWords[i];
        wScratch[8] = 2147483648;
        wScratch[15] = 768;
        sha256CompressBlock(innerState, wScratch);
        outerState.set(opadMidstate);
        wScratch.fill(0, 0, 16);
        for (let i = 0; i < 8; i++) wScratch[i] = innerState[i];
        wScratch[8] = 2147483648;
        wScratch[15] = 768;
        sha256CompressBlock(outerState, wScratch);
        uWords.set(outerState);
        for (let i = 0; i < 8; i++) {
          tWords[i] = (tWords[i] ^ uWords[i]) >>> 0;
        }
        if (iter < iterations && iter % effectiveChunk === 0) {
          await yieldToMainThread(onYield);
        }
      }
      const derived = new Uint8Array(32);
      const derivedView = new DataView(derived.buffer);
      for (let i = 0; i < 8; i++) {
        derivedView.setUint32(i * 4, tWords[i], false);
      }
      return derived;
    } finally {
      wScratch.fill(0);
      keyBlock.fill(0);
      padBlock.fill(0);
      ipadMidstate.fill(0);
      opadMidstate.fill(0);
      innerState.fill(0);
      outerState.fill(0);
      uWords.fill(0);
      tWords.fill(0);
    }
  }
  function normalizeDateStrPure(d) {
    if (!d) return d;
    const clean = typeof d === "string" ? d.replace(/^'/, "").trim() : String(d);
    if (clean.includes(".")) {
      const parts = clean.split(".");
      if (parts.length === 3 && parts[2].length === 4) {
        return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
      }
    }
    if (clean.includes("/")) {
      const parts = clean.split("/");
      if (parts.length === 3 && parts[2].length === 4) {
        return `${parts[2]}-${parts[0].padStart(2, "0")}-${parts[1].padStart(2, "0")}`;
      }
    }
    return clean;
  }
  function isInsightLogPure(log) {
    if (!log) return false;
    if (log.status === LogStatus.Insight || log.isPersonalInsight === true) return true;
    if (log.metric_value && typeof log.metric_value === "object" && !Array.isArray(log.metric_value) && log.metric_value.insight === true) {
      return true;
    }
    return false;
  }
  function normalizeLogDatePure(rawDate) {
    if (!rawDate || typeof rawDate !== "string") return "";
    const parsed = parseNormalizedDateToUtcMsPure(rawDate);
    if (parsed) return parsed.dateStr;
    return normalizeDateStrPure(rawDate);
  }
  function isManualOverrideLogPure(log) {
    return typeof log.log_id === "string" && log.log_id.startsWith("LOG-OVR-");
  }
  function isAutoBreachLogPure(log) {
    return typeof log.log_id === "string" && log.log_id.startsWith("LOG-AUTO-") && log.status === LogStatus.Breached;
  }
  function isAutoPlaceholderLogPure(log) {
    return typeof log.log_id === "string" && log.log_id.startsWith("LOG-AUTO-");
  }
  function parseLogUpdatedAtMsPure(log) {
    if (!log.updatedAt || typeof log.updatedAt !== "string") return null;
    const ms = Date.parse(log.updatedAt);
    return Number.isFinite(ms) ? ms : null;
  }
  function getLogEvidenceRankPure(log) {
    if (typeof log.metric_actual === "number" && Number.isFinite(log.metric_actual)) {
      return 3;
    }
    if (log.metric_value && typeof log.metric_value === "object" && !Array.isArray(log.metric_value)) {
      const mv = log.metric_value;
      if (mv.total_reps !== void 0 || mv.minutes !== void 0 || mv.exercises !== void 0 || mv.value !== void 0) {
        return 3;
      }
      if (mv.verified === true) return 2;
    }
    if (typeof log.metric_value === "number" && Number.isFinite(log.metric_value)) {
      return 3;
    }
    return 1;
  }
  function getLogStatusPriorityPure(status) {
    switch (status) {
      case LogStatus.Fulfilled:
        return 4;
      case LogStatus.Partial:
        return 3;
      case LogStatus.Breached:
        return 2;
      case LogStatus.Exempt:
        return 1;
      default:
        return 0;
    }
  }
  function getLogReflectionScorePure(log) {
    const note = (log.friction_note || "").trim();
    if (!note || isUnresolvedFrictionNotePure(note)) return 0;
    return note.length;
  }
  function selectWinningLogPure(existing, incoming) {
    const existingMs = parseLogUpdatedAtMsPure(existing);
    const incomingMs = parseLogUpdatedAtMsPure(incoming);
    const existingOvr = isManualOverrideLogPure(existing);
    const incomingOvr = isManualOverrideLogPure(incoming);
    if (existingOvr !== incomingOvr) {
      return incomingOvr ? incoming : existing;
    }
    if (existingOvr && incomingOvr) {
      if (existingMs !== null && incomingMs !== null && incomingMs !== existingMs) {
        return incomingMs > existingMs ? incoming : existing;
      }
      return incoming.log_id.localeCompare(existing.log_id) >= 0 ? incoming : existing;
    }
    if (existing.log_id === incoming.log_id) {
      if (existing.status === LogStatus.Fulfilled && incoming.status === LogStatus.Breached || incoming.status === LogStatus.Fulfilled && existing.status === LogStatus.Breached) {
        const winner = existing.status === LogStatus.Fulfilled ? existing : incoming;
        const other = winner === existing ? incoming : existing;
        if (!(winner.friction_note || "").trim() && (other.friction_note || "").trim()) {
          return { ...winner, friction_note: other.friction_note };
        }
        return winner;
      }
      if (existingMs !== null && incomingMs !== null && incomingMs !== existingMs) {
        const newer = incomingMs > existingMs ? incoming : existing;
        const older = incomingMs > existingMs ? existing : incoming;
        if (!(newer.friction_note || "").trim() && (older.friction_note || "").trim()) {
          return { ...newer, friction_note: older.friction_note };
        }
        return newer;
      }
      const existingNote = (existing.friction_note || "").trim();
      const incomingNote = (incoming.friction_note || "").trim();
      if (incomingNote.length > existingNote.length) {
        return {
          ...existing,
          friction_note: incoming.friction_note,
          ...incoming.updatedAt ? { updatedAt: incoming.updatedAt } : {}
        };
      }
      return existing;
    }
    const existingAutoBreach = isAutoBreachLogPure(existing);
    const incomingAutoBreach = isAutoBreachLogPure(incoming);
    if (existingAutoBreach !== incomingAutoBreach) {
      return existingAutoBreach ? existing : incoming;
    }
    if (existingAutoBreach && incomingAutoBreach) {
      const existingResolved = getLogReflectionScorePure(existing) > 0;
      const incomingResolved = getLogReflectionScorePure(incoming) > 0;
      if (existingResolved !== incomingResolved) {
        return existingResolved ? existing : incoming;
      }
    }
    const existingAuto = isAutoPlaceholderLogPure(existing);
    const incomingAuto = isAutoPlaceholderLogPure(incoming);
    if (existingAuto !== incomingAuto) {
      return incomingAuto ? existing : incoming;
    }
    if (existingMs !== null && incomingMs !== null && incomingMs !== existingMs) {
      return incomingMs > existingMs ? incoming : existing;
    }
    const existingEvidence = getLogEvidenceRankPure(existing);
    const incomingEvidence = getLogEvidenceRankPure(incoming);
    if (incomingEvidence !== existingEvidence) {
      return incomingEvidence > existingEvidence ? incoming : existing;
    }
    const existingStatus = getLogStatusPriorityPure(existing.status);
    const incomingStatus = getLogStatusPriorityPure(incoming.status);
    if (incomingStatus !== existingStatus) {
      return incomingStatus > existingStatus ? incoming : existing;
    }
    const existingRefl = getLogReflectionScorePure(existing);
    const incomingRefl = getLogReflectionScorePure(incoming);
    if (incomingRefl !== existingRefl) {
      return incomingRefl > existingRefl ? incoming : existing;
    }
    return incoming.log_id.localeCompare(existing.log_id) >= 0 ? incoming : existing;
  }
  function deduplicateExecutionLogsPure(logs) {
    if (!Array.isArray(logs) || logs.length === 0) {
      return {
        deduplicated: [],
        removedCount: 0,
        duplicateKeys: [],
        obsoleteLogIds: [],
        earliestChangedDate: null
      };
    }
    const winnerByKey = /* @__PURE__ */ new Map();
    const duplicateKeySet = /* @__PURE__ */ new Set();
    const seenIdsByKey = /* @__PURE__ */ new Map();
    let removedCount = 0;
    for (const raw of logs) {
      if (!raw || !raw.log_id || !raw.contract_id) {
        removedCount++;
        continue;
      }
      const normDate = normalizeLogDatePure(raw.date);
      const normalized = normDate && normDate !== raw.date ? { ...raw, date: normDate } : raw;
      const isInsight = isInsightLogPure(normalized);
      const groupKey = isInsight ? isManualOverrideLogPure(normalized) ? `INSIGHT_OVR::${normalized.contract_id}::${normDate}` : `INSIGHT::${normalized.log_id}` : `${normalized.contract_id}::${normDate}`;
      let idSet = seenIdsByKey.get(groupKey);
      if (!idSet) {
        idSet = /* @__PURE__ */ new Set();
        seenIdsByKey.set(groupKey, idSet);
      }
      idSet.add(normalized.log_id);
      const existing = winnerByKey.get(groupKey);
      if (!existing) {
        winnerByKey.set(groupKey, normalized);
      } else {
        removedCount++;
        if (!isInsight) {
          duplicateKeySet.add(groupKey);
        }
        winnerByKey.set(groupKey, selectWinningLogPure(existing, normalized));
      }
    }
    const obsoleteLogIds = [];
    const winnerIds = /* @__PURE__ */ new Set();
    let earliestChangedDate = null;
    for (const winner of winnerByKey.values()) {
      winnerIds.add(winner.log_id);
    }
    for (const [key, idSet] of seenIdsByKey.entries()) {
      const winner = winnerByKey.get(key);
      for (const id of idSet) {
        if (!winnerIds.has(id)) {
          obsoleteLogIds.push(id);
          if (winner) {
            const d = normalizeLogDatePure(winner.date);
            if (d && (!earliestChangedDate || d < earliestChangedDate)) {
              earliestChangedDate = d;
            }
          }
        }
      }
    }
    const deduplicated = Array.from(winnerByKey.values()).sort((a, b) => {
      const dateCmp = normalizeLogDatePure(a.date).localeCompare(normalizeLogDatePure(b.date));
      if (dateCmp !== 0) return dateCmp;
      return a.log_id.localeCompare(b.log_id);
    });
    return {
      deduplicated,
      removedCount,
      duplicateKeys: Array.from(duplicateKeySet).sort(),
      obsoleteLogIds,
      earliestChangedDate
    };
  }
  function getYesterdayIsoDatePure(todayStr) {
    const cleanToday = normalizeLogDatePure(todayStr);
    const d = /* @__PURE__ */ new Date(`${cleanToday}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) {
      const fallback = new Date(Date.now() - 864e5);
      return fallback.toISOString().slice(0, 10);
    }
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  function normalizeContractCadencePure(raw) {
    if (raw === "every_2_days" || raw === "every_4_days" || raw === "weekly") {
      return raw;
    }
    if (typeof raw === "string") {
      const clean = raw.trim().toLowerCase();
      if (clean === "every_2_days" || clean === "every_4_days" || clean === "weekly") {
        return clean;
      }
    }
    return "daily";
  }
  function parseNormalizedDateToUtcMsPure(rawDate) {
    if (!rawDate || typeof rawDate !== "string") return null;
    const trimmed = rawDate.trim();
    if (!trimmed) return null;
    const candidate = /^\d{4}-\d{2}-\d{2}/.test(trimmed) ? trimmed.slice(0, 10) : normalizeDateStrPure(trimmed);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(candidate);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const utcMs = Date.UTC(year, month - 1, day);
    const verify = new Date(utcMs);
    if (verify.getUTCFullYear() !== year || verify.getUTCMonth() !== month - 1 || verify.getUTCDate() !== day) {
      return null;
    }
    return { dateStr: candidate, utcMs };
  }
  function resolveContractAnchorDatePure(contract) {
    const fromAnchor = parseNormalizedDateToUtcMsPure(contract.anchorDate);
    if (fromAnchor) return fromAnchor.dateStr;
    const fromCreated = parseNormalizedDateToUtcMsPure(contract.created_at);
    if (fromCreated) return fromCreated.dateStr;
    return null;
  }
  function isContractScheduledForDatePure(contract, targetDateStr) {
    const target = parseNormalizedDateToUtcMsPure(targetDateStr);
    if (!target) return false;
    const cadence = normalizeContractCadencePure(contract.cadence);
    const anchorStr = resolveContractAnchorDatePure(contract);
    if (!anchorStr) {
      return cadence === "daily";
    }
    const anchor = parseNormalizedDateToUtcMsPure(anchorStr);
    if (!anchor) {
      return cadence === "daily";
    }
    const diffDays = Math.floor((target.utcMs - anchor.utcMs) / 864e5);
    if (diffDays < 0) {
      return false;
    }
    switch (cadence) {
      case "every_2_days":
        return diffDays % 2 === 0;
      case "every_4_days":
        return diffDays % 4 === 0;
      case "weekly":
        return diffDays % 7 === 0;
      case "daily":
      default:
        return true;
    }
  }
  function resolveEffectiveScheduleForDatePure(contract, targetDateStr) {
    var _a, _b, _c;
    let activeCadence = normalizeContractCadencePure(contract.cadence);
    let activeAnchor = contract.anchorDate;
    if (Array.isArray(contract.amendments) && contract.amendments.length > 0) {
      const cutoff = normalizeDateStrPure(targetDateStr);
      const sorted = [...contract.amendments].filter((a) => Boolean(a && a.changesText && a.changesText.trim().length > 0)).sort((a, b) => {
        const aEff = normalizeDateStrPure(a.effectiveDate || a.date);
        const bEff = normalizeDateStrPure(b.effectiveDate || b.date);
        const effDiff = aEff.localeCompare(bEff);
        if (effDiff !== 0) return effDiff;
        const dateDiff = normalizeDateStrPure(a.date).localeCompare(normalizeDateStrPure(b.date));
        if (dateDiff !== 0) return dateDiff;
        return (a.created_at || a.date).localeCompare(b.created_at || b.date);
      });
      for (const am of sorted) {
        const eff = normalizeDateStrPure(am.effectiveDate || am.date);
        if (!eff || eff > cutoff) continue;
        if ((_a = am.newValues) == null ? void 0 : _a.cadence) {
          const nextCadence = normalizeContractCadencePure(am.newValues.cadence);
          const explicitAnchor = typeof ((_b = am.newValues) == null ? void 0 : _b.anchorDate) === "string" && am.newValues.anchorDate.trim() ? normalizeDateStrPure(am.newValues.anchorDate.trim()) : "";
          if (explicitAnchor && /^\d{4}-\d{2}-\d{2}$/.test(explicitAnchor)) {
            activeAnchor = explicitAnchor;
          } else if (nextCadence !== activeCadence) {
            activeAnchor = eff;
          }
          activeCadence = nextCadence;
        } else if (typeof ((_c = am.newValues) == null ? void 0 : _c.anchorDate) === "string" && am.newValues.anchorDate.trim()) {
          const cleanAnchor = normalizeDateStrPure(am.newValues.anchorDate.trim());
          if (/^\d{4}-\d{2}-\d{2}$/.test(cleanAnchor)) {
            activeAnchor = cleanAnchor;
          }
        }
      }
    }
    return {
      cadence: activeCadence,
      anchorDate: activeAnchor,
      created_at: contract.created_at
    };
  }
  function canonicalizeMetricValuePure(metricValue) {
    if (metricValue === null || metricValue === void 0) {
      return "{}";
    }
    if (typeof metricValue === "string") {
      const trimmed = metricValue.trim();
      if (!trimmed || trimmed === "null" || trimmed === "undefined") return "{}";
      try {
        return canonicalizeMetricValuePure(JSON.parse(trimmed));
      } catch {
        return JSON.stringify(trimmed);
      }
    }
    if (Array.isArray(metricValue)) {
      return `[${metricValue.map((v) => canonicalizeMetricValuePure(v)).join(",")}]`;
    }
    if (typeof metricValue === "object") {
      const record = metricValue;
      const sortedKeys = Object.keys(record).sort();
      const pairs = sortedKeys.filter((k) => record[k] !== void 0).map((k) => `${JSON.stringify(k)}:${canonicalizeMetricValuePure(record[k])}`);
      return `{${pairs.join(",")}}`;
    }
    return JSON.stringify(metricValue);
  }
  function isUnresolvedFrictionNotePure(note) {
    const trimmed = (note || "").trim();
    if (trimmed === "Автоматичний запис пропуску (відсутність дій понад 2 дні)") {
      return false;
    }
    return trimmed.length === 0 || trimmed.startsWith("Auto-entry: Missed day") || trimmed === "Автоматичний запис пропуску";
  }
  async function computeSha256Pure(data) {
    const { subtle } = getSubtleProvider();
    const dataBuffer = new TextEncoder().encode(data);
    const hashBuffer = await subtle.digest("SHA-256", dataBuffer);
    return bytesToHex(new Uint8Array(hashBuffer));
  }
  function buildCanonicalLogPayloadPure(log) {
    const normalizedDate = normalizeDateStrPure(String(log.date || "").replace(/^'/, "").trim());
    const normalizedStatus = String(log.status || "").trim();
    const metricJson = canonicalizeMetricValuePure(log.metric_value);
    return `${WORKER_MERKLE_SALT}|${String(log.log_id || "").trim()}|${String(
      log.contract_id || ""
    ).trim()}|${normalizedDate}|${normalizedStatus}|${metricJson}`;
  }
  async function computeChainedLogHashPure(previousHash, log) {
    const prev = (previousHash || "").trim() || "GENESIS";
    return computeSha256Pure(`${prev}|${buildCanonicalLogPayloadPure(log)}`);
  }
  const SHA256_HEX_PURE_RE = /^[a-f0-9]{64}$/;
  async function computeMerkleRootPure(hashes) {
    if (hashes.length === 0) return computeSha256Pure("ATLAS_EMPTY_TREE");
    let level = [...hashes];
    while (level.length > 1) {
      const nextLevel = [];
      for (let i = 0; i < level.length; i += 2) {
        const left = level[i];
        const right = i + 1 < level.length ? level[i + 1] : left;
        nextLevel.push(await computeSha256Pure(`${left}:${right}`));
        if (!isInsideCryptoWebWorker() && i > 0 && i % 256 === 0) {
          await yieldToMainThread();
        }
      }
      level = nextLevel;
    }
    return level[0];
  }
  async function rebuildMerkleIncrementalPure(input) {
    const logs = Array.isArray(input.logs) ? input.logs : [];
    if (logs.length === 0) {
      const merkleRoot2 = await computeMerkleRootPure([]);
      return { repairedLogs: [], changedLogs: [], merkleRoot: merkleRoot2, repairedCount: 0, startIndex: 0 };
    }
    const sorted = [...logs].sort((a, b) => {
      const dateCmp = normalizeDateStrPure(String(a.date || "")).localeCompare(
        normalizeDateStrPure(String(b.date || ""))
      );
      if (dateCmp !== 0) return dateCmp;
      const updatedCmp = String(a.updatedAt || "").localeCompare(String(b.updatedAt || ""));
      if (updatedCmp !== 0) return updatedCmp;
      return String(a.log_id || "").localeCompare(String(b.log_id || ""));
    });
    const pivotDate = normalizeDateStrPure(String(input.startFromDate || "").trim());
    let rawPivotIndex = pivotDate ? sorted.findIndex((item) => normalizeDateStrPure(String(item.date || "")) >= pivotDate) : 0;
    if (rawPivotIndex === -1) {
      rawPivotIndex = sorted.length;
    }
    if (input.pivotLogId) {
      const pivotByIdIndex = sorted.findIndex((item) => item.log_id === input.pivotLogId);
      if (pivotByIdIndex !== -1 && pivotByIdIndex < rawPivotIndex) {
        rawPivotIndex = pivotByIdIndex;
      }
    }
    let effectiveStartIndex = rawPivotIndex;
    for (let i = 0; i < rawPivotIndex; i++) {
      const item = sorted[i];
      const hashVal = (item.hash || "").trim().toLowerCase();
      const prevVal = (item.previous_hash || "").trim().toLowerCase();
      const normItemDate = normalizeDateStrPure(String(item.date || "").replace(/^'/, "").trim());
      const hasValidHash = SHA256_HEX_PURE_RE.test(hashVal);
      const hasNormalizedDate = item.date === normItemDate;
      const expectedPrev = i === 0 ? "genesis" : (sorted[i - 1].hash || "").trim().toLowerCase();
      const hasValidPointer = i === 0 ? prevVal === "genesis" || prevVal === WORKER_MERKLE_SALT.toLowerCase() || prevVal === "" : prevVal === expectedPrev || prevVal === WORKER_MERKLE_SALT.toLowerCase();
      if (!hasValidHash || !hasNormalizedDate || item.is_tampered || !hasValidPointer) {
        effectiveStartIndex = i;
        break;
      }
    }
    let maxExistingMs = typeof input.repairBaseMs === "number" ? input.repairBaseMs : Date.now();
    for (const l of sorted) {
      const parsed = l.updatedAt ? Date.parse(l.updatedAt) : NaN;
      if (Number.isFinite(parsed) && parsed > maxExistingMs) {
        maxExistingMs = parsed;
      }
    }
    const repairBaseMs = maxExistingMs + 1;
    const repairedLogs = effectiveStartIndex > 0 ? sorted.slice(0, effectiveStartIndex) : [];
    const changedLogs = [];
    let prevHash = effectiveStartIndex > 0 ? (sorted[effectiveStartIndex - 1].hash || "").trim().toLowerCase() || "GENESIS" : "GENESIS";
    let repairedCount = 0;
    for (let i = effectiveStartIndex; i < sorted.length; i++) {
      const sourceLog = sorted[i];
      const normalizedDate = normalizeDateStrPure(String(sourceLog.date || "").replace(/^'/, "").trim());
      const normalizedMetric = sourceLog.metric_value ?? null;
      const candidateLog = {
        ...sourceLog,
        date: normalizedDate,
        metric_value: normalizedMetric
      };
      const nextHash = await computeChainedLogHashPure(prevHash, candidateLog);
      const oldPrev = (sourceLog.previous_hash || "").trim();
      const oldHash = (sourceLog.hash || "").trim().toLowerCase();
      const changed = oldPrev !== prevHash || oldHash !== nextHash || sourceLog.date !== normalizedDate || Boolean(sourceLog.is_tampered);
      if (changed) {
        repairedCount++;
      }
      const updatedLog = {
        ...candidateLog,
        previous_hash: prevHash,
        hash: nextHash,
        is_tampered: false,
        ...changed || !sourceLog.updatedAt ? { updatedAt: new Date(repairBaseMs + (i - effectiveStartIndex)).toISOString() } : {}
      };
      repairedLogs.push(updatedLog);
      if (changed || !sourceLog.updatedAt || sourceLog.log_id === input.pivotLogId) {
        changedLogs.push(updatedLog);
      }
      prevHash = nextHash;
      if (!isInsideCryptoWebWorker() && i > effectiveStartIndex && (i - effectiveStartIndex) % 64 === 0) {
        await yieldToMainThread();
      }
    }
    const merkleRoot = await computeMerkleRootPure(
      repairedLogs.map((l) => l.hash || "").filter(Boolean)
    );
    return {
      repairedLogs,
      changedLogs,
      merkleRoot,
      repairedCount,
      startIndex: effectiveStartIndex
    };
  }
  async function executeRolloverAuditTask(input) {
    var _a;
    const todayStr = normalizeLogDatePure(input.todayStr);
    const yesterdayStr = getYesterdayIsoDatePure(todayStr);
    const isFreezeActive = Boolean(input.isFreezeActive);
    const freezeStart = input.freezeStart ? normalizeLogDatePure(input.freezeStart) : null;
    const freezeNoteText = (input.freezeReason || "").trim() || "Auto-entry: Crisis Freeze (Exempt)";
    const frozenIdSet = Array.isArray(input.frozenContractIds) ? new Set(input.frozenContractIds) : null;
    const archiveCutoff = input.archiveCutoffDate ? normalizeLogDatePure(input.archiveCutoffDate) : null;
    const { deduplicated: dedupedInputLogs } = deduplicateExecutionLogsPure(input.logs || []);
    const allLogs = [...dedupedInputLogs];
    const generatedLogs = [];
    const oneDayGraceMap = {};
    const autoBreachedContracts = [];
    let currentHash = (input.initialTailHash || "").trim() || "GENESIS";
    if (currentHash === "MERKLE_EMPTY") {
      currentHash = "GENESIS";
    }
    const ntpBaseMs = Date.now() + (Number.isFinite(input.networkTimeOffsetMs) ? input.networkTimeOffsetMs : 0);
    let seqCounter = 0;
    const activeContracts = input.contracts.filter((c) => c.status === "Active");
    for (const contract of activeContracts) {
      const anchorOrCreated = resolveContractAnchorDatePure(contract) || normalizeLogDatePure((contract.created_at || "").slice(0, 10));
      if (!anchorOrCreated || anchorOrCreated >= todayStr) continue;
      const effectiveStartDate = archiveCutoff && /^\d{4}-\d{2}-\d{2}$/.test(archiveCutoff) && archiveCutoff > anchorOrCreated ? archiveCutoff : anchorOrCreated;
      if (effectiveStartDate >= todayStr) continue;
      const contractCoveredByFreeze = isFreezeActive && (!frozenIdSet || frozenIdSet.has(contract.contract_id));
      const contractLogs = allLogs.filter(
        (l) => l.contract_id === contract.contract_id && !isInsightLogPure(l)
      );
      const loggedDates = new Set(
        contractLogs.map((l) => normalizeLogDatePure(l.date)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      );
      const missingDates = [];
      const cur = /* @__PURE__ */ new Date(`${effectiveStartDate}T00:00:00Z`);
      const today = /* @__PURE__ */ new Date(`${todayStr}T00:00:00Z`);
      if (Number.isNaN(cur.getTime()) || Number.isNaN(today.getTime())) continue;
      while (cur < today) {
        const curStr = cur.toISOString().slice(0, 10);
        const scheduleForDay = resolveEffectiveScheduleForDatePure(contract, curStr);
        if (!loggedDates.has(curStr) && curStr !== todayStr && isContractScheduledForDatePure(scheduleForDay, curStr)) {
          missingDates.push(curStr);
        }
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
      if (missingDates.length === 0) continue;
      if (missingDates.length === 1 && missingDates[0] === yesterdayStr) {
        const coveredByFreeze = contractCoveredByFreeze && (!freezeStart || yesterdayStr >= freezeStart);
        if (!coveredByFreeze) {
          oneDayGraceMap[contract.contract_id] = yesterdayStr;
          continue;
        }
      }
      const breachedDatesForContract = [];
      for (const curStr of missingDates) {
        const logId = `LOG-AUTO-${contract.contract_id.slice(-4)}-${curStr.replace(/-/g, "")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        const coveredByFreeze = contractCoveredByFreeze && (!freezeStart || curStr >= freezeStart);
        const gapStatus = coveredByFreeze ? "Exempt" : "Breached";
        const gapNote = coveredByFreeze ? freezeNoteText : "Автоматичний запис пропуску (відсутність дій понад 2 дні)";
        const prevHash = currentHash;
        const gapHash = await computeChainedLogHashPure(prevHash, {
          log_id: logId,
          contract_id: contract.contract_id,
          date: curStr,
          status: gapStatus,
          metric_value: 0
        });
        const newLog = {
          log_id: logId,
          contract_id: contract.contract_id,
          date: curStr,
          metric_value: 0,
          status: gapStatus,
          friction_note: gapNote,
          updatedAt: new Date(ntpBaseMs + seqCounter++).toISOString(),
          previous_hash: prevHash,
          hash: gapHash,
          is_tampered: false
        };
        generatedLogs.push(newLog);
        allLogs.push(newLog);
        if (!coveredByFreeze) {
          breachedDatesForContract.push(curStr);
        }
        currentHash = gapHash;
        loggedDates.add(curStr);
      }
      if (breachedDatesForContract.length > 0) {
        autoBreachedContracts.push({
          contractId: contract.contract_id,
          contractTitle: contract.title || contract.topic,
          level: ((_a = contract.metric_schema) == null ? void 0 : _a.level) || "L0",
          missedDates: breachedDatesForContract
        });
      }
    }
    const unresolvedBreachLog = allLogs.find((l) => l.status === "Breached" && isUnresolvedFrictionNotePure(l.friction_note)) || null;
    return {
      todayStr,
      yesterdayStr,
      oneDayGraceMap,
      autoBreachedContracts,
      generatedLogs,
      updatedTailHash: currentHash,
      allLogs,
      unresolvedBreachLog
    };
  }
  function shiftIsoDatePure(dateStr, deltaDays) {
    const parsed = parseNormalizedDateToUtcMsPure(dateStr);
    if (!parsed) return dateStr;
    const shifted = new Date(parsed.utcMs + deltaDays * 864e5);
    return shifted.toISOString().slice(0, 10);
  }
  function diffCalendarDaysPure(fromDateStr, toDateStr) {
    const from = parseNormalizedDateToUtcMsPure(fromDateStr);
    const to = parseNormalizedDateToUtcMsPure(toDateStr);
    if (!from || !to) return 0;
    return Math.round((to.utcMs - from.utcMs) / 864e5);
  }
  function computeAnalyticsMetricsPure(input) {
    var _a, _b, _c, _d;
    const todayStr = ((_a = parseNormalizedDateToUtcMsPure(input.todayStr)) == null ? void 0 : _a.dateStr) || normalizeDateStrPure(input.todayStr) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const yesterdayStr = shiftIsoDatePure(todayStr, -1);
    const contract = input.contract;
    const rawLogs = Array.isArray(input.logs) ? input.logs : [];
    const { deduplicated: dedupedLogs } = deduplicateExecutionLogsPure(rawLogs);
    const contractLogs = dedupedLogs.filter(
      (l) => l && l.contract_id === contract.contract_id && !isInsightLogPure(l)
    );
    const logsByDate = /* @__PURE__ */ new Map();
    const logDateCandidates = [];
    for (const log of contractLogs) {
      const normDate = normalizeLogDatePure(log.date);
      if (!normDate || !/^\d{4}-\d{2}-\d{2}$/.test(normDate)) continue;
      logDateCandidates.push(normDate);
      logsByDate.set(normDate, [log]);
    }
    const startCandidates = [];
    const anchorResolved = resolveContractAnchorDatePure(contract);
    if (anchorResolved && anchorResolved <= todayStr) startCandidates.push(anchorResolved);
    const createdResolved = (_b = parseNormalizedDateToUtcMsPure((contract.created_at || "").slice(0, 10))) == null ? void 0 : _b.dateStr;
    if (createdResolved && createdResolved <= todayStr) startCandidates.push(createdResolved);
    for (const ld of logDateCandidates) {
      if (ld <= todayStr) startCandidates.push(ld);
    }
    startCandidates.sort((a, b) => a.localeCompare(b));
    const contractStartDate = startCandidates[0] || todayStr;
    const freezeConfig = input.crisisFreezeConfig;
    const freezeActive = Boolean((freezeConfig == null ? void 0 : freezeConfig.active) || input.isCrisisFreeze);
    const freezeStart = (freezeConfig == null ? void 0 : freezeConfig.startDate) ? ((_c = parseNormalizedDateToUtcMsPure(freezeConfig.startDate)) == null ? void 0 : _c.dateStr) || normalizeDateStrPure(freezeConfig.startDate) : "";
    const freezeAppliesToContract = freezeActive && (!(freezeConfig == null ? void 0 : freezeConfig.mode) || freezeConfig.mode === "all" || Array.isArray(freezeConfig.frozenContractIds) && freezeConfig.frozenContractIds.includes(contract.contract_id));
    const normalizedGraceDate = input.oneDayGraceDate ? ((_d = parseNormalizedDateToUtcMsPure(input.oneDayGraceDate)) == null ? void 0 : _d.dateStr) || normalizeDateStrPure(input.oneDayGraceDate) : null;
    const dayCache = /* @__PURE__ */ new Map();
    const classifyDate = (dateStr) => {
      const cached = dayCache.get(dateStr);
      if (cached) return cached;
      const dayLogs = logsByDate.get(dateStr) || [];
      let result;
      if (dayLogs.length > 0) {
        const hasFulfilled = dayLogs.some((l) => l.status === LogStatus.Fulfilled);
        const hasPartial = dayLogs.some((l) => l.status === LogStatus.Partial);
        const hasExempt = dayLogs.some((l) => l.status === LogStatus.Exempt);
        const hasBreached = dayLogs.some((l) => l.status === LogStatus.Breached);
        const isGraceLog = normalizedGraceDate === dateStr || dayLogs.some(
          (l) => l.isGraceFulfillment === true || typeof l.metric_value === "object" && l.metric_value !== null && !Array.isArray(l.metric_value) && l.metric_value.grace === true
        );
        if (hasFulfilled || hasPartial) {
          result = {
            date: dateStr,
            heatmapStatus: isGraceLog ? "grace" : "fulfilled",
            isPartial: !hasFulfilled && hasPartial,
            isTodayPending: false,
            isTarget: true,
            isExempt: false,
            isFulfilled: hasFulfilled,
            isBreached: false,
            hasExecutionLog: true,
            logCount: dayLogs.length
          };
        } else if (hasExempt) {
          result = {
            date: dateStr,
            heatmapStatus: "exempt",
            isPartial: false,
            isTodayPending: false,
            isTarget: true,
            isExempt: true,
            isFulfilled: false,
            isBreached: false,
            hasExecutionLog: true,
            logCount: dayLogs.length
          };
        } else {
          result = {
            date: dateStr,
            heatmapStatus: hasBreached ? "breached" : "off_cycle",
            isPartial: false,
            isTodayPending: false,
            isTarget: hasBreached,
            isExempt: false,
            isFulfilled: false,
            isBreached: hasBreached,
            hasExecutionLog: true,
            logCount: dayLogs.length
          };
        }
      } else if (dateStr < contractStartDate) {
        result = {
          date: dateStr,
          heatmapStatus: "off_cycle",
          isPartial: false,
          isTodayPending: false,
          isTarget: false,
          isExempt: false,
          isFulfilled: false,
          isBreached: false,
          hasExecutionLog: false,
          logCount: 0
        };
      } else {
        const schedule = resolveEffectiveScheduleForDatePure(contract, dateStr);
        const isScheduled = isContractScheduledForDatePure(schedule, dateStr);
        const isFrozenOnDay = freezeAppliesToContract && Boolean(freezeStart) && dateStr >= freezeStart && dateStr <= todayStr;
        if (isFrozenOnDay) {
          result = {
            date: dateStr,
            heatmapStatus: "exempt",
            isPartial: false,
            isTodayPending: false,
            isTarget: true,
            isExempt: true,
            isFulfilled: false,
            isBreached: false,
            hasExecutionLog: false,
            logCount: 0
          };
        } else if (dateStr === todayStr) {
          result = {
            date: dateStr,
            heatmapStatus: "off_cycle",
            isPartial: false,
            isTodayPending: isScheduled,
            isTarget: false,
            isExempt: false,
            isFulfilled: false,
            isBreached: false,
            hasExecutionLog: false,
            logCount: 0
          };
        } else if (!isScheduled) {
          result = {
            date: dateStr,
            heatmapStatus: "off_cycle",
            isPartial: false,
            isTodayPending: false,
            isTarget: false,
            isExempt: false,
            isFulfilled: false,
            isBreached: false,
            hasExecutionLog: false,
            logCount: 0
          };
        } else if (dateStr === yesterdayStr || normalizedGraceDate === dateStr) {
          result = {
            date: dateStr,
            heatmapStatus: "grace",
            isPartial: false,
            isTodayPending: false,
            isTarget: true,
            isExempt: false,
            isFulfilled: false,
            isBreached: false,
            hasExecutionLog: false,
            logCount: 0
          };
        } else {
          result = {
            date: dateStr,
            heatmapStatus: "breached",
            isPartial: false,
            isTodayPending: false,
            isTarget: true,
            isExempt: false,
            isFulfilled: false,
            isBreached: true,
            hasExecutionLog: false,
            logCount: 0
          };
        }
      }
      dayCache.set(dateStr, result);
      return result;
    };
    const computeWindowStats = (endDateStr, windowDays) => {
      let targetDays = 0;
      let exemptDays = 0;
      let fulfilledDays = 0;
      for (let offset = windowDays - 1; offset >= 0; offset--) {
        const d = shiftIsoDatePure(endDateStr, -offset);
        if (d < contractStartDate) continue;
        const cls = classifyDate(d);
        if (cls.isTarget) targetDays += 1;
        if (cls.isExempt) exemptDays += 1;
        if (cls.isFulfilled) fulfilledDays += 1;
      }
      const denominator = Math.max(0, targetDays - exemptDays);
      const percent = denominator > 0 ? Math.min(100, Math.max(0, Math.round(fulfilledDays / denominator * 100))) : null;
      return {
        percent,
        fulfilledDays,
        targetDays,
        exemptDays,
        denominator
      };
    };
    const heatmap365 = [];
    for (let offset = 364; offset >= 0; offset--) {
      const d = shiftIsoDatePure(todayStr, -offset);
      const cls = classifyDate(d);
      heatmap365.push({
        date: cls.date,
        status: cls.heatmapStatus,
        ...cls.isPartial ? { isPartial: true } : {},
        ...cls.isTodayPending ? { isTodayPending: true } : {},
        logCount: cls.logCount
      });
    }
    const heatmap90 = heatmap365.slice(-90);
    const rollingConsistency = {
      d7: computeWindowStats(todayStr, 7),
      d21: computeWindowStats(todayStr, 21),
      d90: computeWindowStats(todayStr, 90)
    };
    const historyTotalDays = Math.min(364, Math.max(0, diffCalendarDaysPure(contractStartDate, todayStr)));
    const seriesStart = shiftIsoDatePure(todayStr, -historyTotalDays);
    const rollingSeriesAll = [];
    for (let i = 0; i <= historyTotalDays; i++) {
      const d = shiftIsoDatePure(seriesStart, i);
      const w7 = computeWindowStats(d, 7);
      rollingSeriesAll.push({
        date: d,
        rollingConsistencyPercent: w7.percent,
        fulfilledInWindow: w7.fulfilledDays,
        denominatorInWindow: w7.denominator
      });
    }
    const rollingSeries21d = rollingSeriesAll.slice(-21);
    const lifespanDays = Math.min(3650, Math.max(0, diffCalendarDaysPure(contractStartDate, todayStr)));
    let runningStreak = 0;
    let recordStreak = 0;
    let openBreachDate = null;
    const recoveryDurations = [];
    for (let i = 0; i <= lifespanDays; i++) {
      const d = shiftIsoDatePure(contractStartDate, i);
      const cls = classifyDate(d);
      if (cls.isBreached) {
        runningStreak = 0;
        if (!openBreachDate) {
          openBreachDate = d;
        }
      } else if ((cls.heatmapStatus === "fulfilled" || cls.heatmapStatus === "grace") && cls.hasExecutionLog) {
        runningStreak += 1;
        if (runningStreak > recordStreak) {
          recordStreak = runningStreak;
        }
        if (openBreachDate && cls.isFulfilled) {
          const diff = Math.max(1, diffCalendarDaysPure(openBreachDate, d));
          recoveryDurations.push(diff);
          openBreachDate = null;
        }
      }
    }
    const avgRecoveryDays = recoveryDurations.length > 0 ? Number(
      (recoveryDurations.reduce((sum, days) => sum + days, 0) / recoveryDurations.length).toFixed(1)
    ) : null;
    return {
      contractId: contract.contract_id,
      todayStr,
      heatmap90,
      heatmap365,
      rollingConsistency,
      rollingSeries21d,
      rollingSeriesAll,
      streakRecovery: {
        currentStreak: runningStreak,
        recordStreak,
        avgRecoveryDays,
        recoveryEpisodesCount: recoveryDurations.length
      }
    };
  }
  async function importRawAesGcmKey(rawKeyBytes) {
    const { subtle } = getSubtleProvider();
    return subtle.importKey("raw", toArrayBuffer(rawKeyBytes), { name: "AES-GCM" }, false, [
      "encrypt",
      "decrypt"
    ]);
  }
  async function derivePbkdf2Bits(params) {
    var _a, _b;
    const safeIterations = Math.max(1e4, Math.round(params.iterations || E2EE_PBKDF2_ITERATIONS));
    const useChunkedFallback = ((_a = params.options) == null ? void 0 : _a.forceChunkedFallback) ?? !isInsideCryptoWebWorker();
    const encoder = new TextEncoder();
    const secretBytes = encoder.encode(params.secret);
    const saltBytes = encoder.encode(`${params.saltDomainPrefix}::${params.clientSalt.trim()}`);
    try {
      if (!useChunkedFallback) {
        const { subtle } = getSubtleProvider();
        const baseKey = await subtle.importKey("raw", secretBytes, { name: "PBKDF2" }, false, [
          "deriveBits"
        ]);
        const bits = await subtle.deriveBits(
          {
            name: "PBKDF2",
            salt: saltBytes,
            iterations: safeIterations,
            hash: "SHA-256"
          },
          baseKey,
          256
        );
        return new Uint8Array(bits);
      }
      return await derivePbkdf2Sha256256BitChunked(
        secretBytes,
        saltBytes,
        safeIterations,
        PBKDF2_FALLBACK_CHUNK_ITERATIONS,
        (_b = params.options) == null ? void 0 : _b.onPbkdf2Yield
      );
    } finally {
      secretBytes.fill(0);
      saltBytes.fill(0);
    }
  }
  async function derivePbkdf2AesKey(secret, saltDomainPrefix, clientSalt, iterations = E2EE_PBKDF2_ITERATIONS, options) {
    const useChunkedFallback = !isInsideCryptoWebWorker();
    const safeIterations = Math.max(1e4, Math.round(iterations || E2EE_PBKDF2_ITERATIONS));
    if (!useChunkedFallback) {
      const { subtle } = getSubtleProvider();
      const encoder = new TextEncoder();
      const secretBytes = encoder.encode(secret);
      const saltBytes = encoder.encode(`${saltDomainPrefix}::${clientSalt.trim()}`);
      try {
        const baseKey = await subtle.importKey("raw", secretBytes, { name: "PBKDF2" }, false, [
          "deriveKey"
        ]);
        return await subtle.deriveKey(
          {
            name: "PBKDF2",
            salt: saltBytes,
            iterations: safeIterations,
            hash: "SHA-256"
          },
          baseKey,
          {
            name: "AES-GCM",
            length: 256
          },
          false,
          ["encrypt", "decrypt"]
        );
      } finally {
        secretBytes.fill(0);
        saltBytes.fill(0);
      }
    }
    const rawKeyBytes = await derivePbkdf2Bits({
      secret,
      saltDomainPrefix,
      clientSalt,
      iterations: safeIterations,
      options
    });
    try {
      return await importRawAesGcmKey(rawKeyBytes);
    } finally {
      rawKeyBytes.fill(0);
    }
  }
  async function computePinVerifierHex(pin, clientSalt, iterations = E2EE_PBKDF2_ITERATIONS, options) {
    const derivedBytes = await derivePbkdf2Bits({
      secret: pin.trim(),
      saltDomainPrefix: "ATLAS_E2EE_VERIFIER",
      clientSalt,
      iterations,
      options
    });
    try {
      return bytesToHex(derivedBytes);
    } finally {
      derivedBytes.fill(0);
    }
  }
  function constantTimeEqualStrings(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }
  async function computeL1PinPbkdf2Hash(pin, salt, iterations = L1_PIN_PBKDF2_ITERATIONS, options) {
    const derivedBytes = await derivePbkdf2Bits({
      secret: pin.trim(),
      saltDomainPrefix: "ATLAS_L1_PIN_PBKDF2_V1",
      clientSalt: salt.trim(),
      iterations,
      options
    });
    try {
      return `${L1_PIN_PBKDF2_PREFIX}${bytesToHex(derivedBytes)}`;
    } finally {
      derivedBytes.fill(0);
    }
  }
  async function wrapDekBytesWithKek(rawDekBytes, kek) {
    const cryptoProvider = getSubtleProvider();
    const iv = new Uint8Array(12);
    cryptoProvider.getRandomValues(iv);
    const wrappedBuffer = await cryptoProvider.subtle.encrypt(
      { name: "AES-GCM", iv },
      kek,
      toArrayBuffer(rawDekBytes)
    );
    return {
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(wrappedBuffer))
    };
  }
  async function unwrapDekWithKek(wrapped, kek) {
    const { subtle } = getSubtleProvider();
    const ivBytes = base64ToBytes(wrapped.iv);
    const cipherBytes = base64ToBytes(wrapped.ciphertext);
    const plainBuffer = await subtle.decrypt(
      { name: "AES-GCM", iv: toArrayBuffer(ivBytes) },
      kek,
      toArrayBuffer(cipherBytes)
    );
    const dekBytes = new Uint8Array(plainBuffer);
    try {
      return await importRawAesGcmKey(dekBytes);
    } finally {
      dekBytes.fill(0);
    }
  }
  const ATLAS_GZIP_TEXT_PREFIX = "ATLAS_GZIP_V1:";
  function hasGzipMagicBytes(bytes) {
    return bytes.byteLength >= 2 && bytes[0] === 31 && bytes[1] === 139;
  }
  async function encryptPlaintextJsonWithKey(payloadJson, key, options) {
    const cryptoProvider = getSubtleProvider();
    const rawBytes = new TextEncoder().encode(payloadJson);
    let plaintextBytes = rawBytes;
    let compression;
    if (options == null ? void 0 : options.compressGzip) {
      const gzipBytes = await compressUtf8Gzip(payloadJson);
      if (gzipBytes && gzipBytes.byteLength > 0 && gzipBytes.byteLength < rawBytes.byteLength) {
        plaintextBytes = gzipBytes;
        compression = "gzip";
      }
    }
    const iv = new Uint8Array(12);
    cryptoProvider.getRandomValues(iv);
    const cipherBuffer = await cryptoProvider.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      toArrayBuffer(plaintextBytes)
    );
    return {
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
      ...compression ? { compression } : {}
    };
  }
  async function decodeAndParseDecryptedBytes(plainBuffer, compressionHint) {
    const plainBytes = new Uint8Array(plainBuffer);
    let jsonText;
    if (compressionHint === "gzip" || hasGzipMagicBytes(plainBytes)) {
      jsonText = await decompressUtf8Gzip(plainBytes);
    } else {
      const decoded = new TextDecoder().decode(plainBytes);
      if (decoded.startsWith(ATLAS_GZIP_TEXT_PREFIX)) {
        const compressedBytes = base64ToBytes(decoded.slice(ATLAS_GZIP_TEXT_PREFIX.length));
        jsonText = await decompressUtf8Gzip(compressedBytes);
      } else {
        jsonText = decoded;
      }
    }
    return sanitizeJsonValuePure(JSON.parse(jsonText));
  }
  const FORBIDDEN_JSON_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
  function sanitizeJsonValuePure(value) {
    if (value === null || value === void 0 || typeof value !== "object") {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map((item) => sanitizeJsonValuePure(item));
    }
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (FORBIDDEN_JSON_KEYS.has(k)) continue;
      clean[k] = sanitizeJsonValuePure(v);
    }
    return clean;
  }
  function normalizeContractCategoryPure(rawCategory) {
    if (rawCategory === ContractCategory.Mental) return ContractCategory.Mental;
    if (rawCategory === ContractCategory.Physical) return ContractCategory.Physical;
    if (typeof rawCategory === "string") {
      const lower = rawCategory.trim().toLowerCase();
      if (lower === "mental") return ContractCategory.Mental;
      if (lower === "physical") return ContractCategory.Physical;
    }
    return void 0;
  }
  function normalizeContractRecordPure(raw) {
    if (!raw || typeof raw !== "object" || !raw.contract_id) return null;
    let metricSchema = raw.metric_schema;
    let metricSchemaParsed = true;
    if (typeof metricSchema === "string") {
      try {
        metricSchema = JSON.parse(metricSchema);
      } catch {
        metricSchemaParsed = false;
        metricSchema = null;
      }
    }
    if (!metricSchemaParsed || !metricSchema || typeof metricSchema !== "object") {
      metricSchema = {
        level: "L0",
        description: "Declarative"
      };
    } else {
      metricSchema = sanitizeJsonValuePure(metricSchema);
    }
    const schemaCategory = normalizeContractCategoryPure(metricSchema.category);
    const topCategory = normalizeContractCategoryPure(raw.category);
    const contractCategory = schemaCategory ?? topCategory ?? ContractCategory.Physical;
    metricSchema = {
      ...metricSchema,
      category: schemaCategory ?? contractCategory
    };
    if (metricSchema.level === "L2") {
      if (Array.isArray(metricSchema.exercises) && metricSchema.exercises.length > 0) {
        metricSchema.exercises = metricSchema.exercises.filter((ex) => ex && typeof ex === "object").map((ex, idx) => ({
          id: String(ex.id || `ex-${idx + 1}`),
          name: String(ex.name || "").trim() || `Exercise ${idx + 1}`,
          target_sets: Math.max(1, Math.round(Number(ex.target_sets) || 1)),
          min_reps_per_set: Math.max(1, Math.round(Number(ex.min_reps_per_set) || 1)),
          ...typeof ex.target_total_reps === "number" && Number.isFinite(ex.target_total_reps) ? { target_total_reps: Math.max(1, Math.round(ex.target_total_reps)) } : {}
        }));
      } else if (metricSchema.target_sets !== void 0 || metricSchema.min_reps_per_set !== void 0 || typeof metricSchema.exercise_type === "string" && metricSchema.exercise_type.trim().length > 0) {
        const legacySets = Math.max(1, Math.round(Number(metricSchema.target_sets) || 1));
        const legacyReps = Math.max(1, Math.round(Number(metricSchema.min_reps_per_set) || 1));
        const legacyName = typeof metricSchema.exercise_type === "string" && metricSchema.exercise_type.trim() || typeof raw.title === "string" && raw.title.trim() || typeof raw.topic === "string" && raw.topic.trim() || "Exercise";
        metricSchema.exercises = [
          {
            id: "ex-1",
            name: legacyName,
            target_sets: legacySets,
            min_reps_per_set: legacyReps,
            ...metricSchema.l2_mode === "hybrid" ? {
              target_total_reps: Math.max(
                1,
                Math.round(Number(metricSchema.target_total_reps) || legacySets * legacyReps)
              )
            } : {}
          }
        ];
      }
    }
    const normalizedInsights = Array.isArray(raw.insights) ? raw.insights.filter(
      (item) => item && typeof item === "object" && typeof item.note === "string" && item.note.trim().length > 0
    ).map((item) => ({
      id: String(
        item.id || `INS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      ),
      date: normalizeDateStrPure(String(item.date || "").replace(/^'/, "")),
      note: String(item.note).trim(),
      created_at: String(item.created_at || (/* @__PURE__ */ new Date()).toISOString())
    })) : [];
    const normalizedAmendments = Array.isArray(raw.amendments) ? raw.amendments.filter(
      (item) => item && typeof item === "object" && typeof item.changesText === "string" && item.changesText.trim().length > 0
    ).map((item) => {
      const baseNewValues = item.newValues && typeof item.newValues === "object" && !Array.isArray(item.newValues) ? { ...sanitizeJsonValuePure(item.newValues) } : {};
      const normalizedExistingNewCat = normalizeContractCategoryPure(baseNewValues.category);
      if (normalizedExistingNewCat) {
        baseNewValues.category = normalizedExistingNewCat;
      }
      if (baseNewValues.title === void 0 && typeof item.newTitle === "string" && item.newTitle.trim()) {
        baseNewValues.title = item.newTitle.trim();
      }
      const legacyNewCat = normalizeContractCategoryPure(item.newCategory);
      if (baseNewValues.category === void 0 && legacyNewCat) {
        baseNewValues.category = legacyNewCat;
      }
      if (baseNewValues.type === void 0 && (item.newType === ContractType.Experimental || item.newType === ContractType.Fundamental)) {
        baseNewValues.type = item.newType;
      }
      if (baseNewValues.manifest === void 0 && typeof item.newManifest === "string") {
        baseNewValues.manifest = item.newManifest.trim();
      }
      if (baseNewValues.witness === void 0 && typeof item.newWitness === "string") {
        baseNewValues.witness = item.newWitness.trim();
      }
      if (baseNewValues.metricSchema === void 0 && item.updatedMetricSchema && typeof item.updatedMetricSchema === "object") {
        baseNewValues.metricSchema = sanitizeJsonValuePure(item.updatedMetricSchema);
      }
      const previousValuesClean = item.previousValues && typeof item.previousValues === "object" ? sanitizeJsonValuePure(item.previousValues) : void 0;
      if (previousValuesClean) {
        const prevCat = normalizeContractCategoryPure(previousValuesClean.category);
        if (prevCat) {
          previousValuesClean.category = prevCat;
        }
      }
      const hasNewValues = Object.keys(baseNewValues).length > 0;
      return {
        id: String(
          item.id || `AMD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        ),
        date: normalizeDateStrPure(String(item.date || "").replace(/^'/, "")),
        ...typeof item.effectiveDate === "string" && item.effectiveDate.trim() ? { effectiveDate: normalizeDateStrPure(item.effectiveDate.replace(/^'/, "")) } : {},
        ...typeof item.title === "string" && item.title.trim() ? { title: item.title.trim() } : {},
        changesText: String(item.changesText).trim(),
        ...previousValuesClean ? { previousValues: previousValuesClean } : {},
        ...hasNewValues ? { newValues: baseNewValues } : {},
        ...item.isExperimentRenewal ? { isExperimentRenewal: true } : {},
        amendmentHash: String(item.amendmentHash || "").trim(),
        created_at: String(item.created_at || (/* @__PURE__ */ new Date()).toISOString())
      };
    }) : [];
    const normalizedCreatedAt = String(raw.created_at || "").replace(/^'/, "");
    const normalizedAnchorDate = resolveContractAnchorDatePure({
      anchorDate: typeof raw.anchorDate === "string" ? raw.anchorDate.replace(/^'/, "") : void 0,
      created_at: normalizedCreatedAt
    });
    const rawTopic = typeof raw.topic === "string" ? raw.topic : raw.topic ? String(raw.topic) : "";
    const rawLegacyTitle = typeof raw.title === "string" ? raw.title : raw.title ? String(raw.title) : "";
    const resolvedTopic = rawTopic.trim() ? rawTopic : rawLegacyTitle.trim() ? rawLegacyTitle : "";
    return {
      contract_id: String(raw.contract_id),
      created_at: normalizedCreatedAt,
      type: raw.type || ContractType.Experimental,
      title: raw.title ? String(raw.title) : void 0,
      topic: resolvedTopic,
      metric_schema: metricSchema,
      category: contractCategory,
      cadence: normalizeContractCadencePure(raw.cadence),
      ...normalizedAnchorDate ? { anchorDate: normalizedAnchorDate } : {},
      status: raw.status || ContractStatus.Active,
      ...typeof raw.archivedAt === "string" && raw.archivedAt.trim() ? { archivedAt: raw.archivedAt.trim() } : {},
      observer_email: raw.observer_email ? String(raw.observer_email) : "",
      author_name: raw.author_name ? String(raw.author_name) : "",
      signature_hash: raw.signature_hash ? String(raw.signature_hash) : "",
      is_corrupted: Boolean(raw.is_corrupted),
      ...normalizedInsights.length > 0 ? { insights: normalizedInsights } : {},
      ...normalizedAmendments.length > 0 ? { amendments: normalizedAmendments } : {}
    };
  }
  function normalizeExecutionLogRecordPure(raw) {
    if (!raw || typeof raw !== "object" || !raw.log_id) return null;
    let metricValue = raw.metric_value;
    if (typeof metricValue === "string") {
      const trimmed = metricValue.trim();
      if (trimmed === "null") {
        metricValue = null;
      } else if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          metricValue = sanitizeJsonValuePure(JSON.parse(trimmed));
        } catch {
        }
      }
    } else if (metricValue && typeof metricValue === "object") {
      metricValue = sanitizeJsonValuePure(metricValue);
    }
    const metricActual = typeof raw.metric_actual === "number" && Number.isFinite(raw.metric_actual) ? raw.metric_actual : void 0;
    const metricTarget = typeof raw.metric_target === "number" && Number.isFinite(raw.metric_target) ? raw.metric_target : void 0;
    return {
      log_id: String(raw.log_id),
      contract_id: String(raw.contract_id || ""),
      date: normalizeDateStrPure(String(raw.date || "").replace(/^'/, "")),
      metric_value: metricValue ?? null,
      ...metricActual !== void 0 ? { metric_actual: metricActual } : {},
      ...metricTarget !== void 0 ? { metric_target: metricTarget } : {},
      status: raw.status || LogStatus.Fulfilled,
      friction_note: raw.friction_note ? String(raw.friction_note) : "",
      ...raw.isPersonalInsight === true ? { isPersonalInsight: true } : {},
      ...typeof raw.updatedAt === "string" && raw.updatedAt.trim() ? { updatedAt: raw.updatedAt.trim() } : {},
      previous_hash: raw.previous_hash ? String(raw.previous_hash) : "GENESIS",
      hash: raw.hash ? String(raw.hash) : ""
    };
  }
  function isAtlasDatabaseBundleObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const candidate = value;
    return Array.isArray(candidate.contracts) && (Array.isArray(candidate.execution_logs) || Array.isArray(candidate.logs));
  }
  function isEncryptedEnvelopeShape(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const fmt = value.format;
    return fmt === E2EE_FORMAT_VERSION || fmt === E2EE_LOCAL_EMERGENCY_FORMAT;
  }
  function normalizeBundlePayloadPure(parsed) {
    const rawContracts = Array.isArray(parsed == null ? void 0 : parsed.contracts) ? parsed.contracts : [];
    const rawLogs = Array.isArray(parsed == null ? void 0 : parsed.execution_logs) ? parsed.execution_logs : Array.isArray(parsed == null ? void 0 : parsed.logs) ? parsed.logs : [];
    const contracts = rawContracts.map(normalizeContractRecordPure).filter((c) => c !== null);
    const executionLogs = rawLogs.map(normalizeExecutionLogRecordPure).filter((l) => l !== null);
    const archiveSummary = (parsed == null ? void 0 : parsed.archive_summary) && typeof parsed.archive_summary === "object" ? sanitizeJsonValuePure(parsed.archive_summary) : void 0;
    return {
      version: typeof (parsed == null ? void 0 : parsed.version) === "number" ? parsed.version : ATLAS_BUNDLE_VERSION,
      updated_at: typeof (parsed == null ? void 0 : parsed.updated_at) === "string" && parsed.updated_at ? parsed.updated_at : (/* @__PURE__ */ new Date()).toISOString(),
      ...typeof (parsed == null ? void 0 : parsed.client_salt) === "string" && parsed.client_salt.trim() ? { client_salt: parsed.client_salt.trim() } : {},
      contracts,
      execution_logs: executionLogs,
      ...archiveSummary ? { archive_summary: archiveSummary } : {}
    };
  }
  function parseJsonTextSafe(rawText, sanitize = true) {
    if (!rawText || !rawText.trim()) {
      return null;
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      throw new WorkerCryptoError(
        "JSON_PARSE_ERROR",
        err instanceof Error ? `JSON parse failed: ${err.message}` : "Invalid JSON payload."
      );
    }
    return sanitize ? sanitizeJsonValuePure(parsed) : parsed;
  }
  async function decryptEnvelopeBytesWithKey(envelope, key) {
    const { subtle } = getSubtleProvider();
    const ivBytes = base64ToBytes(envelope.iv);
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    let plainBuffer;
    try {
      plainBuffer = await subtle.decrypt(
        { name: "AES-GCM", iv: toArrayBuffer(ivBytes) },
        key,
        toArrayBuffer(cipherBytes)
      );
    } catch {
      throw new WorkerCryptoError(
        "E2EE_INVALID_PIN",
        "E2EE_INVALID_PIN: Decryption failed due to invalid key or tampered ciphertext.",
        envelope.client_salt
      );
    }
    const parsed = await decodeAndParseDecryptedBytes(plainBuffer, envelope.compression);
    if (isAtlasDatabaseBundleObject(parsed)) {
      return normalizeBundlePayloadPure(parsed);
    }
    return parsed;
  }
  async function generateDekAndRecoveryWrap(params, options) {
    const cryptoProvider = getSubtleProvider();
    const rawDekBytes = new Uint8Array(32);
    cryptoProvider.getRandomValues(rawDekBytes);
    try {
      const dekKey = await importRawAesGcmKey(rawDekBytes);
      const recoveryKek = await derivePbkdf2AesKey(
        params.recoverySecret,
        "ATLAS_E2EE_RECOVERY",
        params.clientSalt,
        params.iterations,
        options
      );
      const wrappedDekRecovery = await wrapDekBytesWithKek(rawDekBytes, recoveryKek);
      if (!params.pin) {
        return { dekKey, recoveryKek, wrappedDekRecovery };
      }
      const pinKek = await derivePbkdf2AesKey(
        params.pin,
        "ATLAS_E2EE_KEY",
        params.clientSalt,
        params.iterations,
        options
      );
      const verifier = await computePinVerifierHex(
        params.pin,
        params.clientSalt,
        params.iterations,
        options
      );
      const wrappedDekPin = await wrapDekBytesWithKek(rawDekBytes, pinKek);
      return {
        dekKey,
        recoveryKek,
        wrappedDekRecovery,
        pinKek,
        verifier,
        wrappedDekPin
      };
    } finally {
      rawDekBytes.fill(0);
    }
  }
  async function executeCryptoTask(task, options) {
    switch (task.type) {
      case "EVALUATE_ROLLOVER_AUDIT": {
        return executeRolloverAuditTask(task.auditInput);
      }
      case "REBUILD_MERKLE_INCREMENTAL": {
        return rebuildMerkleIncrementalPure(task.merkleInput);
      }
      case "DERIVE_KEK_AND_VERIFIER": {
        const kek = await derivePbkdf2AesKey(
          task.pin,
          "ATLAS_E2EE_KEY",
          task.clientSalt,
          task.iterations,
          options
        );
        const verifier = task.includeVerifier ? await computePinVerifierHex(task.pin, task.clientSalt, task.iterations, options) : void 0;
        return { kek, verifier };
      }
      case "DERIVE_RECOVERY_KEK": {
        const recoveryKek = await derivePbkdf2AesKey(
          task.recoverySecret,
          "ATLAS_E2EE_RECOVERY",
          task.clientSalt,
          task.iterations,
          options
        );
        return { recoveryKek };
      }
      case "COMPUTE_PIN_VERIFIER": {
        return computePinVerifierHex(task.pin, task.clientSalt, task.iterations, options);
      }
      case "HASH_L1_PIN_PBKDF2": {
        return computeL1PinPbkdf2Hash(task.pin, task.salt, task.iterations, options);
      }
      case "VERIFY_L1_PIN_PBKDF2": {
        const candidate = await computeL1PinPbkdf2Hash(
          task.pin,
          task.salt,
          task.iterations,
          options
        );
        return constantTimeEqualStrings(candidate, task.storedHash.trim().toLowerCase());
      }
      case "SETUP_PIN_AND_RECOVERY_WRAPS": {
        return generateDekAndRecoveryWrap(
          {
            pin: task.pin,
            recoverySecret: task.recoverySecret,
            clientSalt: task.clientSalt,
            iterations: task.iterations
          },
          options
        );
      }
      case "SETUP_RECOVERY_ONLY_WRAP": {
        return generateDekAndRecoveryWrap(
          {
            recoverySecret: task.recoverySecret,
            clientSalt: task.clientSalt,
            iterations: task.iterations
          },
          options
        );
      }
      case "ROTATE_E2EE_PIN_ONLY": {
        const { subtle } = getSubtleProvider();
        const unwrapKek = task.recoveryKek ? task.recoveryKek : await derivePbkdf2AesKey(
          (task.currentPin || "").trim(),
          "ATLAS_E2EE_KEY",
          task.clientSalt,
          task.iterations,
          options
        );
        let plainBuffer;
        try {
          plainBuffer = await subtle.decrypt(
            { name: "AES-GCM", iv: toArrayBuffer(base64ToBytes(task.wrappedDek.iv)) },
            unwrapKek,
            toArrayBuffer(base64ToBytes(task.wrappedDek.ciphertext))
          );
        } catch {
          throw new WorkerCryptoError(
            task.recoveryKek ? "E2EE_INVALID_RECOVERY_KEY" : "E2EE_INVALID_PIN",
            task.recoveryKek ? "E2EE_INVALID_RECOVERY_KEY: Recovery key cannot unwrap DEK." : "E2EE_INVALID_PIN: Current PIN cannot unwrap DEK for rotation.",
            task.clientSalt
          );
        }
        const rawDekBytes = new Uint8Array(plainBuffer);
        try {
          const dekKey = await importRawAesGcmKey(rawDekBytes);
          const cleanNewPin = task.newPin.trim();
          const pinKek = await derivePbkdf2AesKey(
            cleanNewPin,
            "ATLAS_E2EE_KEY",
            task.clientSalt,
            task.iterations,
            options
          );
          const verifier = await computePinVerifierHex(
            cleanNewPin,
            task.clientSalt,
            task.iterations,
            options
          );
          const wrappedDekPin = await wrapDekBytesWithKek(rawDekBytes, pinKek);
          return { dekKey, pinKek, verifier, wrappedDekPin };
        } finally {
          rawDekBytes.fill(0);
        }
      }
      case "ENCRYPT_BUNDLE": {
        const { iv, ciphertext, compression } = await encryptPlaintextJsonWithKey(
          task.payloadJson,
          task.key,
          { compressGzip: task.compressGzip }
        );
        const envelope = {
          format: E2EE_FORMAT_VERSION,
          version: task.version,
          algorithm: E2EE_ALGORITHM,
          kdf: E2EE_KDF,
          iterations: E2EE_PBKDF2_ITERATIONS,
          client_salt: task.clientSalt.trim(),
          iv,
          ciphertext,
          ...compression ? { compression } : {},
          ...task.wrappedDekPin ? { wrapped_dek_pin: task.wrappedDekPin } : {},
          ...task.wrappedDekRecovery ? { wrapped_dek_recovery: task.wrappedDekRecovery } : {},
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        };
        return envelope;
      }
      case "DECRYPT_BUNDLE": {
        return decryptEnvelopeBytesWithKey(task.envelope, task.key);
      }
      case "UNWRAP_DEK_AND_DECRYPT": {
        let dekKey;
        try {
          dekKey = await unwrapDekWithKek(task.wrappedDek, task.kek);
        } catch {
          if (task.errorKind === "recovery") {
            throw new WorkerCryptoError(
              "E2EE_INVALID_RECOVERY_KEY",
              "E2EE_INVALID_RECOVERY_KEY: Recovery phrase does not match this encrypted file.",
              task.envelope.client_salt
            );
          }
          throw new WorkerCryptoError(
            "E2EE_INVALID_PIN",
            "E2EE_INVALID_PIN: Invalid decryption PIN.",
            task.envelope.client_salt
          );
        }
        const payload = await decryptEnvelopeBytesWithKey(task.envelope, dekKey);
        return { dekKey, payload };
      }
      case "ENCRYPT_LOCAL_EMERGENCY": {
        const localKey = await derivePbkdf2AesKey(
          task.clientSalt.trim(),
          "ATLAS_LOCAL_EMERGENCY_BACKUP",
          task.clientSalt,
          task.iterations,
          options
        );
        const { iv, ciphertext, compression } = await encryptPlaintextJsonWithKey(
          task.payloadJson,
          localKey,
          { compressGzip: task.compressGzip !== false }
        );
        const envelope = {
          format: E2EE_LOCAL_EMERGENCY_FORMAT,
          version: ATLAS_BUNDLE_VERSION,
          algorithm: E2EE_ALGORITHM,
          kdf: E2EE_KDF,
          iterations: E2EE_PBKDF2_ITERATIONS,
          client_salt: task.clientSalt.trim(),
          iv,
          ciphertext,
          ...compression ? { compression } : {},
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        };
        return envelope;
      }
      case "DECRYPT_LOCAL_EMERGENCY": {
        const localKey = await derivePbkdf2AesKey(
          task.envelope.client_salt.trim(),
          "ATLAS_LOCAL_EMERGENCY_BACKUP",
          task.envelope.client_salt,
          task.envelope.iterations || E2EE_PBKDF2_ITERATIONS,
          options
        );
        const { subtle } = getSubtleProvider();
        const ivBytes = base64ToBytes(task.envelope.iv);
        const cipherBytes = base64ToBytes(task.envelope.ciphertext);
        const plainBuffer = await subtle.decrypt(
          { name: "AES-GCM", iv: toArrayBuffer(ivBytes) },
          localKey,
          toArrayBuffer(cipherBytes)
        );
        const parsed = await decodeAndParseDecryptedBytes(plainBuffer, task.envelope.compression);
        if (isAtlasDatabaseBundleObject(parsed)) {
          return normalizeBundlePayloadPure(parsed);
        }
        return parsed;
      }
      case "PARSE_JSON_TEXT": {
        return parseJsonTextSafe(task.rawText, task.sanitize !== false);
      }
      case "PARSE_AND_NORMALIZE_BUNDLE": {
        const parsed = typeof task.rawText === "string" ? parseJsonTextSafe(task.rawText, true) : sanitizeJsonValuePure(task.payload);
        if (parsed === null || parsed === void 0) {
          return { kind: "empty" };
        }
        if (isEncryptedEnvelopeShape(parsed)) {
          return { kind: "encrypted_envelope", envelope: parsed };
        }
        return {
          kind: "bundle",
          payload: normalizeBundlePayloadPure(parsed)
        };
      }
      case "COMPRESS_DELTA_LEDGER": {
        return compressDeltaLedgerPayload(task.ledger);
      }
      case "DECOMPRESS_DELTA_LEDGER": {
        const parsed = typeof task.rawText === "string" ? parseJsonTextSafe(task.rawText, true) : sanitizeJsonValuePure(task.payload);
        if (parsed === null || parsed === void 0) {
          return { kind: "empty" };
        }
        if (isEncryptedEnvelopeShape(parsed)) {
          return { kind: "encrypted_envelope", envelope: parsed };
        }
        if (isCompressedDeltaLedgerWire(parsed)) {
          const decompressed = await decompressDeltaLedgerPayload(parsed);
          return { kind: "ledger", ledger: sanitizeJsonValuePure(decompressed) };
        }
        return { kind: "ledger", ledger: parsed };
      }
      case "COMPUTE_ANALYTICS_METRICS": {
        return computeAnalyticsMetricsPure(task.analyticsInput);
      }
    }
  }
  self.onmessage = async (event) => {
    const { id, task } = event.data;
    try {
      const result = await executeCryptoTask(task);
      const response = { id, ok: true, result };
      self.postMessage(response);
    } catch (err) {
      const response = {
        id,
        ok: false,
        errorCode: err instanceof WorkerCryptoError ? err.code : void 0,
        errorClientSalt: err instanceof WorkerCryptoError ? err.clientSalt : void 0,
        errorMessage: err instanceof Error ? err.message : String(err || "Crypto worker failure")
      };
      self.postMessage(response);
    }
  };
})();
