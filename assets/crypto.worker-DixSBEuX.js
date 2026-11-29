(function() {
  "use strict";
  const E2EE_FORMAT_VERSION = "ATLAS_E2EE_V1";
  const E2EE_LOCAL_EMERGENCY_FORMAT = "ATLAS_E2EE_LOCAL_V1";
  const E2EE_ALGORITHM = "AES-GCM-256";
  const E2EE_KDF = "PBKDF2-SHA256";
  const E2EE_PBKDF2_ITERATIONS = 15e4;
  const PBKDF2_FALLBACK_CHUNK_ITERATIONS = 15e3;
  const WORKER_MERKLE_SALT = "ATLAS_MERKLE_V4";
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
  function getYesterdayIsoDatePure(todayStr) {
    const cleanToday = normalizeDateStrPure(todayStr);
    const d = /* @__PURE__ */ new Date(`${cleanToday}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) {
      const fallback = new Date(Date.now() - 864e5);
      return fallback.toISOString().slice(0, 10);
    }
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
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
    const normalizedStatus = String(log.status).trim();
    const metricJson = canonicalizeMetricValuePure(log.metric_value);
    return `${WORKER_MERKLE_SALT}|${String(log.log_id || "").trim()}|${String(
      log.contract_id || ""
    ).trim()}|${normalizedDate}|${normalizedStatus}|${metricJson}`;
  }
  async function computeChainedLogHashPure(previousHash, log) {
    const prev = (previousHash || "").trim() || "GENESIS";
    return computeSha256Pure(`${prev}|${buildCanonicalLogPayloadPure(log)}`);
  }
  async function executeRolloverAuditTask(input) {
    var _a;
    const todayStr = normalizeDateStrPure(input.todayStr);
    const yesterdayStr = getYesterdayIsoDatePure(todayStr);
    const isFreezeActive = Boolean(input.isFreezeActive);
    const freezeStart = input.freezeStart ? normalizeDateStrPure(input.freezeStart) : null;
    const archiveCutoff = input.archiveCutoffDate ? normalizeDateStrPure(input.archiveCutoffDate) : null;
    const allLogs = [...input.logs];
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
      const createdDate = normalizeDateStrPure((contract.created_at || "").slice(0, 10));
      if (!createdDate || createdDate >= todayStr) continue;
      const effectiveStartDate = archiveCutoff && /^\d{4}-\d{2}-\d{2}$/.test(archiveCutoff) && archiveCutoff > createdDate ? archiveCutoff : createdDate;
      if (effectiveStartDate >= todayStr) continue;
      const contractLogs = allLogs.filter(
        (l) => l.contract_id === contract.contract_id && l.status !== "Insight"
      );
      const loggedDates = new Set(contractLogs.map((l) => normalizeDateStrPure(l.date)));
      const missingDates = [];
      const cur = /* @__PURE__ */ new Date(`${effectiveStartDate}T00:00:00Z`);
      const today = /* @__PURE__ */ new Date(`${todayStr}T00:00:00Z`);
      if (Number.isNaN(cur.getTime()) || Number.isNaN(today.getTime())) continue;
      while (cur < today) {
        const curStr = cur.toISOString().slice(0, 10);
        if (!loggedDates.has(curStr) && curStr !== todayStr) {
          missingDates.push(curStr);
        }
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
      if (missingDates.length === 0) continue;
      if (missingDates.length === 1 && missingDates[0] === yesterdayStr) {
        const coveredByFreeze = isFreezeActive && (!freezeStart || yesterdayStr >= freezeStart);
        if (!coveredByFreeze) {
          oneDayGraceMap[contract.contract_id] = yesterdayStr;
          continue;
        }
      }
      const breachedDatesForContract = [];
      for (const curStr of missingDates) {
        const logId = `LOG-AUTO-${contract.contract_id.slice(-4)}-${curStr.replace(/-/g, "")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        const coveredByFreeze = isFreezeActive && (!freezeStart || curStr >= freezeStart);
        const gapStatus = coveredByFreeze ? "Exempt" : "Breached";
        const gapNote = coveredByFreeze ? "Auto-entry: Crisis Freeze (Exempt)" : "Автоматичний запис пропуску (відсутність дій понад 2 дні)";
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
  async function encryptPlaintextJsonWithKey(payloadJson, key) {
    const cryptoProvider = getSubtleProvider();
    const plaintextBytes = new TextEncoder().encode(payloadJson);
    const iv = new Uint8Array(12);
    cryptoProvider.getRandomValues(iv);
    const cipherBuffer = await cryptoProvider.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      plaintextBytes
    );
    return {
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(cipherBuffer))
    };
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
    return JSON.parse(new TextDecoder().decode(plainBuffer));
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
      case "ENCRYPT_BUNDLE": {
        const { iv, ciphertext } = await encryptPlaintextJsonWithKey(task.payloadJson, task.key);
        const envelope = {
          format: E2EE_FORMAT_VERSION,
          version: task.version,
          algorithm: E2EE_ALGORITHM,
          kdf: E2EE_KDF,
          iterations: E2EE_PBKDF2_ITERATIONS,
          client_salt: task.clientSalt.trim(),
          iv,
          ciphertext,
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
        const { iv, ciphertext } = await encryptPlaintextJsonWithKey(task.payloadJson, localKey);
        const envelope = {
          format: E2EE_LOCAL_EMERGENCY_FORMAT,
          version: 3,
          algorithm: E2EE_ALGORITHM,
          kdf: E2EE_KDF,
          iterations: E2EE_PBKDF2_ITERATIONS,
          client_salt: task.clientSalt.trim(),
          iv,
          ciphertext,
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
        return JSON.parse(new TextDecoder().decode(plainBuffer));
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
