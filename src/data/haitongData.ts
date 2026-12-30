import {
  OfficeLocation,
  BusinessLine,
  DealTombstone,
  PressArticle,
  FinancialReport,
  CreditRating,
  DepositProduct
} from '../types';

export const OFFICES: OfficeLocation[] = [
  {
    id: 'lisbon',
    city: 'Lisbon',
    country: 'Portugal',
    region: 'Europe',
    role: 'Global Headquarters & European Regulated Hub',
    address: 'Rua Alexandre Herculano, 38 - Edifício Quartzo',
    postalCode: '1269-180 Lisboa',
    regulator: 'Supervised by Banco de Portugal & CMVM (Licence No. 0048)',
    coordinates: { x: 44, y: 38 },
    features: ['Corporate & Investment Banking HQ', 'Treasury & Trading Hub', 'Risk Management & Compliance', 'Retail Deposits & DECO Protocol']
  },
  {
    id: 'madrid',
    city: 'Madrid',
    country: 'Spain',
    region: 'Europe',
    role: 'Spanish Branch',
    address: 'Paseo de la Castellana, 52 - 4ª Planta',
    postalCode: '28046 Madrid',
    regulator: 'Supervised by Banco de España & CNMV (Branch Code: 1493)',
    coordinates: { x: 46, y: 39 },
    features: ['Iberian Corporate Finance', 'Debt Capital Markets (DCM)', 'Renewable Energy Project Finance', 'Spanish Institutional Equities']
  },
  {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    role: 'London Branch',
    address: '10 Fenchurch Avenue, 5th Floor',
    postalCode: 'EC3M 5AG London',
    regulator: 'Authorised by the PRA & Regulated by the Financial Conduct Authority (FCA)',
    coordinates: { x: 46.5, y: 31 },
    features: ['Cross-Border M&A Advisory', 'Syndicated Loans & Debt Distribution', 'Global Institutional Sales', 'London-China Financial Corridor']
  },
  {
    id: 'paris',
    city: 'Paris',
    country: 'France',
    region: 'Europe',
    role: 'Paris Representative Office & Corporate Coverage',
    address: '28 Boulevard Haussmann',
    postalCode: '75009 Paris',
    regulator: 'ACPR & AMF Representative Framework',
    coordinates: { x: 48, y: 34 },
    features: ['French Corporate Coverage', 'Infrastructure Advisory', 'ESG & Green Bond Structuring']
  },
  {
    id: 'warsaw',
    city: 'Warsaw',
    country: 'Poland',
    region: 'Europe',
    role: 'Central & Eastern Europe (CEE) Hub',
    address: 'Rondo Daszyńskiego 1, Warsaw Spire, 26th Floor',
    postalCode: '00-843 Warsaw',
    regulator: 'Polish Financial Supervision Authority (KNF)',
    coordinates: { x: 53, y: 32 },
    features: ['CEE Project & Acquisition Finance', 'Warsaw Stock Exchange DCM', 'Renewable Energy Financing in CEE', 'China-CEE Belt & Road Advisory']
  },
  {
    id: 'sao-paulo',
    city: 'São Paulo',
    country: 'Brazil',
    region: 'Americas',
    role: 'Latin America Hub (Haitong Banco de Investimento do Brasil S.A.)',
    address: 'Av. Brigadeiro Faria Lima, 3729 - 8º andar, Itaim Bibi',
    postalCode: '04538-905 São Paulo, SP',
    regulator: 'Supervised by Banco Central do Brasil (BACEN) & CVM',
    coordinates: { x: 33, y: 72 },
    features: ['Leading Infrastructure Debentures', 'Brazil M&A & Privatisation Advisory', 'FX & Local Agribusiness Treasury', 'China-Brazil Bilateral Investment']
  },
  {
    id: 'macau',
    city: 'Macau',
    country: 'Macau SAR',
    region: 'Asia',
    role: 'Macau Branch - Lusophone Financial Gateway',
    address: 'Avenida da Praia Grande, No. 429, Centro Comercial Praia Grande, 20º andar',
    postalCode: 'Macau SAR',
    regulator: 'Monetary Authority of Macao (AMCM)',
    coordinates: { x: 80, y: 49 },
    features: ['China-Portuguese-Speaking Countries Platform', 'Offshore RMB Clearing & Issuances', 'Cross-Border Syndication', 'Macau Bond Listing Services']
  },
  {
    id: 'shanghai',
    city: 'Shanghai',
    country: 'China',
    region: 'Asia',
    role: 'Parent Group Global Headquarters (Haitong Securities Co., Ltd.)',
    address: 'Haitong Securities Plaza, 689 Guangdong Road, Huangpu District',
    postalCode: '200001 Shanghai',
    regulator: 'China Securities Regulatory Commission (CSRC) - Listed on SSE (600837) & HKEX (6837)',
    coordinates: { x: 82, y: 44 },
    features: ['Top-3 Chinese Securities Firm', 'Direct Access to Mainland Capital Markets', 'China State-Owned Enterprise Network', 'Over $100 Billion Total Group Assets']
  }
];

