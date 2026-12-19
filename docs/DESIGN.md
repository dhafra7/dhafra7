# Dhafra7 design reference

## CSS placement

Keep tokens, base elements, the site shell and reusable components in `app/globals.css`. Import a route’s own stylesheet from its page, as in `app/page.tsx` and `app/home.css`. For example, import `./season.css` in `app/season/page.tsx`. Plain CSS can stay loaded after navigation. Scope every route selector to a distinctive class such as `.season-calendar`.

## Tokens

| Use | Variables |
| --- | --- |
| Surfaces | `--paper` #F6F1EA, `--white` #FFF, `--night` #2A0F06, `--feature` #471E0F, `--fog` #FFF9F2 |
| Reading and rules | `--ink` #271B15, `--body` #5F534B for secondary text, `--line` #DCD2C6 for dividers, `--edge` #958579 for controls |
| Accents | `--sun` #D9531E for the mark, rules and dates, `--date-ink` #200B04 for small date text, `--soft` #FFB991 on dark surfaces |
| Controls | `--rust` #B23D13, `--rust-hover` #91300F, `--focus` #1760AD, `--radius` 2px. Use white button text only on rust or darker colours. |
| States | `--pending`, `--positive`, `--negative` each pair with a matching `-bg` variable. |
| Type | `--display` Anton 400 for uppercase titles and dates, `--sans` Inter Variable for body and controls, `--ar` Noto Kufi Arabic for Arabic. |
| Layout | `--pad` for outer margins, `--gutter` 24px or 12px on phones. Use 4, 8, 12, 16, 24, 32, 48 and 64px spacing, square photos and 1px rules. |

## Shared patterns

- **Layout.** A plain `main` is centred and capped at 1248px. For edge-to-edge bands use `main.full-bleed` with a `.wrap` inside each band. Use `.section` for vertical spacing and `.section-head` for a title with a link. For a heading with introductory text, put the title group and a paragraph in `.section-head.split`. The columns stack at 800px. Use `.grid` for responsive cards and `.row` for wrapping inline content.
- **Headers.** Group `.eyebrow`, `h1` and `.lead` in `.page-header` on working screens. Use `.label` for plain uppercase metadata. For recruitment, put `<LiwaBackdrop />` and a `.wrap` inside `.land.on-dark.intro`. Use `.intro-top` for an eyebrow and language switch. The layout supplies the home mark, navigation, skip link and footer.
- **Actions.** Use `.btn` for the primary action, `.btn.secondary` for an outline, `.btn.light` on dark backgrounds and `.btn.danger` for destructive actions. Group with `.actions`. Use `.go` with `<Arrow />` for text links and `<Arrow diagonal />` for external destinations.
- **Forms.** Use one `.sheet` per form and `.card` for independent panels. Pair `fieldset` and `legend` with an optional `.step` number. Use `.fields` for two columns, `.wide` to span both, and `label.field` around a control and its `small` hint. Use `.prompt` for group labels, `.check` around native checkboxes or radios, and `.send` for submit actions. Text inputs, selects and textareas use 16px text at weight 400 inside the heavier labels. Keep targets at least 44px, controls 48px and submit buttons 52px.
- **Phone actions.** In a full-width sheet, use `.send.sticky` to keep actions at the bottom of the viewport while the sheet is in view. The bar clears the phone’s safe area and stops before the footer.
- **Sign-in.** Use `.sheet.pin-form` with a `.pin-input` for the judge and organiser PINs. The input expands to the sheet width on phones.
- **Toggle chips.** Group `label.chip` elements in `.chips`. Each label contains a native checkbox or radio, an empty `<span className="box" aria-hidden="true" />` and the option text. The input supplies keyboard focus and checked state. Selected chips and emirate tiles share `--checkmark`.
- **Feedback.** Use `.notice` for context, `SimBanner` for simulation disclosures, `.success` for confirmation and `.error` with `role="alert"` for failures. Associate `.field-error` with its control using `aria-describedby`. Retain entries on failure and focus the confirmation heading on success.
- **Statuses.** Pair `.badge` with `.scheduled`, `.live` (being scored), `.reserve`, `.final`, `.selected` or `.failed`. Include text. Use `STATUS_LABEL` for challenges. Keep `.badge.simulation` separate from result status. A scheduled badge inside `.on-dark` uses light text. Use `.sel-status` with the application status, including `.shortlisted` and `.not-selected`, in both review and applicant views.
- **Tables.** Use scoped headers and `.num` for end-aligned figures. Pair an emirate icon with a name in `.team-line`: `TeamMascot` where the emirate is a team (leaderboard, results, judging, squads) and `EmirateLandmark` where it is a place (applications and selection). Pass `standings` and `challenges` to `Standings`. Use `compact` for totals only and `codes` for broadcast. A dash means unavailable. Keep zero scores visible. Positions appear after the first final result and first place is highlighted only above zero.
- **Stacked tables.** For long records, add `.stack-table` to the table and a matching `data-label` to each body cell. At 780px and below each row becomes a vertical list with the column names above the values. Empty cells disappear and the original column headers remain available to screen readers.
- **Arabic.** Use `.lang-switch` with the destination language in a `span` carrying its own `lang` attribute. Add `.on-photo` over a masthead image. Set `lang="ar" dir="rtl"` on the translated region. Use logical spacing and keep contacts, URLs and reference codes left-to-right with `dir="ltr"`.
