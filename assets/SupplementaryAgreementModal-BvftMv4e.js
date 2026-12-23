import { Z as React, r as reactExports, z as getOffsetDateString, _ as resolveEffectiveContract, $ as normalizeContractCadence, a0 as resolveContractAnchorDate, a1 as ContractType, a2 as hasL1PinConfigured, a3 as getL2TargetTotal, a4 as normalizeDateStr, a5 as normalizeL1Pin, a6 as isValidL1PinFormat, a7 as ContractCategory, a8 as formatContractCadenceLabel, a9 as buildContractMetricSchema, aa as formatMetricSchemaSummary, i as reactDomExports, j as jsxRuntimeExports, ab as ScrollText, X, ac as Repeat, C as Check, ad as validateOptionalEmail, ae as L1_PIN_MAX_LENGTH, af as Plus, V as Trash2, T as TriangleAlert, ag as createSaltedL1PinCredentials, ah as computeAmendmentHash, ai as syncContractAmendment, N as isAuthError } from "./index-CCZG0LxD.js";
function getContractSphere(c) {
  var _a;
  if (c.category === ContractCategory.Mental || ((_a = c.metric_schema) == null ? void 0 : _a.category) === ContractCategory.Mental) {
    return "mental";
  }
  return "physical";
}
function getContractCategoryEnum(c) {
  return getContractSphere(c) === "mental" ? ContractCategory.Mental : ContractCategory.Physical;
}
function normalizeSchemaForComparison(schema) {
  if (!schema) return "";
  const level = schema.level || "L0";
  const l2Mode = level === "L2" ? schema.l2_mode || "strict" : void 0;
  const exercises = (schema.exercises || []).map((ex) => ({
    name: (ex.name || "").trim(),
    target_sets: Math.max(1, Number(ex.target_sets) || 1),
    min_reps_per_set: Math.max(1, Number(ex.min_reps_per_set) || 1),
    target_total_reps: ex.target_total_reps ? Number(ex.target_total_reps) : void 0
  }));
  return JSON.stringify({
    level,
    l2Mode,
    pinVerifier: level === "L1" ? schema.pinHash && schema.pinSalt ? `${schema.pinSalt}:${schema.pinHash}` : (schema.pinCode || "").trim() : void 0,
    target_total_reps: level === "L2" && l2Mode === "hybrid" ? getL2TargetTotal(schema) : void 0,
    exercises: level === "L2" ? exercises : []
  });
}
const SupplementaryAgreementModal = React.memo(
  function SupplementaryAgreementModal2({
    contract,
    dbId,
    t,
    onAddContractAmendment,
    onSaved,
    onClose
  }) {
    var _a, _b;
    const initialTodayStrRef = reactExports.useRef(getOffsetDateString());
    const initialContractRef = reactExports.useRef(contract);
    const initialResolvedRef = reactExports.useRef(
      resolveEffectiveContract(contract, initialTodayStrRef.current)
    );
    const activeSnapshot = initialResolvedRef.current;
    const activeSchema = activeSnapshot.metric_schema;
    const baseActiveCadence = normalizeContractCadence(activeSnapshot.cadence);
    const baseActiveAnchorDate = resolveContractAnchorDate(activeSnapshot) || initialTodayStrRef.current;
    const fallbackExName = ((_b = (_a = activeSchema == null ? void 0 : activeSchema.exercises) == null ? void 0 : _a[0]) == null ? void 0 : _b.name) || (activeSchema == null ? void 0 : activeSchema.exercise_type) || activeSnapshot.topic || t.na_default_ex;
    const [amendmentDate, setAmendmentDate] = reactExports.useState(() => initialTodayStrRef.current);
    const [amendmentEffectiveDate, setAmendmentEffectiveDate] = reactExports.useState(
      () => initialTodayStrRef.current
    );
    const [amendmentTitle, setAmendmentTitle] = reactExports.useState("");
    const [amendmentNewTitle, setAmendmentNewTitle] = reactExports.useState(
      () => activeSnapshot.title || activeSnapshot.topic || ""
    );
    const [amendmentCategory, setAmendmentCategory] = reactExports.useState(
      () => getContractCategoryEnum(activeSnapshot)
    );
    const [amendmentType, setAmendmentType] = reactExports.useState(
      () => activeSnapshot.type === ContractType.Fundamental ? ContractType.Fundamental : ContractType.Experimental
    );
    const [amendmentCadence, setAmendmentCadence] = reactExports.useState(
      () => baseActiveCadence
    );
    const [amendmentAnchorDate, setAmendmentAnchorDate] = reactExports.useState(
      () => baseActiveAnchorDate
    );
    const hasCustomAnchorRef = reactExports.useRef(false);
    const [amendmentNewManifest, setAmendmentNewManifest] = reactExports.useState(
      () => (activeSchema == null ? void 0 : activeSchema.manifest) || ""
    );
    const [amendmentNewWitness, setAmendmentNewWitness] = reactExports.useState(
      () => activeSnapshot.observer_email || ""
    );
    const [amendmentChangesText, setAmendmentChangesText] = reactExports.useState("");
    const [amendmentLevel, setAmendmentLevel] = reactExports.useState(
      () => (activeSchema == null ? void 0 : activeSchema.level) === "L1" || (activeSchema == null ? void 0 : activeSchema.level) === "L2" ? activeSchema.level : "L0"
    );
    const activeHasL1Pin = (activeSchema == null ? void 0 : activeSchema.level) === "L1" && hasL1PinConfigured(activeSchema);
    const [amendmentPinCode, setAmendmentPinCode] = reactExports.useState("");
    const [amendmentL2Mode, setAmendmentL2Mode] = reactExports.useState(
      () => (activeSchema == null ? void 0 : activeSchema.l2_mode) === "hybrid" ? "hybrid" : "strict"
    );
    const [amendmentExercises, setAmendmentExercises] = reactExports.useState(() => {
      if ((activeSchema == null ? void 0 : activeSchema.exercises) && activeSchema.exercises.length > 0) {
        return activeSchema.exercises.map((ex, idx) => ({
          id: ex.id || `ex-${idx + 1}`,
          name: ex.name || fallbackExName,
          target_sets: Math.max(1, Number(ex.target_sets) || 1),
          min_reps_per_set: Math.max(1, Number(ex.min_reps_per_set) || 1)
        }));
      }
      return [
        {
          id: "ex-1",
          name: fallbackExName,
          target_sets: Math.max(1, Number(activeSchema == null ? void 0 : activeSchema.target_sets) || 3),
          min_reps_per_set: Math.max(1, Number(activeSchema == null ? void 0 : activeSchema.min_reps_per_set) || 10)
        }
      ];
    });
    const [amendmentHybridExercises, setAmendmentHybridExercises] = reactExports.useState(() => {
      if ((activeSchema == null ? void 0 : activeSchema.exercises) && activeSchema.exercises.length > 0) {
        return activeSchema.exercises.map((ex, idx) => ({
          id: ex.id || `hybrid-ex-${idx + 1}`,
          name: (ex.name || "").trim() || fallbackExName
        }));
      }
      return [{ id: "hybrid-ex-1", name: fallbackExName }];
    });
    const [amendmentHybridTargetTotal, setAmendmentHybridTargetTotal] = reactExports.useState(() => {
      const schemaTotal = getL2TargetTotal(activeSchema);
      if (schemaTotal > 0) return schemaTotal;
      if ((activeSchema == null ? void 0 : activeSchema.exercises) && activeSchema.exercises.length > 0) {
        const sum = activeSchema.exercises.reduce(
          (acc, ex) => acc + Math.max(1, Number(ex.target_sets) || 1) * Math.max(1, Number(ex.min_reps_per_set) || 1),
          0
        );
        if (sum > 0) return sum;
      }
      return 50;
    });
    const [amendmentError, setAmendmentError] = reactExports.useState(null);
    const [amendmentSubmitting, setAmendmentSubmitting] = reactExports.useState(false);
    const todayDateStr = initialTodayStrRef.current;
    const baseContract = initialContractRef.current;
    reactExports.useEffect(() => {
      const handleKeyDown = (e) => {
        if (e.key === "Escape" && !amendmentSubmitting) {
          onClose();
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose, amendmentSubmitting]);
    const amendmentMinDate = reactExports.useMemo(() => {
      if (!baseContract.created_at) return void 0;
      const norm = normalizeDateStr(baseContract.created_at.slice(0, 10));
      return /^\d{4}-\d{2}-\d{2}$/.test(norm) ? norm : void 0;
    }, [baseContract.created_at]);
    const handleSelectCadence = (nextCadence) => {
      setAmendmentCadence(nextCadence);
      if (!hasCustomAnchorRef.current) {
        if (nextCadence !== baseActiveCadence) {
          const eff = normalizeDateStr(amendmentEffectiveDate || todayDateStr);
          setAmendmentAnchorDate(/^\d{4}-\d{2}-\d{2}$/.test(eff) ? eff : todayDateStr);
        } else {
          setAmendmentAnchorDate(baseActiveAnchorDate);
        }
      }
      if (amendmentError) setAmendmentError(null);
    };
    const addAmendmentExercise = () => {
      setAmendmentExercises((prev) => [
        ...prev,
        { id: `ex-${Date.now()}`, name: "", target_sets: 3, min_reps_per_set: 10 }
      ]);
    };
    const removeAmendmentExercise = (id) => {
      setAmendmentExercises((prev) => prev.length <= 1 ? prev : prev.filter((e) => e.id !== id));
    };
    const updateAmendmentExercise = (id, field, value) => {
      setAmendmentExercises((prev) => prev.map((e) => e.id === id ? { ...e, [field]: value } : e));
    };
    const addAmendmentHybridExercise = () => {
      setAmendmentHybridExercises((prev) => [
        ...prev,
        { id: `hybrid-ex-${Date.now()}`, name: "" }
      ]);
    };
    const removeAmendmentHybridExercise = (id) => {
      setAmendmentHybridExercises((prev) => prev.length <= 1 ? prev : prev.filter((e) => e.id !== id));
    };
    const updateAmendmentHybridExercise = (id, name) => {
      setAmendmentHybridExercises((prev) => prev.map((e) => e.id === id ? { ...e, name } : e));
    };
    const isAmendmentSchemaValid = reactExports.useMemo(() => {
      if (amendmentLevel === "L1") {
        const trimmedPin = normalizeL1Pin(amendmentPinCode);
        if (amendmentPinCode.trim().length > 0) {
          return isValidL1PinFormat(trimmedPin);
        }
        return activeHasL1Pin;
      }
      if (amendmentLevel === "L2") {
        if (amendmentL2Mode === "hybrid") {
          return amendmentHybridExercises.length > 0 && amendmentHybridExercises.every((ex) => ex.name.trim().length > 0) && Number(amendmentHybridTargetTotal) >= 1;
        }
        return amendmentExercises.length > 0 && amendmentExercises.every(
          (ex) => ex.name.trim().length > 0 && ex.target_sets >= 1 && ex.min_reps_per_set >= 1
        );
      }
      return true;
    }, [
      amendmentLevel,
      amendmentPinCode,
      activeHasL1Pin,
      amendmentL2Mode,
      amendmentHybridExercises,
      amendmentHybridTargetTotal,
      amendmentExercises
    ]);
    const liveDiffPreview = reactExports.useMemo(() => {
      const rows = [];
      const baseTitle = (activeSnapshot.title || activeSnapshot.topic || "").trim();
      const nextTitle = amendmentNewTitle.trim();
      if (nextTitle && nextTitle !== baseTitle) {
        rows.push({
          key: "title",
          label: t.act_cmp_title_label,
          before: baseTitle || "—",
          after: nextTitle
        });
      }
      const baseCategory = getContractCategoryEnum(activeSnapshot);
      if (amendmentCategory !== baseCategory) {
        rows.push({
          key: "sphere",
          label: t.act_cmp_sphere_label,
          before: baseCategory === ContractCategory.Mental ? `🧠 ${t.dash_sphere_mental}` : `💪 ${t.dash_sphere_physical}`,
          after: amendmentCategory === ContractCategory.Mental ? `🧠 ${t.dash_sphere_mental}` : `💪 ${t.dash_sphere_physical}`
        });
      }
      const baseType = activeSnapshot.type === ContractType.Fundamental ? ContractType.Fundamental : ContractType.Experimental;
      if (amendmentType !== baseType) {
        rows.push({
          key: "type",
          label: t.act_cmp_type_label,
          before: baseType === ContractType.Fundamental ? t.dash_type_fundamental : t.dash_type_exp_full,
          after: amendmentType === ContractType.Fundamental ? t.dash_type_fundamental : t.dash_type_exp_full
        });
      }
      const normAnchor = normalizeDateStr(amendmentAnchorDate || amendmentEffectiveDate || todayDateStr);
      if (amendmentCadence !== baseActiveCadence || normAnchor !== baseActiveAnchorDate) {
        rows.push({
          key: "cadence",
          label: t.act_cmp_cadence_label,
          before: `${formatContractCadenceLabel(baseActiveCadence, t)} (${baseActiveAnchorDate})`,
          after: `${formatContractCadenceLabel(amendmentCadence, t)} (${normAnchor || baseActiveAnchorDate})`
        });
      }
      const cleanManifest = amendmentNewManifest.trim();
      const baseManifest = ((activeSchema == null ? void 0 : activeSchema.manifest) || "").trim();
      const cleanNewTitle = nextTitle || activeSnapshot.topic;
      const enteredPin = normalizeL1Pin(amendmentPinCode);
      const pinChanged = amendmentLevel === "L1" && isValidL1PinFormat(enteredPin);
      const previewSchema = buildContractMetricSchema({
        category: amendmentCategory,
        level: amendmentLevel,
        manifest: cleanManifest || baseManifest,
        ...amendmentLevel === "L1" ? pinChanged ? { pinCode: enteredPin } : (activeSchema == null ? void 0 : activeSchema.pinHash) && (activeSchema == null ? void 0 : activeSchema.pinSalt) ? { pinHash: activeSchema.pinHash, pinSalt: activeSchema.pinSalt } : (activeSchema == null ? void 0 : activeSchema.pinCode) ? { pinCode: activeSchema.pinCode } : {} : {},
        l2Mode: amendmentL2Mode,
        hybridExercises: amendmentHybridExercises,
        hybridTargetTotal: amendmentHybridTargetTotal,
        exercises: amendmentExercises,
        fallbackTopic: cleanNewTitle
      });
      const schemaChanged = normalizeSchemaForComparison(previewSchema) !== normalizeSchemaForComparison(activeSchema);
      if (schemaChanged || pinChanged) {
        const beforeText = formatMetricSchemaSummary(activeSchema, t) || "—";
        const afterBase = formatMetricSchemaSummary(previewSchema, t) || "—";
        rows.push({
          key: "schema",
          label: t.act_cmp_l2_label,
          before: beforeText,
          after: pinChanged ? `${afterBase} · ${t.dash_amendment_pin_updated}` : afterBase
        });
      }
      if (cleanManifest !== baseManifest) {
        rows.push({
          key: "manifest",
          label: t.act_cmp_manifest_label,
          before: baseManifest ? `«${baseManifest}»` : t.act_default_manifest,
          after: cleanManifest ? `«${cleanManifest}»` : t.act_default_manifest
        });
      }
      const cleanWitness = amendmentNewWitness.trim();
      const baseWitness = (activeSnapshot.observer_email || "").trim();
      if (cleanWitness !== baseWitness) {
        rows.push({
          key: "witness",
          label: t.act_cmp_witness_label,
          before: baseWitness || t.act_no_observer,
          after: cleanWitness || t.act_no_observer
        });
      }
      return rows;
    }, [
      activeSnapshot,
      activeSchema,
      baseActiveCadence,
      baseActiveAnchorDate,
      amendmentNewTitle,
      amendmentCategory,
      amendmentType,
      amendmentCadence,
      amendmentAnchorDate,
      amendmentEffectiveDate,
      amendmentNewManifest,
      amendmentNewWitness,
      amendmentLevel,
      amendmentPinCode,
      amendmentL2Mode,
      amendmentHybridExercises,
      amendmentHybridTargetTotal,
      amendmentExercises,
      todayDateStr,
      t
    ]);
    const handleInputKeyDown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const handleTextareaKeyDown = (e) => {
      if (e.key === "Enter") {
        e.stopPropagation();
      }
    };
    const handleSignAndSubmit = async () => {
      var _a2;
      if (amendmentSubmitting) return;
      const cleanChanges = amendmentChangesText.trim();
      if (!cleanChanges) {
        setAmendmentError(t.dash_amendment_err_empty);
        return;
      }
      const witnessValidation = validateOptionalEmail(amendmentNewWitness);
      if (!witnessValidation.valid) {
        setAmendmentError(t.observer_email_invalid_err);
        return;
      }
      if (!isAmendmentSchemaValid) {
        setAmendmentError(
          amendmentLevel === "L1" ? t.na_pin_input_label : t.na_step2_title
        );
        return;
      }
      const currentTodayStr = getOffsetDateString();
      const normDate = normalizeDateStr(amendmentDate || currentTodayStr);
      const normEffectiveDate = normalizeDateStr(amendmentEffectiveDate || normDate);
      const normAnchorDate = normalizeDateStr(amendmentAnchorDate || normEffectiveDate);
      const createdDate = baseContract.created_at ? normalizeDateStr(baseContract.created_at.slice(0, 10)) : "";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(normDate) || normDate > currentTodayStr || createdDate && /^\d{4}-\d{2}-\d{2}$/.test(createdDate) && normDate < createdDate) {
        setAmendmentError(t.dash_amendment_err_date);
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(normEffectiveDate) || createdDate && /^\d{4}-\d{2}-\d{2}$/.test(createdDate) && normEffectiveDate < createdDate) {
        setAmendmentError(t.dash_amendment_err_date);
        return;
      }
      if (normEffectiveDate < currentTodayStr) {
        setAmendmentError(t.dash_amendment_err_effective_past);
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(normAnchorDate)) {
        setAmendmentError(t.dash_amendment_err_date);
        return;
      }
      const baseActiveTitle = (activeSnapshot.title || activeSnapshot.topic || "").trim();
      const baseActiveCategory = getContractCategoryEnum(activeSnapshot);
      const baseActiveType = activeSnapshot.type === ContractType.Fundamental ? ContractType.Fundamental : ContractType.Experimental;
      const baseActiveManifest = (((_a2 = activeSnapshot.metric_schema) == null ? void 0 : _a2.manifest) || "").trim();
      const baseActiveWitness = (activeSnapshot.observer_email || "").trim();
      const cleanNewTitle = amendmentNewTitle.trim();
      const cleanNewManifest = amendmentNewManifest.trim();
      const cleanNewWitness = amendmentNewWitness.trim();
      const changedTitle = cleanNewTitle.length > 0 && cleanNewTitle !== baseActiveTitle ? cleanNewTitle : void 0;
      const changedCategory = amendmentCategory !== baseActiveCategory ? amendmentCategory : void 0;
      const changedType = amendmentType !== baseActiveType ? amendmentType : void 0;
      const changedCadence = amendmentCadence !== baseActiveCadence ? amendmentCadence : void 0;
      const changedAnchorDate = normAnchorDate !== baseActiveAnchorDate || changedCadence !== void 0 ? normAnchorDate : void 0;
      const changedManifest = cleanNewManifest !== baseActiveManifest ? cleanNewManifest : void 0;
      const changedWitness = cleanNewWitness !== baseActiveWitness ? cleanNewWitness : void 0;
      const enteredNewPin = normalizeL1Pin(amendmentPinCode);
      let l1PinParams = {};
      if (amendmentLevel === "L1") {
        if (isValidL1PinFormat(enteredNewPin)) {
          l1PinParams = await createSaltedL1PinCredentials(enteredNewPin);
        } else if ((activeSchema == null ? void 0 : activeSchema.pinHash) && (activeSchema == null ? void 0 : activeSchema.pinSalt)) {
          l1PinParams = {
            pinHash: activeSchema.pinHash,
            pinSalt: activeSchema.pinSalt
          };
        } else if (activeSchema == null ? void 0 : activeSchema.pinCode) {
          l1PinParams = { pinCode: activeSchema.pinCode };
        }
      }
      const candidateSchema = buildContractMetricSchema({
        category: amendmentCategory,
        level: amendmentLevel,
        manifest: cleanNewManifest || baseActiveManifest,
        ...l1PinParams,
        l2Mode: amendmentL2Mode,
        hybridExercises: amendmentHybridExercises,
        hybridTargetTotal: amendmentHybridTargetTotal,
        exercises: amendmentExercises,
        fallbackTopic: cleanNewTitle || activeSnapshot.topic
      });
      const schemaChanged = normalizeSchemaForComparison(candidateSchema) !== normalizeSchemaForComparison(activeSnapshot.metric_schema);
      const previousValues = {};
      const newValues = {};
      if (changedTitle !== void 0) {
        previousValues.title = baseActiveTitle;
        newValues.title = changedTitle;
      }
      if (changedCategory !== void 0) {
        previousValues.category = baseActiveCategory;
        newValues.category = changedCategory;
      }
      if (changedType !== void 0) {
        previousValues.type = baseActiveType;
        newValues.type = changedType;
      }
      if (changedCadence !== void 0) {
        previousValues.cadence = baseActiveCadence;
        newValues.cadence = changedCadence;
      }
      if (changedAnchorDate !== void 0) {
        previousValues.anchorDate = baseActiveAnchorDate;
        newValues.anchorDate = changedAnchorDate;
      }
      if (changedManifest !== void 0) {
        previousValues.manifest = baseActiveManifest;
        newValues.manifest = changedManifest;
      }
      if (changedWitness !== void 0) {
        previousValues.witness = baseActiveWitness;
        newValues.witness = changedWitness;
      }
      if (schemaChanged) {
        previousValues.metricSchema = activeSnapshot.metric_schema;
        newValues.metricSchema = candidateSchema;
      }
      const hasSnapshotDiff = Object.keys(newValues).length > 0;
      setAmendmentSubmitting(true);
      setAmendmentError(null);
      try {
        const cleanTitle = amendmentTitle.trim();
        let savedAmendment = null;
        if (onAddContractAmendment) {
          savedAmendment = await onAddContractAmendment(baseContract.contract_id, {
            date: normDate,
            effectiveDate: normEffectiveDate,
            ...cleanTitle ? { title: cleanTitle } : {},
            changesText: cleanChanges,
            ...hasSnapshotDiff ? { previousValues, newValues } : {}
          });
        } else {
          const amendmentHash = await computeAmendmentHash(
            baseContract.contract_id,
            normDate,
            normEffectiveDate,
            cleanChanges
          );
          savedAmendment = {
            id: `AMD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
            date: normDate,
            effectiveDate: normEffectiveDate,
            ...cleanTitle ? { title: cleanTitle } : {},
            changesText: cleanChanges,
            ...hasSnapshotDiff ? { previousValues, newValues } : {},
            amendmentHash,
            created_at: (/* @__PURE__ */ new Date()).toISOString()
          };
          await syncContractAmendment(
            dbId,
            baseContract.contract_id,
            savedAmendment,
            baseContract
          );
        }
        if (savedAmendment) {
          onSaved(baseContract.contract_id, savedAmendment);
        } else {
          onClose();
        }
      } catch (err) {
        console.error("Failed to sign contract amendment:", err);
        if ((err == null ? void 0 : err.message) === "INVALID_AMENDMENT_DATE") {
          setAmendmentError(t.dash_amendment_err_date);
        } else if (isAuthError(err)) {
          window.dispatchEvent(new CustomEvent("atlas_auth_expired"));
          setAmendmentError(t.dash_friction_err_auth);
        } else {
          setAmendmentError((err == null ? void 0 : err.message) || t.dash_friction_err_save);
        }
      } finally {
        setAmendmentSubmitting(false);
      }
    };
    if (typeof document === "undefined") return null;
    const displayContractName = activeSnapshot.title || activeSnapshot.topic || baseContract.contract_id;
    return reactDomExports.createPortal(
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "amendment-modal-title",
          onClick: (e) => e.stopPropagation(),
          onMouseDown: (e) => e.stopPropagation(),
          className: "fixed inset-0 z-[9993] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4",
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              onClick: (e) => e.stopPropagation(),
              onMouseDown: (e) => e.stopPropagation(),
              className: "bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 rounded-2xl p-5 sm:p-7 max-w-2xl w-full max-h-[90dvh] overflow-y-auto shadow-2xl space-y-4 transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[#1e4620] text-[#ffd54f] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ScrollText, { className: "w-5 h-5" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "h3",
                        {
                          id: "amendment-modal-title",
                          className: "font-extrabold text-slate-900 dark:text-slate-100 text-base break-words",
                          children: t.dash_amendment_modal_title
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-600 dark:text-slate-400 mt-0.5 break-words", children: displayContractName })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      disabled: amendmentSubmitting,
                      onClick: onClose,
                      "aria-label": t.act_btn_close,
                      className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#f4f7f4] dark:hover:bg-[#0d1610] transition-colors cursor-pointer shrink-0 disabled:opacity-40",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-xl bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/10 dark:border-emerald-500/15 text-xs font-mono text-slate-700 dark:text-slate-300 space-y-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-slate-800 dark:text-slate-200", children: t.dash_amendment_modal_subtitle }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-[#1e4620] dark:text-[#ffd54f] font-bold", children: t.dash_amendment_hash_badge })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "form",
                  {
                    onSubmit: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                    className: "space-y-4",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1.5", children: t.dash_amendment_date_label }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "input",
                            {
                              type: "date",
                              required: true,
                              min: amendmentMinDate,
                              max: todayDateStr,
                              value: amendmentDate,
                              onKeyDown: handleInputKeyDown,
                              onChange: (e) => {
                                setAmendmentDate(e.target.value);
                                if (amendmentError) setAmendmentError(null);
                              },
                              className: "w-full min-h-[44px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl text-base sm:text-xs font-mono focus:outline-none"
                            }
                          )
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1.5", children: t.dash_amendment_effective_date_label }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "input",
                            {
                              type: "date",
                              required: true,
                              min: todayDateStr,
                              value: amendmentEffectiveDate,
                              onKeyDown: handleInputKeyDown,
                              onChange: (e) => {
                                const nextEff = e.target.value;
                                setAmendmentEffectiveDate(nextEff);
                                const normEff = normalizeDateStr(nextEff);
                                if (!hasCustomAnchorRef.current && amendmentCadence !== baseActiveCadence && /^\d{4}-\d{2}-\d{2}$/.test(normEff)) {
                                  setAmendmentAnchorDate(normEff);
                                }
                                if (amendmentError) setAmendmentError(null);
                              },
                              className: "w-full min-h-[44px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl text-base sm:text-xs font-mono focus:outline-none"
                            }
                          )
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1.5", children: t.dash_amendment_title_label }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "text",
                            value: amendmentTitle,
                            onKeyDown: handleInputKeyDown,
                            onChange: (e) => setAmendmentTitle(e.target.value),
                            placeholder: t.dash_amendment_title_placeholder,
                            className: "w-full min-h-[44px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl text-base sm:text-xs font-medium focus:outline-none"
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 rounded-2xl space-y-3.5 min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-mono uppercase tracking-wider text-[#1e4620] dark:text-[#ffd54f] font-bold", children: t.dash_amendment_sections_header }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase mb-1", children: t.dash_amendment_sphere_label }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "button",
                                {
                                  type: "button",
                                  onClick: () => {
                                    setAmendmentCategory(ContractCategory.Mental);
                                    if (amendmentError) setAmendmentError(null);
                                  },
                                  className: `min-h-[42px] px-2.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${amendmentCategory === ContractCategory.Mental ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f] shadow-sm" : "bg-white dark:bg-[#132016] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:border-[#1e4620]/40 dark:hover:border-emerald-500/40"}`,
                                  children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "🧠" }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.dash_sphere_mental })
                                  ]
                                }
                              ),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "button",
                                {
                                  type: "button",
                                  onClick: () => {
                                    setAmendmentCategory(ContractCategory.Physical);
                                    if (amendmentError) setAmendmentError(null);
                                  },
                                  className: `min-h-[42px] px-2.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${amendmentCategory === ContractCategory.Physical ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f] shadow-sm" : "bg-white dark:bg-[#132016] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:border-[#1e4620]/40 dark:hover:border-emerald-500/40"}`,
                                  children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "💪" }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.dash_sphere_physical })
                                  ]
                                }
                              )
                            ] })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase mb-1", children: t.dash_amendment_type_label }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "button",
                                {
                                  type: "button",
                                  onClick: () => {
                                    setAmendmentType(ContractType.Experimental);
                                    if (amendmentError) setAmendmentError(null);
                                  },
                                  className: `min-h-[42px] px-2.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${amendmentType === ContractType.Experimental ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f] shadow-sm" : "bg-white dark:bg-[#132016] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:border-[#1e4620]/40 dark:hover:border-emerald-500/40"}`,
                                  children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.dash_type_exp_short })
                                }
                              ),
                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "button",
                                {
                                  type: "button",
                                  onClick: () => {
                                    setAmendmentType(ContractType.Fundamental);
                                    if (amendmentError) setAmendmentError(null);
                                  },
                                  className: `min-h-[42px] px-2.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${amendmentType === ContractType.Fundamental ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f] shadow-sm" : "bg-white dark:bg-[#132016] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:border-[#1e4620]/40 dark:hover:border-emerald-500/40"}`,
                                  children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.dash_type_fundamental })
                                }
                              )
                            ] })
                          ] })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5 pt-1 border-t border-emerald-900/10 dark:border-emerald-500/15", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase", children: t.dash_amendment_cadence_label }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [
                            {
                              value: "daily",
                              label: t.cadence_daily,
                              desc: t.cadence_daily_desc
                            },
                            {
                              value: "every_2_days",
                              label: t.cadence_every_2_days,
                              desc: t.cadence_every_2_days_desc
                            },
                            {
                              value: "every_4_days",
                              label: t.cadence_every_4_days,
                              desc: t.cadence_every_4_days_desc
                            },
                            {
                              value: "weekly",
                              label: t.cadence_weekly,
                              desc: t.cadence_weekly_desc
                            }
                          ].map((opt) => {
                            const isSelected = amendmentCadence === opt.value;
                            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                              "button",
                              {
                                type: "button",
                                "data-testid": `amendment-cadence-option-${opt.value}`,
                                onClick: () => handleSelectCadence(opt.value),
                                className: `min-h-[48px] p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${isSelected ? "bg-[#edf4ed] dark:bg-emerald-950/60 border-[#1e4620] dark:border-emerald-500 ring-1 ring-[#1e4620]/25 dark:ring-emerald-500/30 text-slate-900 dark:text-slate-100 shadow-xs" : "bg-white dark:bg-[#132016] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:border-[#1e4620]/40 dark:hover:border-emerald-500/40"}`,
                                children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    "div",
                                    {
                                      className: `w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-[#1e4620] text-[#ffd54f]" : "bg-[#f4f7f4] dark:bg-[#0d1610] text-[#1e4620] dark:text-emerald-400"}`,
                                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Repeat, { className: "w-3.5 h-3.5" })
                                    }
                                  ),
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1 break-words", children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: opt.label }),
                                      isSelected && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-[#1e4620] dark:text-emerald-400 shrink-0" })
                                    ] }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-500 dark:text-slate-400 leading-snug break-words", children: opt.desc })
                                  ] })
                                ]
                              },
                              opt.value
                            );
                          }) }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 items-start pt-1", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase mb-1", children: t.dash_amendment_anchor_date_label }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "input",
                                {
                                  type: "date",
                                  min: amendmentMinDate,
                                  value: amendmentAnchorDate,
                                  "data-testid": "amendment-anchor-date-input",
                                  onKeyDown: handleInputKeyDown,
                                  onChange: (e) => {
                                    hasCustomAnchorRef.current = true;
                                    setAmendmentAnchorDate(e.target.value);
                                    if (amendmentError) setAmendmentError(null);
                                  },
                                  className: "w-full min-h-[42px] bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl text-base sm:text-xs font-mono focus:outline-none"
                                }
                              )
                            ] }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-relaxed sm:pt-5 break-words", children: t.dash_amendment_anchor_hint })
                          ] })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase mb-1", children: t.dash_amendment_new_title_label }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "input",
                              {
                                type: "text",
                                value: amendmentNewTitle,
                                onKeyDown: handleInputKeyDown,
                                onChange: (e) => setAmendmentNewTitle(e.target.value),
                                className: "w-full min-h-[42px] bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl text-base sm:text-xs font-medium focus:outline-none"
                              }
                            )
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase mb-1", children: t.dash_amendment_new_witness_label }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "input",
                              {
                                type: "email",
                                inputMode: "email",
                                "data-testid": "amendment-witness-email-input",
                                "aria-invalid": !validateOptionalEmail(amendmentNewWitness).valid,
                                value: amendmentNewWitness,
                                onKeyDown: handleInputKeyDown,
                                onChange: (e) => {
                                  setAmendmentNewWitness(e.target.value);
                                  if (amendmentError) setAmendmentError(null);
                                },
                                placeholder: t.act_no_observer,
                                className: `w-full min-h-[42px] bg-white dark:bg-[#132016] border text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl text-base sm:text-xs font-mono focus:outline-none ${!validateOptionalEmail(amendmentNewWitness).valid ? "border-rose-500 dark:border-rose-400 focus:border-rose-600" : "border-emerald-900/15 dark:border-emerald-500/20 focus:border-[#1e4620] dark:focus:border-[#ffd54f]"}`
                              }
                            ),
                            !validateOptionalEmail(amendmentNewWitness).valid && /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "p",
                              {
                                role: "alert",
                                "data-testid": "amendment-witness-email-error",
                                className: "text-[11px] text-rose-700 dark:text-rose-300 mt-1 font-mono font-semibold break-words",
                                children: t.observer_email_invalid_err
                              }
                            ),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-mono break-words", children: t.na_observer_hint })
                          ] })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase mb-1", children: t.dash_amendment_new_manifest_label }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "textarea",
                            {
                              rows: 2,
                              value: amendmentNewManifest,
                              onKeyDown: handleTextareaKeyDown,
                              onChange: (e) => setAmendmentNewManifest(e.target.value),
                              className: "w-full bg-white dark:bg-[#132016] border border-emerald-900/15 dark:border-emerald-500/20 focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl text-base sm:text-xs font-medium focus:outline-none resize-none leading-relaxed"
                            }
                          )
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 rounded-2xl space-y-4 min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono uppercase tracking-wider text-[#1e4620] dark:text-[#ffd54f] font-bold", children: t.dash_amendment_verify_section }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: ["L0", "L1", "L2"].map((lvl) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                            "button",
                            {
                              type: "button",
                              "data-testid": `amendment-level-option-${lvl}`,
                              onClick: () => {
                                setAmendmentLevel(lvl);
                                if (amendmentError) setAmendmentError(null);
                              },
                              className: `min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${amendmentLevel === lvl ? "bg-[#1e4620] border-[#1e4620] text-[#ffd54f] shadow-sm" : "bg-white dark:bg-[#132016] border-emerald-900/15 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 hover:border-[#1e4620]/40 dark:hover:border-emerald-500/40"}`,
                              children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: lvl }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline font-normal text-[11px] opacity-90", children: lvl === "L0" ? t.na_l0_title : lvl === "L1" ? t.na_l1_title : t.na_l2_mode_strict })
                              ]
                            },
                            lvl
                          )) })
                        ] }),
                        amendmentLevel === "L1" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white dark:bg-[#132016] border border-emerald-900/10 dark:border-emerald-500/15 rounded-xl p-3.5 space-y-2", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono font-bold text-slate-700 dark:text-slate-300", children: t.na_pin_input_label }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "input",
                            {
                              type: "password",
                              inputMode: "numeric",
                              pattern: "[0-9]{4,8}",
                              autoComplete: "one-time-code",
                              "data-lpignore": "true",
                              "data-1password-ignore": "true",
                              maxLength: L1_PIN_MAX_LENGTH,
                              value: amendmentPinCode,
                              onKeyDown: handleInputKeyDown,
                              onChange: (e) => setAmendmentPinCode(normalizeL1Pin(e.target.value)),
                              placeholder: "••••",
                              className: "w-44 min-h-[44px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/20 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl font-mono text-center tracking-widest text-base focus:outline-none"
                            }
                          ),
                          amendmentPinCode.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "p",
                            {
                              className: `text-[11px] font-mono ${amendmentPinCode.length < 4 ? "text-amber-700 dark:text-[#ffd54f]" : amendmentPinCode.length >= 6 ? "text-emerald-700 dark:text-emerald-400" : "text-slate-600 dark:text-slate-300"}`,
                              children: amendmentPinCode.length < 4 ? t.l1_pin_strength_need_more : amendmentPinCode.length >= 6 ? t.l1_pin_strength_strong : t.l1_pin_strength_basic
                            }
                          ),
                          activeHasL1Pin && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-mono text-slate-500 dark:text-slate-400", children: t.l1_pin_amend_keep_hint })
                        ] }),
                        amendmentLevel === "L2" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 pt-1 border-t border-emerald-900/10 dark:border-emerald-500/15", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase", children: t.na_l2_mode_label }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "button",
                                {
                                  type: "button",
                                  "data-testid": "amendment-l2-mode-strict",
                                  onClick: () => setAmendmentL2Mode("strict"),
                                  className: `min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${amendmentL2Mode === "strict" ? "bg-white dark:bg-[#132016] border-[#1e4620] dark:border-[#ffd54f] text-[#1e4620] dark:text-[#ffd54f] ring-1 ring-[#1e4620]/30 dark:ring-[#ffd54f]/30 shadow-xs" : "bg-white/60 dark:bg-[#132016]/60 border-emerald-900/10 dark:border-emerald-500/15 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#132016]"}`,
                                  children: [
                                    amendmentL2Mode === "strict" && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 shrink-0" }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.na_l2_mode_strict })
                                  ]
                                }
                              ),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "button",
                                {
                                  type: "button",
                                  "data-testid": "amendment-l2-mode-hybrid",
                                  onClick: () => setAmendmentL2Mode("hybrid"),
                                  className: `min-h-[44px] px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${amendmentL2Mode === "hybrid" ? "bg-white dark:bg-[#132016] border-[#1e4620] dark:border-[#ffd54f] text-[#1e4620] dark:text-[#ffd54f] ring-1 ring-[#1e4620]/30 dark:ring-[#ffd54f]/30 shadow-xs" : "bg-white/60 dark:bg-[#132016]/60 border-emerald-900/10 dark:border-emerald-500/15 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#132016]"}`,
                                  children: [
                                    amendmentL2Mode === "hybrid" && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 shrink-0" }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.na_l2_mode_hybrid })
                                  ]
                                }
                              )
                            ] })
                          ] }),
                          amendmentL2Mode === "hybrid" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 bg-white dark:bg-[#132016] p-3 rounded-xl border border-emerald-900/10 dark:border-emerald-500/15", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono font-bold text-[#1e4620] dark:text-[#ffd54f]", children: t.na_l2_hybrid_exercise_label }),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "button",
                                {
                                  type: "button",
                                  "data-testid": "amendment-add-hybrid-exercise-btn",
                                  onClick: addAmendmentHybridExercise,
                                  className: "min-h-[38px] inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[11px] font-mono font-bold text-white bg-[#1e4620] hover:bg-[#143316] rounded-lg transition-colors cursor-pointer",
                                  children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5 text-[#ffd54f]" }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.na_add_ex })
                                  ]
                                }
                              )
                            ] }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-start", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2 min-w-0 space-y-2", children: [
                                amendmentHybridExercises.map((ex, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-mono font-bold text-slate-500 dark:text-slate-400 w-5 shrink-0 tabular-nums", children: [
                                    "#",
                                    idx + 1
                                  ] }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    "input",
                                    {
                                      type: "text",
                                      required: true,
                                      list: "atlas-amendment-hybrid-exercise-presets",
                                      "data-testid": `amendment-hybrid-exercise-input-${idx}`,
                                      value: ex.name,
                                      onKeyDown: handleInputKeyDown,
                                      onChange: (e) => updateAmendmentHybridExercise(ex.id, e.target.value),
                                      placeholder: t.na_ex_placeholder,
                                      className: "flex-1 min-w-0 min-h-[42px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-lg text-base sm:text-xs font-medium focus:outline-none"
                                    }
                                  ),
                                  amendmentHybridExercises.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    "button",
                                    {
                                      type: "button",
                                      onClick: () => removeAmendmentHybridExercise(ex.id),
                                      "aria-label": t.na_cancel,
                                      className: "min-h-[42px] min-w-[42px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer shrink-0",
                                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                                    }
                                  )
                                ] }, ex.id)),
                                /* @__PURE__ */ jsxRuntimeExports.jsxs("datalist", { id: "atlas-amendment-hybrid-exercise-presets", children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: t.na_default_ex }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Віджимання" }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Присідання" }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Прес" }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Берпі" }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Push-ups" }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Squats" }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Burpees" })
                                ] })
                              ] }),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 uppercase mb-1", children: t.na_l2_hybrid_target_label }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "input",
                                  {
                                    type: "number",
                                    min: 1,
                                    max: 1e4,
                                    required: true,
                                    "data-testid": "amendment-hybrid-target-total-input",
                                    value: amendmentHybridTargetTotal,
                                    onKeyDown: handleInputKeyDown,
                                    onChange: (e) => setAmendmentHybridTargetTotal(
                                      Math.max(1, parseInt(e.target.value, 10) || 1)
                                    ),
                                    className: "w-full min-h-[42px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-3 py-2 rounded-lg text-base sm:text-sm font-mono font-bold text-center focus:outline-none tabular-nums"
                                  }
                                )
                              ] })
                            ] })
                          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono font-bold text-[#1e4620] dark:text-[#ffd54f]", children: t.na_l2_grid_title }),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "button",
                                {
                                  type: "button",
                                  onClick: addAmendmentExercise,
                                  className: "min-h-[38px] inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[11px] font-mono font-bold text-white bg-[#1e4620] hover:bg-[#143316] rounded-lg transition-colors cursor-pointer",
                                  children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5 text-[#ffd54f]" }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.na_add_ex })
                                  ]
                                }
                              )
                            ] }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: amendmentExercises.map((ex, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                              "div",
                              {
                                className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 bg-white dark:bg-[#132016] border border-emerald-900/10 dark:border-emerald-500/15 rounded-xl min-w-0",
                                children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-1 min-w-0", children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-mono font-bold text-slate-500 dark:text-slate-400 w-5 shrink-0 tabular-nums", children: [
                                      "#",
                                      idx + 1
                                    ] }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                                      "input",
                                      {
                                        type: "text",
                                        required: true,
                                        value: ex.name,
                                        onKeyDown: handleInputKeyDown,
                                        onChange: (e) => updateAmendmentExercise(ex.id, "name", e.target.value),
                                        placeholder: t.na_ex_placeholder,
                                        className: "flex-1 min-w-0 min-h-[40px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-2.5 py-1.5 rounded-lg text-base sm:text-xs font-medium focus:outline-none"
                                      }
                                    )
                                  ] }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between sm:justify-end gap-2 shrink-0", children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono text-slate-600 dark:text-slate-400", children: t.na_sets_short }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                                        "input",
                                        {
                                          type: "number",
                                          min: 1,
                                          max: 50,
                                          value: ex.target_sets,
                                          onKeyDown: handleInputKeyDown,
                                          onChange: (e) => updateAmendmentExercise(
                                            ex.id,
                                            "target_sets",
                                            Math.max(1, parseInt(e.target.value, 10) || 1)
                                          ),
                                          className: "w-14 min-h-[40px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-1.5 py-1.5 rounded-lg text-base sm:text-xs font-mono text-center focus:outline-none tabular-nums"
                                        }
                                      )
                                    ] }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono text-slate-600 dark:text-slate-400", children: t.na_reps_short }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                                        "input",
                                        {
                                          type: "number",
                                          min: 1,
                                          max: 1e3,
                                          value: ex.min_reps_per_set,
                                          onKeyDown: handleInputKeyDown,
                                          onChange: (e) => updateAmendmentExercise(
                                            ex.id,
                                            "min_reps_per_set",
                                            Math.max(1, parseInt(e.target.value, 10) || 1)
                                          ),
                                          className: "w-14 min-h-[40px] bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 px-1.5 py-1.5 rounded-lg text-base sm:text-xs font-mono text-center focus:outline-none tabular-nums"
                                        }
                                      )
                                    ] }),
                                    amendmentExercises.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                                      "button",
                                      {
                                        type: "button",
                                        onClick: () => removeAmendmentExercise(ex.id),
                                        "aria-label": t.na_cancel,
                                        className: "min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer",
                                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                                      }
                                    )
                                  ] })
                                ]
                              },
                              ex.id
                            )) })
                          ] })
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-bold mb-1", children: t.dash_amendment_changes_label }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-500 dark:text-slate-400 font-mono mb-1.5", children: t.dash_amendment_changes_hint }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "textarea",
                          {
                            required: true,
                            rows: 3,
                            value: amendmentChangesText,
                            onKeyDown: handleTextareaKeyDown,
                            onChange: (e) => {
                              setAmendmentChangesText(e.target.value);
                              if (amendmentError) setAmendmentError(null);
                            },
                            placeholder: t.dash_amendment_changes_placeholder,
                            className: "w-full bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 focus:bg-white dark:focus:bg-[#132016] focus:border-[#1e4620] dark:focus:border-[#ffd54f] text-slate-900 dark:text-slate-100 p-3.5 rounded-xl text-base sm:text-sm font-medium focus:outline-none resize-none leading-relaxed"
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "div",
                        {
                          "data-testid": "amendment-diff-preview",
                          className: "p-3.5 rounded-2xl bg-[#f4f7f4] dark:bg-[#0d1610] border border-emerald-900/15 dark:border-emerald-500/20 space-y-2.5 min-w-0",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-mono uppercase tracking-wider font-bold text-[#1e4620] dark:text-[#ffd54f]", children: t.dash_amendment_preview_title }),
                            liveDiffPreview.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-slate-500 dark:text-slate-400", children: t.dash_amendment_preview_empty }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1.5", children: liveDiffPreview.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                              "div",
                              {
                                "data-testid": `amendment-diff-row-${row.key}`,
                                className: "flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 px-2.5 py-2 rounded-xl bg-white dark:bg-[#132016] border border-emerald-900/10 dark:border-emerald-500/15 text-xs min-w-0",
                                children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono font-bold text-[11px] text-slate-600 dark:text-slate-300 shrink-0 sm:min-w-[140px]", children: [
                                    "[",
                                    row.label,
                                    "]"
                                  ] }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1.5 min-w-0 flex-1", children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-through text-slate-500 dark:text-slate-400 break-words", children: row.before }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                                      "span",
                                      {
                                        "aria-hidden": "true",
                                        className: "font-bold text-[#1e4620] dark:text-[#ffd54f] shrink-0",
                                        children: "➔"
                                      }
                                    ),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[#1e4620] dark:text-emerald-300 break-words", children: row.after })
                                  ] })
                                ]
                              },
                              row.key
                            )) })
                          ]
                        }
                      ),
                      amendmentError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/50 text-rose-800 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: amendmentError })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-1", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            disabled: amendmentSubmitting,
                            onClick: onClose,
                            className: "w-full sm:w-auto min-h-[48px] px-4 py-2.5 bg-[#f4f7f4] dark:bg-[#0d1610] hover:bg-emerald-900/10 dark:hover:bg-emerald-500/15 border border-emerald-900/10 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-40",
                            children: t.na_cancel
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: handleSignAndSubmit,
                            disabled: amendmentSubmitting || amendmentChangesText.trim().length === 0 || !isAmendmentSchemaValid || !validateOptionalEmail(amendmentNewWitness).valid,
                            className: "w-full sm:w-auto min-h-[48px] px-5 py-2.5 bg-[#1e4620] hover:bg-[#143316] disabled:opacity-40 text-white font-mono text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer",
                            children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(ScrollText, { className: "w-4 h-4 text-[#ffd54f] shrink-0" }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: amendmentSubmitting ? t.dash_amendment_saving : t.dash_amendment_save_btn })
                            ]
                          }
                        )
                      ] })
                    ]
                  }
                )
              ]
            }
          )
        }
      ),
      document.body
    );
  },
  (prev, next) => prev.contract.contract_id === next.contract.contract_id && prev.dbId === next.dbId && prev.t === next.t
);
export {
  SupplementaryAgreementModal as default
};
