import { g as useI18n, r as reactExports, n as normalizeMnemonicPhrase, a as splitMnemonicWords, j as jsxRuntimeExports, i as reactDomExports, K as KeyRound, C as Check, k as Copy, D as Download, T as TriangleAlert, l as CircleCheck, t as triggerFileDownload } from "./index-CCZG0LxD.js";
function RecoveryMnemonicSheetModal({
  mnemonic,
  onClose
}) {
  const { t } = useI18n();
  const [copied, setCopied] = reactExports.useState(false);
  const [confirmed, setConfirmed] = reactExports.useState(false);
  const normalizedMnemonic = reactExports.useMemo(
    () => mnemonic ? normalizeMnemonicPhrase(mnemonic) : "",
    [mnemonic]
  );
  const words = reactExports.useMemo(
    () => normalizedMnemonic ? splitMnemonicWords(normalizedMnemonic) : [],
    [normalizedMnemonic]
  );
  reactExports.useEffect(() => {
    setCopied(false);
    setConfirmed(false);
  }, [mnemonic]);
  if (!mnemonic || typeof document === "undefined") {
    return null;
  }
  const buildMnemonicTxtContent = () => {
    const numberedLines = words.map((word, idx) => `${String(idx + 1).padStart(2, "0")}. ${word}`).join("\n");
    return [
      "PROJECT ATLAS — E2EE BIP-39 RECOVERY MNEMONIC (12 WORDS)",
      `Generated: ${(/* @__PURE__ */ new Date()).toISOString()}`,
      "",
      "Numbered Seed Words (Strict Order 01-12):",
      numberedLines,
      "",
      `Single-Line Paste Format:
${words.join(" ")}`,
      "",
      "IMPORTANT: Keep these 12 words strictly offline (paper copy or password manager).",
      "NEVER upload this plaintext file to Google Drive or the same cloud account storing your database.",
      "Project Atlas never stores your PIN or 12-word recovery phrase on any server."
    ].join("\n");
  };
  const handleCopy = async () => {
    var _a;
    try {
      if ((_a = navigator.clipboard) == null ? void 0 : _a.writeText) {
        await navigator.clipboard.writeText(normalizedMnemonic);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = normalizedMnemonic;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
    }
  };
  const handleDownloadTxt = () => {
    triggerFileDownload(
      buildMnemonicTxtContent(),
      "atlas_mnemonic.txt",
      "text/plain;charset=utf-8"
    );
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.set_e2ee_recovery_modal_title,
        onClick: (e) => e.stopPropagation(),
        onMouseDown: (e) => e.stopPropagation(),
        className: "atlas-printable-portal fixed inset-0 z-[9999] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-amber-400/50 dark:border-amber-500/40 rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92dvh] overflow-y-auto",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { id: "printable-recovery-mnemonic-sheet", className: "space-y-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "flex items-start gap-3 border-b border-emerald-900/10 dark:border-emerald-500/15 pb-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-300 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold text-slate-900 dark:text-slate-100 break-words", children: t.set_e2ee_recovery_modal_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed break-words", children: t.set_e2ee_recovery_modal_subtitle })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.set_e2ee_recovery_key_label }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums text-[#1e4620] dark:text-[#ffd54f]", children: "12 / 12 · BIP-39" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-slate-950 border border-slate-800 rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono select-all", children: words.map((word, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      className: "bg-slate-900 border border-slate-800 rounded-lg px-3 py-2.5 flex items-center gap-2 min-w-0",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-slate-400 tabular-nums shrink-0", children: [
                          String(idx + 1).padStart(2, "0"),
                          "."
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs sm:text-sm font-bold text-[#ffd54f] tracking-wide truncate", children: word })
                      ]
                    },
                    `${idx}-${word}`
                  )) })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleCopy,
                    className: "min-h-[44px] px-3.5 py-2 bg-[#f4f7f4] dark:bg-[#18261c] hover:bg-emerald-900/10 dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-slate-900 dark:text-slate-100 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors",
                    children: [
                      copied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: copied ? t.set_e2ee_recovery_copied : t.set_e2ee_recovery_copy })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleDownloadTxt,
                    className: "min-h-[44px] px-3.5 py-2 bg-[#143316] hover:bg-[#1e4620] dark:bg-[#1e4620] dark:hover:bg-[#255928] text-[#ffd54f] border border-[#1e4620] dark:border-[#ffd54f]/30 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.set_e2ee_recovery_download_txt })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  role: "note",
                  "data-testid": "mnemonic-offline-security-warning",
                  className: "p-3.5 bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-500/40 rounded-xl flex items-start gap-2.5 text-xs text-rose-950 dark:text-rose-100",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 space-y-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-mono font-bold break-words", children: t.set_e2ee_recovery_security_warn_title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "leading-relaxed text-rose-900 dark:text-rose-200 break-words", children: t.set_e2ee_recovery_security_warn_desc })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-500/35 cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: confirmed,
                    onChange: (e) => setConfirmed(e.target.checked),
                    className: "mt-0.5 w-4 h-4 accent-[#1e4620] rounded shrink-0 cursor-pointer"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-amber-950 dark:text-amber-100 leading-relaxed break-words", children: t.set_e2ee_recovery_confirm_check })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  disabled: !confirmed,
                  onClick: onClose,
                  className: "w-full min-h-[48px] px-5 py-2.5 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] disabled:opacity-40 text-white font-mono text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.set_e2ee_recovery_close_btn })
                  ]
                }
              )
            ]
          }
        )
      }
    ),
    document.body
  ) });
}
export {
  RecoveryMnemonicSheetModal as default
};
