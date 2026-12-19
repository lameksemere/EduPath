/* EduPath – starter data.
 *
 * HONESTY NOTE
 * - Provider names and official websites are real. Amounts are described in general terms only.
 * - Opening / closing dates are SAMPLE windows (offsets from the day the demo data is first loaded) so that
 *   every status (Open, Upcoming, Closed, Ongoing) can be demonstrated. They are flagged "datesVerified:false"
 *   and the interface tells learners to confirm on the official site. An admin can enter real dates and tick
 *   "verified" in the Admin page.
 * - "lastVerified" is empty until an admin checks the official link.
 */
(function () {
  "use strict";

  /* ---------- Standard documents (used by guidance, checklists and each scholarship) ---------- */
  var DOCS = [
    { key: "id",        label: "National ID or birth certificate",   help: "A birth certificate works if you are under 18. If you do not have one, ask at the nearest Civil Registration office or Huduma Centre." },
    { key: "results",   label: "Academic results / transcripts",     help: "Your latest report forms, result slips or certificate. Ask your school for certified copies." },
    { key: "admission", label: "School or admission letter",         help: "A letter confirming you are enrolled, or your admission / call letter for the next level." },
    { key: "need",      label: "Proof of financial need",            help: "Often a letter confirming your family situation (for example from a chief, assistant chief or head teacher) or the form's own section. Read the form carefully." },
    { key: "reco",      label: "Recommendation letter",              help: "A short letter from a teacher, head teacher or community leader who knows your work. Give them at least one week." },
    { key: "parent",    label: "Parent / guardian ID",               help: "A copy of your parent or guardian's national ID. Some forms also need a signature." },
    { key: "photo",     label: "Passport-size photos",               help: "Usually two recent passport-size photos. Check the form for the number." },
    { key: "statement", label: "Personal statement / essay",         help: "A short, honest account of your goals and why you need support. Write it yourself and ask a teacher to read it." },
    { key: "passport",  label: "Passport (international programmes)", help: "Needed for most programmes abroad. Apply early through the Immigration department's official channels." },
    { key: "english",   label: "English-language evidence",          help: "Some programmes abroad ask for a test or proof you studied in English. Check what is accepted." }
  ];

  /* ---------- Application steps (Search → Check → Prepare → Apply → Follow up) ---------- */
  var STEPS = [
    { n: 1, title: "Find a scholarship", short: "Use search and filters",
      body: "Use the Scholarships page. Filter by your education level, subject area and the type of support you need. Save the ones that fit so you can compare them later.",
      tips: ["Start with opportunities closing soonest.", "Local options (county and constituency bursaries) are often less crowded than international ones.", "Save at least three so you have a back-up."] },
    { n: 2, title: "Check eligibility", short: "Confirm you meet every requirement",
      body: "Read the eligibility list on the scholarship page and tick each point honestly. If you miss one requirement, look for another opportunity instead of applying anyway.",
      tips: ["Check age, level of study, nationality or residency and the academic requirement.", "Check that the application is still open before you start.", "If something is unclear, ask the provider through the official contact on their site."] },
    { n: 3, title: "Prepare documents", short: "Gather and scan your documents",
      body: "Collect the documents the provider asks for. Use the checklist on this page and on each scholarship so nothing is forgotten. Ask for letters early – teachers and chiefs need time.",
      tips: ["Make clear photos or scans and keep them in one folder or on one phone.", "Write your personal statement yourself, in your own words.", "Check every name and date matches your ID or birth certificate."] },
    { n: 4, title: "Apply online or in person", short: "Use the official portal only",
      body: "Apply only through the provider's official website or office. Use the official button on the scholarship page. County and constituency bursaries are often collected and submitted at the local office or through your school.",
      tips: ["Never pay anyone to apply. Genuine scholarships and bursaries do not charge application fees.", "Submit before the closing date – do not wait for the last day.", "Take a screenshot or keep a copy of what you submitted."] },
    { n: 5, title: "Follow up", short: "Check your email and application status",
      body: "Keep your phone and email active and check your application status. Update the status in your EduPath account so you remember what is waiting for a reply.",
      tips: ["Reply quickly if the provider asks for more information.", "Keep your school informed – they may be asked to confirm details.", "If you are not selected, apply for the next opportunity on your list."] }
  ];

  /* ---------- Scholarships ---------- */
  /* win: [opensOffsetDays, closesOffsetDays] relative to the seed date, or null if there is no fixed window */
  var SCHOLARSHIPS = [
    {
      id: "elimu", name: "Elimu Scholarship Programme", provider: "Ministry of Education, Kenya",
      country: "Kenya", levels: ["Secondary"], category: "secondary", subject: "All subjects", fundingType: "Scholarship",
      featured: true, needBased: true,
      summary: "A national programme that supports academically able learners from poor and vulnerable households to join and stay in secondary school.",
      amount: "Support for selected learners. Not every cost (for example boarding fees or uniforms) may be covered – confirm in the current announcement.",
      eligibility: [
        "Kenyan learner joining or continuing secondary / senior school",
        "From a financially disadvantaged or vulnerable household",
        "Strong academic performance as set in the current announcement",
        "Applying in the intake the Ministry has announced"
      ],
      documents: ["id", "results", "admission", "need", "parent"],
      applyNote: "The Ministry publishes an announcement each intake with the exact process. Read it fully before you start.",
      win: [-35, 24], dateNote: "Intakes are announced by the Ministry. These dates are a sample window.",
      officialUrl: "https://www.education.go.ke/index.php/node/1005", tags: ["government", "secondary", "needy"]
    },
    {
      id: "hef-university", name: "Higher Education Funding (HEF) – University", provider: "Government of Kenya / Higher Education Loans Board",
      country: "Kenya", levels: ["University"], category: "university", subject: "All subjects", fundingType: "Loan & scholarship",
      featured: true, needBased: true,
      summary: "Government funding for students placed at universities. Support depends on a financial-need assessment and may combine scholarship, loan and bursary.",
      amount: "Amount depends on your assessed need and your programme. Confirm the current model on the HEF portal.",
      eligibility: [
        "Kenyan student placed or admitted to a recognised university",
        "Applies through the official HEF portal",
        "Financial-need information completed honestly",
        "Valid ID and admission details"
      ],
      documents: ["id", "admission", "need", "parent", "photo"],
      applyNote: "Apply online on the official HEF portal. Funding categories and requirements can change, so read the current guidelines.",
      win: [-12, 48], dateNote: "Application windows follow the university intake. Sample dates shown.",
      officialUrl: "https://www.hef.co.ke/", tags: ["government", "university", "loan"]
    },
    {
      id: "hef-tvet", name: "Higher Education Funding (HEF) – TVET & Colleges", provider: "Government of Kenya / Higher Education Loans Board",
      country: "Kenya", levels: ["TVET / College"], category: "vocational", subject: "Technical & Vocational", fundingType: "Loan & scholarship",
      featured: false, needBased: true,
      summary: "Funding support for learners joining technical, vocational and college programmes, based on need. A good path if you prefer practical skills to a degree.",
      amount: "Depends on your assessed need and institution. Confirm details on the HEF portal.",
      eligibility: [
        "Kenyan student admitted to a recognised TVET institution or college",
        "Financial-need information completed honestly",
        "Admission letter from the institution",
        "Valid ID or birth certificate"
      ],
      documents: ["id", "admission", "need", "parent"],
      applyNote: "Apply through the official HEF portal. Ask your institution's registrar if you are unsure which category applies to you.",
      win: [28, 88], dateNote: "Sample window. Confirm the real intake dates on the HEF portal.",
      officialUrl: "https://www.hef.co.ke/", tags: ["government", "tvet", "college"]
    },
    {
      id: "ngcdf", name: "NG-CDF Bursary (Constituency Bursary)", provider: "National Government Constituencies Development Fund",
      country: "Kenya", levels: ["Secondary", "TVET / College", "University"], category: "bursary", subject: "All subjects", fundingType: "Bursary",
      featured: true, needBased: true,
      summary: "A bursary managed in each constituency to help needy learners pay school fees. Majengo is in Mvita constituency, so start with the Mvita NG-CDF office.",
      amount: "Set by each constituency committee, usually a partial contribution to fees.",
      eligibility: [
        "Learner from the constituency (for Majengo: Mvita constituency)",
        "Enrolled in a secondary school, college or university",
        "From a needy or vulnerable household",
        "Completed bursary form with required signatures"
      ],
      documents: ["id", "admission", "need", "parent", "results"],
      applyNote: "Forms are normally collected and returned through the constituency office or your school. Ask your head teacher and check the NG-CDF website for the office near you.",
      win: [-6, 36], dateNote: "Each constituency sets its own dates. Sample window shown.",
      officialUrl: "https://ngcdf.go.ke/", tags: ["bursary", "constituency", "mvita", "mombasa"]
    },
    {
      id: "mombasa-county", name: "Mombasa County Education Bursary", provider: "County Government of Mombasa",
      country: "Kenya", levels: ["Secondary", "TVET / College", "University"], category: "bursary", subject: "All subjects", fundingType: "Bursary",
      featured: true, needBased: true,
      summary: "A county bursary for learners from Mombasa. In 2024 the county announced KSh 200 million to support learners in 137 day secondary schools, with about 39,936 expected to benefit (Kenya News Agency, 2024).",
      amount: "Amount per learner depends on the county's allocation and number of applicants.",
      eligibility: [
        "Learner resident in Mombasa County",
        "Enrolled in a secondary school or higher institution",
        "From a needy household",
        "Applies in the county's announced window"
      ],
      documents: ["id", "admission", "need", "parent", "results"],
      applyNote: "Watch the County Government's official website and your school for the announcement and form.",
      win: [14, 74], dateNote: "The county announces dates each year. Sample window shown.",
      officialUrl: "https://www.mombasa.go.ke/", tags: ["bursary", "county", "mombasa"]
    },
    {
      id: "wings-to-fly", name: "Equity Wings to Fly", provider: "Equity Group Foundation",
      country: "Kenya", levels: ["Secondary"], category: "secondary", subject: "All subjects", fundingType: "Scholarship",
      featured: false, needBased: true,
      summary: "A secondary-school scholarship and mentoring programme for bright learners from vulnerable backgrounds who have completed primary school.",
      amount: "Support is described by the foundation. Confirm coverage on the official site.",
      eligibility: [
        "Strong academic performance in the national primary exam",
        "From a financially disadvantaged household",
        "Kenyan citizen",
        "Selected through the foundation's process"
      ],
      documents: ["id", "results", "need", "parent", "reco"],
      applyNote: "Selection is usually done through schools and the foundation's announced process. Ask your head teacher and read the official website.",
      win: [26, 70], dateNote: "Typically follows national exam results. Sample window shown.",
      officialUrl: "https://equitygroupfoundation.com/", tags: ["secondary", "foundation", "mentoring"]
    },
    {
      id: "mastercard", name: "Mastercard Foundation Scholars Program", provider: "Mastercard Foundation and partner institutions",
      country: "Kenya", levels: ["Secondary", "University"], category: "university", subject: "All subjects", fundingType: "Scholarship",
      featured: true, needBased: true,
      summary: "A large scholarship and leadership programme for academically talented young Africans facing financial barriers. Applications usually go through partner institutions.",
      amount: "Programmes are described as comprehensive. Coverage depends on the partner institution.",
      eligibility: [
        "Academically talented learner with financial need",
        "Often a commitment to give back to the community",
        "Meets the partner institution's admission requirements",
        "Applies through the partner named on the programme page"
      ],
      documents: ["id", "results", "admission", "need", "reco", "statement"],
      applyNote: "Do not apply to the foundation directly unless instructed. Find the partner institution on the official programme page.",
      win: null, dateNote: "Dates vary by partner institution. Check each partner's page.",
      officialUrl: "https://mastercardfdn.org/en/what-we-do/our-programs/mastercard-foundation-scholars-program/", tags: ["scholarship", "leadership", "africa"]
    },
    {
      id: "equity-leaders", name: "Equity Leaders Program", provider: "Equity Group Foundation",
      country: "Kenya", levels: ["University"], category: "university", subject: "All subjects", fundingType: "Scholarship",
      featured: false, needBased: true,
      summary: "A university-level scholarship and leadership programme linked to Equity Group Foundation for high-achieving students from financially disadvantaged backgrounds.",
      amount: "Described by the foundation. Confirm coverage on the official site.",
      eligibility: [
        "Strong results in the national secondary exam",
        "From a financially disadvantaged household",
        "Admitted to a recognised university",
        "Follows the foundation's announced process"
      ],
      documents: ["id", "results", "admission", "need", "reco", "statement"],
      applyNote: "Check the foundation's official site for how and when applications are made.",
      win: [40, 100], dateNote: "Sample window. Confirm with the foundation.",
      officialUrl: "https://equitygroupfoundation.com/", tags: ["university", "leadership", "foundation"]
    },
    {
      id: "chevening", name: "Chevening Scholarships", provider: "UK Foreign, Commonwealth & Development Office",
      country: "United Kingdom", levels: ["Postgraduate"], category: "university", subject: "All subjects", fundingType: "Scholarship",
      featured: false, needBased: false,
      summary: "UK government scholarships for one-year master's degrees. Aimed at emerging leaders with work experience, so it is a longer-term goal after your first degree.",
      amount: "Described as fully funded by the programme. Confirm current coverage on the official site.",
      eligibility: [
        "Citizen of a Chevening-eligible country (Kenya is included – confirm)",
        "Undergraduate degree and the required work experience",
        "Returns to home country after the scholarship",
        "Applies through the official online system only"
      ],
      documents: ["id", "results", "passport", "english", "reco", "statement"],
      applyNote: "Applications are online only and usually run from around August to the autumn. Confirm each year's dates.",
      win: [-125, -48], dateNote: "Usually closes in autumn. Sample window shown.",
      officialUrl: "https://www.chevening.org/", tags: ["uk", "masters", "international"]
    },
    {
      id: "commonwealth", name: "Commonwealth Scholarships (UK)", provider: "Commonwealth Scholarship Commission in the UK",
      country: "United Kingdom", levels: ["Postgraduate"], category: "university", subject: "All subjects", fundingType: "Scholarship",
      featured: false, needBased: false,
      summary: "Scholarships for master's and PhD study in the UK for students from eligible Commonwealth countries who could not otherwise afford to study there.",
      amount: "Described as covering key study costs. Confirm on the official site.",
      eligibility: [
        "Citizen of an eligible Commonwealth country",
        "First-class or strong second-class degree (check each call)",
        "Unable to afford UK study without support",
        "Applies through the Commission's online system"
      ],
      documents: ["id", "results", "passport", "english", "reco", "statement"],
      applyNote: "Applications are made online, often through a nominating agency. Read each call carefully.",
      win: [-80, -6], dateNote: "Usually closes late in the year. Sample window shown.",
      officialUrl: "https://cscuk.fcdo.gov.uk/", tags: ["uk", "masters", "phd", "international"]
    },
    {
      id: "daad", name: "DAAD Scholarships (Germany)", provider: "German Academic Exchange Service (DAAD)",
      country: "Germany", levels: ["University", "Postgraduate"], category: "university", subject: "All subjects", fundingType: "Scholarship",
      featured: false, needBased: false,
      summary: "A wide range of German scholarships for study and research. Each programme has its own rules, so use the official database to find the one that matches your level and subject.",
      amount: "Varies by programme. Confirm on the DAAD site.",
      eligibility: [
        "Meets the requirements of the specific DAAD programme",
        "Admission or planned application to a German institution (programme dependent)",
        "Strong academic record",
        "Language evidence as required"
      ],
      documents: ["id", "results", "passport", "english", "reco", "statement"],
      applyNote: "Use the official DAAD scholarship database to find programmes open to Kenyan applicants.",
      win: null, dateNote: "Deadlines differ for every DAAD programme.",
      officialUrl: "https://www.daad.de/en/", tags: ["germany", "international", "study"]
    }
  ];

  /* ---------- Free resources ---------- */
  var RESOURCES = [
    { id: "r-knec", title: "KNEC – Kenya National Examinations Council", category: "exam", url: "https://www.knec.ac.ke/", desc: "The official examinations body. Look for exam information, syllabuses and candidate resources." },
    { id: "r-kicd", title: "KICD – Kenya Institute of Curriculum Development", category: "exam", url: "https://kicd.ac.ke/", desc: "Official curriculum designs and learning materials for Kenyan schools." },
    { id: "r-kec", title: "Kenya Education Cloud", category: "study", url: "https://kec.ac.ke/", desc: "A Kenyan learning platform with notes and revision materials for different levels." },
    { id: "r-khan", title: "Khan Academy", category: "study", url: "https://www.khanacademy.org/", desc: "Free video lessons and practice in maths, science and more, at your own pace." },
    { id: "r-bitesize", title: "BBC Bitesize", category: "study", url: "https://www.bbc.co.uk/bitesize", desc: "Clear, short revision guides and quizzes across many subjects." },
    { id: "r-ck12", title: "CK-12 Foundation", category: "study", url: "https://www.ck12.org/", desc: "Free textbooks and practice for maths and science, with simple explanations." },
    { id: "r-learn", title: "Learning How to Learn (Coursera, free to audit)", category: "academic", url: "https://www.coursera.org/learn/learning-how-to-learn", desc: "A popular course on study skills, memory and avoiding procrastination." },
    { id: "r-openlearn", title: "OpenLearn – Study skills", category: "academic", url: "https://www.open.edu/openlearn/", desc: "Free courses from The Open University, including time management and effective study." },
    { id: "r-exam-prep", title: "OpenLearn – Preparing for exams", category: "academic", url: "https://www.open.edu/openlearn/education-development/", desc: "Guides on planning revision and handling exam pressure." },
    { id: "r-kuccps", title: "KUCCPS – University and college placement", category: "career", url: "https://www.kuccps.net/", desc: "The official placement service. Find programmes, cut-offs and the placement process." },
    { id: "r-cue", title: "Commission for University Education", category: "career", url: "https://www.cue.or.ke/", desc: "Check that a university or programme is recognised before you apply or pay anything." },
    { id: "r-tveta", title: "TVET Authority", category: "career", url: "https://www.tveta.go.ke/", desc: "Information on technical and vocational institutions and courses in Kenya." },
    { id: "r-khan-careers", title: "Khan Academy – College, careers & more", category: "career", url: "https://www.khanacademy.org/college-careers-more", desc: "Explore careers and learn how to choose a course that fits your strengths." },
    { id: "r-cv", title: "Indeed Career Guide – CV writing", category: "career", url: "https://www.indeed.com/career-advice", desc: "Free guides on writing a CV, cover letters and preparing for interviews." }
  ];

  var RESOURCE_CATEGORIES = [
    { key: "exam", label: "Examination revision", note: "Official bodies and exam information" },
    { key: "study", label: "Study materials", note: "Lessons, notes and practice" },
    { key: "academic", label: "Academic development", note: "Study skills, time and exam prep" },
    { key: "career", label: "Career guidance", note: "Courses, careers and CV help" }
  ];

  var LEVELS = ["Secondary", "TVET / College", "University", "Postgraduate"];
  var SUBJECTS = ["All subjects", "STEM", "Business & Economics", "Health & Medicine", "Arts & Humanities", "Education", "Technical & Vocational"];
  var FUNDING_TYPES = ["Scholarship", "Bursary", "Loan & scholarship"];
  var CATEGORIES = [
    { key: "secondary", label: "Secondary scholarships", icon: "book",  blurb: "Fees and support for high school" },
    { key: "university", label: "University funding",    icon: "cap",   blurb: "Degree and postgraduate funding" },
    { key: "vocational", label: "Vocational training",   icon: "tools", blurb: "TVET and college programmes" },
    { key: "bursary",    label: "Bursaries",             icon: "coin",  blurb: "County and constituency support" }
  ];

  var FAQ = [
    { q: "Does EduPath charge anything?", a: "No. EduPath is free for learners. We also never ask you to pay to apply. If anyone asks you for money to 'secure' a scholarship, do not pay and report it to your school." },
    { q: "Is EduPath a funder? Can I apply here?", a: "No. EduPath collects information in one place and sends you to the official portal or office of each provider. You always apply with the provider, not with us." },
    { q: "How accurate is the information?", a: "We list the official website for every opportunity and keep a 'last checked' date. Dates and amounts change often, so always confirm on the official site before you apply." },
    { q: "Why do I need an account?", a: "You can browse without one. A free account keeps your saved scholarships, reminders, documents checklist and application tracker separate and private, even on a shared school or cyber café computer." },
    { q: "Where is my data stored?", a: "In this browser on this device only (local storage). Nothing is uploaded. If you clear your browser data or change device you will lose it, so use the Export button in your account to keep a copy." },
    { q: "I have slow or limited internet. Will EduPath work?", a: "Yes. The site is light, uses no large images or external fonts, and keeps your saved data on your device." },
    { q: "How do I know a link is real?", a: "Check that the web address ends in the provider's real domain – for example .go.ke for Kenyan government bodies. Each scholarship shows its official domain. Be careful with links in WhatsApp messages." }
  ];

  /* ---------- Demo accounts (hash = sha256("<salt>:<password>")) ---------- */
  var DEMO_USERS = [
    { id: "u-admin", name: "EduPath Admin", email: "admin@edupath.demo", role: "admin", salt: "edupath-admin",
      hash: "accfc457990d9c7b947e30ec685294aa405d1e7f1bbf92c671275e4889335978" },
    { id: "u-demo", name: "Demo Learner", email: "learner@edupath.demo", role: "learner", salt: "edupath-learner",
      hash: "4d384a3f503c81c19da42904bda0fedfab0c8462e7c211d27e9d8fe6434063e3" }
  ];

  var DEMO_LEARNER_DATA = {
    profile: { level: "Secondary", interest: "STEM", need: "high", study: "Kenya", county: "Mombasa" },
    saved: ["elimu", "ngcdf", "mombasa-county"],
    reminders: { "elimu": 7, "ngcdf": 7 },
    apps: { "ngcdf": { status: "preparing", note: "Form from school. Need chief's letter.", updated: null } },
    docs: { id: true, results: true, admission: false, need: false, reco: false, parent: true, photo: false, statement: false },
    checks: {}, resSaved: ["r-khan"]
  };

  window.EDUPATH_DATA = {
    DOCS: DOCS, STEPS: STEPS, SCHOLARSHIPS: SCHOLARSHIPS, RESOURCES: RESOURCES,
    RESOURCE_CATEGORIES: RESOURCE_CATEGORIES, LEVELS: LEVELS, SUBJECTS: SUBJECTS,
    FUNDING_TYPES: FUNDING_TYPES, CATEGORIES: CATEGORIES, FAQ: FAQ,
    DEMO_USERS: DEMO_USERS, DEMO_LEARNER_DATA: DEMO_LEARNER_DATA
  };
})();
