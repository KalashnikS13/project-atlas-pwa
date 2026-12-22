/**
 * Service Worker for Project Atlas PWA (v32)
 * - Cache namespaces: `atlas-static-v34`, `atlas-api-v6`, `atlas-meta-v1`
 * - Controlled updates via `SKIP_WAITING` + UpdateToast UI
 * - Network-First Navigation (`./index.html`) with 2500ms AbortController timeout ("lie-fi" protection) + Cache-First Static Assets
 * - Dedicated routing for standalone `./privacy.html` (never substituted with `./index.html`)
 * - Bypass for Google OAuth endpoints (`AUTH_BYPASS_HOSTS`) and non-GET mutations
 * - Chromium Background Sync (`sync-offline-mutations`)
 * - Web Periodic Background Sync (`atlas-business-day-audit`) backed by `AtlasOfflineDB` (Dexie v9 / native IDB v90)
 * - Push Notification & notification click focus handling
 */

const STATIC_CACHE_NAME = 'atlas-static-v34';
const API_CACHE_NAME = 'atlas-api-v6';
const META_CACHE_NAME = 'atlas-meta-v1';

const NAVIGATION_NETWORK_TIMEOUT_MS = 2500;

const ATLAS_IDB_NAME = 'AtlasOfflineDB';
const ATLAS_IDB_SCHEMA_VERSION = 9; // Dexie v9 stores native IDB version = 90

const SW_CONFIG_REQUEST = '/__atlas_sw_config__';
const SW_AUDIT_STATE_REQUEST = '/__atlas_periodic_audit__';

const resolveScopedUrl = (relativePath) => new URL(relativePath, self.registration.scope).href;

const STATIC_ASSETS = [
  './',
  './index.html',
  './theme-init.js',
  './dev-sw-cleanup.js',
  './privacy.html',
  './privacy-policy.js',
  './manifest.json',
  './manifest.json?v=12',
  './logo.png',
  './logo.svg',
  './icon.svg',
  './icon.svg?v=12',
  './apple-touch-icon.png',
  './apple-touch-icon.png?v=12',
  './pwa-192x192.png',
  './pwa-192x192.png?v=12',
  './pwa-512x512.png',
  './pwa-512x512.png?v=12'
];

// Populated automatically by Vite build (`atlasSwPrecachePlugin`) with hashed `./assets/*.js`, `./assets/*.css` & `./assets/*.woff2` font bundles
const GENERATED_BUILD_ASSETS = [
  "./apple-touch-icon.png",
  "./assets/AtlasManifestModal-B4e4A8Nt.js",
  "./assets/BackupSelfTestModal-BfdnJOxP.js",
  "./assets/CrdtConflictLogModal-MeTgYl02.js",
  "./assets/CrisisFreezeModal-k4DsESor.js",
  "./assets/E2EEUnlockModal-CBZKU6Tx.js",
  "./assets/ExperimentRenewalModal-CJ3nPHgt.js",
  "./assets/HelpModal-BnzS1-jg.js",
  "./assets/ImportDataWizardModal-D8WxMOFf.js",
  "./assets/PinModal-ZWxViwsE.js",
  "./assets/PrintableContractActModal-CKhBpmkf.js",
  "./assets/PrivacyPolicyModal-BuOe9aIb.js",
  "./assets/PwaShortcutUpdateModal-DLuUBz8P.js",
  "./assets/QuickInsightModal-CGB6vc6a.js",
  "./assets/RecoveryMnemonicSheetModal-CoHPCZtq.js",
  "./assets/RecoveryRestoreModal-PTCrC5q-.js",
  "./assets/SupplementaryAgreementModal-Di2a2scn.js",
  "./assets/SupportModal-DYjSXUD7.js",
  "./assets/aistudio/_________________1__26d2c763.jpg",
  "./assets/aistudio/apple-touch-icon_2af2d171.png",
  "./assets/aistudio/insights_catalog_71d77add.json",
  "./assets/aistudio/pwa-192x192_9e3f2dd3.png",
  "./assets/aistudio/pwa-512x512_32cf502e.png",
  "./assets/crypto.worker-CO7tvn-v.js",
  "./assets/index-BvSsJQUj.css",
  "./assets/index-Dyxo1UcI.js",
  "./assets/index.es-XvoSiUFP.js",
  "./assets/jetbrains-mono-cyrillic-Buze_B52.woff2",
  "./assets/jetbrains-mono-greek-D3oMJlXt.woff2",
  "./assets/jetbrains-mono-latin-6fWv1k7M.woff2",
  "./assets/jetbrains-mono-latin-ext-DIC32ArD.woff2",
  "./assets/jetbrains-mono-vietnamese-BehTv68k.woff2",
  "./assets/plus-jakarta-sans-latin-eXO_dkmS.woff2",
  "./assets/plus-jakarta-sans-latin-ext-DmpS2jIq.woff2",
  "./assets/plus-jakarta-sans-vietnamese-qRpaaN48.woff2",
  "./assets/purify.es-BKvm9NlY.js",
  "./dev-sw-cleanup.js",
  "./icon.svg",
  "./index.html",
  "./insights_catalog.json",
  "./logo.png",
  "./logo.svg",
  "./manifest.json",
  "./privacy-policy.js",
  "./privacy.html",
  "./pwa-192x192.png",
  "./pwa-512x512.png",
  "./theme-init.js"
];