export const BUSINESS_LINES: BusinessLine[] = [
  {
    id: 'corp-project-finance',
    title: 'Corporate & Project Financing',
    shortTitle: 'Project Finance',
    iconName: 'Building2',
    tagline: 'Tailored senior and subordinated debt structures for complex international projects.',
    description: 'We structure, arrange, and underwrite comprehensive debt facilities for infrastructure, energy transition, industrial growth, and corporate acquisitions across Europe, Latin America, and Asia.',
    overview: 'The Corporate and Project Financing Department provides clients with customized and innovative financial solutions, leveraging our specialized industry teams and cross-border underwriting capacity. We act as Mandated Lead Arranger, Underwriter, Bookrunner, and Facility Agent across major landmark European and Latin American transactions.',
    coreServices: [
      'Acquisition & Leveraged Finance',
      'Renewable Energy & Infrastructure Project Finance',
      'Asset-Based & Development Facilities',
      'Syndicated Lending & Bilateral Corporate Loans',
      'Project Bonds & Long-Term Debt Placement',
      'Agency, Trustee & Portfolio Post-Closing Administration'
    ],
    keyHighlights: [
      'Over €12B in structured project debt closed over the last decade',
      'Tier-1 track record in Iberian and Brazilian wind, solar, and grid transmission',
      'Dedicated ESG structuring unit aligning facilities with EU Green Taxonomy'
    ],
    representativeSectors: ['Renewable Energy', 'Infrastructure & Utilities', 'TMT & Fiber Optics', 'Industrial Manufacturing'],
    contactHead: 'Head of Global Corporate & Project Financing — Lisbon & Madrid'
  },
  {
    id: 'mergers-acquisitions',
    title: 'Mergers & Acquisitions (M&A)',
    shortTitle: 'M&A Advisory',
    iconName: 'Handshake',
    tagline: 'Strategic financial advisory bridging European companies with Asian and global investors.',
    description: 'High-conviction independent advisory on acquisitions, divestitures, joint ventures, spin-offs, and public takeover bids with deep cross-border structuring proficiency.',
    overview: 'Haitong Bank brings unmatched cross-border advisory capabilities, especially between China, Europe, and Latin America. Backed by our Shanghai parent company and deep local teams in Lisbon, Madrid, London, Warsaw, and São Paulo, we bridge cultural, regulatory, and financial barriers for high-stakes transactions.',
    coreServices: [
      'Buy-Side & Sell-Side Strategic M&A Advisory',
      'Cross-Border China-Europe Inbound/Outbound Deals',
      'Corporate Carve-Outs & Spin-Offs',
      'Fairness Opinions & Independent Valuations',
      'Public Takeover Offers & Tender Defense',
      'Privatisation & Sovereign Advisory Mandates'
    ],
    keyHighlights: [
      'Pioneer in major Sino-European strategic partnerships in utilities & industrials',
      'Bilingual execution teams based locally in European capitals and Shanghai',
      'Strong historical heritage from Banco Espírito Santo de Investimento (BESI)'
    ],
    representativeSectors: ['Energy Transition', 'Financial Institutions', 'Healthcare & Life Sciences', 'Agribusiness & Food'],
    contactHead: 'Head of Cross-Border M&A — London & Lisbon'
  },
  {
    id: 'capital-markets',
    title: 'Capital Markets (DCM & ECM)',
    shortTitle: 'Capital Markets',
    iconName: 'TrendingUp',
    tagline: 'Origination, structuring, and placement of public and private debt and equity securities.',
    description: 'Direct access to institutional liquidity pools across Europe, Latin America, and Asia for benchmark bond issuances, green debt, convertibles, and equity offerings.',
    overview: 'Our Capital Markets division combines Debt Capital Markets (DCM) and Equity Capital Markets (ECM) into an agile platform. We help sovereign, institutional, and corporate issuers tap local and international investor bases, including European institutional funds and Asian sovereign wealth.',
    coreServices: [
      'Eurobond & EMTN Program Structuring & Execution',
      'Green, Social & Sustainability-Linked Bond Frameworks',
      'Commercial Paper & Short-Term Note Placement',
      'Panda Bonds & Dim Sum Bonds Origination',
      'Initial Public Offerings (IPOs) & Dual Listings',
      'Convertible Bonds & Structured Equity-Linked Instruments'
    ],
    keyHighlights: [
      'Consistently ranked top bookrunner for Iberian corporate bond issuances',
      'Specialist in debut international issuances for mid-to-large cap corporates',
      'Direct distribution network to leading institutional asset managers in 20+ countries'
    ],
    representativeSectors: ['Sovereign & Quasi-Sovereign', 'Utilities & Energy', 'Banking & Financials', 'Retail & Real Estate'],
    contactHead: 'Head of Global Capital Markets — Lisbon & Madrid'
  },
  {
    id: 'fixed-income-treasury',
    title: 'Fixed Income & Treasury',
    shortTitle: 'Fixed Income',
    iconName: 'Landmark',
    tagline: 'Institutional liquidity management, foreign exchange execution, and fixed income sales.',
    description: 'Active market making and secondary trading in government bonds, corporate credit, FX spot and derivatives, and short-term money market instruments.',
    overview: 'The Fixed Income & Treasury division provides round-the-clock pricing and execution across European and Emerging Market sovereign debt, corporate paper, and foreign exchange. We serve institutional asset managers, central banks, pension funds, and corporate treasuries with transparent pricing and liquidity.',
    coreServices: [
      'Institutional Bond Trading & Market Making',
      'FX Spot, Forwards, NDFs & Cross-Currency Swaps',
      'Money Market & Interbank Liquidity Facilities',
      'Repo & Reverse Repo Operations',
      'Interest Rate Swaps (IRS) & Hedging Solutions',
      'Central Bank Reserve Liquidity Operations'
    ],
    keyHighlights: [
      'Primary Dealer / Specialized Operator status in Portuguese Government Debt (OETs)',
      'Direct access to EUR, USD, BRL, and RMB foreign exchange liquidity pools',
      'State-of-the-art electronic execution platforms for corporate treasuries'
    ],
    representativeSectors: ['Institutional Investors', 'Corporate Treasuries', 'Central Banks', 'Asset Managers'],
    contactHead: 'Head of Global Treasury & Fixed Income — Lisbon'
  },
  {
    id: 'corporate-derivatives',
    title: 'Corporate Derivatives',
    shortTitle: 'Derivatives',
    iconName: 'ShieldCheck',
    tagline: 'Comprehensive risk management strategies for currency, interest rate, and commodity exposures.',
    description: 'Customized hedging structures designed to protect corporate balance sheets, debt service ratios, and international trade cash flows against market volatility.',
    overview: 'Corporate treasurers face volatile interest rates, fluctuating currency exchange rates, and commodity price shifts. Our Corporate Derivatives team designs bespoke risk management solutions tailored to specific commercial operations, M&A cash flow hedging, and long-term project debt service requirements.',
    coreServices: [
      'Interest Rate Caps, Collars & Structured Swaps',
      'FX Vanilla Options & Structured Currency Hedging',
      'Cross-Currency Amortizing Swaps for Project Finance',
      'Commodity & Energy Price Risk Hedging',
      'Balance Sheet & Net Investment Hedging for Multinational Groups',
      'Regulatory Reporting & EMIR Compliance Support'
    ],
    keyHighlights: [
      'Tailored solutions for multinational corporations operating in Europe and Latin America',
      'Integration with senior debt packages for seamless closing',
      'Expert advisory on hedge accounting under IFRS 9'
    ],
    representativeSectors: ['Renewable Energy IPPs', 'Exporting Corporates', 'Infrastructure Concessionaires'],
    contactHead: 'Head of Corporate Derivatives — Lisbon & São Paulo'
  },
  {
    id: 'asset-management',
    title: 'Asset Management (HGAM SGOIC)',
    shortTitle: 'Asset Management',
    iconName: 'PieChart',
    tagline: 'Institutional fund management and wealth solutions through Haitong Global Asset Management.',
    description: 'Dedicated asset management entity regulated in Portugal, managing specialized mutual funds, fixed income strategies, and discretionary mandates.',
    overview: 'Haitong Global Asset Management (HGAM SGOIC S.A.) is the asset management arm of Haitong Bank. We deliver disciplined, research-driven investment strategies across fixed income, European equities, and multi-asset portfolios for institutional and high-net-worth investors, strictly adhering to SFDR sustainability criteria.',
    coreServices: [
      'Open-Ended & Closed-Ended Investment Funds (OIC)',
      'Discretionary Portfolio Management for Institutions',
      'European Fixed Income & Corporate Credit Funds',
      'ESG & Sustainability-Focused Investment Strategies',
      'Family Office Advisory & Structured Wealth Solutions',
      'Custody & Fund Administration Support'
    ],
    keyHighlights: [
      'Over 25 years of investment management pedigree in Iberia',
      'Top quartile Morningstar ratings on flagship European bond funds',
      'Signatory to the UN Principles for Responsible Investment (UN PRI)'
    ],
    representativeSectors: ['Pension Funds', 'Insurance Companies', 'Endowments', 'Family Offices'],
    contactHead: 'Chief Executive Officer — HGAM SGOIC, Lisbon'
  }
];

