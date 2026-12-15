import { Contact, Heart, IdCard, ImageUp, LayoutList, Trash2, User } from "lucide-react";
import { useRef, useState } from "react";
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
  const guideHints: Partial<Record<ListSectionId, string>> = {
    experience: t("guide.steps.experience.action"),
    education: t("guide.steps.education.action"),
    skills: t("guide.steps.skills.action"),
  };

  const renderListSection = <K extends ListSectionId>(id: K) => {
    const section = LIST_SECTIONS[id];
    const sectionData: { [Key in ListSectionId]?: SectionEntry<Key>[] } = data;
    const entries = sectionData[id] ?? [];

    return (
      <CollapsibleSection
        badge={entries.length}
        icon={section.icon}
        id={`section-${id}`}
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
    <div className="content-panel">
      <CollapsibleSection
        icon={User}
        id="section-basics"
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
                <Button onClick={() => photoInputRef.current?.click()} size="sm" variant="ghost">
                  <ImageUp aria-hidden="true" className="icon icon--sm" />
                  {t("editor.uploadPhoto")}
                </Button>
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
        icon={Contact}
        id="section-contact"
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

      <CollapsibleSection icon={IdCard} title={t("editor.details")}>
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
        icon={Heart}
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
        icon={LayoutList}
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