const MAX_API_ENTRIES = 50;
const MAX_STATIC_ENTRIES = 200;
const MAX_OPAQUE_ENTRIES = 15;

const AUTH_BYPASS_HOSTS = [
  'accounts.google.com',
  'apis.google.com',
  'oauth2.googleapis.com'
];

const EMPTY_ROLLOVER_SUMMARY = Object.freeze({
  activeCount: 0,
  missedYesterdayCount: 0,
  pendingTodayCount: 0
});

// ----------------------------------------------------------------------------
// 1. Lifecycle Management (Controlled Updates & Guaranteed Precaching)
// ----------------------------------------------------------------------------

function extractShellAssetUrls(htmlText) {
  if (!htmlText || typeof htmlText !== 'string') return [];
  const urls = new Set();
  const attrRegex = /(?:src|href)=["']([^"']+)["']/gi;
  let match;
  while ((match = attrRegex.exec(htmlText)) !== null) {
    const raw = (match[1] || '').trim();
    if (!raw || raw.startsWith('#') || raw.startsWith('data:') || raw.startsWith('javascript:')) {
      continue;
    }
    try {
      const resolved = new URL(raw, self.registration.scope);
      if (
        resolved.origin === self.location.origin &&
        !resolved.pathname.toLowerCase().endsWith('.zip') &&
        /\.(js|mjs|css|json|svg|png|jpg|jpeg|webp|woff2|woff)$/i.test(resolved.pathname)
      ) {
        urls.add(resolved.href);
      }
    } catch {
      // Ignore malformed URL attributes
    }
  }
  return Array.from(urls);
}

