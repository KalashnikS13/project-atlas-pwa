import { u as useLanguage, r as reactExports, i as reactDomExports, j as jsxRuntimeExports, aC as Mail, X, b6 as SUPPORT_EMAIL, l as CircleCheck, aB as Globe, aT as sanitizeExternalHref, C as Check, k as Copy, aH as copyTextWithFallback } from "./index-CCZG0LxD.js";
function SupportModal({
  isOpen,
  diagnostics,
  onClose,
  onCopied
}) {
  const { t } = useLanguage();
  const [supportCopied, setSupportCopied] = reactExports.useState(false);
  const [emailCopied, setEmailCopied] = reactExports.useState(false);
  const copyTimerRef = reactExports.useRef(null);
  const emailCopyTimerRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    setSupportCopied(false);
    setEmailCopied(false);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (emailCopyTimerRef.current) {
        clearTimeout(emailCopyTimerRef.current);
        emailCopyTimerRef.current = null;
      }
    };
  }, [isOpen, onClose]);
  const handleCopySupportDiagnostics = async () => {
    const ok = await copyTextWithFallback(diagnostics.clipboardText);
    if (!ok) return;
    setSupportCopied(true);
    onCopied == null ? void 0 : onCopied();
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => setSupportCopied(false), 3e3);
  };
  const handleCopySupportEmail = async () => {
    const ok = await copyTextWithFallback(SUPPORT_EMAIL);
    if (!ok) return;
    setEmailCopied(true);
    if (emailCopyTimerRef.current) {
      clearTimeout(emailCopyTimerRef.current);
    }
    emailCopyTimerRef.current = setTimeout(() => setEmailCopied(false), 3e3);
  };
  if (!isOpen || typeof document === "undefined") {
    return null;
  }
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.support_modal_title,
        onClick: onClose,
        className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/20 dark:border-emerald-500/20 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#143316] text-white px-5 py-4 border-b border-[#ffd54f]/30 flex items-start justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] border border-[#ffd54f]/40 text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Mail, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold tracking-tight text-white break-words", children: t.support_modal_title }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-emerald-100/80 mt-0.5 break-words", children: t.support_modal_subtitle })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    "aria-label": t.act_btn_close,
                    className: "min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl text-emerald-100 hover:text-white hover:bg-[#1e4620] transition-colors cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-4 overflow-y-auto", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 rounded-xl p-3.5 space-y-2 text-xs font-mono", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 text-slate-700 dark:text-slate-300", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-900 dark:text-slate-100", children: t.support_modal_recipient_label }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        "data-testid": "support-recipient-email",
                        className: "text-[#1e4620] dark:text-[#ffd54f] font-bold select-all break-all",
                        children: SUPPORT_EMAIL
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-slate-700 dark:text-slate-300 break-words", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-900 dark:text-slate-100 mr-1.5", children: t.support_modal_subject_label }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "select-all", children: diagnostics.subject })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400", children: t.support_modal_preview_label }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words select-all max-h-48 overflow-y-auto", children: diagnostics.bodyLf })
                ] }),
                (supportCopied || emailCopied) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    role: "status",
                    className: "p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/50 rounded-xl flex items-center gap-2 text-xs font-mono font-bold text-emerald-900 dark:text-emerald-300",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: emailCopied && !supportCopied ? t.support_email_copied_toast : t.support_copied_toast })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "a",
                    {
                      href: sanitizeExternalHref(diagnostics.gmailWebHref, { allowedProtocols: ["https:"] }),
                      target: "_blank",
                      rel: "noopener noreferrer",
                      className: "w-full min-h-[48px] px-4 py-2.5 bg-[#1e4620] hover:bg-[#143316] text-[#ffd54f] rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors shadow-sm",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "w-4 h-4 shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.support_btn_gmail })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "a",
                    {
                      href: sanitizeExternalHref(diagnostics.mailtoHref, { allowedProtocols: ["mailto:"] }),
                      "data-testid": "support-mailto-link",
                      className: "w-full min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15 border border-emerald-900/15 dark:border-emerald-500/20 text-slate-900 dark:text-slate-100 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Mail, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.support_btn_mailto })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        "data-testid": "support-copy-email-btn",
                        onClick: handleCopySupportEmail,
                        className: "w-full min-h-[48px] px-4 py-2.5 bg-white dark:bg-[#132016] hover:bg-[#f4f7f4] dark:hover:bg-[#1a2c1e] border border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer",
                        children: [
                          emailCopied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: emailCopied ? t.support_email_copied_toast : t.support_btn_copy_email })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        "data-testid": "support-copy-diagnostics-btn",
                        onClick: handleCopySupportDiagnostics,
                        className: "w-full min-h-[48px] px-4 py-2.5 bg-white dark:bg-[#132016] hover:bg-[#f4f7f4] dark:hover:bg-[#1a2c1e] border border-emerald-900/15 dark:border-emerald-500/20 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer",
                        children: [
                          supportCopied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4 text-[#1e4620] dark:text-[#ffd54f] shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: supportCopied ? t.support_copied_toast : t.support_btn_copy })
                        ]
                      }
                    )
                  ] })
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
  SupportModal as default
};
