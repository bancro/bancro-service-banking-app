// API-shaped synthetic product metadata for isolated component regression tests.
export const productRegressionData: any = {
  loan: {
    template: {
      includeInBorrowerCycle: false,
      useBorrowerCycle: false,
      currency: {
        code: '',
        name: '',
        decimalPlaces: 0,
        inMultiplesOf: 0,
        displaySymbol: '',
        nameCode: '',
        displayLabel: ' []',
      },
      repaymentFrequencyType: {
        id: 2,
        code: 'repaymentFrequency.periodFrequencyType.months',
        value: 'Months',
      },
      interestRateFrequencyType: {
        id: 2,
        code: 'interestRateFrequency.periodFrequencyType.months',
        value: 'Per month',
      },
      isLinkedToFloatingInterestRates: false,
      isFloatingInterestRateCalculationAllowed: false,
      allowVariableInstallments: false,
      amortizationType: {
        id: 1,
        code: 'amortizationType.equal.installments',
        value: 'Equal installments',
      },
      interestType: {
        id: 0,
        code: 'interestType.declining.balance',
        value: 'Declining Balance',
      },
      interestCalculationPeriodType: {
        id: 1,
        code: 'interestCalculationPeriodType.same.as.repayment.period',
        value: 'Same as repayment period',
      },
      daysInMonthType: {
        id: 1,
        code: 'DaysInMonthType.actual',
        value: 'Actual',
      },
      daysInYearType: {
        id: 1,
        code: 'DaysInYearType.actual',
        value: 'Actual',
      },
      isInterestRecalculationEnabled: false,
      interestRecalculationData: {
        interestRecalculationCompoundingType: {
          id: 0,
          code: 'interestRecalculationCompoundingMethod.none',
          value: 'None',
        },
        rescheduleStrategyType: {
          id: 3,
          code: 'loanRescheduleStrategyMethod.reduce.emi.amount',
          value: 'Reduce EMI amount',
        },
        isArrearsBasedOnOriginalSchedule: false,
        isCompoundingToBePostedAsTransaction: false,
        preClosureInterestCalculationStrategy: {
          id: 1,
          code: 'loanPreClosureInterestCalculationStrategy.tillPreClosureDate',
          value: 'Till Pre-Close Date',
        },
        allowCompoundingOnEod: false,
      },
      canDefineInstallmentAmount: false,
      repaymentStartDateType: {
        id: 1,
        code: 'repaymentStartDateType.disbursementDate',
        value: 'Disbursement Date',
      },
      principalVariationsForBorrowerCycle: [],
      interestRateVariationsForBorrowerCycle: [],
      numberOfRepaymentVariationsForBorrowerCycle: [],
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      canUseForTopup: false,
      isRatesEnabled: false,
      fundOptions: [],
      paymentTypeOptions: [],
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      repaymentFrequencyTypeOptions: [
        {
          id: 0,
          code: 'repaymentFrequency.periodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'repaymentFrequency.periodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'repaymentFrequency.periodFrequencyType.months',
          value: 'Months',
        },
      ],
      interestRateFrequencyTypeOptions: [
        {
          id: 2,
          code: 'interestRateFrequency.periodFrequencyType.months',
          value: 'Per month',
        },
        {
          id: 3,
          code: 'interestRateFrequency.periodFrequencyType.years',
          value: 'Per year',
        },
        {
          id: 4,
          code: 'interestRateFrequency.periodFrequencyType.whole_term',
          value: 'Whole term',
        },
      ],
      amortizationTypeOptions: [
        {
          id: 1,
          code: 'amortizationType.equal.installments',
          value: 'Equal installments',
        },
        {
          id: 0,
          code: 'amortizationType.equal.principal',
          value: 'Equal principal payments',
        },
      ],
      interestTypeOptions: [
        {
          id: 1,
          code: 'interestType.flat',
          value: 'Flat',
        },
        {
          id: 0,
          code: 'interestType.declining.balance',
          value: 'Declining Balance',
        },
      ],
      interestCalculationPeriodTypeOptions: [
        {
          id: 0,
          code: 'interestCalculationPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 1,
          code: 'interestCalculationPeriodType.same.as.repayment.period',
          value: 'Same as repayment period',
        },
      ],
      transactionProcessingStrategyOptions: [
        {
          code: 'creocore-strategy',
          name: 'Creocore Unique',
        },
        {
          code: 'early-repayment-strategy',
          name: 'Early Repayment Strategy',
        },
        {
          code: 'mifos-standard-strategy',
          name: 'Penalties, Fees, Interest, Principal order',
        },
        {
          code: 'heavensfamily-strategy',
          name: 'HeavensFamily Unique',
        },
        {
          code: 'interest-principal-penalties-fees-order-strategy',
          name: 'Interest, Principal, Penalties, Fees Order',
        },
        {
          code: 'principal-interest-penalties-fees-order-strategy',
          name: 'Principal, Interest, Penalties, Fees Order',
        },
        {
          code: 'rbi-india-strategy',
          name: 'Overdue/Due Fee/Int,Principal',
        },
        {
          code: 'due-penalty-fee-interest-principal-in-advance-principal-penalty-fee-interest-strategy',
          name: 'Due penalty, fee, interest, principal, In advance principal, penalty, fee, interest',
        },
        {
          code: 'due-penalty-interest-principal-fee-in-advance-penalty-interest-principal-fee-strategy',
          name: 'Due penalty, interest, principal, fee, In advance penalty, interest, principal, fee',
        },
        {
          code: 'advanced-payment-allocation-strategy',
          name: 'Advanced payment allocation strategy',
        },
      ],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      valueConditionTypeOptions: [
        {
          id: 2,
          code: 'LoanProductValueConditionType.equal',
          value: 'equals',
        },
        {
          id: 3,
          code: 'LoanProductValueConditionType.greaterThan',
          value: 'greater than',
        },
      ],
      daysInMonthTypeOptions: [
        {
          id: 1,
          code: 'DaysInMonthType.actual',
          value: 'Actual',
        },
        {
          id: 30,
          code: 'DaysInMonthType.days360',
          value: '30 Days',
        },
      ],
      daysInYearTypeOptions: [
        {
          id: 1,
          code: 'DaysInYearType.actual',
          value: 'Actual',
        },
        {
          id: 360,
          code: 'DaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 364,
          code: 'DaysInYearType.days364',
          value: '364 Days',
        },
        {
          id: 365,
          code: 'DaysInYearType.days365',
          value: '365 Days',
        },
      ],
      interestRecalculationCompoundingTypeOptions: [
        {
          id: 0,
          code: 'interestRecalculationCompoundingMethod.none',
          value: 'None',
        },
        {
          id: 2,
          code: 'interestRecalculationCompoundingMethod.fee',
          value: 'Fee',
        },
        {
          id: 1,
          code: 'interestRecalculationCompoundingMethod.interest',
          value: 'Interest',
        },
        {
          id: 3,
          code: 'interestRecalculationCompoundingMethod.interest.and.fee',
          value: 'Fee and Interest',
        },
      ],
      interestRecalculationNthDayTypeOptions: [
        {
          id: 1,
          code: 'interestRecalculationCompounding.nthDayType.one',
          value: 'first',
        },
        {
          id: 2,
          code: 'interestRecalculationCompounding.nthDayType.two',
          value: 'second',
        },
        {
          id: 3,
          code: 'interestRecalculationCompounding.nthDayType.three',
          value: 'third',
        },
        {
          id: 4,
          code: 'interestRecalculationCompounding.nthDayType.four',
          value: 'fourth',
        },
        {
          id: -1,
          code: 'interestRecalculationCompounding.nthDayType.last',
          value: 'last',
        },
      ],
      interestRecalculationDayOfWeekTypeOptions: [
        {
          id: 7,
          code: 'interestRecalculationCompounding.weekDayType.sunday',
          value: 'SUNDAY',
        },
        {
          id: 1,
          code: 'interestRecalculationCompounding.weekDayType.monday',
          value: 'MONDAY',
        },
        {
          id: 2,
          code: 'interestRecalculationCompounding.weekDayType.tuesday',
          value: 'TUESDAY',
        },
        {
          id: 3,
          code: 'interestRecalculationCompounding.weekDayType.wednesday',
          value: 'WEDNESDAY',
        },
        {
          id: 4,
          code: 'interestRecalculationCompounding.weekDayType.thursday',
          value: 'THURSDAY',
        },
        {
          id: 5,
          code: 'interestRecalculationCompounding.weekDayType.friday',
          value: 'FRIDAY',
        },
        {
          id: 6,
          code: 'interestRecalculationCompounding.weekDayType.saturday',
          value: 'SATURDAY',
        },
      ],
      rescheduleStrategyTypeOptions: [
        {
          id: 3,
          code: 'loanRescheduleStrategyMethod.reduce.emi.amount',
          value: 'Reduce EMI amount',
        },
        {
          id: 2,
          code: 'loanRescheduleStrategyMethod.reduce.number.of.installments',
          value: 'Reduce number of installments',
        },
        {
          id: 1,
          code: 'loanRescheduleStrategyMethod.reschedule.next.repayments',
          value: 'Reschedule next repayments',
        },
      ],
      preClosureInterestCalculationStrategyOptions: [
        {
          id: 1,
          code: 'loanPreClosureInterestCalculationStrategy.tillPreClosureDate',
          value: 'Till Pre-Close Date',
        },
        {
          id: 2,
          code: 'loanPreClosureInterestCalculationStrategy.tillRestFrequencyDate',
          value: 'Till Rest Frequency Date',
        },
      ],
      advancedPaymentAllocationTransactionTypes: [
        {
          id: 1,
          code: 'DEFAULT',
          value: 'Default',
        },
        {
          id: 2,
          code: 'REPAYMENT',
          value: 'Repayment',
        },
        {
          id: 3,
          code: 'DOWN_PAYMENT',
          value: 'Down payment',
        },
        {
          id: 4,
          code: 'MERCHANT_ISSUED_REFUND',
          value: 'Merchant issued refund',
        },
        {
          id: 5,
          code: 'PAYOUT_REFUND',
          value: 'Payout refund',
        },
        {
          id: 6,
          code: 'GOODWILL_CREDIT',
          value: 'Goodwill credit',
        },
        {
          id: 7,
          code: 'CHARGE_REFUND',
          value: 'Charge refund',
        },
        {
          id: 8,
          code: 'CHARGE_ADJUSTMENT',
          value: 'Charge adjustment',
        },
        {
          id: 9,
          code: 'WAIVE_INTEREST',
          value: 'Waive interest',
        },
        {
          id: 10,
          code: 'CHARGE_PAYMENT',
          value: 'Charge payment',
        },
        {
          id: 11,
          code: 'REFUND_FOR_ACTIVE_LOAN',
          value: 'Refund for active loan',
        },
      ],
      advancedPaymentAllocationFutureInstallmentAllocationRules: [
        {
          id: 1,
          code: 'NEXT_INSTALLMENT',
          value: 'Next installment',
        },
        {
          id: 2,
          code: 'LAST_INSTALLMENT',
          value: 'Last installment',
        },
        {
          id: 3,
          code: 'REAMORTIZATION',
          value: 'Reamortization',
        },
      ],
      advancedPaymentAllocationTypes: [
        {
          id: 1,
          code: 'PAST_DUE_PENALTY',
          value: 'Past due penalty',
        },
        {
          id: 2,
          code: 'PAST_DUE_FEE',
          value: 'Past due fee',
        },
        {
          id: 3,
          code: 'PAST_DUE_PRINCIPAL',
          value: 'Past due principal',
        },
        {
          id: 4,
          code: 'PAST_DUE_INTEREST',
          value: 'Past due interest',
        },
        {
          id: 5,
          code: 'DUE_PENALTY',
          value: 'Due penalty',
        },
        {
          id: 6,
          code: 'DUE_FEE',
          value: 'Due fee',
        },
        {
          id: 7,
          code: 'DUE_PRINCIPAL',
          value: 'Due principal',
        },
        {
          id: 8,
          code: 'DUE_INTEREST',
          value: 'Due interest',
        },
        {
          id: 9,
          code: 'IN_ADVANCE_PENALTY',
          value: 'In advance penalty',
        },
        {
          id: 10,
          code: 'IN_ADVANCE_FEE',
          value: 'In advance fee',
        },
        {
          id: 11,
          code: 'IN_ADVANCE_PRINCIPAL',
          value: 'In advance principal',
        },
        {
          id: 12,
          code: 'IN_ADVANCE_INTEREST',
          value: 'In advanced interest',
        },
      ],
      creditAllocationTransactionTypes: [
        {
          id: 1,
          code: 'CHARGEBACK',
          value: 'Chargeback',
        },
      ],
      creditAllocationAllocationTypes: [
        {
          id: 1,
          code: 'PENALTY',
          value: 'Penalty',
        },
        {
          id: 2,
          code: 'FEE',
          value: 'Fee',
        },
        {
          id: 3,
          code: 'PRINCIPAL',
          value: 'Principal',
        },
        {
          id: 4,
          code: 'INTEREST',
          value: 'Interest',
        },
      ],
      loanScheduleTypeOptions: [
        {
          id: 1,
          code: 'CUMULATIVE',
          value: 'Cumulative',
        },
        {
          id: 2,
          code: 'PROGRESSIVE',
          value: 'Progressive',
        },
      ],
      loanScheduleProcessingTypeOptions: [
        {
          id: 1,
          code: 'HORIZONTAL',
          value: 'Horizontal',
        },
        {
          id: 2,
          code: 'VERTICAL',
          value: 'Vertical',
        },
      ],
      interestRecalculationFrequencyTypeOptions: [
        {
          id: 1,
          code: 'interestRecalculationFrequencyType.same.as.repayment.period',
          value: 'Same as repayment period',
        },
        {
          id: 2,
          code: 'interestRecalculationFrequencyType.daily',
          value: 'Daily',
        },
        {
          id: 3,
          code: 'interestRecalculationFrequencyType.weekly',
          value: 'Weekly',
        },
        {
          id: 4,
          code: 'interestRecalculationFrequencyType.monthly',
          value: 'Monthly',
        },
      ],
      floatingRateOptions: [],
      repaymentStartDateTypeOptions: [
        {
          id: 1,
          code: 'repaymentStartDateType.disbursementDate',
          value: 'Disbursement Date',
        },
        {
          id: 2,
          code: 'repaymentStartDateType.submittedOnDate',
          value: 'Submitted On Date',
        },
      ],
      disallowExpectedDisbursements: false,
      allowApprovedDisbursedAmountsOverApplied: false,
      holdGuaranteeFunds: false,
      accountMovesOutOfNPAOnlyOnArrearsCompletion: false,
      syncExpectedWithDisbursementDate: false,
      isEqualAmortization: false,
      delinquencyBucketOptions: [
        {
          id: 1,
          name: 'UI Review Bucket 20261205',
          ranges: [
            {
              id: 1,
              classification: 'UI Review Range 20261205',
              minimumAgeDays: 1,
              maximumAgeDays: 31,
            },
          ],
        },
      ],
      enableDownPayment: false,
      enableAutoRepaymentForDownPayment: false,
      enableInstallmentLevelDelinquency: false,
      loanScheduleType: {
        id: 0,
        code: 'CUMULATIVE',
        value: 'Cumulative',
      },
      loanScheduleProcessingType: {
        id: 0,
        code: 'HORIZONTAL',
        value: 'Horizontal',
      },
      chargeOptions: [],
      penaltyOptions: [],
      taxGroupOptions: [],
      itemsByDefault: [],
    },
    detail: {
      id: 1,
      name: 'Synthetic loan product',
      shortName: 'QA',
      description: 'Isolated native loan report fixtures',
      fundId: 1,
      fundName: 'Loan QA 1796339653411',
      includeInBorrowerCycle: false,
      useBorrowerCycle: false,
      status: 'loanProduct.active',
      currency: {
        code: 'NGN',
        name: 'Nigerian Naira',
        decimalPlaces: 2,
        inMultiplesOf: 1,
        nameCode: 'currency.NGN',
        displayLabel: 'Nigerian Naira [NGN]',
      },
      principal: 1000.0,
      minPrincipal: 100.0,
      maxPrincipal: 100000.0,
      numberOfRepayments: 4,
      repaymentEvery: 1,
      repaymentFrequencyType: {
        id: 2,
        code: 'repaymentFrequency.periodFrequencyType.months',
        value: 'Months',
      },
      interestRatePerPeriod: 0.0,
      interestRateFrequencyType: {
        id: 2,
        code: 'interestRateFrequency.periodFrequencyType.months',
        value: 'Per month',
      },
      annualInterestRate: 0.0,
      isLinkedToFloatingInterestRates: false,
      isFloatingInterestRateCalculationAllowed: false,
      allowVariableInstallments: false,
      minimumGap: 0,
      maximumGap: 0,
      amortizationType: {
        id: 0,
        code: 'amortizationType.equal.principal',
        value: 'Equal principal payments',
      },
      interestType: {
        id: 1,
        code: 'interestType.flat',
        value: 'Flat',
      },
      interestCalculationPeriodType: {
        id: 1,
        code: 'interestCalculationPeriodType.same.as.repayment.period',
        value: 'Same as repayment period',
      },
      allowPartialPeriodInterestCalculation: false,
      transactionProcessingStrategyCode: 'mifos-standard-strategy',
      transactionProcessingStrategyName: 'Penalties, Fees, Interest, Principal order',
      paymentAllocation: [],
      creditAllocation: [],
      overdueDaysForNPA: 90,
      daysInMonthType: {
        id: 1,
        code: 'DaysInMonthType.actual',
        value: 'Actual',
      },
      daysInYearType: {
        id: 365,
        code: 'DaysInYearType.days365',
        value: '365 Days',
      },
      isInterestRecalculationEnabled: false,
      canDefineInstallmentAmount: false,
      repaymentStartDateType: {
        id: 1,
        code: 'repaymentStartDateType.disbursementDate',
        value: 'Disbursement Date',
      },
      principalVariationsForBorrowerCycle: [],
      interestRateVariationsForBorrowerCycle: [],
      numberOfRepaymentVariationsForBorrowerCycle: [],
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      canUseForTopup: false,
      isRatesEnabled: false,
      rates: [],
      fundOptions: [],
      paymentTypeOptions: [],
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      repaymentFrequencyTypeOptions: [
        {
          id: 0,
          code: 'repaymentFrequency.periodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'repaymentFrequency.periodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'repaymentFrequency.periodFrequencyType.months',
          value: 'Months',
        },
      ],
      interestRateFrequencyTypeOptions: [
        {
          id: 2,
          code: 'interestRateFrequency.periodFrequencyType.months',
          value: 'Per month',
        },
        {
          id: 3,
          code: 'interestRateFrequency.periodFrequencyType.years',
          value: 'Per year',
        },
        {
          id: 4,
          code: 'interestRateFrequency.periodFrequencyType.whole_term',
          value: 'Whole term',
        },
      ],
      amortizationTypeOptions: [
        {
          id: 1,
          code: 'amortizationType.equal.installments',
          value: 'Equal installments',
        },
        {
          id: 0,
          code: 'amortizationType.equal.principal',
          value: 'Equal principal payments',
        },
      ],
      interestTypeOptions: [
        {
          id: 1,
          code: 'interestType.flat',
          value: 'Flat',
        },
        {
          id: 0,
          code: 'interestType.declining.balance',
          value: 'Declining Balance',
        },
      ],
      interestCalculationPeriodTypeOptions: [
        {
          id: 0,
          code: 'interestCalculationPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 1,
          code: 'interestCalculationPeriodType.same.as.repayment.period',
          value: 'Same as repayment period',
        },
      ],
      transactionProcessingStrategyOptions: [
        {
          code: 'creocore-strategy',
          name: 'Creocore Unique',
        },
        {
          code: 'early-repayment-strategy',
          name: 'Early Repayment Strategy',
        },
        {
          code: 'mifos-standard-strategy',
          name: 'Penalties, Fees, Interest, Principal order',
        },
        {
          code: 'heavensfamily-strategy',
          name: 'HeavensFamily Unique',
        },
        {
          code: 'interest-principal-penalties-fees-order-strategy',
          name: 'Interest, Principal, Penalties, Fees Order',
        },
        {
          code: 'principal-interest-penalties-fees-order-strategy',
          name: 'Principal, Interest, Penalties, Fees Order',
        },
        {
          code: 'rbi-india-strategy',
          name: 'Overdue/Due Fee/Int,Principal',
        },
        {
          code: 'due-penalty-fee-interest-principal-in-advance-principal-penalty-fee-interest-strategy',
          name: 'Due penalty, fee, interest, principal, In advance principal, penalty, fee, interest',
        },
        {
          code: 'due-penalty-interest-principal-fee-in-advance-penalty-interest-principal-fee-strategy',
          name: 'Due penalty, interest, principal, fee, In advance penalty, interest, principal, fee',
        },
        {
          code: 'advanced-payment-allocation-strategy',
          name: 'Advanced payment allocation strategy',
        },
      ],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      valueConditionTypeOptions: [
        {
          id: 2,
          code: 'LoanProductValueConditionType.equal',
          value: 'equals',
        },
        {
          id: 3,
          code: 'LoanProductValueConditionType.greaterThan',
          value: 'greater than',
        },
      ],
      daysInMonthTypeOptions: [
        {
          id: 1,
          code: 'DaysInMonthType.actual',
          value: 'Actual',
        },
        {
          id: 30,
          code: 'DaysInMonthType.days360',
          value: '30 Days',
        },
      ],
      daysInYearTypeOptions: [
        {
          id: 1,
          code: 'DaysInYearType.actual',
          value: 'Actual',
        },
        {
          id: 360,
          code: 'DaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 364,
          code: 'DaysInYearType.days364',
          value: '364 Days',
        },
        {
          id: 365,
          code: 'DaysInYearType.days365',
          value: '365 Days',
        },
      ],
      interestRecalculationCompoundingTypeOptions: [
        {
          id: 0,
          code: 'interestRecalculationCompoundingMethod.none',
          value: 'None',
        },
        {
          id: 2,
          code: 'interestRecalculationCompoundingMethod.fee',
          value: 'Fee',
        },
        {
          id: 1,
          code: 'interestRecalculationCompoundingMethod.interest',
          value: 'Interest',
        },
        {
          id: 3,
          code: 'interestRecalculationCompoundingMethod.interest.and.fee',
          value: 'Fee and Interest',
        },
      ],
      interestRecalculationNthDayTypeOptions: [
        {
          id: 1,
          code: 'interestRecalculationCompounding.nthDayType.one',
          value: 'first',
        },
        {
          id: 2,
          code: 'interestRecalculationCompounding.nthDayType.two',
          value: 'second',
        },
        {
          id: 3,
          code: 'interestRecalculationCompounding.nthDayType.three',
          value: 'third',
        },
        {
          id: 4,
          code: 'interestRecalculationCompounding.nthDayType.four',
          value: 'fourth',
        },
        {
          id: -1,
          code: 'interestRecalculationCompounding.nthDayType.last',
          value: 'last',
        },
      ],
      interestRecalculationDayOfWeekTypeOptions: [
        {
          id: 7,
          code: 'interestRecalculationCompounding.weekDayType.sunday',
          value: 'SUNDAY',
        },
        {
          id: 1,
          code: 'interestRecalculationCompounding.weekDayType.monday',
          value: 'MONDAY',
        },
        {
          id: 2,
          code: 'interestRecalculationCompounding.weekDayType.tuesday',
          value: 'TUESDAY',
        },
        {
          id: 3,
          code: 'interestRecalculationCompounding.weekDayType.wednesday',
          value: 'WEDNESDAY',
        },
        {
          id: 4,
          code: 'interestRecalculationCompounding.weekDayType.thursday',
          value: 'THURSDAY',
        },
        {
          id: 5,
          code: 'interestRecalculationCompounding.weekDayType.friday',
          value: 'FRIDAY',
        },
        {
          id: 6,
          code: 'interestRecalculationCompounding.weekDayType.saturday',
          value: 'SATURDAY',
        },
      ],
      rescheduleStrategyTypeOptions: [
        {
          id: 3,
          code: 'loanRescheduleStrategyMethod.reduce.emi.amount',
          value: 'Reduce EMI amount',
        },
        {
          id: 2,
          code: 'loanRescheduleStrategyMethod.reduce.number.of.installments',
          value: 'Reduce number of installments',
        },
        {
          id: 1,
          code: 'loanRescheduleStrategyMethod.reschedule.next.repayments',
          value: 'Reschedule next repayments',
        },
      ],
      preClosureInterestCalculationStrategyOptions: [
        {
          id: 1,
          code: 'loanPreClosureInterestCalculationStrategy.tillPreClosureDate',
          value: 'Till Pre-Close Date',
        },
        {
          id: 2,
          code: 'loanPreClosureInterestCalculationStrategy.tillRestFrequencyDate',
          value: 'Till Rest Frequency Date',
        },
      ],
      advancedPaymentAllocationTransactionTypes: [
        {
          id: 1,
          code: 'DEFAULT',
          value: 'Default',
        },
        {
          id: 2,
          code: 'REPAYMENT',
          value: 'Repayment',
        },
        {
          id: 3,
          code: 'DOWN_PAYMENT',
          value: 'Down payment',
        },
        {
          id: 4,
          code: 'MERCHANT_ISSUED_REFUND',
          value: 'Merchant issued refund',
        },
        {
          id: 5,
          code: 'PAYOUT_REFUND',
          value: 'Payout refund',
        },
        {
          id: 6,
          code: 'GOODWILL_CREDIT',
          value: 'Goodwill credit',
        },
        {
          id: 7,
          code: 'CHARGE_REFUND',
          value: 'Charge refund',
        },
        {
          id: 8,
          code: 'CHARGE_ADJUSTMENT',
          value: 'Charge adjustment',
        },
        {
          id: 9,
          code: 'WAIVE_INTEREST',
          value: 'Waive interest',
        },
        {
          id: 10,
          code: 'CHARGE_PAYMENT',
          value: 'Charge payment',
        },
        {
          id: 11,
          code: 'REFUND_FOR_ACTIVE_LOAN',
          value: 'Refund for active loan',
        },
      ],
      advancedPaymentAllocationFutureInstallmentAllocationRules: [
        {
          id: 1,
          code: 'NEXT_INSTALLMENT',
          value: 'Next installment',
        },
        {
          id: 2,
          code: 'LAST_INSTALLMENT',
          value: 'Last installment',
        },
        {
          id: 3,
          code: 'REAMORTIZATION',
          value: 'Reamortization',
        },
      ],
      advancedPaymentAllocationTypes: [
        {
          id: 1,
          code: 'PAST_DUE_PENALTY',
          value: 'Past due penalty',
        },
        {
          id: 2,
          code: 'PAST_DUE_FEE',
          value: 'Past due fee',
        },
        {
          id: 3,
          code: 'PAST_DUE_PRINCIPAL',
          value: 'Past due principal',
        },
        {
          id: 4,
          code: 'PAST_DUE_INTEREST',
          value: 'Past due interest',
        },
        {
          id: 5,
          code: 'DUE_PENALTY',
          value: 'Due penalty',
        },
        {
          id: 6,
          code: 'DUE_FEE',
          value: 'Due fee',
        },
        {
          id: 7,
          code: 'DUE_PRINCIPAL',
          value: 'Due principal',
        },
        {
          id: 8,
          code: 'DUE_INTEREST',
          value: 'Due interest',
        },
        {
          id: 9,
          code: 'IN_ADVANCE_PENALTY',
          value: 'In advance penalty',
        },
        {
          id: 10,
          code: 'IN_ADVANCE_FEE',
          value: 'In advance fee',
        },
        {
          id: 11,
          code: 'IN_ADVANCE_PRINCIPAL',
          value: 'In advance principal',
        },
        {
          id: 12,
          code: 'IN_ADVANCE_INTEREST',
          value: 'In advanced interest',
        },
      ],
      creditAllocationTransactionTypes: [
        {
          id: 1,
          code: 'CHARGEBACK',
          value: 'Chargeback',
        },
      ],
      creditAllocationAllocationTypes: [
        {
          id: 1,
          code: 'PENALTY',
          value: 'Penalty',
        },
        {
          id: 2,
          code: 'FEE',
          value: 'Fee',
        },
        {
          id: 3,
          code: 'PRINCIPAL',
          value: 'Principal',
        },
        {
          id: 4,
          code: 'INTEREST',
          value: 'Interest',
        },
      ],
      loanScheduleTypeOptions: [
        {
          id: 1,
          code: 'CUMULATIVE',
          value: 'Cumulative',
        },
        {
          id: 2,
          code: 'PROGRESSIVE',
          value: 'Progressive',
        },
      ],
      loanScheduleProcessingTypeOptions: [
        {
          id: 1,
          code: 'HORIZONTAL',
          value: 'Horizontal',
        },
        {
          id: 2,
          code: 'VERTICAL',
          value: 'Vertical',
        },
      ],
      interestRecalculationFrequencyTypeOptions: [
        {
          id: 1,
          code: 'interestRecalculationFrequencyType.same.as.repayment.period',
          value: 'Same as repayment period',
        },
        {
          id: 2,
          code: 'interestRecalculationFrequencyType.daily',
          value: 'Daily',
        },
        {
          id: 3,
          code: 'interestRecalculationFrequencyType.weekly',
          value: 'Weekly',
        },
        {
          id: 4,
          code: 'interestRecalculationFrequencyType.monthly',
          value: 'Monthly',
        },
      ],
      floatingRateOptions: [],
      repaymentStartDateTypeOptions: [
        {
          id: 1,
          code: 'repaymentStartDateType.disbursementDate',
          value: 'Disbursement Date',
        },
        {
          id: 2,
          code: 'repaymentStartDateType.submittedOnDate',
          value: 'Submitted On Date',
        },
      ],
      multiDisburseLoan: false,
      maxTrancheCount: 0,
      disallowExpectedDisbursements: false,
      allowApprovedDisbursedAmountsOverApplied: false,
      overAppliedNumber: 0,
      principalThresholdForLastInstallment: 0.0,
      holdGuaranteeFunds: false,
      accountMovesOutOfNPAOnlyOnArrearsCompletion: false,
      allowAttributeOverrides: {
        amortizationType: true,
        interestType: true,
        transactionProcessingStrategyCode: true,
        interestCalculationPeriodType: true,
        inArrearsTolerance: true,
        repaymentEvery: true,
        graceOnPrincipalAndInterestPayment: true,
        graceOnArrearsAgeing: true,
        isNew: true,
      },
      syncExpectedWithDisbursementDate: false,
      isEqualAmortization: false,
      delinquencyBucketOptions: [
        {
          id: 1,
          name: 'UI Review Bucket 20261205',
          ranges: [
            {
              id: 1,
              classification: 'UI Review Range 20261205',
              minimumAgeDays: 1,
              maximumAgeDays: 31,
            },
          ],
        },
      ],
      delinquencyBucket: {
        ranges: [],
      },
      enableDownPayment: false,
      enableAutoRepaymentForDownPayment: false,
      enableInstallmentLevelDelinquency: false,
      loanScheduleType: {
        id: 0,
        code: 'CUMULATIVE',
        value: 'Cumulative',
      },
      loanScheduleProcessingType: {
        id: 0,
        code: 'HORIZONTAL',
        value: 'Horizontal',
      },
      chargeOptions: [],
      penaltyOptions: [],
      taxGroupOptions: [],
      itemsByDefault: [],
      charges: [],
    },
  },
  saving: {
    template: {
      currency: {
        code: '',
        name: '',
        decimalPlaces: 0,
        inMultiplesOf: 0,
        displaySymbol: '',
        nameCode: '',
        displayLabel: ' []',
      },
      interestCompoundingPeriodType: {
        id: 1,
        code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
        value: 'Daily',
      },
      interestPostingPeriodType: {
        id: 4,
        code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
        value: 'Monthly',
      },
      interestCalculationType: {
        id: 1,
        code: 'savingsInterestCalculationType.dailybalance',
        value: 'Daily Balance',
      },
      interestCalculationDaysInYearType: {
        id: 365,
        code: 'savingsInterestCalculationDaysInYearType.days365',
        value: '365 Days',
      },
      withdrawalFeeForTransfers: false,
      allowOverdraft: false,
      enforceMinRequiredBalance: false,
      lienAllowed: false,
      withHoldTax: false,
      accountMappingForPayment: 'Asset',
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      interestCompoundingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.biannual',
          value: 'Semi-Annual',
        },
        {
          id: 7,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.annual',
          value: 'Annually',
        },
        {
          id: 8,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding',
          value: 'No Compounding - Simple Interest',
        },
      ],
      interestPostingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.biannual',
          value: 'BiAnnual',
        },
        {
          id: 7,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.annual',
          value: 'Annually',
        },
      ],
      interestCalculationTypeOptions: [
        {
          id: 1,
          code: 'savingsInterestCalculationType.dailybalance',
          value: 'Daily Balance',
        },
        {
          id: 2,
          code: 'savingsInterestCalculationType.averagedailybalance',
          value: 'Average Daily Balance',
        },
      ],
      interestCalculationDaysInYearTypeOptions: [
        {
          id: 360,
          code: 'savingsInterestCalculationDaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 365,
          code: 'savingsInterestCalculationDaysInYearType.days365',
          value: '365 Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'savings.lockin.savingsPeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'savings.lockin.savingsPeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'savings.lockin.savingsPeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'savings.lockin.savingsPeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      withdrawalFeeTypeOptions: [
        {
          id: 1,
          code: 'savingsWithdrawalFeesType.flat',
          value: 'Flat',
        },
        {
          id: 2,
          code: 'savingsWithdrawalFeesType.percent.of.amount',
          value: '% of Amount',
        },
      ],
      paymentTypeOptions: [],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      taxGroupOptions: [],
      isDormancyTrackingActive: false,
      chargeOptions: [],
      penaltyOptions: [],
      fundOptions: [],
      itemsByDefault: [],
    },
    detail: {
      id: 1,
      name: 'Synthetic saving product',
      shortName: 'QA',
      currency: {
        code: 'NGN',
        name: 'Nigerian Naira',
        decimalPlaces: 2,
        inMultiplesOf: 1,
        nameCode: 'currency.NGN',
        displayLabel: 'Nigerian Naira [NGN]',
      },
      nominalAnnualInterestRate: 0.0,
      interestCompoundingPeriodType: {
        id: 1,
        code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
        value: 'Daily',
      },
      interestPostingPeriodType: {
        id: 4,
        code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
        value: 'Monthly',
      },
      interestCalculationType: {
        id: 1,
        code: 'savingsInterestCalculationType.dailybalance',
        value: 'Daily Balance',
      },
      interestCalculationDaysInYearType: {
        id: 365,
        code: 'savingsInterestCalculationDaysInYearType.days365',
        value: '365 Days',
      },
      withdrawalFeeForTransfers: false,
      allowOverdraft: false,
      overdraftLimit: 0.0,
      minRequiredBalance: 0.0,
      enforceMinRequiredBalance: false,
      maxAllowedLienLimit: 0.0,
      lienAllowed: false,
      nominalAnnualInterestRateOverdraft: 0.0,
      minOverdraftForInterestCalculation: 0.0,
      withHoldTax: false,
      accountMappingForPayment: 'Asset',
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      charges: [],
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      interestCompoundingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.biannual',
          value: 'Semi-Annual',
        },
        {
          id: 7,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.annual',
          value: 'Annually',
        },
        {
          id: 8,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding',
          value: 'No Compounding - Simple Interest',
        },
      ],
      interestPostingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.biannual',
          value: 'BiAnnual',
        },
        {
          id: 7,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.annual',
          value: 'Annually',
        },
      ],
      interestCalculationTypeOptions: [
        {
          id: 1,
          code: 'savingsInterestCalculationType.dailybalance',
          value: 'Daily Balance',
        },
        {
          id: 2,
          code: 'savingsInterestCalculationType.averagedailybalance',
          value: 'Average Daily Balance',
        },
      ],
      interestCalculationDaysInYearTypeOptions: [
        {
          id: 360,
          code: 'savingsInterestCalculationDaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 365,
          code: 'savingsInterestCalculationDaysInYearType.days365',
          value: '365 Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'savings.lockin.savingsPeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'savings.lockin.savingsPeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'savings.lockin.savingsPeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'savings.lockin.savingsPeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      withdrawalFeeTypeOptions: [
        {
          id: 1,
          code: 'savingsWithdrawalFeesType.flat',
          value: 'Flat',
        },
        {
          id: 2,
          code: 'savingsWithdrawalFeesType.percent.of.amount',
          value: '% of Amount',
        },
      ],
      paymentTypeOptions: [],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      taxGroupOptions: [],
      isDormancyTrackingActive: false,
      chargeOptions: [],
      penaltyOptions: [],
      fundOptions: [],
      itemsByDefault: [],
    },
  },
  fixedDeposit: {
    template: {
      preClosurePenalApplicable: false,
      allowUpfrontInterest: false,
      allowInterestLiquidation: false,
      allowPrincipalLiquidation: false,
      allowPrincipalInterestLiquidation: false,
      allowPrincipalTopup: false,
      allowInterestRateChange: false,
      preClosurePenalInterestOnTypeOptions: [
        {
          id: 1,
          code: 'preClosurePenalInterestOnType.wholeTerm',
          value: 'Whole term',
        },
        {
          id: 2,
          code: 'preClosurePenalInterestOnType.tillPrematureWithdrawal',
          value: 'Till Premature Withdrawal',
        },
      ],
      periodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'frequencyperiodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'frequencyperiodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'frequencyperiodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'frequencyperiodFrequencyType.years',
          value: 'Years',
        },
        {
          id: 5,
          code: 'periodFrequencyType.invalid',
          value: 'Invalid',
        },
      ],
      currency: {
        code: '',
        name: '',
        decimalPlaces: 0,
        inMultiplesOf: 0,
        displaySymbol: '',
        nameCode: '',
        displayLabel: ' []',
      },
      interestCompoundingPeriodType: {
        id: 1,
        code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
        value: 'Daily',
      },
      interestPostingPeriodType: {
        id: 4,
        code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
        value: 'Monthly',
      },
      interestCalculationType: {
        id: 1,
        code: 'savingsInterestCalculationType.dailybalance',
        value: 'Daily Balance',
      },
      interestCalculationDaysInYearType: {
        id: 365,
        code: 'savingsInterestCalculationDaysInYearType.days365',
        value: '365 Days',
      },
      withHoldTax: false,
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      interestCompoundingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.biannual',
          value: 'Semi-Annual',
        },
        {
          id: 7,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.annual',
          value: 'Annually',
        },
        {
          id: 8,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding',
          value: 'No Compounding - Simple Interest',
        },
      ],
      interestPostingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.biannual',
          value: 'BiAnnual',
        },
        {
          id: 7,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.annual',
          value: 'Annually',
        },
      ],
      interestCalculationTypeOptions: [
        {
          id: 1,
          code: 'savingsInterestCalculationType.dailybalance',
          value: 'Daily Balance',
        },
        {
          id: 2,
          code: 'savingsInterestCalculationType.averagedailybalance',
          value: 'Average Daily Balance',
        },
      ],
      interestCalculationDaysInYearTypeOptions: [
        {
          id: 360,
          code: 'savingsInterestCalculationDaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 365,
          code: 'savingsInterestCalculationDaysInYearType.days365',
          value: '365 Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'savings.lockin.savingsPeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'savings.lockin.savingsPeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'savings.lockin.savingsPeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'savings.lockin.savingsPeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      withdrawalFeeTypeOptions: [
        {
          id: 1,
          code: 'savingsWithdrawalFeesType.flat',
          value: 'Flat',
        },
        {
          id: 2,
          code: 'savingsWithdrawalFeesType.percent.of.amount',
          value: '% of Amount',
        },
      ],
      paymentTypeOptions: [],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      chartTemplate: {
        isPrimaryGroupingByAmount: false,
        periodTypes: [
          {
            id: 0,
            code: 'periodFrequencyType.days',
            value: 'Days',
          },
          {
            id: 1,
            code: 'periodFrequencyType.weeks',
            value: 'Weeks',
          },
          {
            id: 2,
            code: 'periodFrequencyType.months',
            value: 'Months',
          },
          {
            id: 3,
            code: 'periodFrequencyType.years',
            value: 'Years',
          },
          {
            id: 4,
            code: 'periodFrequencyType.whole_term',
            value: 'Whole Term',
          },
        ],
        entityTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveEntityType.customer',
            value: 'Customer',
          },
          {
            id: 3,
            code: 'InterestIncentiveEntityType.account',
            value: 'account',
          },
        ],
        attributeNameOptions: [
          {
            id: 2,
            code: 'InterestIncentiveAttributeName.gender',
            value: 'Gender',
          },
          {
            id: 3,
            code: 'InterestIncentiveAttributeName.age',
            value: 'age',
          },
          {
            id: 4,
            code: 'InterestIncentiveAttributeName.clientType',
            value: 'Client Type',
          },
          {
            id: 5,
            code: 'InterestIncentiveAttributeName.clientClassification',
            value: 'Client Classification',
          },
        ],
        conditionTypeOptions: [
          {
            id: 1,
            code: 'incentiveConditionType.lessthan',
            value: 'lessthan',
          },
          {
            id: 2,
            code: 'incentiveConditionType.equal',
            value: 'equal',
          },
          {
            id: 3,
            code: 'incentiveConditionType.greterthan',
            value: 'greterthan',
          },
          {
            id: 4,
            code: 'incentiveConditionType.notequal',
            value: 'notEqual',
          },
        ],
        incentiveTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveType.fixed',
            value: 'Fixed',
          },
          {
            id: 3,
            code: 'InterestIncentiveType.incentive',
            value: 'Incentive',
          },
        ],
        genderOptions: [],
        clientTypeOptions: [],
        clientClassificationOptions: [],
      },
      taxGroupOptions: [],
      chargeOptions: [],
      penaltyOptions: [],
      fundOptions: [],
      itemsByDefault: [],
    },
    detail: {
      preClosurePenalApplicable: false,
      minDepositTerm: 1,
      maxDepositTerm: 3650,
      minDepositTermType: {
        id: 0,
        code: 'deposit.term.savingsPeriodFrequencyType.days',
        value: 'Days',
      },
      maxDepositTermType: {
        id: 0,
        code: 'deposit.term.savingsPeriodFrequencyType.days',
        value: 'Days',
      },
      minDepositAmount: 100.0,
      depositAmount: 1000.0,
      maxDepositAmount: 1000000.0,
      allowUpfrontInterest: true,
      allowInterestLiquidation: true,
      allowPrincipalLiquidation: true,
      allowPrincipalInterestLiquidation: true,
      allowPrincipalTopup: true,
      allowInterestRateChange: true,
      preClosurePenalInterestOnTypeOptions: [
        {
          id: 1,
          code: 'preClosurePenalInterestOnType.wholeTerm',
          value: 'Whole term',
        },
        {
          id: 2,
          code: 'preClosurePenalInterestOnType.tillPrematureWithdrawal',
          value: 'Till Premature Withdrawal',
        },
      ],
      periodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'frequencyperiodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'frequencyperiodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'frequencyperiodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'frequencyperiodFrequencyType.years',
          value: 'Years',
        },
        {
          id: 5,
          code: 'periodFrequencyType.invalid',
          value: 'Invalid',
        },
      ],
      id: 11,
      name: 'Synthetic fixedDeposit product',
      shortName: 'QA',
      description: 'Native isolated FD acceptance',
      currency: {
        code: 'NGN',
        name: 'Nigerian Naira',
        decimalPlaces: 2,
        inMultiplesOf: 1,
        nameCode: 'currency.NGN',
        displayLabel: 'Nigerian Naira [NGN]',
      },
      nominalAnnualInterestRate: 0.0,
      interestCompoundingPeriodType: {
        id: 4,
        code: 'savings.interest.period.savingsCompoundingInterestPeriodType.monthly',
        value: 'Monthly',
      },
      interestPostingPeriodType: {
        id: 4,
        code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
        value: 'Monthly',
      },
      interestCalculationType: {
        id: 1,
        code: 'savingsInterestCalculationType.dailybalance',
        value: 'Daily Balance',
      },
      interestCalculationDaysInYearType: {
        id: 365,
        code: 'savingsInterestCalculationDaysInYearType.days365',
        value: '365 Days',
      },
      withHoldTax: true,
      taxGroup: {
        id: 4,
        name: 'FD QA tax 1796337135729',
      },
      accountingRule: {
        id: 2,
        code: 'accountingRuleType.cash',
        value: 'CASH BASED',
      },
      accountingMappings: {
        savingsReferenceAccount: {
          id: 26,
          name: 'FD QA asset 1796337135729',
          glCode: '17963371357291as',
        },
        incomeFromFeeAccount: {
          id: 29,
          name: 'FD QA income 1796337135729',
          glCode: '17963371357294in',
        },
        incomeFromPenaltyAccount: {
          id: 29,
          name: 'FD QA income 1796337135729',
          glCode: '17963371357294in',
        },
        interestOnSavingsAccount: {
          id: 30,
          name: 'FD QA expense 1796337135729',
          glCode: '17963371357295ex',
        },
        savingsControlAccount: {
          id: 27,
          name: 'FD QA liability 1796337135729',
          glCode: '17963371357292li',
        },
        transfersInSuspenseAccount: {
          id: 27,
          name: 'FD QA liability 1796337135729',
          glCode: '17963371357292li',
        },
      },
      charges: [],
      interestRateCharts: [
        {
          id: 1,
          fromDate: [2020, 1, 1],
          productId: 11,
          productName: 'FD financial QA 1796337135729',
          isPrimaryGroupingByAmount: false,
          chartSlabs: [
            {
              id: 1,
              description: '12 percent',
              periodType: {
                id: 0,
                code: 'periodFrequencyType.days',
                value: 'Days',
              },
              fromPeriod: 1,
              annualInterestRate: 12.0,
              currency: {
                code: 'NGN',
                name: 'Nigerian Naira',
                decimalPlaces: 2,
                nameCode: 'currency.NGN',
                displayLabel: 'Nigerian Naira [NGN]',
              },
            },
          ],
          periodTypes: [
            {
              id: 0,
              code: 'periodFrequencyType.days',
              value: 'Days',
            },
            {
              id: 1,
              code: 'periodFrequencyType.weeks',
              value: 'Weeks',
            },
            {
              id: 2,
              code: 'periodFrequencyType.months',
              value: 'Months',
            },
            {
              id: 3,
              code: 'periodFrequencyType.years',
              value: 'Years',
            },
            {
              id: 4,
              code: 'periodFrequencyType.whole_term',
              value: 'Whole Term',
            },
          ],
          entityTypeOptions: [
            {
              id: 2,
              code: 'InterestIncentiveEntityType.customer',
              value: 'Customer',
            },
            {
              id: 3,
              code: 'InterestIncentiveEntityType.account',
              value: 'account',
            },
          ],
          attributeNameOptions: [
            {
              id: 2,
              code: 'InterestIncentiveAttributeName.gender',
              value: 'Gender',
            },
            {
              id: 3,
              code: 'InterestIncentiveAttributeName.age',
              value: 'age',
            },
            {
              id: 4,
              code: 'InterestIncentiveAttributeName.clientType',
              value: 'Client Type',
            },
            {
              id: 5,
              code: 'InterestIncentiveAttributeName.clientClassification',
              value: 'Client Classification',
            },
          ],
          conditionTypeOptions: [
            {
              id: 1,
              code: 'incentiveConditionType.lessthan',
              value: 'lessthan',
            },
            {
              id: 2,
              code: 'incentiveConditionType.equal',
              value: 'equal',
            },
            {
              id: 3,
              code: 'incentiveConditionType.greterthan',
              value: 'greterthan',
            },
            {
              id: 4,
              code: 'incentiveConditionType.notequal',
              value: 'notEqual',
            },
          ],
          incentiveTypeOptions: [
            {
              id: 2,
              code: 'InterestIncentiveType.fixed',
              value: 'Fixed',
            },
            {
              id: 3,
              code: 'InterestIncentiveType.incentive',
              value: 'Incentive',
            },
          ],
          genderOptions: [],
          clientTypeOptions: [],
          clientClassificationOptions: [],
        },
      ],
      activeChart: {
        id: 1,
        fromDate: [2020, 1, 1],
        productId: 11,
        productName: 'FD financial QA 1796337135729',
        isPrimaryGroupingByAmount: false,
        chartSlabs: [
          {
            id: 1,
            description: '12 percent',
            periodType: {
              id: 0,
              code: 'periodFrequencyType.days',
              value: 'Days',
            },
            fromPeriod: 1,
            annualInterestRate: 12.0,
            currency: {
              code: 'NGN',
              name: 'Nigerian Naira',
              decimalPlaces: 2,
              nameCode: 'currency.NGN',
              displayLabel: 'Nigerian Naira [NGN]',
            },
          },
        ],
        periodTypes: [
          {
            id: 0,
            code: 'periodFrequencyType.days',
            value: 'Days',
          },
          {
            id: 1,
            code: 'periodFrequencyType.weeks',
            value: 'Weeks',
          },
          {
            id: 2,
            code: 'periodFrequencyType.months',
            value: 'Months',
          },
          {
            id: 3,
            code: 'periodFrequencyType.years',
            value: 'Years',
          },
          {
            id: 4,
            code: 'periodFrequencyType.whole_term',
            value: 'Whole Term',
          },
        ],
        entityTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveEntityType.customer',
            value: 'Customer',
          },
          {
            id: 3,
            code: 'InterestIncentiveEntityType.account',
            value: 'account',
          },
        ],
        attributeNameOptions: [
          {
            id: 2,
            code: 'InterestIncentiveAttributeName.gender',
            value: 'Gender',
          },
          {
            id: 3,
            code: 'InterestIncentiveAttributeName.age',
            value: 'age',
          },
          {
            id: 4,
            code: 'InterestIncentiveAttributeName.clientType',
            value: 'Client Type',
          },
          {
            id: 5,
            code: 'InterestIncentiveAttributeName.clientClassification',
            value: 'Client Classification',
          },
        ],
        conditionTypeOptions: [
          {
            id: 1,
            code: 'incentiveConditionType.lessthan',
            value: 'lessthan',
          },
          {
            id: 2,
            code: 'incentiveConditionType.equal',
            value: 'equal',
          },
          {
            id: 3,
            code: 'incentiveConditionType.greterthan',
            value: 'greterthan',
          },
          {
            id: 4,
            code: 'incentiveConditionType.notequal',
            value: 'notEqual',
          },
        ],
        incentiveTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveType.fixed',
            value: 'Fixed',
          },
          {
            id: 3,
            code: 'InterestIncentiveType.incentive',
            value: 'Incentive',
          },
        ],
        genderOptions: [],
        clientTypeOptions: [],
        clientClassificationOptions: [],
      },
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      interestCompoundingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.biannual',
          value: 'Semi-Annual',
        },
        {
          id: 7,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.annual',
          value: 'Annually',
        },
        {
          id: 8,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding',
          value: 'No Compounding - Simple Interest',
        },
      ],
      interestPostingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.biannual',
          value: 'BiAnnual',
        },
        {
          id: 7,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.annual',
          value: 'Annually',
        },
      ],
      interestCalculationTypeOptions: [
        {
          id: 1,
          code: 'savingsInterestCalculationType.dailybalance',
          value: 'Daily Balance',
        },
        {
          id: 2,
          code: 'savingsInterestCalculationType.averagedailybalance',
          value: 'Average Daily Balance',
        },
      ],
      interestCalculationDaysInYearTypeOptions: [
        {
          id: 360,
          code: 'savingsInterestCalculationDaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 365,
          code: 'savingsInterestCalculationDaysInYearType.days365',
          value: '365 Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'savings.lockin.savingsPeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'savings.lockin.savingsPeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'savings.lockin.savingsPeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'savings.lockin.savingsPeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      withdrawalFeeTypeOptions: [
        {
          id: 1,
          code: 'savingsWithdrawalFeesType.flat',
          value: 'Flat',
        },
        {
          id: 2,
          code: 'savingsWithdrawalFeesType.percent.of.amount',
          value: '% of Amount',
        },
      ],
      paymentTypeOptions: [],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      chartTemplate: {
        isPrimaryGroupingByAmount: false,
        periodTypes: [
          {
            id: 0,
            code: 'periodFrequencyType.days',
            value: 'Days',
          },
          {
            id: 1,
            code: 'periodFrequencyType.weeks',
            value: 'Weeks',
          },
          {
            id: 2,
            code: 'periodFrequencyType.months',
            value: 'Months',
          },
          {
            id: 3,
            code: 'periodFrequencyType.years',
            value: 'Years',
          },
          {
            id: 4,
            code: 'periodFrequencyType.whole_term',
            value: 'Whole Term',
          },
        ],
        entityTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveEntityType.customer',
            value: 'Customer',
          },
          {
            id: 3,
            code: 'InterestIncentiveEntityType.account',
            value: 'account',
          },
        ],
        attributeNameOptions: [
          {
            id: 2,
            code: 'InterestIncentiveAttributeName.gender',
            value: 'Gender',
          },
          {
            id: 3,
            code: 'InterestIncentiveAttributeName.age',
            value: 'age',
          },
          {
            id: 4,
            code: 'InterestIncentiveAttributeName.clientType',
            value: 'Client Type',
          },
          {
            id: 5,
            code: 'InterestIncentiveAttributeName.clientClassification',
            value: 'Client Classification',
          },
        ],
        conditionTypeOptions: [
          {
            id: 1,
            code: 'incentiveConditionType.lessthan',
            value: 'lessthan',
          },
          {
            id: 2,
            code: 'incentiveConditionType.equal',
            value: 'equal',
          },
          {
            id: 3,
            code: 'incentiveConditionType.greterthan',
            value: 'greterthan',
          },
          {
            id: 4,
            code: 'incentiveConditionType.notequal',
            value: 'notEqual',
          },
        ],
        incentiveTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveType.fixed',
            value: 'Fixed',
          },
          {
            id: 3,
            code: 'InterestIncentiveType.incentive',
            value: 'Incentive',
          },
        ],
        genderOptions: [],
        clientTypeOptions: [],
        clientClassificationOptions: [],
      },
      taxGroupOptions: [],
      chargeOptions: [],
      penaltyOptions: [],
      fundOptions: [],
      itemsByDefault: [],
    },
  },
  recurringDeposit: {
    template: {
      preClosurePenalApplicable: false,
      isMandatoryDeposit: false,
      allowWithdrawal: false,
      adjustAdvanceTowardsFuturePayments: false,
      preClosurePenalInterestOnTypeOptions: [
        {
          id: 1,
          code: 'preClosurePenalInterestOnType.wholeTerm',
          value: 'Whole term',
        },
        {
          id: 2,
          code: 'preClosurePenalInterestOnType.tillPrematureWithdrawal',
          value: 'Till Premature Withdrawal',
        },
      ],
      periodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'frequencyperiodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'frequencyperiodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'frequencyperiodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'frequencyperiodFrequencyType.years',
          value: 'Years',
        },
        {
          id: 5,
          code: 'periodFrequencyType.invalid',
          value: 'Invalid',
        },
      ],
      currency: {
        code: '',
        name: '',
        decimalPlaces: 0,
        inMultiplesOf: 0,
        displaySymbol: '',
        nameCode: '',
        displayLabel: ' []',
      },
      interestCompoundingPeriodType: {
        id: 1,
        code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
        value: 'Daily',
      },
      interestPostingPeriodType: {
        id: 4,
        code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
        value: 'Monthly',
      },
      interestCalculationType: {
        id: 1,
        code: 'savingsInterestCalculationType.dailybalance',
        value: 'Daily Balance',
      },
      interestCalculationDaysInYearType: {
        id: 365,
        code: 'savingsInterestCalculationDaysInYearType.days365',
        value: '365 Days',
      },
      withHoldTax: false,
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      interestCompoundingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.biannual',
          value: 'Semi-Annual',
        },
        {
          id: 7,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.annual',
          value: 'Annually',
        },
        {
          id: 8,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding',
          value: 'No Compounding - Simple Interest',
        },
      ],
      interestPostingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.biannual',
          value: 'BiAnnual',
        },
        {
          id: 7,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.annual',
          value: 'Annually',
        },
      ],
      interestCalculationTypeOptions: [
        {
          id: 1,
          code: 'savingsInterestCalculationType.dailybalance',
          value: 'Daily Balance',
        },
        {
          id: 2,
          code: 'savingsInterestCalculationType.averagedailybalance',
          value: 'Average Daily Balance',
        },
      ],
      interestCalculationDaysInYearTypeOptions: [
        {
          id: 360,
          code: 'savingsInterestCalculationDaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 365,
          code: 'savingsInterestCalculationDaysInYearType.days365',
          value: '365 Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'savings.lockin.savingsPeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'savings.lockin.savingsPeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'savings.lockin.savingsPeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'savings.lockin.savingsPeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      withdrawalFeeTypeOptions: [
        {
          id: 1,
          code: 'savingsWithdrawalFeesType.flat',
          value: 'Flat',
        },
        {
          id: 2,
          code: 'savingsWithdrawalFeesType.percent.of.amount',
          value: '% of Amount',
        },
      ],
      paymentTypeOptions: [],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      chartTemplate: {
        isPrimaryGroupingByAmount: false,
        periodTypes: [
          {
            id: 0,
            code: 'periodFrequencyType.days',
            value: 'Days',
          },
          {
            id: 1,
            code: 'periodFrequencyType.weeks',
            value: 'Weeks',
          },
          {
            id: 2,
            code: 'periodFrequencyType.months',
            value: 'Months',
          },
          {
            id: 3,
            code: 'periodFrequencyType.years',
            value: 'Years',
          },
          {
            id: 4,
            code: 'periodFrequencyType.whole_term',
            value: 'Whole Term',
          },
        ],
        entityTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveEntityType.customer',
            value: 'Customer',
          },
          {
            id: 3,
            code: 'InterestIncentiveEntityType.account',
            value: 'account',
          },
        ],
        attributeNameOptions: [
          {
            id: 2,
            code: 'InterestIncentiveAttributeName.gender',
            value: 'Gender',
          },
          {
            id: 3,
            code: 'InterestIncentiveAttributeName.age',
            value: 'age',
          },
          {
            id: 4,
            code: 'InterestIncentiveAttributeName.clientType',
            value: 'Client Type',
          },
          {
            id: 5,
            code: 'InterestIncentiveAttributeName.clientClassification',
            value: 'Client Classification',
          },
        ],
        conditionTypeOptions: [
          {
            id: 1,
            code: 'incentiveConditionType.lessthan',
            value: 'lessthan',
          },
          {
            id: 2,
            code: 'incentiveConditionType.equal',
            value: 'equal',
          },
          {
            id: 3,
            code: 'incentiveConditionType.greterthan',
            value: 'greterthan',
          },
          {
            id: 4,
            code: 'incentiveConditionType.notequal',
            value: 'notEqual',
          },
        ],
        incentiveTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveType.fixed',
            value: 'Fixed',
          },
          {
            id: 3,
            code: 'InterestIncentiveType.incentive',
            value: 'Incentive',
          },
        ],
        genderOptions: [],
        clientTypeOptions: [],
        clientClassificationOptions: [],
      },
      taxGroupOptions: [],
      chargeOptions: [],
      penaltyOptions: [],
      fundOptions: [],
      itemsByDefault: [],
    },
    detail: {
      preClosurePenalApplicable: false,
      minDepositTerm: 1,
      minDepositTermType: {
        id: 0,
        code: 'deposit.term.savingsPeriodFrequencyType.days',
        value: 'Days',
      },
      depositAmount: 1000.0,
      isMandatoryDeposit: false,
      allowWithdrawal: false,
      adjustAdvanceTowardsFuturePayments: false,
      preClosurePenalInterestOnTypeOptions: [
        {
          id: 1,
          code: 'preClosurePenalInterestOnType.wholeTerm',
          value: 'Whole term',
        },
        {
          id: 2,
          code: 'preClosurePenalInterestOnType.tillPrematureWithdrawal',
          value: 'Till Premature Withdrawal',
        },
      ],
      periodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'frequencyperiodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'frequencyperiodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'frequencyperiodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'frequencyperiodFrequencyType.years',
          value: 'Years',
        },
        {
          id: 5,
          code: 'periodFrequencyType.invalid',
          value: 'Invalid',
        },
      ],
      id: 30,
      name: 'Synthetic recurringDeposit product',
      shortName: 'QA',
      description: 'Native product walkthrough',
      currency: {
        code: 'NGN',
        name: 'Nigerian Naira',
        decimalPlaces: 2,
        inMultiplesOf: 1,
        nameCode: 'currency.NGN',
        displayLabel: 'Nigerian Naira [NGN]',
      },
      nominalAnnualInterestRate: 0.0,
      interestCompoundingPeriodType: {
        id: 1,
        code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
        value: 'Daily',
      },
      interestPostingPeriodType: {
        id: 4,
        code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
        value: 'Monthly',
      },
      interestCalculationType: {
        id: 1,
        code: 'savingsInterestCalculationType.dailybalance',
        value: 'Daily Balance',
      },
      interestCalculationDaysInYearType: {
        id: 365,
        code: 'savingsInterestCalculationDaysInYearType.days365',
        value: '365 Days',
      },
      withHoldTax: false,
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      charges: [],
      interestRateCharts: [
        {
          id: 9,
          name: 'UI QA recurring-deposit-products 1796370213635',
          description: 'Native product walkthrough',
          fromDate: [2026, 12, 1],
          productId: 30,
          productName: 'UI QA recurring-deposit-products 1796370213635',
          isPrimaryGroupingByAmount: false,
          chartSlabs: [
            {
              id: 9,
              description: 'Native product walkthrough',
              periodType: {
                id: 0,
                code: 'periodFrequencyType.days',
                value: 'Days',
              },
              fromPeriod: 1,
              annualInterestRate: 0.0,
              currency: {
                code: 'NGN',
                name: 'Nigerian Naira',
                decimalPlaces: 2,
                nameCode: 'currency.NGN',
                displayLabel: 'Nigerian Naira [NGN]',
              },
            },
          ],
          periodTypes: [
            {
              id: 0,
              code: 'periodFrequencyType.days',
              value: 'Days',
            },
            {
              id: 1,
              code: 'periodFrequencyType.weeks',
              value: 'Weeks',
            },
            {
              id: 2,
              code: 'periodFrequencyType.months',
              value: 'Months',
            },
            {
              id: 3,
              code: 'periodFrequencyType.years',
              value: 'Years',
            },
            {
              id: 4,
              code: 'periodFrequencyType.whole_term',
              value: 'Whole Term',
            },
          ],
          entityTypeOptions: [
            {
              id: 2,
              code: 'InterestIncentiveEntityType.customer',
              value: 'Customer',
            },
            {
              id: 3,
              code: 'InterestIncentiveEntityType.account',
              value: 'account',
            },
          ],
          attributeNameOptions: [
            {
              id: 2,
              code: 'InterestIncentiveAttributeName.gender',
              value: 'Gender',
            },
            {
              id: 3,
              code: 'InterestIncentiveAttributeName.age',
              value: 'age',
            },
            {
              id: 4,
              code: 'InterestIncentiveAttributeName.clientType',
              value: 'Client Type',
            },
            {
              id: 5,
              code: 'InterestIncentiveAttributeName.clientClassification',
              value: 'Client Classification',
            },
          ],
          conditionTypeOptions: [
            {
              id: 1,
              code: 'incentiveConditionType.lessthan',
              value: 'lessthan',
            },
            {
              id: 2,
              code: 'incentiveConditionType.equal',
              value: 'equal',
            },
            {
              id: 3,
              code: 'incentiveConditionType.greterthan',
              value: 'greterthan',
            },
            {
              id: 4,
              code: 'incentiveConditionType.notequal',
              value: 'notEqual',
            },
          ],
          incentiveTypeOptions: [
            {
              id: 2,
              code: 'InterestIncentiveType.fixed',
              value: 'Fixed',
            },
            {
              id: 3,
              code: 'InterestIncentiveType.incentive',
              value: 'Incentive',
            },
          ],
          genderOptions: [],
          clientTypeOptions: [],
          clientClassificationOptions: [],
        },
      ],
      activeChart: {
        id: 9,
        name: 'UI QA recurring-deposit-products 1796370213635',
        description: 'Native product walkthrough',
        fromDate: [2026, 12, 1],
        productId: 30,
        productName: 'UI QA recurring-deposit-products 1796370213635',
        isPrimaryGroupingByAmount: false,
        chartSlabs: [
          {
            id: 9,
            description: 'Native product walkthrough',
            periodType: {
              id: 0,
              code: 'periodFrequencyType.days',
              value: 'Days',
            },
            fromPeriod: 1,
            annualInterestRate: 0.0,
            currency: {
              code: 'NGN',
              name: 'Nigerian Naira',
              decimalPlaces: 2,
              nameCode: 'currency.NGN',
              displayLabel: 'Nigerian Naira [NGN]',
            },
          },
        ],
        periodTypes: [
          {
            id: 0,
            code: 'periodFrequencyType.days',
            value: 'Days',
          },
          {
            id: 1,
            code: 'periodFrequencyType.weeks',
            value: 'Weeks',
          },
          {
            id: 2,
            code: 'periodFrequencyType.months',
            value: 'Months',
          },
          {
            id: 3,
            code: 'periodFrequencyType.years',
            value: 'Years',
          },
          {
            id: 4,
            code: 'periodFrequencyType.whole_term',
            value: 'Whole Term',
          },
        ],
        entityTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveEntityType.customer',
            value: 'Customer',
          },
          {
            id: 3,
            code: 'InterestIncentiveEntityType.account',
            value: 'account',
          },
        ],
        attributeNameOptions: [
          {
            id: 2,
            code: 'InterestIncentiveAttributeName.gender',
            value: 'Gender',
          },
          {
            id: 3,
            code: 'InterestIncentiveAttributeName.age',
            value: 'age',
          },
          {
            id: 4,
            code: 'InterestIncentiveAttributeName.clientType',
            value: 'Client Type',
          },
          {
            id: 5,
            code: 'InterestIncentiveAttributeName.clientClassification',
            value: 'Client Classification',
          },
        ],
        conditionTypeOptions: [
          {
            id: 1,
            code: 'incentiveConditionType.lessthan',
            value: 'lessthan',
          },
          {
            id: 2,
            code: 'incentiveConditionType.equal',
            value: 'equal',
          },
          {
            id: 3,
            code: 'incentiveConditionType.greterthan',
            value: 'greterthan',
          },
          {
            id: 4,
            code: 'incentiveConditionType.notequal',
            value: 'notEqual',
          },
        ],
        incentiveTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveType.fixed',
            value: 'Fixed',
          },
          {
            id: 3,
            code: 'InterestIncentiveType.incentive',
            value: 'Incentive',
          },
        ],
        genderOptions: [],
        clientTypeOptions: [],
        clientClassificationOptions: [],
      },
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      interestCompoundingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.biannual',
          value: 'Semi-Annual',
        },
        {
          id: 7,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.annual',
          value: 'Annually',
        },
        {
          id: 8,
          code: 'savings.interest.period.savingsCompoundingInterestPeriodType.nocompounding',
          value: 'No Compounding - Simple Interest',
        },
      ],
      interestPostingPeriodTypeOptions: [
        {
          id: 1,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.daily',
          value: 'Daily',
        },
        {
          id: 4,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.monthly',
          value: 'Monthly',
        },
        {
          id: 5,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.quarterly',
          value: 'Quarterly',
        },
        {
          id: 6,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.biannual',
          value: 'BiAnnual',
        },
        {
          id: 7,
          code: 'savings.interest.posting.period.savingsPostingInterestPeriodType.annual',
          value: 'Annually',
        },
      ],
      interestCalculationTypeOptions: [
        {
          id: 1,
          code: 'savingsInterestCalculationType.dailybalance',
          value: 'Daily Balance',
        },
        {
          id: 2,
          code: 'savingsInterestCalculationType.averagedailybalance',
          value: 'Average Daily Balance',
        },
      ],
      interestCalculationDaysInYearTypeOptions: [
        {
          id: 360,
          code: 'savingsInterestCalculationDaysInYearType.days360',
          value: '360 Days',
        },
        {
          id: 365,
          code: 'savingsInterestCalculationDaysInYearType.days365',
          value: '365 Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'savings.lockin.savingsPeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'savings.lockin.savingsPeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'savings.lockin.savingsPeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'savings.lockin.savingsPeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      withdrawalFeeTypeOptions: [
        {
          id: 1,
          code: 'savingsWithdrawalFeesType.flat',
          value: 'Flat',
        },
        {
          id: 2,
          code: 'savingsWithdrawalFeesType.percent.of.amount',
          value: '% of Amount',
        },
      ],
      paymentTypeOptions: [],
      accountingRuleOptions: [
        {
          id: 1,
          code: 'accountingRuleType.none',
          value: 'NONE',
        },
        {
          id: 2,
          code: 'accountingRuleType.cash',
          value: 'CASH BASED',
        },
        {
          id: 3,
          code: 'accountingRuleType.accrual.periodic',
          value: 'ACCRUAL PERIODIC',
        },
        {
          id: 4,
          code: 'accountingRuleType.accrual.upfront',
          value: 'ACCRUAL UPFRONT',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        expenseAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      chartTemplate: {
        isPrimaryGroupingByAmount: false,
        periodTypes: [
          {
            id: 0,
            code: 'periodFrequencyType.days',
            value: 'Days',
          },
          {
            id: 1,
            code: 'periodFrequencyType.weeks',
            value: 'Weeks',
          },
          {
            id: 2,
            code: 'periodFrequencyType.months',
            value: 'Months',
          },
          {
            id: 3,
            code: 'periodFrequencyType.years',
            value: 'Years',
          },
          {
            id: 4,
            code: 'periodFrequencyType.whole_term',
            value: 'Whole Term',
          },
        ],
        entityTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveEntityType.customer',
            value: 'Customer',
          },
          {
            id: 3,
            code: 'InterestIncentiveEntityType.account',
            value: 'account',
          },
        ],
        attributeNameOptions: [
          {
            id: 2,
            code: 'InterestIncentiveAttributeName.gender',
            value: 'Gender',
          },
          {
            id: 3,
            code: 'InterestIncentiveAttributeName.age',
            value: 'age',
          },
          {
            id: 4,
            code: 'InterestIncentiveAttributeName.clientType',
            value: 'Client Type',
          },
          {
            id: 5,
            code: 'InterestIncentiveAttributeName.clientClassification',
            value: 'Client Classification',
          },
        ],
        conditionTypeOptions: [
          {
            id: 1,
            code: 'incentiveConditionType.lessthan',
            value: 'lessthan',
          },
          {
            id: 2,
            code: 'incentiveConditionType.equal',
            value: 'equal',
          },
          {
            id: 3,
            code: 'incentiveConditionType.greterthan',
            value: 'greterthan',
          },
          {
            id: 4,
            code: 'incentiveConditionType.notequal',
            value: 'notEqual',
          },
        ],
        incentiveTypeOptions: [
          {
            id: 2,
            code: 'InterestIncentiveType.fixed',
            value: 'Fixed',
          },
          {
            id: 3,
            code: 'InterestIncentiveType.incentive',
            value: 'Incentive',
          },
        ],
        genderOptions: [],
        clientTypeOptions: [],
        clientClassificationOptions: [],
      },
      taxGroupOptions: [],
      chargeOptions: [],
      penaltyOptions: [],
      fundOptions: [],
      itemsByDefault: [],
    },
  },
  share: {
    template: {
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      chargeOptions: [],
      minimumActivePeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'shares.lockin.sharePeriodFrequencyType.days',
          value: 'Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'shares.lockin.sharePeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'shares.lockin.sharePeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'shares.lockin.sharePeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'shares.lockin.sharePeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      penaltyOptions: [],
      fundOptions: [],
      paymentTypeOptions: [],
      taxGroupOptions: [],
      itemsByDefault: [],
    },
    detail: {
      id: 1,
      name: 'Synthetic share product',
      shortName: 'QA',
      description: 'Native product walkthrough',
      currency: {
        code: 'NGN',
        name: 'Nigerian Naira',
        decimalPlaces: 2,
        inMultiplesOf: 1,
        nameCode: 'currency.NGN',
        displayLabel: 'Nigerian Naira [NGN]',
      },
      totalShares: 1000,
      totalSharesIssued: 1000,
      unitPrice: 1.0,
      shareCapital: 1000.0,
      nominalShares: 10,
      marketPrice: [],
      charges: [],
      allowDividendCalculationForInactiveClients: false,
      lockPeriodTypeEnum: {
        id: 4,
        code: 'sharePeriodFrequencyType.invalid',
        value: 'Invalid',
      },
      minimumActivePeriodForDividendsTypeEnum: {
        id: 4,
        code: 'sharePeriodFrequencyType.invalid',
        value: 'Invalid',
      },
      accountingRule: {
        id: 1,
        code: 'accountingRuleType.none',
        value: 'NONE',
      },
      currencyOptions: [
        {
          code: 'NGN',
          name: 'Nigerian Naira',
          decimalPlaces: 2,
          nameCode: 'currency.NGN',
          displayLabel: 'Nigerian Naira [NGN]',
        },
        {
          code: 'USD',
          name: 'US Dollar',
          decimalPlaces: 2,
          displaySymbol: '$',
          nameCode: 'currency.USD',
          displayLabel: 'US Dollar ($)',
        },
      ],
      chargeOptions: [],
      minimumActivePeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'shares.lockin.sharePeriodFrequencyType.days',
          value: 'Days',
        },
      ],
      lockinPeriodFrequencyTypeOptions: [
        {
          id: 0,
          code: 'shares.lockin.sharePeriodFrequencyType.days',
          value: 'Days',
        },
        {
          id: 1,
          code: 'shares.lockin.sharePeriodFrequencyType.weeks',
          value: 'Weeks',
        },
        {
          id: 2,
          code: 'shares.lockin.sharePeriodFrequencyType.months',
          value: 'Months',
        },
        {
          id: 3,
          code: 'shares.lockin.sharePeriodFrequencyType.years',
          value: 'Years',
        },
      ],
      accountingMappingOptions: {
        liabilityAccountOptions: [],
        assetAccountOptions: [],
        incomeAccountOptions: [],
      },
      penaltyOptions: [],
      fundOptions: [],
      paymentTypeOptions: [],
      taxGroupOptions: [],
      itemsByDefault: [],
    },
  },
};