export const DEALS_TOMBSTONES: DealTombstone[] = [
  {
    id: 'deal-1',
    client: 'EDP - Energias de Portugal',
    country: 'Portugal',
    countryCode: 'PT',
    amount: '€750,000,000',
    currency: 'EUR',
    sector: 'Energy & Infrastructure',
    role: 'Joint Bookrunner',
    date: 'March 2024',
    businessLine: 'Capital Markets (DCM/ECM)',
    description: 'Senior Green Notes issuance maturing in 2031 under EDP’s EMTN Programme, listed on Euronext Dublin and Euronext Lisbon.',
    highlights: ['Oversubscribed by over 3.2x', 'Green Bond Principles aligned', 'Coupon 3.875%']
  },
  {
    id: 'deal-2',
    client: 'Mota-Engil S.G.P.S.',
    country: 'Portugal & International',
    countryCode: 'PT',
    amount: '€300,000,000',
    currency: 'EUR',
    sector: 'Industrials & Materials',
    role: 'Mandated Lead Arranger',
    date: 'November 2023',
    businessLine: 'Corporate & Project Finance',
    description: 'Syndicated Multicurrency Revolving Credit and Guarantee Facility to support global engineering and infrastructure operations.',
    highlights: ['5-year maturity with ESG KPI targets', 'Syndicate of 9 international and Iberian institutions', 'Facility Agent & Security Agent']
  },
  {
    id: 'deal-3',
    client: 'Neoenergia S.A. (Iberdrola Group)',
    country: 'Brazil',
    countryCode: 'BR',
    amount: 'R$ 1,200,000,000',
    currency: 'BRL',
    sector: 'Energy & Infrastructure',
    role: 'Sole Bookrunner',
    date: 'January 2024',
    businessLine: 'Capital Markets (DCM/ECM)',
    description: 'Incentivised Infrastructure Debentures (Law 12.431) for high-voltage electricity transmission line concessions across Brazil.',
    highlights: ['AAA local rating by Fitch & Moody’s', 'Green debenture certification', 'Structured and executed via Haitong Brasil']
  },
  {
    id: 'deal-4',
    client: 'China Three Gorges (Europe)',
    country: 'Cross-Border (China / Europe)',
    countryCode: 'CN',
    amount: '€1,250,000,000',
    currency: 'EUR',
    sector: 'Energy & Infrastructure',
    role: 'Exclusive Financial Advisor',
    date: 'September 2023',
    businessLine: 'M&A Advisory',
    description: 'Cross-border strategic advisory on the acquisition and integration of a 1.4 GW operational and pipeline solar photovoltaic portfolio in Southern Europe.',
    highlights: ['One of the largest Sino-European clean energy M&A deals', 'Cross-border coordination with Shanghai Parent', 'Complex regulatory clearance']
  },
  {
    id: 'deal-5',
    client: 'Greenvolt - Energias Renováveis',
    country: 'Portugal & Poland',
    countryCode: 'PT',
    amount: '€150,000,000',
    currency: 'EUR',
    sector: 'Energy & Infrastructure',
    role: 'Joint Global Coordinator',
    date: 'May 2023',
    businessLine: 'Corporate & Project Finance',
    description: 'Senior Secured Non-Recourse Project Financing for utility-scale biomass and utility solar plants in Iberia and CEE.',
    highlights: ['Financing structured under EU Green Taxonomy', 'Bilateral facility with accordion option', 'Cross-border collateral agent']
  },
  {
    id: 'deal-6',
    client: 'Galp Energia',
    country: 'Portugal & Spain',
    countryCode: 'PT',
    amount: '€500,000,000',
    currency: 'EUR',
    sector: 'Energy & Infrastructure',
    role: 'Mandated Lead Arranger',
    date: 'February 2024',
    businessLine: 'Corporate & Project Finance',
    description: 'Sustainability-Linked Revolving Credit Facility tied to decarbonisation targets and renewable power generation capacity.',
    highlights: ['Key Iberian energy champion', 'Refinancing of existing credit lines', 'Margin adjustment mechanism linked to emissions']
  },
  {
    id: 'deal-7',
    client: 'REN - Redes Energéticas Nacionais',
    country: 'Portugal',
    countryCode: 'PT',
    amount: '€300,000,000',
    currency: 'EUR',
    sector: 'Energy & Infrastructure',
    role: 'Joint Bookrunner',
    date: 'April 2024',
    businessLine: 'Capital Markets (DCM/ECM)',
    description: 'Senior Unsecured Green Bond due 2032 dedicated to financing the modernisation of Portugal’s national transmission grid for clean hydrogen and renewables.',
    highlights: ['Order book exceeded €1.8 billion', 'Issued at 99.412% with tight spread', 'Strong Asian and European institutional participation']
  },
  {
    id: 'deal-8',
    client: 'State Grid Brazil Power Grid',
    country: 'Brazil',
    countryCode: 'BR',
    amount: 'R$ 850,000,000',
    currency: 'BRL',
    sector: 'Energy & Infrastructure',
    role: 'Exclusive Financial Advisor',
    date: 'October 2023',
    businessLine: 'Corporate & Project Finance',
    description: 'Financial structuring and credit enhancement of transmission concession guarantees connecting the Belo Monte hydro complex to Rio de Janeiro.',
    highlights: ['Major China-Brazil strategic cooperation project', 'Bespoke counter-guarantee mechanism', 'Execution by Haitong Banco de Investimento do Brasil']
  },
  {
    id: 'deal-9',
    client: 'Sonae Group / MC',
    country: 'Portugal & Spain',
    countryCode: 'PT',
    amount: '€200,000,000',
    currency: 'EUR',
    sector: 'Consumer & Real Estate',
    role: 'Dealer & Placement Agent',
    date: 'December 2023',
    businessLine: 'Capital Markets (DCM/ECM)',
    description: 'Institutional Commercial Paper Program Placement for treasury and logistics supply-chain optimization.',
    highlights: ['Continuous tap placement to institutional accounts', 'Iberian retail market leader', 'Competitive short-term funding cost']
  },
  {
    id: 'deal-10',
    client: 'Polenergia S.A.',
    country: 'Poland',
    countryCode: 'PL',
    amount: 'PLN 750,000,000',
    currency: 'PLN',
    sector: 'Energy & Infrastructure',
    role: 'Mandated Lead Arranger',
    date: 'June 2023',
    businessLine: 'Corporate & Project Finance',
    description: 'Project finance debt facility for the construction of 121 MW onshore wind farms in Poland executed by Haitong Bank Warsaw Branch.',
    highlights: ['Warsaw Branch execution', 'EIB and commercial banks co-financing', 'Long-term 15-year amortizing facility']
  }
];

