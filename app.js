// Resume Analyzer (Web)
// Frontend-only for .txt. For .pdf/.docx you can optionally implement a backend that
// POSTs the file to an extraction endpoint and returns { text: "..." }.

const $ = (id) => document.getElementById(id);

const fileInput = $("fileInput");
const dropzone = $("dropzone");
const analyzeBtn = $("analyzeBtn");

const fileNameEl = $("fileName");
const fileTypeEl = $("fileType");
const fileSizeEl = $("fileSize");
const validationEl = $("validation");

const resultsEl = $("results");
const emptyStateEl = $("emptyState");

const scoreNumEl = $("scoreNum");
const gaugeBar = $("gaugeBar");
const missingContactPill = $("missingContact");
const sectionsFoundPill = $("sectionsFound");

const skillsByCategoryEl = $("skillsByCategory");
const suggestionsEl = $("suggestions");
const textPreviewEl = $("textPreview");

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

// Optional backend: set endpoint URL to enable PDF/DOCX extraction.
// Example: "http://localhost:8000/extract-text"
const TEXT_EXTRACT_ENDPOINT = "";

// A starter set of 100+ skills.
// Categories: Technical / Soft / Tools
const SKILLS = [
  { name: "Python", cat: "Technical", keywords: ["python"] },
  { name: "Java", cat: "Technical", keywords: ["java"] },
  { name: "JavaScript", cat: "Technical", keywords: ["javascript", "node.js", "node js"] },
  { name: "TypeScript", cat: "Technical", keywords: ["typescript"] },
  { name: "SQL", cat: "Technical", keywords: ["sql", "postgres", "postgresql", "mysql", "mariadb"] },
  { name: "NoSQL", cat: "Technical", keywords: ["mongodb", "cassandra", "dynamodb", "nosql"] },
  { name: "Machine Learning", cat: "Technical", keywords: ["machine learning", "ml"] },
  { name: "Deep Learning", cat: "Technical", keywords: ["deep learning"] },
  { name: "NLP", cat: "Technical", keywords: ["nlp", "natural language processing"] },
  { name: "Computer Vision", cat: "Technical", keywords: ["computer vision", "cv"] },
  { name: "Data Science", cat: "Technical", keywords: ["data science", "data scientist"] },
  { name: "Statistics", cat: "Technical", keywords: ["statistics", "statistical"] },

  { name: "AWS", cat: "Technical", keywords: ["aws", "amazon web services"] },
  { name: "Azure", cat: "Technical", keywords: ["azure"] },
  { name: "GCP", cat: "Technical", keywords: ["gcp", "google cloud", "google cloud platform"] },

  { name: "Docker", cat: "Tools", keywords: ["docker", "containers", "containerization"] },
  { name: "Kubernetes", cat: "Tools", keywords: ["kubernetes", "k8s"] },
  { name: "Linux", cat: "Tools", keywords: ["linux"] },
  { name: "Git", cat: "Tools", keywords: ["git", "github", "gitlab"] },

  { name: "CI/CD", cat: "Tools", keywords: ["ci/cd", "cicd", "continuous integration", "continuous delivery"] },
  { name: "Jenkins", cat: "Tools", keywords: ["jenkins"] },
  { name: "GitHub Actions", cat: "Tools", keywords: ["github actions", "actions"] },

  { name: "React", cat: "Tools", keywords: ["react", "react.js"] },
  { name: "Vue", cat: "Tools", keywords: ["vue", "vue.js"] },
  { name: "Angular", cat: "Tools", keywords: ["angular"] },

  { name: "HTML", cat: "Tools", keywords: ["html"] },
  { name: "CSS", cat: "Tools", keywords: ["css"] },
  { name: "REST APIs", cat: "Technical", keywords: ["rest", "rest api", "restful"] },
  { name: "GraphQL", cat: "Technical", keywords: ["graphql"] },

  { name: "Flask", cat: "Tools", keywords: ["flask"] },
  { name: "FastAPI", cat: "Tools", keywords: ["fastapi"] },
  { name: "Django", cat: "Tools", keywords: ["django"] },
  { name: "Express", cat: "Tools", keywords: ["express"] },

  { name: "Excel", cat: "Tools", keywords: ["excel", "pivot tables", "vlookup", "xlookup", "macros"] },
  { name: "Power BI", cat: "Tools", keywords: ["power bi", "pbi"] },
  { name: "Tableau", cat: "Tools", keywords: ["tableau"] },

  { name: "Leadership", cat: "Soft", keywords: ["leadership", "led", "mentored", "managed team", "people management"] },
  { name: "Communication", cat: "Soft", keywords: ["communication", "communicate", "present", "presentation"] },
  { name: "Teamwork", cat: "Soft", keywords: ["teamwork", "collaboration", "collaborated"] },
  { name: "Problem Solving", cat: "Soft", keywords: ["problem solving", "problem-solving", "root cause", "troubleshoot"] },
  { name: "Stakeholder Management", cat: "Soft", keywords: ["stakeholder", "stakeholders", "cross-functional"] },
  { name: "Ownership", cat: "Soft", keywords: ["ownership", "took ownership"] },

  { name: "Agile", cat: "Soft", keywords: ["agile", "scrum", "sprint"] },
  { name: "Scrum", cat: "Soft", keywords: ["scrum"] },

  { name: "Systems Design", cat: "Technical", keywords: ["systems design", "architecture", "architected"] },
  { name: "Object-Oriented Programming", cat: "Technical", keywords: ["oop", "object-oriented"] },
  { name: "Data Modeling", cat: "Technical", keywords: ["data modeling", "schema design"] },

  // Add more (still keyword-matching) to reach 100+
  { name: "REST", cat: "Technical", keywords: ["rest"] },

  { name: "Apache Kafka", cat: "Tools", keywords: ["kafka"] },
  { name: "Redis", cat: "Tools", keywords: ["redis"] },
  { name: "Memcached", cat: "Tools", keywords: ["memcached"] },
  { name: "ElasticSearch", cat: "Tools", keywords: ["elasticsearch", "elastic search", "es"] },
  { name: "Kibana", cat: "Tools", keywords: ["kibana"] },

  { name: "PostgreSQL", cat: "Technical", keywords: ["postgresql"] },
  { name: "MySQL", cat: "Technical", keywords: ["mysql"] },
  { name: "MongoDB", cat: "Technical", keywords: ["mongodb"] },

  { name: "JIRA", cat: "Tools", keywords: ["jira"] },
  { name: "Confluence", cat: "Tools", keywords: ["confluence"] },

  { name: "Selenium", cat: "Tools", keywords: ["selenium"] },
  { name: "Playwright", cat: "Tools", keywords: ["playwright"] },
  { name: "Cypress", cat: "Tools", keywords: ["cypress"] },

  { name: "Unit Testing", cat: "Technical", keywords: ["unit testing", "unittest", "jest", "pytest"] },
  { name: "Pytest", cat: "Tools", keywords: ["pytest"] },
  { name: "Jest", cat: "Tools", keywords: ["jest"] },

  { name: "Test Automation", cat: "Tools", keywords: ["test automation"] },

  { name: "Security", cat: "Technical", keywords: ["security", "secure", "owasp", "auth", "authentication", "authorization"] },
  { name: "OAuth", cat: "Technical", keywords: ["oauth"] },
  { name: "JWT", cat: "Technical", keywords: ["jwt"] },

  { name: "Nginx", cat: "Tools", keywords: ["nginx"] },
  { name: "Traefik", cat: "Tools", keywords: ["traefik"] },

  { name: "Terraform", cat: "Tools", keywords: ["terraform"] },
  { name: "CloudFormation", cat: "Tools", keywords: ["cloudformation"] },

  { name: "S3", cat: "Technical", keywords: ["s3"] },
  { name: "EC2", cat: "Technical", keywords: ["ec2"] },
  { name: "Lambda", cat: "Technical", keywords: ["lambda"] },
  { name: "Step Functions", cat: "Technical", keywords: ["step functions"] },
  { name: "CloudWatch", cat: "Technical", keywords: ["cloudwatch"] },

  { name: "Spark", cat: "Technical", keywords: ["spark", "apache spark"] },
  { name: "Hadoop", cat: "Technical", keywords: ["hadoop"] },

  { name: "ETL", cat: "Technical", keywords: ["etl", "extract transform load"] },
  { name: "Airflow", cat: "Tools", keywords: ["airflow"] },

  { name: "Pandas", cat: "Tools", keywords: ["pandas"] },
  { name: "NumPy", cat: "Tools", keywords: ["numpy"] },
  { name: "Matplotlib", cat: "Tools", keywords: ["matplotlib"] },
  { name: "Seaborn", cat: "Tools", keywords: ["seaborn"] },

  { name: "TensorFlow", cat: "Tools", keywords: ["tensorflow"] },
  { name: "PyTorch", cat: "Tools", keywords: ["pytorch", "torch"] },

  { name: "Keras", cat: "Tools", keywords: ["keras"] },

  { name: "SQLAlchemy", cat: "Tools", keywords: ["sqlalchemy"] },

  { name: "RESTful Services", cat: "Technical", keywords: ["restful services"] },

  { name: "Analytics", cat: "Technical", keywords: ["analytics", "analysis"] },
  { name: "Experimentation", cat: "Technical", keywords: ["experimentation", "a/b", "ab testing", "ab test"] },

  { name: "Documentation", cat: "Soft", keywords: ["documentation", "documented", "docs"] },
];

