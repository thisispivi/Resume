import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import rawData from "@/assets/template/data.json";
import { DEFAULT_LOCALE } from "@/i18n";
import type { PersistedBuilderState } from "@/context/resumeBuilderStorage";
import type { ResumeData, ResumeDataMap, ThemePalette } from "@/types";
import { buildBlankResumeData, getFirstLocale } from "@/utils/resume";
import { isRecord, validateResumeDataMap } from "@/utils/validateResumeData";
import { readCustomPalettes } from "@/utils/validatePalettes";

const bundledResume = validateResumeDataMap(rawData);
if (!bundledResume.data) throw new Error("The bundled resume data is invalid.");
const DEFAULT_DATA = bundledResume.data;

/**
 * The resume in each language, the one being edited, the start dialog, and
 * opening backup files. Palettes found in a backup go to `onImportPalettes`.
 */
export function useResumeDocuments(
  initialState: PersistedBuilderState,
  onImportPalettes: (palettes: ThemePalette[]) => void,
) {
  const { t } = useTranslation();
  const initialDataMap = initialState.resumeDataMap ?? DEFAULT_DATA;
  const [resumeDataMap, setResumeDataMap] = useState<ResumeDataMap>(initialDataMap);
  const [resumeLocale, setResumeLocale] = useState<string>(
    () => initialState.resumeLocale ?? getFirstLocale(initialDataMap, DEFAULT_LOCALE),
  );
  const [uploadErrorKey, setUploadErrorKey] = useState<
    "uploadErrorInvalid" | "uploadErrorInvalidLocale" | null
  >(null);
  const [isStartOpen, setIsStartOpen] = useState(() => !initialState.resumeDataMap);

  const availableLocales = useMemo(() => Object.keys(resumeDataMap), [resumeDataMap]);
  const activeResumeLocale = availableLocales.includes(resumeLocale)
    ? resumeLocale
    : getFirstLocale(resumeDataMap, DEFAULT_LOCALE);
  const resumeData = resumeDataMap[activeResumeLocale] ?? resumeDataMap[availableLocales[0]];

  // Parses and validates a backup, reporting why it cannot be opened.
  const readBackup = useCallback(async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const validation = validateResumeDataMap(parsed);
      if (validation.errors.length > 0 || !validation.data) {
        setUploadErrorKey(
          validation.hasInvalidLocale ? "uploadErrorInvalidLocale" : "uploadErrorInvalid",
        );
        return null;
      }
      setUploadErrorKey(null);
      return { parsed, data: validation.data };
    } catch (error) {
      console.error("Failed to parse uploaded JSON:", error);
      setUploadErrorKey("uploadErrorInvalid");
      return null;
    }
  }, []);

  const importJson = useCallback(
    async (file: File | null) => {
      const backup = file ? await readBackup(file) : null;
      if (!backup) return false;
      const { data, parsed } = backup;
      onImportPalettes(isRecord(parsed) ? readCustomPalettes(parsed._palettes) : []);
      setResumeDataMap(data);
      setResumeLocale(getFirstLocale(data, DEFAULT_LOCALE));
      toast.success(t("toast.backupRestored"));
      return true;
    },
    [onImportPalettes, readBackup, t],
  );

  const handleResumeChange = useCallback(
    (updated: ResumeData) => {
      setResumeDataMap((prev) => ({ ...prev, [activeResumeLocale]: updated }));
    },
    [activeResumeLocale],
  );

  const handleAddLocale = useCallback(
    (locale: string) => {
      if (!locale || resumeDataMap[locale]) return;
      setResumeDataMap((prev) => ({
        ...prev,
        [locale]: structuredClone(prev[activeResumeLocale] ?? buildBlankResumeData()),
      }));
      setResumeLocale(locale);
    },
    [activeResumeLocale, resumeDataMap],
  );

  const handleRemoveLocale = useCallback(
    (locale: string) => {
      if (Object.keys(resumeDataMap).length <= 1) return;

      const next = { ...resumeDataMap };
      delete next[locale];
      setResumeDataMap(next);
      setResumeLocale(getFirstLocale(next, DEFAULT_LOCALE));
    },
    [resumeDataMap],
  );

  const handleReset = useCallback(() => {
    setUploadErrorKey(null);
    setResumeDataMap(DEFAULT_DATA);
    setResumeLocale(getFirstLocale(DEFAULT_DATA, DEFAULT_LOCALE));
    setIsStartOpen(true);
  }, []);

  const handleStartBlank = useCallback(() => {
    const blankLocale = getFirstLocale(resumeDataMap, DEFAULT_LOCALE);
    setResumeDataMap({ [blankLocale]: buildBlankResumeData() });
    setResumeLocale(blankLocale);
    setUploadErrorKey(null);
    setIsStartOpen(false);
  }, [resumeDataMap]);

  const handleUseExample = useCallback(() => {
    setUploadErrorKey(null);
    setIsStartOpen(false);
  }, []);

  const handleStartImport = useCallback(
    async (file: File | null) => {
      if (await importJson(file)) setIsStartOpen(false);
    },
    [importJson],
  );

  return {
    activeResumeLocale,
    availableLocales,
    handleAddLocale,
    handleRemoveLocale,
    handleReset,
    handleResumeChange,
    handleStartBlank,
    handleStartImport,
    handleUseExample,
    importJson,
    isStartOpen,
    readBackup,
    resumeData,
    resumeDataMap,
    setResumeLocale,
    uploadError: uploadErrorKey ? t(uploadErrorKey) : null,
  };
}
