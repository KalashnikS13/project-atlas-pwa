import { u as useLanguage, r as reactExports, h as hasStoredE2eePinVerifier, j as jsxRuntimeExports, L as Lock, T as TriangleAlert, E as E2EE_MAX_PIN_LENGTH, s as sanitizeE2eeSecretInput, a as splitMnemonicWords, v as validateMnemonicPhrase, R as RefreshCw, K as KeyRound, b as E2EE_LEGACY_MIN_PIN_LENGTH, c as validateRecoveryInput, d as clearE2eeSession, e as validateE2eePinFormat, f as validateE2eeUnlockPinFormat } from "./index-CCZG0LxD.js";
const E2EE_DECRYPT_TIMEOUT_MS = 1e4;
const E2EE_DECRYPT_TIMEOUT_CODE = "E2EE_DECRYPT_TIMEOUT";
function withDecryptionTimeout(promise, timeoutMs = E2EE_DECRYPT_TIMEOUT_MS) {
  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(E2EE_DECRYPT_TIMEOUT_CODE));
    }, timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer !== null) {
      clearTimeout(timer);
    }
  });
}
function E2EEUnlockModal({
  unlockRequest,
  externalError,
  externalCorruptionAlert,
  isEmergencyResetting,
  onClearExternalError,
  onSubmitPin,
  onSubmitRecovery,
  onResetStaleLocal,
  onOpenOfflineRestore,
  onEmergencyResetVault
}) {
  const { t } = useLanguage();
  const [unlockMode, setUnlockMode] = reactExports.useState("pin");
  const [pinInput, setPinInput] = reactExports.useState("");
  const [recoveryInput, setRecoveryInput] = reactExports.useState("");
  const [localError, setLocalError] = reactExports.useState(null);
  const [localCorruptionAlert, setLocalCorruptionAlert] = reactExports.useState(false);
  const [isUnlocking, setIsUnlocking] = reactExports.useState(false);
  const [showEmergencyResetConfirm, setShowEmergencyResetConfirm] = reactExports.useState(false);
  const [isShakingPin, setIsShakingPin] = reactExports.useState(false);
  const isOpen = Boolean(unlockRequest);
  const requiresStrictNewLength = Boolean(unlockRequest == null ? void 0 : unlockRequest.pendingCreate) && !hasStoredE2eePinVerifier();
  const triggerPinShake = () => {
    setIsShakingPin(false);
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => setIsShakingPin(true));
    } else {
      setIsShakingPin(true);
    }
  };
  reactExports.useEffect(() => {
    if (!isShakingPin) return;
    const timer = setTimeout(() => setIsShakingPin(false), 420);
    return () => clearTimeout(timer);
  }, [isShakingPin]);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    setUnlockMode("pin");
    setPinInput("");
    setRecoveryInput("");
    setLocalError(null);
    setLocalCorruptionAlert(false);
    setIsUnlocking(false);
    setShowEmergencyResetConfirm(false);
    setIsShakingPin(false);
  }, [isOpen]);
  if (!unlockRequest) {
    return null;
  }
  const displayedError = localError || externalError;
  const displayedCorruptionAlert = localCorruptionAlert || externalCorruptionAlert;
  const clearErrors = () => {
    if (localError) setLocalError(null);
    if (localCorruptionAlert) setLocalCorruptionAlert(false);
    onClearExternalError();
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isUnlocking || isEmergencyResetting) return;
    const isPendingCreate = Boolean(unlockRequest.pendingCreate);
    if (unlockMode === "recovery" && !isPendingCreate) {
      if (!validateRecoveryInput(recoveryInput)) {
        setLocalError(t.set_e2ee_err_recovery_format);
        return;
      }
      setIsUnlocking(true);
      setLocalError(null);
      setLocalCorruptionAlert(false);
      onClearExternalError();
      try {
        await withDecryptionTimeout(
          onSubmitRecovery(recoveryInput, unlockRequest),
          E2EE_DECRYPT_TIMEOUT_MS
        );
        setRecoveryInput("");
        setUnlockMode("pin");
      } catch (err) {
        if ((err == null ? void 0 : err.message) === E2EE_DECRYPT_TIMEOUT_CODE) {
          clearE2eeSession(false);
          setLocalCorruptionAlert(true);
          setLocalError(t.e2ee_decrypt_corrupted_err);
        } else if (err == null ? void 0 : err.message) {
          setLocalError(err.message);
        }
      } finally {
        setIsUnlocking(false);
      }
      return;
    }
    const cleanPin = sanitizeE2eeSecretInput(
      pinInput,
      requiresStrictNewLength ? E2EE_MAX_PIN_LENGTH : 64
    );
    const formatOk = requiresStrictNewLength ? validateE2eePinFormat(cleanPin) : validateE2eeUnlockPinFormat(cleanPin);
    if (!formatOk) {
      setLocalError(requiresStrictNewLength ? t.set_e2ee_err_length : t.set_e2ee_err_unlock_length);
      triggerPinShake();
      return;
    }
    setIsUnlocking(true);
    setLocalError(null);
    setLocalCorruptionAlert(false);
    onClearExternalError();
    try {
      await withDecryptionTimeout(
        onSubmitPin(cleanPin, unlockRequest),
        E2EE_DECRYPT_TIMEOUT_MS
      );
      setPinInput("");
    } catch (err) {
      triggerPinShake();
      if ((err == null ? void 0 : err.message) === E2EE_DECRYPT_TIMEOUT_CODE) {
        clearE2eeSession(false);
        setLocalCorruptionAlert(true);
        setLocalError(t.e2ee_decrypt_corrupted_err);
      } else if (err == null ? void 0 : err.message) {
        setLocalError(err.message);
      }
    } finally {
      setIsUnlocking(false);
    }
  };
  const handleResetStaleClick = async () => {
    if (isUnlocking || isEmergencyResetting) return;
    setIsUnlocking(true);
    setLocalError(null);
    onClearExternalError();
    try {
      await onResetStaleLocal();
      setPinInput("");
    } catch (err) {
      setLocalError((err == null ? void 0 : err.message) || t.status_error);
    } finally {
      setIsUnlocking(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": t.e2ee_unlock_title,
      onClick: (e) => e.stopPropagation(),
      className: "fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          onSubmit: handleSubmit,
          onClick: (e) => e.stopPropagation(),
          className: `bg-white dark:bg-[#132016] border border-emerald-900/20 dark:border-emerald-500/20 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 transition-colors ${isShakingPin ? "atlas-animate-pin-shake" : ""}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-xl bg-[#1e4620] text-[#ffd54f] flex items-center justify-center shrink-0 shadow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-5 h-5" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold text-slate-900 dark:text-slate-100 break-words", children: t.e2ee_unlock_title }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed break-words", children: unlockRequest.pendingCreate ? t.e2ee_init_create_desc : t.e2ee_unlock_desc })
              ] })
            ] }),
            !unlockRequest.pendingCreate && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setUnlockMode("pin");
                    clearErrors();
                  },
                  className: `min-h-[40px] px-3 py-1.5 rounded-xl font-mono text-xs font-bold border transition-colors cursor-pointer ${unlockMode === "pin" ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f]" : "bg-[#f4f7f4] dark:bg-[#0d1610] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15"}`,
                  children: t.e2ee_unlock_mode_pin
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setUnlockMode("recovery");
                    clearErrors();
                  },
                  className: `min-h-[40px] px-3 py-1.5 rounded-xl font-mono text-xs font-bold border transition-colors cursor-pointer ${unlockMode === "recovery" ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f]" : "bg-[#f4f7f4] dark:bg-[#0d1610] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15"}`,
                  children: t.e2ee_unlock_mode_recovery
                }
              )
            ] }),
            displayedError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700/60 text-rose-800 dark:text-rose-300 px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-start gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: displayedError })
            ] }),
            unlockMode === "pin" || unlockRequest.pendingCreate ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "label",
                  {
                    htmlFor: "atlas-e2ee-pin-input",
                    className: "block text-[11px] font-mono uppercase font-bold text-slate-600 dark:text-slate-300",
                    children: t.e2ee_unlock_pin_label
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums", children: [
                  pinInput.length,
                  " / ",
                  requiresStrictNewLength ? `6–${E2EE_MAX_PIN_LENGTH}` : `4–${E2EE_MAX_PIN_LENGTH}`
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: "atlas-e2ee-pin-input",
                  name: "atlas-pin-code",
                  type: "password",
                  inputMode: "text",
                  maxLength: requiresStrictNewLength ? E2EE_MAX_PIN_LENGTH : 64,
                  autoFocus: true,
                  autoComplete: "one-time-code",
                  autoCapitalize: "none",
                  autoCorrect: "off",
                  spellCheck: false,
                  "data-lpignore": "true",
                  "data-1password-ignore": "true",
                  value: pinInput,
                  onChange: (e) => {
                    setPinInput(
                      sanitizeE2eeSecretInput(
                        e.target.value,
                        requiresStrictNewLength ? E2EE_MAX_PIN_LENGTH : 64
                      )
                    );
                    clearErrors();
                  },
                  placeholder: t.e2ee_unlock_pin_placeholder,
                  className: "w-full min-h-[48px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/20 dark:border-emerald-500/20 focus:border-[#1e4620] dark:focus:border-[#ffd54f] focus:bg-white dark:focus:bg-[#132016] rounded-xl px-4 py-2.5 font-mono text-base tracking-widest text-slate-900 dark:text-slate-100 focus:outline-none"
                },
                "atlas-e2ee-pin-input"
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-500 dark:text-slate-400 leading-snug", children: requiresStrictNewLength ? t.e2ee_pin_passphrase_hint : t.e2ee_unlock_passphrase_hint })
            ] }, "atlas-unlock-pin-panel") : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "label",
                    {
                      htmlFor: "atlas-e2ee-recovery-input",
                      className: "block text-[11px] font-mono uppercase font-bold text-slate-600 dark:text-slate-300",
                      children: t.set_e2ee_recover_key_label
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: `text-[11px] font-mono font-bold tabular-nums ${validateMnemonicPhrase(recoveryInput) ? "text-emerald-700 dark:text-emerald-400" : splitMnemonicWords(recoveryInput).length === 12 ? "text-amber-700 dark:text-[#ffd54f]" : "text-slate-500 dark:text-slate-400"}`,
                      children: [
                        t.set_e2ee_recovery_words_count,
                        " ",
                        splitMnemonicWords(recoveryInput).length,
                        " / 12"
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "textarea",
                  {
                    id: "atlas-e2ee-recovery-input",
                    name: "atlas-bip39-recovery",
                    rows: 3,
                    inputMode: "text",
                    autoFocus: true,
                    autoComplete: "off",
                    spellCheck: false,
                    autoCapitalize: "none",
                    autoCorrect: "off",
                    value: recoveryInput,
                    onChange: (e) => {
                      setRecoveryInput(e.target.value);
                      clearErrors();
                    },
                    placeholder: t.set_e2ee_recover_key_placeholder,
                    className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/20 dark:border-emerald-500/20 focus:border-[#1e4620] dark:focus:border-[#ffd54f] focus:bg-white dark:focus:bg-[#132016] rounded-xl px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                  },
                  "atlas-e2ee-recovery-input"
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onOpenOfflineRestore,
                  className: "w-full min-h-[40px] px-3 py-1.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 font-mono text-[11px] font-bold rounded-xl transition-colors cursor-pointer",
                  children: t.app_offline_restore_btn
                }
              )
            ] }, "atlas-unlock-recovery-panel"),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "submit",
                disabled: isUnlocking || (unlockMode === "pin" || unlockRequest.pendingCreate ? sanitizeE2eeSecretInput(pinInput, 64).length < E2EE_LEGACY_MIN_PIN_LENGTH : !recoveryInput.trim()),
                className: "w-full min-h-[48px] bg-[#1e4620] hover:bg-[#143316] text-white font-mono text-xs font-bold py-3 px-5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
                children: [
                  isUnlocking ? /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-4 h-4 animate-spin text-[#ffd54f]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { className: "w-4 h-4 text-[#ffd54f]" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isUnlocking ? t.e2ee_unlock_loading : unlockRequest.pendingCreate ? t.e2ee_init_create_btn : t.e2ee_unlock_btn })
                ]
              }
            ),
            unlockRequest.pendingCreate && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                disabled: isUnlocking || isEmergencyResetting,
                onClick: () => void handleResetStaleClick(),
                className: "w-full min-h-[42px] px-4 py-2 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-emerald-900/15 dark:border-emerald-500/20 hover:border-rose-300 dark:hover:border-rose-700/60 text-slate-700 dark:text-slate-300 hover:text-rose-800 dark:hover:text-rose-300 font-mono text-[11px] font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50",
                children: t.e2ee_init_reset_local_btn
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-3 border-t border-emerald-900/10 dark:border-emerald-500/15 text-center", children: !showEmergencyResetConfirm ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                disabled: isUnlocking || isEmergencyResetting,
                onClick: () => {
                  clearErrors();
                  setShowEmergencyResetConfirm(true);
                },
                className: `w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-mono font-bold underline underline-offset-4 transition-colors cursor-pointer disabled:opacity-50 ${displayedCorruptionAlert ? "bg-rose-700 hover:bg-rose-800 border-rose-800 text-white shadow-sm" : "bg-rose-50/70 dark:bg-rose-950/35 hover:bg-rose-100 dark:hover:bg-rose-950/60 border-rose-200 dark:border-rose-700/50 text-rose-700 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-200"}`,
                children: t.e2ee_forgot_all_link_btn
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700/60 text-left space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200 font-semibold leading-relaxed", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: t.e2ee_reset_scratch_warning })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: isEmergencyResetting,
                    onClick: () => void onEmergencyResetVault(),
                    className: "flex-1 min-h-[40px] px-3 py-2 bg-rose-700 hover:bg-rose-800 text-white font-mono text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50",
                    children: [
                      isEmergencyResetting && /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3.5 h-3.5 animate-spin shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isEmergencyResetting ? t.e2ee_reset_scratch_loading : t.e2ee_reset_scratch_confirm })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: isEmergencyResetting,
                    onClick: () => setShowEmergencyResetConfirm(false),
                    className: "min-h-[40px] px-3 py-2 bg-white dark:bg-[#132016] hover:bg-slate-100 dark:hover:bg-[#1a2c1e] border border-rose-200 dark:border-rose-700/50 text-slate-700 dark:text-slate-200 font-mono text-[11px] font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50",
                    children: t.na_cancel
                  }
                )
              ] })
            ] }) })
          ]
        }
      )
    }
  );
}
export {
  E2EE_DECRYPT_TIMEOUT_CODE,
  E2EE_DECRYPT_TIMEOUT_MS,
  E2EEUnlockModal as default,
  withDecryptionTimeout
};
