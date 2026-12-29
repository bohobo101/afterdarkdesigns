/**
 * Wording for the insights page, in the playbook's tone (UK English, sentence case, no em dashes).
 * Written by Claude. B3x can change any line here. No personal figures or names belong in this file.
 */
export const icopy = {
  title: 'Insights and suggestions',
  link: 'See insights and suggestions',
  linkHint: 'What is left each month, where there is room, and how your investments are spread.',
  lead: 'Worked out on this device from your own figures, using a few simple rules. Each card shows the numbers behind it, so you can check it.',
  notAdvice: 'This is not financial advice. For decisions about tax or investing, check with your provider or a regulated adviser.',
  summaryTitle: 'This month in short',
  areas: { saving: 'Money in and out', spending: 'Spending', investing: 'Investing' } as const,
  empty: 'Once your figures are loaded, ideas based on them will show up here.',
  rulePrefix: 'How this is worked out: ',
  tipPrefix: 'Suggestion: ',
  estimatePrefix: 'Estimate: ',
  hide: 'Not for me',
  hideLabel: (t: string) => `Hide the suggestion "${t}"`,
  hidden: (n: number) => `You have hidden ${n} ${n === 1 ? 'suggestion' : 'suggestions'}.`,
  unhide: 'Show them again',
  noTips: 'Nothing to suggest right now. Everything here is shown just for your information.',

  settingsTitle: 'Your settings for insights',
  settingsBody: 'These are saved with your figures and in your backup file, never anywhere else.',
  keepTitle: 'Never suggest cutting these',
  keepHint: 'A spending type, like Going out, or part of a name on your card, like Audible.',
  keepAdd: 'Add to the list',
  keepLabel: 'Name or spending type',
  keepNone: 'Nothing on the list yet.',
  keepRemove: (k: string) => `Remove ${k}`,
  keepErr: 'Enter a name or spending type',
  cashMonthsLabel: 'Safety net, in months of outgoings',
  cashMonthsHint: 'How many months of bills and card spending you like to keep in cash. Leave empty to use 6.',
  cashMonthsErr: 'Enter a number of months, like 6',
  isaUsedLabel: 'Paid into ISAs this tax year, in pounds',
  isaUsedHint: 'The tax year runs from 6 April to 5 April. Leave empty if you are not sure.',
  isaUsedErr: 'Enter an amount in pounds, like 5000',
  saveSettings: 'Save settings',
  saved: 'Settings saved',
  hideDone: (t: string) => `"${t}" is hidden`,
  unhideDone: 'Hidden suggestions are back',
  keepAdded: (k: string) => `${k} is on the list`,
  keepRemoved: (k: string) => `${k} is off the list`,

  // Facts
  fIncome: 'Income a month', fBills: 'Bills a month', fCard: 'Card spending a month (average)', fLeft: 'Left over a month',
  fThisMonth: 'Last full month', fUsual: (n: number) => `Usual (average of ${n} ${n === 1 ? 'month' : 'months'} before)`,
  fOutgoings: 'Outgoings a month (bills and card)', fNet: (n: number) => `Safety net (${n} months)`, fSpare: 'Beyond the safety net',
  fOutside: 'Value outside an ISA', fOutsideGains: 'Gains on those funds, from your holdings', fIsaLeft: (y: string) => `ISA allowance left for ${y}`,
  notSet: 'Not set', fYourUs: 'Your investments in US companies', fWorldUs: 'A whole world fund', noUs: 'No US companies',
  fIdle: 'Cash not invested',

  // Left over
  leftTitle: 'What is left each month',
  leftHeadline: (left: string, rate: string) => `About ${left} is left each month, which is ${rate} of what comes in.`,
  leftHeadlineMinus: (gap: string) => `About ${gap} more goes out each month than comes in.`,
  leftRule: 'Your monthly income, less your bills, less your average card spending. Yearly costs count as a twelfth a month, and one-off costs are left out.',
  leftTip: (left: string) => `Move ${left} into savings when your income lands, so it is put away before it can drift into spending.`,
  leftTipMinus: 'Have a look at the spending cards below for the types of spending with the most room.',

  // Yearly costs
  yearlyTitle: 'Yearly costs, spread out',
  yearlyHeadline: (per: string) => `Your yearly payments work out at ${per} a month.`,
  yearlyRule: 'The latest payment for each yearly cost, divided by 12.',

  // Room in everyday spending
  roomTitle: 'Where there is room',
  roomHeadline: (cat: string, per: string) => `${cat} is your biggest everyday spend that is open to change, at about ${per} a month.`,
  roomRule: (n: number) => `Average a month by type of spending, leaving out one-offs, yearly costs${n ? ' and everything on your keep list' : ''}.`,
  roomTip: (cat: string, tenth: string, year: string) => `Trimming ${cat} by a tenth would free about ${tenth} a month, or ${year} a year.`,

  // Trend
  trendTitle: 'Higher than usual',
  trendHeadline: (cat: string, up: string) => `${cat} was ${up} higher than usual last month.`,
  trendRule: 'Last full month against the average of the full months before it. Shown when it is up by at least a quarter and at least £20.',
  trendTip: (cat: string) => `Check whether the extra ${cat} was a one-off. If it was, mark it as one-off so your averages stay true.`,

  // One-offs
  onesTitle: 'One-off costs',
  onesHeadline: (t: string, share: string) => `One-off costs came to ${t}, which is ${share} of all your card spending so far.`,
  onesRule: 'Payments you have marked as one-off. They are kept out of your monthly averages.',

  // Cash
  cashTitle: 'Cash and your safety net',
  cashHeadline: (cash: string, len: string) => `You have ${cash} in cash and savings, enough for about ${len} of outgoings.`,
  cashRule: (n: number) => `Current accounts and savings, against ${n} months of bills and average card spending.`,
  cashTip: (spare: string) => `About ${spare} is beyond your safety net. Cash slowly loses ground to rising prices, so it could earn more in a cash ISA or a better savings rate, or be invested.`,
  cashGuess: 'This uses a safety net of 6 months. You can change it in your settings below.',

  // Gains
  gainsTitle: 'Gains against what you paid in',
  gainsHeadline: (g: string, inn: string, up: boolean) => `Your investments are ${g} ${up ? 'up' : 'down'} on the ${inn} you paid in.`,
  gainsRule: 'Value today less the total you have paid in, for every fund you have ever held.',
  gainFact: (inn: string, v: string, g: string, p: string, up: boolean) => `Paid in ${inn}, worth ${v}, ${up ? 'up' : 'down'} ${g} (${p})`,

  // ISA
  isaTitle: 'Money outside your ISA',
  isaHeadline: (g: string, names: string) => `${g} is invested in ${names}, outside an ISA.`,
  isaRule: (allow: string, cgt: string) => `Each tax year you can put up to ${allow} into ISAs, where gains and dividends are tax free. Outside an ISA, gains over ${cgt} a year can be taxed when you sell.`,
  isaTip: (left: string, cgt: string) => `When a new tax year gives you fresh ISA allowance that your regular payments do not use, you could move up to ${left} from your General account into your ISA (often called bed and ISA; InvestEngine can do it for you). Selling counts for capital gains tax, so moving it in yearly steps keeps the gains you take under ${cgt}.`,
  isaGuess: 'Your ISA payments this tax year are not set, so this assumes the full allowance is free. Add them in your settings below.',

  // One fund
  bigTitle: 'One fund carries a lot',
  bigHeadline: (share: string, name: string, t: string) => `${share} of your funds are in ${name} (${t}).`,
  bigRule: 'Your largest fund as a share of all the funds you hold. Shown when it is 40% or more.',
  bigTip: 'A broad index fund holds hundreds of companies, so this is less risky than it sounds. If you would rather depend less on one fund and one provider, point new money at the others.',

  // US share
  usTitle: 'How much is in the US',
  usHeadline: (us: string) => `About ${us} of your investments are in US companies.`,
  usRule: 'Each fund’s rough share in US companies, weighted by what you hold. Funds without figures are left out.',
  usTip: (name: string, t: string) => `A whole world fund has well over half in the US, so yours leans away from it. If that is on purpose, there is nothing to do. If not, new money into ${name} (${t}), which you already hold, would bring you closer to the world mix.`,
  factsGuess: 'Fund figures are rounded from provider factsheets and drift as markets move.',

  // Fees
  feeTitle: 'What your funds cost',
  feeHeadline: (fee: string, rate: string) => `Your funds cost about ${fee} a year to hold, ${rate}% of their value.`,
  feeRule: 'Each fund’s yearly charge (OCF) times what you hold in it. Platform fees are not included.',
  feeTip: (dear: string) => `Your costs are low overall. ${dear} cost the most to hold, which is fine if you hold them for a reason.`,

  // Idle cash
  idleTitle: (n: string) => `Cash waiting in ${n}`,
  idleHeadline: (idle: string, share: string) => `${idle} is sitting as cash, ${share} of the account.`,
  idleRule: 'Cash in an investment account, shown when it is at least £500 and 2% of the account.',
  idleTip: 'Cash in an investment account usually earns little. Invest it, or move it to savings if you need it soon.',
};