export const PRESS_ARTICLES: PressArticle[] = [
  {
    id: 'press-1',
    title: 'Haitong Bank Acts as Joint Bookrunner on EDP’s €750M Green Bond Offering',
    category: 'Press Release',
    date: 'March 28, 2024',
    readTime: '3 min read',
    summary: 'Haitong Bank acted as Joint Bookrunner in the successful issuance of €750,000,000 Senior Green Notes due 2031 by EDP - Energias de Portugal.',
    content: [
      'Lisbon — Haitong Bank S.A. is proud to announce its role as Joint Bookrunner in the successful issuance of €750 million 3.875% Senior Green Notes due 2031 for EDP - Energias de Portugal, S.A.',
      'The transaction was met with outstanding demand from international institutional accounts, registering an oversubscription of more than 3 times the initial launch amount. This strong performance reflects investor confidence in EDP\'s energy transition roadmap and confirms Haitong Bank’s distribution capabilities across Europe and Asia.',
      'Proceeds will be allocated entirely to eligible green projects under EDP’s Green Bond Framework, reinforcing both institutions’ commitment to sustainability and decarbonization.'
    ],
    tags: ['DCM', 'Green Bond', 'EDP', 'Joint Bookrunner', 'Capital Markets']
  },
  {
    id: 'press-2',
    title: 'Fitch Ratings Affirms Haitong Bank at "BBB" with Stable Outlook',
    category: 'Corporate Announcement',
    date: 'February 15, 2024',
    readTime: '4 min read',
    summary: 'Fitch Ratings has affirmed Haitong Bank S.A.’s Long-Term Issuer Default Rating (IDR) at \'BBB\' with a Stable Outlook, reflecting strong capitalization and shareholder support.',
    content: [
      'Fitch Ratings has reaffirmed the Long-Term Issuer Default Rating (IDR) of Haitong Bank S.A. at \'BBB\' with a Stable Outlook and Short-Term IDR at \'F2\'.',
      'The agency underscored the Bank’s solid solvency metrics, improved core operating profitability, sound liquidity reserves, and the high strategic importance of the European bank to its ultimate parent company, Haitong Securities Co., Ltd., one of China\'s preeminent financial institutions.',
      'Haitong Bank’s CET1 ratio stood well above the regulatory thresholds mandated by the European Central Bank and the Bank of Portugal.'
    ],
    tags: ['Fitch', 'Credit Rating', 'Solvency', 'Corporate Governance']
  },
  {
    id: 'press-3',
    title: 'DECO PROteste Recognises Haitong Bank Term Deposits for Outstanding Saver Value',
    category: 'Market Insight',
    date: 'January 10, 2024',
    readTime: '2 min read',
    summary: 'Independent consumer association DECO PROteste highlights Haitong Bank’s Term Deposits among the top-rated savings choices in Portugal for security and returns.',
    content: [
      'DECO PROteste, Portugal\'s leading consumer protection and financial comparison organization, has once again distinguished Haitong Bank\'s Term Deposit solutions as one of the best choices for Portuguese retail savers.',
      'Haitong Bank offers attractive gross annual nominal rates (TANB) across flexible maturities from 6 to 36 months, with full principal protection under the Portuguese Deposit Guarantee Fund (Fundo de Garantia de Depósitos) up to €100,000 per depositor.',
      'Clients benefit from a seamless online onboarding experience and personalized wealth advisory services.'
    ],
    tags: ['Savings', 'Term Deposits', 'DECO PROteste', 'FGD', 'Retail Banking']
  },
  {
    id: 'press-4',
    title: 'Haitong Bank Reports Solid 2023 Consolidated Financial Results',
    category: 'Press Release',
    date: 'April 12, 2024',
    readTime: '5 min read',
    summary: 'The Bank recorded a strong turnaround in operating performance, propelled by cross-border corporate finance, structured lending, and treasury activities.',
    content: [
      'Haitong Bank S.A. published its consolidated financial statements for the fiscal year 2023, showcasing robust revenue expansion across Corporate & Project Finance, Capital Markets, and Treasury.',
      'Net banking income advanced significantly, driven by syndicated loan origination in Iberia and Brazil, coupled with steady fee income from Sino-European cross-border advisory mandates.',
      'The Bank maintained a resilient balance sheet, with an NPL (non-performing loan) ratio below 1.5% and a Liquidity Coverage Ratio (LCR) comfortably exceeding 200%.'
    ],
    tags: ['Annual Results', 'Financial Performance', 'Investor Relations']
  }
];

