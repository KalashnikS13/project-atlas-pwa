import { u as useLanguage, r as reactExports, w as isE2eeEnabledInStorage, b7 as hasActiveE2eeKey, b8 as readCrdtConflictHistory, b9 as hydrateCrdtConflictHistoryFromStorage, ba as CRDT_CONFLICTS_UPDATED_EVENT, aJ as LogStatus, i as reactDomExports, j as jsxRuntimeExports, bb as GitMerge, X, T as TriangleAlert, as as ShieldCheck, l as CircleCheck, R as RefreshCw, bc as RotateCcw, D as Download, V as Trash2, bd as clearCrdtConflictHistory, be as buildCrdtConflictReportJson, t as triggerFileDownload, bf as executeManualLocalConflictOverride } from "./index-CCZG0LxD.js";
const STATUS_BADGE_MAP = {
  [LogStatus.Fulfilled]: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-800 dark:text-emerald-300",
    border: "border-emerald-300 dark:border-emerald-500/40"
  },
  [LogStatus.Partial]: {
    bg: "bg-amber-50 dark:bg-amber-950/50",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-300 dark:border-amber-500/40"
  },
  [LogStatus.Exempt]: {
    bg: "bg-sky-50 dark:bg-sky-950/50",
    text: "text-sky-800 dark:text-sky-300",
    border: "border-sky-300 dark:border-sky-500/40"
  },
  [LogStatus.Breached]: {
    bg: "bg-rose-50 dark:bg-rose-950/50",
    text: "text-rose-800 dark:text-rose-300",
    border: "border-rose-300 dark:border-rose-500/40"
  },
  [LogStatus.Insight]: {
    bg: "bg-teal-50 dark:bg-teal-950/50",
    text: "text-teal-800 dark:text-teal-300",
    border: "border-teal-300 dark:border-teal-500/40"
  }
};
function getStatusBadgeClasses(status) {
  const cfg = STATUS_BADGE_MAP[status] || {
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-700 dark:text-slate-200",
    border: "border-slate-300 dark:border-slate-600"
  };
  return `${cfg.bg} ${cfg.text} ${cfg.border}`;
}
function CrdtConflictLogModal({
  isOpen,
  contracts,
  dbId = "LOCAL_OFFLINE_VAULT",
  currentLogs = [],
  onRestoreLocalVersion,
  onLocalRestored,
  onClose,
  onCleared,
  onExported
}) {
  const { t, lang } = useLanguage();
  const [isE2eeLocked, setIsE2eeLocked] = reactExports.useState(
    () => isE2eeEnabledInStorage() && !hasActiveE2eeKey()
  );
  const [events, setEvents] = reactExports.useState(
    () => readCrdtConflictHistory()
  );
  const [restoringId, setRestoringId] = reactExports.useState(null);
  const [restoreError, setRestoreError] = reactExports.useState(null);
  const refreshEvents = reactExports.useCallback(() => {
    const locked = isE2eeEnabledInStorage() && !hasActiveE2eeKey();
    setIsE2eeLocked(locked);
    if (locked) {
      setEvents([]);
      return;
    }
    setEvents(readCrdtConflictHistory());
  }, []);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    if (!isE2eeEnabledInStorage() || hasActiveE2eeKey()) {
      void hydrateCrdtConflictHistoryFromStorage().then(() => {
        refreshEvents();
      });
    }
    refreshEvents();
    const onUpdated = () => refreshEvents();
    const onE2eeStateChanged = () => {
      if (!isE2eeEnabledInStorage() || hasActiveE2eeKey()) {
        void hydrateCrdtConflictHistoryFromStorage().then(() => {
          refreshEvents();
        });
      }
      refreshEvents();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener(CRDT_CONFLICTS_UPDATED_EVENT, onUpdated);
    window.addEventListener("atlas_e2ee_state_changed", onE2eeStateChanged);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(CRDT_CONFLICTS_UPDATED_EVENT, onUpdated);
      window.removeEventListener("atlas_e2ee_state_changed", onE2eeStateChanged);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, refreshEvents]);
  const contractTopicMap = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const c of contracts) {
      if (c.contract_id && c.topic) {
        map.set(c.contract_id, c.topic);
      }
    }
    return map;
  }, [contracts]);
  const getLocalizedStatusLabel = reactExports.useCallback(
    (status) => {
      switch (status) {
        case LogStatus.Fulfilled:
          return t.badge_fulfilled;
        case LogStatus.Partial:
          return t.badge_partial;
        case LogStatus.Breached:
          return t.badge_breached;
        case LogStatus.Exempt:
          return t.badge_exempt;
        case LogStatus.Insight:
          return t.badge_insight;
        default:
          return status || "—";
      }
    },
    [t]
  );
  const formatDateDisplay = (isoDate) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((isoDate || "").trim());
    if (!m) return isoDate || "—";
    return `${m[3]}.${m[2]}.${m[1]}`;
  };
  const formatTimestampDisplay = (isoTs) => {
    const ms = Date.parse(isoTs);
    if (!Number.isFinite(ms)) return "";
    const locale = lang === "DE" ? "de-DE" : lang === "EN" ? "en-GB" : "uk-UA";
    return new Date(ms).toLocaleString(locale, {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };
  const handleClear = async () => {
    await clearCrdtConflictHistory();
    setEvents([]);
    setRestoreError(null);
    onCleared == null ? void 0 : onCleared();
  };
  const handleExportJson = () => {
    const { fileName, jsonText } = buildCrdtConflictReportJson(events);
    triggerFileDownload(jsonText, fileName, "application/json");
    onExported == null ? void 0 : onExported();
  };
  const handleRestoreLocal = async (ev) => {
    if (restoringId) return;
    setRestoringId(ev.id);
    setRestoreError(null);
    try {
      let overrideResult;
      if (onRestoreLocalVersion) {
        await onRestoreLocalVersion(ev);
      } else {
        overrideResult = await executeManualLocalConflictOverride({
          conflict: ev,
          dbId,
          currentLogs,
          reasonLabel: t.crdt_manual_override_reason
        });
      }
      refreshEvents();
      onLocalRestored == null ? void 0 : onLocalRestored(overrideResult);
    } catch (err) {
      setRestoreError((err == null ? void 0 : err.message) || t.crdt_restore_err);
    } finally {
      setRestoringId(null);
    }
  };
  if (!isOpen || typeof document === "undefined") return null;
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t.crdt_modal_title,
        "data-testid": "crdt-conflict-log-modal",
        onClick: onClose,
        className: "fixed inset-0 z-[9998] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            onMouseDown: (e) => e.stopPropagation(),
            className: "bg-white dark:bg-[#132016] border border-emerald-900/20 dark:border-emerald-500/25 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#143316] text-white px-5 py-4 border-b border-[#ffd54f]/30 flex items-start justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] border border-[#ffd54f]/40 text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(GitMerge, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-extrabold tracking-tight text-white break-words", children: t.crdt_modal_title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center px-2 py-0.5 rounded-md bg-[#1e4620] border border-[#ffd54f]/30 text-[11px] font-mono font-bold text-[#ffd54f] tabular-nums", children: [
                        events.length,
                        " / 30"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-emerald-100/80 mt-0.5 break-words", children: t.crdt_modal_subtitle })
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
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 overflow-y-auto flex-1 space-y-4", children: [
                restoreError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    role: "alert",
                    "data-testid": "crdt-restore-error",
                    className: "p-3 bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-500/40 rounded-xl flex items-start gap-2 text-xs font-mono text-rose-800 dark:text-rose-200",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: restoreError })
                    ]
                  }
                ),
                isE2eeLocked ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    "data-testid": "crdt-conflict-locked",
                    className: "py-12 px-6 bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 rounded-2xl text-center space-y-2.5",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-2xl bg-[#143316] text-[#ffd54f] flex items-center justify-center mx-auto border border-[#ffd54f]/30", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-6 h-6" }) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-extrabold text-amber-950 dark:text-amber-200", children: t.crdt_modal_locked_title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-amber-900 dark:text-amber-300/90 max-w-lg mx-auto leading-relaxed", children: t.crdt_modal_locked_desc })
                    ]
                  }
                ) : events.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    "data-testid": "crdt-conflict-empty",
                    className: "py-12 px-6 bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/10 dark:border-emerald-500/15 rounded-2xl text-center space-y-2.5",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-2xl bg-[#143316] text-[#ffd54f] flex items-center justify-center mx-auto border border-[#ffd54f]/30", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-6 h-6" }) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-extrabold text-slate-900 dark:text-slate-100", children: t.crdt_modal_empty_title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed", children: t.crdt_modal_empty_desc })
                    ]
                  }
                ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border border-emerald-900/15 dark:border-emerald-500/20 rounded-xl overflow-hidden bg-white dark:bg-[#0d1610]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "table",
                  {
                    "data-testid": "crdt-conflict-table",
                    className: "w-full text-left border-collapse min-w-[780px]",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-[#f4f7f4] dark:bg-[#16261b] border-b border-emerald-900/15 dark:border-emerald-500/20 text-[11px] font-mono font-bold uppercase text-slate-600 dark:text-slate-300", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-3 px-3.5", children: t.crdt_modal_col_date_contract }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-3 px-3.5", children: t.crdt_modal_col_local_vs_remote }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-3 px-3.5", children: t.crdt_modal_col_winner }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-3 px-3.5", children: t.crdt_modal_col_reason }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-3 px-3.5 text-right", children: t.crdt_modal_col_actions })
                      ] }) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-emerald-900/10 dark:divide-emerald-500/15 text-xs", children: events.map((ev) => {
                        const topic = contractTopicMap.get(ev.contractId) || ev.contractTopic || ev.contractId;
                        const formattedTime = formatTimestampDisplay(ev.timestamp);
                        const isOverridden = ev.manualOverride === true || ev.ruleCode === "MANUAL_OVERRIDE";
                        const overrideTime = ev.manualOverrideAt ? formatTimestampDisplay(ev.manualOverrideAt) : "";
                        const isRowRestoring = restoringId === ev.id;
                        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "tr",
                          {
                            className: "hover:bg-[#f4f7f4]/60 dark:hover:bg-[#16261b]/70 transition-colors align-top",
                            children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "py-3 px-3.5 space-y-1", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums", children: formatDateDisplay(ev.date) }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-semibold text-[#143316] dark:text-[#ffd54f] break-words max-w-[190px]", children: topic }),
                                formattedTime && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums", children: formattedTime })
                              ] }),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "py-3 px-3.5 space-y-1.5", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 min-w-[74px]", children: [
                                    t.crdt_modal_device_a,
                                    ":"
                                  ] }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    "span",
                                    {
                                      className: `inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-bold ${getStatusBadgeClasses(
                                        ev.localStatus
                                      )}`,
                                      children: getLocalizedStatusLabel(ev.localStatus)
                                    }
                                  ),
                                  ev.localDetail && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[160px]", children: ev.localDetail })
                                ] }),
                                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 min-w-[74px]", children: [
                                    t.crdt_modal_device_b,
                                    ":"
                                  ] }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    "span",
                                    {
                                      className: `inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-bold ${getStatusBadgeClasses(
                                        ev.remoteStatus
                                      )}`,
                                      children: getLocalizedStatusLabel(ev.remoteStatus)
                                    }
                                  ),
                                  ev.remoteDetail && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[160px]", children: ev.remoteDetail })
                                ] })
                              ] }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-3 px-3.5 whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "span",
                                {
                                  className: `inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-mono font-extrabold ${getStatusBadgeClasses(
                                    ev.winningStatus
                                  )}`,
                                  children: getLocalizedStatusLabel(ev.winningStatus)
                                }
                              ) }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-3 px-3.5 text-slate-700 dark:text-slate-300 font-mono text-[11px] leading-relaxed max-w-[240px]", children: isOverridden ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                  "span",
                                  {
                                    "data-testid": `crdt-manual-override-badge-${ev.id}`,
                                    className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold text-[10px]",
                                    children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: ev.reason || t.crdt_manual_override_reason })
                                    ]
                                  }
                                ),
                                overrideTime && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums", children: overrideTime })
                              ] }) : ev.reason }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-3 px-3.5 text-right whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "button",
                                {
                                  type: "button",
                                  disabled: restoringId !== null,
                                  "data-testid": `crdt-restore-local-btn-${ev.id}`,
                                  onClick: () => void handleRestoreLocal(ev),
                                  className: "min-h-[40px] px-3 py-1.5 bg-[#f4f7f4] dark:bg-[#18261c] hover:bg-[#1e4620] hover:text-[#ffd54f] border border-emerald-900/20 dark:border-emerald-500/25 text-[#143316] dark:text-emerald-200 rounded-xl text-[11px] font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                                  children: [
                                    isRowRestoring ? /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3.5 h-3.5 animate-spin shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5 shrink-0" }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isRowRestoring ? t.crdt_restoring_btn : t.crdt_restore_local_btn })
                                  ]
                                }
                              ) })
                            ]
                          },
                          ev.id
                        );
                      }) })
                    ]
                  }
                ) }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-3.5 bg-[#f4f7f4] dark:bg-[#0d1610] border-t border-emerald-900/15 dark:border-emerald-500/20 flex flex-wrap items-center justify-between gap-2.5 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      "data-testid": "crdt-export-json-btn",
                      disabled: isE2eeLocked || events.length === 0,
                      onClick: handleExportJson,
                      className: "min-h-[48px] px-4 py-2 bg-[#1e4620] hover:bg-[#143316] dark:bg-[#255928] dark:hover:bg-[#1e4620] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-colors",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5 text-[#ffd54f] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.crdt_modal_export_btn })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      "data-testid": "crdt-clear-history-btn",
                      disabled: isE2eeLocked || events.length === 0,
                      onClick: handleClear,
                      className: "min-h-[48px] px-4 py-2 bg-white dark:bg-[#18261c] hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5 shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.crdt_modal_clear_btn })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    className: "min-h-[48px] px-5 py-2 bg-white dark:bg-[#18261c] hover:bg-slate-100 dark:hover:bg-[#1f3325] border border-emerald-900/15 dark:border-emerald-500/25 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors",
                    children: t.act_btn_close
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
  CrdtConflictLogModal as default
};
