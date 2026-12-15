import { Contact, Heart, IdCard, ImageUp, LayoutList, Trash2, User } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@/components/atoms/CollapsibleSection";
import Button from "@/components/atoms/Button";
import Dropdown from "@/components/atoms/Dropdown";
import StringListInput from "@/components/atoms/StringListInput";
import TextArea from "@/components/atoms/TextArea";
import TextInput from "@/components/atoms/TextInput";
import Toggle from "@/components/atoms/Toggle";
import Avatar from "@/components/molecules/Avatar";
import EntryFields from "@/components/molecules/EntryFields";
import EntryList from "@/components/molecules/EntryList";
import PhotoEditorModal from "@/components/molecules/PhotoEditorModal";
import SectionRail from "@/components/molecules/SectionRail";
import type { RailItem } from "@/components/molecules/SectionRail";
import { CONTACT_TYPES } from "@/data/contactTypes";
import {
  CUSTOM_ENTRY_FIELDS,
  LIST_SECTION_IDS,
  LIST_SECTIONS,
  PERSONAL_DETAIL_FIELDS,
} from "@/data/resumeSections";
import type { ListSectionId, SectionEntry } from "@/data/resumeSections";
import type { ContactLink, CustomEntry, CustomSection, ResumeData } from "@/types";
import { readEntryField } from "@/utils/resume";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

interface ContentPanelProps {
  data: ResumeData;
  showGuide: boolean;
  onChange: (data: ResumeData) => void;
}

const EMPTY_CONTACT: ContactLink = { type: "email", value: "" };
const EMPTY_CUSTOM_SECTION: CustomSection = { title: "", entries: [] };

/** Joins an entry's header fields into the label shown while it is collapsed. */
const buildHeader = (entry: object, keys: string[]) =>
  keys
    .map((key) => readEntryField(entry, key))
    .filter((value): value is string => typeof value === "string" && value.length > 0)
    .join(" · ");

/**
 * Content tab of the workspace: every resume section, edited inline against the
 * live preview. Repeatable sections are driven by the declarative registry in
 * `data/resumeSections.ts`, so the form here stays the same size as the app
 * grows new sections.
 */