async function precacheStaticBundle() {
  const cache = await caches.open(STATIC_CACHE_NAME);
  const candidateUrls = new Set(
    [...STATIC_ASSETS, ...GENERATED_BUILD_ASSETS].map((asset) => resolveScopedUrl(asset))
  );

  // Discover any local JS/CSS bundles referenced by index.html if build list is empty (e.g. dev mode)
  try {
    const indexUrl = resolveScopedUrl('./index.html');
    const indexResponse = await fetch(new Request(indexUrl, { cache: 'reload' }));
    if (indexResponse && indexResponse.ok) {
      const htmlClone = indexResponse.clone();
      await cache.put(indexUrl, indexResponse);
      const htmlText = await htmlClone.text();
      for (const discoveredUrl of extractShellAssetUrls(htmlText)) {
        candidateUrls.add(discoveredUrl);
      }
    }
  } catch {
    // Offline during SW install attempt; rely on existing/remaining precache entries
  }

  const criticalSet = new Set([
    resolveScopedUrl('./'),
    resolveScopedUrl('./index.html'),
    resolveScopedUrl('./theme-init.js'),
    resolveScopedUrl('./dev-sw-cleanup.js'),
    resolveScopedUrl('./privacy.html'),
    resolveScopedUrl('./privacy-policy.js'),
    resolveScopedUrl('./manifest.json'),
    resolveScopedUrl('./manifest.json?v=12'),
    ...GENERATED_BUILD_ASSETS.map((asset) => resolveScopedUrl(asset))
  ]);

  await Promise.all(
    Array.from(candidateUrls).map(async (url) => {
      try {
        const req = new Request(url, { cache: 'reload' });
        const response = await fetch(req);
        if (response && (response.ok || response.status === 0)) {
          await cache.put(url, response);
        }
      } catch (err) {
        if (criticalSet.has(url)) {
          console.warn('[SW v24] Critical precache warning for', url, err);
        }
      }
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheStaticBundle());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (name) =>
                name === 'atlas-static-v33' ||
                name === 'atlas-static-v32' ||
                name === 'atlas-static-v31' ||
                name === 'atlas-static-v30' ||
                name === 'atlas-static-v29' ||
                name === 'atlas-static-v28' ||
                name === 'atlas-static-v27' ||
                name === 'atlas-static-v26' ||
                name === 'atlas-static-v25' ||
                name === 'atlas-static-v24' ||
                name === 'atlas-static-v23' ||
                name === 'atlas-static-v22' ||
                name === 'atlas-static-v21' ||
                name === 'atlas-static-v20' ||
                name === 'atlas-static-v19' ||
                name === 'atlas-static-v18' ||
                name === 'atlas-static-v17' ||
                name === 'atlas-static-v16' ||
                name === 'atlas-static-v15' ||
                name === 'atlas-static-v14' ||
                name === 'atlas-static-v13' ||
                (name !== STATIC_CACHE_NAME &&
                  name !== API_CACHE_NAME &&
                  name !== META_CACHE_NAME)
            )
            .map((name) => caches.delete(name))
        )
      )
      .then(async () => {
        try {
          const cache = await caches.open(STATIC_CACHE_NAME);
          const keys = await cache.keys();
          await Promise.all(
            keys
              .filter((req) => {
                const p = new URL(req.url).pathname;
                return (
                  p.startsWith('/src/') ||
                  p.startsWith('/node_modules/') ||
                  p.startsWith('/@vite/') ||
                  p.startsWith('/@fs/') ||
                  p === '/@react-refresh'
                );
              })
              .map((req) => cache.delete(req))
          );
        } catch {
          // Ignore cache cleanup errors
        }
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') return;

  if (event.data.type === 'SKIP_WAITING') {
    const skipResult = self.skipWaiting();
    if (typeof event.waitUntil === 'function' && skipResult && typeof skipResult.then === 'function') {
      event.waitUntil(skipResult);
    }
    return;
  }

  if (event.data.type === 'ATLAS_SYNC_CONFIG') {
    const dayOffset = Number(event.data.dayOffset);
    const networkTimeOffset = Number(event.data.networkTimeOffset);
    event.waitUntil(
      persistSwConfig({
        dayOffset: Number.isFinite(dayOffset) ? dayOffset : 4,
        networkTimeOffset: Number.isFinite(networkTimeOffset) ? networkTimeOffset : 0,
        updatedAt: new Date().toISOString()
      })
    );
    return;
  }

  if (event.data.type === 'RUN_PERIODIC_BUSINESS_DAY_AUDIT') {
    event.waitUntil(runPeriodicBusinessDayAudit());
  }
});

// ----------------------------------------------------------------------------
// 2. Meta Storage, Time Calibration & AtlasOfflineDB Rollover Inspection
// ----------------------------------------------------------------------------

async function persistSwConfig(config) {
  try {
    const cache = await caches.open(META_CACHE_NAME);
    await cache.put(
      SW_CONFIG_REQUEST,
      new Response(JSON.stringify(config), {
        headers: { 'Content-Type': 'application/json' }
      })
    );
  } catch (err) {
    console.warn('[SW v6] Failed to persist runtime config:', err);
  }
}

async function readSwConfig() {
  try {
    const cache = await caches.open(META_CACHE_NAME);
    const res = await cache.match(SW_CONFIG_REQUEST);
    if (!res) {
      return { dayOffset: 4, networkTimeOffset: 0 };
    }
    const parsed = await res.json();
    return {
      dayOffset: Number.isFinite(Number(parsed.dayOffset)) ? Number(parsed.dayOffset) : 4,
      networkTimeOffset: Number.isFinite(Number(parsed.networkTimeOffset))
        ? Number(parsed.networkTimeOffset)
        : 0
    };
  } catch {
    return { dayOffset: 4, networkTimeOffset: 0 };
  }
}

async function readLastPeriodicAuditState() {
  try {
    const cache = await caches.open(META_CACHE_NAME);
    const res = await cache.match(SW_AUDIT_STATE_REQUEST);
    return res ? await res.json() : null;
  } catch {
    return null;
  }
}

async function writeLastPeriodicAuditState(state) {
  try {
    const cache = await caches.open(META_CACHE_NAME);
    await cache.put(
      SW_AUDIT_STATE_REQUEST,
      new Response(JSON.stringify(state), {
        headers: { 'Content-Type': 'application/json' }
      })
    );
  } catch {
    // Non-fatal
  }
}

