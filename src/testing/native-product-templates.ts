// Synthetic defaults captured from the isolated Bancro MySQL API on 4 December 2026.
// No customer records or credentials are included.
export const nativeProductTemplates: any = {
  "loanProductsTemplate": {
    "includeInBorrowerCycle": false,
    "useBorrowerCycle": false,
    "currency": {
      "code": "",
      "name": "",
      "decimalPlaces": 0,
      "inMultiplesOf": 0,
      "displaySymbol": "",
      "nameCode": "",
      "displayLabel": " []"
    },
    "repaymentFrequencyType": {
      "id": 2,
      "code": "repaymentFrequency.periodFrequencyType.months",
      "value": "Months"
    },
    "interestRateFrequencyType": {
      "id": 2,
      "code": "interestRateFrequency.periodFrequencyType.months",
      "value": "Per month"
    },
    "isLinkedToFloatingInterestRates": false,
    "isFloatingInterestRateCalculationAllowed": false,
    "allowVariableInstallments": false,
    "amortizationType": {
      "id": 1,
      "code": "amortizationType.equal.installments",
      "value": "Equal installments"
    },
    "interestType": {
      "id": 0,
      "code": "interestType.declining.balance",
      "value": "Declining Balance"
    },
    "interestCalculationPeriodType": {
      "id": 1,
      "code": "interestCalculationPeriodType.same.as.repayment.period",
      "value": "Same as repayment period"
    },
    "daysInMonthType": {
      "id": 1,
      "code": "DaysInMonthType.actual",
      "value": "Actual"
    },
    "daysInYearType": {
      "id": 1,
      "code": "DaysInYearType.actual",
      "value": "Actual"
    },
    "isInterestRecalculationEnabled": false,
    "interestRecalculationData": {
      "interestRecalculationCompoundingType": {
        "id": 0,
        "code": "interestRecalculationCompoundingMethod.none",
        "value": "None"
      },
      "rescheduleStrategyType": {
        "id": 3,
        "code": "loanRescheduleStrategyMethod.reduce.emi.amount",
        "value": "Reduce EMI amount"
      },
      "isArrearsBasedOnOriginalSchedule": false,
      "isCompoundingToBePostedAsTransaction": false,
      "preClosureInterestCalculationStrategy": {
        "id": 1,
        "code": "loanPreClosureInterestCalculationStrategy.tillPreClosureDate",
        "value": "Till Pre-Close Date"
      },
      "allowCompoundingOnEod": false
    },
    "canDefineInstallmentAmount": false,
    "repaymentStartDateType": {
      "id": 1,
      "code": "repaymentStartDateType.disbursementDate",
      "value": "Disbursement Date"
    },
    "principalVariationsForBorrowerCycle": [],
    "interestRateVariationsForBorrowerCycle": [],
    "numberOfRepaymentVariationsForBorrowerCycle": [],
    "accountingRule": {
      "id": 1,
      "code": "accountingRuleType.none",
      "value": "NONE"
    },
    "canUseForTopup": false,
    "isRatesEnabled": false,
    "paymentTypeOptions": [
      {
        "id": 1,
        "name": "Money Transfer",
        "description": "Money Transfer",
        "isCashPayment": false,
        "position": 1,
        "isSystemDefined": false
      },
      {
        "id": 2,
        "name": "Repayment Adjustment Chargeback",
        "description": "Repayment Adjustment Chargeback",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_CHARGEBACK",
        "isSystemDefined": true
      },
      {
        "id": 3,
        "name": "Repayment Adjustment Refund",
        "description": "Repayment Adjustment Refund",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_REFUND",
        "isSystemDefined": true
      }
    ],
    "currencyOptions": [
      {
        "code": "USD",
        "name": "US Dollar",
        "decimalPlaces": 2,
        "displaySymbol": "$",
        "nameCode": "currency.USD",
        "displayLabel": "US Dollar ($)"
      }
    ],
    "repaymentFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "repaymentFrequency.periodFrequencyType.days",
        "value": "Days"
      },
      {
        "id": 1,
        "code": "repaymentFrequency.periodFrequencyType.weeks",
        "value": "Weeks"
      },
      {
        "id": 2,
        "code": "repaymentFrequency.periodFrequencyType.months",
        "value": "Months"
      }
    ],
    "interestRateFrequencyTypeOptions": [
      {
        "id": 2,
        "code": "interestRateFrequency.periodFrequencyType.months",
        "value": "Per month"
      },
      {
        "id": 3,
        "code": "interestRateFrequency.periodFrequencyType.years",
        "value": "Per year"
      },
      {
        "id": 4,
        "code": "interestRateFrequency.periodFrequencyType.whole_term",
        "value": "Whole term"
      }
    ],
    "amortizationTypeOptions": [
      {
        "id": 1,
        "code": "amortizationType.equal.installments",
        "value": "Equal installments"
      },
      {
        "id": 0,
        "code": "amortizationType.equal.principal",
        "value": "Equal principal payments"
      }
    ],
    "interestTypeOptions": [
      {
        "id": 1,
        "code": "interestType.flat",
        "value": "Flat"
      },
      {
        "id": 0,
        "code": "interestType.declining.balance",
        "value": "Declining Balance"
      }
    ],
    "interestCalculationPeriodTypeOptions": [
      {
        "id": 0,
        "code": "interestCalculationPeriodType.daily",
        "value": "Daily"
      },
      {
        "id": 1,
        "code": "interestCalculationPeriodType.same.as.repayment.period",
        "value": "Same as repayment period"
      }
    ],
    "transactionProcessingStrategyOptions": [
      {
        "code": "creocore-strategy",
        "name": "Creocore Unique"
      },
      {
        "code": "early-repayment-strategy",
        "name": "Early Repayment Strategy"
      },
      {
        "code": "mifos-standard-strategy",
        "name": "Penalties, Fees, Interest, Principal order"
      },
      {
        "code": "heavensfamily-strategy",
        "name": "HeavensFamily Unique"
      },
      {
        "code": "interest-principal-penalties-fees-order-strategy",
        "name": "Interest, Principal, Penalties, Fees Order"
      },
      {
        "code": "principal-interest-penalties-fees-order-strategy",
        "name": "Principal, Interest, Penalties, Fees Order"
      },
      {
        "code": "rbi-india-strategy",
        "name": "Overdue/Due Fee/Int,Principal"
      },
      {
        "code": "due-penalty-fee-interest-principal-in-advance-principal-penalty-fee-interest-strategy",
        "name": "Due penalty, fee, interest, principal, In advance principal, penalty, fee, interest"
      },
      {
        "code": "due-penalty-interest-principal-fee-in-advance-penalty-interest-principal-fee-strategy",
        "name": "Due penalty, interest, principal, fee, In advance penalty, interest, principal, fee"
      },
      {
        "code": "advanced-payment-allocation-strategy",
        "name": "Advanced payment allocation strategy"
      }
    ],
    "accountingRuleOptions": [
      {
        "id": 1,
        "code": "accountingRuleType.none",
        "value": "NONE"
      },
      {
        "id": 2,
        "code": "accountingRuleType.cash",
        "value": "CASH BASED"
      },
      {
        "id": 3,
        "code": "accountingRuleType.accrual.periodic",
        "value": "ACCRUAL PERIODIC"
      },
      {
        "id": 4,
        "code": "accountingRuleType.accrual.upfront",
        "value": "ACCRUAL UPFRONT"
      }
    ],
    "accountingMappingOptions": {},
    "valueConditionTypeOptions": [
      {
        "id": 2,
        "code": "LoanProductValueConditionType.equal",
        "value": "equals"
      },
      {
        "id": 3,
        "code": "LoanProductValueConditionType.greaterThan",
        "value": "greater than"
      }
    ],
    "daysInMonthTypeOptions": [
      {
        "id": 1,
        "code": "DaysInMonthType.actual",
        "value": "Actual"
      },
      {
        "id": 30,
        "code": "DaysInMonthType.days360",
        "value": "30 Days"
      }
    ],
    "daysInYearTypeOptions": [
      {
        "id": 1,
        "code": "DaysInYearType.actual",
        "value": "Actual"
      },
      {
        "id": 360,
        "code": "DaysInYearType.days360",
        "value": "360 Days"
      },
      {
        "id": 364,
        "code": "DaysInYearType.days364",
        "value": "364 Days"
      },
      {
        "id": 365,
        "code": "DaysInYearType.days365",
        "value": "365 Days"
      }
    ],
    "interestRecalculationCompoundingTypeOptions": [
      {
        "id": 0,
        "code": "interestRecalculationCompoundingMethod.none",
        "value": "None"
      },
      {
        "id": 2,
        "code": "interestRecalculationCompoundingMethod.fee",
        "value": "Fee"
      },
      {
        "id": 1,
        "code": "interestRecalculationCompoundingMethod.interest",
        "value": "Interest"
      },
      {
        "id": 3,
        "code": "interestRecalculationCompoundingMethod.interest.and.fee",
        "value": "Fee and Interest"
      }
    ],
    "interestRecalculationNthDayTypeOptions": [
      {
        "id": 1,
        "code": "interestRecalculationCompounding.nthDayType.one",
        "value": "first"
      },
      {
        "id": 2,
        "code": "interestRecalculationCompounding.nthDayType.two",
        "value": "second"
      },
      {
        "id": 3,
        "code": "interestRecalculationCompounding.nthDayType.three",
        "value": "third"
      },
      {
        "id": 4,
        "code": "interestRecalculationCompounding.nthDayType.four",
        "value": "fourth"
      },
      {
        "id": -1,
        "code": "interestRecalculationCompounding.nthDayType.last",
        "value": "last"
      }
    ],
    "interestRecalculationDayOfWeekTypeOptions": [
      {
        "id": 7,
        "code": "interestRecalculationCompounding.weekDayType.sunday",
        "value": "SUNDAY"
      },
      {
        "id": 1,
        "code": "interestRecalculationCompounding.weekDayType.monday",
        "value": "MONDAY"
      },
      {
        "id": 2,
        "code": "interestRecalculationCompounding.weekDayType.tuesday",
        "value": "TUESDAY"
      },
      {
        "id": 3,
        "code": "interestRecalculationCompounding.weekDayType.wednesday",
        "value": "WEDNESDAY"
      },
      {
        "id": 4,
        "code": "interestRecalculationCompounding.weekDayType.thursday",
        "value": "THURSDAY"
      },
      {
        "id": 5,
        "code": "interestRecalculationCompounding.weekDayType.friday",
        "value": "FRIDAY"
      },
      {
        "id": 6,
        "code": "interestRecalculationCompounding.weekDayType.saturday",
        "value": "SATURDAY"
      }
    ],
    "rescheduleStrategyTypeOptions": [
      {
        "id": 3,
        "code": "loanRescheduleStrategyMethod.reduce.emi.amount",
        "value": "Reduce EMI amount"
      },
      {
        "id": 2,
        "code": "loanRescheduleStrategyMethod.reduce.number.of.installments",
        "value": "Reduce number of installments"
      },
      {
        "id": 1,
        "code": "loanRescheduleStrategyMethod.reschedule.next.repayments",
        "value": "Reschedule next repayments"
      }
    ],
    "preClosureInterestCalculationStrategyOptions": [
      {
        "id": 1,
        "code": "loanPreClosureInterestCalculationStrategy.tillPreClosureDate",
        "value": "Till Pre-Close Date"
      },
      {
        "id": 2,
        "code": "loanPreClosureInterestCalculationStrategy.tillRestFrequencyDate",
        "value": "Till Rest Frequency Date"
      }
    ],
    "advancedPaymentAllocationTransactionTypes": [
      {
        "id": 1,
        "code": "DEFAULT",
        "value": "Default"
      },
      {
        "id": 2,
        "code": "REPAYMENT",
        "value": "Repayment"
      },
      {
        "id": 3,
        "code": "DOWN_PAYMENT",
        "value": "Down payment"
      },
      {
        "id": 4,
        "code": "MERCHANT_ISSUED_REFUND",
        "value": "Merchant issued refund"
      },
      {
        "id": 5,
        "code": "PAYOUT_REFUND",
        "value": "Payout refund"
      },
      {
        "id": 6,
        "code": "GOODWILL_CREDIT",
        "value": "Goodwill credit"
      },
      {
        "id": 7,
        "code": "CHARGE_REFUND",
        "value": "Charge refund"
      },
      {
        "id": 8,
        "code": "CHARGE_ADJUSTMENT",
        "value": "Charge adjustment"
      },
      {
        "id": 9,
        "code": "WAIVE_INTEREST",
        "value": "Waive interest"
      },
      {
        "id": 10,
        "code": "CHARGE_PAYMENT",
        "value": "Charge payment"
      },
      {
        "id": 11,
        "code": "REFUND_FOR_ACTIVE_LOAN",
        "value": "Refund for active loan"
      }
    ],
    "advancedPaymentAllocationFutureInstallmentAllocationRules": [
      {
        "id": 1,
        "code": "NEXT_INSTALLMENT",
        "value": "Next installment"
      },
      {
        "id": 2,
        "code": "LAST_INSTALLMENT",
        "value": "Last installment"
      },
      {
        "id": 3,
        "code": "REAMORTIZATION",
        "value": "Reamortization"
      }
    ],
    "advancedPaymentAllocationTypes": [
      {
        "id": 1,
        "code": "PAST_DUE_PENALTY",
        "value": "Past due penalty"
      },
      {
        "id": 2,
        "code": "PAST_DUE_FEE",
        "value": "Past due fee"
      },
      {
        "id": 3,
        "code": "PAST_DUE_PRINCIPAL",
        "value": "Past due principal"
      },
      {
        "id": 4,
        "code": "PAST_DUE_INTEREST",
        "value": "Past due interest"
      },
      {
        "id": 5,
        "code": "DUE_PENALTY",
        "value": "Due penalty"
      },
      {
        "id": 6,
        "code": "DUE_FEE",
        "value": "Due fee"
      },
      {
        "id": 7,
        "code": "DUE_PRINCIPAL",
        "value": "Due principal"
      },
      {
        "id": 8,
        "code": "DUE_INTEREST",
        "value": "Due interest"
      },
      {
        "id": 9,
        "code": "IN_ADVANCE_PENALTY",
        "value": "In advance penalty"
      },
      {
        "id": 10,
        "code": "IN_ADVANCE_FEE",
        "value": "In advance fee"
      },
      {
        "id": 11,
        "code": "IN_ADVANCE_PRINCIPAL",
        "value": "In advance principal"
      },
      {
        "id": 12,
        "code": "IN_ADVANCE_INTEREST",
        "value": "In advanced interest"
      }
    ],
    "creditAllocationTransactionTypes": [
      {
        "id": 1,
        "code": "CHARGEBACK",
        "value": "Chargeback"
      }
    ],
    "creditAllocationAllocationTypes": [
      {
        "id": 1,
        "code": "PENALTY",
        "value": "Penalty"
      },
      {
        "id": 2,
        "code": "FEE",
        "value": "Fee"
      },
      {
        "id": 3,
        "code": "PRINCIPAL",
        "value": "Principal"
      },
      {
        "id": 4,
        "code": "INTEREST",
        "value": "Interest"
      }
    ],
    "loanScheduleTypeOptions": [
      {
        "id": 1,
        "code": "CUMULATIVE",
        "value": "Cumulative"
      },
      {
        "id": 2,
        "code": "PROGRESSIVE",
        "value": "Progressive"
      }
    ],
    "loanScheduleProcessingTypeOptions": [
      {
        "id": 1,
        "code": "HORIZONTAL",
        "value": "Horizontal"
      },
      {
        "id": 2,
        "code": "VERTICAL",
        "value": "Vertical"
      }
    ],
    "interestRecalculationFrequencyTypeOptions": [
      {
        "id": 1,
        "code": "interestRecalculationFrequencyType.same.as.repayment.period",
        "value": "Same as repayment period"
      },
      {
        "id": 2,
        "code": "interestRecalculationFrequencyType.daily",
        "value": "Daily"
      },
      {
        "id": 3,
        "code": "interestRecalculationFrequencyType.weekly",
        "value": "Weekly"
      },
      {
        "id": 4,
        "code": "interestRecalculationFrequencyType.monthly",
        "value": "Monthly"
      }
    ],
    "floatingRateOptions": [],
    "repaymentStartDateTypeOptions": [
      {
        "id": 1,
        "code": "repaymentStartDateType.disbursementDate",
        "value": "Disbursement Date"
      },
      {
        "id": 2,
        "code": "repaymentStartDateType.submittedOnDate",
        "value": "Submitted On Date"
      }
    ],
    "disallowExpectedDisbursements": false,
    "allowApprovedDisbursedAmountsOverApplied": false,
    "holdGuaranteeFunds": false,
    "accountMovesOutOfNPAOnlyOnArrearsCompletion": false,
    "syncExpectedWithDisbursementDate": false,
    "isEqualAmortization": false,
    "enableDownPayment": false,
    "enableAutoRepaymentForDownPayment": false,
    "enableInstallmentLevelDelinquency": false,
    "loanScheduleType": {
      "id": 0,
      "code": "CUMULATIVE",
      "value": "Cumulative"
    },
    "loanScheduleProcessingType": {
      "id": 0,
      "code": "HORIZONTAL",
      "value": "Horizontal"
    }
  },
  "savingProductsTemplate": {
    "currency": {
      "code": "USD",
      "name": "US Dollar",
      "decimalPlaces": 2,
      "displaySymbol": "$",
      "nameCode": "currency.USD",
      "displayLabel": "US Dollar ($)"
    },
    "interestCompoundingPeriodType": {
      "id": 1,
      "code": "savings.interest.period.savingsCompoundingInterestPeriodType.daily",
      "value": "Daily"
    },
    "interestPostingPeriodType": {
      "id": 4,
      "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.monthly",
      "value": "Monthly"
    },
    "interestCalculationType": {
      "id": 1,
      "code": "savingsInterestCalculationType.dailybalance",
      "value": "Daily Balance"
    },
    "interestCalculationDaysInYearType": {
      "id": 365,
      "code": "savingsInterestCalculationDaysInYearType.days365",
      "value": "365 Days"
    },
    "withdrawalFeeForTransfers": false,
    "allowOverdraft": false,
    "enforceMinRequiredBalance": false,
    "lienAllowed": false,
    "withHoldTax": false,
    "accountMappingForPayment": "Asset",
    "accountingRule": {
      "id": 1,
      "code": "accountingRuleType.none",
      "value": "NONE"
    },
    "currencyOptions": [
      {
        "code": "USD",
        "name": "US Dollar",
        "decimalPlaces": 2,
        "displaySymbol": "$",
        "nameCode": "currency.USD",
        "displayLabel": "US Dollar ($)"
      }
    ],
    "interestCompoundingPeriodTypeOptions": [
      {
        "id": 1,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.daily",
        "value": "Daily"
      },
      {
        "id": 4,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.monthly",
        "value": "Monthly"
      },
      {
        "id": 5,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.quarterly",
        "value": "Quarterly"
      },
      {
        "id": 6,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.biannual",
        "value": "Semi-Annual"
      },
      {
        "id": 7,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.annual",
        "value": "Annually"
      },
      {
        "id": 8,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding",
        "value": "No Compounding - Simple Interest"
      }
    ],
    "interestPostingPeriodTypeOptions": [
      {
        "id": 1,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.daily",
        "value": "Daily"
      },
      {
        "id": 4,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.monthly",
        "value": "Monthly"
      },
      {
        "id": 5,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly",
        "value": "Quarterly"
      },
      {
        "id": 6,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.biannual",
        "value": "BiAnnual"
      },
      {
        "id": 7,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.annual",
        "value": "Annually"
      }
    ],
    "interestCalculationTypeOptions": [
      {
        "id": 1,
        "code": "savingsInterestCalculationType.dailybalance",
        "value": "Daily Balance"
      },
      {
        "id": 2,
        "code": "savingsInterestCalculationType.averagedailybalance",
        "value": "Average Daily Balance"
      }
    ],
    "interestCalculationDaysInYearTypeOptions": [
      {
        "id": 360,
        "code": "savingsInterestCalculationDaysInYearType.days360",
        "value": "360 Days"
      },
      {
        "id": 365,
        "code": "savingsInterestCalculationDaysInYearType.days365",
        "value": "365 Days"
      }
    ],
    "lockinPeriodFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "savings.lockin.savingsPeriodFrequencyType.days",
        "value": "Days"
      },
      {
        "id": 1,
        "code": "savings.lockin.savingsPeriodFrequencyType.weeks",
        "value": "Weeks"
      },
      {
        "id": 2,
        "code": "savings.lockin.savingsPeriodFrequencyType.months",
        "value": "Months"
      },
      {
        "id": 3,
        "code": "savings.lockin.savingsPeriodFrequencyType.years",
        "value": "Years"
      }
    ],
    "withdrawalFeeTypeOptions": [
      {
        "id": 1,
        "code": "savingsWithdrawalFeesType.flat",
        "value": "Flat"
      },
      {
        "id": 2,
        "code": "savingsWithdrawalFeesType.percent.of.amount",
        "value": "% of Amount"
      }
    ],
    "paymentTypeOptions": [
      {
        "id": 1,
        "name": "Money Transfer",
        "description": "Money Transfer",
        "isCashPayment": false,
        "position": 1,
        "isSystemDefined": false
      },
      {
        "id": 2,
        "name": "Repayment Adjustment Chargeback",
        "description": "Repayment Adjustment Chargeback",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_CHARGEBACK",
        "isSystemDefined": true
      },
      {
        "id": 3,
        "name": "Repayment Adjustment Refund",
        "description": "Repayment Adjustment Refund",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_REFUND",
        "isSystemDefined": true
      }
    ],
    "accountingRuleOptions": [
      {
        "id": 1,
        "code": "accountingRuleType.none",
        "value": "NONE"
      },
      {
        "id": 2,
        "code": "accountingRuleType.cash",
        "value": "CASH BASED"
      },
      {
        "id": 3,
        "code": "accountingRuleType.accrual.periodic",
        "value": "ACCRUAL PERIODIC"
      },
      {
        "id": 4,
        "code": "accountingRuleType.accrual.upfront",
        "value": "ACCRUAL UPFRONT"
      }
    ],
    "accountingMappingOptions": {},
    "taxGroupOptions": [],
    "isDormancyTrackingActive": false
  },
  "fixedDepositProductsTemplate": {
    "preClosurePenalApplicable": false,
    "allowUpfrontInterest": false,
    "allowInterestLiquidation": false,
    "allowPrincipalLiquidation": false,
    "allowPrincipalInterestLiquidation": false,
    "allowPrincipalTopup": false,
    "allowInterestRateChange": false,
    "preClosurePenalInterestOnTypeOptions": [
      {
        "id": 1,
        "code": "preClosurePenalInterestOnType.wholeTerm",
        "value": "Whole term"
      },
      {
        "id": 2,
        "code": "preClosurePenalInterestOnType.tillPrematureWithdrawal",
        "value": "Till Premature Withdrawal"
      }
    ],
    "periodFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "frequencyperiodFrequencyType.days",
        "value": "Days"
      },
      {
        "id": 1,
        "code": "frequencyperiodFrequencyType.weeks",
        "value": "Weeks"
      },
      {
        "id": 2,
        "code": "frequencyperiodFrequencyType.months",
        "value": "Months"
      },
      {
        "id": 3,
        "code": "frequencyperiodFrequencyType.years",
        "value": "Years"
      },
      {
        "id": 5,
        "code": "periodFrequencyType.invalid",
        "value": "Invalid"
      }
    ],
    "currency": {
      "code": "USD",
      "name": "US Dollar",
      "decimalPlaces": 2,
      "displaySymbol": "$",
      "nameCode": "currency.USD",
      "displayLabel": "US Dollar ($)"
    },
    "interestCompoundingPeriodType": {
      "id": 1,
      "code": "savings.interest.period.savingsCompoundingInterestPeriodType.daily",
      "value": "Daily"
    },
    "interestPostingPeriodType": {
      "id": 4,
      "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.monthly",
      "value": "Monthly"
    },
    "interestCalculationType": {
      "id": 1,
      "code": "savingsInterestCalculationType.dailybalance",
      "value": "Daily Balance"
    },
    "interestCalculationDaysInYearType": {
      "id": 365,
      "code": "savingsInterestCalculationDaysInYearType.days365",
      "value": "365 Days"
    },
    "withHoldTax": false,
    "accountingRule": {
      "id": 1,
      "code": "accountingRuleType.none",
      "value": "NONE"
    },
    "currencyOptions": [
      {
        "code": "USD",
        "name": "US Dollar",
        "decimalPlaces": 2,
        "displaySymbol": "$",
        "nameCode": "currency.USD",
        "displayLabel": "US Dollar ($)"
      }
    ],
    "interestCompoundingPeriodTypeOptions": [
      {
        "id": 1,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.daily",
        "value": "Daily"
      },
      {
        "id": 4,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.monthly",
        "value": "Monthly"
      },
      {
        "id": 5,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.quarterly",
        "value": "Quarterly"
      },
      {
        "id": 6,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.biannual",
        "value": "Semi-Annual"
      },
      {
        "id": 7,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.annual",
        "value": "Annually"
      },
      {
        "id": 8,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding",
        "value": "No Compounding - Simple Interest"
      }
    ],
    "interestPostingPeriodTypeOptions": [
      {
        "id": 1,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.daily",
        "value": "Daily"
      },
      {
        "id": 4,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.monthly",
        "value": "Monthly"
      },
      {
        "id": 5,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly",
        "value": "Quarterly"
      },
      {
        "id": 6,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.biannual",
        "value": "BiAnnual"
      },
      {
        "id": 7,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.annual",
        "value": "Annually"
      }
    ],
    "interestCalculationTypeOptions": [
      {
        "id": 1,
        "code": "savingsInterestCalculationType.dailybalance",
        "value": "Daily Balance"
      },
      {
        "id": 2,
        "code": "savingsInterestCalculationType.averagedailybalance",
        "value": "Average Daily Balance"
      }
    ],
    "interestCalculationDaysInYearTypeOptions": [
      {
        "id": 360,
        "code": "savingsInterestCalculationDaysInYearType.days360",
        "value": "360 Days"
      },
      {
        "id": 365,
        "code": "savingsInterestCalculationDaysInYearType.days365",
        "value": "365 Days"
      }
    ],
    "lockinPeriodFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "savings.lockin.savingsPeriodFrequencyType.days",
        "value": "Days"
      },
      {
        "id": 1,
        "code": "savings.lockin.savingsPeriodFrequencyType.weeks",
        "value": "Weeks"
      },
      {
        "id": 2,
        "code": "savings.lockin.savingsPeriodFrequencyType.months",
        "value": "Months"
      },
      {
        "id": 3,
        "code": "savings.lockin.savingsPeriodFrequencyType.years",
        "value": "Years"
      }
    ],
    "withdrawalFeeTypeOptions": [
      {
        "id": 1,
        "code": "savingsWithdrawalFeesType.flat",
        "value": "Flat"
      },
      {
        "id": 2,
        "code": "savingsWithdrawalFeesType.percent.of.amount",
        "value": "% of Amount"
      }
    ],
    "paymentTypeOptions": [
      {
        "id": 1,
        "name": "Money Transfer",
        "description": "Money Transfer",
        "isCashPayment": false,
        "position": 1,
        "isSystemDefined": false
      },
      {
        "id": 2,
        "name": "Repayment Adjustment Chargeback",
        "description": "Repayment Adjustment Chargeback",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_CHARGEBACK",
        "isSystemDefined": true
      },
      {
        "id": 3,
        "name": "Repayment Adjustment Refund",
        "description": "Repayment Adjustment Refund",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_REFUND",
        "isSystemDefined": true
      }
    ],
    "accountingRuleOptions": [
      {
        "id": 1,
        "code": "accountingRuleType.none",
        "value": "NONE"
      },
      {
        "id": 2,
        "code": "accountingRuleType.cash",
        "value": "CASH BASED"
      },
      {
        "id": 3,
        "code": "accountingRuleType.accrual.periodic",
        "value": "ACCRUAL PERIODIC"
      },
      {
        "id": 4,
        "code": "accountingRuleType.accrual.upfront",
        "value": "ACCRUAL UPFRONT"
      }
    ],
    "accountingMappingOptions": {},
    "chartTemplate": {
      "isPrimaryGroupingByAmount": false,
      "periodTypes": [
        {
          "id": 0,
          "code": "periodFrequencyType.days",
          "value": "Days"
        },
        {
          "id": 1,
          "code": "periodFrequencyType.weeks",
          "value": "Weeks"
        },
        {
          "id": 2,
          "code": "periodFrequencyType.months",
          "value": "Months"
        },
        {
          "id": 3,
          "code": "periodFrequencyType.years",
          "value": "Years"
        },
        {
          "id": 4,
          "code": "periodFrequencyType.whole_term",
          "value": "Whole Term"
        }
      ],
      "entityTypeOptions": [
        {
          "id": 2,
          "code": "InterestIncentiveEntityType.customer",
          "value": "Customer"
        },
        {
          "id": 3,
          "code": "InterestIncentiveEntityType.account",
          "value": "account"
        }
      ],
      "attributeNameOptions": [
        {
          "id": 2,
          "code": "InterestIncentiveAttributeName.gender",
          "value": "Gender"
        },
        {
          "id": 3,
          "code": "InterestIncentiveAttributeName.age",
          "value": "age"
        },
        {
          "id": 4,
          "code": "InterestIncentiveAttributeName.clientType",
          "value": "Client Type"
        },
        {
          "id": 5,
          "code": "InterestIncentiveAttributeName.clientClassification",
          "value": "Client Classification"
        }
      ],
      "conditionTypeOptions": [
        {
          "id": 1,
          "code": "incentiveConditionType.lessthan",
          "value": "lessthan"
        },
        {
          "id": 2,
          "code": "incentiveConditionType.equal",
          "value": "equal"
        },
        {
          "id": 3,
          "code": "incentiveConditionType.greterthan",
          "value": "greterthan"
        },
        {
          "id": 4,
          "code": "incentiveConditionType.notequal",
          "value": "notEqual"
        }
      ],
      "incentiveTypeOptions": [
        {
          "id": 2,
          "code": "InterestIncentiveType.fixed",
          "value": "Fixed"
        },
        {
          "id": 3,
          "code": "InterestIncentiveType.incentive",
          "value": "Incentive"
        }
      ],
      "genderOptions": [],
      "clientTypeOptions": [],
      "clientClassificationOptions": []
    },
    "taxGroupOptions": []
  },
  "recurringDepositProductsTemplate": {
    "preClosurePenalApplicable": false,
    "isMandatoryDeposit": false,
    "allowWithdrawal": false,
    "adjustAdvanceTowardsFuturePayments": false,
    "preClosurePenalInterestOnTypeOptions": [
      {
        "id": 1,
        "code": "preClosurePenalInterestOnType.wholeTerm",
        "value": "Whole term"
      },
      {
        "id": 2,
        "code": "preClosurePenalInterestOnType.tillPrematureWithdrawal",
        "value": "Till Premature Withdrawal"
      }
    ],
    "periodFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "frequencyperiodFrequencyType.days",
        "value": "Days"
      },
      {
        "id": 1,
        "code": "frequencyperiodFrequencyType.weeks",
        "value": "Weeks"
      },
      {
        "id": 2,
        "code": "frequencyperiodFrequencyType.months",
        "value": "Months"
      },
      {
        "id": 3,
        "code": "frequencyperiodFrequencyType.years",
        "value": "Years"
      },
      {
        "id": 5,
        "code": "periodFrequencyType.invalid",
        "value": "Invalid"
      }
    ],
    "currency": {
      "code": "USD",
      "name": "US Dollar",
      "decimalPlaces": 2,
      "displaySymbol": "$",
      "nameCode": "currency.USD",
      "displayLabel": "US Dollar ($)"
    },
    "interestCompoundingPeriodType": {
      "id": 1,
      "code": "savings.interest.period.savingsCompoundingInterestPeriodType.daily",
      "value": "Daily"
    },
    "interestPostingPeriodType": {
      "id": 4,
      "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.monthly",
      "value": "Monthly"
    },
    "interestCalculationType": {
      "id": 1,
      "code": "savingsInterestCalculationType.dailybalance",
      "value": "Daily Balance"
    },
    "interestCalculationDaysInYearType": {
      "id": 365,
      "code": "savingsInterestCalculationDaysInYearType.days365",
      "value": "365 Days"
    },
    "withHoldTax": false,
    "accountingRule": {
      "id": 1,
      "code": "accountingRuleType.none",
      "value": "NONE"
    },
    "currencyOptions": [
      {
        "code": "USD",
        "name": "US Dollar",
        "decimalPlaces": 2,
        "displaySymbol": "$",
        "nameCode": "currency.USD",
        "displayLabel": "US Dollar ($)"
      }
    ],
    "interestCompoundingPeriodTypeOptions": [
      {
        "id": 1,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.daily",
        "value": "Daily"
      },
      {
        "id": 4,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.monthly",
        "value": "Monthly"
      },
      {
        "id": 5,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.quarterly",
        "value": "Quarterly"
      },
      {
        "id": 6,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.biannual",
        "value": "Semi-Annual"
      },
      {
        "id": 7,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.annual",
        "value": "Annually"
      },
      {
        "id": 8,
        "code": "savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding",
        "value": "No Compounding - Simple Interest"
      }
    ],
    "interestPostingPeriodTypeOptions": [
      {
        "id": 1,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.daily",
        "value": "Daily"
      },
      {
        "id": 4,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.monthly",
        "value": "Monthly"
      },
      {
        "id": 5,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly",
        "value": "Quarterly"
      },
      {
        "id": 6,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.biannual",
        "value": "BiAnnual"
      },
      {
        "id": 7,
        "code": "savings.interest.posting.period.savingsPostingInterestPeriodType.annual",
        "value": "Annually"
      }
    ],
    "interestCalculationTypeOptions": [
      {
        "id": 1,
        "code": "savingsInterestCalculationType.dailybalance",
        "value": "Daily Balance"
      },
      {
        "id": 2,
        "code": "savingsInterestCalculationType.averagedailybalance",
        "value": "Average Daily Balance"
      }
    ],
    "interestCalculationDaysInYearTypeOptions": [
      {
        "id": 360,
        "code": "savingsInterestCalculationDaysInYearType.days360",
        "value": "360 Days"
      },
      {
        "id": 365,
        "code": "savingsInterestCalculationDaysInYearType.days365",
        "value": "365 Days"
      }
    ],
    "lockinPeriodFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "savings.lockin.savingsPeriodFrequencyType.days",
        "value": "Days"
      },
      {
        "id": 1,
        "code": "savings.lockin.savingsPeriodFrequencyType.weeks",
        "value": "Weeks"
      },
      {
        "id": 2,
        "code": "savings.lockin.savingsPeriodFrequencyType.months",
        "value": "Months"
      },
      {
        "id": 3,
        "code": "savings.lockin.savingsPeriodFrequencyType.years",
        "value": "Years"
      }
    ],
    "withdrawalFeeTypeOptions": [
      {
        "id": 1,
        "code": "savingsWithdrawalFeesType.flat",
        "value": "Flat"
      },
      {
        "id": 2,
        "code": "savingsWithdrawalFeesType.percent.of.amount",
        "value": "% of Amount"
      }
    ],
    "paymentTypeOptions": [
      {
        "id": 1,
        "name": "Money Transfer",
        "description": "Money Transfer",
        "isCashPayment": false,
        "position": 1,
        "isSystemDefined": false
      },
      {
        "id": 2,
        "name": "Repayment Adjustment Chargeback",
        "description": "Repayment Adjustment Chargeback",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_CHARGEBACK",
        "isSystemDefined": true
      },
      {
        "id": 3,
        "name": "Repayment Adjustment Refund",
        "description": "Repayment Adjustment Refund",
        "isCashPayment": false,
        "position": 1,
        "codeName": "REPAYMENT_ADJUSTMENT_REFUND",
        "isSystemDefined": true
      }
    ],
    "accountingRuleOptions": [
      {
        "id": 1,
        "code": "accountingRuleType.none",
        "value": "NONE"
      },
      {
        "id": 2,
        "code": "accountingRuleType.cash",
        "value": "CASH BASED"
      },
      {
        "id": 3,
        "code": "accountingRuleType.accrual.periodic",
        "value": "ACCRUAL PERIODIC"
      },
      {
        "id": 4,
        "code": "accountingRuleType.accrual.upfront",
        "value": "ACCRUAL UPFRONT"
      }
    ],
    "accountingMappingOptions": {},
    "chartTemplate": {
      "isPrimaryGroupingByAmount": false,
      "periodTypes": [
        {
          "id": 0,
          "code": "periodFrequencyType.days",
          "value": "Days"
        },
        {
          "id": 1,
          "code": "periodFrequencyType.weeks",
          "value": "Weeks"
        },
        {
          "id": 2,
          "code": "periodFrequencyType.months",
          "value": "Months"
        },
        {
          "id": 3,
          "code": "periodFrequencyType.years",
          "value": "Years"
        },
        {
          "id": 4,
          "code": "periodFrequencyType.whole_term",
          "value": "Whole Term"
        }
      ],
      "entityTypeOptions": [
        {
          "id": 2,
          "code": "InterestIncentiveEntityType.customer",
          "value": "Customer"
        },
        {
          "id": 3,
          "code": "InterestIncentiveEntityType.account",
          "value": "account"
        }
      ],
      "attributeNameOptions": [
        {
          "id": 2,
          "code": "InterestIncentiveAttributeName.gender",
          "value": "Gender"
        },
        {
          "id": 3,
          "code": "InterestIncentiveAttributeName.age",
          "value": "age"
        },
        {
          "id": 4,
          "code": "InterestIncentiveAttributeName.clientType",
          "value": "Client Type"
        },
        {
          "id": 5,
          "code": "InterestIncentiveAttributeName.clientClassification",
          "value": "Client Classification"
        }
      ],
      "conditionTypeOptions": [
        {
          "id": 1,
          "code": "incentiveConditionType.lessthan",
          "value": "lessthan"
        },
        {
          "id": 2,
          "code": "incentiveConditionType.equal",
          "value": "equal"
        },
        {
          "id": 3,
          "code": "incentiveConditionType.greterthan",
          "value": "greterthan"
        },
        {
          "id": 4,
          "code": "incentiveConditionType.notequal",
          "value": "notEqual"
        }
      ],
      "incentiveTypeOptions": [
        {
          "id": 2,
          "code": "InterestIncentiveType.fixed",
          "value": "Fixed"
        },
        {
          "id": 3,
          "code": "InterestIncentiveType.incentive",
          "value": "Incentive"
        }
      ],
      "genderOptions": [],
      "clientTypeOptions": [],
      "clientClassificationOptions": []
    },
    "taxGroupOptions": []
  },
  "shareProductsTemplate": {
    "currencyOptions": [
      {
        "code": "USD",
        "name": "US Dollar",
        "decimalPlaces": 2,
        "displaySymbol": "$",
        "nameCode": "currency.USD",
        "displayLabel": "US Dollar ($)"
      }
    ],
    "chargeOptions": [],
    "minimumActivePeriodFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "shares.lockin.sharePeriodFrequencyType.days",
        "value": "Days"
      }
    ],
    "lockinPeriodFrequencyTypeOptions": [
      {
        "id": 0,
        "code": "shares.lockin.sharePeriodFrequencyType.days",
        "value": "Days"
      },
      {
        "id": 1,
        "code": "shares.lockin.sharePeriodFrequencyType.weeks",
        "value": "Weeks"
      },
      {
        "id": 2,
        "code": "shares.lockin.sharePeriodFrequencyType.months",
        "value": "Months"
      },
      {
        "id": 3,
        "code": "shares.lockin.sharePeriodFrequencyType.years",
        "value": "Years"
      }
    ],
    "accountingMappingOptions": {}
  },
  "configurations": {
    "globalConfiguration": [
      {
        "name": "maker-checker",
        "enabled": false,
        "value": 0,
        "id": 1,
        "trapDoor": false
      },
      {
        "name": "amazon-S3",
        "enabled": false,
        "value": 0,
        "id": 4,
        "trapDoor": false
      },
      {
        "name": "reschedule-future-repayments",
        "enabled": true,
        "value": 0,
        "id": 5,
        "trapDoor": false
      },
      {
        "name": "reschedule-repayments-on-holidays",
        "enabled": false,
        "value": 0,
        "id": 6,
        "trapDoor": false
      },
      {
        "name": "allow-transactions-on-holiday",
        "enabled": false,
        "value": 0,
        "id": 7,
        "trapDoor": false
      },
      {
        "name": "allow-transactions-on-non_workingday",
        "enabled": false,
        "value": 0,
        "id": 8,
        "trapDoor": false
      },
      {
        "name": "constraint_approach_for_datatables",
        "enabled": false,
        "value": 0,
        "id": 9,
        "trapDoor": false
      },
      {
        "name": "penalty-wait-period",
        "enabled": true,
        "value": 2,
        "id": 10,
        "trapDoor": false
      },
      {
        "name": "force-password-reset-days",
        "enabled": false,
        "value": 0,
        "id": 11,
        "trapDoor": false
      },
      {
        "name": "grace-on-penalty-posting",
        "enabled": true,
        "value": 0,
        "id": 12,
        "trapDoor": false
      },
      {
        "name": "savings-interest-posting-current-period-end",
        "enabled": false,
        "value": 0,
        "id": 15,
        "description": "Recommended to be changed only once during start of production. When set as false(default), interest will be posted on the first date of next period. If set as true, interest will be posted on last date of current period. There is no difference in the interest amount posted.",
        "trapDoor": false
      },
      {
        "name": "financial-year-beginning-month",
        "enabled": true,
        "value": 1,
        "id": 16,
        "description": "Recommended to be changed only once during start of production. Allowed values 1 - 12 (January - December). Interest posting periods are evaluated based on this configuration.",
        "trapDoor": false
      },
      {
        "name": "min-clients-in-group",
        "enabled": false,
        "value": 5,
        "id": 17,
        "description": "Minimum number of Clients that a Group should have",
        "trapDoor": false
      },
      {
        "name": "max-clients-in-group",
        "enabled": false,
        "value": 5,
        "id": 18,
        "description": "Maximum number of Clients that a Group can have",
        "trapDoor": false
      },
      {
        "name": "meetings-mandatory-for-jlg-loans",
        "enabled": false,
        "value": 0,
        "id": 19,
        "description": "Enforces all JLG loans to follow a meeting schedule belonging to parent group or Center",
        "trapDoor": false
      },
      {
        "name": "office-specific-products-enabled",
        "enabled": false,
        "value": 0,
        "id": 20,
        "description": "Whether products and fees should be office specific or not? This property should NOT be changed once Mifos is Live.",
        "trapDoor": false
      },
      {
        "name": "restrict-products-to-user-office",
        "enabled": false,
        "value": 0,
        "id": 21,
        "description": "This should be enabled only if, products & fees are office specific (i.e. office-specific-products-enabled is enabled). This property specifies if the products should be auto-restricted to office of the user who created the proudct? Note: This property should NOT be changed once Mifos is Live.",
        "trapDoor": false
      },
      {
        "name": "office-opening-balances-contra-account",
        "enabled": true,
        "value": 0,
        "id": 22,
        "trapDoor": false
      },
      {
        "name": "rounding-mode",
        "enabled": true,
        "value": 6,
        "id": 23,
        "description": "0 - UP, 1 - DOWN, 2- CEILING, 3- FLOOR, 4- HALF_UP, 5- HALF_DOWN, 6 - HALF_EVEN",
        "trapDoor": true
      },
      {
        "name": "backdate-penalties-enabled",
        "enabled": true,
        "value": 0,
        "id": 24,
        "description": "If this parameter is disabled penalties will only be added to instalments due moving forward, any old overdue instalments will not be affected.",
        "trapDoor": false
      },
      {
        "name": "organisation-start-date",
        "enabled": false,
        "value": 0,
        "id": 25,
        "trapDoor": false
      },
      {
        "name": "paymenttype-applicable-for-disbursement-charges",
        "enabled": false,
        "value": 0,
        "id": 26,
        "description": "Is the Disbursement Entry need to be considering the fund source of the paymnet type",
        "trapDoor": false
      },
      {
        "name": "interest-charged-from-date-same-as-disbursal-date",
        "enabled": false,
        "value": 0,
        "id": 27,
        "trapDoor": false
      },
      {
        "name": "skip-repayment-on-first-day-of-month",
        "enabled": false,
        "value": 14,
        "id": 28,
        "description": "skipping repayment on first day of month",
        "trapDoor": false
      },
      {
        "name": "change-emi-if-repaymentdate-same-as-disbursementdate",
        "enabled": true,
        "value": 0,
        "id": 29,
        "description": "In tranche loans, if repayment date is same as tranche disbursement date then allow to change the emi amount",
        "trapDoor": false
      },
      {
        "name": "daily-tpt-limit",
        "enabled": false,
        "value": 0,
        "id": 30,
        "description": "Daily limit for third party transfers",
        "trapDoor": false
      },
      {
        "name": "Enable-Address",
        "enabled": false,
        "value": 0,
        "id": 31,
        "trapDoor": false
      },
      {
        "name": "sub-rates",
        "enabled": false,
        "value": 0,
        "id": 32,
        "description": "Enable Rates Module",
        "trapDoor": false
      },
      {
        "name": "loan-reschedule-is-first-payday-allowed-on-holiday",
        "enabled": false,
        "value": 0,
        "id": 33,
        "description": "If enabled, while loan reschedule the first repayment date can be on a holiday/non working day",
        "trapDoor": false
      },
      {
        "name": "account-mapping-for-payment-type",
        "enabled": true,
        "value": 0,
        "stringValue": "Asset",
        "id": 35,
        "description": "Asset: default for asset, Use comma seperated values for Liability, Asset and Expense accounts",
        "trapDoor": false
      },
      {
        "name": "account-mapping-for-charge",
        "enabled": true,
        "value": 0,
        "stringValue": "Income",
        "id": 36,
        "description": "Income: default for Income, Use comma seperated values for Income, Liability and Expense accounts",
        "trapDoor": false
      },
      {
        "name": "fixed-deposit-transfer-interest-next-day-for-period-end-posting",
        "enabled": false,
        "value": 0,
        "id": 37,
        "description": "Transfer fixed transfer interest next day(t+1) for period end posting",
        "trapDoor": false
      },
      {
        "name": "allow-backdated-transaction-before-interest-posting",
        "enabled": true,
        "value": 0,
        "id": 38,
        "description": "Avoid retrieving all transactions in a savings account",
        "trapDoor": false
      },
      {
        "name": "allow-backdated-transaction-before-interest-posting-date-for-days",
        "enabled": false,
        "value": 0,
        "id": 39,
        "description": "One time configuration to relax the backdated transactions",
        "trapDoor": false
      },
      {
        "name": "custom-account-number-length",
        "enabled": false,
        "value": 0,
        "id": 40,
        "description": "if enabled, the value if this configuration will set accounnumber length",
        "trapDoor": false
      },
      {
        "name": "random-account-number",
        "enabled": false,
        "value": 0,
        "id": 41,
        "description": "if enabled, the client accounts, saving accounts, loan accounts will be created with Random Account Number",
        "trapDoor": false
      },
      {
        "name": "is-interest-to-be-recovered-first-when-greater-than-emi",
        "enabled": false,
        "value": 0,
        "id": 42,
        "description": "If enabled, when interest amount is greater than EMI, the additional interest is recovered first before principal",
        "trapDoor": false
      },
      {
        "name": "is-principal-compounding-disabled-for-overdue-loans",
        "enabled": false,
        "value": 0,
        "id": 43,
        "description": "If enabled, it donot consider principal of an unpaid installment for calculating interest of next installment. this is for testing back-dated loan schedule",
        "trapDoor": false
      },
      {
        "name": "enable_business_date",
        "enabled": true,
        "value": 0,
        "id": 44,
        "description": "Whether the logical business date functionality is enabled in the system",
        "trapDoor": false
      },
      {
        "name": "enable_automatic_cob_date_adjustment",
        "enabled": true,
        "value": 0,
        "id": 45,
        "description": "Whether the cob date will be automatically recalculated based on the business date",
        "trapDoor": false
      },
      {
        "name": "enable-post-reversal-txns-for-reverse-transactions",
        "enabled": false,
        "value": 0,
        "id": 46,
        "trapDoor": false
      },
      {
        "name": "purge-external-events-older-than-days",
        "enabled": false,
        "value": 30,
        "id": 47,
        "description": "Number of days criteria to purge old external events sent to message channel",
        "trapDoor": false
      },
      {
        "name": "days-before-repayment-is-due",
        "enabled": false,
        "value": 1,
        "id": 48,
        "description": "Number of days before repayment is due to raise event",
        "trapDoor": false
      },
      {
        "name": "days-after-repayment-is-overdue",
        "enabled": false,
        "value": 1,
        "id": 49,
        "description": "Number of days after repayment overdue to raise event",
        "trapDoor": false
      },
      {
        "name": "enable-auto-generated-external-id",
        "enabled": false,
        "value": 0,
        "id": 50,
        "trapDoor": false
      },
      {
        "name": "purge-processed-commands-older-than-days",
        "enabled": false,
        "value": 30,
        "id": 51,
        "description": "Number of days criteria to purge old processed commands",
        "trapDoor": false
      },
      {
        "name": "enable-cob-bulk-event",
        "enabled": false,
        "value": 0,
        "id": 52,
        "description": "Whether bulk event for COB is enabled in the system",
        "trapDoor": false
      },
      {
        "name": "external-event-batch-size",
        "enabled": false,
        "value": 1000,
        "id": 53,
        "description": "External event producer batch size",
        "trapDoor": false
      },
      {
        "name": "report-export-s3-folder-name",
        "enabled": true,
        "value": 0,
        "stringValue": "reports",
        "id": 54,
        "trapDoor": false
      },
      {
        "name": "loan-arrears-delinquency-display-data",
        "enabled": true,
        "value": 0,
        "id": 55,
        "description": "0 - Both, 1 - Arrears, 2- Delinquency",
        "trapDoor": false
      },
      {
        "name": "charge-accrual-date",
        "enabled": true,
        "value": 0,
        "stringValue": "due-date",
        "id": 56,
        "description": "due-date: default for due-date, Use comma seperated values for due-date, submitted-date",
        "trapDoor": false
      },
      {
        "name": "asset-externalization-of-non-active-loans",
        "enabled": true,
        "value": 0,
        "id": 57,
        "description": "If enabled: when a loan state is changed to non-active -> pending transfers will be handled",
        "trapDoor": false
      },
      {
        "name": "enable-same-maker-checker",
        "enabled": false,
        "value": 0,
        "id": 58,
        "trapDoor": false
      },
      {
        "name": "next-payment-due-date",
        "enabled": true,
        "value": 0,
        "stringValue": "earliest-unpaid-date",
        "id": 59,
        "description": "earliest-unpaid-date: default for next-payment-due-date, Use earliest-unpaid-date or next-unpaid-due-date",
        "trapDoor": false
      }
    ]
  }
};
