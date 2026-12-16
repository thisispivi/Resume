import { DatePicker, parseDate } from "@ark-ui/react/date-picker";
import type { DateValue } from "@ark-ui/react/date-picker";
import { Portal } from "@ark-ui/react/portal";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useId } from "react";
import type { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import TextInput from "@/components/atoms/TextInput";
import { formatDateInput, isStoredDate, parseDateInput } from "@/utils/dateInput";
import type { DateGranularity } from "@/utils/dateInput";

interface DateFieldProps {
  label: string;
  /** Short help shown under the label and read with the field. */
  hint?: string;
  /** `month` stores `YYYY-MM`, `day` stores `YYYY-MM-DD`. */
  granularity: DateGranularity;
  value: string;
  onChange: (value: string) => void;
}

const GRID_COLUMNS = 3;
const TAB_STOPS = 'button:not([disabled]):not([tabindex="-1"]), [tabindex="0"]';

// The calendar is portalled to the end of the page, so Tab has to wrap inside it.
function keepTabInside(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== "Tab") return;
  const stops = [...event.currentTarget.querySelectorAll<HTMLElement>(TAB_STOPS)].filter((stop) =>
    stop.checkVisibility(),
  );
  const edge = event.shiftKey ? stops[0] : stops.at(-1);
  if (document.activeElement !== edge && document.activeElement !== event.currentTarget) return;
  event.preventDefault();
  (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
}

/**
 * Date field with a calendar. The month and the year in its header open their
 * own grids, so a date years back takes three clicks.
 *
 * Imported resumes often carry free text like "Summer 2019": such a value is
 * edited as plain text rather than being discarded.
 */
function DateField({ granularity, hint, label, onChange, value }: DateFieldProps) {
  const { i18n, t } = useTranslation();
  const locale = i18n.language;
  const hintId = useId();

  if (value && !isStoredDate(value, granularity)) {
    return (
      <TextInput
        hint={hint}
        label={label}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
    );
  }

  const selected = value ? [parseDate(granularity === "month" ? `${value}-01` : value)] : [];
  const toStored = (date: DateValue | undefined) =>
    date ? date.toString().slice(0, granularity === "month" ? 7 : 10) : "";

  return (
    <DatePicker.Root
      className="date-field"
      format={(date) => formatDateInput(toStored(date), granularity, locale)}
      // A closed calendar costs nothing, however many date fields the form holds.
      lazyMount
      locale={locale}
      minView={granularity}
      onValueChange={(details) => onChange(toStored(details.value[0]))}
      parse={(text) => {
        const stored = parseDateInput(text, granularity, locale);
        return stored ? parseDate(granularity === "month" ? `${stored}-01` : stored) : undefined;
      }}
      positioning={{ placement: "bottom-start" }}
      startOfWeek={1}
      unmountOnExit
      value={selected}
    >
      <DatePicker.Label className="text-input__label">{label}</DatePicker.Label>
      {hint ? (
        <p className="text-input__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      <DatePicker.Control className="date-field__control">
        <DatePicker.Input
          aria-describedby={hint ? hintId : undefined}
          className="text-input__field date-field__input"
          placeholder={t(`datePicker.${granularity}Placeholder`)}
        />
        {value ? (
          <DatePicker.ClearTrigger
            aria-label={t("datePicker.clear", { field: label })}
            className="date-field__button"
          >
            <X aria-hidden="true" className="icon icon--sm" />
          </DatePicker.ClearTrigger>
        ) : null}
        <DatePicker.Trigger
          aria-label={t("datePicker.open", { field: label })}
          className="date-field__button"
        >
          <CalendarDays aria-hidden="true" className="icon icon--sm" />
        </DatePicker.Trigger>
      </DatePicker.Control>
      <Portal>
        <DatePicker.Positioner className="date-field__positioner">
          <DatePicker.Content className="date-field__content" onKeyDown={keepTabInside}>
            <DatePicker.Context>
              {(api) => {
                const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(
                  new Date(2000, api.focusedValue.month - 1, 1),
                );
                return (
                  <>
                    <DatePicker.View view="day">
                      <DatePicker.ViewControl className="date-field__header">
                        <DatePicker.PrevTrigger
                          aria-label={t("datePicker.previous")}
                          className="date-field__button"
                        >
                          <ChevronLeft aria-hidden="true" className="icon icon--sm" />
                        </DatePicker.PrevTrigger>
                        <span className="date-field__titles">
                          <button
                            className="date-field__title"
                            onClick={() => api.setView("month")}
                            type="button"
                          >
                            {month}
                          </button>
                          <button
                            className="date-field__title"
                            onClick={() => api.setView("year")}
                            type="button"
                          >
                            {api.focusedValue.year}
                          </button>
                        </span>
                        <DatePicker.NextTrigger
                          aria-label={t("datePicker.next")}
                          className="date-field__button"
                        >
                          <ChevronRight aria-hidden="true" className="icon icon--sm" />
                        </DatePicker.NextTrigger>
                      </DatePicker.ViewControl>
                      <DatePicker.Table className="date-field__table">
                        <DatePicker.TableHead>
                          <DatePicker.TableRow>
                            {api.weekDays.map((day) => (
                              <DatePicker.TableHeader key={day.long}>
                                {day.narrow}
                              </DatePicker.TableHeader>
                            ))}
                          </DatePicker.TableRow>
                        </DatePicker.TableHead>
                        <DatePicker.TableBody>
                          {api.weeks.map((week) => (
                            <DatePicker.TableRow key={week[0].toString()}>
                              {week.map((day) => (
                                <DatePicker.TableCell key={day.toString()} value={day}>
                                  <DatePicker.TableCellTrigger className="date-field__cell">
                                    {day.day}
                                  </DatePicker.TableCellTrigger>
                                </DatePicker.TableCell>
                              ))}
                            </DatePicker.TableRow>
                          ))}
                        </DatePicker.TableBody>
                      </DatePicker.Table>
                    </DatePicker.View>

                    <DatePicker.View view="month">
                      <DatePicker.ViewControl className="date-field__header">
                        <DatePicker.PrevTrigger
                          aria-label={t("datePicker.previous")}
                          className="date-field__button"
                        >
                          <ChevronLeft aria-hidden="true" className="icon icon--sm" />
                        </DatePicker.PrevTrigger>
                        <button
                          className="date-field__title"
                          onClick={() => api.setView("year")}
                          type="button"
                        >
                          {api.focusedValue.year}
                        </button>
                        <DatePicker.NextTrigger
                          aria-label={t("datePicker.next")}
                          className="date-field__button"
                        >
                          <ChevronRight aria-hidden="true" className="icon icon--sm" />
                        </DatePicker.NextTrigger>
                      </DatePicker.ViewControl>
                      <DatePicker.Table className="date-field__table">
                        <DatePicker.TableBody>
                          {api
                            .getMonthsGrid({ columns: GRID_COLUMNS, format: "short" })
                            .map((row) => (
                              <DatePicker.TableRow key={row[0].value}>
                                {row.map((cell) => (
                                  <DatePicker.TableCell key={cell.value} value={cell.value}>
                                    <DatePicker.TableCellTrigger className="date-field__cell">
                                      {cell.label}
                                    </DatePicker.TableCellTrigger>
                                  </DatePicker.TableCell>
                                ))}
                              </DatePicker.TableRow>
                            ))}
                        </DatePicker.TableBody>
                      </DatePicker.Table>
                    </DatePicker.View>

                    <DatePicker.View view="year">
                      <DatePicker.ViewControl className="date-field__header">
                        <DatePicker.PrevTrigger
                          aria-label={t("datePicker.previous")}
                          className="date-field__button"
                        >
                          <ChevronLeft aria-hidden="true" className="icon icon--sm" />
                        </DatePicker.PrevTrigger>
                        <DatePicker.RangeText className="date-field__range" />
                        <DatePicker.NextTrigger
                          aria-label={t("datePicker.next")}
                          className="date-field__button"
                        >
                          <ChevronRight aria-hidden="true" className="icon icon--sm" />
                        </DatePicker.NextTrigger>
                      </DatePicker.ViewControl>
                      <DatePicker.Table className="date-field__table">
                        <DatePicker.TableBody>
                          {api.getYearsGrid({ columns: GRID_COLUMNS }).map((row) => (
                            <DatePicker.TableRow key={row[0].value}>
                              {row.map((cell) => (
                                <DatePicker.TableCell key={cell.value} value={cell.value}>
                                  <DatePicker.TableCellTrigger className="date-field__cell">
                                    {cell.label}
                                  </DatePicker.TableCellTrigger>
                                </DatePicker.TableCell>
                              ))}
                            </DatePicker.TableRow>
                          ))}
                        </DatePicker.TableBody>
                      </DatePicker.Table>
                    </DatePicker.View>
                  </>
                );
              }}
            </DatePicker.Context>
          </DatePicker.Content>
        </DatePicker.Positioner>
      </Portal>
    </DatePicker.Root>
  );
}

export default DateField;