async function probeHttpUtcOffset(fallbackOffsetMs) {
  try {
    const started = Date.now();
    const res = await fetch(resolveScopedUrl('./manifest.json'), {
      method: 'HEAD',
      cache: 'no-store'
    });
    const ended = Date.now();
    const dateHeader = res.headers.get('Date');
    if (dateHeader) {
      const serverUtcMs = Date.parse(dateHeader);
      if (Number.isFinite(serverUtcMs) && serverUtcMs > 1700000000000) {
        const midpoint = started + Math.round((ended - started) / 2);
        return Math.round(serverUtcMs - midpoint);
      }
    }
  } catch {
    // Offline or restricted; retain stored offset
  }
  return fallbackOffsetMs;
}

function normalizeDatePure(rawDate) {
  if (!rawDate) return '';
  const clean = String(rawDate).replace(/^'/, '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
    return clean.slice(0, 10);
  }
  if (clean.includes('.')) {
    const parts = clean.split('.');
    if (parts.length === 3 && parts[2].length >= 4) {
      const year = parts[2].slice(0, 4);
      return `${year}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }
  if (clean.includes('/')) {
    const parts = clean.split('/');
    if (parts.length === 3 && parts[2].length >= 4) {
      const year = parts[2].slice(0, 4);
      return `${year}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
    }
  }
  return clean.slice(0, 10);
}

