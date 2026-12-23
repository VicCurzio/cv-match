import { Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ZodType } from 'zod'
import type { MarketProfile } from '@/domain/market/marketProfile'
import { MoveButtons } from './MoveButtons'
import { PhotoDialog } from './PhotoDialog'
import {
  LANGUAGE_ABILITIES,
  RESTRICTABLE_FIELDS,
  yearMonth,
  yearOrMonth,
  type CourseItem,
  type EducationItem,
  type ExperienceItem,
  type LanguageItem,
  type RestrictableField,
  type Resume,
} from '@/domain/resume/resumeSchema'
import { newId } from '@/domain/resume/useResume'
import { Button } from '@/shared/ui/Button'
import { Section, Notice } from '@/shared/ui/Card'
import { SelectField, TextAreaField, TextField } from '@/shared/ui/Field'
import { copy } from '@/shared/config/copy'
import { moved, toYearMonth } from '@/shared/utils/text'
import { ABILITY_LABEL, languageLevel } from '@/templates/shared/format'

/** The restrictable fields that are text inputs. The photo has its own control. */
type PersonalDataField = Exclude<RestrictableField, 'photo'>

/**
 * Written as a Record over the field union on purpose: adding a field to
 * `RESTRICTABLE_FIELDS` now fails to compile until this form has an input for
 * it. Marital status and nationality lived in the schema, in both market
 * profiles and in the rules for weeks with no way to type them or delete them,
 * precisely because nothing tied the two lists together.
 */
const PERSONAL_DATA_INPUTS: Record<PersonalDataField, { label: string; type?: string }> = {
  documentId: { label: 'Documento' },
  birthDate: { label: 'Fecha de nacimiento', type: 'date' },
  maritalStatus: { label: 'Estado civil' },
  nationality: { label: 'Nacionalidad' },
}

/**
 * Offered, not imposed: the field stays free text, because "Nativo" and
 * "Intermedio" are what most local resumes say and the European letters are
 * what multinationals ask for.
 */
