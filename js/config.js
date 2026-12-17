const SITE = {
  // MUST MATCH YOUR EXACT GITHUB DETAILS
  owner: "amarnath200530",
  repo: "dayforce-ess-portal",
  branch: "main",

  userName: "Amarnath Dhanapal",
  lastLogin: "30-Nov-2026 11:51:54 AM",

  // ADMIN CREDENTIALS (Change this password if desired)
  adminUser: "admin",
  adminPass: "Ahtees@123",

  // ALL 8 REQUIRED FOLDERS + EXTRA SCREENS
  items: {
    "investment-declaration": { title: "Investment Declaration", icon: "🧾", tab: "transactions" },
    "claim-reimbursements":   { title: "Claim Reimbursements",   icon: "💰", tab: "transactions" },
    "flexi-planner":          { title: "Flexi Planner",          icon: "📅", tab: "transactions" },
    "payslip":                { title: "Payslip",                icon: "📄", tab: "reports", special: "payslip" },
    "it-computation":         { title: "IT Computation",         icon: "🧮", tab: "reports" },
    "my-current-ctc":         { title: "My Current CTC",         icon: "💼", tab: "reports" },
    "my-earning-and-tax":     { title: "My Earning & Tax",       icon: "📊", tab: "reports" },
    "my-ctc-breakup":         { title: "My CTC Breakup",         icon: "🥧", tab: "reports" },
    "pf-statement":           { title: "PF Statement",           icon: "🏦", tab: "reports", hidden: true },
    "form-16":                { title: "My Signed Form 16",      icon: "✍️", tab: "yearend" }
  },

  quickLinks: ["investment-declaration", "payslip", "pf-statement", "it-computation"],

  announcement: `<p><b>**Please be advised that the Exit Management module in the Dayforce tool is sunset effective 30 June 2026. For any further queries, please reach out to HPE HR at this <a href="#" class="link">Link</a></b></p>
  <p>Following are the statutory due dates for filing Income Tax Return (ITR) for the Financial Year 2025-2026 (Assessment Year 2026-2027):</p>
  <ul>
    <li>ITR-1 and ITR-2 (Salary and Capital Gains income): July 31, 2026*</li>
    <li>ITR-3 and ITR-4 (Business income - Non-audit cases): August 31, 2026*</li>
    <li>ITR-3 and ITR-4 (Business income - Cases requiring audit): October 31, 2026</li>
  </ul>
  <p>*Due dates are applicable unless extended by the Income Tax Department.</p>`
};