function computeBusinessDateString(dayOffsetHours, ntpOffsetMs) {
  const adjustedNowMs = Date.now() + (Number(ntpOffsetMs) || 0);
  const offsetHours = Number.isFinite(Number(dayOffsetHours)) ? Number(dayOffsetHours) : 4;
  const shifted = new Date(adjustedNowMs - offsetHours * 3600000);
  const yyyy = shifted.getFullYear();
  const mm = String(shifted.getMonth() + 1).padStart(2, '0');
  const dd = String(shifted.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function shiftIsoDate(dateStr, deltaDays) {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return dateStr;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

async function resolveExistingAtlasDbVersion() {
  if (typeof indexedDB === 'undefined') return null;

  if (typeof indexedDB.databases === 'function') {
    try {
      const dbs = await indexedDB.databases();
      const match = Array.isArray(dbs)
        ? dbs.find((entry) => entry && entry.name === ATLAS_IDB_NAME)
        : null;
      if (!match || !match.version) {
        return false; // Database does not exist yet; do not create an empty placeholder
      }
      const existingVersion = Number(match.version) || 0;
      const expectedNativeVersion = ATLAS_IDB_SCHEMA_VERSION * 10; // Dexie v9 -> 90
      return existingVersion > 0 && existingVersion < expectedNativeVersion
        ? existingVersion
        : Math.max(expectedNativeVersion, existingVersion);
    } catch {
      return undefined; // Fall through to safe open without explicit version
    }
  }

  return undefined;
}

async function inspectIndexedDbRollover(businessDate) {
  if (typeof indexedDB === 'undefined') {
    return { ...EMPTY_ROLLOVER_SUMMARY };
  }

  const resolvedVersion = await resolveExistingAtlasDbVersion();
  if (resolvedVersion === false) {
    return { ...EMPTY_ROLLOVER_SUMMARY };
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };

    let request;
    try {
      request =
        typeof resolvedVersion === 'number' && resolvedVersion > 0
          ? indexedDB.open(ATLAS_IDB_NAME, resolvedVersion)
          : indexedDB.open(ATLAS_IDB_NAME);
    } catch {
      finish({ ...EMPTY_ROLLOVER_SUMMARY });
      return;
    }

    // Strictly abort any accidental DB creation or schema upgrade from inside Service Worker
    request.onupgradeneeded = () => {
      if (request.transaction) {
        try {
          request.transaction.abort();
        } catch {
          // Ignore abort failure
        }
      }
    };

    request.onerror = () => {
      finish({ ...EMPTY_ROLLOVER_SUMMARY });
    };

    request.onblocked = () => {
      finish({ ...EMPTY_ROLLOVER_SUMMARY });
    };

    request.onsuccess = () => {
      const db = request.result;
      try {
        // Dexie v9 (`AtlasOfflineDB` native v90) uses `contracts` & `execution_logs`; keep alias fallback
        const contractsStoreName = db.objectStoreNames.contains('contracts')
          ? 'contracts'
          : db.objectStoreNames.contains('agreements')
          ? 'agreements'
          : null;
        const logsStoreName = db.objectStoreNames.contains('execution_logs')
          ? 'execution_logs'
          : db.objectStoreNames.contains('logs')
          ? 'logs'
          : null;

        if (!contractsStoreName || !logsStoreName) {
          db.close();
          finish({ ...EMPTY_ROLLOVER_SUMMARY });
          return;
        }

        const tx = db.transaction([contractsStoreName, logsStoreName], 'readonly');
        const contractsReq = tx.objectStore(contractsStoreName).getAll();
        const logsReq = tx.objectStore(logsStoreName).getAll();

        const resolveEffectiveScheduleForDatePure = (contract, targetDateStr) => {
          let activeCadence = contract && contract.cadence ? contract.cadence : 'daily';
          let activeAnchor = contract && contract.anchorDate ? contract.anchorDate : '';

          if (contract && Array.isArray(contract.amendments) && contract.amendments.length > 0) {
            const cutoff = normalizeDatePure(targetDateStr);
            const sorted = contract.amendments
              .filter((a) => a && a.changesText && String(a.changesText).trim().length > 0)
              .slice()
              .sort((a, b) => {
                const aEff = normalizeDatePure(a.effectiveDate || a.date);
                const bEff = normalizeDatePure(b.effectiveDate || b.date);
                const effDiff = aEff.localeCompare(bEff);
                if (effDiff !== 0) return effDiff;
                const dDiff = normalizeDatePure(a.date).localeCompare(normalizeDatePure(b.date));
                if (dDiff !== 0) return dDiff;
                return String(a.created_at || a.date).localeCompare(String(b.created_at || b.date));
              });

            for (const am of sorted) {
              const eff = normalizeDatePure(am.effectiveDate || am.date);
              if (!eff || (cutoff && eff > cutoff)) continue;
              const nv = am.newValues || {};
              if (nv.cadence) {
                const nextCadence = nv.cadence;
                const explicitAnchor =
                  typeof nv.anchorDate === 'string' && nv.anchorDate.trim()
                    ? normalizeDatePure(nv.anchorDate.trim())
                    : '';
                if (/^\d{4}-\d{2}-\d{2}$/.test(explicitAnchor)) {
                  activeAnchor = explicitAnchor;
                } else if (nextCadence !== activeCadence) {
                  activeAnchor = eff;
                }
                activeCadence = nextCadence;
              } else if (typeof nv.anchorDate === 'string' && nv.anchorDate.trim()) {
                const cleanAnchor = normalizeDatePure(nv.anchorDate.trim());
                if (/^\d{4}-\d{2}-\d{2}$/.test(cleanAnchor)) {
                  activeAnchor = cleanAnchor;
                }
              }
            }
          }

          return {
            cadence: activeCadence,
            anchorDate: activeAnchor || (contract && contract.created_at) || ''
          };
        };

        const isContractScheduledForDatePure = (contract, targetDateStr) => {
          const schedule = resolveEffectiveScheduleForDatePure(contract, targetDateStr);
          const cadence = schedule.cadence || 'daily';
          const targetNorm = normalizeDatePure(targetDateStr);
          const anchorNorm = normalizeDatePure(schedule.anchorDate);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(targetNorm)) return false;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(anchorNorm)) return cadence === 'daily';
          const tParts = targetNorm.split('-').map(Number);
          const aParts = anchorNorm.split('-').map(Number);
          const tMs = Date.UTC(tParts[0], tParts[1] - 1, tParts[2]);
          const aMs = Date.UTC(aParts[0], aParts[1] - 1, aParts[2]);
          const diffDays = Math.floor((tMs - aMs) / 86400000);
          if (diffDays < 0) return false;
          if (cadence === 'every_2_days') return diffDays % 2 === 0;
          if (cadence === 'every_4_days') return diffDays % 4 === 0;
          if (cadence === 'weekly') return diffDays % 7 === 0;
          return true;
        };

        tx.oncomplete = () => {
          const contracts = Array.isArray(contractsReq.result) ? contractsReq.result : [];
          const logs = Array.isArray(logsReq.result) ? logsReq.result : [];
          const yesterdayStr = shiftIsoDate(businessDate, -1);

          const activeContracts = contracts.filter(
            (c) => c && c.status === 'Active' && c.contract_id
          );
          const logsByContractDate = new Set(
            logs
              .filter((l) => l && l.contract_id && l.date && l.status !== 'Insight')
              .map((l) => `${l.contract_id}::${normalizeDatePure(l.date)}`)
          );

          let missedYesterdayCount = 0;
          let pendingTodayCount = 0;

          for (const contract of activeContracts) {
            const createdDate = normalizeDatePure(contract.created_at || contract.anchorDate);
            if (
              isContractScheduledForDatePure(contract, businessDate) &&
              !logsByContractDate.has(`${contract.contract_id}::${businessDate}`)
            ) {
              pendingTodayCount += 1;
            }
            if (
              createdDate &&
              createdDate <= yesterdayStr &&
              isContractScheduledForDatePure(contract, yesterdayStr) &&
              !logsByContractDate.has(`${contract.contract_id}::${yesterdayStr}`)
            ) {
              missedYesterdayCount += 1;
            }
          }

          db.close();
          finish({
            activeCount: activeContracts.length,
            missedYesterdayCount,
            pendingTodayCount
          });
        };

        tx.onerror = () => {
          db.close();
          finish({ ...EMPTY_ROLLOVER_SUMMARY });
        };

        tx.onabort = () => {
          db.close();
          finish({ ...EMPTY_ROLLOVER_SUMMARY });
        };
      } catch {
        db.close();
        finish({ ...EMPTY_ROLLOVER_SUMMARY });
      }
    };
  });
}