const LANGUAGE_LEVEL_SUGGESTIONS = ['Nativo', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Básico', 'Intermedio', 'Avanzado']

const PERSONAL_DATA_FIELDS = RESTRICTABLE_FIELDS.filter(
  (field): field is PersonalDataField => field !== 'photo',
)

/**
 * A date input that only hands over complete dates.
 *
 * Dates are validated when the saved document is read back, and the form used
 * to store whatever was typed. So "2024-1", left half-typed when the tab was
 * closed, reached storage -- and on the next visit the whole document failed
 * to validate, was set aside as unreadable, and the app started blank. Now the
 * text lives here until it is a valid date (or empty, where empty means
 * something), and the resume keeps its last good value meanwhile.
 */
function DateField({
  label,
  placeholder,
  hint,
  example,
  value,
  schema,
  allowEmpty,
  onCommit,
}: {
  label: string
  placeholder?: string
  hint?: string
  example: string
  value: string
  schema: ZodType
  allowEmpty: boolean
  onCommit: (value: string) => void
}) {
  const [draft, setDraft] = useState(value)
  const [committed, setCommitted] = useState(value)
  // A value changed from outside -- an import, a loaded copy -- replaces the draft.
  if (value !== committed) {
    setCommitted(value)
    setDraft(value)
  }

  const accepts = (text: string) => (text === '' ? allowEmpty : schema.safeParse(text).success)
  const invalid = !accepts(toYearMonth(draft))

  return (
    <TextField
      label={label}
      placeholder={placeholder}
      hint={invalid ? copy.editor.dateInvalid(example) : hint}
      aria-invalid={invalid}
      value={draft}
      onChange={(e) => {
        const text = e.target.value
        const date = toYearMonth(text)
        setDraft(text)
        if (accepts(date)) {
          setCommitted(date)
          onCommit(date)
        }
      }}
      onBlur={() => {
        // "03/2021" was taken as it was typed; leaving the field shows what was stored.
        if (!invalid) setDraft(toYearMonth(draft))
      }}
    />
  )
}

/** The lists a person can reorder and take entries out of. */
type ListKey = 'experience' | 'education' | 'courses' | 'languages'

interface Undo {
  name: string
  restore: () => void
}

interface Props {
  resume: Resume
  profile: MarketProfile
  atsMode: boolean
  onChange: (next: Resume | ((current: Resume) => Resume)) => void
  onPhotoError: (message: string) => void
}

export function ResumeForm({ resume, profile, atsMode, onChange, onPhotoError }: Props) {
  const [framing, setFraming] = useState<File | null>(null)
  const [undo, setUndo] = useState<Undo | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const form = useRef<HTMLDivElement>(null)
  const undoButton = useRef<HTMLButtonElement>(null)
  // The button that was pressed is gone with its entry; the way back takes its focus.
  useEffect(() => {
    if (undo) undoButton.current?.focus({ preventScroll: true })
  }, [undo])
  const photoForbidden = profile.fields.photo === 'forbidden'
  const photoDisabled = photoForbidden || atsMode

  /*
   * One updater per list instead of the same map-by-index written out at every
   * input. Twelve copies of a line like this is twelve chances for one of them
   * to update the wrong list, and no way to see it by reading any single one.
   */
  const patchPersonal = (patch: Partial<Resume['personal']>) =>
    onChange((current) => ({ ...current, personal: { ...current.personal, ...patch } }))

  const patchExperience = (index: number, patch: Partial<ExperienceItem>) =>
    onChange((current) => ({
      ...current,
      experience: current.experience.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))

  const patchEducation = (index: number, patch: Partial<EducationItem>) =>
    onChange((current) => ({
      ...current,
      education: current.education.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))

  const patchCourse = (index: number, patch: Partial<CourseItem>) =>
    onChange((current) => ({
      ...current,
      courses: current.courses.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))

  const patchLanguage = (index: number, patch: Partial<LanguageItem>) =>
    onChange((current) => ({
      ...current,
      languages: current.languages.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))

  /*
   * Removing an entry can be undone instead of asking first: it is saved half a
   * second later, and a confirmation on every "Quitar" gets clicked through.
   */
  function remove<K extends ListKey>(list: K, index: number, name: string) {
    const item = resume[list][index]
    if (!item) return
    onChange((current) => ({ ...current, [list]: current[list].filter((entry) => entry.id !== item.id) }))
    setUndo({
      name,
      restore: () =>
        onChange((current) => ({
          ...current,
          [list]: [...current[list].slice(0, index), item, ...current[list].slice(index)],
        })),
    })
  }

  function closeUndo() {
    setUndo(null)
    form.current?.focus({ preventScroll: true })
  }

  function move<K extends ListKey>(list: K, index: number, by: -1 | 1, name: string) {
    onChange((current) => ({ ...current, [list]: moved<Resume[K][number]>(current[list], index, by) }))
    setAnnouncement(copy.editor.movedTo(name, index + by + 1, resume[list].length))
  }

  /** Move and remove, the same in every list. */
  const actions = (list: ListKey, index: number, written: string, fallback: string) => {
    const name = written.trim() || fallback
    return (
      <div className="flex items-center gap-1">
        <MoveButtons
          name={name}
          index={index}
          count={resume[list].length}
          onMove={(by) => move(list, index, by, name)}
        />
        <Button
          variant="ghost"
          size="sm"
          aria-label={copy.editor.removeLabel(name)}
          onClick={() => remove(list, index, name)}
        >
          <Trash2 />
          {copy.editor.remove}
        </Button>
      </div>
    )
  }

  // The chosen file goes to the framing dialog; only its result is stored.
  function handlePhoto(file: File | undefined) {
    if (file) setFraming(file)
  }

  /*
   * The personal-data block shows wherever the market allows those fields AND
   * wherever they already hold something. Rendering it only for Argentina meant
   * that switching to the international market hid the very fields the review
   * panel was asking the person to delete, with no way to reach them.
   */
  const personalDataAllowed = PERSONAL_DATA_FIELDS.some(
    (field) => profile.fields[field] !== 'forbidden',
  )
  const personalDataLoaded = PERSONAL_DATA_FIELDS.some((field) => Boolean(resume.personal[field]))

  return (
    <div ref={form} tabIndex={-1} className="flex flex-col gap-4 outline-none">
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <div role="status" className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md">
        {undo ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-control bg-card px-3 py-2 text-sm shadow-lg">
            <span className="min-w-0 truncate">{copy.editor.removed(undo.name)}</span>
            <span className="flex shrink-0 items-center gap-1">
              <Button
                ref={undoButton}
                size="sm"
                onClick={() => {
                  undo.restore()
                  closeUndo()
                }}
              >
                {copy.editor.undo}
              </Button>
              <Button size="icon" variant="ghost" aria-label={copy.editor.close} onClick={closeUndo}>
                <X />
              </Button>
            </span>
          </div>
        ) : null}
      </div>
      {framing ? (
        <PhotoDialog
          file={framing}
          onDone={(dataUrl) => patchPersonal({ photo: dataUrl })}
          onError={onPhotoError}
          onClose={() => setFraming(null)}
        />
      ) : null}

      <Section title={copy.editor.personal}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label={copy.fields.fullName}
            value={resume.personal.fullName}
            onChange={(e) => patchPersonal({ fullName: e.target.value })}
          />
          <TextField
            label={copy.fields.title}
            hint={copy.fields.headlineHint}
            value={resume.personal.headline}
            onChange={(e) => patchPersonal({ headline: e.target.value })}
          />
          <TextField
            label={copy.fields.email}
            type="email"
            value={resume.personal.email}
            onChange={(e) => patchPersonal({ email: e.target.value })}
          />
          <TextField
            label={copy.fields.phone}
            value={resume.personal.phone}
            onChange={(e) => patchPersonal({ phone: e.target.value })}
          />
          <TextField
            label={copy.fields.city}
            value={resume.personal.city}
            onChange={(e) => patchPersonal({ city: e.target.value })}
          />
          <TextField
            label={profile.id === 'AR' ? copy.fields.province : copy.fields.country}
            value={
              (profile.id === 'AR' ? resume.personal.province : resume.personal.country) ?? ''
            }
            onChange={(e) =>
              patchPersonal(
                profile.id === 'AR' ? { province: e.target.value } : { country: e.target.value },
              )
            }
          />
          <TextField
            label={copy.fields.linkedin}
            value={resume.personal.linkedin ?? ''}
            onChange={(e) => patchPersonal({ linkedin: e.target.value })}
          />
          <TextField
            label={copy.fields.website}
            value={resume.personal.website ?? ''}
            onChange={(e) => patchPersonal({ website: e.target.value })}
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <span className="text-xs font-medium text-muted-foreground">{copy.photo.label}</span>
          <div className="flex flex-wrap items-center gap-3">
            {resume.personal.photo ? (
              <img
                src={resume.personal.photo}
                alt={copy.fields.photoAlt}
                className="size-14 rounded-full object-cover"
              />
            ) : null}
            {/*
              The input is `sr-only`, never `hidden`. A display:none input is not
              focusable, so styling a span next to it produces a control that
              works with a mouse and does not exist for the keyboard -- there was
              no way to reach "subir foto" with Tab at all.
            */}
            <label
              className={
                photoDisabled
                  ? 'inline-flex h-9 cursor-not-allowed items-center rounded-lg border border-control px-3 text-sm opacity-50'
                  : 'inline-flex h-9 cursor-pointer items-center rounded-lg border border-control bg-card px-3 text-sm hover:bg-muted focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-background'
              }
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={photoDisabled}
                onChange={(e) => {
                  handlePhoto(e.target.files?.[0])
                  // Allow picking the same file again after cancelling.
                  e.target.value = ''
                }}
              />
              {copy.photo.add}
            </label>
            {resume.personal.photo ? (
              <Button variant="ghost" size="sm" onClick={() => patchPersonal({ photo: undefined })}>
                {copy.photo.remove}
              </Button>
            ) : null}
          </div>

          {photoForbidden ? (
            <Notice tone="warning" live>{copy.photo.blockedByMarket}</Notice>
          ) : null}
          {!photoForbidden && atsMode ? (
            <Notice tone="warning" live>{copy.photo.blockedByAts}</Notice>
          ) : null}
          {resume.personal.photo && photoDisabled ? (
            <Notice>{copy.photo.keptNotExported}</Notice>
          ) : null}
        </div>

        {personalDataAllowed || personalDataLoaded ? (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div>
              <span className="text-xs font-medium text-muted-foreground">
                {copy.editor.personalData}
              </span>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {copy.editor.personalDataHint}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {PERSONAL_DATA_FIELDS.map((field) => (
                <TextField
                  key={field}
                  label={PERSONAL_DATA_INPUTS[field].label}
                  type={PERSONAL_DATA_INPUTS[field].type}
                  value={resume.personal[field] ?? ''}
                  onChange={(e) => patchPersonal({ [field]: e.target.value })}
                />
              ))}
            </div>

            {!personalDataAllowed ? (
              <Notice tone="warning">{copy.editor.personalDataNotExported}</Notice>
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section title={copy.editor.summary} description={copy.editor.summaryHint}>
        <TextAreaField
          label={copy.fields.summary}
          value={resume.summary}
          onChange={(e) => onChange((current) => ({ ...current, summary: e.target.value }))}
        />
      </Section>

      <Section
        title={copy.editor.experience}
        description={copy.editor.orderHint}
        action={
          <Button
            size="sm"
            onClick={() =>
              onChange((current) => ({
                ...current,
                experience: [
                  {
                    id: newId('exp'),
                    role: '',
                    company: '',
                    startDate: '',
                    endDate: null,
                    bullets: [''],
                  },
                  // A new job is almost always the latest one, and the latest goes first.
                  ...current.experience,
                ],
              }))
            }
          >
            <Plus />
            {copy.editor.addExperience}
          </Button>
        }
      >
        {resume.experience.map((item, index) => (
          <div key={item.id} className="flex flex-col gap-3 rounded-lg border border-border p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label={copy.fields.role}
                value={item.role}
                onChange={(e) => patchExperience(index, { role: e.target.value })}
              />
              <TextField
                label={copy.fields.company}
                value={item.company}
                onChange={(e) => patchExperience(index, { company: e.target.value })}
              />
              <DateField
                label={copy.fields.since}
                placeholder="03/2021"
                example={copy.fields.sinceExample}
                value={item.startDate}
                schema={yearMonth}
                hint={item.startDate ? undefined : copy.editor.startMissing}
                allowEmpty
                onCommit={(date) => patchExperience(index, { startDate: date })}
              />
              <DateField
                label={copy.fields.until}
                placeholder={copy.fields.untilPlaceholder}
                example={copy.fields.untilExample}
                value={item.endDate ?? ''}
                schema={yearMonth}
                allowEmpty
                onCommit={(date) => patchExperience(index, { endDate: date || null })}
              />
            </div>

            <TextAreaField
              label={copy.fields.bullets}
              hint={copy.fields.bulletsHint}
              value={item.bullets.join('\n')}
              onChange={(e) => patchExperience(index, { bullets: e.target.value.split('\n') })}
            />

            <div>
              {actions('experience', index, item.role || item.company, copy.editor.unnamed.job)}
            </div>
          </div>
        ))}
      </Section>

      <Section
        title={copy.editor.education}
        action={
          <Button
            size="sm"
            onClick={() =>
              onChange((current) => ({
                ...current,
                education: [
                  ...current.education,
                  { id: newId('edu'), title: '', institution: '', inProgress: false },
                ],
              }))
            }
          >
            <Plus />
            {copy.editor.addEducation}
          </Button>
        }
      >
        {resume.education.map((item, index) => (
          <div key={item.id} className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-2">
            <TextField
              label={copy.fields.title}
              value={item.title}
              onChange={(e) => patchEducation(index, { title: e.target.value })}
            />
            <TextField
              label={copy.fields.institution}
              value={item.institution}
              onChange={(e) => patchEducation(index, { institution: e.target.value })}
            />
            <DateField
              label={copy.fields.finished}
              placeholder="12/2019"
              example={copy.fields.finishedExample}
              value={item.endDate ?? ''}
              schema={yearMonth}
              allowEmpty
              onCommit={(date) => patchEducation(index, { endDate: date || undefined })}
            />
            <SelectField
              label={copy.fields.status}
              value={item.inProgress ? 'yes' : 'no'}
              onChange={(e) => patchEducation(index, { inProgress: e.target.value === 'yes' })}
            >
              <option value="no">{copy.fields.done}</option>
              <option value="yes">{copy.fields.inProgress}</option>
            </SelectField>
            <div className="sm:col-span-2">
              {actions('education', index, item.title, copy.editor.unnamed.study)}
            </div>
          </div>
        ))}
      </Section>

      <Section
        title={copy.editor.courses}
        description={copy.editor.coursesHint}
        action={
          <Button
            size="sm"
            onClick={() =>
              onChange((current) => ({
                ...current,
                courses: [
                  ...current.courses,
                  { id: newId('course'), title: '', institution: '', inProgress: false },
                ],
              }))
            }
          >
            <Plus />
            {copy.editor.addCourse}
          </Button>
        }
      >
        {resume.courses.map((item, index) => (
          <div key={item.id} className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-2">
            <TextField
              label={copy.fields.course}
              value={item.title}
              onChange={(e) => patchCourse(index, { title: e.target.value })}
            />
            <TextField
              label={copy.fields.courseInstitution}
              value={item.institution}
              onChange={(e) => patchCourse(index, { institution: e.target.value })}
            />
            <DateField
              label={copy.fields.courseFinished}
              hint={copy.fields.courseFinishedHint}
              placeholder="2025"
              example={copy.fields.courseFinishedExample}
              value={item.endDate ?? ''}
              schema={yearOrMonth}
              allowEmpty
              onCommit={(date) => patchCourse(index, { endDate: date || undefined })}
            />
            <TextField
              label={copy.fields.courseDetail}
              hint={copy.fields.courseDetailHint}
              value={item.detail ?? ''}
              onChange={(e) => patchCourse(index, { detail: e.target.value || undefined })}
            />
            <SelectField
              label={copy.fields.status}
              value={item.inProgress ? 'yes' : 'no'}
              onChange={(e) => patchCourse(index, { inProgress: e.target.value === 'yes' })}
            >
              <option value="no">{copy.fields.done}</option>
              <option value="yes">{copy.fields.inProgress}</option>
            </SelectField>
            <div className="sm:col-span-2">
              {actions('courses', index, item.title, copy.editor.unnamed.course)}
            </div>
          </div>
        ))}
      </Section>

      <Section title={copy.editor.skills}>
        <TextAreaField
          label={copy.fields.skills}
          hint={copy.fields.skillsHint}
          value={resume.skills.join('\n')}
          onChange={(e) =>
            onChange((current) => ({ ...current, skills: e.target.value.split('\n') }))
          }
        />
      </Section>

      <Section
        title={copy.editor.languages}
        action={
          <Button
            size="sm"
            onClick={() =>
              onChange((current) => ({
                ...current,
                languages: [...current.languages, { id: newId('lang'), name: '', level: '' }],
              }))
            }
          >
            <Plus />
            {copy.editor.addLanguage}
          </Button>
        }
      >
        <datalist id="language-levels">
          {LANGUAGE_LEVEL_SUGGESTIONS.map((level) => (
            <option key={level} value={level} />
          ))}
        </datalist>
        {resume.languages.map((item, index) => (
          <div key={item.id} className="flex flex-col gap-3 rounded-lg border border-border p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <TextField
                label={copy.fields.language}
                value={item.name}
                onChange={(e) => patchLanguage(index, { name: e.target.value })}
              />
              <TextField
                label={copy.fields.level}
                placeholder={copy.fields.levelPlaceholder}
                list="language-levels"
                value={item.level}
                onChange={(e) => patchLanguage(index, { level: e.target.value })}
              />
              {actions('languages', index, item.name, copy.editor.unnamed.language)}
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-medium text-muted-foreground">
                {copy.editor.languageAbilities}
              </legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {LANGUAGE_ABILITIES.map((ability) => (
                  <label key={ability} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={item.abilities?.includes(ability) ?? false}
                      onChange={(e) =>
                        patchLanguage(index, {
                          abilities: e.target.checked
                            ? [...(item.abilities ?? []), ability]
                            : (item.abilities ?? []).filter((a) => a !== ability),
                        })
                      }
                    />
                    {ABILITY_LABEL[ability]}
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{copy.editor.languageAbilitiesHint}</p>
              {languageLevel(item) ? (
                <p className="text-xs">
                  {copy.editor.languagePreview}{' '}
                  <span className="font-medium">{`${item.name || 'Idioma'} (${languageLevel(item)})`}</span>
                </p>
              ) : null}
            </fieldset>
          </div>
        ))}
      </Section>
    </div>
  )
}
