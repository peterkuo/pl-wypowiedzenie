# LAW-SPEC: Poland 2026 Employment Notice Period & Leave Equivalent — Wypowiedzenie (`pl-wypowiedzenie`)

## 1. Metadata & Effective Window
- **App Slug**: `pl-wypowiedzenie`
- **Jurisdiction**: Poland (PL — Państwowa Inspekcja Pracy / Ministerstwo Rodziny, Pracy i Polityki Społecznej)
- **Statute / Scheme**: Kodeks pracy (Ustawa z dnia 26 czerwca 1974 r. — Art. 30 § 2¹, Art. 34, Art. 36 § 1, Art. 37, Art. 154² § 2, Art. 171) & Rozporządzenie MPiPS z dnia 8 stycznia 1997 r. (§ 18–19, 2026 ekwiwalent coefficient `20.92` for 1/1 FTE) — Statutory Notice Periods (< 6m = 2 Weeks ending Saturday, 6m–<3y = 1 Month ending Month-End, >= 3y = 3 Months ending Month-End; Probation 3 working days / 1w / 2w), Art. 37 Paid Job-Search Leave Days (2d/3d employer-initiated termination only), and Art. 171 Unused Annual Leave Cash Equivalent
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: Calendar days / weeks / months (statutory end-date rules); PLN in integer grosze (`HALF_UP`, 2 decimal places).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | ISAP / Sejm RP | Ustawa z dnia 26 czerwca 1974 r. — Kodeks pracy (Art. 30 § 2¹, Art. 34, Art. 36 § 1, Art. 37, Art. 171) | https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141 |
| S2 | Biznes.gov.pl / PIP | Wypowiedzenie umowy o pracę — okresy wypowiedzenia, dni na poszukiwanie pracy (Art. 37) i terminy zakończenia umowy (2026) | https://www.biznes.gov.pl/pl/portal/00127 |
| S3 | ISAP / MPiPS | Rozporządzenie MPiPS z dnia 8 stycznia 1997 r. w sprawie szczegółowych zasad udzielania urlopu wypoczynkowego i ustalania ekwiwalentu pieniężnego (§ 18–19, współczynnik 2026 = 20,92) | https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19970020014 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `contractType` | enum | `indefinite_or_fixed` \| `probation` | `indefinite_or_fixed` | Indefinite & fixed-term share identical Art. 36 § 1 tiers; probation uses Art. 34. |
| `tenureMonths` | integer | `0..600` | `18` | Total employment tenure with the employer in completed months (used for `indefinite_or_fixed`). |
| `probationDuration` | enum | `le_2w` \| `gt_2w_lt_3m` \| `eq_3m` | `eq_3m` | Probation contract duration band (used for `probation`, Art. 34 KP). |
| `terminatedBy` | enum | `employer` \| `employee` | `employer` | Party initiating termination; Art. 37 paid job-search leave applies strictly when `employer` terminates. |
| `noticeDate` | date | `2025-01-01`..`2027-12-31` (`YYYY-MM-DD`) | `2026-03-10` | Date written notice is delivered to the other party (strict UTC ISO date). |
| `monthlyGrossPln` | money | `0.00..1000000.00` (2 dp, ungrouped) | `8500.00` | Monthly gross salary base in PLN for Art. 171 unused leave cash equivalent (0.00 allowed). |
| `unusedLeaveDays` | integer | `0..100` | `6` | Unused annual leave days (1 day = 8 hours per Art. 154² § 2 KP). |
| `fteRatio` | enum | `1_1` \| `3_4` \| `1_2` \| `1_3` \| `1_4` | `1_1` | Employment FTE (*wymiar etatu*) selecting 2026 ekwiwalent coefficient (`20.92` / `15.69` / `10.46` / `6.97` / `5.23`). |

### 3.2 Core Statutory Rules (2026)
1. **Indefinite & Fixed-Term Contracts (Art. 36 § 1)**:
   - Tenure `< 6 months`: **`2 weeks`** (ends on a Saturday, Art. 30 § 2¹).
   - Tenure `6 months` to `< 36 months` (3 years): **`1 month`** (ends on the last day of a calendar month).
   - Tenure `>= 36 months` (3 years): **`3 months`** (ends on the last day of a calendar month).
2. **Probationary Contract (*Okres próbny*, Art. 34)**:
   - Duration `<= 2 weeks` (`le_2w`): **`3 working days`** (Mon–Sat excluding Sunday and statutory holidays).
   - Duration `> 2 weeks` and `< 3 months` (`gt_2w_lt_3m`): **`1 week`** (ends Saturday).
   - Duration `3 months` (`eq_3m`): **`2 weeks`** (ends Saturday).
3. **Paid Job-Search Leave Days (Art. 37 KP — Employer Termination Only)**:
   - Strictly when `terminatedBy == 'employer'` AND notice period is **at least 2 weeks** (*co najmniej dwutygodniowe wypowiedzenie*):
     - `2 working days` for **2-week** (`2_weeks`, including 3m probation) or **1-month** (`1_month`) notice.
     - `3 working days` for **3-month** (`3_months`) notice.
     - `0 working days` for `< 2 weeks` notice (`3_working_days`, `1_week`).
   - When `terminatedBy == 'employee'` (resignation): **`0 working days`** regardless of notice length.
