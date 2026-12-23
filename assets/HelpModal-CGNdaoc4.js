import { P as createLucideIcon, u as useLanguage, r as reactExports, j as jsxRuntimeExports, ar as Landmark, as as ShieldCheck, bg as Activity, i as reactDomExports, bh as BookOpen, X, Y as LANGUAGE_OPTIONS, bi as ChevronUp, bj as ChevronDown, Z as React, bk as MANIFEST_BUILD_NUMBER, bl as STATIC_CACHE_NAME, bm as APP_VERSION } from "./index-CCZG0LxD.js";
/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3", key: "1u773s" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
];
const CircleQuestionMark = createLucideIcon("circle-question-mark", __iconNode$1);
/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
  ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
  ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
  ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
];
const LayoutGrid = createLucideIcon("layout-grid", __iconNode);
const INITIAL_EXPANDED_STATE = {
  quick_start: true,
  sovereignty: false,
  views: false,
  engine_levels_led: false,
  faq: true
};
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TECHNICAL_TOKEN_PATTERN = new RegExp(
  `\\b(Manifest Build ${escapeRegex(MANIFEST_BUILD_NUMBER)}|Manifest ${escapeRegex(MANIFEST_BUILD_NUMBER)}|Zero Time-Travel|Cinderella Engine|Rolling Consistency|Streak & Recovery|Crisis Freeze|Health Check|Google Drive|drive\\.file|Project_Atlas_DB_DEV|Project_Atlas_DB|AtlasOfflineDB v9|LOCAL_OFFLINE_VAULT|AES-GCM-256|${escapeRegex(STATIC_CACHE_NAME)}|${escapeRegex(APP_VERSION)}|BIP-39|E2EE|HTTPS|Sync LED|Sync-LED|Strict|Hybrid|L0/L1/L2|L0–L2|L0|L1|L2|90d|365d|PDF|PIN|PROD|DEV)\\b`,
  "g"
);
function renderHighlightedText(text) {
  const parts = text.split(TECHNICAL_TOKEN_PATTERN);
  if (parts.length === 1) return text;
  return parts.map(
    (part, idx) => idx % 2 === 1 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      "code",
      {
        className: "font-mono text-[0.9em] font-semibold text-[#143316] dark:text-[#ffd54f] bg-emerald-900/[0.07] dark:bg-emerald-500/15 px-1.5 py-0.5 rounded",
        children: part
      },
      idx
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(React.Fragment, { children: part }, idx)
  );
}
function HelpModal({ isOpen, onClose }) {
  const { lang, setLang, t } = useLanguage();
  const [expandedIds, setExpandedIds] = reactExports.useState(
    INITIAL_EXPANDED_STATE
  );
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
  const sections = reactExports.useMemo(
    () => [
      {
        id: "quick_start",
        title: t.help_sec1_t,
        body: t.help_sec1_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Landmark, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-emerald-900/10 dark:bg-emerald-500/15 text-[#1e4620] dark:text-emerald-300 border-emerald-900/15 dark:border-emerald-500/30"
      },
      {
        id: "sovereignty",
        title: t.help_sec2_t,
        body: t.help_sec2_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-teal-900/10 dark:bg-teal-500/15 text-teal-800 dark:text-teal-300 border-teal-900/15 dark:border-teal-500/30"
      },
      {
        id: "views",
        title: t.help_sec3_t,
        body: t.help_sec3_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(LayoutGrid, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-emerald-800/10 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-emerald-800/15 dark:border-emerald-500/30"
      },
      {
        id: "engine_levels_led",
        title: t.help_sec4_t,
        body: t.help_sec4_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/25 dark:border-amber-400/35"
      },
      {
        id: "faq",
        title: t.help_sec5_t,
        body: t.help_sec5_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleQuestionMark, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-sky-900/10 dark:bg-sky-500/15 text-sky-900 dark:text-sky-300 border-sky-900/15 dark:border-sky-500/30"
      }
    ],
    [t]
  );
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  const allExpanded = sections.every((sec) => expandedIds[sec.id]);
  const toggleSection = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };
  const toggleAllSections = () => {
    const nextState = !allExpanded;
    const updated = Object.fromEntries(
      sections.map((sec) => [sec.id, nextState])
    );
    setExpandedIds(updated);
  };
  const renderGuidePoint = (paragraph, index) => {
    const cleaned = paragraph.startsWith("• ") ? paragraph.slice(2) : paragraph;
    const faqSplitIdx = cleaned.indexOf("?: ");
    const colonIdx = faqSplitIdx >= 0 ? faqSplitIdx + 1 : cleaned.indexOf(": ");
    const hasHeading = colonIdx > 0 && colonIdx < 160;
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "rounded-xl bg-[#f4f7f4]/70 dark:bg-[#0d1610] border border-emerald-900/10 dark:border-emerald-500/15 px-3.5 py-3 text-[13px] sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed min-w-0",
        children: hasHeading ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 font-bold text-[#143316] dark:text-[#ffd54f] break-words", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "w-1.5 h-1.5 rounded-full bg-[#1e4620] dark:bg-[#ffd54f] shrink-0 mt-2"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: cleaned.slice(0, colonIdx) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "pl-3.5 text-slate-700 dark:text-slate-300 break-words", children: renderHighlightedText(cleaned.slice(colonIdx + 2)) })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "break-words", children: renderHighlightedText(cleaned) })
      },
      index
    );
  };
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.help_modal_title,
        "data-testid": "help-modal",
        onClick: onClose,
        className: "fixed inset-0 z-[9996] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/20 dark:border-emerald-500/25 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#143316] text-white px-5 py-4 sm:px-6 sm:py-5 border-b border-[#ffd54f]/30 flex items-start justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] border border-[#ffd54f]/40 text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-extrabold tracking-tight text-white break-words", children: t.help_modal_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-[13px] text-emerald-100/85 mt-0.5 leading-snug break-words", children: t.help_modal_subtitle })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    "aria-label": t.help_close_btn,
                    className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-emerald-100 hover:text-white hover:bg-[#1e4620] transition-colors cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 sm:p-6 overflow-y-auto space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      role: "group",
                      "aria-label": t.language_title,
                      className: "inline-flex items-center gap-1 bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 rounded-lg p-1",
                      children: LANGUAGE_OPTIONS.map((option) => {
                        const isSelected = lang === option.code;
                        return /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            "data-testid": `help-lang-${option.code.toLowerCase()}`,
                            "aria-pressed": isSelected,
                            onClick: () => setLang(option.code),
                            className: `min-h-[32px] px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${isSelected ? "bg-[#1e4620] text-[#ffd54f]" : "text-slate-700 dark:text-slate-300 hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15"}`,
                            children: option.shortLabel
                          },
                          option.code
                        );
                      })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: toggleAllSections,
                      className: "min-h-[38px] px-3 py-1.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15 border border-emerald-900/15 dark:border-emerald-500/20 text-[#1e4620] dark:text-emerald-300 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                      children: allExpanded ? t.help_collapse_all : t.help_expand_all
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: sections.map((section) => {
                  const isExpanded = Boolean(expandedIds[section.id]);
                  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      "data-testid": `help-section-${section.id}`,
                      className: "border border-emerald-900/15 dark:border-emerald-500/20 rounded-xl overflow-hidden bg-white dark:bg-[#132016] min-w-0 transition-shadow hover:shadow-xs",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "button",
                          {
                            type: "button",
                            "aria-expanded": isExpanded,
                            onClick: () => toggleSection(section.id),
                            className: `w-full min-h-[54px] px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${isExpanded ? "bg-[#f4f7f4] dark:bg-[#18281d]" : "bg-white dark:bg-[#132016] hover:bg-[#f4f7f4]/60 dark:hover:bg-[#18281d]/70"}`,
                            children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-3 min-w-0", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "span",
                                  {
                                    "aria-hidden": "true",
                                    className: `w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${section.badgeClass}`,
                                    children: section.icon
                                  }
                                ),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 break-words", children: section.title })
                              ] }),
                              isExpanded ? /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronUp, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: "w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" })
                            ]
                          }
                        ),
                        isExpanded && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-3.5 bg-white dark:bg-[#132016] border-t border-emerald-900/10 dark:border-emerald-500/15 space-y-2.5", children: section.body.split("\n").map(renderGuidePoint) })
                      ]
                    },
                    section.id
                  );
                }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    className: "w-full sm:w-auto min-h-[48px] px-6 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] text-[#ffd54f] text-sm font-bold rounded-xl transition-colors cursor-pointer",
                    children: t.help_close_btn
                  }
                ) })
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
  HelpModal as default
};
