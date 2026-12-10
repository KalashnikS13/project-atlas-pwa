import { u as useLanguage, r as reactExports, g as reactDomExports, j as jsxRuntimeExports, S as Shield, X, T as TriangleAlert, E as LockOpen, L as Lock, R as RefreshCw, F as verifyLocalE2eePin, b as validateE2eePinFormat, G as withAtlasSyncLock, H as applyE2eePinChangeToDrive, I as isE2eeInvalidPinError, i as isAuthError } from "./index-aFMRzJd7.js";
function PinField({
  id,
  label,
  value,
  autoComplete = "one-time-code",
  placeholder,
  maxLength = 12,
  autoFocus = false,
  submitOnEnter = false,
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
        inputMode: "numeric",
        pattern: `[0-9]{4,${maxLength}}`,
        maxLength,
        autoComplete,
        autoFocus,
        "data-lpignore": "true",
        "data-1password-ignore": "true",
        value,
        placeholder,
        onChange: (e) => onChange(e.target.value),
        onKeyDown: (e) => {
          if (e.key === "Enter" && !submitOnEnter) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        className: "w-full min-h-[48px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] px-3.5 py-2.5 rounded-xl font-mono text-sm tracking-widest text-slate-900 dark:text-slate-100 focus:outline-none"
      }
    )
  ] });
}
function PinModal({
  isOpen,
  mode = "e2ee_settings",
  e2eeEnabled = false,
  dbId = "",
  contracts = [],
  logs = [],
  expectedContractPin = "",
  onUnlockSuccess,
  onClose,
  onPinSaved,
  onPinDisabled,
  onAuthExpired
}) {
  const { t } = useLanguage();
  const [currentPinInput, setCurrentPinInput] = reactExports.useState("");
  const [newPinInput, setNewPinInput] = reactExports.useState("");
  const [confirmPinInput, setConfirmPinInput] = reactExports.useState("");
  const [l1PinInput, setL1PinInput] = reactExports.useState("");
  const [pinModalError, setPinModalError] = reactExports.useState(null);
  const [isSavingPin, setIsSavingPin] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    setCurrentPinInput("");
    setNewPinInput("");
    setConfirmPinInput("");
    setL1PinInput("");
    setPinModalError(null);
    setIsSavingPin(false);
  }, [isOpen, mode]);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSavingPin) {
        setPinModalError(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSavingPin, onClose]);
  const handleClose = () => {
    if (isSavingPin) return;
    setPinModalError(null);
    onClose();
  };
  const handleContractUnlockSubmit = (e) => {
    e.preventDefault();
    const entered = l1PinInput.replace(/\D/g, "").slice(0, 4);
    const expected = (expectedContractPin || "").replace(/\D/g, "").slice(0, 4);
    if (entered.length !== 4 || expected.length === 4 && entered !== expected) {
      setPinModalError(t.l1_pin_err_wrong);
      return;
    }
    setPinModalError(null);
    setL1PinInput("");
    onUnlockSuccess == null ? void 0 : onUnlockSuccess();
  };
  const handlePinMutationError = (err) => {
    if (isE2eeInvalidPinError(err)) {
      setPinModalError(t.set_e2ee_err_wrong_pin);
    } else if (isAuthError(err)) {
      onAuthExpired == null ? void 0 : onAuthExpired();
      setPinModalError(t.dash_friction_err_auth);
    } else {
      setPinModalError((err == null ? void 0 : err.message) || t.status_error);
    }
  };
  const handleSaveE2eePin = async () => {
    if (isSavingPin) return;
    setPinModalError(null);
    if (e2eeEnabled) {
      const verified = await verifyLocalE2eePin(currentPinInput);
      if (!verified) {
        setPinModalError(t.set_e2ee_err_wrong_pin);
        return;
      }
    }
    if (!validateE2eePinFormat(newPinInput)) {
      setPinModalError(t.set_e2ee_err_length);
      return;
    }
    if (newPinInput.trim() !== confirmPinInput.trim()) {
      setPinModalError(t.set_e2ee_err_mismatch);
      return;
    }
    setIsSavingPin(true);
    try {
      const res = await withAtlasSyncLock(
        () => applyE2eePinChangeToDrive({
          dbId,
          currentPin: e2eeEnabled ? currentPinInput.trim() : void 0,
          nextPin: newPinInput.trim(),
          fallbackContracts: contracts,
          fallbackLogs: logs
        })
      );
      onPinSaved == null ? void 0 : onPinSaved(res.recoveryMnemonic);
    } catch (err) {
      console.error("[Settings] Failed to apply E2EE PIN:", err);
      handlePinMutationError(err);
    } finally {
      setIsSavingPin(false);
    }
  };
  const handleDisableE2eePin = async () => {
    if (isSavingPin || !e2eeEnabled) return;
    setPinModalError(null);
    const verified = await verifyLocalE2eePin(currentPinInput);
    if (!verified) {
      setPinModalError(t.set_e2ee_err_wrong_pin);
      return;
    }
    setIsSavingPin(true);
    try {
      await withAtlasSyncLock(
        () => applyE2eePinChangeToDrive({
          dbId,
          currentPin: currentPinInput.trim(),
          nextPin: null,
          fallbackContracts: contracts,
          fallbackLogs: logs
        })
      );
      onPinDisabled == null ? void 0 : onPinDisabled();
    } catch (err) {
      console.error("[Settings] Failed to disable E2EE PIN:", err);
      handlePinMutationError(err);
    } finally {
      setIsSavingPin(false);
    }
  };
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  if (mode === "contract_unlock") {
    return reactDomExports.createPortal(
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": t.l1_pin_modal_title,
          onClick: handleClose,
          onMouseDown: (e) => e.stopPropagation(),
          className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 safe-pb",
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "form",
            {
              onSubmit: handleContractUnlockSubmit,
              onClick: (e) => e.stopPropagation(),
              onMouseDown: (e) => e.stopPropagation(),
              className: "bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 border-b border-emerald-900/10 dark:border-emerald-500/15 pb-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-4 h-4" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold text-slate-900 dark:text-slate-100 break-words", children: t.l1_pin_modal_title })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: handleClose,
                      "aria-label": t.act_btn_close,
                      className: "min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#f4f7f4] dark:hover:bg-[#0d1610] cursor-pointer shrink-0",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words", children: t.l1_pin_modal_desc }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  PinField,
                  {
                    id: "atlas-l1-contract-pin",
                    label: t.l1_pin_input_label,
                    value: l1PinInput,
                    placeholder: t.l1_pin_input_placeholder,
                    autoComplete: "one-time-code",
                    maxLength: 4,
                    autoFocus: true,
                    submitOnEnter: true,
                    onChange: (val) => {
                      setL1PinInput(val.replace(/\D/g, "").slice(0, 4));
                      if (pinModalError) setPinModalError(null);
                    }
                  }
                ),
                pinModalError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 rounded-xl flex items-center gap-2 text-xs font-mono text-rose-800 dark:text-rose-300", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: pinModalError })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "submit",
                      disabled: l1PinInput.replace(/\D/g, "").length !== 4,
                      className: "w-full min-h-[48px] px-4 py-2.5 bg-[#1e4620] hover:bg-[#143316] disabled:opacity-45 text-white font-mono text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(LockOpen, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.l1_pin_unlock_submit })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: handleClose,
                      className: "w-full min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-slate-200 dark:hover:bg-[#1a2c1e] text-slate-700 dark:text-slate-300 border border-transparent dark:border-emerald-500/15 font-mono text-xs font-bold rounded-xl transition-colors cursor-pointer",
                      children: t.na_cancel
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
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.set_e2ee_modal_title,
        onClick: (e) => e.stopPropagation(),
        onMouseDown: (e) => e.stopPropagation(),
        className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 safe-pb",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 border-b border-emerald-900/10 dark:border-emerald-500/15 pb-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-4 h-4" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold text-slate-900 dark:text-slate-100 break-words", children: t.set_e2ee_modal_title })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: handleClose,
                    "aria-label": t.act_btn_close,
                    className: "min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#f4f7f4] dark:hover:bg-[#0d1610] cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 text-[11px] font-mono text-amber-950 dark:text-[#ffd54f] leading-relaxed break-words", children: t.set_e2ee_zero_knowledge_warn }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
                e2eeEnabled && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  PinField,
                  {
                    id: "atlas-e2ee-current-pin",
                    label: t.set_e2ee_current_pin,
                    value: currentPinInput,
                    autoComplete: "one-time-code",
                    onChange: setCurrentPinInput
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  PinField,
                  {
                    id: "atlas-e2ee-new-pin",
                    label: t.set_e2ee_new_pin,
                    value: newPinInput,
                    autoComplete: "one-time-code",
                    onChange: setNewPinInput
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  PinField,
                  {
                    id: "atlas-e2ee-confirm-pin",
                    label: t.set_e2ee_confirm_pin,
                    value: confirmPinInput,
                    autoComplete: "one-time-code",
                    onChange: setConfirmPinInput
                  }
                )
              ] }),
              pinModalError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 rounded-xl flex items-center gap-2 text-xs font-mono text-rose-800 dark:text-rose-300", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: pinModalError })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 pt-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: isSavingPin,
                    onClick: handleSaveE2eePin,
                    className: "w-full min-h-[48px] px-4 py-2.5 bg-[#1e4620] hover:bg-[#143316] text-white font-mono text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
                    children: [
                      isSavingPin ? /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-4 h-4 animate-spin text-[#ffd54f] shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSavingPin ? t.set_e2ee_reencrypting : t.set_e2ee_save_btn })
                    ]
                  }
                ),
                e2eeEnabled && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: isSavingPin,
                    onClick: handleDisableE2eePin,
                    className: "w-full min-h-[48px] px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-300 font-mono text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(LockOpen, { className: "w-3.5 h-3.5 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.set_e2ee_disable_btn })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: isSavingPin,
                    onClick: handleClose,
                    className: "w-full min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-slate-200 dark:hover:bg-[#1a2c1e] text-slate-700 dark:text-slate-300 border border-transparent dark:border-emerald-500/15 font-mono text-xs font-bold rounded-xl transition-colors cursor-pointer",
                    children: t.na_cancel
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
  PinModal as default
};