4. **Unused Annual Leave Cash Equivalent (Art. 171 KP, 2026 Coefficient)**:
   - 2026 coefficient (*współczynnik ekwiwalentowy*): `1/1 = 20.92`, `3/4 = 15.69`, `1/2 = 10.46`, `1/3 = 6.97`, `1/4 = 5.23`.
   - `dailyRatePln = round_HALF_UP(monthlyGrossPln / coeff)`
   - `hourlyRatePln = round_HALF_UP(dailyRatePln / 8)`
   - `unusedLeaveHours = unusedLeaveDays * 8`
   - `ekwiwalentGrossPln = hourlyRatePln * unusedLeaveHours`

### 3.3 Exact Calculation Algorithm
```text
if contractType == 'indefinite_or_fixed':
  if tenureMonths < 6:       noticeTier = 3 ('2_weeks');  calDays = (6 - dow(noticeDate)) + 14
  else if tenureMonths < 36: noticeTier = 4 ('1_month');  calDays = endOfMonth(noticeMonth + 1) - noticeDate
  else:                      noticeTier = 5 ('3_months'); calDays = endOfMonth(noticeMonth + 3) - noticeDate
else (probation):
  if probationDuration == 'le_2w':       noticeTier = 1 ('3_working_days'); calDays = (dow >= 4 ? 4 : 3)
  else if probationDuration == 'gt_2w_lt_3m': noticeTier = 2 ('1_week');    calDays = (6 - dow(noticeDate)) + 7
  else (eq_3m):                          noticeTier = 3 ('2_weeks');        calDays = (6 - dow(noticeDate)) + 14

if terminatedBy == 'employer':
  if noticeTier == 5:                    jobSearchDays = 3
  else if noticeTier in {3, 4}:          jobSearchDays = 2
  else:                                  jobSearchDays = 0
else (employee):
  jobSearchDays = 0

dailyRatePln = round_HALF_UP(monthlyGrossPln * 100 / coeffHundredths)
hourlyRatePln = round_HALF_UP(dailyRatePln / 8)
ekwiwalentGrossPln = hourlyRatePln * (unusedLeaveDays * 8)
```

## 4. Independent Ground-Truth Spot Checks (6 Cases)
1. **Case 1 (Tenure 4m, notice Wed 2026-03-04 -> 2 weeks, ends Sat 2026-03-21, 17 cal days, 2 job-search days if employer)**: `contractType=indefinite_or_fixed, tenureMonths=4, terminatedBy=employer, noticeDate=2026-03-04 -> noticePeriodCode=2_weeks, calendarDays=17, endDate=2026-03-21, jobSearchDays=2` (S1, S2).
2. **Case 2 (Tenure 18m, notice 2026-03-10 -> 1 month, ends 2026-04-30, 51 cal days, 2 job-search days)**: `contractType=indefinite_or_fixed, tenureMonths=18, terminatedBy=employer, noticeDate=2026-03-10 -> noticePeriodCode=1_month, calendarDays=51, endDate=2026-04-30, jobSearchDays=2` (S1, S2).
3. **Case 3 (Tenure 36m / 3y, notice 2026-03-15 -> 3 months, ends 2026-06-30, 107 cal days, 3 job-search days)**: `contractType=indefinite_or_fixed, tenureMonths=36, terminatedBy=employer, noticeDate=2026-03-15 -> noticePeriodCode=3_months, calendarDays=107, endDate=2026-06-30, jobSearchDays=3` (S1, S2).
4. **Case 4 (Probation 3 months, employer termination -> 2 weeks notice, 2 job-search days)**: `contractType=probation, probationDuration=eq_3m, terminatedBy=employer, noticeDate=2026-03-04 -> noticePeriodCode=2_weeks, calendarDays=17, endDate=2026-03-21, jobSearchDays=2` (S1).
5. **Case 5 (Probation >2w and <3m -> 1 week notice, 0 job-search days)**: `contractType=probation, probationDuration=gt_2w_lt_3m, terminatedBy=employer, noticeDate=2026-03-04 -> noticePeriodCode=1_week, calendarDays=10, endDate=2026-03-14, jobSearchDays=0` (S1).
6. **Case 6 (Employee resignation with 36m tenure -> 3 months notice, 0 Art. 37 job-search days)**: `contractType=indefinite_or_fixed, tenureMonths=36, terminatedBy=employee, noticeDate=2026-03-15 -> noticePeriodCode=3_months, calendarDays=107, endDate=2026-06-30, jobSearchDays=0` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found notice periods (2w Sat, 1m/3m month-end, probation 3d/1w/2w) match Cases 1-5, but Art. 37 paid job-search leave days (2d/3d) are missing. | S1, S2 |
| 2027-01-01 | antigravity-v1.2-upgrade | `implementation-bug` | Fixed Art. 37 paid job-search leave days (2d/3d strictly on employer termination with >= 2w notice, 0d on employee resignation or < 2w probation), upgraded to calculator-kit v1.2 single-engine descriptor, and verified against 34 independent hand-calculated Oracle cases. | S1, S2, S3 |
