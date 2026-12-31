# LAW-SPEC: Poland 2026 Employment Notice Period — Wypowiedzenie (`pl-wypowiedzenie`)

## 1. Metadata & Effective Window
- **App Slug**: `pl-wypowiedzenie`
- **Jurisdiction**: Poland (PL — Państwowa Inspekcja Pracy / Ministerstwo Rodziny, Pracy i Polityki Społecznej)
- **Statute / Scheme**: Kodeks pracy (Ustawa z dnia 26 czerwca 1974 r. — Art. 30 § 2¹, Art. 34, Art. 36 § 1, Art. 37) — Statutory Notice Periods: < 6m = 2 Weeks (Ends Saturday), 6m–<3y = 1 Month (Ends Month-End), >= 3y = 3 Months (Ends Month-End); Probation 3d/1w/2w; Job-Search Leave 2d/3d
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: Calendar days / weeks / months (statutory end-date rules).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | ISAP / Sejm RP | Ustawa z dnia 26 czerwca 1974 r. — Kodeks pracy (Art. 30 § 2¹, Art. 34, Art. 36 § 1, Art. 37) | https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141 |
| S2 | Biznes.gov.pl / PIP | Wypowiedzenie umowy o pracę — okresy wypowiedzenia i terminy zakończenia umowy (2026) | https://www.biznes.gov.pl/pl/portal/00127 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `contractType` | enum | `indefinite_or_fixed` \| `probation` | `indefinite_or_fixed` | Indefinite & fixed-term share identical Art. 36 § 1 tiers; probation uses Art. 34. |
| `tenureMonths` | number | `>= 0` | `18` | Total employment tenure with the employer in months. |
| `noticeDate` | date | `YYYY-MM-DD` | `2026-03-10` | Date written notice is delivered to the other party. |

### 3.2 Core Statutory Rules (2026)
1. **Indefinite & Fixed-Term Contracts (Art. 36 § 1)**:
   - Tenure `< 6 months`: **`2 weeks`** (ends on a Saturday, Art. 30 § 2¹).
   - Tenure `6 months` to `< 36 months` (3 years): **`1 month`** (ends on the last day of a calendar month).
   - Tenure `>= 36 months` (3 years): **`3 months`** (ends on the last day of a calendar month).
2. **Probationary Contract (*Okres próbny*, Art. 34)**:
   - Duration `<= 2 weeks`: **`3 working days`**.
   - Duration `> 2 weeks` and `< 3 months`: **`1 week`** (ends Saturday).
   - Duration `3 months`: **`2 weeks`** (ends Saturday).
3. **Paid Job-Search Days (Art. 37, employer-initiated termination)**: `2 working days` for 2-week or 1-month notice; `3 working days` for 3-month notice.

### 3.3 Exact Calculation Algorithm
```text
if contractType == 'indefinite_or_fixed':
  if tenureMonths < 6: notice = '2 weeks'; endDate = Saturday after 2 full weeks (Sunday->Saturday)
  else if tenureMonths < 36: notice = '1 month'; endDate = last day of (noticeMonth + 1)
  else: notice = '3 months'; endDate = last day of (noticeMonth + 3)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Tenure 4m, notice Wed 2026-03-04 -> 2 weeks, ends Sat 2026-03-21)**: `contractType=indefinite_or_fixed, tenureMonths=4, noticeDate=2026-03-04, noticePeriod=2_weeks, endDate=2026-03-21` (S1, S2).
2. **Case 2 (Tenure 18m, notice 2026-03-10 -> 1 month, ends 2026-04-30, 2 job-search days)**: `contractType=indefinite_or_fixed, tenureMonths=18, noticeDate=2026-03-10, noticePeriod=1_month, endDate=2026-04-30, jobSearchDays=2` (S1, S2).
3. **Case 3 (Tenure 36m / 3y, notice 2026-03-15 -> 3 months, ends 2026-06-30, 3 job-search days)**: `contractType=indefinite_or_fixed, tenureMonths=36, noticeDate=2026-03-15, noticePeriod=3_months, endDate=2026-06-30, jobSearchDays=3` (S1, S2).
4. **Case 4 (Probation 3 months -> 2 weeks notice)**: `contractType=probation, probationMonths=3, noticePeriod=2_weeks` (S1).
5. **Case 5 (Probation 1 month -> 1 week notice)**: `contractType=probation, probationMonths=1, noticePeriod=1_week` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit (`MISMATCH`, `MED`)**: Notice periods (`2w` Sat, `1m`/`3m` month-end, probation `3d`/`1w`/`2w`) match Spot Checks 1–5, but Art. 37 paid job-search leave days (`2d` for `2w`/`1m`, `3d` for `3m` in Spot Checks 2–3) are missing.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found notice periods (2w Sat, 1m/3m month-end, probation 3d/1w/2w) match Cases 1-5, but Art. 37 paid job-search leave days (2d/3d) are missing. | S1, S2 |
