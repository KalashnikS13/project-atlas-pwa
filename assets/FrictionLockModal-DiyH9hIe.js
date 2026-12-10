import { d as useI18n, r as reactExports, e as validateFrictionText, f as resolveEffectiveContract, n as normalizeDateStr, g as reactDomExports, j as jsxRuntimeExports, T as TriangleAlert, S as Shield, h as syncFrictionUpdate, i as isAuthError, C as ContractCategory } from "./index-aFMRzJd7.js";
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
function FrictionLockModal({
  coldBootBreachLog,
  contracts,
  dbId,
  todayDateStr,
  isL1Masked,
  onResolveFrictionLock
}) {
  var _a, _b;
  const { t } = useI18n();
  const [frictionExplanation, setFrictionExplanation] = reactExports.useState("");
  const [frictionSubmitting, setFrictionSubmitting] = reactExports.useState(false);
  const [frictionError, setFrictionError] = reactExports.useState(null);
  reactExports.useEffect(() => {
    setFrictionExplanation("");
    setFrictionError(null);
    setFrictionSubmitting(false);
  }, [coldBootBreachLog == null ? void 0 : coldBootBreachLog.log_id]);
  const breachedContract = reactExports.useMemo(() => {
    if (!coldBootBreachLog) return null;
    return contracts.find((c) => c.contract_id === coldBootBreachLog.contract_id) || null;
  }, [contracts, coldBootBreachLog]);
  if (!coldBootBreachLog || typeof document === "undefined") {
    return null;
  }
  const handleFrictionSubmit = async (e) => {
    e.preventDefault();
    if (!coldBootBreachLog) return;
    const val = validateFrictionText(frictionExplanation);
    if (!val.valid) {
      if (val.errType === "length") {
        setFrictionError(
          `${t.dash_friction_err_short} ${val.charsLeft} ${t.dash_friction_err_chars}`
        );
      } else {
        setFrictionError(t.dash_friction_err_entropy);
      }
      return;
    }
    const cleanNote = frictionExplanation.trim();
    setFrictionSubmitting(true);
    setFrictionError(null);
    try {
      await syncFrictionUpdate(
        dbId,
        coldBootBreachLog.log_id,
        cleanNote,
        normalizeDateStr(coldBootBreachLog.date),
        coldBootBreachLog.contract_id
      ).catch((remoteErr) => {
        console.warn("Remote friction update deferred to offline queue:", remoteErr);
        if (isAuthError(remoteErr)) {
          window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
        }
      });
      if (onResolveFrictionLock) {
        onResolveFrictionLock(coldBootBreachLog.log_id, cleanNote);
      }
      setFrictionExplanation("");
    } catch (err) {
      console.error("Failed to submit friction note:", err);
      setFrictionError((err == null ? void 0 : err.message) || t.dash_friction_err_save);
    } finally {
      setFrictionSubmitting(false);
    }
  };
  const liveVal = validateFrictionText(frictionExplanation);
  const breachedLevel = breachedContract ? ((_a = resolveEffectiveContract(breachedContract, normalizeDateStr(coldBootBreachLog.date)).metric_schema) == null ? void 0 : _a.level) || "L0" : "L0";
  const shouldMask = isL1Masked ?? breachedLevel === "L1";
  const breachedName = shouldMask ? t.l1_masked_title : getContractName(breachedContract, todayDateStr);
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "friction-lock-modal-title",
        className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-[#132016] border border-rose-600/30 dark:border-rose-500/40 rounded-2xl p-5 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 my-auto transition-colors", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 text-rose-800 dark:text-rose-300", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700/50 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-5 h-5 text-rose-700 dark:text-rose-400" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "h3",
                {
                  id: "friction-lock-modal-title",
                  className: "font-extrabold text-slate-900 dark:text-slate-100 text-base break-words",
                  children: [
                    t.dash_breach_header_prefix,
                    " '",
                    breachedName || t.dash_untitled_contract,
                    "'",
                    " ",
                    t.dash_breach_header_for,
                    " ",
                    normalizeDateStr(coldBootBreachLog.date)
                  ]
                }
              ),
              breachedContract && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded-md bg-[#1e4620] text-[#ffd54f] font-bold", children: ((_b = resolveEffectiveContract(
                  breachedContract,
                  normalizeDateStr(coldBootBreachLog.date)
                ).metric_schema) == null ? void 0 : _b.level) || "L0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-600 dark:text-slate-400 font-semibold", children: getContractSphere(breachedContract) === "mental" ? t.dash_sphere_mental : t.dash_sphere_physical }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", className: "text-slate-300 dark:text-slate-600", children: "·" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-700 dark:text-slate-300 break-words", children: breachedName })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words", children: t.dash_friction_body }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleFrictionSubmit, className: "space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1.5", children: t.dash_friction_label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "textarea",
                {
                  required: true,
                  rows: 4,
                  value: frictionExplanation,
                  onKeyDown: (e) => {
                    if (e.key === "Enter") e.stopPropagation();
                  },
                  onChange: (e) => {
                    setFrictionExplanation(e.target.value);
                    if (frictionError) setFrictionError(null);
                  },
                  placeholder: t.dash_friction_placeholder,
                  className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-rose-600 dark:focus:border-rose-400 text-slate-900 dark:text-slate-100 p-3.5 rounded-xl text-xs sm:text-sm font-medium focus:outline-none resize-none leading-relaxed"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: frictionExplanation.trim().length >= 50 && !liveVal.valid ? "text-rose-700 dark:text-rose-400 font-semibold" : "",
                    children: frictionExplanation.trim().length >= 50 && !liveVal.valid ? t.dash_friction_err_entropy : t.dash_friction_req
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: liveVal.valid ? "text-emerald-700 dark:text-emerald-400 font-bold shrink-0" : frictionExplanation.trim().length >= 50 ? "text-amber-700 dark:text-[#ffd54f] font-bold shrink-0" : "text-rose-700 dark:text-rose-400 font-semibold shrink-0",
                    children: [
                      frictionExplanation.trim().length,
                      " / 50"
                    ]
                  }
                )
              ] })
            ] }),
            frictionError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: frictionError })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "submit",
                disabled: frictionSubmitting || !liveVal.valid,
                className: "w-full min-h-[48px] py-3 bg-rose-700 hover:bg-rose-800 disabled:opacity-40 text-white font-mono text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: frictionSubmitting ? t.dash_friction_saving : t.dash_friction_btn })
                ]
              }
            )
          ] })
        ] })
      }
    ),
    document.body
  );
}
export {
  FrictionLockModal as default
};