function ContentPanel({ data, onChange, showGuide }: ContentPanelProps) {
  const { t } = useTranslation();
  const [photo, setPhoto] = useState<{ file: File; id: number; isOpen: boolean } | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState("section-basics");

  const updateField = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updatePersonalDetail = (key: string, value: unknown) => {
    onChange({
      ...data,
      personalDetails: { ...data.personalDetails, [key]: value },
    });
  };

  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (file) setPhoto((current) => ({ file, id: (current?.id ?? 0) + 1, isOpen: true }));
  };

  const contactOptions = CONTACT_TYPES.map((config) => ({
    value: config.type,
    label: t(config.labelKey, config.fallbackLabel),
  }));

  const sectionLabel = (kind: "add" | "empty", id: ListSectionId) => t(`editor.${kind}.${id}`);
  const sectionHelp = (id: ListSectionId) => t(`tips.sections.${id}`);
  const guideHints: Partial<Record<ListSectionId, string>> = {
    experience: t("guide.steps.experience.action"),
    education: t("guide.steps.education.action"),
    skills: t("guide.steps.skills.action"),
  };

  const railItems: RailItem[] = [
    {
      id: "section-basics",
      label: t("editor.basics"),
      icon: User,
      help: t("tips.sections.basics"),
      isFilled: Boolean(data.name && data.jobTitle),
    },
    {
      id: "section-contact",
      label: t("sectionTitles.contact"),
      icon: Contact,
      help: t("tips.sections.contact"),
      isFilled: data.contact.length > 0,
    },
    {
      id: "section-details",
      label: t("editor.details"),
      icon: IdCard,
      help: t("tips.sections.details"),
      isFilled: Object.values(data.personalDetails ?? {}).some(Boolean),
    },
    ...LIST_SECTION_IDS.map((id) => ({
      id: `section-${id}`,
      label: t(LIST_SECTIONS[id].titleKey),
      icon: LIST_SECTIONS[id].icon,
      help: t(`tips.sections.${id}`),
      isFilled: (data[id]?.length ?? 0) > 0,
    })),
    {
      id: "section-interests",
      label: t("sectionTitles.interests"),
      icon: Heart,
      help: t("tips.sections.interests"),
      isFilled: (data.interests?.length ?? 0) > 0,
    },
    {
      id: "section-custom",
      label: t("editor.customSections"),
      icon: LayoutList,
      help: t("tips.sections.custom"),
      isFilled: (data.customSections?.length ?? 0) > 0,
    },
  ];

  // Scrollspy: the first section in the visible band of the editor is the current one.
  useEffect(() => {
    const panel = panelRef.current;
    const scroller = panel?.closest(".workspace__content");
    if (!panel || !scroller) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = [...panel.querySelectorAll(".collapsible[id]")].find((node) =>
          visible.has(node.id),
        );
        if (first) setActiveId(first.id);
      },
      { root: scroller, rootMargin: "0px 0px -70% 0px" },
    );
    panel.querySelectorAll(".collapsible[id]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const selectSection = useCallback((id: string) => {
    setActiveId(id);
    const section = panelRef.current?.querySelector<HTMLDetailsElement>(`#${id}`);
    if (!section) return;
    section.open = true;
    const behavior = window.matchMedia(REDUCED_MOTION).matches ? "auto" : "smooth";
    section.scrollIntoView({ behavior, block: "start" });
  }, []);

  useEffect(() => {
    // The guide links here by hash; clear it so the same step can be chosen again.
    const handleHash = () => {
      const id = window.location.hash.slice(1);
      if (!id.startsWith("section-")) return;
      history.replaceState(null, "", window.location.pathname + window.location.search);
      selectSection(id);
      panelRef.current
        ?.querySelector<HTMLElement>(`#${id} input, #${id} textarea, #${id} .entry-list__summary`)
        ?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [selectSection]);

  const renderListSection = <K extends ListSectionId>(id: K) => {
    const section = LIST_SECTIONS[id];
    const sectionData: { [Key in ListSectionId]?: SectionEntry<Key>[] } = data;
    const entries = sectionData[id] ?? [];

    return (
      <CollapsibleSection
        badge={entries.length}
        help={sectionHelp(id)}
        icon={section.icon}
        id={`section-${id}`}
        isCurrent={activeId === `section-${id}`}
        key={id}
        title={t(section.titleKey)}
      >
        {showGuide && guideHints[id] ? <p className="panel-hint">{guideHints[id]}</p> : null}
        {id === "references" ? (
          <div className="content-panel__inline-toggle">
            <Toggle
              isChecked={data.referencesOnRequest ?? false}
              label={t("editor.referencesOnRequest")}
              onChange={() => updateField("referencesOnRequest", !data.referencesOnRequest)}
            />
          </div>
        ) : null}

        <EntryList<SectionEntry<K>>
          addLabel={sectionLabel("add", id)}
          emptyEntry={section.emptyEntry}
          emptyMessage={sectionLabel("empty", id)}
          entries={entries}
          getHeader={(entry) => buildHeader(entry, section.headerFields)}
          onChange={(next) => onChange({ ...data, [id]: next })}
          renderFields={(entry, onFieldChange) => (
            <EntryFields
              entry={entry}
              fields={section.fields}
              helpScope={id}
              onChange={onFieldChange}
            />
          )}
        />
      </CollapsibleSection>
    );
  };

  return (
    <div className="content-panel" ref={panelRef}>
      <SectionRail activeId={activeId} items={railItems} onSelect={selectSection} />
      <CollapsibleSection
        help={t("tips.sections.basics")}
        icon={User}
        id="section-basics"
        isCurrent={activeId === "section-basics"}
        isOpenByDefault
        title={t("editor.basics")}
      >
        {showGuide ? <p className="panel-hint">{t("guide.steps.basics.action")}</p> : null}
        <div className="entry-fields">
          <div className="entry-fields__field entry-fields__field--wide">
            <TextInput
              hint={t("help.basics.name.hint")}
              label={t("editor.name")}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder={t("help.basics.name.example")}
              value={data.name}
            />
          </div>
          <div className="entry-fields__field entry-fields__field--wide">
            <TextInput
              hint={t("help.basics.jobTitle.hint")}
              label={t("editor.jobTitle")}
              onChange={(event) => updateField("jobTitle", event.target.value)}
              placeholder={t("help.basics.jobTitle.example")}
              value={data.jobTitle}
            />
          </div>
          <div className="entry-fields__field entry-fields__field--wide">
            <TextArea
              hint={t("help.basics.summary.hint")}
              label={t("editor.summary")}
              onChange={(event) => updateField("summary", event.target.value)}
              placeholder={t("help.basics.summary.example")}
              rows={4}
              value={data.summary ?? ""}
            />
          </div>
          <div className="entry-fields__field entry-fields__field--wide">
            <span className="text-input__label">{t("editor.photo")}</span>
            <p className="text-input__hint">{t("help.basics.photo.hint")}</p>
            <div className="content-panel__photo">
              <Avatar name={data.name} photo={data.photo} />
              <div className="content-panel__photo-actions">
                <span data-tooltip={t("tips.upload")}>
                  <Button onClick={() => photoInputRef.current?.click()} size="sm" variant="ghost">
                    <ImageUp aria-hidden="true" className="icon icon--sm" />
                    {t("editor.uploadPhoto")}
                  </Button>
                </span>
                {data.photo ? (
                  <Button onClick={() => updateField("photo", "")} size="sm" variant="ghost">
                    <Trash2 aria-hidden="true" className="icon icon--sm" />
                    {t("editor.removePhoto")}
                  </Button>
                ) : null}
              </div>
            </div>
            <input
              accept="image/*"
              hidden
              onChange={handlePhotoSelect}
              ref={photoInputRef}
              type="file"
            />
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        badge={data.contact.length}
        help={t("tips.sections.contact")}
        icon={Contact}
        id="section-contact"
        isCurrent={activeId === "section-contact"}
        title={t("sectionTitles.contact")}
      >
        {showGuide ? <p className="panel-hint">{t("guide.steps.contact.action")}</p> : null}
        <EntryList<ContactLink>
          addLabel={t("editor.addContact")}
          emptyEntry={EMPTY_CONTACT}
          emptyMessage={t("editor.emptyContact")}
          entries={data.contact}
          getHeader={(entry) => buildHeader(entry, ["value", "label"])}
          onChange={(entries) => updateField("contact", entries)}
          renderFields={(entry, onFieldChange) => (
            <div className="entry-fields">
              <div className="entry-fields__field entry-fields__field--wide">
                <Dropdown
                  hint={t("help.contact.type.hint")}
                  label={t("editor.contactType")}
                  onChange={(value) => onFieldChange("type", value)}
                  options={contactOptions}
                  value={entry.type}
                />
              </div>
              <div className="entry-fields__field entry-fields__field--wide">
                <TextInput
                  hint={t("help.contact.value.hint")}
                  label={t("editor.contactValue")}
                  onChange={(event) => onFieldChange("value", event.target.value)}
                  placeholder={t("help.contact.value.example")}
                  value={entry.value}
                />
              </div>
              {entry.type === "custom" ? (
                <div className="entry-fields__field entry-fields__field--wide">
                  <TextInput
                    hint={t("help.contact.label.hint")}
                    label={t("editor.contactLabel")}
                    onChange={(event) => onFieldChange("label", event.target.value)}
                    placeholder={t("help.contact.label.example")}
                    value={entry.label ?? ""}
                  />
                </div>
              ) : null}
            </div>
          )}
        />
      </CollapsibleSection>

      <CollapsibleSection
        help={t("tips.sections.details")}
        icon={IdCard}
        id="section-details"
        isCurrent={activeId === "section-details"}
        title={t("editor.details")}
      >
        <EntryFields
          entry={data.personalDetails ?? {}}
          fields={PERSONAL_DETAIL_FIELDS}
          helpScope="details"
          onChange={updatePersonalDetail}
        />
      </CollapsibleSection>

      {LIST_SECTION_IDS.map(renderListSection)}

      <CollapsibleSection
        badge={data.interests?.length ?? 0}
        help={t("tips.sections.interests")}
        icon={Heart}
        id="section-interests"
        isCurrent={activeId === "section-interests"}
        title={t("sectionTitles.interests")}
      >
        <div className="entry-fields">
          <div className="entry-fields__field entry-fields__field--wide">
            <StringListInput
              hint={t("help.interests.items.hint")}
              label={t("sectionTitles.interests")}
              onChange={(value) => updateField("interests", value)}
              placeholder={t("help.interests.items.example")}
              value={data.interests ?? []}
              variant="comma"
            />
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        badge={data.customSections?.length ?? 0}
        help={t("tips.sections.custom")}
        icon={LayoutList}
        id="section-custom"
        isCurrent={activeId === "section-custom"}
        title={t("editor.customSections")}
      >
        <EntryList<CustomSection>
          addLabel={t("editor.addCustomSection")}
          emptyEntry={EMPTY_CUSTOM_SECTION}
          emptyMessage={t("editor.emptyCustomSections")}
          entries={data.customSections ?? []}
          getHeader={(entry) => buildHeader(entry, ["title"])}
          onChange={(entries) => updateField("customSections", entries)}
          renderFields={(entry, onFieldChange) => (
            <div className="entry-fields">
              <div className="entry-fields__field entry-fields__field--wide">
                <TextInput
                  hint={t("help.customSection.title.hint")}
                  label={t("editor.sectionTitle")}
                  onChange={(event) => onFieldChange("title", event.target.value)}
                  placeholder={t("help.customSection.title.example")}
                  value={entry.title}
                />
              </div>
              <div className="entry-fields__field entry-fields__field--wide">
                <EntryList<CustomEntry>
                  addLabel={t("editor.addEntry")}
                  emptyEntry={{ title: "" }}
                  emptyMessage={t("editor.emptyCustomEntries")}
                  entries={entry.entries}
                  getHeader={(nested) => buildHeader(nested, ["title", "subtitle"])}
                  onChange={(nested) => onFieldChange("entries", nested)}
                  renderFields={(nested, onNestedChange) => (
                    <EntryFields
                      entry={nested}
                      fields={CUSTOM_ENTRY_FIELDS}
                      helpScope="custom"
                      onChange={onNestedChange}
                    />
                  )}
                />
              </div>
            </div>
          )}
        />
      </CollapsibleSection>

      {photo ? (
        <PhotoEditorModal
          image={photo.file}
          isOpen={photo.isOpen}
          key={photo.id}
          onCancel={() => setPhoto({ ...photo, isOpen: false })}
          onSave={(dataUrl) => {
            updateField("photo", dataUrl);
            setPhoto({ ...photo, isOpen: false });
          }}
        />
      ) : null}
    </div>
  );
}

export default ContentPanel;
