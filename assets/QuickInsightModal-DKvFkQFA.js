import { g as useI18n, r as reactExports, i as reactDomExports, j as jsxRuntimeExports, aj as Lightbulb, X, z as getOffsetDateString, T as TriangleAlert, ak as syncContractInsight, N as isAuthError, _ as resolveEffectiveContract } from "./index-CCZG0LxD.js";
function getContractName(c, todayDateStr) {
  if (!c) return "";
  const resolved = resolveEffectiveContract(c, todayDateStr);
  return resolved.title || resolved.topic || resolved.contract_id;
}
function QuickInsightModal({
  contract,
  dbId,
  todayDateStr,
  onAddContractInsight,
  onSaved,
  onClose
}) {
  const { t } = useI18n();
  const [insightNote, setInsightNote] = reactExports.useState("");
  const [insightError, setInsightError] = reactExports.useState(null);
  const [insightSubmitting, setInsightSubmitting] = reactExports.useState(false);
  reactExports.useEffect(() => {
    setInsightNote("");
    setInsightError(null);
    setInsightSubmitting(false);
  }, [contract == null ? void 0 : contract.contract_id]);
  reactExports.useEffect(() => {
    if (!contract) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !insightSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [contract, insightSubmitting, onClose]);
  if (!contract || typeof document === "undefined") {
    return null;
  }
  const handleInsightSubmit = async (e) => {
    e.preventDefault();
    if (!contract || insightSubmitting) return;
    const cleanNote = insightNote.trim();
    if (!cleanNote) {
      setInsightError(t.dash_insight_err_empty);
      return;
    }
    setInsightSubmitting(true);
    setInsightError(null);
    const businessDate = getOffsetDateString();
    try {
      let savedInsight = null;
      if (onAddContractInsight) {
        savedInsight = await onAddContractInsight(contract.contract_id, cleanNote, businessDate);
      } else {
        savedInsight = {
          id: `INS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          date: businessDate,
          note: cleanNote,
          created_at: (/* @__PURE__ */ new Date()).toISOString()
        };
        await syncContractInsight(dbId, contract.contract_id, savedInsight, contract);
      }
      if (savedInsight) {
        onSaved(contract.contract_id, savedInsight);
      } else {
        onClose();
      }
      setInsightNote("");
    } catch (err) {
      console.error("Failed to save contract insight:", err);
      if (isAuthError(err)) {
        window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
        setInsightError(t.dash_friction_err_auth);
      } else {
        setInsightError((err == null ? void 0 : err.message) || t.dash_friction_err_save);
      }
    } finally {
      setInsightSubmitting(false);
    }
  };
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "quick-insight-modal-title",
        onClick: () => {
          if (!insightSubmitting) onClose();
        },
        className: "fixed inset-0 z-[9992] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 rounded-2xl p-5 sm:p-7 max-w-lg w-full shadow-2xl space-y-4 transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "h3",
                      {
                        id: "quick-insight-modal-title",
                        className: "font-extrabold text-slate-900 dark:text-slate-100 text-base break-words",
                        children: t.dash_insight_modal_title
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-400 mt-0.5 break-words", children: getContractName(contract, todayDateStr) })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      if (!insightSubmitting) onClose();
                    },
                    "aria-label": t.act_btn_close,
                    className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#f4f7f4] dark:hover:bg-[#0d1610] transition-colors cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-xl bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/10 dark:border-emerald-500/15 text-xs font-mono text-slate-700 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.dash_insight_modal_subtitle }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[#1e4620] dark:text-[#ffd54f] tabular-nums", children: [
                  t.dash_insight_date_label,
                  " ",
                  getOffsetDateString()
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleInsightSubmit, className: "space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1.5", children: t.dash_insight_note_label }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "textarea",
                    {
                      required: true,
                      rows: 4,
                      autoFocus: true,
                      value: insightNote,
                      onKeyDown: (e) => {
                        if (e.key === "Enter") e.stopPropagation();
                      },
                      onChange: (e) => {
                        setInsightNote(e.target.value);
                        if (insightError) setInsightError(null);
                      },
                      placeholder: t.dash_insight_placeholder,
                      className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 p-3.5 rounded-xl text-xs sm:text-sm font-medium focus:outline-none resize-none leading-relaxed"
                    }
                  )
                ] }),
                insightError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: insightError })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      disabled: insightSubmitting,
                      onClick: onClose,
                      className: "w-full sm:w-auto min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15 border border-emerald-900/10 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold rounded-xl transition-colors cursor-pointer",
                      children: t.na_cancel
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "submit",
                      disabled: insightSubmitting || insightNote.trim().length === 0,
                      className: "w-full sm:w-auto min-h-[48px] px-5 py-2.5 bg-[#1e4620] hover:bg-[#143316] disabled:opacity-40 text-white font-mono text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: insightSubmitting ? t.dash_insight_saving : t.dash_insight_save_btn })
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
  QuickInsightModal as default
};
