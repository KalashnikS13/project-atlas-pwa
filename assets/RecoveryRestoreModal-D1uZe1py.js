import { g as useI18n, r as reactExports, a as splitMnemonicWords, v as validateMnemonicPhrase, j as jsxRuntimeExports, i as reactDomExports, K as KeyRound, X, T as TriangleAlert, U as Upload, E as E2EE_MAX_PIN_LENGTH, s as sanitizeE2eeSecretInput, m as E2eePinStrengthMeter, R as RefreshCw, o as isRemoteDriveDbId, c as validateRecoveryInput, e as validateE2eePinFormat, p as recoverE2eeWithRecoveryKey, q as restoreEncryptedBackupFileWithMnemonic, w as isE2eeEnabledInStorage, x as withAtlasSyncLock, y as applyE2eePinChangeToDrive, t as triggerFileDownload, z as getOffsetDateString, A as restoreBackupToDriveBundle, B as isTokenExpired, F as readPersistedGoogleToken, G as readPersistedUserProfile, H as cleanupDatabaseRemnantsOnDrive, d as clearE2eeSession, I as db, J as persistGoogleToken, M as savePersistedUserProfile, N as isAuthError, O as isE2eeInvalidRecoveryKeyError } from "./index-CCZG0LxD.js";
function RecoveryRestoreModal({
  isOpen,
  dbId,
  isOnline = true,
  preloadedFile = null,
  onClose,
  onRecovered,
  onEmergencyResetVault
}) {
  const { t } = useI18n();
  const canUseDrive = isRemoteDriveDbId(dbId) && isOnline;
  const [source, setSource] = reactExports.useState(
    () => preloadedFile ? "file" : canUseDrive ? "drive" : "file"
  );
  const [action, setAction] = reactExports.useState(
    () => canUseDrive ? "new_pin" : "unlock"
  );
  const [recoveryKeyInput, setRecoveryKeyInput] = reactExports.useState("");
  const [newPinInput, setNewPinInput] = reactExports.useState("");
  const [confirmPinInput, setConfirmPinInput] = reactExports.useState("");
  const [fileName, setFileName] = reactExports.useState(null);
  const [fileRawText, setFileRawText] = reactExports.useState(null);
  const [errorMsg, setErrorMsg] = reactExports.useState(null);
  const [corruptionDetected, setCorruptionDetected] = reactExports.useState(false);
  const [isRecovering, setIsRecovering] = reactExports.useState(false);
  const [showEmergencyResetConfirm, setShowEmergencyResetConfirm] = reactExports.useState(false);
  const [isResettingFromScratch, setIsResettingFromScratch] = reactExports.useState(false);
  const [isShakingPin, setIsShakingPin] = reactExports.useState(false);
  const fileInputRef = reactExports.useRef(null);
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
    setSource(preloadedFile ? "file" : canUseDrive ? "drive" : "file");
    setAction(canUseDrive ? "new_pin" : "unlock");
    setRecoveryKeyInput("");
    setNewPinInput("");
    setConfirmPinInput("");
    setFileName((preloadedFile == null ? void 0 : preloadedFile.name) || null);
    setFileRawText((preloadedFile == null ? void 0 : preloadedFile.text) || null);
    setErrorMsg(null);
    setCorruptionDetected(false);
    setShowEmergencyResetConfirm(false);
    setIsResettingFromScratch(false);
    setIsShakingPin(false);
  }, [isOpen, preloadedFile, canUseDrive]);
  const enteredWordCount = reactExports.useMemo(
    () => splitMnemonicWords(recoveryKeyInput).length,
    [recoveryKeyInput]
  );
  const phraseLooksValid = reactExports.useMemo(
    () => validateMnemonicPhrase(recoveryKeyInput),
    [recoveryKeyInput]
  );
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  const handlePickFile = async (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    e.target.value = "";
    if (!file) return;
    setErrorMsg(null);
    const text = await file.text();
    setFileName(file.name);
    setFileRawText(text);
  };
  const withDecryptionTimeout = async (promise, timeoutMs = 1e4) => {
    let timer = null;
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("E2EE_DECRYPT_TIMEOUT")), timeoutMs);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => {
      if (timer !== null) clearTimeout(timer);
    });
  };
  const isIntegrityOrTimeoutError = (err) => {
    const rawMsg = err instanceof Error ? err.message : String(err || "");
    return rawMsg === "E2EE_DECRYPT_TIMEOUT" || rawMsg.includes("Corrupted ") || rawMsg === "INVALID_BACKUP_JSON" || rawMsg === "INVALID_BACKUP_SCHEMA" || rawMsg === "EMPTY_BACKUP_FILE" || err instanceof SyntaxError;
  };
  const mapRecoveryError = (err) => {
    const rawMsg = err instanceof Error ? err.message : String(err || "");
    if (isAuthError(err)) {
      window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
      return { message: t.dash_friction_err_auth, isCorruptedOrTimeout: false };
    }
    if (rawMsg === "NOT_E2EE_ENVELOPE") {
      return { message: t.set_e2ee_err_not_encrypted, isCorruptedOrTimeout: false };
    }
    if (isIntegrityOrTimeoutError(err)) {
      return { message: t.e2ee_decrypt_corrupted_err, isCorruptedOrTimeout: true };
    }
    if (isE2eeInvalidRecoveryKeyError(err)) {
      return { message: t.set_e2ee_err_recovery_wrong, isCorruptedOrTimeout: false };
    }
    return {
      message: t.e2ee_decrypt_corrupted_err,
      isCorruptedOrTimeout: true
    };
  };
  const handleExecute = async () => {
    if (isRecovering) return;
    setErrorMsg(null);
    setCorruptionDetected(false);
    if (!validateRecoveryInput(recoveryKeyInput)) {
      setErrorMsg(t.set_e2ee_err_recovery_format);
      return;
    }
    const sanitizedNewPin = sanitizeE2eeSecretInput(newPinInput, E2EE_MAX_PIN_LENGTH);
    const sanitizedConfirmPin = sanitizeE2eeSecretInput(confirmPinInput, E2EE_MAX_PIN_LENGTH);
    if (action === "new_pin") {
      if (!validateE2eePinFormat(sanitizedNewPin)) {
        setErrorMsg(t.set_e2ee_err_length);
        triggerPinShake();
        return;
      }
      if (sanitizedNewPin !== sanitizedConfirmPin) {
        setErrorMsg(t.set_e2ee_err_mismatch);
        triggerPinShake();
        return;
      }
    }
    if (source === "file" && !fileRawText) {
      setErrorMsg(t.set_e2ee_err_no_file);
      return;
    }
    setIsRecovering(true);
    try {
      if (source === "drive") {
        if (!isRemoteDriveDbId(dbId)) {
          throw new Error(t.set_e2ee_recover_source_drive_offline);
        }
        const res = await withDecryptionTimeout(
          recoverE2eeWithRecoveryKey({
            dbId,
            recoveryKey: recoveryKeyInput,
            nextPin: action === "new_pin" ? sanitizedNewPin : null,
            decryptAndDisableOnDrive: action === "disable"
          }),
          1e4
        );
        await onRecovered({
          contracts: res.contracts,
          logs: res.logs,
          encrypted: res.encrypted,
          unlocked: res.encrypted,
          source: "drive",
          rotatedMnemonic: res.recoveryMnemonic
        });
        onClose();
        return;
      }
      const restored = await withDecryptionTimeout(
        restoreEncryptedBackupFileWithMnemonic({
          fileText: fileRawText || "",
          recoveryKey: recoveryKeyInput
        }),
        1e4
      );
      let rotatedMnemonic;
      let finalEncrypted = isE2eeEnabledInStorage();
      let finalUnlocked = true;
      if (action === "new_pin") {
        const pinRes = await withAtlasSyncLock(
          () => applyE2eePinChangeToDrive({
            dbId: isRemoteDriveDbId(dbId) ? dbId : void 0,
            nextPin: sanitizedNewPin,
            fallbackContracts: restored.contracts,
            fallbackLogs: restored.logs
          })
        );
        rotatedMnemonic = pinRes.recoveryMnemonic;
        finalEncrypted = true;
        finalUnlocked = true;
      } else if (action === "disable") {
        await withAtlasSyncLock(
          () => applyE2eePinChangeToDrive({
            dbId: isRemoteDriveDbId(dbId) ? dbId : void 0,
            nextPin: null,
            fallbackContracts: restored.contracts,
            fallbackLogs: restored.logs
          })
        );
        finalEncrypted = false;
        finalUnlocked = false;
        triggerFileDownload(
          JSON.stringify(
            {
              contracts: restored.contracts,
              execution_logs: restored.logs
            },
            null,
            2
          ),
          `atlas_recovered_decrypted_${getOffsetDateString()}.json`
        );
      } else {
        if (canUseDrive && isRemoteDriveDbId(dbId)) {
          await withAtlasSyncLock(
            () => restoreBackupToDriveBundle(dbId, restored.contracts, restored.logs)
          );
        }
        finalEncrypted = isE2eeEnabledInStorage();
        finalUnlocked = true;
      }
      await onRecovered({
        contracts: restored.contracts,
        logs: restored.logs,
        encrypted: finalEncrypted,
        unlocked: finalUnlocked,
        source: "file",
        rotatedMnemonic
      });
      onClose();
    } catch (err) {
      console.error("[RecoveryRestoreModal] Decryption failed:", err);
      const mapped = mapRecoveryError(err);
      setErrorMsg(mapped.message);
      setCorruptionDetected(mapped.isCorruptedOrTimeout);
    } finally {
      setIsRecovering(false);
    }
  };
  const handleConfirmEmergencyReset = async () => {
    if (isResettingFromScratch || isRecovering) return;
    setErrorMsg(null);
    setIsResettingFromScratch(true);
    try {
      if (onEmergencyResetVault) {
        await onEmergencyResetVault();
        setShowEmergencyResetConfirm(false);
        onClose();
        return;
      }
      const validToken = !isTokenExpired() ? readPersistedGoogleToken() : null;
      const profile = readPersistedUserProfile();
      const lang = typeof localStorage !== "undefined" ? localStorage.getItem("atlas_language") : null;
      const themePref = typeof localStorage !== "undefined" ? localStorage.getItem("atlas_theme") : null;
      const storedFileName = typeof localStorage !== "undefined" ? localStorage.getItem("atlas_db_filename") || void 0 : void 0;
      const storedFolderName = typeof localStorage !== "undefined" ? localStorage.getItem("atlas_db_foldername") || void 0 : void 0;
      if (isOnline && validToken) {
        await cleanupDatabaseRemnantsOnDrive({
          fileId: isRemoteDriveDbId(dbId) ? dbId : void 0,
          fileName: storedFileName,
          folderName: storedFolderName
        }).catch(() => void 0);
      }
      clearE2eeSession(true);
      try {
        db.close();
      } catch {
      }
      await db.delete().catch(() => void 0);
      if (typeof indexedDB !== "undefined") {
        await new Promise((resolve) => {
          const req = indexedDB.deleteDatabase("AtlasOfflineDB");
          req.onsuccess = () => resolve();
          req.onerror = () => resolve();
          req.onblocked = () => resolve();
        });
      }
      if (typeof localStorage !== "undefined") {
        localStorage.clear();
        if (lang) localStorage.setItem("atlas_language", lang);
        if (themePref) localStorage.setItem("atlas_theme", themePref);
        if (validToken) {
          const remainingSec = Math.max(
            60,
            Math.floor((validToken.token_expiry - Date.now()) / 1e3)
          );
          persistGoogleToken(validToken.accessToken, remainingSec);
        }
        if (profile) {
          savePersistedUserProfile(profile);
        }
      }
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem("atlas_onboarding_force_e2ee", "1");
      }
      setShowEmergencyResetConfirm(false);
      onClose();
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    } catch (err) {
      setErrorMsg(mapRecoveryError(err).message);
    } finally {
      setIsResettingFromScratch(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.set_e2ee_recover_modal_title,
        onClick: (e) => e.stopPropagation(),
        onMouseDown: (e) => e.stopPropagation(),
        className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: `bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/25 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92dvh] overflow-y-auto ${isShakingPin ? "atlas-animate-pin-shake" : ""}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 border-b border-emerald-900/10 dark:border-emerald-500/15 pb-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-300 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { className: "w-4 h-4" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold text-slate-900 dark:text-slate-100 break-words", children: t.set_e2ee_recover_modal_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed break-words", children: t.set_e2ee_recover_modal_desc })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => !isRecovering && onClose(),
                    "aria-label": t.act_btn_close,
                    className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-[#f4f7f4] dark:hover:bg-[#1a2c1e] cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-500/35 rounded-xl flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "leading-relaxed break-words", children: t.rec_e2ee_honest_note })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300", children: t.set_e2ee_recover_source_label }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      disabled: !canUseDrive,
                      onClick: () => {
                        setSource("drive");
                        setErrorMsg(null);
                      },
                      title: !canUseDrive ? t.set_e2ee_recover_source_drive_offline : void 0,
                      className: `min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono font-bold text-left transition-colors cursor-pointer disabled:opacity-40 ${source === "drive" ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f]" : "bg-[#f4f7f4] dark:bg-[#0d1610] border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 hover:bg-emerald-900/10 dark:hover:bg-[#1a2c1e]"}`,
                      children: t.set_e2ee_recover_source_drive
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        setSource("file");
                        setErrorMsg(null);
                      },
                      className: `min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono font-bold text-left transition-colors cursor-pointer ${source === "file" ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f]" : "bg-[#f4f7f4] dark:bg-[#0d1610] border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 hover:bg-emerald-900/10 dark:hover:bg-[#1a2c1e]"}`,
                      children: t.set_e2ee_recover_source_file
                    }
                  )
                ] }),
                source === "file" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      ref: fileInputRef,
                      type: "file",
                      accept: "application/json,.json",
                      onChange: handlePickFile,
                      className: "hidden"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        var _a;
                        return (_a = fileInputRef.current) == null ? void 0 : _a.click();
                      },
                      className: "w-full min-h-[44px] px-3.5 py-2 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-amber-50 dark:hover:bg-[#1a2c1e] border border-dashed border-emerald-900/25 dark:border-emerald-500/30 rounded-xl text-xs font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: fileName ? `${t.set_e2ee_recover_file_selected} ${fileName}` : t.set_e2ee_recover_pick_file })
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "label",
                    {
                      htmlFor: "atlas-recover-key-input",
                      className: "block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300",
                      children: t.set_e2ee_recover_key_label
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: `text-[11px] font-mono font-bold tabular-nums ${phraseLooksValid ? "text-emerald-700 dark:text-emerald-400" : enteredWordCount === 12 ? "text-amber-700 dark:text-amber-400" : "text-slate-500 dark:text-slate-400"}`,
                      children: [
                        t.set_e2ee_recovery_words_count,
                        " ",
                        enteredWordCount,
                        " / 12"
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "textarea",
                  {
                    id: "atlas-recover-key-input",
                    name: "atlas-bip39-mnemonic",
                    rows: 3,
                    inputMode: "text",
                    autoComplete: "off",
                    spellCheck: false,
                    autoCapitalize: "none",
                    autoCorrect: "off",
                    value: recoveryKeyInput,
                    onChange: (e) => {
                      setRecoveryKeyInput(e.target.value);
                      setErrorMsg(null);
                    },
                    placeholder: t.set_e2ee_recover_key_placeholder,
                    className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#121c15] focus:border-[#1e4620] dark:focus:border-[#ffd54f] px-3.5 py-2.5 rounded-xl font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "label",
                  {
                    htmlFor: "atlas-recover-action-select",
                    className: "block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300",
                    children: t.set_e2ee_recover_action_label
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "select",
                  {
                    id: "atlas-recover-action-select",
                    value: action,
                    onChange: (e) => {
                      setAction(e.target.value);
                      setErrorMsg(null);
                    },
                    className: "w-full min-h-[44px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#121c15] focus:border-[#1e4620] dark:focus:border-[#ffd54f] px-3.5 py-2 rounded-xl font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "unlock", children: canUseDrive ? t.set_e2ee_recover_action_unlock : t.set_e2ee_recover_action_offline }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "new_pin", children: t.set_e2ee_recover_action_new_pin }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "disable", children: t.set_e2ee_recover_action_disable })
                    ]
                  }
                )
              ] }),
              action === "new_pin" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 p-3 rounded-xl bg-[#f4f7f4]/70 dark:bg-[#0d1610] border border-emerald-900/10 dark:border-emerald-500/15", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "label",
                      {
                        htmlFor: "atlas-recover-new-pin",
                        className: "block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300 mb-1",
                        children: t.set_e2ee_new_pin
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        id: "atlas-recover-new-pin",
                        name: "atlas-new-pin",
                        type: "password",
                        inputMode: "text",
                        maxLength: E2EE_MAX_PIN_LENGTH,
                        autoComplete: "one-time-code",
                        autoCapitalize: "none",
                        autoCorrect: "off",
                        spellCheck: false,
                        "data-lpignore": "true",
                        "data-1password-ignore": "true",
                        value: newPinInput,
                        onChange: (e) => {
                          setNewPinInput(sanitizeE2eeSecretInput(e.target.value, E2EE_MAX_PIN_LENGTH));
                          setErrorMsg(null);
                        },
                        className: "w-full min-h-[44px] bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/25 focus:border-[#1e4620] dark:focus:border-[#ffd54f] px-3.5 py-2 rounded-xl font-mono text-sm tracking-widest text-slate-900 dark:text-slate-100 focus:outline-none"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "label",
                      {
                        htmlFor: "atlas-recover-confirm-pin",
                        className: "block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300 mb-1",
                        children: t.set_e2ee_confirm_pin
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        id: "atlas-recover-confirm-pin",
                        name: "atlas-confirm-pin",
                        type: "password",
                        inputMode: "text",
                        maxLength: E2EE_MAX_PIN_LENGTH,
                        autoComplete: "one-time-code",
                        autoCapitalize: "none",
                        autoCorrect: "off",
                        spellCheck: false,
                        "data-lpignore": "true",
                        "data-1password-ignore": "true",
                        value: confirmPinInput,
                        onChange: (e) => {
                          setConfirmPinInput(sanitizeE2eeSecretInput(e.target.value, E2EE_MAX_PIN_LENGTH));
                          setErrorMsg(null);
                        },
                        className: "w-full min-h-[44px] bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/25 focus:border-[#1e4620] dark:focus:border-[#ffd54f] px-3.5 py-2 rounded-xl font-mono text-sm tracking-widest text-slate-900 dark:text-slate-100 focus:outline-none"
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(E2eePinStrengthMeter, { secret: newPinInput, testId: "recovery-pin-strength-meter" })
              ] }),
              errorMsg && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-500/40 rounded-xl flex items-center gap-2 text-xs font-mono text-rose-800 dark:text-rose-200", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: errorMsg })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 pt-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: isRecovering,
                    onClick: handleExecute,
                    className: "w-full min-h-[46px] px-4 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] text-white font-mono text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
                    children: [
                      isRecovering ? /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-4 h-4 animate-spin text-[#ffd54f] shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isRecovering ? t.set_e2ee_recover_loading : t.set_e2ee_recover_btn })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: isRecovering || isResettingFromScratch,
                    onClick: onClose,
                    className: "w-full min-h-[42px] px-4 py-2 bg-[#f4f7f4] dark:bg-[#18261c] hover:bg-slate-200 dark:hover:bg-[#1f3325] text-slate-700 dark:text-slate-200 font-mono text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50",
                    children: t.na_cancel
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-3 border-t border-emerald-900/10 dark:border-emerald-500/15 text-center", children: !showEmergencyResetConfirm ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: isRecovering || isResettingFromScratch,
                    onClick: () => {
                      setErrorMsg(null);
                      setShowEmergencyResetConfirm(true);
                    },
                    className: `w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-mono font-bold underline underline-offset-4 transition-colors cursor-pointer disabled:opacity-50 ${corruptionDetected ? "bg-rose-700 hover:bg-rose-800 border-rose-800 text-white shadow-sm" : "bg-rose-50/70 dark:bg-rose-950/35 hover:bg-rose-100 dark:hover:bg-rose-950/55 border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-200"}`,
                    children: t.e2ee_forgot_all_link_btn
                  }
                ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/45 border border-rose-300 dark:border-rose-500/40 text-left space-y-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200 font-semibold leading-relaxed", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: t.e2ee_reset_scratch_warning })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        disabled: isResettingFromScratch,
                        onClick: handleConfirmEmergencyReset,
                        className: "flex-1 min-h-[40px] px-3 py-2 bg-rose-700 hover:bg-rose-800 text-white font-mono text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50",
                        children: [
                          isResettingFromScratch && /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3.5 h-3.5 animate-spin shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isResettingFromScratch ? t.e2ee_reset_scratch_loading : t.e2ee_reset_scratch_confirm })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        disabled: isResettingFromScratch,
                        onClick: () => setShowEmergencyResetConfirm(false),
                        className: "min-h-[40px] px-3 py-2 bg-white dark:bg-[#18261c] hover:bg-slate-100 dark:hover:bg-[#1f3325] border border-rose-200 dark:border-rose-500/35 text-slate-700 dark:text-slate-200 font-mono text-[11px] font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50",
                        children: t.na_cancel
                      }
                    )
                  ] })
                ] }) })
              ] })
            ]
          }
        )
      }
    ),
    document.body
  ) });
}
export {
  RecoveryRestoreModal as default
};
