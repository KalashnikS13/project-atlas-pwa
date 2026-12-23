import { P as createLucideIcon, g as useI18n, r as reactExports, a3 as getL2TargetTotal, aJ as LogStatus, z as getOffsetDateString, aM as parseImportedFiniteNumber, i as reactDomExports, j as jsxRuntimeExports, U as Upload, aN as CalendarPlus, X, T as TriangleAlert, V as Trash2, af as Plus, W as Shield, aO as ArrowLeft, aP as ArrowRight, R as RefreshCw, C as Check, aQ as buildSignedLogsFromImport, aR as saveExecutionLogsToDexie, aS as syncExecutionLogsBatch, N as isAuthError, aT as sanitizeExternalHref, a4 as normalizeDateStr } from "./index-CCZG0LxD.js";
/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  [
    "path",
    { d: "M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1", key: "ezmyqa" }
  ],
  [
    "path",
    {
      d: "M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1",
      key: "e1hn23"
    }
  ]
];
const Braces = createLucideIcon("braces", __iconNode$2);
/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M8 13h2", key: "yr2amv" }],
  ["path", { d: "M14 13h2", key: "un5t4a" }],
  ["path", { d: "M8 17h2", key: "2yhykz" }],
  ["path", { d: "M14 17h2", key: "10kma7" }]
];
const FileSpreadsheet = createLucideIcon("file-spreadsheet", __iconNode$1);
/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18",
      key: "gugj83"
    }
  ]
];
const Table2 = createLucideIcon("table-2", __iconNode);
function splitCsvLine(line, delimiter) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}
const FUTURE_TEMPLATE_EMPTY_RE = /^(?:[-—–]+|0+(?:[.,]0+)?%?)$/;
const HEADER_KEYWORD_CELL_RE = /^(?:дата|date|day|день|timestamp|created(?:_at)?|вправа|exercise|activity|назва\s*вправи|статус|status|result|state|разом|total|сума|факт|ціль|план|норма|підхід[\s_#-]*\d*|сет[\s_#-]*\d*|set[\s_#-]*\d*|approach[\s_#-]*\d*|round[\s_#-]*\d*|metric(?:_actual|_target|_value)?|actual|target|plan|friction(?:_note)?|note|notes|comment|коментар|примітка|нотатка|%|відсоток)$/i;
function isHeaderRowCells(cells) {
  const nonEmpty = cells.map((c) => c.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return false;
  if (normalizeImportedDate(nonEmpty[0]) !== null) return false;
  if (HEADER_KEYWORD_CELL_RE.test(nonEmpty[0])) return true;
  const headerHits = nonEmpty.filter((c) => HEADER_KEYWORD_CELL_RE.test(c)).length;
  return headerHits >= 2 || nonEmpty.length === 1 && HEADER_KEYWORD_CELL_RE.test(nonEmpty[0]);
}
function isCellWithoutActualData(raw, treatZeroTemplateAsEmpty) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return true;
  if (treatZeroTemplateAsEmpty && FUTURE_TEMPLATE_EMPTY_RE.test(trimmed)) {
    return true;
  }
  return false;
}
function isRowWithoutActualExecutionData(row, columns, mapping, treatZeroTemplateAsEmpty) {
  if (columns.length <= 1) return false;
  const nonExecutionCols = new Set(
    [mapping.dateCol, mapping.exerciseCol, mapping.metricTargetCol].filter(Boolean)
  );
  const candidateCols = Array.from(
    /* @__PURE__ */ new Set([
      ...mapping.setCols || [],
      ...mapping.metricCol ? [mapping.metricCol] : [],
      ...mapping.statusCol ? [mapping.statusCol] : [],
      ...mapping.frictionCol ? [mapping.frictionCol] : [],
      ...columns.filter((c) => !nonExecutionCols.has(c))
    ])
  );
  if (candidateCols.length === 0) return true;
  return candidateCols.every(
    (col) => isCellWithoutActualData(row[col] ?? "", treatZeroTemplateAsEmpty)
  );
}
function parseCsvMatrix(csvText, todayLimit = getOffsetDateString()) {
  const rawLines = csvText.replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0 && !/^[,;|\t"]+$/.test(l));
  while (rawLines.length > 0 && /^[\s,;|\t"]*$/.test(rawLines[rawLines.length - 1])) {
    rawLines.pop();
  }
  if (rawLines.length === 0) return { columns: [], rows: [] };
  const sampleForDelimiter = rawLines.slice(0, 5).join("\n");
  const commaCount = (sampleForDelimiter.match(/,/g) || []).length;
  const semiCount = (sampleForDelimiter.match(/;/g) || []).length;
  const tabCount = (sampleForDelimiter.match(/\t/g) || []).length;
  const pipeCount = (sampleForDelimiter.match(/\|/g) || []).length;
  const delimiter = tabCount > semiCount && tabCount > commaCount && tabCount >= pipeCount ? "	" : pipeCount > 0 && commaCount === 0 && semiCount === 0 && tabCount === 0 ? "|" : semiCount > commaCount ? ";" : ",";
  let headerLineIdx = 0;
  while (headerLineIdx < rawLines.length && splitCsvLine(rawLines[headerLineIdx], delimiter).every((c) => !c.trim())) {
    headerLineIdx++;
  }
  if (headerLineIdx >= rawLines.length) return { columns: [], rows: [] };
  if (headerLineIdx + 1 < rawLines.length && !isHeaderRowCells(splitCsvLine(rawLines[headerLineIdx], delimiter)) && normalizeImportedDate(splitCsvLine(rawLines[headerLineIdx], delimiter)[0] || "") === null && isHeaderRowCells(splitCsvLine(rawLines[headerLineIdx + 1], delimiter))) {
    headerLineIdx++;
  }
  const firstCells = splitCsvLine(rawLines[headerLineIdx], delimiter);
  const firstCellNormDate = normalizeImportedDate(firstCells[0] || "");
  const looksLikeDateFirst = firstCellNormDate !== null || /^\d{4}-\d{2}-\d{2}/.test(firstCells[0] || "") || /^\d{1,2}\.\d{1,2}\.\d{4}/.test(firstCells[0] || "");
  const hasExplicitHeader = !looksLikeDateFirst || isHeaderRowCells(firstCells);
  let columns;
  let dataStartIdx;
  if (!hasExplicitHeader) {
    columns = firstCells.map((_, idx) => `Column ${idx + 1}`);
    dataStartIdx = headerLineIdx;
  } else {
    columns = firstCells.map((h, idx) => h || `Column ${idx + 1}`);
    dataStartIdx = headerLineIdx + 1;
  }
  const rawRows = [];
  for (let r = dataStartIdx; r < rawLines.length; r++) {
    const cells = splitCsvLine(rawLines[r], delimiter);
    if (cells.every((c) => !c.trim())) continue;
    if (isHeaderRowCells(cells)) continue;
    const obj = {};
    columns.forEach((col, idx) => {
      obj[col] = cells[idx] ?? "";
    });
    rawRows.push(obj);
  }
  const detected = analyzeCsvColumnMapping(columns, rawRows).mapping;
  const rows = rawRows.filter((row) => {
    const rawDate = detected.dateCol ? row[detected.dateCol] || "" : columns.map((c) => row[c] || "").find((v) => normalizeImportedDate(v) !== null) || "";
    const normDate = normalizeImportedDate(rawDate);
    if (normDate && normDate > todayLimit) {
      if (columns.length <= 1 || isRowWithoutActualExecutionData(row, columns, detected, true)) {
        return false;
      }
    }
    if (!normDate && !rawDate.trim() && isRowWithoutActualExecutionData(row, columns, detected, true)) {
      return false;
    }
    return true;
  });
  while (rows.length > 0) {
    const lastRow = rows[rows.length - 1];
    const lastCells = columns.map((c) => lastRow[c] || "");
    const allCellsEmptyOrZero = lastCells.every((c) => isCellWithoutActualData(c, true));
    const lastRawDate = detected.dateCol ? lastRow[detected.dateCol] || "" : lastCells.find((v) => normalizeImportedDate(v) !== null) || "";
    const lastNormDate = normalizeImportedDate(lastRawDate);
    if (allCellsEmptyOrZero || !lastNormDate && isRowWithoutActualExecutionData(lastRow, columns, detected, true) || lastNormDate && isRowWithoutActualExecutionData(lastRow, columns, detected, true)) {
      rows.pop();
    } else {
      break;
    }
  }
  return { columns, rows };
}
function parseJsonRecords(jsonText) {
  const parsed = JSON.parse(jsonText);
  const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed == null ? void 0 : parsed.execution_logs) ? parsed.execution_logs : Array.isArray(parsed == null ? void 0 : parsed.logs) ? parsed.logs : null;
  if (!arr) {
    throw new Error('JSON must be an array of objects or contain an "execution_logs" array.');
  }
  const colSet = /* @__PURE__ */ new Set();
  const validObjs = arr.filter((item) => item && typeof item === "object" && !Array.isArray(item));
  for (const item of validObjs) {
    for (const k of Object.keys(item)) {
      colSet.add(k);
    }
  }
  const columns = Array.from(colSet);
  const rows = validObjs.map((item) => {
    const row = {};
    for (const col of columns) {
      const val = item[col];
      if (val === null || val === void 0) row[col] = "";
      else if (typeof val === "object") row[col] = JSON.stringify(val);
      else row[col] = String(val);
    }
    return row;
  });
  return { columns, rows };
}
const SET_COLUMN_HEADER_RE = /^(?:підхід|сет|set|approach|round)[\s_#-]*\d+$/i;
const EXERCISE_COLUMN_HEADER_RE = /^(?:вправа|exercise|activity|назва\s*вправи)$/i;
const EXPLICIT_STATUS_VALUE_RE = /^(?:fulfilled|partial|breached|exempt|виконано|частково|порушено|зірвано|звільнено|відпустка|done|fail)$/i;
function analyzeCsvColumnMapping(columns, sampleRows = []) {
  var _a, _b, _c;
  const findCol = (patterns) => columns.find((c) => patterns.some((p) => p.test(c.trim()))) || "";
  const sample = sampleRows.slice(0, 15);
  const stats = columns.map((col, idx) => {
    let dateHits = 0;
    let pctOrStatusHits = 0;
    let numericHits = 0;
    let textHits = 0;
    let nonEmpty = 0;
    for (const row of sample) {
      const raw = (row[col] ?? "").trim();
      if (!raw) continue;
      nonEmpty++;
      if (normalizeImportedDate(raw) !== null) {
        dateHits++;
      } else if (/^\d+(?:[.,]\d+)?\s*%$/.test(raw) || EXPLICIT_STATUS_VALUE_RE.test(raw)) {
        pctOrStatusHits++;
      } else if (parseImportedFiniteNumber(raw) !== null) {
        numericHits++;
      } else {
        textHits++;
      }
    }
    return { col, idx, nonEmpty, dateHits, pctOrStatusHits, numericHits, textHits };
  });
  const headerSetCols = columns.filter((c) => SET_COLUMN_HEADER_RE.test(c.trim()));
  const headerExerciseCol = findCol([EXERCISE_COLUMN_HEADER_RE]);
  const headerDateCol = findCol([/^date$/i, /дата/i, /day/i, /timestamp/i, /created/i]);
  const headerMetricCol = findCol([
    /^metric_actual$/i,
    /metric_actual/i,
    /^actual$/i,
    /факт/i,
    /metric_value/i,
    /^metric$/i,
    /^value$/i,
    /^разом$/i,
    /разом/i,
    /^total$/i,
    /сума/i,
    /reps/i,
    /значення/i,
    /amount/i
  ]);
  const headerMetricTargetCol = findCol([
    /^metric_target$/i,
    /metric_target/i,
    /^target$/i,
    /^plan$/i,
    /ціль/i,
    /план/i,
    /норма/i,
    /target_reps/i,
    /ziel/i
  ]);
  const headerStatusCol = findCol([/^status$/i, /статус/i, /result/i, /state/i, /^%$/]);
  const headerFrictionCol = findCol([
    /friction_note/i,
    /friction/i,
    /note/i,
    /comment/i,
    /рефлекс/i,
    /приміт/i,
    /поясн/i,
    /нотат/i
  ]);
  const dateCol = headerDateCol || ((_a = [...stats].sort((a, b) => b.dateHits - a.dateHits).find((s) => s.dateHits > 0)) == null ? void 0 : _a.col) || columns[0] || "";
  const statusCol = headerStatusCol || ((_b = [...stats].filter((s) => s.col !== dateCol && s.col !== headerMetricCol && s.col !== headerMetricTargetCol).sort((a, b) => b.pctOrStatusHits - a.pctOrStatusHits).find((s) => s.pctOrStatusHits > 0)) == null ? void 0 : _b.col) || "";
  const exerciseCol = headerExerciseCol || ((_c = stats.find(
    (s) => s.col !== dateCol && s.col !== statusCol && s.col !== headerMetricCol && s.col !== headerMetricTargetCol && s.textHits > 0 && s.numericHits === 0 && s.pctOrStatusHits === 0
  )) == null ? void 0 : _c.col) || "";
  let setCols = [...headerSetCols];
  let metricCol = headerMetricCol;
  if (!metricCol && setCols.length === 0 && sample.length > 0) {
    const reserved = new Set(
      [dateCol, statusCol, exerciseCol, headerMetricTargetCol, headerFrictionCol].filter(Boolean)
    );
    const candidateCols = stats.filter((s) => !reserved.has(s.col));
    const numericIndices = candidateCols.map((s, pos) => ({ ...s, pos })).filter((s) => s.numericHits > 0);
    if (numericIndices.length >= 2) {
      const firstPos = numericIndices[0].pos;
      const lastPos = numericIndices[numericIndices.length - 1].pos;
      const span = candidateCols.slice(firstPos, lastPos + 1).map((s) => s.col);
      const lastCol = span[span.length - 1];
      const precedingCols = span.slice(0, -1);
      const sumMatchesRows = sample.filter((row) => {
        const totalVal = parseImportedFiniteNumber(row[lastCol]);
        if (totalVal === null) return false;
        const parts = precedingCols.map((c) => parseImportedFiniteNumber(row[c])).filter((v) => v !== null);
        if (parts.length === 0) return false;
        const sum = parts.reduce((acc, n) => acc + n, 0);
        return Math.abs(sum - totalVal) < 1e-6;
      });
      if (sumMatchesRows.length > 0) {
        setCols = precedingCols;
        metricCol = lastCol;
      } else {
        metricCol = numericIndices[numericIndices.length - 1].col;
      }
    } else if (numericIndices.length === 1) {
      metricCol = numericIndices[0].col;
    }
  }
  const assignedSet = new Set(
    [dateCol, statusCol, metricCol, headerMetricTargetCol, exerciseCol, ...setCols].filter(Boolean)
  );
  const resolvedStatusCol = statusCol || columns.find((c) => !assignedSet.has(c)) || "";
  if (resolvedStatusCol) assignedSet.add(resolvedStatusCol);
  const resolvedMetricCol = metricCol || (setCols.length === 0 ? columns.find((c) => !assignedSet.has(c)) || "" : "");
  if (resolvedMetricCol) assignedSet.add(resolvedMetricCol);
  const frictionCol = headerFrictionCol || columns.find((c) => !assignedSet.has(c)) || "";
  const hasGenericHeaders = columns.some((c) => /^Column \d+$/i.test(c));
  const multipleDateCandidates = stats.filter((s) => s.dateHits > 0).length > 1;
  const isUncertain = hasGenericHeaders || !headerDateCol || !headerMetricCol && headerSetCols.length === 0 || multipleDateCandidates;
  return {
    mapping: {
      dateCol,
      statusCol: resolvedStatusCol,
      metricCol: resolvedMetricCol,
      metricTargetCol: headerMetricTargetCol,
      frictionCol,
      setCols,
      exerciseCol
    },
    isUncertain
  };
}
function autoDetectColumnMapping(columns, sampleRows) {
  return analyzeCsvColumnMapping(columns, sampleRows).mapping;
}
function normalizeImportedDate(raw) {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim().replace(/^'/, "");
  if (!trimmed) return null;
  const isoPrefix = trimmed.match(/^(\d{4}-\d{2}-\d{2})[T\s]/);
  const candidate = isoPrefix ? isoPrefix[1] : trimmed;
  const normalized = normalizeDateStr(candidate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return null;
  const parsed = /* @__PURE__ */ new Date(`${normalized}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.toISOString().slice(0, 10) !== normalized) return null;
  return normalized;
}
function normalizeImportedStatus(raw) {
  const clean = (raw || "").trim().toLowerCase();
  if (!clean) return LogStatus.Fulfilled;
  if (clean.includes("breach") || clean.includes("поруш") || clean.includes("зірв") || clean.includes("verletzt") || clean.includes("fail") || clean === "0" || clean === "0%" || clean === "false" || clean === "no" || clean === "ні") {
    return LogStatus.Breached;
  }
  if (clean.includes("exempt") || clean.includes("відпуст") || clean.includes("freeze") || clean.includes("urlaub") || clean.includes("pause")) {
    return LogStatus.Exempt;
  }
  if (clean.includes("partial") || clean.includes("частков") || clean.includes("teilw")) {
    return LogStatus.Partial;
  }
  if (clean.endsWith("%")) {
    const pct = parseFloat(clean.replace("%", ""));
    if (!Number.isNaN(pct)) {
      if (pct >= 100) return LogStatus.Fulfilled;
      if (pct > 0) return LogStatus.Partial;
      return LogStatus.Breached;
    }
  }
  return LogStatus.Fulfilled;
}
function buildL2StructuredMetricValue(params) {
  const exId = (params.exerciseId || "ex-1").trim() || "ex-1";
  const safeTargetSets = Math.max(1, Number(params.targetSets) || 5);
  const safeMinReps = Math.max(1, Number(params.minReps) || 20);
  const totalReps = Math.max(0, Math.round(Number(params.totalReps) || 0));
  if (totalReps === 0) {
    return {
      exercises: {
        [exId]: { sets: 0, reps: 0, detailedReps: [] }
      }
    };
  }
  const calculatedSets = Math.max(1, Math.floor(totalReps / safeMinReps));
  const plannedTotal = safeTargetSets * safeMinReps;
  if (totalReps > plannedTotal) {
    const extraSetsCount = Math.floor((totalReps - plannedTotal) / safeMinReps);
    if (extraSetsCount >= 2) {
      return {
        exercises: {
          [exId]: {
            sets: safeTargetSets,
            reps: safeMinReps,
            detailedReps: Array.from({ length: extraSetsCount }, (_, i) => i + 1)
          }
        }
      };
    }
    return {
      exercises: {
        [exId]: {
          sets: calculatedSets,
          reps: safeMinReps,
          detailedReps: [1]
        }
      }
    };
  }
  return {
    exercises: {
      [exId]: {
        sets: calculatedSets,
        reps: totalReps < safeMinReps ? totalReps : safeMinReps,
        detailedReps: [1]
      }
    }
  };
}
function extractImportedJsonMetrics(rawStr) {
  const trimmed = String(rawStr || "").trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) {
    return { actual: null, target: null };
  }
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return {
        actual: parseImportedFiniteNumber(
          parsed.metric_actual ?? parsed.total_reps ?? parsed.actual
        ),
        target: parseImportedFiniteNumber(
          parsed.metric_target ?? parsed.target_total_reps ?? parsed.target
        )
      };
    }
  } catch {
  }
  return { actual: null, target: null };
}
function normalizeImportedMetricValue(rawMetric, status, level, firstExerciseId, targetSets = 5, minReps = 20, rawTarget) {
  const trimmed = String(rawMetric || "").trim();
  const numericTarget = parseImportedFiniteNumber(rawTarget);
  if (!trimmed) {
    if (level === "L1") {
      return { verified: status === LogStatus.Fulfilled || status === LogStatus.Partial };
    }
    return null;
  }
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const {
          metric_actual: _dropActual,
          metric_target: _dropTarget,
          ...restParsed
        } = parsed;
        return restParsed;
      }
      return parsed;
    } catch {
    }
  }
  const numeric = parseImportedFiniteNumber(trimmed);
  if (level === "L2" && numeric !== null) {
    const effectiveTargetSets = numericTarget !== null && numericTarget > 0 ? 1 : targetSets;
    const effectiveMinReps = numericTarget !== null && numericTarget > 0 ? numericTarget : minReps;
    const structured = buildL2StructuredMetricValue({
      totalReps: numeric,
      targetSets: effectiveTargetSets,
      minReps: effectiveMinReps,
      exerciseId: firstExerciseId || "ex-1"
    });
    return {
      ...structured,
      total_reps: numeric
    };
  }
  if (numeric !== null) return numeric;
  return trimmed;
}
function ImportDataWizardModal({
  isOpen,
  dbId,
  contract,
  levelHint,
  firstExerciseId,
  targetSetsHint,
  minRepsHint,
  targetTotalHint,
  showCalendarReminderAction = false,
  onComplete,
  onStagedImport,
  onCancel
}) {
  var _a, _b, _c, _d, _e;
  const { t } = useI18n();
  const rawLevel = ((_a = contract == null ? void 0 : contract.metric_schema) == null ? void 0 : _a.level) || levelHint || "L0";
  const effectiveLevel = rawLevel === "L1" || rawLevel === "L2" ? rawLevel : "L0";
  const primaryExercise = (_c = (_b = contract == null ? void 0 : contract.metric_schema) == null ? void 0 : _b.exercises) == null ? void 0 : _c[0];
  const resolvedFirstExerciseId = firstExerciseId || (primaryExercise == null ? void 0 : primaryExercise.id) || "ex-1";
  const resolvedTargetSets = Number(targetSetsHint ?? (primaryExercise == null ? void 0 : primaryExercise.target_sets) ?? ((_d = contract == null ? void 0 : contract.metric_schema) == null ? void 0 : _d.target_sets) ?? 5) || 5;
  const resolvedMinReps = Number(minRepsHint ?? (primaryExercise == null ? void 0 : primaryExercise.min_reps_per_set) ?? ((_e = contract == null ? void 0 : contract.metric_schema) == null ? void 0 : _e.min_reps_per_set) ?? 20) || 20;
  const contractTargetTotal = reactExports.useMemo(() => {
    if (effectiveLevel !== "L2") return 0;
    const fromSchema = (contract == null ? void 0 : contract.metric_schema) ? getL2TargetTotal(contract.metric_schema) : 0;
    if (fromSchema > 0) return fromSchema;
    if (typeof targetTotalHint === "number" && targetTotalHint > 0) return targetTotalHint;
    return Math.max(0, resolvedTargetSets) * Math.max(0, resolvedMinReps);
  }, [effectiveLevel, contract, targetTotalHint, resolvedTargetSets, resolvedMinReps]);
  const isStagedMode = Boolean(onStagedImport && !contract);
  const [sourceMode, setSourceMode] = reactExports.useState("csv");
  const [step, setStep] = reactExports.useState("source");
  const [csvText, setCsvText] = reactExports.useState("");
  const [jsonText, setJsonText] = reactExports.useState("");
  const [manualRows, setManualRows] = reactExports.useState(() => [
    {
      date: getOffsetDateString(),
      status: LogStatus.Fulfilled,
      metric: "",
      target: "",
      friction: ""
    }
  ]);
  const [detectedColumns, setDetectedColumns] = reactExports.useState([]);
  const [parsedRawRows, setParsedRawRows] = reactExports.useState([]);
  const [mapping, setMapping] = reactExports.useState({
    dateCol: "",
    statusCol: "",
    metricCol: "",
    metricTargetCol: "",
    frictionCol: "",
    setCols: [],
    exerciseCol: ""
  });
  const [isMappingUncertain, setIsMappingUncertain] = reactExports.useState(false);
  const [errorMsg, setErrorMsg] = reactExports.useState(null);
  const [isSubmitting, setIsSubmitting] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    setStep("source");
    setErrorMsg(null);
    setIsSubmitting(false);
  }, [isOpen]);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onCancel]);
  const todayLimit = reactExports.useMemo(() => getOffsetDateString(), []);
  const previewResult = reactExports.useMemo(() => {
    const emptyCounts = {
      [LogStatus.Fulfilled]: 0,
      [LogStatus.Partial]: 0,
      [LogStatus.Breached]: 0,
      [LogStatus.Exempt]: 0,
      [LogStatus.Insight]: 0
    };
    if (step === "source" && sourceMode !== "manual") {
      return {
        validRows: [],
        skippedCount: 0,
        totalRepsSum: 0,
        statusCounts: emptyCounts,
        rowEvaluations: [],
        validationIssues: []
      };
    }
    const validRows = [];
    const rowEvaluations = [];
    const validationIssues = [];
    let skippedCount = 0;
    if (sourceMode === "manual") {
      manualRows.forEach((r, idx) => {
        const normDate = normalizeImportedDate(r.date);
        if (!normDate) {
          skippedCount++;
          validationIssues.push({
            rowNumber: idx + 1,
            type: "invalid_date",
            detail: `${t.imp_val_row_prefix} ${idx + 1}: ${t.imp_val_invalid_date}${r.date ? ` ("${r.date}")` : ""}`
          });
          return;
        }
        if (normDate > todayLimit) {
          skippedCount++;
          validationIssues.push({
            rowNumber: idx + 1,
            type: "future_date",
            detail: `${t.imp_val_row_prefix} ${idx + 1}: ${t.imp_val_future_date} ("${r.date}")`
          });
          return;
        }
        const jsonMetrics = extractImportedJsonMetrics(r.metric);
        const metricValue = normalizeImportedMetricValue(
          r.metric,
          r.status,
          effectiveLevel,
          resolvedFirstExerciseId,
          resolvedTargetSets,
          resolvedMinReps,
          r.target
        );
        const metricActualNum = parseImportedFiniteNumber(r.metric) ?? jsonMetrics.actual;
        if (effectiveLevel === "L2" && metricActualNum === null) {
          validationIssues.push({
            rowNumber: idx + 1,
            type: "empty_metric",
            detail: `${t.imp_val_row_prefix} ${idx + 1}: ${t.imp_val_empty_metric}`
          });
        }
        const rawTargetNum = parseImportedFiniteNumber(r.target) ?? jsonMetrics.target;
        const metricTargetNum = rawTargetNum !== null && rawTargetNum > 0 ? rawTargetNum : effectiveLevel === "L2" && contractTargetTotal > 0 ? contractTargetTotal : null;
        const note = r.friction.trim() || (r.status === LogStatus.Breached ? t.imp_default_breach_note : "");
        validRows.push({
          date: normDate,
          status: r.status,
          metricValue,
          ...metricActualNum !== null ? { metricActual: metricActualNum } : {},
          ...metricTargetNum !== null && metricTargetNum > 0 ? { metricTarget: metricTargetNum } : {},
          frictionNote: note
        });
      });
    } else {
      parsedRawRows.forEach((raw, idx) => {
        var _a2;
        const rawDate = mapping.dateCol ? raw[mapping.dateCol] || "" : "";
        const normDate = normalizeImportedDate(rawDate);
        const rawStatus = mapping.statusCol ? raw[mapping.statusCol] || "" : "";
        const rawMetric = mapping.metricCol ? raw[mapping.metricCol] || "" : "";
        const rawTarget = mapping.metricTargetCol ? raw[mapping.metricTargetCol] || "" : "";
        const provisionalStatus = normalizeImportedStatus(rawStatus);
        const setValues = (mapping.setCols || []).map((col) => parseImportedFiniteNumber(raw[col])).filter((v) => v !== null);
        const setsSum = setValues.reduce((acc, n) => acc + n, 0);
        const parsedRawMetric = parseImportedFiniteNumber(rawMetric);
        const isJsonMetric = rawMetric.trim().startsWith("{") || rawMetric.trim().startsWith("[");
        const jsonMetrics = isJsonMetric ? extractImportedJsonMetrics(rawMetric) : { actual: null, target: null };
        const preliminaryValue = isJsonMetric ? normalizeImportedMetricValue(
          rawMetric,
          provisionalStatus,
          effectiveLevel,
          resolvedFirstExerciseId,
          resolvedTargetSets,
          resolvedMinReps,
          rawTarget
        ) : null;
        const metricActualNum = parsedRawMetric !== null ? parsedRawMetric : setValues.length > 0 ? setsSum : jsonMetrics.actual;
        const hasMetricMapping = Boolean(mapping.metricCol) || (((_a2 = mapping.setCols) == null ? void 0 : _a2.length) || 0) > 0;
        const metricError = hasMetricMapping && metricActualNum === null ? "empty" : null;
        if (!normDate) {
          if (HEADER_KEYWORD_CELL_RE.test(rawDate.trim()) || isHeaderRowCells(detectedColumns.map((c) => raw[c] || "")) || !rawDate.trim() && isRowWithoutActualExecutionData(raw, detectedColumns, mapping, true)) {
            return;
          }
          skippedCount++;
          validationIssues.push({
            rowNumber: idx + 1,
            type: "invalid_date",
            detail: `${t.imp_val_row_prefix} ${idx + 1}: ${t.imp_val_invalid_date}${rawDate ? ` ("${rawDate}")` : ""}`
          });
          rowEvaluations.push({
            rowIndex: idx,
            normDate: null,
            dateError: "invalid",
            metricError,
            status: provisionalStatus,
            metricActual: metricActualNum
          });
          return;
        }
        if (normDate > todayLimit) {
          if (detectedColumns.length <= 1 || isRowWithoutActualExecutionData(raw, detectedColumns, mapping, true)) {
            return;
          }
          skippedCount++;
          validationIssues.push({
            rowNumber: idx + 1,
            type: "future_date",
            detail: `${t.imp_val_row_prefix} ${idx + 1}: ${t.imp_val_future_date} ("${rawDate}")`
          });
          rowEvaluations.push({
            rowIndex: idx,
            normDate,
            dateError: "future",
            metricError,
            status: provisionalStatus,
            metricActual: metricActualNum
          });
          return;
        }
        if (isRowWithoutActualExecutionData(raw, detectedColumns, mapping, false)) {
          return;
        }
        if (metricError === "empty") {
          validationIssues.push({
            rowNumber: idx + 1,
            type: "empty_metric",
            detail: `${t.imp_val_row_prefix} ${idx + 1}: ${t.imp_val_empty_metric}`
          });
        }
        const rawTargetNum = parseImportedFiniteNumber(rawTarget) ?? jsonMetrics.target;
        const metricTargetNum = effectiveLevel === "L2" && contractTargetTotal > 0 ? contractTargetTotal : rawTargetNum !== null && rawTargetNum > 0 ? rawTargetNum : null;
        const effectiveTargetArg = metricTargetNum !== null && metricTargetNum > 0 ? String(metricTargetNum) : rawTarget;
        const isTodayRecord = normDate === todayLimit;
        let status = provisionalStatus !== LogStatus.Exempt && metricActualNum !== null && metricTargetNum !== null && metricTargetNum > 0 ? metricActualNum === 0 ? LogStatus.Breached : metricActualNum < metricTargetNum ? LogStatus.Partial : LogStatus.Fulfilled : provisionalStatus;
        if (isTodayRecord && status === LogStatus.Breached) {
          status = metricActualNum !== null && metricTargetNum !== null && metricTargetNum > 0 && metricActualNum > 0 && metricActualNum < metricTargetNum ? LogStatus.Partial : LogStatus.Fulfilled;
        }
        let metricValue;
        if (isJsonMetric && preliminaryValue !== null) {
          metricValue = preliminaryValue;
        } else if (effectiveLevel === "L2" && metricActualNum !== null && setValues.length > 0 && (parsedRawMetric === null || Math.abs(setsSum - metricActualNum) < 1e-6)) {
          metricValue = {
            exercises: {
              [resolvedFirstExerciseId]: {
                sets: setValues.length,
                reps: Math.round(metricActualNum / Math.max(1, setValues.length)),
                detailedReps: setValues
              }
            },
            total_reps: metricActualNum
          };
        } else {
          metricValue = normalizeImportedMetricValue(
            metricActualNum !== null ? String(metricActualNum) : rawMetric,
            status,
            effectiveLevel,
            resolvedFirstExerciseId,
            resolvedTargetSets,
            resolvedMinReps,
            effectiveTargetArg
          );
        }
        const rawFriction = mapping.frictionCol ? raw[mapping.frictionCol] || "" : "";
        const frictionNote = rawFriction.trim() || (status === LogStatus.Breached ? t.imp_default_breach_note : "");
        rowEvaluations.push({
          rowIndex: idx,
          normDate,
          dateError: null,
          metricError,
          status,
          metricActual: metricActualNum
        });
        validRows.push({
          date: normDate,
          status,
          metricValue,
          ...metricActualNum !== null ? { metricActual: Number(metricActualNum) } : {},
          ...metricTargetNum !== null && metricTargetNum > 0 ? { metricTarget: Number(metricTargetNum) } : {},
          frictionNote
        });
      });
    }
    let totalRepsSum = 0;
    const statusCounts = { ...emptyCounts };
    for (const row of validRows) {
      if (typeof row.metricActual === "number" && Number.isFinite(row.metricActual)) {
        totalRepsSum += row.metricActual;
      }
      statusCounts[row.status] = (statusCounts[row.status] || 0) + 1;
    }
    validRows.sort((a, b) => a.date.localeCompare(b.date));
    return {
      validRows,
      skippedCount,
      totalRepsSum,
      statusCounts,
      rowEvaluations,
      validationIssues
    };
  }, [
    step,
    sourceMode,
    manualRows,
    parsedRawRows,
    mapping,
    todayLimit,
    effectiveLevel,
    resolvedFirstExerciseId,
    resolvedTargetSets,
    resolvedMinReps,
    contractTargetTotal,
    t.imp_default_breach_note,
    t.imp_val_row_prefix,
    t.imp_val_invalid_date,
    t.imp_val_future_date,
    t.imp_val_empty_metric
  ]);
  const handleParseSource = () => {
    setErrorMsg(null);
    if (sourceMode === "manual") {
      if (manualRows.length === 0) {
        setErrorMsg(t.imp_err_empty);
        return;
      }
      setStep("preview");
      return;
    }
    try {
      if (sourceMode === "csv") {
        if (!csvText.trim()) {
          setErrorMsg(t.imp_err_empty);
          return;
        }
        const { columns, rows } = parseCsvMatrix(csvText);
        if (columns.length === 0 || rows.length === 0) {
          setErrorMsg(t.imp_err_empty);
          return;
        }
        const analyzed = analyzeCsvColumnMapping(columns, rows);
        setDetectedColumns(columns);
        setParsedRawRows(rows);
        setMapping(analyzed.mapping);
        setIsMappingUncertain(analyzed.isUncertain);
        setStep("mapping");
      } else {
        if (!jsonText.trim()) {
          setErrorMsg(t.imp_err_empty);
          return;
        }
        const { columns, rows } = parseJsonRecords(jsonText);
        if (columns.length === 0 || rows.length === 0) {
          setErrorMsg(t.imp_err_empty);
          return;
        }
        const analyzed = analyzeCsvColumnMapping(columns, rows);
        setDetectedColumns(columns);
        setParsedRawRows(rows);
        setMapping(analyzed.mapping);
        setIsMappingUncertain(analyzed.isUncertain);
        setStep("mapping");
      }
    } catch (err) {
      setErrorMsg((err == null ? void 0 : err.message) || t.imp_err_no_valid);
    }
  };
  const handleGoToPreview = () => {
    setErrorMsg(null);
    setStep("preview");
  };
  const handleFinalizeImport = async () => {
    if (previewResult.validRows.length === 0) {
      setErrorMsg(t.imp_err_no_valid);
      return;
    }
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      if (isStagedMode && onStagedImport) {
        onStagedImport(previewResult.validRows);
        return;
      }
      if (!contract || !dbId) {
        throw new Error("Contract and database ID are required to commit imported logs.");
      }
      const signedLogs = await buildSignedLogsFromImport({
        contractId: contract.contract_id,
        rows: previewResult.validRows
      });
      await saveExecutionLogsToDexie(signedLogs);
      if (onComplete) {
        await onComplete(signedLogs);
      }
      void syncExecutionLogsBatch(dbId, signedLogs).catch((bgErr) => {
        console.error("[ImportWizard] Background Drive sync error:", bgErr);
        if (isAuthError(bgErr)) {
          window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
        }
      });
    } catch (err) {
      console.error("[ImportWizard] Failed to sign & save logs locally:", err);
      if (isAuthError(err)) {
        window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
        setErrorMsg(t.dash_friction_err_auth);
      } else {
        setErrorMsg((err == null ? void 0 : err.message) || t.restore_error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleOpenGoogleCalendar = () => {
    var _a2, _b2;
    if (!contract) return;
    const title = encodeURIComponent(`Atlas: ${contract.topic}`);
    const details = encodeURIComponent(
      `${((_a2 = contract.metric_schema) == null ? void 0 : _a2.manifest) || ""}
Level: ${(_b2 = contract.metric_schema) == null ? void 0 : _b2.level}`
    );
    const url = sanitizeExternalHref(
      `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}`,
      { allowedProtocols: ["https:"], fallback: "" }
    );
    if (!url) return;
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };
  const addManualRow = () => {
    setManualRows((prev) => [
      ...prev,
      {
        date: getOffsetDateString(),
        status: LogStatus.Fulfilled,
        metric: "",
        target: "",
        friction: ""
      }
    ]);
  };
  const removeManualRow = (index) => {
    setManualRows((prev) => prev.filter((_, i) => i !== index));
  };
  const updateManualRow = (index, field, value) => {
    setManualRows(
      (prev) => prev.map((r, i) => i === index ? { ...r, [field]: value } : r)
    );
  };
  const handleFileUpload = (e, target) => {
    var _a2;
    const file = (_a2 = e.target.files) == null ? void 0 : _a2[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      var _a3;
      const content = (_a3 = ev.target) == null ? void 0 : _a3.result;
      if (typeof content === "string") {
        if (target === "csv") setCsvText(content);
        else setJsonText(content);
        setErrorMsg(null);
      }
    };
    reader.readAsText(file);
  };
  if (!isOpen || typeof document === "undefined") return null;
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "import-wizard-title",
        className: "fixed inset-0 z-[9995] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4",
        onClick: () => {
          if (!isSubmitting) onCancel();
        },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 w-full max-w-4xl max-h-[92dvh] rounded-2xl shadow-2xl flex flex-col overflow-hidden",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 bg-[#1e4620] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#ffd54f] text-[#143316] flex items-center justify-center shrink-0 shadow-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "import-wizard-title", className: "text-base sm:text-lg font-extrabold break-words", children: t.imp_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-emerald-100/85 font-mono mt-0.5 break-words", children: [
                      contract ? `${contract.topic} (${effectiveLevel}) · ` : "",
                      t.imp_subtitle
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 self-end sm:self-center shrink-0", children: [
                  showCalendarReminderAction && contract && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: handleOpenGoogleCalendar,
                      className: "min-h-[44px] px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-[#ffd54f] rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarPlus, { className: "w-4 h-4 shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: t.imp_calendar_remind })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: onCancel,
                      disabled: isSubmitting,
                      "aria-label": t.act_btn_close,
                      className: "min-h-[44px] min-w-[44px] flex items-center justify-center text-emerald-100 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer disabled:opacity-50",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 bg-[#f4f7f4] dark:bg-[#0d1610] border-b border-emerald-900/10 dark:border-emerald-500/15 text-[11px] font-mono font-bold", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: `py-2.5 px-3 text-center truncate border-b-2 transition-colors ${step === "source" ? "border-[#1e4620] dark:border-[#ffd54f] text-[#1e4620] dark:text-[#ffd54f] bg-white dark:bg-[#132016]" : "border-transparent text-slate-500 dark:text-slate-400"}`,
                    children: t.imp_step1_source
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: `py-2.5 px-3 text-center truncate border-b-2 transition-colors ${step === "mapping" ? "border-[#1e4620] dark:border-[#ffd54f] text-[#1e4620] dark:text-[#ffd54f] bg-white dark:bg-[#132016]" : "border-transparent text-slate-500 dark:text-slate-400"}`,
                    children: t.imp_step2_mapping
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: `py-2.5 px-3 text-center truncate border-b-2 transition-colors ${step === "preview" ? "border-[#1e4620] dark:border-[#ffd54f] text-[#1e4620] dark:text-[#ffd54f] bg-white dark:bg-[#132016]" : "border-transparent text-slate-500 dark:text-slate-400"}`,
                    children: t.imp_step3_preview
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto p-4 sm:p-6 space-y-4", children: [
                errorMsg && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-500/40 p-3 rounded-xl flex items-center gap-2.5 text-xs font-mono text-rose-800 dark:text-rose-200", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: errorMsg })
                ] }),
                step === "source" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#f4f7f4] dark:bg-[#0d1610] p-1.5 rounded-xl border border-emerald-900/10 dark:border-emerald-500/15", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setSourceMode("csv");
                          setErrorMsg(null);
                        },
                        className: `min-h-[44px] px-3 py-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${sourceMode === "csv" ? "bg-[#1e4620] text-[#ffd54f] shadow-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(FileSpreadsheet, { className: "w-4 h-4 shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_tab_csv })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setSourceMode("json");
                          setErrorMsg(null);
                        },
                        className: `min-h-[44px] px-3 py-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${sourceMode === "json" ? "bg-[#1e4620] text-[#ffd54f] shadow-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Braces, { className: "w-4 h-4 shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_tab_json })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setSourceMode("manual");
                          setErrorMsg(null);
                        },
                        className: `min-h-[44px] px-3 py-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${sourceMode === "manual" ? "bg-[#1e4620] text-[#ffd54f] shadow-xs" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Table2, { className: "w-4 h-4 shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_tab_manual })
                        ]
                      }
                    )
                  ] }),
                  sourceMode === "csv" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-slate-600 dark:text-slate-400", children: "CSV (`,` / `;` / TAB)" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "min-h-[44px] px-4 py-2 bg-[#f4f7f4] dark:bg-[#18261c] hover:bg-[#edf4ed] dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2 cursor-pointer transition-colors", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f]" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_upload_csv }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "file",
                            accept: ".csv,.txt,text/csv",
                            className: "hidden",
                            onChange: (e) => handleFileUpload(e, "csv")
                          }
                        )
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "textarea",
                      {
                        rows: 8,
                        value: csvText,
                        onChange: (e) => setCsvText(e.target.value),
                        placeholder: t.imp_csv_placeholder,
                        className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#121c15] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 p-3.5 rounded-xl font-mono text-xs leading-relaxed focus:outline-none"
                      }
                    )
                  ] }),
                  sourceMode === "json" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-slate-600 dark:text-slate-400", children: "JSON Array / ExecutionLogs Bundle" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "min-h-[44px] px-4 py-2 bg-[#f4f7f4] dark:bg-[#18261c] hover:bg-[#edf4ed] dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-2 cursor-pointer transition-colors", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f]" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_upload_json }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "file",
                            accept: ".json,application/json",
                            className: "hidden",
                            onChange: (e) => handleFileUpload(e, "json")
                          }
                        )
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "textarea",
                      {
                        rows: 8,
                        value: jsonText,
                        onChange: (e) => setJsonText(e.target.value),
                        placeholder: t.imp_json_placeholder,
                        className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#121c15] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 p-3.5 rounded-xl font-mono text-xs leading-relaxed focus:outline-none"
                      }
                    )
                  ] }),
                  sourceMode === "manual" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto border border-emerald-900/10 dark:border-emerald-500/20 rounded-xl bg-white dark:bg-[#0d1610]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left text-xs font-mono", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-[#f4f7f4] dark:bg-[#16261b] border-b border-emerald-900/10 dark:border-emerald-500/20 text-slate-600 dark:text-slate-300", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_date }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_status }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_metric }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_target }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_friction }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5 w-12" })
                      ] }) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-emerald-900/10 dark:divide-emerald-500/15", children: manualRows.map((row, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "date",
                            max: todayLimit,
                            value: row.date,
                            onChange: (e) => updateManualRow(idx, "date", e.target.value),
                            className: "w-full min-h-[40px] bg-[#f4f7f4] dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-slate-900 dark:text-slate-100"
                          }
                        ) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "select",
                          {
                            value: row.status,
                            onChange: (e) => updateManualRow(idx, "status", e.target.value),
                            className: "w-full min-h-[40px] bg-[#f4f7f4] dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-slate-900 dark:text-slate-100",
                            children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: LogStatus.Fulfilled, children: t.badge_fulfilled }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: LogStatus.Partial, children: t.badge_partial }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: LogStatus.Exempt, children: t.badge_exempt }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: LogStatus.Breached, children: t.badge_breached })
                            ]
                          }
                        ) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "text",
                            value: row.metric,
                            onChange: (e) => updateManualRow(idx, "metric", e.target.value),
                            placeholder: effectiveLevel === "L2" ? "180" : "1",
                            className: "w-full min-w-[80px] min-h-[40px] bg-[#f4f7f4] dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                          }
                        ) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "text",
                            value: row.target,
                            onChange: (e) => updateManualRow(idx, "target", e.target.value),
                            placeholder: effectiveLevel === "L2" ? "100" : "1",
                            className: "w-full min-w-[80px] min-h-[40px] bg-[#f4f7f4] dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                          }
                        ) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "text",
                            value: row.friction,
                            onChange: (e) => updateManualRow(idx, "friction", e.target.value),
                            placeholder: "...",
                            className: "w-full min-w-[140px] min-h-[40px] bg-[#f4f7f4] dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                          }
                        ) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => removeManualRow(idx),
                            "aria-label": t.na_cancel,
                            className: "min-h-[40px] min-w-[40px] flex items-center justify-center text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer",
                            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                          }
                        ) })
                      ] }, idx)) })
                    ] }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: addManualRow,
                        className: "min-h-[44px] px-4 py-2 bg-[#f4f7f4] dark:bg-[#18261c] hover:bg-[#edf4ed] dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-[#1e4620] dark:text-[#ffd54f] rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_add_row })
                        ]
                      }
                    )
                  ] })
                ] }),
                step === "mapping" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
                  isMappingUncertain && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-amber-50 dark:bg-amber-950/35 border border-amber-300/90 dark:border-amber-500/40 p-3.5 rounded-xl flex items-start gap-2.5 text-xs font-mono text-amber-950 dark:text-amber-200", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold", children: t.imp_map_uncertain_title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-amber-900/90 dark:text-amber-300/90 leading-relaxed", children: t.imp_map_uncertain_desc })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-400/50 dark:border-emerald-500/35 p-4 rounded-xl space-y-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between text-xs font-mono font-bold text-emerald-950 dark:text-emerald-200", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                          t.imp_map_date,
                          " *"
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-950 dark:text-emerald-200 text-[10px]", children: "DD.MM.YYYY" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "select",
                        {
                          "aria-label": t.imp_map_date,
                          value: mapping.dateCol,
                          onChange: (e) => setMapping((prev) => ({ ...prev, dateCol: e.target.value })),
                          className: "w-full min-h-[44px] bg-white dark:bg-[#0d1610] border border-emerald-400/60 dark:border-emerald-500/35 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-slate-100",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: t.imp_map_none }),
                            detectedColumns.map((col) => {
                              var _a2;
                              return /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: col, children: [
                                col,
                                " ",
                                ((_a2 = parsedRawRows[0]) == null ? void 0 : _a2[col]) ? `(${parsedRawRows[0][col].slice(0, 24)})` : ""
                              ] }, col);
                            })
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#f4f7f4] dark:bg-[#0d1610] border border-[#b8972e]/50 dark:border-[#ffd54f]/35 p-4 rounded-xl space-y-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between text-xs font-mono font-bold text-[#143316] dark:text-[#ffd54f]", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_map_status }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded bg-[#ffd54f]/55 dark:bg-[#ffd54f]/20 text-[#143316] dark:text-[#ffd54f] text-[10px]", children: t.imp_legend_status })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "select",
                        {
                          "aria-label": t.imp_map_status,
                          value: mapping.statusCol,
                          onChange: (e) => setMapping((prev) => ({ ...prev, statusCol: e.target.value })),
                          className: "w-full min-h-[44px] bg-white dark:bg-[#132016] border border-[#b8972e]/50 dark:border-[#ffd54f]/30 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-slate-100",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: t.imp_map_none }),
                            detectedColumns.map((col) => {
                              var _a2;
                              return /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: col, children: [
                                col,
                                " ",
                                ((_a2 = parsedRawRows[0]) == null ? void 0 : _a2[col]) ? `(${parsedRawRows[0][col].slice(0, 24)})` : ""
                              ] }, col);
                            })
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-sky-50/70 dark:bg-sky-950/30 border border-sky-400/50 dark:border-sky-500/35 p-4 rounded-xl space-y-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between text-xs font-mono font-bold text-sky-950 dark:text-sky-200", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_map_metric }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded bg-sky-200/80 dark:bg-sky-900/60 text-sky-950 dark:text-sky-200 text-[10px]", children: t.imp_legend_reps })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "select",
                        {
                          "aria-label": t.imp_map_metric,
                          value: mapping.metricCol,
                          onChange: (e) => setMapping((prev) => ({ ...prev, metricCol: e.target.value })),
                          className: "w-full min-h-[44px] bg-white dark:bg-[#0d1610] border border-sky-400/60 dark:border-sky-500/35 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-slate-100",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: t.imp_map_none }),
                            detectedColumns.map((col) => {
                              var _a2;
                              return /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: col, children: [
                                col,
                                " ",
                                ((_a2 = parsedRawRows[0]) == null ? void 0 : _a2[col]) ? `(${parsedRawRows[0][col].slice(0, 24)})` : ""
                              ] }, col);
                            })
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#f4f7f4]/70 dark:bg-[#0d1610] border border-emerald-900/10 dark:border-emerald-500/15 p-4 rounded-xl space-y-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono font-bold text-[#1e4620] dark:text-emerald-300", children: t.imp_map_metric_target }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "select",
                        {
                          "aria-label": t.imp_map_metric_target,
                          value: mapping.metricTargetCol,
                          onChange: (e) => setMapping((prev) => ({ ...prev, metricTargetCol: e.target.value })),
                          className: "w-full min-h-[44px] bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-slate-100",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: t.imp_map_none }),
                            detectedColumns.map((col) => {
                              var _a2;
                              return /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: col, children: [
                                col,
                                " ",
                                ((_a2 = parsedRawRows[0]) == null ? void 0 : _a2[col]) ? `(${parsedRawRows[0][col].slice(0, 24)})` : ""
                              ] }, col);
                            })
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2 bg-[#f4f7f4]/70 dark:bg-[#0d1610] border border-emerald-900/10 dark:border-emerald-500/15 p-4 rounded-xl space-y-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono font-bold text-[#1e4620] dark:text-emerald-300", children: t.imp_map_friction }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "select",
                        {
                          "aria-label": t.imp_map_friction,
                          value: mapping.frictionCol,
                          onChange: (e) => setMapping((prev) => ({ ...prev, frictionCol: e.target.value })),
                          className: "w-full min-h-[44px] bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-slate-100",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: t.imp_map_none }),
                            detectedColumns.map((col) => {
                              var _a2;
                              return /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: col, children: [
                                col,
                                " ",
                                ((_a2 = parsedRawRows[0]) == null ? void 0 : _a2[col]) ? `(${parsedRawRows[0][col].slice(0, 24)})` : ""
                              ] }, col);
                            })
                          ]
                        }
                      )
                    ] }),
                    detectedColumns.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2 bg-sky-50/40 dark:bg-sky-950/25 border border-sky-300/60 dark:border-sky-500/30 p-4 rounded-xl space-y-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-mono font-bold text-sky-950 dark:text-sky-200", children: t.imp_map_sets }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: detectedColumns.map((col) => {
                        const isSelectedSet = (mapping.setCols || []).includes(col);
                        return /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => setMapping((prev) => {
                              const current = prev.setCols || [];
                              const next = current.includes(col) ? current.filter((c) => c !== col) : [...current, col];
                              return { ...prev, setCols: next };
                            }),
                            className: `px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${isSelectedSet ? "bg-sky-700 border-sky-800 text-white" : "bg-white dark:bg-[#132016] border-sky-900/15 dark:border-sky-500/25 text-slate-600 dark:text-slate-300 hover:border-sky-600/50"}`,
                            children: col
                          },
                          col
                        );
                      }) })
                    ] })
                  ] }),
                  parsedRawRows.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 border border-emerald-900/15 dark:border-emerald-500/20 rounded-2xl p-4 bg-white dark:bg-[#0d1610]", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xs font-mono font-extrabold text-[#1e4620] dark:text-[#ffd54f]", children: t.imp_preview_section_title }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] font-mono text-slate-500 dark:text-slate-400", children: [
                          t.imp_preview_rows_hint,
                          " ",
                          Math.min(10, parsedRawRows.length),
                          " / ",
                          parsedRawRows.length
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1.5 text-[10px] font-mono font-bold", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-200", children: t.imp_legend_date }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-1 rounded-md bg-sky-100 dark:bg-sky-950/60 border border-sky-300 dark:border-sky-500/40 text-sky-900 dark:text-sky-200", children: t.imp_legend_reps }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-1 rounded-md bg-[#f4f7f4] dark:bg-[#18261c] border border-[#b8972e]/60 dark:border-[#ffd54f]/40 text-[#143316] dark:text-[#ffd54f]", children: t.imp_legend_status })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-950 dark:bg-[#070d09] dark:border dark:border-emerald-500/20 text-slate-100 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[#ffd54f] font-bold", children: t.imp_live_total_label }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-emerald-300 font-bold", children: [
                          previewResult.validRows.length,
                          " / ",
                          parsedRawRows.length,
                          " ",
                          t.imp_live_valid_rows
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sky-300 font-bold", children: [
                          t.imp_live_reps_sum,
                          " ",
                          previewResult.totalRepsSum
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-[10px]", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-1.5 py-0.5 rounded bg-emerald-900/60 text-emerald-200", children: [
                          "Fulfilled: ",
                          previewResult.statusCounts[LogStatus.Fulfilled]
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-1.5 py-0.5 rounded bg-amber-900/60 text-amber-200", children: [
                          "Partial: ",
                          previewResult.statusCounts[LogStatus.Partial]
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-200", children: [
                          "Breached: ",
                          previewResult.statusCounts[LogStatus.Breached]
                        ] })
                      ] })
                    ] }),
                    previewResult.validationIssues.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        role: "alert",
                        className: "bg-rose-50 dark:bg-rose-950/45 border border-rose-300 dark:border-rose-500/40 rounded-xl p-3 text-xs font-mono text-rose-900 dark:text-rose-200 space-y-1",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 font-bold", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                              t.imp_val_warn_title,
                              " (",
                              previewResult.validationIssues.length,
                              ")"
                            ] })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "list-disc pl-5 text-[11px] space-y-0.5 text-rose-800 dark:text-rose-300", children: previewResult.validationIssues.slice(0, 5).map((issue, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: issue.detail }, i)) })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto border border-emerald-900/10 dark:border-emerald-500/20 rounded-xl max-h-64", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left text-[11px] font-mono border-collapse", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-[#f4f7f4] dark:bg-[#16261b] border-b border-emerald-900/15 dark:border-emerald-500/20 sticky top-0 z-10", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2 text-slate-500 dark:text-slate-400 border-r border-emerald-900/10 dark:border-emerald-500/15", children: "#" }),
                        detectedColumns.map((col) => {
                          const isDate = col === mapping.dateCol;
                          const isSet = (mapping.setCols || []).includes(col);
                          const isMetric = col === mapping.metricCol;
                          const isStatus = col === mapping.statusCol;
                          const thColor = isDate ? "bg-emerald-100/90 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-200 border-emerald-300 dark:border-emerald-500/35" : isSet || isMetric ? "bg-sky-100/90 dark:bg-sky-950/80 text-sky-950 dark:text-sky-200 border-sky-300 dark:border-sky-500/35" : isStatus ? "bg-[#ffd54f]/30 dark:bg-[#ffd54f]/15 text-[#143316] dark:text-[#ffd54f] border-[#b8972e]/50 dark:border-[#ffd54f]/35" : "text-slate-600 dark:text-slate-300 border-emerald-900/10 dark:border-emerald-500/15";
                          const roleBadge = isDate ? t.imp_col_date : isMetric ? t.imp_col_metric : isSet ? "Set" : isStatus ? t.imp_col_status : null;
                          return /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "th",
                            {
                              className: `p-2 border-r whitespace-nowrap ${thColor}`,
                              children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: col }),
                                roleBadge && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1.5 py-0.5 rounded bg-white/80 dark:bg-[#0d1610]/85 text-[9px] font-extrabold uppercase", children: roleBadge })
                              ] })
                            },
                            col
                          );
                        }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2 text-[#1e4620] dark:text-[#ffd54f] bg-[#f4f7f4] dark:bg-[#16261b] whitespace-nowrap", children: t.imp_col_computed })
                      ] }) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-emerald-900/10 dark:divide-emerald-500/15 tabular-nums", children: parsedRawRows.slice(0, 10).map((row, rowIdx) => {
                        const evalInfo = previewResult.rowEvaluations[rowIdx];
                        return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-white dark:bg-[#132016] hover:bg-slate-50/70 dark:hover:bg-[#18281d]", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2 text-slate-400 dark:text-slate-500 border-r border-emerald-900/10 dark:border-emerald-500/15", children: rowIdx + 1 }),
                          detectedColumns.map((col) => {
                            const val = row[col] ?? "";
                            const isDate = col === mapping.dateCol;
                            const isSet = (mapping.setCols || []).includes(col);
                            const isMetric = col === mapping.metricCol;
                            const isStatus = col === mapping.statusCol;
                            let cellClass = "text-slate-700 dark:text-slate-300 border-emerald-900/10 dark:border-emerald-500/15";
                            if (isDate) {
                              cellClass = (evalInfo == null ? void 0 : evalInfo.dateError) !== null ? "bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 font-bold border-rose-300 dark:border-rose-500/40" : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 font-semibold border-emerald-200 dark:border-emerald-500/25";
                            } else if (isMetric) {
                              cellClass = (evalInfo == null ? void 0 : evalInfo.metricError) === "empty" ? "bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-500/35" : "bg-sky-50 dark:bg-sky-950/40 text-sky-950 dark:text-sky-200 font-bold border-sky-200 dark:border-sky-500/25";
                            } else if (isSet) {
                              cellClass = "bg-sky-50/70 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200 border-sky-200 dark:border-sky-500/20";
                            } else if (isStatus) {
                              cellClass = "bg-[#f4f7f4] dark:bg-[#18261c] text-[#143316] dark:text-[#ffd54f] font-bold border-[#d4af37]/40 dark:border-[#ffd54f]/25";
                            }
                            return /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "td",
                              {
                                className: `p-2 border-r whitespace-nowrap max-w-[160px] truncate ${cellClass}`,
                                title: val,
                                children: val || /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-300 dark:text-slate-600", children: "—" })
                              },
                              col
                            );
                          }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2 whitespace-nowrap bg-slate-50/70 dark:bg-[#0d1610]", children: (evalInfo == null ? void 0 : evalInfo.dateError) ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-rose-700 dark:text-rose-400 font-bold", children: evalInfo.dateError === "future" ? t.imp_val_future_date : t.imp_val_invalid_date }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-emerald-800 dark:text-emerald-300 font-semibold", children: evalInfo == null ? void 0 : evalInfo.normDate }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-400 dark:text-slate-500", children: "·" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sky-800 dark:text-sky-300 font-bold", children: (evalInfo == null ? void 0 : evalInfo.metricActual) ?? "—" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-400 dark:text-slate-500", children: "·" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1.5 py-0.5 rounded bg-[#ffd54f]/35 dark:bg-[#ffd54f]/20 text-[#143316] dark:text-[#ffd54f] font-bold text-[10px]", children: evalInfo == null ? void 0 : evalInfo.status })
                          ] }) })
                        ] }, rowIdx);
                      }) })
                    ] }) })
                  ] })
                ] }),
                step === "preview" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-950 dark:bg-[#070d09] border border-slate-800 dark:border-emerald-500/20 rounded-2xl p-4 text-slate-100 flex flex-wrap items-center justify-between gap-3 font-mono text-xs", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-[#ffd54f] font-bold", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-4 h-4 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_merkle_badge })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 tabular-nums", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-emerald-400 font-bold", children: [
                        t.imp_preview_ready,
                        " ",
                        previewResult.validRows.length
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sky-300 font-bold", children: [
                        t.imp_live_reps_sum,
                        " ",
                        previewResult.totalRepsSum
                      ] }),
                      previewResult.skippedCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-amber-400", children: [
                        t.imp_preview_skipped,
                        " ",
                        previewResult.skippedCount
                      ] })
                    ] })
                  ] }),
                  previewResult.validationIssues.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      role: "alert",
                      className: "bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 rounded-xl p-3 text-xs font-mono text-amber-950 dark:text-amber-200 space-y-1",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 font-bold", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                            t.imp_val_warn_title,
                            " (",
                            previewResult.validationIssues.length,
                            ")"
                          ] })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "list-disc pl-5 text-[11px] space-y-0.5 text-amber-900 dark:text-amber-300", children: previewResult.validationIssues.slice(0, 5).map((issue, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: issue.detail }, i)) })
                      ]
                    }
                  ),
                  previewResult.validRows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6 bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-500/40 rounded-xl text-center text-xs font-mono text-rose-800 dark:text-rose-200", children: t.imp_err_no_valid }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto border border-emerald-900/10 dark:border-emerald-500/20 rounded-xl max-h-72 bg-white dark:bg-[#0d1610]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-left text-xs font-mono", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-[#f4f7f4] dark:bg-[#16261b] border-b border-emerald-900/10 dark:border-emerald-500/20 text-slate-600 dark:text-slate-300 sticky top-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_date }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_status }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_metric }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_target }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-2.5", children: t.imp_col_friction })
                    ] }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-emerald-900/10 dark:divide-emerald-500/15 tabular-nums", children: previewResult.validRows.slice(0, 50).map((row, idx) => {
                      const pct = typeof row.metricActual === "number" && typeof row.metricTarget === "number" && row.metricTarget > 0 ? Math.round(row.metricActual / row.metricTarget * 1e3) / 10 : null;
                      const isOver = typeof row.metricActual === "number" && typeof row.metricTarget === "number" && row.metricTarget > 0 && (row.metricActual > row.metricTarget || pct !== null && pct > 100);
                      return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-white dark:bg-[#132016]", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2.5 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap", children: row.date }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2.5 font-bold whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "span",
                          {
                            className: row.status === LogStatus.Fulfilled ? "text-emerald-700 dark:text-emerald-400" : row.status === LogStatus.Partial ? "text-amber-700 dark:text-amber-400" : row.status === LogStatus.Exempt ? "text-sky-700 dark:text-sky-400" : "text-rose-700 dark:text-rose-400",
                            children: row.status
                          }
                        ) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2.5 text-slate-700 dark:text-slate-300 max-w-[180px] truncate", children: typeof row.metricActual === "number" ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-900 dark:text-slate-100", children: row.metricActual }) : row.metricValue !== null && row.metricValue !== void 0 ? typeof row.metricValue === "object" ? JSON.stringify(row.metricValue) : String(row.metricValue) : "—" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap", children: typeof row.metricTarget === "number" && row.metricTarget > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: row.metricTarget }),
                          pct !== null && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                            "span",
                            {
                              className: `px-1.5 py-0.5 rounded font-extrabold text-[10px] ${isOver ? "bg-[#ffd54f] text-[#143316]" : pct < 100 ? "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300/80 dark:border-amber-500/40" : "bg-emerald-50 dark:bg-emerald-950/60 text-[#1e4620] dark:text-emerald-200 border border-emerald-900/15 dark:border-emerald-500/35"}`,
                              children: [
                                pct.toFixed(1),
                                "%"
                              ]
                            }
                          )
                        ] }) : "—" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-2.5 text-slate-600 dark:text-slate-400 max-w-[240px] truncate", children: row.frictionNote || "—" })
                      ] }, `${row.date}-${idx}`);
                    }) })
                  ] }) })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 border-t border-emerald-900/10 dark:border-emerald-500/15 bg-[#f4f7f4]/80 dark:bg-[#0d1610] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3", children: [
                step === "source" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onCancel,
                    disabled: isSubmitting,
                    className: "min-h-[48px] px-5 py-2.5 bg-white dark:bg-[#18261c] hover:bg-slate-100 dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-mono font-bold uppercase tracking-wider cursor-pointer",
                    children: t.na_cancel
                  }
                ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setStep(step === "preview" && sourceMode !== "manual" ? "mapping" : "source"),
                    disabled: isSubmitting,
                    className: "min-h-[48px] px-5 py-2.5 bg-white dark:bg-[#18261c] hover:bg-slate-100 dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-4 h-4 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_back_btn })
                    ]
                  }
                ),
                step === "source" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleParseSource,
                    className: "min-h-[48px] px-6 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] text-white rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: sourceMode === "manual" ? t.imp_next_preview_btn : t.imp_parse_btn }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4 text-[#ffd54f] shrink-0" })
                    ]
                  }
                ),
                step === "mapping" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleGoToPreview,
                    disabled: !mapping.dateCol,
                    className: "min-h-[48px] px-6 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] disabled:opacity-45 text-white rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_next_preview_btn }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4 text-[#ffd54f] shrink-0" })
                    ]
                  }
                ),
                step === "preview" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: handleFinalizeImport,
                    disabled: isSubmitting || previewResult.validRows.length === 0,
                    className: "min-h-[48px] px-6 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] disabled:opacity-45 text-white rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm",
                    children: isSubmitting ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-4 h-4 text-[#ffd54f] animate-spin shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.imp_submitting })
                    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isStagedMode ? t.imp_stage_submit_btn : t.imp_submit_btn })
                    ] })
                  }
                )
              ] })
            ]
          }
        )
      }
    ),
    document.body
  );
}
export {
  analyzeCsvColumnMapping,
  autoDetectColumnMapping,
  buildL2StructuredMetricValue,
  buildSignedLogsFromImport,
  ImportDataWizardModal as default,
  normalizeImportedDate,
  normalizeImportedMetricValue,
  normalizeImportedStatus,
  parseCsvMatrix,
  parseImportedFiniteNumber,
  parseJsonRecords
};
