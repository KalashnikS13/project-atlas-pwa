import { u as useLanguage, r as reactExports, i as reactDomExports, j as jsxRuntimeExports, bn as Smartphone, bo as MANIFEST_BUILD_VERSION, X, bp as Layers, bq as Share, l as CircleCheck, br as Info, R as RefreshCw, bs as forceServiceWorkerCacheUpdate } from "./index-CCZG0LxD.js";
const PwaShortcutUpdateModal = ({
  isOpen,
  launchMode,
  manifestVersion = MANIFEST_BUILD_VERSION,
  onClose,
  onServiceWorkerRefreshed
}) => {
  const { t } = useLanguage();
  const [isUpdatingSw, setIsUpdatingSw] = reactExports.useState(false);
  const [swFeedback, setSwFeedback] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    setSwFeedback(null);
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isUpdatingSw) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isUpdatingSw, onClose]);
  const handleForceSwUpdate = async () => {
    if (isUpdatingSw) return;
    setIsUpdatingSw(true);
    setSwFeedback(null);
    try {
      const result = await forceServiceWorkerCacheUpdate();
      if (!result.supported) {
        setSwFeedback({ tone: "amber", message: t.pwa_force_sw_unsupported });
      } else if (result.skipWaitingSent) {
        setSwFeedback({ tone: "emerald", message: t.pwa_force_sw_done_skip });
      } else {
        setSwFeedback({ tone: "emerald", message: t.pwa_force_sw_done_latest });
      }
      await (onServiceWorkerRefreshed == null ? void 0 : onServiceWorkerRefreshed());
    } catch {
      setSwFeedback({ tone: "amber", message: t.pwa_force_sw_unsupported });
    } finally {
      setIsUpdatingSw(false);
    }
  };
  if (!isOpen || typeof document === "undefined") return null;
  const launchModeLabel = launchMode === "standalone" ? t.pwa_mode_standalone : t.pwa_mode_browser;
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.pwa_wizard_title,
        "data-testid": "pwa-shortcut-wizard-modal",
        onClick: () => {
          if (!isUpdatingSw) onClose();
        },
        className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/20 dark:border-emerald-500/25 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#143316] text-white px-5 py-4 border-b border-[#ffd54f]/30 flex items-start justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] border border-[#ffd54f]/40 text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold tracking-tight text-white break-words", children: t.pwa_wizard_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-emerald-100/80 mt-0.5 break-words", children: t.pwa_wizard_subtitle }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 mt-2 text-[11px] font-mono", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center px-2 py-0.5 rounded bg-[#1e4620] border border-[#ffd54f]/30 text-[#ffd54f] font-bold", children: manifestVersion }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `inline-flex items-center px-2 py-0.5 rounded border font-bold ${launchMode === "standalone" ? "bg-emerald-900/50 border-emerald-400/40 text-emerald-200" : "bg-amber-900/40 border-amber-300/40 text-amber-200"}`,
                          children: launchModeLabel
                        }
                      )
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: isUpdatingSw,
                    onClick: onClose,
                    "aria-label": t.act_btn_close,
                    className: "min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl text-emerald-100 hover:text-white hover:bg-[#1e4620] transition-colors cursor-pointer shrink-0 disabled:opacity-50",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 overflow-y-auto space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "section",
                  {
                    "data-testid": "pwa-wizard-step-1",
                    className: "bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/15 rounded-xl p-4 space-y-2",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-6 h-6 rounded-full bg-[#1e4620] text-[#ffd54f] text-xs font-mono font-extrabold flex items-center justify-center shrink-0 tabular-nums", children: "1" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-mono font-extrabold uppercase tracking-wider text-[#143316] dark:text-[#ffd54f] break-words", children: t.pwa_step1_title }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words", children: t.pwa_step1_body })
                      ] })
                    ] })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "section",
                  {
                    "data-testid": "pwa-wizard-step-2",
                    className: "bg-white dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/15 rounded-xl p-4 space-y-3",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-6 h-6 rounded-full bg-[#1e4620] text-[#ffd54f] text-xs font-mono font-extrabold flex items-center justify-center shrink-0 tabular-nums", children: "2" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-mono font-extrabold uppercase tracking-wider text-[#143316] dark:text-[#ffd54f] break-words", children: t.pwa_step2_title })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#f4f7f4] dark:bg-[#132016] border border-emerald-900/10 dark:border-emerald-500/15 rounded-xl p-3 space-y-1.5", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs font-mono font-bold text-[#143316] dark:text-emerald-200", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { className: "w-3.5 h-3.5 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.pwa_step2_android_title })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words", children: t.pwa_step2_android_body })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#f4f7f4] dark:bg-[#132016] border border-emerald-900/10 dark:border-emerald-500/15 rounded-xl p-3 space-y-1.5", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs font-mono font-bold text-[#143316] dark:text-emerald-200", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(Share, { className: "w-3.5 h-3.5 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.pwa_step2_ios_title })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words", children: t.pwa_step2_ios_body })
                        ] })
                      ] })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "section",
                  {
                    "data-testid": "pwa-wizard-step-3",
                    className: "bg-[#edf4ed] dark:bg-emerald-950/35 border border-emerald-900/20 dark:border-emerald-500/30 rounded-xl p-4 space-y-3",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-6 h-6 rounded-full bg-[#1e4620] text-[#ffd54f] text-xs font-mono font-extrabold flex items-center justify-center shrink-0 tabular-nums", children: "3" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-mono font-extrabold uppercase tracking-wider text-[#143316] dark:text-emerald-200 break-words", children: t.pwa_step3_title }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words", children: t.pwa_step3_body })
                        ] })
                      ] }),
                      swFeedback && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "div",
                        {
                          "data-testid": "pwa-sw-feedback",
                          className: `p-3 rounded-xl border flex items-start gap-2 text-xs font-mono ${swFeedback.tone === "emerald" ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-200" : "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-200"}`,
                          children: [
                            swFeedback.tone === "emerald" ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: swFeedback.message })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          "data-testid": "force-sw-update-btn",
                          disabled: isUpdatingSw,
                          onClick: () => void handleForceSwUpdate(),
                          className: "w-full min-h-[48px] px-4 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] disabled:opacity-50 text-white rounded-xl text-xs font-mono font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              RefreshCw,
                              {
                                className: `w-4 h-4 text-[#ffd54f] shrink-0 ${isUpdatingSw ? "animate-spin" : ""}`
                              }
                            ),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isUpdatingSw ? t.pwa_force_sw_running : t.pwa_force_sw_btn })
                          ]
                        }
                      )
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-5 py-3.5 bg-[#f4f7f4] dark:bg-[#0d1610] border-t border-emerald-900/15 dark:border-emerald-500/20 flex justify-end shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  disabled: isUpdatingSw,
                  onClick: onClose,
                  className: "min-h-[48px] px-5 py-2 bg-white dark:bg-[#18261c] hover:bg-slate-100 dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors disabled:opacity-50",
                  children: t.act_btn_close
                }
              ) })
            ]
          }
        )
      }
    ),
    document.body
  );
};
export {
  PwaShortcutUpdateModal,
  PwaShortcutUpdateModal as default
};