export const FINANCIAL_REPORTS: FinancialReport[] = [
  {
    id: 'rep-1',
    title: 'Consolidated Annual Report & Accounts 2023',
    period: 'Full Year 2023',
    category: 'Annual Reports',
    fileSize: '6.4 MB',
    releaseDate: 'April 2024',
    description: 'Audited consolidated financial statements, management discussion and analysis, corporate governance, and independent auditor’s report (PwC).'
  },
  {
    id: 'rep-2',
    title: 'Interim Financial Report — First Half 2024 (1H 2024)',
    period: 'H1 2024',
    category: 'Half-Year Reports',
    fileSize: '3.8 MB',
    releaseDate: 'August 2024',
    description: 'Condensed consolidated interim financial results, performance overview, capital ratios, and subsequent events.'
  },
  {
    id: 'rep-3',
    title: 'Pillar 3 & Risk Assessment Disclosure Report 2023',
    period: 'Full Year 2023',
    category: 'Pillar 3 & Risk',
    fileSize: '4.2 MB',
    releaseDate: 'May 2024',
    description: 'Comprehensive regulatory capital adequacy, leverage ratio, liquidity coverage, credit risk, market risk, and remuneration disclosures.'
  },
  {
    id: 'rep-4',
    title: 'Sustainability & ESG Report 2023',
    period: 'Annual 2023',
    category: 'ESG & Sustainability',
    fileSize: '5.1 MB',
    releaseDate: 'June 2024',
    description: 'Non-financial statement aligning with GRI Standards, EU Taxonomy disclosures, and climate risk management roadmap.'
  }
];