async function runPeriodicBusinessDayAudit() {
  const cfg = await readSwConfig();
  const effectiveOffset = await probeHttpUtcOffset(cfg.networkTimeOffset);
  if (effectiveOffset !== cfg.networkTimeOffset) {
    await persistSwConfig({
      dayOffset: cfg.dayOffset,
      networkTimeOffset: effectiveOffset,
      updatedAt: new Date().toISOString()
    });
  }

  const businessDate = computeBusinessDateString(cfg.dayOffset, effectiveOffset);
  const auditSummary = await inspectIndexedDbRollover(businessDate);
  const prevAudit = await readLastPeriodicAuditState();

  const nextState = {
    businessDate,
    checkedAt: new Date().toISOString(),
    networkTimeOffset: effectiveOffset,
    ...auditSummary
  };
  await writeLastPeriodicAuditState(nextState);

  const clients = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  });

  if (clients.length > 0) {
    for (const client of clients) {
      client.postMessage({
        type: 'PERIODIC_BUSINESS_DAY_AUDIT',
        payload: nextState
      });
    }
    return;
  }

  // Trigger at most one background reminder per business date if permission is already granted
  if (
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted' &&
    auditSummary.missedYesterdayCount > 0 &&
    prevAudit?.notifiedBusinessDate !== businessDate
  ) {
    await writeLastPeriodicAuditState({
      ...nextState,
      notifiedBusinessDate: businessDate
    });
    await self.registration.showNotification('Project Atlas', {
      body: `Бізнес-день ${businessDate}: не зафіксовано вчорашній звіт (${auditSummary.missedYesterdayCount}). Відкрийте додаток.`,
      icon: resolveScopedUrl('./apple-touch-icon.png'),
      badge: resolveScopedUrl('./icon.svg'),
      tag: 'atlas-business-day-audit'
    });
  }
}

// ----------------------------------------------------------------------------
// 3. Cache Pruning Helpers
// ----------------------------------------------------------------------------

function isProtectedStaticUrl(urlString) {
  try {
    const u = new URL(urlString);
    if (u.origin !== self.location.origin) return false;
    return [...STATIC_ASSETS, ...GENERATED_BUILD_ASSETS].some(
      (asset) => resolveScopedUrl(asset) === urlString
    );
  } catch {
    return false;
  }
}

async function trimCache(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      let remainingToDelete = keys.length - maxItems;
      for (let i = 0; i < keys.length && remainingToDelete > 0; i++) {
        if (cacheName === STATIC_CACHE_NAME && isProtectedStaticUrl(keys[i].url)) {
          continue;
        }
        await cache.delete(keys[i]);
        remainingToDelete -= 1;
      }
    }
  } catch (err) {
    console.warn('[SW v14] trimCache warning:', err);
  }
}

// ----------------------------------------------------------------------------
// 4. Fetch Strategies (Network-First + 2.5s Timeout for Navigation; Cache-First Static)
// ----------------------------------------------------------------------------

