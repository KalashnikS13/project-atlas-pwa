import { Z as React, g as useI18n, r as reactExports, _ as resolveEffectiveContract, j as jsxRuntimeExports, i as reactDomExports, at as Sparkles, X, au as EXPERIMENT_CYCLE_DAYS, T as TriangleAlert, av as Award, R as RefreshCw, aw as Archive, L as Lock, a1 as ContractType, ah as computeAmendmentHash, ai as syncContractAmendment, N as isAuthError, ap as ContractStatus } from "./index-CCZG0LxD.js";
const ExperimentRenewalModal = React.memo(function ExperimentRenewalModal2({
  contract,
  progress,
  todayDateStr,
  dbId,
  onAddContractAmendment,
  onUpdateStatus,
  onAmendmentSaved,
  onClose
}) {
  const { t } = useI18n();
  const [note, setNote] = reactExports.useState("");
  const [pendingAction, setPendingAction] = reactExports.useState(null);
  const [errorMsg, setErrorMsg] = reactExports.useState(null);
  const resolvedContract = resolveEffectiveContract(contract, todayDateStr);
  const displayName = resolvedContract.title || resolvedContract.topic || contract.contract_id;
  const isSubmitting = pendingAction !== null;
  reactExports.useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSubmitting, onClose]);
  const handleAmendmentTransition = async (mode) => {
    if (isSubmitting) return;
    setPendingAction(mode);
    setErrorMsg(null);
    const isPromote = mode === "promote";
    const nextType = isPromote ? ContractType.Fundamental : ContractType.Experimental;
    const defaultChangesText = isPromote ? t.exp_default_note_promote : t.exp_default_note_renew;
    const cleanChanges = note.trim() || defaultChangesText;
    const title = isPromote ? t.exp_default_title_promote : t.exp_default_title_renew;
    const payload = {
      date: todayDateStr,
      effectiveDate: todayDateStr,
      title,
      changesText: cleanChanges,
      previousValues: { type: ContractType.Experimental },
      newValues: { type: nextType },
      ...isPromote ? {} : { isExperimentRenewal: true }
    };
    try {
      let savedAmendment = null;
      if (onAddContractAmendment) {
        savedAmendment = await onAddContractAmendment(contract.contract_id, payload);
      } else {
        const amendmentHash = await computeAmendmentHash(
          contract.contract_id,
          todayDateStr,
          todayDateStr,
          cleanChanges
        );
        savedAmendment = {
          id: `AMD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          date: todayDateStr,
          effectiveDate: todayDateStr,
          title,
          changesText: cleanChanges,
          previousValues: { type: ContractType.Experimental },
          newValues: { type: nextType },
          ...isPromote ? {} : { isExperimentRenewal: true },
          amendmentHash,
          created_at: (/* @__PURE__ */ new Date()).toISOString()
        };
        await syncContractAmendment(dbId, contract.contract_id, savedAmendment, contract);
      }
      if (savedAmendment) {
        onAmendmentSaved(contract.contract_id, savedAmendment);
      }
      onClose();
    } catch (err) {
      console.error("[ExperimentRenewalModal] Failed to sign transition amendment:", err);
      if (isAuthError(err)) {
        window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
        setErrorMsg(t.dash_friction_err_auth);
      } else {
        setErrorMsg((err == null ? void 0 : err.message) || t.dash_friction_err_save);
      }
    } finally {
      setPendingAction(null);
    }
  };
  const handleArchiveTransition = async () => {
    if (isSubmitting) return;
    setPendingAction("archive");
    setErrorMsg(null);
    try {
      await onUpdateStatus(contract.contract_id, ContractStatus.Archived);
      onClose();
    } catch (err) {
      console.error("[ExperimentRenewalModal] Failed to archive experiment:", err);
      if (isAuthError(err)) {
        window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
        setErrorMsg(t.dash_friction_err_auth);
      } else {
        setErrorMsg((err == null ? void 0 : err.message) || t.dash_friction_err_save);
      }
    } finally {
      setPendingAction(null);
    }
  };
  if (typeof document === "undefined") return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "exp-renewal-modal-title",
        onClick: () => {
          if (!isSubmitting) onClose();
        },
        className: "fixed inset-0 z-[9994] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-amber-400/70 dark:border-amber-500/40 rounded-2xl p-5 sm:p-6 max-w-xl w-full shadow-2xl space-y-5 my-auto",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-xl bg-[#1e4620] text-[#ffd54f] flex items-center justify-center shrink-0 shadow-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "h3",
                      {
                        id: "exp-renewal-modal-title",
                        className: "font-extrabold text-slate-900 dark:text-slate-100 text-base sm:text-lg leading-snug break-words",
                        children: t.exp_modal_title
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm font-bold text-[#1e4620] dark:text-[#ffd54f] mt-0.5 break-words", children: displayName }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 break-words", children: t.exp_modal_subtitle })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: isSubmitting,
                    onClick: onClose,
                    "aria-label": t.act_btn_close,
                    className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-[#f4f7f4] dark:hover:bg-[#1a2c1e] transition-colors cursor-pointer shrink-0 disabled:opacity-40",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-500/35 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-amber-950 dark:text-amber-200 font-bold", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.exp_modal_cycle_summary }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-2 py-0.5 rounded-md bg-white dark:bg-[#0d1610] border border-amber-300 dark:border-amber-500/40 text-[#1e4620] dark:text-[#ffd54f]", children: [
                    progress.clampedDays,
                    " / ",
                    EXPERIMENT_CYCLE_DAYS
                  ] }),
                  progress.renewalCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200", children: [
                    t.dash_exp_cycle_badge,
                    " #",
                    progress.renewalCount + 1
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-amber-900 dark:text-amber-300/90", children: [
                  t.exp_modal_cycle_start,
                  " ",
                  progress.cycleStartDate
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "label",
                  {
                    htmlFor: "exp-decision-note",
                    className: "block text-[11px] font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1.5",
                    children: t.exp_note_label
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "textarea",
                  {
                    id: "exp-decision-note",
                    rows: 2,
                    value: note,
                    disabled: isSubmitting,
                    onKeyDown: (e) => {
                      if (e.key === "Enter") e.stopPropagation();
                    },
                    onChange: (e) => {
                      setNote(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    },
                    placeholder: t.exp_note_placeholder,
                    className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#121c15] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 p-3 rounded-xl text-xs sm:text-sm font-medium focus:outline-none resize-none leading-relaxed disabled:opacity-60"
                  }
                )
              ] }),
              errorMsg && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs rounded-xl flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: errorMsg })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-xl bg-[#edf4ed] dark:bg-emerald-950/35 border border-[#1e4620]/25 dark:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 space-y-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#143316] dark:text-emerald-200", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: t.exp_opt_a_title })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words", children: t.exp_opt_a_desc })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: isSubmitting,
                      onClick: () => void handleAmendmentTransition("promote"),
                      className: "w-full sm:w-auto shrink-0 min-h-[44px] px-4 py-2 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] disabled:opacity-50 text-white rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: "w-3.5 h-3.5 text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: pendingAction === "promote" ? t.exp_submitting : t.exp_opt_a_btn })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-xl bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 space-y-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: t.exp_opt_b_title })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-400 leading-relaxed break-words", children: t.exp_opt_b_desc })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: isSubmitting,
                      onClick: () => void handleAmendmentTransition("renew"),
                      className: "w-full sm:w-auto shrink-0 min-h-[44px] px-4 py-2 bg-white dark:bg-[#18261c] hover:bg-amber-50 dark:hover:bg-amber-950/40 disabled:opacity-50 border border-amber-400/70 dark:border-amber-500/45 text-amber-950 dark:text-amber-200 rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: pendingAction === "renew" ? t.exp_submitting : t.exp_opt_b_btn })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-xl bg-slate-50 dark:bg-[#0d1610] border border-slate-200 dark:border-emerald-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 space-y-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Archive, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: t.exp_opt_c_title })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-400 leading-relaxed break-words", children: t.exp_opt_c_desc })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: isSubmitting,
                      onClick: () => void handleArchiveTransition(),
                      className: "w-full sm:w-auto shrink-0 min-h-[44px] px-4 py-2 bg-white dark:bg-[#18261c] hover:bg-rose-50 dark:hover:bg-rose-950/45 disabled:opacity-50 border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Archive, { className: "w-3.5 h-3.5 shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: pendingAction === "archive" ? t.exp_submitting : t.exp_opt_c_btn })
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2 border-t border-emerald-900/10 dark:border-emerald-500/15 flex items-start gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-relaxed", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-3.5 h-3.5 text-[#1e4620] dark:text-[#ffd54f] shrink-0 mt-0.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.exp_immutable_footer })
              ] })
            ]
          }
        )
      }
    ),
    document.body
  ) });
});
export {
  ExperimentRenewalModal as default
};
