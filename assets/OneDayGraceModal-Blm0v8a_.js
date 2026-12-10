import { d as useI18n, f as resolveEffectiveContract, g as reactDomExports, j as jsxRuntimeExports, B as Clock, X, D as LogStatus, C as ContractCategory } from "./index-aFMRzJd7.js";
function getContractSphere(c) {
  var _a;
  if (c.category === ContractCategory.Mental || ((_a = c.metric_schema) == null ? void 0 : _a.category) === ContractCategory.Mental) {
    return "mental";
  }
  return "physical";
}
function getContractName(c, todayDateStr) {
  if (!c) return "";
  const resolved = resolveEffectiveContract(c, todayDateStr);
  return resolved.title || resolved.topic || resolved.contract_id;
}
function OneDayGraceModal({
  contract,
  missedDate,
  todayDateStr,
  isL1Masked,
  onSelectAction,
  onDismiss
}) {
  var _a, _b;
  const { t } = useI18n();
  if (!contract || typeof document === "undefined") {
    return null;
  }
  const effectiveLevel = ((_a = resolveEffectiveContract(contract, missedDate).metric_schema) == null ? void 0 : _a.level) || "L0";
  const shouldMask = isL1Masked ?? effectiveLevel === "L1";
  const contractName = shouldMask ? t.l1_masked_title : getContractName(contract, todayDateStr);
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "false",
        "aria-label": `${t.dash_breach_header_prefix} '${contractName}' ${t.dash_breach_header_for} ${missedDate}`,
        onClick: () => onDismiss(contract.contract_id),
        className: "fixed inset-0 z-[9990] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-amber-400/70 dark:border-amber-500/40 rounded-2xl p-5 sm:p-7 max-w-lg w-full shadow-2xl space-y-5 transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-600/50 flex items-center justify-center text-amber-800 dark:text-[#ffd54f] shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-extrabold text-slate-900 dark:text-slate-100 text-base leading-snug break-words", children: [
                      t.dash_breach_header_prefix,
                      " '",
                      contractName,
                      "' ",
                      t.dash_breach_header_for,
                      " ",
                      missedDate
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded-md bg-[#1e4620] text-[#ffd54f] font-bold", children: ((_b = resolveEffectiveContract(contract, missedDate).metric_schema) == null ? void 0 : _b.level) || "L0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-600 dark:text-slate-400 font-semibold", children: getContractSphere(contract) === "mental" ? t.dash_sphere_mental : t.dash_sphere_physical }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", className: "text-slate-300 dark:text-slate-600", children: "·" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-700 dark:text-slate-300 break-words", children: contractName })
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onDismiss(contract.contract_id),
                    "aria-label": t.act_btn_close,
                    className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#f4f7f4] dark:hover:bg-[#0d1610] transition-colors cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words", children: t.dash_late_desc }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onSelectAction({
                      contract,
                      targetDate: missedDate,
                      initialStatus: LogStatus.Fulfilled,
                      entryMode: "late_fulfillment"
                    }),
                    className: "w-full min-h-[48px] px-4 py-3 bg-[#1e4620] hover:bg-[#143316] text-white rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center text-center cursor-pointer shadow-sm",
                    children: t.dash_late_btn_fulfill
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onSelectAction({
                      contract,
                      targetDate: missedDate,
                      initialStatus: LogStatus.Breached,
                      entryMode: "late_reflection"
                    }),
                    className: "w-full min-h-[48px] px-4 py-3 bg-[#f4f7f4] dark:bg-amber-950/35 hover:bg-amber-50 dark:hover:bg-amber-950/60 border border-amber-400/60 dark:border-amber-600/50 text-amber-950 dark:text-[#ffd54f] rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center text-center cursor-pointer",
                    children: t.dash_late_btn_reflect
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onSelectAction({
                      contract,
                      targetDate: missedDate,
                      initialStatus: LogStatus.Breached,
                      entryMode: "standard"
                    }),
                    className: "w-full min-h-[48px] px-4 py-3 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-300 dark:border-rose-700/60 text-rose-800 dark:text-rose-300 rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center text-center cursor-pointer",
                    children: t.dash_late_btn_breach
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onDismiss(contract.contract_id),
                  className: "min-h-[44px] px-3 text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer",
                  children: t.dash_late_postpone
                }
              ) })
            ]
          }
        )
      }
    ),
    document.body
  );
}
export {
  OneDayGraceModal as default
};
