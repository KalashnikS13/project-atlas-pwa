import { u as useLanguage, r as reactExports, i as reactDomExports, j as jsxRuntimeExports, ar as Landmark, X, as as ShieldCheck, C as Check } from "./index-CCZG0LxD.js";
function AtlasManifestModal({ isOpen, onClose }) {
  const { t } = useLanguage();
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  const priorities = [
    { index: "01", text: t.manifest_priority_1 },
    { index: "02", text: t.manifest_priority_2 },
    { index: "03", text: t.manifest_priority_3 }
  ];
  const articles = [
    { title: t.manifest_pillar1_t, body: t.manifest_pillar1_b },
    { title: t.manifest_pillar2_t, body: t.manifest_pillar2_b },
    { title: t.manifest_pillar3_t, body: t.manifest_pillar3_b },
    { title: t.manifest_pillar4_t, body: t.manifest_pillar4_b }
  ];
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "atlas-manifest-modal-title",
        onClick: onClose,
        className: "fixed inset-0 z-[9996] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-slate-200 dark:border-emerald-500/20 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "bg-[#143316] text-white px-5 py-4 sm:px-6 sm:py-5 border-b border-[#ffd54f]/30 flex items-start justify-between gap-4 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] border border-[#ffd54f]/40 text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Landmark, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "h2",
                      {
                        id: "atlas-manifest-modal-title",
                        className: "text-base sm:text-lg font-extrabold tracking-tight text-white [text-wrap:balance] break-words",
                        children: t.manifest_modal_title
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-emerald-100/90 mt-0.5 leading-snug tracking-[0.01em] break-words", children: t.manifest_modal_subtitle })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    "aria-label": t.act_btn_close,
                    className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-emerald-100 hover:text-white hover:bg-[#1e4620] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#ffd54f]",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 sm:p-6 overflow-y-auto space-y-6", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 rounded-xl p-4 sm:p-5 space-y-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xs font-mono font-bold text-[#143316] dark:text-[#ffd54f] tracking-wide", children: t.manifest_preamble_t }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed font-medium break-words", children: t.manifest_preamble_b })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xs font-mono font-bold text-slate-600 dark:text-slate-400 tracking-wide", children: t.manifest_priorities_t }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "divide-y divide-slate-200 dark:divide-emerald-500/15 border border-slate-200 dark:border-emerald-500/20 rounded-xl bg-white dark:bg-[#0d1610]", children: priorities.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "li",
                    {
                      className: "px-4 py-3 flex items-baseline gap-3.5 text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs font-bold text-[#1e4620] dark:text-[#ffd54f] tabular-nums shrink-0", children: item.index }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "leading-snug break-words", children: item.text })
                      ]
                    },
                    item.index
                  )) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("section", { "aria-label": t.manifest_modal_subtitle, children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-slate-200 dark:divide-emerald-500/15 border-t border-b border-slate-200 dark:border-emerald-500/15", children: articles.map((article) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "py-4 first:pt-3.5 last:pb-3.5 space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 tracking-tight break-words tabular-nums", children: article.title }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words", children: article.body })
                ] }, article.title)) }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-slate-950 dark:bg-[#09110b] dark:border dark:border-[#ffd54f]/25 text-slate-100 rounded-xl p-4 sm:p-5 space-y-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-mono font-bold text-[#ffd54f] tracking-wide", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: t.manifest_acceptance_t })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-slate-100 leading-relaxed tracking-[0.01em] break-words", children: t.manifest_acceptance_b })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("footer", { className: "px-5 py-4 sm:px-6 border-t border-slate-200 dark:border-emerald-500/20 bg-white dark:bg-[#132016] flex justify-end shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "w-full sm:w-auto min-h-[48px] px-6 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] text-[#ffd54f] font-mono text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1e4620] dark:focus-visible:outline-[#ffd54f]",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.manifest_close_btn })
                  ]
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
  AtlasManifestModal as default
};
