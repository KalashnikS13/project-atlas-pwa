import { P as createLucideIcon, u as useLanguage, r as reactExports, j as jsxRuntimeExports, Q as EyeOff, S as Database, L as Lock, V as Trash2, i as reactDomExports, W as Shield, X, Y as LANGUAGE_OPTIONS, C as Check, Z as React } from "./index-CCZG0LxD.js";
/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["rect", { width: "8", height: "5", x: "14", y: "17", rx: "1", key: "19aais" }],
  [
    "path",
    {
      d: "M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5",
      key: "1w6v7t"
    }
  ],
  ["path", { d: "M20 17v-2a2 2 0 1 0-4 0v2", key: "pwaxnr" }]
];
const FolderLock = createLucideIcon("folder-lock", __iconNode);
const TECHNICAL_TOKEN_PATTERN = /\b(https:\/\/www\.googleapis\.com\/auth\/drive\.file|Project_Atlas_DB_DEV|Project_Atlas_DB|ATLAS_E2EE_LOCAL_V1|ATLAS_E2EE_V1|AtlasOfflineDB v9|Dexie\.js v4|navigator\.storage\.persist|atlas_database\.json|atlas_deltas\.json|atlas_archive\.json|insight_bookmarks|app_kv|calendar\.events|drive\.file|AES-GCM-256|PBKDF2-SHA256|BIP-39|GDPR|DSGVO|PIN|HTTPS|JSON|Web Push|L1)\b/g;
function renderHighlightedPrivacyText(text) {
  const parts = text.split(TECHNICAL_TOKEN_PATTERN);
  if (parts.length === 1) return text;
  return parts.map(
    (part, idx) => idx % 2 === 1 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      "code",
      {
        className: "font-mono text-[0.9em] font-semibold text-[#143316] dark:text-[#ffd54f] bg-emerald-900/[0.07] dark:bg-emerald-500/15 px-1.5 py-0.5 rounded break-all",
        children: part
      },
      idx
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(React.Fragment, { children: part }, idx)
  );
}
function PrivacyPolicyModal({
  isOpen,
  onClose,
  dbFileName = "atlas_database.json",
  dbFolderName = "Project_Atlas_DB"
}) {
  const { lang, setLang, t } = useLanguage();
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
  const clauses = reactExports.useMemo(
    () => [
      {
        id: "zero-data",
        title: t.app_privacy_p1_t,
        body: t.app_privacy_p1_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-emerald-900/10 dark:bg-emerald-500/15 text-[#1e4620] dark:text-emerald-300 border-emerald-900/15 dark:border-emerald-500/30"
      },
      {
        id: "local-first",
        title: t.app_privacy_p2_t,
        body: t.app_privacy_p2_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Database, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-sky-900/10 dark:bg-sky-500/15 text-sky-900 dark:text-sky-300 border-sky-900/15 dark:border-sky-500/30"
      },
      {
        id: "drive-scope",
        title: t.app_privacy_p3_t,
        body: t.app_privacy_p3_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FolderLock, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-teal-900/10 dark:bg-teal-500/15 text-teal-800 dark:text-teal-300 border-teal-900/15 dark:border-teal-500/30"
      },
      {
        id: "e2ee",
        title: t.app_privacy_p4_t,
        body: t.app_privacy_p4_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/25 dark:border-amber-400/35"
      },
      {
        id: "erasure",
        title: t.app_privacy_p5_t,
        body: t.app_privacy_p5_b,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4 shrink-0" }),
        badgeClass: "bg-rose-900/10 dark:bg-rose-500/15 text-rose-900 dark:text-rose-300 border-rose-900/15 dark:border-rose-500/30"
      }
    ],
    [t]
  );
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "atlas-privacy-modal-title",
        "data-testid": "privacy-policy-modal",
        onClick: onClose,
        className: "fixed inset-0 z-[9996] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/20 dark:border-emerald-500/25 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "bg-[#143316] text-white px-5 py-4 sm:px-6 sm:py-5 border-b border-[#ffd54f]/30 flex items-start justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] border border-[#ffd54f]/40 text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "h2",
                      {
                        id: "atlas-privacy-modal-title",
                        className: "text-base sm:text-lg font-extrabold tracking-tight text-white break-words",
                        children: t.app_privacy_title
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-[13px] text-emerald-100/85 mt-0.5 leading-snug break-words", children: t.app_privacy_subtitle })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    "aria-label": t.app_privacy_close,
                    className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-emerald-100 hover:text-white hover:bg-[#1e4620] transition-colors cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 sm:p-6 overflow-y-auto space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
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
                            "data-testid": `privacy-lang-${option.code.toLowerCase()}`,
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
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-[11px] font-mono", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-500 dark:text-slate-400", children: t.app_privacy_scope_label }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[#143316] dark:text-[#ffd54f]", children: "drive.file" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 max-w-full", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-500 dark:text-slate-400", children: t.app_privacy_folder_label }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[#143316] dark:text-[#ffd54f] break-all", children: dbFolderName || "Project_Atlas_DB" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 max-w-full", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-slate-500 dark:text-slate-400", children: t.app_privacy_file_label }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[#143316] dark:text-[#ffd54f] break-all", children: dbFileName || "atlas_database.json" })
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: clauses.map((clause) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "section",
                  {
                    "data-testid": `privacy-clause-${clause.id}`,
                    className: "rounded-xl bg-[#f4f7f4]/70 dark:bg-[#0d1610] border border-emerald-900/12 dark:border-emerald-500/15 p-4 space-y-2 min-w-0",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "span",
                          {
                            "aria-hidden": "true",
                            className: `w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${clause.badgeClass}`,
                            children: clause.icon
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-[15px] font-bold text-[#143316] dark:text-[#ffd54f] leading-snug break-words", children: clause.title })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words pl-9", children: renderHighlightedPrivacyText(clause.body) })
                    ]
                  },
                  clause.id
                )) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("footer", { className: "px-5 py-4 sm:px-6 border-t border-slate-200 dark:border-emerald-500/20 bg-white dark:bg-[#132016] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "a",
                  {
                    href: "./privacy.html",
                    className: "text-xs font-medium text-[#1e4620] dark:text-[#ffd54f] hover:underline underline-offset-4 text-center sm:text-left py-1.5",
                    children: t.privacy_policy_public_link
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    className: "w-full sm:w-auto min-h-[48px] px-6 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] text-[#ffd54f] text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.app_privacy_close })
                    ]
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
  PrivacyPolicyModal as default
};
