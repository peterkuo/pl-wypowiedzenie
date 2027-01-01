'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pl-wypowiedzenie",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PL",
    "jurisdiction": "Poland (Kodeks pracy / PIP)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ministerstwo Rodziny, Pracy i Polityki Społecznej / Państwowa Inspekcja Pracy (Kodeks pracy)",
    "officialUrl": "https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Warsaw",
    "sources": [
      "ISAP / Sejm RP — Kodeks pracy (Art. 30 § 2¹, Art. 34, Art. 36 § 1, Art. 37, Art. 171).",
      "Biznes.gov.pl / PIP — Wypowiedzenie umowy o pracę: okresy wypowiedzenia, dni na poszukiwanie pracy (Art. 37) i ekwiwalent za urlop (współczynnik 2026: 20,92)."
    ],
    "exclusions": [
      "Does not compute PIT/ZUS net withholding on unused leave cash equivalent or employer Art. 36¹ § 1 unilateral shortening compensation.",
      "Does not adjust 3-working-day probation notice for rare statutory public holidays inside the 3-day window in the pure calendar-day count (noted in UI)."
    ],
    "assumptions": [
      "Week-based notice ends on Saturday (Art. 30 § 2¹ KP); month-based notice ends on the last day of the calendar month.",
      "Art. 37 paid job-search leave days (2 working days for 2w/1m, 3 working days for 3m) apply strictly to employer-initiated terminations with at least 2 weeks of notice.",
      "Art. 171 unused leave cash equivalent uses the 2026 coefficient (20.92 for 1/1 FTE, proportional for part-time) and 8-hour statutory leave day (Art. 154² § 2 KP), rounded HALF_UP in integer grosze."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "pl-wypowiedzenie-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pl2026"
    }
  ],
  "format": {
    "currency": "PLN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "contractType",
      "type": "enum",
      "options": [
        "indefinite_or_fixed",
        "probation"
      ],
      "default": "indefinite_or_fixed",
      "privacy": "private",
      "required": true
    },
    {
      "id": "tenureMonths",
      "type": "integer",
      "min": "0",
      "max": "600",
      "default": "18",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "probationDuration",
      "type": "enum",
      "options": [
        "le_2w",
        "gt_2w_lt_3m",
        "eq_3m"
      ],
      "default": "eq_3m",
      "privacy": "private",
      "required": true
    },
    {
      "id": "terminatedBy",
      "type": "enum",
      "options": [
        "employer",
        "employee"
      ],
      "default": "employer",
      "privacy": "private",
      "required": true
    },
    {
      "id": "noticeDate",
      "type": "date",
      "default": "2026-03-10",
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyGrossPln",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "8500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "unusedLeaveDays",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fteRatio",
      "type": "enum",
      "options": [
        "1_1",
        "3_4",
        "1_2",
        "1_3",
        "1_4"
      ],
      "default": "1_1",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "pl2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "three": "3",
      "four": "4",
      "five": "5",
      "six": "6",
      "seven": "7",
      "eight": "8",
      "fourteen": "14",
      "thirtySix": "36",
      "hundred": "100",
      "epochPrevDay": "2024-12-31",
      "epochSunday": "2024-12-29",
      "tenureBaseDate": "2025-01-01",
      "validContractTable": {
        "indefinite_or_fixed": "1",
        "probation": "1"
      },
      "contractCodeTable": {
        "indefinite_or_fixed": "1",
        "probation": "2"
      },
      "validProbTable": {
        "le_2w": "1",
        "gt_2w_lt_3m": "1",
        "eq_3m": "1"
      },
      "probTierTable": {
        "le_2w": "1",
        "gt_2w_lt_3m": "2",
        "eq_3m": "3"
      },
      "validTermByTable": {
        "employer": "1",
        "employee": "1"
      },
      "termByCodeTable": {
        "employer": "1",
        "employee": "2"
      },
      "validFteTable": {
        "1_1": "1",
        "3_4": "1",
        "1_2": "1",
        "1_3": "1",
        "1_4": "1"
      },
      "coeffHundredthsTable": {
        "1_1": "2092",
        "3_4": "1569",
        "1_2": "1046",
        "1_3": "697",
        "1_4": "523"
      },
      "monthEndPlus1DayIndex": {
        "0": "59",
        "1": "90",
        "2": "120",
        "3": "151",
        "4": "181",
        "5": "212",
        "6": "243",
        "7": "273",
        "8": "304",
        "9": "334",
        "10": "365",
        "11": "396",
        "12": "424",
        "13": "455",
        "14": "485",
        "15": "516",
        "16": "546",
        "17": "577",
        "18": "608",
        "19": "638",
        "20": "669",
        "21": "699",
        "22": "730",
        "23": "761",
        "24": "789",
        "25": "820",
        "26": "850",
        "27": "881",
        "28": "911",
        "29": "942",
        "30": "973",
        "31": "1003",
        "32": "1034",
        "33": "1064",
        "34": "1095",
        "35": "1126"
      },
      "monthEndPlus3DayIndex": {
        "0": "120",
        "1": "151",
        "2": "181",
        "3": "212",
        "4": "243",
        "5": "273",
        "6": "304",
        "7": "334",
        "8": "365",
        "9": "396",
        "10": "424",
        "11": "455",
        "12": "485",
        "13": "516",
        "14": "546",
        "15": "577",
        "16": "608",
        "17": "638",
        "18": "669",
        "19": "699",
        "20": "730",
        "21": "761",
        "22": "789",
        "23": "820",
        "24": "850",
        "25": "881",
        "26": "911",
        "27": "942",
        "28": "973",
        "29": "1003",
        "30": "1034",
        "31": "1064",
        "32": "1095",
        "33": "1126",
        "34": "1155",
        "35": "1186"
      }
    }
  },
  "nodes": [
    {
      "id": "contractValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validContractTable",
        "$in.contractType"
      ]
    },
    {
      "id": "guardContract",
      "op": "round.clamp",
      "args": [
        "$n.contractValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "contractType"
    },
    {
      "id": "guardTenure",
      "op": "round.clamp",
      "args": [
        "$in.tenureMonths"
      ],
      "hardMin": "0",
      "hardMax": "600",
      "errorField": "tenureMonths"
    },
    {
      "id": "probValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validProbTable",
        "$in.probationDuration"
      ]
    },
    {
      "id": "guardProb",
      "op": "round.clamp",
      "args": [
        "$n.probValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "probationDuration"
    },
    {
      "id": "termByValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validTermByTable",
        "$in.terminatedBy"
      ]
    },
    {
      "id": "guardTermBy",
      "op": "round.clamp",
      "args": [
        "$n.termByValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "terminatedBy"
    },
    {
      "id": "guardGross",
      "op": "round.clamp",
      "args": [
        "$in.monthlyGrossPln"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "monthlyGrossPln"
    },
    {
      "id": "guardLeaveDays",
      "op": "round.clamp",
      "args": [
        "$in.unusedLeaveDays"
      ],
      "hardMin": "0",
      "hardMax": "100",
      "errorField": "unusedLeaveDays"
    },
    {
      "id": "fteValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validFteTable",
        "$in.fteRatio"
      ]
    },
    {
      "id": "guardFte",
      "op": "round.clamp",
      "args": [
        "$n.fteValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "fteRatio"
    },
    {
      "id": "noticeEpochSpan",
      "op": "date.days",
      "includeStart": false,
      "includeEnd": true,
      "args": [
        "$p.epochPrevDay",
        "$in.noticeDate"
      ],
      "errorField": "noticeDate"
    },
    {
      "id": "guardNoticeDate",
      "op": "round.clamp",
      "args": [
        "$n.noticeEpochSpan.calendarDays"
      ],
      "hardMin": "1",
      "hardMax": "1095",
      "errorField": "noticeDate"
    },
    {
      "id": "noticeSunSpan",
      "op": "date.days",
      "includeStart": false,
      "includeEnd": true,
      "args": [
        "$p.epochSunday",
        "$in.noticeDate"
      ],
      "requires": [
        "$n.guardNoticeDate"
      ]
    },
    {
      "id": "weeksSinceSun",
      "op": "math.divRound",
      "rounding": "FLOOR",
      "args": [
        "$n.noticeSunSpan.calendarDays",
        "$p.seven"
      ]
    },
    {
      "id": "weeksTimes7",
      "op": "math.mul",
      "args": [
        "$n.weeksSinceSun",
        "$p.seven"
      ]
    },
    {
      "id": "noticeDow",
      "op": "math.sub",
      "args": [
        "$n.noticeSunSpan.calendarDays",
        "$n.weeksTimes7"
      ]
    },
    {
      "id": "daysToSat",
      "op": "math.sub",
      "args": [
        "$p.six",
        "$n.noticeDow"
      ]
    },
    {
      "id": "calDays1w",
      "op": "math.add",
      "args": [
        "$n.daysToSat",
        "$p.seven"
      ]
    },
    {
      "id": "calDays2w",
      "op": "math.add",
      "args": [
        "$n.daysToSat",
        "$p.fourteen"
      ]
    },
    {
      "id": "crossesSunday",
      "op": "logic.gte",
      "args": [
        "$n.noticeDow",
        "$p.four"
      ]
    },
    {
      "id": "calDays3wdRaw",
      "op": "logic.if",
      "args": [
        "$n.crossesSunday",
        "$p.four",
        "$p.three"
      ]
    },
    {
      "id": "calDays3wd",
      "op": "math.add",
      "args": [
        "$n.calDays3wdRaw",
        "$p.zero"
      ]
    },
    {
      "id": "noticeMonthTenure",
      "op": "date.tenure",
      "args": [
        "$p.tenureBaseDate",
        "$in.noticeDate"
      ],
      "requires": [
        "$n.guardNoticeDate"
      ]
    },
    {
      "id": "endIdx1mRaw",
      "op": "lookup.exact",
      "args": [
        "$p.monthEndPlus1DayIndex",
        "$n.noticeMonthTenure.fullMonths"
      ]
    },
    {
      "id": "endIdx3mRaw",
      "op": "lookup.exact",
      "args": [
        "$p.monthEndPlus3DayIndex",
        "$n.noticeMonthTenure.fullMonths"
      ]
    },
    {
      "id": "calDays1m",
      "op": "math.sub",
      "args": [
        "$n.endIdx1mRaw",
        "$n.guardNoticeDate"
      ]
    },
    {
      "id": "calDays3m",
      "op": "math.sub",
      "args": [
        "$n.endIdx3mRaw",
        "$n.guardNoticeDate"
      ]
    },
    {
      "id": "contractCode",
      "op": "lookup.exact",
      "args": [
        "$p.contractCodeTable",
        "$in.contractType"
      ],
      "requires": [
        "$n.guardContract"
      ]
    },
    {
      "id": "isStandard",
      "op": "logic.eq",
      "args": [
        "$n.contractCode",
        "$p.one"
      ]
    },
    {
      "id": "isUnder6m",
      "op": "logic.lt",
      "args": [
        "$n.guardTenure",
        "$p.six"
      ]
    },
    {
      "id": "isUnder36m",
      "op": "logic.lt",
      "args": [
        "$n.guardTenure",
        "$p.thirtySix"
      ]
    },
    {
      "id": "stdTier1or3",
      "op": "logic.if",
      "args": [
        "$n.isUnder36m",
        "$p.four",
        "$p.five"
      ]
    },
    {
      "id": "stdTier",
      "op": "logic.if",
      "args": [
        "$n.isUnder6m",
        "$p.three",
        "$n.stdTier1or3"
      ]
    },
    {
      "id": "probTier",
      "op": "lookup.exact",
      "args": [
        "$p.probTierTable",
        "$in.probationDuration"
      ],
      "requires": [
        "$n.guardProb"
      ]
    },
    {
      "id": "noticeTierRaw",
      "op": "logic.if",
      "args": [
        "$n.isStandard",
        "$n.stdTier",
        "$n.probTier"
      ]
    },
    {
      "id": "noticeTier",
      "op": "math.add",
      "args": [
        "$n.noticeTierRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isTier1",
      "op": "logic.eq",
      "args": [
        "$n.noticeTier",
        "$p.one"
      ]
    },
    {
      "id": "isTier2",
      "op": "logic.eq",
      "args": [
        "$n.noticeTier",
        "$p.two"
      ]
    },
    {
      "id": "isTier3",
      "op": "logic.eq",
      "args": [
        "$n.noticeTier",
        "$p.three"
      ]
    },
    {
      "id": "isTier4",
      "op": "logic.eq",
      "args": [
        "$n.noticeTier",
        "$p.four"
      ]
    },
    {
      "id": "isTier5",
      "op": "logic.eq",
      "args": [
        "$n.noticeTier",
        "$p.five"
      ]
    },
    {
      "id": "code45",
      "op": "logic.if",
      "args": [
        "$n.isTier4",
        {
          "literal": "1_month"
        },
        {
          "literal": "3_months"
        }
      ]
    },
    {
      "id": "code345",
      "op": "logic.if",
      "args": [
        "$n.isTier3",
        {
          "literal": "2_weeks"
        },
        "$n.code45"
      ]
    },
    {
      "id": "code2345",
      "op": "logic.if",
      "args": [
        "$n.isTier2",
        {
          "literal": "1_week"
        },
        "$n.code345"
      ]
    },
    {
      "id": "noticePeriodCode",
      "op": "logic.if",
      "args": [
        "$n.isTier1",
        {
          "literal": "3_working_days"
        },
        "$n.code2345"
      ]
    },
    {
      "id": "cal45",
      "op": "logic.if",
      "args": [
        "$n.isTier4",
        "$n.calDays1m",
        "$n.calDays3m"
      ]
    },
    {
      "id": "cal345",
      "op": "logic.if",
      "args": [
        "$n.isTier3",
        "$n.calDays2w",
        "$n.cal45"
      ]
    },
    {
      "id": "cal2345",
      "op": "logic.if",
      "args": [
        "$n.isTier2",
        "$n.calDays1w",
        "$n.cal345"
      ]
    },
    {
      "id": "calendarDays",
      "op": "logic.if",
      "args": [
        "$n.isTier1",
        "$n.calDays3wd",
        "$n.cal2345"
      ]
    },
    {
      "id": "termByCode",
      "op": "lookup.exact",
      "args": [
        "$p.termByCodeTable",
        "$in.terminatedBy"
      ],
      "requires": [
        "$n.guardTermBy"
      ]
    },
    {
      "id": "isEmployerTerm",
      "op": "logic.eq",
      "args": [
        "$n.termByCode",
        "$p.one"
      ]
    },
    {
      "id": "is2wOr1m",
      "op": "logic.or",
      "args": [
        "$n.isTier3",
        "$n.isTier4"
      ]
    },
    {
      "id": "empJobSearch2or0",
      "op": "logic.if",
      "args": [
        "$n.is2wOr1m",
        "$p.two",
        "$p.zero"
      ]
    },
    {
      "id": "empJobSearchDays",
      "op": "logic.if",
      "args": [
        "$n.isTier5",
        "$p.three",
        "$n.empJobSearch2or0"
      ]
    },
    {
      "id": "jobSearchDaysRaw",
      "op": "logic.if",
      "args": [
        "$n.isEmployerTerm",
        "$n.empJobSearchDays",
        "$p.zero"
      ]
    },
    {
      "id": "jobSearchDays",
      "op": "math.add",
      "args": [
        "$n.jobSearchDaysRaw",
        "$p.zero"
      ]
    },
    {
      "id": "art37Eligible",
      "op": "logic.gt",
      "args": [
        "$n.jobSearchDays",
        "$p.zero"
      ]
    },
    {
      "id": "coeffHundredthsRaw",
      "op": "lookup.exact",
      "args": [
        "$p.coeffHundredthsTable",
        "$in.fteRatio"
      ],
      "requires": [
        "$n.guardFte"
      ]
    },
    {
      "id": "coeffHundredths",
      "op": "math.add",
      "args": [
        "$n.coeffHundredthsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "dailyRatePln",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardGross",
        "$p.hundred",
        "$n.coeffHundredths"
      ]
    },
    {
      "id": "hourlyRatePln",
      "op": "math.divRound",
      "args": [
        "$n.dailyRatePln",
        "$p.eight"
      ]
    },
    {
      "id": "unusedLeaveHours",
      "op": "math.mul",
      "args": [
        "$n.guardLeaveDays",
        "$p.eight"
      ]
    },
    {
      "id": "ekwiwalentGrossPln",
      "op": "math.mul",
      "args": [
        "$n.hourlyRatePln",
        "$n.unusedLeaveHours"
      ]
    }
  ],
  "outputs": [
    {
      "id": "calendarDays",
      "ref": "$n.calendarDays",
      "type": "integer",
      "primary": true
    },
    {
      "id": "noticeTier",
      "ref": "$n.noticeTier",
      "type": "integer",
      "primary": false
    },
    {
      "id": "noticePeriodCode",
      "ref": "$n.noticePeriodCode",
      "type": "text",
      "primary": false
    },
    {
      "id": "jobSearchDays",
      "ref": "$n.jobSearchDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "art37Eligible",
      "ref": "$n.art37Eligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "coeffHundredths",
      "ref": "$n.coeffHundredths",
      "type": "integer",
      "primary": false
    },
    {
      "id": "dailyRatePln",
      "ref": "$n.dailyRatePln",
      "type": "money",
      "primary": false
    },
    {
      "id": "hourlyRatePln",
      "ref": "$n.hourlyRatePln",
      "type": "money",
      "primary": false
    },
    {
      "id": "unusedLeaveHours",
      "ref": "$n.unusedLeaveHours",
      "type": "integer",
      "primary": false
    },
    {
      "id": "ekwiwalentGrossPln",
      "ref": "$n.ekwiwalentGrossPln",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