async function getCachedAppShell() {
  const indexShellUrl = resolveScopedUrl('./index.html');
  const rootShellUrl = resolveScopedUrl('./');
  try {
    const staticCache = await caches.open(STATIC_CACHE_NAME);
    const cachedIndex = await staticCache.match(indexShellUrl, {
      ignoreSearch: true,
      ignoreVary: true
    });
    if (cachedIndex) return cachedIndex;
    const cachedRoot = await staticCache.match(rootShellUrl, {
      ignoreSearch: true,
      ignoreVary: true
    });
    if (cachedRoot) return cachedRoot;
  } catch {
    // Fallback to global cache match below
  }
  const anyIndex = await caches.match(indexShellUrl, { ignoreSearch: true, ignoreVary: true });
  if (anyIndex) return anyIndex;
  return caches.match(rootShellUrl, { ignoreSearch: true, ignoreVary: true });
}

async function matchStaticAssetFromCache(request) {
  try {
    const staticCache = await caches.open(STATIC_CACHE_NAME);
    const exactMatch = await staticCache.match(request);
    if (exactMatch) return exactMatch;
    const relaxedMatch = await staticCache.match(request, {
      ignoreSearch: true,
      ignoreVary: true
    });
    if (relaxedMatch) return relaxedMatch;
  } catch {
    // Fallback to global caches.match
  }
  const globalExact = await caches.match(request);
  if (globalExact) return globalExact;
  return caches.match(request, { ignoreSearch: true, ignoreVary: true });
}

async function handleNavigationNetworkFirst(event) {
  const indexShellUrl = resolveScopedUrl('./index.html');
  const isOffline =
    typeof self !== 'undefined' &&
    self.navigator &&
    self.navigator.onLine === false;

  if (isOffline) {
    return (await getCachedAppShell()) || Response.error();
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timeoutId = null;
  let timedOut = false;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      timedOut = true;
      if (controller) {
        try {
          controller.abort();
        } catch {
          // Ignore abort failures in constrained runtimes
        }
      }
      reject(new Error('NAVIGATION_NETWORK_TIMEOUT'));
    }, NAVIGATION_NETWORK_TIMEOUT_MS);
  });

  const fetchPromise = (
    controller
      ? fetch(event.request, { signal: controller.signal })
      : fetch(event.request)
  );
  // Prevent unhandled rejection if timeout settles Promise.race before fetch rejects
  fetchPromise.catch(() => undefined);

  try {
    const networkResponse = await Promise.race([fetchPromise, timeoutPromise]);
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }

    if (!timedOut && networkResponse && networkResponse.ok && networkResponse.status === 200) {
      const responseClone = networkResponse.clone();
      const cacheUpdatePromise = caches
        .open(STATIC_CACHE_NAME)
        .then((cache) => cache.put(indexShellUrl, responseClone))
        .catch(() => undefined);

      if (typeof event.waitUntil === 'function') {
        event.waitUntil(cacheUpdatePromise);
      } else {
        await cacheUpdatePromise;
      }
      return networkResponse;
    }

    if (networkResponse && networkResponse.type === 'opaqueredirect') {
      return networkResponse;
    }

    const cachedFallback = await getCachedAppShell();
    return cachedFallback || networkResponse || Response.error();
  } catch {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    return (await getCachedAppShell()) || Response.error();
  }
}

async function getCachedPrivacyPage() {
  const privacyUrl = resolveScopedUrl('./privacy.html');
  try {
    const staticCache = await caches.open(STATIC_CACHE_NAME);
    const cached = await staticCache.match(privacyUrl, {
      ignoreSearch: true,
      ignoreVary: true
    });
    if (cached) return cached;
  } catch {
    // Fallback to global caches.match
  }
  return caches.match(privacyUrl, { ignoreSearch: true, ignoreVary: true });
}

