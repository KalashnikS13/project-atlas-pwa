import { P as createLucideIcon, g as useI18n, r as reactExports, ap as ContractStatus, i as reactDomExports, j as jsxRuntimeExports, aq as Snowflake, X, C as Check, _ as resolveEffectiveContract, T as TriangleAlert } from "./index-CCZG0LxD.js";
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
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
];
const Play = createLucideIcon("play", __iconNode);
function CrisisFreezeModal({
  isOpen,
  contracts,
  crisisFreezeConfig,
  todayDateStr,
  unlockedL1Map = {},
  onActivate,
  onDeactivate,
  onClose
}) {
  var _a;
  const { t } = useI18n();
  const activeContracts = reactExports.useMemo(
    () => contracts.filter((c) => c.status === ContractStatus.Active),
    [contracts]
  );
  const [reason, setReason] = reactExports.useState("");
  const [mode, setMode] = reactExports.useState("all");
  const [selectedIds, setSelectedIds] = reactExports.useState({});
  const [errorMsg, setErrorMsg] = reactExports.useState(null);
  const [isSubmitting, setIsSubmitting] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    setReason(crisisFreezeConfig.active ? crisisFreezeConfig.reason : "");
    setMode(crisisFreezeConfig.mode === "selected" ? "selected" : "all");
    const initialSelected = {};
    if (crisisFreezeConfig.active && crisisFreezeConfig.mode === "selected" && Array.isArray(crisisFreezeConfig.frozenContractIds)) {
      for (const id of crisisFreezeConfig.frozenContractIds) {
        initialSelected[id] = true;
      }
    }
    setSelectedIds(initialSelected);
    setErrorMsg(null);
    setIsSubmitting(false);
  }, [isOpen, crisisFreezeConfig]);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onClose]);
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  const chosenIds = activeContracts.map((c) => c.contract_id).filter((id) => Boolean(selectedIds[id]));
  const hasValidReason = reason.trim().length > 0;
  const hasValidScope = mode === "all" || chosenIds.length > 0;
  const canActivate = !isSubmitting && hasValidReason && activeContracts.length > 0 && hasValidScope;
  const toggleContract = (contractId) => {
    setSelectedIds((prev) => ({
      ...prev,
      [contractId]: !prev[contractId]
    }));
    if (errorMsg) setErrorMsg(null);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const cleanReason = reason.trim();
    if (!cleanReason) {
      setErrorMsg(t.cf_reason_required_err);
      return;
    }
    if (mode === "selected" && chosenIds.length === 0) {
      setErrorMsg(t.cf_select_min_err);
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onActivate({
        reason: cleanReason,
        mode,
        selectedContractIds: mode === "selected" ? chosenIds : []
      });
      onClose();
    } catch (err) {
      const code = String((err == null ? void 0 : err.message) || "");
      if (code.includes("EMPTY_FREEZE_REASON")) {
        setErrorMsg(t.cf_reason_required_err);
      } else if (code.includes("NO_FROZEN_CONTRACTS_SELECTED")) {
        setErrorMsg(t.cf_select_min_err);
      } else {
        setErrorMsg(code || t.status_error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleDeactivateClick = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onDeactivate();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "crisis-freeze-modal-title",
        onClick: () => {
          if (!isSubmitting) onClose();
        },
        className: "fixed inset-0 z-[9995] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto safe-pb",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-sky-400/50 dark:border-sky-500/35 rounded-2xl p-5 sm:p-6 max-w-lg w-full shadow-2xl space-y-4 my-auto max-h-[90dvh] overflow-y-auto transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 border-b border-emerald-900/10 dark:border-emerald-500/15 pb-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/70 border border-sky-300 dark:border-sky-600/50 text-sky-800 dark:text-sky-300 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Snowflake, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "h3",
                      {
                        id: "crisis-freeze-modal-title",
                        className: "text-base font-extrabold text-slate-900 dark:text-slate-100 break-words",
                        children: t.cf_modal_title
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed break-words", children: t.cf_modal_desc })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      if (!isSubmitting) onClose();
                    },
                    "aria-label": t.act_btn_close,
                    className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#f4f7f4] dark:hover:bg-[#0d1610] transition-colors cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              crisisFreezeConfig.active && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/45 border border-sky-300/80 dark:border-sky-600/45 space-y-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 text-xs font-mono", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-sky-900 dark:text-sky-200 tabular-nums", children: [
                    t.cf_active_summary_label,
                    " ",
                    crisisFreezeConfig.startDate || todayDateStr
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded-md bg-sky-700 text-white text-[10px] font-bold", children: crisisFreezeConfig.mode === "selected" ? `${t.cf_scope_selected_badge} (${((_a = crisisFreezeConfig.frozenContractIds) == null ? void 0 : _a.length) || 0})` : t.cf_scope_all_badge })
                ] }),
                crisisFreezeConfig.reason && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-sky-950 dark:text-sky-100 font-medium break-words", children: crisisFreezeConfig.reason }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: isSubmitting,
                    onClick: handleDeactivateClick,
                    "data-testid": "crisis-freeze-deactivate-btn",
                    className: "w-full min-h-[44px] px-4 py-2 bg-white dark:bg-[#0d1610] hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-sky-300 dark:border-sky-700/60 text-sky-900 dark:text-sky-200 hover:text-rose-800 dark:hover:text-rose-200 font-mono text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3.5 h-3.5 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.cf_deactivate_btn })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "label",
                    {
                      htmlFor: "atlas-crisis-freeze-reason",
                      className: "block text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1.5",
                      children: [
                        t.cf_reason_label,
                        " ",
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-rose-600", children: "*" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "textarea",
                    {
                      id: "atlas-crisis-freeze-reason",
                      required: true,
                      rows: 3,
                      value: reason,
                      onKeyDown: (e) => {
                        if (e.key === "Enter") e.stopPropagation();
                      },
                      onChange: (e) => {
                        setReason(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      },
                      placeholder: t.cf_reason_placeholder,
                      className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-sky-600 dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 p-3 rounded-xl text-xs sm:text-sm font-medium focus:outline-none resize-none leading-relaxed"
                    }
                  ),
                  !hasValidReason && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-mono text-amber-800 dark:text-[#ffd54f] mt-1", children: t.cf_reason_required_err })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold", children: t.cf_mode_label }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setMode("all");
                          if (errorMsg) setErrorMsg(null);
                        },
                        className: `p-3 rounded-xl border text-left transition-all cursor-pointer ${mode === "all" ? "bg-[#1e4620] border-[#1e4620] text-white shadow-sm" : "bg-[#f4f7f4] dark:bg-[#0d1610] border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 hover:border-emerald-900/30"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-mono font-bold flex items-center justify-between gap-2", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.cf_mode_all }),
                            mode === "all" && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-[#ffd54f] shrink-0" })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "p",
                            {
                              className: `text-[11px] mt-1 leading-snug ${mode === "all" ? "text-emerald-100" : "text-slate-500 dark:text-slate-400"}`,
                              children: t.cf_mode_all_desc
                            }
                          )
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setMode("selected");
                          if (errorMsg) setErrorMsg(null);
                        },
                        className: `p-3 rounded-xl border text-left transition-all cursor-pointer ${mode === "selected" ? "bg-[#1e4620] border-[#1e4620] text-white shadow-sm" : "bg-[#f4f7f4] dark:bg-[#0d1610] border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 hover:border-emerald-900/30"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-mono font-bold flex items-center justify-between gap-2", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.cf_mode_selected }),
                            mode === "selected" && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-[#ffd54f] shrink-0" })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "p",
                            {
                              className: `text-[11px] mt-1 leading-snug ${mode === "selected" ? "text-emerald-100" : "text-slate-500 dark:text-slate-400"}`,
                              children: t.cf_mode_selected_desc
                            }
                          )
                        ]
                      }
                    )
                  ] })
                ] }),
                mode === "selected" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-mono font-bold text-slate-700 dark:text-slate-300", children: [
                    t.cf_select_contracts_label,
                    " (",
                    chosenIds.length,
                    "/",
                    activeContracts.length,
                    ")"
                  ] }),
                  activeContracts.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 rounded-xl bg-[#f4f7f4] dark:bg-[#0d1610] text-xs font-mono text-slate-500 dark:text-slate-400", children: t.cf_no_active_contracts }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-48 overflow-y-auto space-y-1.5 pr-1", children: activeContracts.map((contract) => {
                    var _a2;
                    const resolved = resolveEffectiveContract(contract, todayDateStr);
                    const lvl = ((_a2 = resolved.metric_schema) == null ? void 0 : _a2.level) || "L0";
                    const isMaskedL1 = lvl === "L1" && !unlockedL1Map[contract.contract_id];
                    const displayLabel = isMaskedL1 ? t.l1_masked_title : resolved.title || resolved.topic || t.dash_untitled_contract;
                    const checked = Boolean(selectedIds[contract.contract_id]);
                    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "label",
                      {
                        className: `flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-colors ${checked ? "bg-sky-50 dark:bg-sky-950/45 border-sky-400/70 dark:border-sky-500/50" : "bg-[#f4f7f4] dark:bg-[#0d1610] border-emerald-900/10 dark:border-emerald-500/15 hover:border-emerald-900/25"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "input",
                            {
                              type: "checkbox",
                              checked,
                              onChange: () => toggleContract(contract.contract_id),
                              className: "w-4 h-4 rounded accent-[#1e4620] shrink-0 cursor-pointer"
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1.5 py-0.5 rounded bg-[#1e4620] text-[#ffd54f] font-mono text-[10px] font-bold shrink-0", children: lvl }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-semibold text-slate-900 dark:text-slate-100 truncate", children: displayLabel })
                        ]
                      },
                      contract.contract_id
                    );
                  }) })
                ] }),
                errorMsg && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: errorMsg })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      disabled: isSubmitting,
                      onClick: onClose,
                      className: "w-full sm:w-auto min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15 border border-emerald-900/10 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold rounded-xl transition-colors cursor-pointer",
                      children: t.na_cancel
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "submit",
                      disabled: !canActivate,
                      "data-testid": "crisis-freeze-submit-btn",
                      className: "w-full sm:w-auto min-h-[48px] px-5 py-2.5 bg-sky-700 hover:bg-sky-800 disabled:opacity-40 text-white font-mono text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Snowflake, { className: "w-4 h-4 shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSubmitting ? t.cf_activating_btn : t.cf_activate_btn })
                      ]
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
  CrisisFreezeModal as default
};