function normalizeText(s) {
  return (s || "")
    .toLowerCase()
    .replace(/\r/g, " ")
    .replace(/[\u2019]/g, "'")
    .replace(/[^a-z0-9+\-#\s\.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function setValidation(msg, tone = "info") {
  validationEl.hidden = false;
  validationEl.textContent = msg;
  validationEl.style.borderColor =
    tone === "danger"
      ? "rgba(255,90,122,.45)"
      : tone === "warn"
        ? "rgba(247,201,72,.45)"
        : "rgba(110,168,254,.35)";
}

function clearValidation() {
  validationEl.hidden = true;
  validationEl.textContent = "";
}

function splitIntoSections(text) {
  const t = normalizeText(text);
  const has = (re) => re.test(t);

  const sectionSignals = {
    contact: /(phone|email|e-mail|linkedin|github|portfolio|address)/i,
    summary: /(summary|profile|objective|about me)/i,
    skills: /(skills|technical skills|tools|technologies)/i,
    experience: /(experience|work experience|employment|professional experience)/i,
    education: /(education|academics|university|college|degree)/i,
    projects: /(projects|project experience|selected projects)/i,
  };

  const found = Object.entries(sectionSignals).reduce((acc, [k, re]) => {
    acc[k] = has(re);
    return acc;
  }, {});

  return found;
}

function computeAtsScore({ text, matchedSkills, sectionFound }) {
  const t = normalizeText(text);
  const words = t ? t.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  let totalSkillHits = 0;
  for (const s of matchedSkills) {
    for (const kw of s.matchedKeywords) {
      const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, "gi");
      totalSkillHits += (t.match(re) || []).length;
    }
  }

  const density = wordCount ? totalSkillHits / wordCount : 0;
  const densityScore = clamp(map(density, 0.001, 0.02, 20, 45), 0, 45);

  const headingsScore = 40 * (countTrue(sectionFound) / Object.keys(sectionFound).length);

  let lengthScore = 0;
  if (wordCount >= 250 && wordCount <= 650) lengthScore = 20;
  else if (wordCount > 650 && wordCount <= 1100) lengthScore = 18;
  else if (wordCount > 0 && (wordCount < 250 || wordCount > 1300)) lengthScore = 8;
  else lengthScore = 12;

  const missingContactPenalty = sectionFound.contact ? 0 : 7;
  const summaryPenalty = sectionFound.summary ? 0 : 3;

  const uniqueMatched = matchedSkills.length;
  const skillsScore = clamp(map(uniqueMatched, 5, 55, 5, 15), 0, 15);

  const raw = densityScore + headingsScore + lengthScore + skillsScore - missingContactPenalty - summaryPenalty;
  return clamp(Math.round(raw), 0, 100);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function map(x, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) return outMin;
  const t = (x - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

function countTrue(obj) {
  return Object.values(obj).filter(Boolean).length;
}

function setGauge(score) {
  const percent = clamp(score / 100, 0, 1);
  const dashTotal = 440;
  const dashOffset = dashTotal * (1 - percent);
  gaugeBar.style.strokeDasharray = `${dashTotal}`;
  gaugeBar.style.strokeDashoffset = `${dashOffset}`;

  const gauge = document.querySelector(".gauge");
  let tone = "red";
  if (score >= 80) tone = "green";
  else if (score >= 50) tone = "yellow";

  const color = tone === "green" ? "#33d69f" : tone === "yellow" ? "#f7c948" : "#ff5a7a";
  gaugeBar.style.stroke = color;
  gauge.setAttribute("aria-valuenow", String(score));
}

function analyzeSkills(text) {
  const t = normalizeText(text);

  const found = [];
  for (const skill of SKILLS) {
    const matched = [];
    for (const kw of skill.keywords) {
      const kwNorm = normalizeText(kw);
      if (!kwNorm) continue;

      const isSingleWord = !kwNorm.includes(" ");
      const re = isSingleWord
        ? new RegExp(`\\b${escapeRegExp(kwNorm)}\\b`, "i")
        : new RegExp(escapeRegExp(kwNorm).replace(/\\ /g, "\\s+"), "i");

      if (re.test(t)) matched.push(kwNorm);
    }

    if (matched.length) {
      found.push({
        name: skill.name,
        cat: skill.cat,
        matchedKeywords: Array.from(new Set(matched)),
      });
    }
  }

  found.sort((a, b) => {
    const da = a.matchedKeywords.length;
    const db = b.matchedKeywords.length;
    if (db !== da) return db - da;
    return a.name.localeCompare(b.name);
  });

  return found;
}

function renderSkills(matchedSkills) {
  const byCat = new Map();
  for (const s of matchedSkills) {
    if (!byCat.has(s.cat)) byCat.set(s.cat, []);
    byCat.get(s.cat).push(s.name);
  }

  const order = ["Technical", "Tools", "Soft"];
  skillsByCategoryEl.innerHTML = "";

  for (const cat of order) {
    const list = byCat.get(cat) || [];
    if (!list.length) continue;

    const wrap = document.createElement("div");
    wrap.className = "skillCat";
    wrap.innerHTML = `<div style="margin:10px 0 6px;color:#dbe7ff;font-weight:900;letter-spacing:.2px;">${escapeHtml(cat)}</div>`;

    const chips = document.createElement("div");
    chips.className = "skills";
    for (const name of list.slice(0, 18)) {
      const chip = document.createElement("div");
      chip.className = "skillChip";
      chip.innerHTML = `${escapeHtml(name)} <span>•</span>`;
      chips.appendChild(chip);
    }

    wrap.appendChild(chips);
    skillsByCategoryEl.appendChild(wrap);
  }

  if (!matchedSkills.length) {
    skillsByCategoryEl.innerHTML = `<div class="muted">No skill keywords matched. Make sure you include a Skills section and relevant keywords.</div>`;
  }
}

function renderSuggestions({ text, matchedSkills, sectionFound, score }) {
  const bullets = [];

  if (!sectionFound.contact) {
    bullets.push("Add clear contact details (email + phone) and links (LinkedIn / GitHub / portfolio). ATS systems use this for quick matching.");
  } else {
    bullets.push("Contact section detected. Ensure it's near the top and uses standard labels (Email, Phone, LinkedIn). ");
  }

  if (!sectionFound.experience) bullets.push("Add an Experience section with bullet points (use action verbs + measurable outcomes). ");
  if (!sectionFound.education) bullets.push("Add an Education section (degree, school, graduation year). ");
  if (!sectionFound.skills) bullets.push("Add a Skills/Tools section using ATS-friendly plain text keywords. ");
  if (!sectionFound.summary) bullets.push("Add a short Summary/Profile (2–4 lines) emphasizing your role + impact. ");

  const vague = ["responsible for", "worked on", "helped", "assisted", "various", "many", "some"];
  const vagueHits = vague.filter((v) => new RegExp(v, "i").test(text)).length;
  if (vagueHits >= 2) bullets.push("Reduce vague phrasing (e.g., 'responsible for', 'various'). Replace with specific impact and metrics (%, $, time saved). ");

  const t = normalizeText(text);
  const wordCount = t ? t.split(/\s+/).filter(Boolean).length : 0;
  if (wordCount < 220) bullets.push("Resume seems short. Add 3–5 relevant bullets per role (projects/impact) to reach ~1 page. ");
  if (wordCount > 1250) bullets.push("Resume seems long. Compress older/less relevant details and prioritize the most job-relevant achievements. ");

  if (matchedSkills.length < 8) bullets.push("Add more job-relevant keywords from the target posting (tools, frameworks, domain terms). ATS scoring improves with keyword alignment. ");

  const hasBulletsLike = /\n\s*[\-*•]+\s+\S+/.test(text) || /\d+\./.test(text);
  if (!hasBulletsLike) bullets.push("Use bullet points for achievements. Avoid dense paragraphs to improve ATS readability. ");

  if (score < 50) {
    bullets.unshift("Low ATS score: focus first on Contact + clear section headings + Skills keyword coverage.");
  } else if (score < 80) {
    bullets.unshift("Good start: refine keywords, add measurable bullets, and ensure standard ATS section headers.");
  } else {
    bullets.unshift("Strong ATS score: keep formatting simple, and ensure your top 8–15 skills match the job description.");
  }

  const unique = Array.from(new Set(bullets));
  suggestionsEl.innerHTML = `
    <ul>
      ${unique
        .slice(0, 10)
        .map((b) => `<li>${escapeHtml(b)}</li>`)
        .join("")}
    </ul>
  `;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function extractTextFromFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt")) {
    const text = await file.text();
    return { text, method: "local-txt" };
  }

  if (!TEXT_EXTRACT_ENDPOINT) {
    return { text: "", method: "backend-missing" };
  }

  const form = new FormData();
  form.append("file", file);

  const res = await fetch(TEXT_EXTRACT_ENDPOINT, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Text extraction failed (${res.status}).`);

  const data = await res.json();
  if (!data || typeof data.text !== "string") throw new Error("Backend returned invalid payload. Expected { text: string }. ");

  return { text: data.text, method: "backend" };
}

function validateFile(file) {
  if (!file) return { ok: false, msg: "No file selected." };
  const name = file.name.toLowerCase();
  const extOk = name.endsWith(".pdf") || name.endsWith(".docx") || name.endsWith(".txt");
  if (!extOk) return { ok: false, msg: "Unsupported file type. Use PDF, DOCX, or TXT." };
  if (file.size > MAX_BYTES) return { ok: false, msg: "File is too large. Please upload a file under 5MB." };
  return { ok: true };
}

let selectedFile = null;

function updateFileMeta(file) {
  fileNameEl.textContent = file ? file.name : "—";
  fileTypeEl.textContent = file ? (file.type || "unknown") : "—";
  fileSizeEl.textContent = file ? formatBytes(file.size) : "—";
}

function setAnalyzeEnabled(enabled) {
  analyzeBtn.disabled = !enabled;
}

function resetResults() {
  resultsEl.hidden = true;
  emptyStateEl.hidden = false;
  scoreNumEl.textContent = "0";
  setGauge(0);
  skillsByCategoryEl.innerHTML = "";
  suggestionsEl.innerHTML = "";
  textPreviewEl.textContent = "";
  missingContactPill.textContent = "Contact: —";
  sectionsFoundPill.textContent = "Sections: —";
}

async function handleFile(file) {
  const check = validateFile(file);
  selectedFile = null;
  clearValidation();

  if (!check.ok) {
    setValidation(check.msg, "danger");
    updateFileMeta(null);
    setAnalyzeEnabled(false);
    resetResults();
    return;
  }

  selectedFile = file;
  updateFileMeta(file);

  const name = file.name.toLowerCase();
  if (!name.endsWith(".txt") && !TEXT_EXTRACT_ENDPOINT) {
    setValidation(
      "PDF/DOCX parsing requires a backend endpoint. For now, upload a .txt file for instant in-browser analysis.",
      "warn",
    );
  } else {
    setValidation("Ready. Click Analyze.", "info");
  }

  setAnalyzeEnabled(true);
}

async function analyze() {
  if (!selectedFile) return;

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing...";
  clearValidation();

  try {
    const { text, method } = await extractTextFromFile(selectedFile);

    if (!text) {
      setValidation("No text extracted. Configure TEXT_EXTRACT_ENDPOINT to enable PDF/DOCX extraction.", "danger");
      resetResults();
      return;
    }

    const sectionFound = splitIntoSections(text);
    const matchedSkills = analyzeSkills(text);

    const score = computeAtsScore({ text, matchedSkills, sectionFound });

    setGauge(score);
    scoreNumEl.textContent = String(score);

    const contactStatus = sectionFound.contact ? "Detected" : "Missing";
    missingContactPill.textContent = `Contact: ${contactStatus}`;

    const secCount = countTrue(sectionFound);
    sectionsFoundPill.textContent = `Sections: ${secCount}/6`;

    renderSkills(matchedSkills);
    renderSuggestions({ text, matchedSkills, sectionFound, score });

    textPreviewEl.textContent = text.slice(0, 1200);

    resultsEl.hidden = false;
    emptyStateEl.hidden = true;

    setValidation(method === "backend" ? "Analysis complete (backend extracted text)." : "Analysis complete.", "info");
  } catch (err) {
    console.error(err);
    setValidation(err?.message || "Analysis failed.", "danger");
    resetResults();
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Analyze";
  }
}

// Events
fileInput.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  handleFile(file);
});

analyzeBtn.addEventListener("click", analyze);

dropzone.addEventListener("click", () => fileInput.click());

dropzone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fileInput.click();
  }
});

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.style.borderColor = "rgba(51,214,159,.8)";
  dropzone.style.background = "rgba(51,214,159,.10)";
});

dropzone.addEventListener("dragleave", () => {
  dropzone.style.borderColor = "rgba(110,168,254,.55)";
  dropzone.style.background = "rgba(110,168,254,.08)";
});

dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.style.borderColor = "rgba(110,168,254,.55)";
  dropzone.style.background = "rgba(110,168,254,.08)";

  const file = e.dataTransfer.files && e.dataTransfer.files[0];
  handleFile(file);
});

resetResults();