async function handlePrivacyPageRequest(event) {
  const privacyUrl = resolveScopedUrl('./privacy.html');
  const isOffline =
    typeof self !== 'undefined' &&
    self.navigator &&
    self.navigator.onLine === false;

  if (isOffline) {
    return (await getCachedPrivacyPage()) || Response.error();
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timeoutId = null;
  let timedOut = false;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      timedOut = true;
      if (controller) {
        try {
          controller.abort();
        } catch {
          // Ignore abort failures
        }
      }
      reject(new Error('PRIVACY_NETWORK_TIMEOUT'));
    }, NAVIGATION_NETWORK_TIMEOUT_MS);
  });

  const fetchPromise = (
    controller
      ? fetch(event.request, { signal: controller.signal })
      : fetch(event.request)
  );
  fetchPromise.catch(() => undefined);

  try {
    const networkResponse = await Promise.race([fetchPromise, timeoutPromise]);
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }

    if (!timedOut && networkResponse && networkResponse.ok && networkResponse.status === 200) {
      const responseClone = networkResponse.clone();
      const cacheUpdatePromise = caches
        .open(STATIC_CACHE_NAME)
        .then((cache) => cache.put(privacyUrl, responseClone))
        .catch(() => undefined);

      if (typeof event.waitUntil === 'function') {
        event.waitUntil(cacheUpdatePromise);
      } else {
        await cacheUpdatePromise;
      }
      return networkResponse;
    }

    return (await getCachedPrivacyPage()) || networkResponse || Response.error();
  } catch {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    return (await getCachedPrivacyPage()) || Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never intercept Google OAuth endpoints
  if (AUTH_BYPASS_HOSTS.some((host) => url.hostname.includes(host))) {
    return;
  }

  // Never intercept downloadable archive files (.zip)
  if (url.pathname.toLowerCase().endsWith('.zip')) {
    return;
  }

  // Never intercept or Cache-First Vite dev-server module transforms (/src/, /node_modules/, /@vite/)
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/src/') ||
      url.pathname.startsWith('/node_modules/') ||
      url.pathname.startsWith('/@vite/') ||
      url.pathname.startsWith('/@fs/') ||
      url.pathname === '/@react-refresh' ||
      url.searchParams.has('t') ||
      url.searchParams.has('import'))
  ) {
    return;
  }

  // Dedicated route for standalone Privacy Policy (`privacy.html`) — never fallback to `./index.html`
  if (url.origin === self.location.origin && url.pathname.endsWith('/privacy.html')) {
    event.respondWith(handlePrivacyPageRequest(event));
    return;
  }

  // A. SPA Navigation: Network-First with 2500ms AbortController timeout ("lie-fi" protection) -> offline `./index.html` fallback
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(handleNavigationNetworkFirst(event));
    return;
  }

  // B. Google Drive API READs: Network-First with bounded offline cache fallback
  if (url.hostname.includes('googleapis.com')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          const isValidStatus = networkResponse.status === 200 || networkResponse.status === 0;
          const isOpaque = networkResponse.type === 'opaque';
          if (isValidStatus) {
            const clone = networkResponse.clone();
            caches.open(API_CACHE_NAME).then(async (cache) => {
              await cache.put(event.request, clone);
              await trimCache(API_CACHE_NAME, isOpaque ? MAX_OPAQUE_ENTRIES : MAX_API_ENTRIES);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached = await caches.match(event.request, { ignoreVary: true });
          return (
            cached ||
            new Response(JSON.stringify({ error: 'OFFLINE' }), {
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            })
          );
        })
    );
    return;
  }

  // C. Static Assets & App Shell Bundles: Cache-First with Network Fallback (`atlas-static-v33`)
  event.respondWith(
    (async () => {
      const cachedResponse = await matchStaticAssetFromCache(event.request);
      if (cachedResponse) {
        return cachedResponse;
      }

      try {
        const networkResponse = await fetch(event.request);
        const isValidStatus = networkResponse.status === 200 || networkResponse.status === 0;
        if (networkResponse && isValidStatus) {
          const clone = networkResponse.clone();
          event.waitUntil(
            caches
              .open(STATIC_CACHE_NAME)
              .then(async (cache) => {
                await cache.put(event.request, clone);
                await trimCache(STATIC_CACHE_NAME, MAX_STATIC_ENTRIES);
              })
              .catch(() => undefined)
          );
        }
        return networkResponse;
      } catch {
        const fallback = await matchStaticAssetFromCache(event.request);
        return fallback || Response.error();
      }
    })()
  );
});

// ----------------------------------------------------------------------------
// 5. Background Sync, Periodic Background Sync & Push Notifications
// ----------------------------------------------------------------------------

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-offline-mutations') {
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
        for (const client of clients) {
          client.postMessage({ type: 'SYNC_OFFLINE_MUTATIONS' });
        }
      })
    );
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'atlas-business-day-audit') {
    event.waitUntil(runPeriodicBusinessDayAudit());
  }
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    if (event.data) data = event.data.json();
  } catch (err) {
    console.error('[SW v6] Push payload parse error:', err);
  }

  const title = data.title || 'Project Atlas';
  const options = {
    body: data.body || 'Системне сповіщення.',
    icon: resolveScopedUrl('./apple-touch-icon.png'),
    badge: resolveScopedUrl('./icon.svg'),
    tag: data.tag || 'atlas-system-notification'
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const scopeUrl = resolveScopedUrl('./');
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.startsWith(scopeUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(scopeUrl);
      }
    })
  );
});
