import { P as createLucideIcon, u as useLanguage, r as reactExports, a as splitMnemonicWords, i as reactDomExports, j as jsxRuntimeExports, X, as as ShieldCheck, U as Upload, aU as HardDrive, aV as E2EE_FORMAT_VERSION, aW as E2EE_LOCAL_EMERGENCY_FORMAT, T as TriangleAlert, L as Lock, K as KeyRound, l as CircleCheck, R as RefreshCw, O as isE2eeInvalidRecoveryKeyError, ao as isE2eeInvalidPinError, aX as isEncryptedAtlasEnvelope, aY as isLocalEncryptedEmergencyEnvelope, s as sanitizeE2eeSecretInput, aZ as E2EE_PBKDF2_ITERATIONS, f as validateE2eeUnlockPinFormat, a_ as deriveE2eeAesKey, a$ as executeCryptoTask, b0 as decryptEnvelopeWithAesGcm, c as validateRecoveryInput, b1 as decryptEnvelopeWithRecoveryKey, b2 as decryptLocalEmergencyEnvelope, b3 as parseAndValidateBackupPayload, b4 as verifyLogSignature, b5 as computeMerkleRoot } from "./index-CCZG0LxD.js";
/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4", key: "1pf5j1" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "m3 15 2 2 4-4", key: "1lhrkk" }]
];
const FileCheck2 = createLucideIcon("file-check-2", __iconNode);
function hasValidWrappedDek(wrapped) {
  return Boolean(
    wrapped && typeof wrapped === "object" && typeof wrapped.iv === "string" && typeof wrapped.ciphertext === "string" && wrapped.iv.length > 0 && wrapped.ciphertext.length > 0
  );
}
function formatCompactBytes(bytes, kbUnit) {
  if (!bytes || bytes <= 0) return `0 ${kbUnit}`;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} ${kbUnit}`;
}
async function verifyBackupSnapshotInMemory(params) {
  const startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
  const cleanText = (params.rawText || "").trim();
  if (!cleanText) {
    throw new Error(params.messages.emptyFile);
  }
  let parsedRaw;
  try {
    parsedRaw = JSON.parse(cleanText);
  } catch {
    throw new Error(params.messages.invalidJson);
  }
  let decryptedPayload;
  let detectedFormat;
  if (isEncryptedAtlasEnvelope(parsedRaw)) {
    detectedFormat = E2EE_FORMAT_VERSION;
    const envelopeIterations = parsedRaw.iterations || E2EE_PBKDF2_ITERATIONS;
    if (params.secretMode === "pin") {
      const cleanPin = sanitizeE2eeSecretInput(params.pin || "", 64);
      if (!validateE2eeUnlockPinFormat(cleanPin)) {
        throw new Error(params.messages.invalidPinFormat);
      }
      if (hasValidWrappedDek(parsedRaw.wrapped_dek_pin)) {
        const kek = await deriveE2eeAesKey(cleanPin, parsedRaw.client_salt, envelopeIterations);
        const unwrapped = await executeCryptoTask({
          type: "UNWRAP_DEK_AND_DECRYPT",
          envelope: parsedRaw,
          wrappedDek: parsedRaw.wrapped_dek_pin,
          kek,
          errorKind: "pin"
        });
        decryptedPayload = unwrapped.payload;
      } else if (hasValidWrappedDek(parsedRaw.wrapped_dek_recovery)) {
        throw new Error(params.messages.noPinWrap);
      } else {
        const legacyKek = await deriveE2eeAesKey(
          cleanPin,
          parsedRaw.client_salt,
          envelopeIterations
        );
        decryptedPayload = await decryptEnvelopeWithAesGcm(parsedRaw, legacyKek);
      }
    } else {
      const cleanRecovery = (params.mnemonic || "").trim();
      if (!validateRecoveryInput(cleanRecovery)) {
        throw new Error(params.messages.invalidRecoveryFormat);
      }
      const recovered = await decryptEnvelopeWithRecoveryKey(parsedRaw, cleanRecovery);
      decryptedPayload = recovered.payload;
    }
  } else if (isLocalEncryptedEmergencyEnvelope(parsedRaw)) {
    detectedFormat = E2EE_LOCAL_EMERGENCY_FORMAT;
    decryptedPayload = await decryptLocalEmergencyEnvelope(parsedRaw);
  } else {
    detectedFormat = "JSON_PLAIN";
    decryptedPayload = parsedRaw;
  }
  const validated = parseAndValidateBackupPayload(decryptedPayload);
  if (!validated) {
    throw new Error(params.messages.invalidSchema);
  }
  let tamperedCount = 0;
  for (const log of validated.execution_logs) {
    const valid = await verifyLogSignature(log);
    if (!valid) {
      tamperedCount++;
    }
  }
  const logHashes = validated.execution_logs.map((l) => l.hash || "").filter(Boolean);
  const merkleRoot = logHashes.length > 0 ? await computeMerkleRoot(logHashes) : "MERKLE_EMPTY";
  const elapsed = (typeof performance !== "undefined" ? performance.now() : Date.now()) - startedAt;
  return {
    format: detectedFormat,
    contractsCount: validated.contracts.length,
    logsCount: validated.execution_logs.length,
    merkleIntact: tamperedCount === 0,
    tamperedCount,
    merkleRoot,
    verifiedAt: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }),
    durationMs: Math.max(1, Math.round(elapsed))
  };
}
function inspectLoadedBackupMetadata(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (isEncryptedAtlasEnvelope(parsed)) {
      return {
        format: "e2ee_v1",
        hasPinWrap: hasValidWrappedDek(parsed.wrapped_dek_pin),
        hasRecoveryWrap: hasValidWrappedDek(parsed.wrapped_dek_recovery)
      };
    }
    if (isLocalEncryptedEmergencyEnvelope(parsed)) {
      return { format: "local_emergency", hasPinWrap: false, hasRecoveryWrap: false };
    }
    return { format: "plain_json", hasPinWrap: false, hasRecoveryWrap: false };
  } catch {
    return { format: "invalid_json", hasPinWrap: false, hasRecoveryWrap: false };
  }
}
function PinField({
  id,
  label,
  value,
  autoComplete = "one-time-code",
  placeholder,
  onChange
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "label",
      {
        htmlFor: id,
        className: "block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300 mb-1",
        children: label
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        id,
        type: "password",
        inputMode: "text",
        maxLength: 64,
        autoComplete,
        autoCapitalize: "none",
        autoCorrect: "off",
        spellCheck: false,
        "data-lpignore": "true",
        "data-1password-ignore": "true",
        value,
        placeholder,
        onChange: (e) => onChange(sanitizeE2eeSecretInput(e.target.value, 64)),
        onKeyDown: (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        className: "w-full min-h-[48px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] px-3.5 py-2.5 rounded-xl font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
      }
    )
  ] });
}
function BackupSelfTestModal({
  isOpen,
  stagedArtifact,
  onClose
}) {
  const { t } = useLanguage();
  const filePickerRef = reactExports.useRef(null);
  const [loadedFile, setLoadedFile] = reactExports.useState(null);
  const [secretMode, setSecretMode] = reactExports.useState("pin");
  const [pinInput, setPinInput] = reactExports.useState("");
  const [mnemonicInput, setMnemonicInput] = reactExports.useState("");
  const [isTesting, setIsTesting] = reactExports.useState(false);
  const [testError, setTestError] = reactExports.useState(null);
  const [report, setReport] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    setLoadedFile(null);
    setPinInput("");
    setMnemonicInput("");
    setTestError(null);
    setReport(null);
    setSecretMode("pin");
  }, [isOpen]);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isTesting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isTesting, onClose]);
  const envelopeMeta = reactExports.useMemo(
    () => loadedFile ? inspectLoadedBackupMetadata(loadedFile.text) : null,
    [loadedFile]
  );
  const mnemonicWordCount = reactExports.useMemo(() => splitMnemonicWords(mnemonicInput).length, [mnemonicInput]);
  const loadSnapshotText = (name, text, byteSize) => {
    const meta = inspectLoadedBackupMetadata(text);
    setLoadedFile({
      name,
      text,
      bytes: byteSize ?? new TextEncoder().encode(text).length
    });
    setTestError(null);
    setReport(null);
    if (meta.format === "e2ee_v1" && !meta.hasPinWrap && meta.hasRecoveryWrap) {
      setSecretMode("mnemonic");
    } else if (meta.format === "e2ee_v1" && meta.hasPinWrap) {
      setSecretMode("pin");
    }
  };
  const handleFileChange = async (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      loadSnapshotText(file.name, text, file.size);
    } catch (err) {
      setTestError((err == null ? void 0 : err.message) || t.restore_error);
    }
  };
  const handleRunSelfTest = async () => {
    if (isTesting) return;
    setTestError(null);
    setReport(null);
    if (!loadedFile) {
      setTestError(t.set_selftest_err_no_file);
      return;
    }
    setIsTesting(true);
    try {
      const res = await verifyBackupSnapshotInMemory({
        rawText: loadedFile.text,
        secretMode,
        pin: pinInput,
        mnemonic: mnemonicInput,
        messages: {
          emptyFile: t.set_err_empty_file,
          invalidJson: t.set_err_invalid_json,
          invalidPinFormat: t.set_selftest_err_pin_format,
          noPinWrap: t.set_selftest_err_no_pin_wrap,
          invalidRecoveryFormat: t.rec_err_invalid_format,
          invalidSchema: t.set_err_invalid_json
        }
      });
      setReport(res);
    } catch (err) {
      if (isE2eeInvalidRecoveryKeyError(err)) {
        setTestError(t.rec_err_wrong_phrase);
      } else if (isE2eeInvalidPinError(err)) {
        setTestError(t.set_e2ee_err_wrong_pin);
      } else {
        setTestError((err == null ? void 0 : err.message) || t.restore_error);
      }
    } finally {
      setIsTesting(false);
    }
  };
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.set_selftest_modal_title,
        "data-testid": "self-test-recovery-modal",
        onClick: () => {
          if (!isTesting) onClose();
        },
        className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/20 dark:border-emerald-500/20 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#143316] text-white px-5 py-4 border-b border-[#ffd54f]/30 flex items-start justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] border border-[#ffd54f]/40 text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FileCheck2, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold tracking-tight text-white break-words", children: t.set_selftest_modal_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-emerald-100/80 mt-0.5 break-words", children: t.set_selftest_modal_desc })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: isTesting,
                    onClick: onClose,
                    "aria-label": t.act_btn_close,
                    className: "min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl text-emerald-100 hover:text-white hover:bg-[#1e4620] transition-colors cursor-pointer shrink-0 disabled:opacity-50",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-4 overflow-y-auto", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-xl bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 flex items-start gap-2.5 text-[11px] font-mono text-[#143316] dark:text-emerald-200", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0 mt-0.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "leading-relaxed break-words", children: t.set_selftest_readonly_note })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    ref: filePickerRef,
                    "data-testid": "self-test-file-input",
                    type: "file",
                    accept: "application/json,.json",
                    onChange: handleFileChange,
                    className: "hidden"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: isTesting,
                      onClick: () => {
                        var _a;
                        return (_a = filePickerRef.current) == null ? void 0 : _a.click();
                      },
                      className: "w-full min-h-[48px] px-4 py-2.5 bg-[#1e4620] hover:bg-[#143316] disabled:opacity-50 text-white rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.set_selftest_pick_file })
                      ]
                    }
                  ),
                  stagedArtifact && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: isTesting,
                      "data-testid": "self-test-use-staged-btn",
                      onClick: () => loadSnapshotText(
                        stagedArtifact.filename,
                        stagedArtifact.jsonText,
                        stagedArtifact.byteSize
                      ),
                      className: "w-full min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15 border border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(HardDrive, { className: "w-3.5 h-3.5 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.set_selftest_use_staged_btn })
                      ]
                    }
                  )
                ] }),
                loadedFile && envelopeMeta && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#143316] border border-[#ffd54f]/25 rounded-xl p-3 text-xs font-mono text-emerald-100 flex flex-wrap items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase text-emerald-200/70", children: t.set_selftest_file_loaded }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-white truncate", children: loadedFile.name })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 shrink-0 text-[11px] tabular-nums", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[#ffd54f] font-bold", children: envelopeMeta.format === "e2ee_v1" ? E2EE_FORMAT_VERSION : envelopeMeta.format === "local_emergency" ? E2EE_LOCAL_EMERGENCY_FORMAT : envelopeMeta.format === "plain_json" ? "JSON" : "INVALID" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-emerald-200/75", children: [
                      "· ",
                      formatCompactBytes(loadedFile.bytes, t.unit_kb)
                    ] })
                  ] })
                ] }),
                (envelopeMeta == null ? void 0 : envelopeMeta.format) === "local_emergency" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/50 rounded-xl flex items-start gap-2.5 text-xs text-amber-950 dark:text-[#ffd54f]", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-amber-700 dark:text-[#ffd54f] shrink-0 mt-0.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 space-y-0.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-mono font-bold break-words", children: t.set_e2ee_local_v1_notice_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "leading-relaxed text-amber-900/90 dark:text-amber-200/90 break-words", children: t.set_e2ee_local_v1_notice_desc })
                  ] })
                ] }),
                (!envelopeMeta || envelopeMeta.format === "e2ee_v1") && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        disabled: isTesting,
                        onClick: () => {
                          setSecretMode("pin");
                          setTestError(null);
                        },
                        className: `min-h-[48px] px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${secretMode === "pin" ? "bg-[#1e4620] text-[#ffd54f] border-[#1e4620]" : "bg-[#f4f7f4] dark:bg-[#0d1610] text-slate-700 dark:text-slate-300 border-emerald-900/15 dark:border-emerald-500/20 hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-3.5 h-3.5 shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.set_selftest_mode_pin })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        disabled: isTesting,
                        onClick: () => {
                          setSecretMode("mnemonic");
                          setTestError(null);
                        },
                        className: `min-h-[48px] px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${secretMode === "mnemonic" ? "bg-[#1e4620] text-[#ffd54f] border-[#1e4620]" : "bg-[#f4f7f4] dark:bg-[#0d1610] text-slate-700 dark:text-slate-300 border-emerald-900/15 dark:border-emerald-500/20 hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { className: "w-3.5 h-3.5 shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.set_selftest_mode_mnemonic })
                        ]
                      }
                    )
                  ] }),
                  secretMode === "pin" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                    PinField,
                    {
                      id: "atlas-selftest-pin",
                      label: t.set_selftest_pin_label,
                      value: pinInput,
                      autoComplete: "one-time-code",
                      placeholder: t.set_selftest_pin_placeholder,
                      onChange: (nextVal) => {
                        setPinInput(nextVal);
                        setTestError(null);
                      }
                    }
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "label",
                        {
                          htmlFor: "atlas-selftest-mnemonic",
                          className: "text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300",
                          children: t.rec_input_label
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-mono font-bold text-[#1e4620] dark:text-[#ffd54f] tabular-nums", children: [
                        mnemonicWordCount,
                        " / 12"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "textarea",
                      {
                        id: "atlas-selftest-mnemonic",
                        rows: 3,
                        value: mnemonicInput,
                        onChange: (e) => {
                          setMnemonicInput(e.target.value);
                          setTestError(null);
                        },
                        placeholder: t.rec_input_placeholder,
                        className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] px-3.5 py-2.5 rounded-xl font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none resize-none"
                      }
                    )
                  ] })
                ] }),
                testError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    role: "alert",
                    "data-testid": "self-test-error",
                    className: "p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 rounded-xl flex items-start gap-2 text-xs font-mono text-rose-800 dark:text-rose-300",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: testError })
                    ]
                  }
                ),
                report && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    "data-testid": "self-test-result-card",
                    className: `rounded-xl p-4 space-y-3 border ${report.merkleIntact ? "bg-emerald-950 border-emerald-700/70 text-emerald-100" : "bg-amber-950 border-amber-600/70 text-amber-100"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5", children: [
                        report.merkleIntact ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5 text-emerald-400 shrink-0 mt-0.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-5 h-5 text-amber-400 shrink-0 mt-0.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-mono font-black tracking-wide break-words", children: report.merkleIntact ? t.set_selftest_pass_badge : `${t.set_selftest_warn_tamper} ${report.tamperedCount}` }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] font-mono text-slate-300 mt-0.5 tabular-nums", children: [
                            report.verifiedAt,
                            " · ",
                            report.durationMs,
                            " ms"
                          ] })
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 font-mono text-xs tabular-nums", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-slate-400 uppercase", children: t.set_selftest_stat_format }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-white truncate", children: report.format })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-slate-400 uppercase", children: t.set_selftest_stat_merkle }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "div",
                            {
                              className: `font-bold ${report.merkleIntact ? "text-emerald-400" : "text-amber-300"}`,
                              children: report.merkleIntact ? report.logsCount === 0 ? t.hc_merkle_empty : t.hc_merkle_valid : t.hc_merkle_tampered
                            }
                          )
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-slate-400 uppercase", children: t.set_selftest_stat_contracts }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-white", children: report.contractsCount })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-slate-400 uppercase", children: t.set_selftest_stat_logs }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-white", children: report.logsCount })
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[10px] font-mono text-slate-300 break-all bg-slate-900/60 border border-slate-800 rounded-lg px-2.5 py-1.5", children: [
                        "Merkle Root: ",
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[#ffd54f] select-all", children: report.merkleRoot })
                      ] })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-2.5 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: isTesting || !loadedFile,
                      "data-testid": "self-test-run-btn",
                      onClick: () => void handleRunSelfTest(),
                      className: "flex-1 min-h-[48px] px-4 py-2.5 bg-[#ffd54f] hover:bg-[#ffe082] disabled:opacity-50 text-[#143316] rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs",
                      children: [
                        isTesting ? /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-4 h-4 animate-spin shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4 shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isTesting ? t.set_selftest_running : t.set_selftest_run_btn })
                      ]
                    }
                  ),
                  report && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      disabled: isTesting,
                      onClick: () => {
                        setLoadedFile(null);
                        setPinInput("");
                        setMnemonicInput("");
                        setReport(null);
                        setTestError(null);
                      },
                      className: "min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-slate-200 dark:hover:bg-[#1a2c1e] border border-transparent dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer",
                      children: t.set_selftest_retest_btn
                    }
                  )
                ] })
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
  BackupSelfTestModal as default,
  verifyBackupSnapshotInMemory
};