export const CREDIT_RATINGS: CreditRating[] = [
  {
    agency: 'Fitch Ratings',
    rating: 'BBB',
    outlook: 'Stable',
    shortTerm: 'F2',
    dateAffirmed: 'February 2024',
    category: 'Investment Grade'
  },
  {
    agency: 'Standard & Poor’s (S&P)',
    rating: 'BBB-',
    outlook: 'Stable',
    shortTerm: 'A-3',
    dateAffirmed: 'October 2023',
    category: 'Investment Grade'
  },
  {
    agency: 'Lianhe Global',
    rating: 'A',
    outlook: 'Stable',
    shortTerm: 'A-1',
    dateAffirmed: 'December 2023',
    category: 'High Investment Grade'
  }
];

export const TERM_DEPOSITS: DepositProduct[] = [
  {
    termMonths: 6,
    tanb: 3.25,
    tanl: 2.34,
    minAmount: 10000,
    maxAmount: 250000,
    interestPayment: 'At Maturity',
    highlight: 'Ideal short-term liquidity solution'
  },
  {
    termMonths: 12,
    tanb: 3.50,
    tanl: 2.52,
    minAmount: 10000,
    maxAmount: 250000,
    interestPayment: 'At Maturity',
    highlight: 'DECO PROteste Featured Term',
    decoEndorsed: true
  },
  {
    termMonths: 24,
    tanb: 3.35,
    tanl: 2.41,
    minAmount: 10000,
    maxAmount: 250000,
    interestPayment: 'Semi-Annually',
    highlight: 'Guaranteed medium-term return'
  },
  {
    termMonths: 36,
    tanb: 3.10,
    tanl: 2.23,
    minAmount: 10000,
    maxAmount: 250000,
    interestPayment: 'Quarterly',
    highlight: 'Quarterly cash distributions'
  }
];

export const LIVE_MARKET_TICKERS = [
  { symbol: 'EUR / USD', price: '1.0845', change: '+0.18%', up: true },
  { symbol: 'EUR / CNY', price: '7.8520', change: '+0.09%', up: true },
  { symbol: 'EUR / BRL', price: '5.5410', change: '-0.24%', up: false },
  { symbol: '10Y Bund Yield', price: '2.38%', change: '-0.03%', up: false },
  { symbol: 'Euribor 3M', price: '3.62%', change: '+0.01%', up: true },
  { symbol: 'PSI 20 Lisbon', price: '6,648.2', change: '+0.45%', up: true },
  { symbol: 'SSE Composite', price: '3,088.5', change: '+0.72%', up: true }
];
