// Core State Management
const State = {
  dsaProgress: [], // Array of problem IDs checked off
  appliedJobs: [],  // Array of applications
  solvedProblems: [], // Array of practice problem IDs solved
  userProfile: {
    name: "Alex Dev",
    skills: "Angular, JavaScript, DSA"
  },
  activeTopic: "angular",
  activePrepSection: "notes-0", // format: type-index (e.g. notes-0, problems-0)
  activeCompany: null
};

// Simple Markdown Parser for note rendering
function parseMarkdown(md) {
  if (!md) return "";
  let html = md;
  
  // Escape HTML entities to prevent XSS
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Re-allow blockquote alerts (like > [!NOTE])
  html = html.replace(/&gt;\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\n/gi, (match, type) => {
    return `<div class="alert alert-${type.toLowerCase()}"><strong>${type}:</strong> `;
  });
  // Close open alerts (simplified)
  html = html.replace(/<\/div>\s*&gt;/g, "</div>");

  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  
  // Inline Code
  html = html.replace(/`(.*?)`/g, "<code>$1</code>");
  
  // Code Blocks
  html = html.replace(/```(javascript|typescript|sql|html|css)?\n([\s\S]*?)```/g, (match, lang, code) => {
    return `<pre><code class="language-${lang || 'txt'}">${code.trim()}</code></pre>`;
  });

  // Table rendering (simple parser)
  if (html.includes("|")) {
    const lines = html.split("\n");
    let inTable = false;
    let tableHtml = '<table class="table-pattern">';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith("|") && line.endsWith("|")) {
        if (!inTable) {
          inTable = true;
          tableHtml += "<tbody>";
        }
        const cells = line.split("|").slice(1, -1).map(c => c.trim());
        if (line.includes("---")) {
          continue; // skip separator lines
        }
        // If first row, make it head
        if (i === 0 || (i > 0 && lines[i - 1].trim() === "")) {
          tableHtml += "<tr>" + cells.map(c => `<th>${c}</th>`).join("") + "</tr>";
        } else {
          tableHtml += "<tr>" + cells.map(c => `<td>${c}</td>`).join("") + "</tr>";
        }
      } else {
        if (inTable) {
          inTable = false;
          tableHtml += "</tbody></table>";
          lines[i] = tableHtml + "\n" + lines[i];
          tableHtml = '<table class="table-pattern">';
        }
      }
    }
    if (inTable) {
      tableHtml += "</tbody></table>";
      lines[lines.length - 1] += "\n" + tableHtml;
    }
    html = lines.join("\n");
  }

  // Headers (h3)
  html = html.replace(/### (.*?)\n/g, "<h3>$1</h3>");
  
  // Linebreaks / Paragraphs
  html = html.replace(/\n\n/g, "<br><br>");

  return html;
}

// LocalStorage Persistence
function loadState() {
  const dsa = localStorage.getItem("cf_dsa_progress");
  if (dsa) State.dsaProgress = JSON.parse(dsa);

  const apps = localStorage.getItem("cf_applied_jobs");
  if (apps) State.appliedJobs = JSON.parse(apps);

  const solved = localStorage.getItem("cf_solved_problems");
  if (solved) State.solvedProblems = JSON.parse(solved);

  const profile = localStorage.getItem("cf_user_profile");
  if (profile) State.userProfile = JSON.parse(profile);
}

function saveState() {
  localStorage.setItem("cf_dsa_progress", JSON.stringify(State.dsaProgress));
  localStorage.setItem("cf_applied_jobs", JSON.stringify(State.appliedJobs));
  localStorage.setItem("cf_solved_problems", JSON.stringify(State.solvedProblems));
  localStorage.setItem("cf_user_profile", JSON.stringify(State.userProfile));
  
  updateGlobalStats();
}

// Stats & Indicators Sync
function updateGlobalStats() {
  // Update header and dashboard numbers
  const totalDsa = DSA_SHEET_DATA.reduce((acc, topic) => acc + topic.problems.length, 0);
  const solvedDsa = State.dsaProgress.length;
  
  document.getElementById("headerDsaCount").innerText = `${solvedDsa}/${totalDsa}`;
  document.getElementById("headerAppliedCount").innerText = State.appliedJobs.length;
  
  // Dashboard indicators
  const dsaPercent = totalDsa > 0 ? Math.round((solvedDsa / totalDsa) * 100) : 0;
  
  const radialProgress = document.getElementById("dsaRadialProgress");
  if (radialProgress) {
    radialProgress.style.setProperty("--progress-percent", `${dsaPercent}%`);
    radialProgress.innerText = `${dsaPercent}%`;
  }
  
  const fractionSolved = document.getElementById("dsaFractionSolved");
  if (fractionSolved) {
    fractionSolved.innerText = `${solvedDsa}/${totalDsa} Solved`;
  }

  const dashDsaPercent = document.getElementById("dashboardDsaPercent");
  if (dashDsaPercent) dashDsaPercent.innerText = `${dsaPercent}%`;

  const dashDsaSolved = document.getElementById("dashboardDsaSolved");
  if (dashDsaSolved) dashDsaSolved.innerText = solvedDsa + State.solvedProblems.length; // SDE sheet + practice problems

  const dashApplied = document.getElementById("dashboardApplied");
  if (dashApplied) dashApplied.innerText = State.appliedJobs.length;

  // Hiring stats block on dashboard
  document.getElementById("trackerAppliedCountMain").innerText = State.appliedJobs.length;
  document.getElementById("trackerReviewCount").innerText = State.appliedJobs.filter(a => a.status === 'review').length;
  document.getElementById("trackerInterviewCount").innerText = State.appliedJobs.filter(a => a.status === 'interview').length;
}

// Router Implementation
function handleRoute() {
  const hash = window.location.hash || "#dashboard";
  const targetId = hash.substring(1);
  
  // Update sidebar active link
  document.querySelectorAll(".sidebar-menu .menu-item").forEach(item => {
    if (item.getAttribute("data-target") === targetId) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Switch View
  document.querySelectorAll(".view-section").forEach(view => {
    if (view.id === targetId) {
      view.classList.add("active");
    } else {
      view.classList.remove("active");
    }
  });

  // Trigger page-specific renders
  if (targetId === "dashboard") {
    renderDashboard();
  } else if (targetId === "jobs") {
    renderJobs();
    renderApplicationTracker();
  } else if (targetId === "preparation") {
    renderPrepTabs();
    renderPrepContent();
  } else if (targetId === "companies") {
    if (State.activeCompany) {
      showCompanyDetail(State.activeCompany);
    } else {
      renderCompanies();
    }
  } else if (targetId === "dsa-sheet") {
    renderDsaSheet();
  }
}

// ----------------------------------------------------
// 1. DASHBOARD VIEW RENDERS
// ----------------------------------------------------
function renderDashboard() {
  // Recommended Jobs (2 jobs fitting skills)
  const grid = document.getElementById("dashboardJobsGrid");
  grid.innerHTML = "";
  
  // Pick matching or just first 2 jobs
  const recommended = JOBS_DATA.slice(0, 2);
  recommended.forEach(job => {
    const card = document.createElement("div");
    card.className = "card job-card";
    card.innerHTML = `
      <div class="job-card-header">
        <div class="job-logo" style="background-color: ${job.logoColor}">${job.logoText}</div>
        <div class="job-header-info">
          <h4 class="job-card-title">${job.title}</h4>
          <span class="job-company">${job.company}</span>
        </div>
      </div>
      <div class="job-details-meta">
        <span class="meta-item">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
          ${job.location}
        </span>
        <span class="meta-item">${job.experience}</span>
      </div>
      <div class="job-card-footer">
        <span class="job-salary">${job.salary}</span>
        <button class="btn btn-secondary btn-sm" onclick="openJobDetails('${job.id}')">View Details</button>
      </div>
    `;
    grid.appendChild(card);
  });

  // Daily Challenge logic
  // Select a problem from DSA_SHEET_DATA based on date
  const day = new Date().getDate();
  const allProblems = DSA_SHEET_DATA.flatMap(t => t.problems);
  const challenge = allProblems[day % allProblems.length];
  
  const diffTag = document.getElementById("challengeDifficulty");
  diffTag.className = `tag-difficulty ${challenge.difficulty.toLowerCase()}`;
  diffTag.innerText = challenge.difficulty;
  
  document.getElementById("challengeTitle").innerText = challenge.title;
  
  const solveBtn = document.getElementById("goToChallengeBtn");
  solveBtn.onclick = () => {
    // Jump to DSA Prep page and highlight problem
    window.location.hash = "#dsa-sheet";
  };

  // Sync profile details
  document.getElementById("resumeName").value = State.userProfile.name;
  document.getElementById("resumeSkills").value = State.userProfile.skills;
}

// ----------------------------------------------------
// 2. JOB PORTAL VIEW RENDERS
// ----------------------------------------------------
let activeJobFilter = { search: "", type: "", location: "", exp: "" };

function renderJobs() {
  const grid = document.getElementById("jobsListGrid");
  grid.innerHTML = "";
  
  const filtered = JOBS_DATA.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(activeJobFilter.search.toLowerCase()) || 
                          job.company.toLowerCase().includes(activeJobFilter.search.toLowerCase());
    const matchesType = activeJobFilter.type ? job.type === activeJobFilter.type : true;
    const matchesLoc = activeJobFilter.location ? job.location.includes(activeJobFilter.location) : true;
    const matchesExp = activeJobFilter.exp ? job.experience.includes(activeJobFilter.exp) : true;
    return matchesSearch && matchesType && matchesLoc && matchesExp;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">No matching jobs found. Try adjusting filters.</div>`;
    return;
  }

  filtered.forEach(job => {
    const isApplied = State.appliedJobs.some(a => a.jobId === job.id);
    const card = document.createElement("div");
    card.className = "card job-card";
    card.innerHTML = `
      <div class="job-card-header">
        <div class="job-logo" style="background-color: ${job.logoColor}">${job.logoText}</div>
        <div class="job-header-info">
          <h4 class="job-card-title">${job.title}</h4>
          <span class="job-company">${job.company}</span>
        </div>
      </div>
      <div class="job-details-meta">
        <span class="meta-item">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
          ${job.location}
        </span>
        <span class="meta-item">${job.experience}</span>
        <span class="meta-item">${job.type}</span>
      </div>
      <p class="job-card-desc">${job.description}</p>
      <div class="job-card-footer">
        <span class="job-salary">${job.salary}</span>
        <div style="display:flex; gap: 8px;">
          <button class="btn btn-secondary btn-sm" onclick="openJobDetails('${job.id}')">Details</button>
          ${isApplied 
            ? `<button class="btn btn-success btn-sm" disabled>Applied ✓</button>` 
            : `<button class="btn btn-primary btn-sm" onclick="openApplyModal('${job.id}')">Apply</button>`
          }
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function openJobDetails(jobId) {
  const job = JOBS_DATA.find(j => j.id === jobId);
  if (!job) return;

  document.getElementById("drawerLogo").style.backgroundColor = job.logoColor;
  document.getElementById("drawerLogo").innerText = job.logoText;
  document.getElementById("drawerTitle").innerText = job.title;
  document.getElementById("drawerCompany").innerText = job.company;
  document.getElementById("drawerLoc").innerText = job.location;
  document.getElementById("drawerExp").innerText = job.experience;
  document.getElementById("drawerSalary").innerText = job.salary;
  document.getElementById("drawerDesc").innerText = job.description;

  const reqsUl = document.getElementById("drawerReqs");
  reqsUl.innerHTML = "";
  job.requirements.forEach(req => {
    const li = document.createElement("li");
    li.innerText = req;
    reqsUl.appendChild(li);
  });

  const applyBtn = document.getElementById("drawerApplyBtn");
  const isApplied = State.appliedJobs.some(a => a.jobId === job.id);
  if (isApplied) {
    applyBtn.innerText = "Applied ✓";
    applyBtn.className = "btn btn-success";
    applyBtn.disabled = true;
  } else {
    applyBtn.innerText = "Apply Now";
    applyBtn.className = "btn btn-primary";
    applyBtn.disabled = false;
    applyBtn.onclick = () => {
      closeJobDrawer();
      openApplyModal(job.id);
    };
  }

  document.getElementById("drawerOverlay").classList.add("active");
  document.getElementById("jobDetailDrawer").classList.add("active");
}

function closeJobDrawer() {
  document.getElementById("drawerOverlay").classList.remove("active");
  document.getElementById("jobDetailDrawer").classList.remove("active");
}

function openApplyModal(jobId) {
  const job = JOBS_DATA.find(j => j.id === jobId);
  if (!job) return;

  document.getElementById("modalTitle").innerText = `Apply for ${job.title}`;
  document.getElementById("applyName").value = State.userProfile.name;
  document.getElementById("applyEmail").value = "candidate@technicaljobs.com";
  document.getElementById("applyCover").value = "";
  document.getElementById("fileNameSim").innerText = "Select pdf/doc file (Simulated)";
  
  const modalOverlay = document.getElementById("applyModalOverlay");
  modalOverlay.classList.add("active");

  const form = document.getElementById("applyJobForm");
  form.onsubmit = () => {
    // Save application
    const app = {
      id: "app-" + Date.now(),
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      logoColor: job.logoColor,
      logoText: job.logoText,
      name: document.getElementById("applyName").value,
      email: document.getElementById("applyEmail").value,
      cover: document.getElementById("applyCover").value,
      resumeName: document.getElementById("fileDummy").files[0]?.name || "resume_profile.pdf",
      status: "applied",
      date: new Date().toLocaleDateString()
    };
    
    State.appliedJobs.push(app);
    saveState();
    
    modalOverlay.classList.remove("active");
    renderJobs();
    renderApplicationTracker();
    
    // Toast simulation
    alert(`Successfully applied to ${job.title} at ${job.company}!`);
  };
}

function renderApplicationTracker() {
  const columns = ["applied", "review", "interview", "offered"];
  
  columns.forEach(stage => {
    const list = document.getElementById(`list-${stage}`);
    list.innerHTML = "";
    
    const stageApps = State.appliedJobs.filter(a => a.status === stage);
    document.getElementById(`count-${stage}`).innerText = stageApps.length;
    
    stageApps.forEach(app => {
      const card = document.createElement("div");
      card.className = "app-tracker-card";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <div class="app-tracker-title">${app.jobTitle}</div>
            <div class="app-tracker-comp">${app.company}</div>
          </div>
          <!-- Recruiter state changer for interactivity -->
          <select class="filter-select btn-sm" style="padding:2px 4px; font-size:0.7rem; min-width:auto;" onchange="changeAppStatus('${app.id}', this.value)">
            <option value="applied" ${app.status === 'applied' ? 'selected' : ''}>Applied</option>
            <option value="review" ${app.status === 'review' ? 'selected' : ''}>Review</option>
            <option value="interview" ${app.status === 'interview' ? 'selected' : ''}>Interview</option>
            <option value="offered" ${app.status === 'offered' ? 'selected' : ''}>Offered</option>
          </select>
        </div>
        <div style="display:flex; justify-content:space-between; margin-top:8px; font-size:0.75rem; color:var(--text-muted);">
          <span>CV: ${app.resumeName}</span>
          <span>${app.date}</span>
        </div>
      `;
      list.appendChild(card);
    });
  });
}

window.changeAppStatus = function(appId, newStatus) {
  const app = State.appliedJobs.find(a => a.id === appId);
  if (app) {
    app.status = newStatus;
    saveState();
    renderApplicationTracker();
  }
};

// ----------------------------------------------------
// 3. PREPARATION HUB VIEW RENDERS
// ----------------------------------------------------
function renderPrepTabs() {
  const tabsContainer = document.getElementById("prepHeaderTabs");
  tabsContainer.innerHTML = "";
  
  Object.keys(PREPARATION_DATA).forEach(key => {
    const data = PREPARATION_DATA[key];
    const btn = document.createElement("button");
    btn.className = `prep-tab-btn ${State.activeTopic === key ? 'active' : ''}`;
    btn.style.setProperty("--color-primary", data.color);
    btn.innerText = data.title.split(" ")[0]; // Get first word like 'Angular'
    btn.onclick = () => {
      State.activeTopic = key;
      State.activePrepSection = "notes-0"; // reset active sidebar section to first notes
      renderPrepTabs();
      renderPrepSidebar();
      renderPrepContent();
    };
    tabsContainer.appendChild(btn);
  });
}

function renderPrepSidebar() {
  const list = document.getElementById("prepSectionsList");
  list.innerHTML = "";
  
  const topicData = PREPARATION_DATA[State.activeTopic];
  
  // Section Headers for Notes
  const notesHeader = document.createElement("div");
  notesHeader.style = "font-size:0.8rem; font-weight:700; text-transform:uppercase; color:var(--text-muted); margin-top:12px; margin-bottom:8px;";
  notesHeader.innerText = "Study Notes";
  list.appendChild(notesHeader);

  topicData.notes.forEach((note, index) => {
    const key = `notes-${index}`;
    const item = document.createElement("div");
    item.className = `prep-side-item ${State.activePrepSection === key ? 'active' : ''}`;
    item.innerHTML = `
      <span class="prep-side-title">${note.title}</span>
      <span class="prep-side-meta">Reading Notes</span>
    `;
    item.onclick = () => {
      State.activePrepSection = key;
      renderPrepSidebar();
      renderPrepContent();
    };
    list.appendChild(item);
  });

  // Section Headers for Problems
  const probHeader = document.createElement("div");
  probHeader.style = "font-size:0.8rem; font-weight:700; text-transform:uppercase; color:var(--text-muted); margin-top:24px; margin-bottom:8px;";
  probHeader.innerText = "Practice Problems";
  list.appendChild(probHeader);

  topicData.problems.forEach((prob, index) => {
    const key = `problems-${index}`;
    const isSolved = State.solvedProblems.includes(prob.id);
    const item = document.createElement("div");
    item.className = `prep-side-item ${State.activePrepSection === key ? 'active' : ''}`;
    item.innerHTML = `
      <span class="prep-side-title">${prob.title}</span>
      <span class="prep-side-meta" style="color: ${isSolved ? 'var(--color-success)' : 'var(--text-secondary)'}">
        ${isSolved ? 'Solved ✓' : prob.difficulty}
      </span>
    `;
    item.onclick = () => {
      State.activePrepSection = key;
      renderPrepSidebar();
      renderPrepContent();
    };
    list.appendChild(item);
  });
}

function renderPrepContent() {
  const container = document.getElementById("prepMainContent");
  container.innerHTML = "";
  
  const topicData = PREPARATION_DATA[State.activeTopic];
  const [type, indexStr] = State.activePrepSection.split("-");
  const index = parseInt(indexStr, 10);
  
  if (type === "notes") {
    const note = topicData.notes[index];
    if (!note) return;
    
    container.innerHTML = `
      <h2 style="margin-bottom:16px;">${note.title}</h2>
      <div class="md-content">${parseMarkdown(note.content)}</div>
    `;
  } else {
    // Practice Problem view
    const problem = topicData.problems[index];
    if (!problem) return;
    
    const isSolved = State.solvedProblems.includes(problem.id);
    
    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <h2>Practice: ${problem.title}</h2>
        <span class="tag-difficulty ${problem.difficulty.toLowerCase()}">${problem.difficulty}</span>
      </div>
      <div class="split-editor">
        <div class="editor-problem-statement">
          <p style="color: var(--text-secondary); line-height: 1.6;">${problem.description}</p>
          ${isSolved ? `<div style="background-color:rgba(16,185,129,0.1); border:1px solid var(--color-success); border-radius:8px; padding:12px; font-weight:600; color:var(--color-success); text-align:center;">You have successfully solved this problem! ✓</div>` : ''}
        </div>
        <div class="code-editor-container">
          <div class="editor-header">
            <span class="editor-lang">JavaScript (ES6)</span>
            <span style="font-size:0.75rem; color:var(--text-muted)">Write your solution below</span>
          </div>
          <textarea id="codeTextArea" class="code-textarea" spellcheck="false">${problem.initialCode}</textarea>
          <div class="editor-actions">
            <button class="btn btn-secondary btn-sm" id="btnRunCode">Run Tests</button>
          </div>
          <div class="console-output" id="consoleOutput">Console output will appear here after running...</div>
        </div>
      </div>
    `;
    
    document.getElementById("btnRunCode").onclick = () => runPracticeTests(problem);
  }
}

async function runPracticeTests(problem) {
  const consoleOut = document.getElementById("consoleOutput");
  consoleOut.innerText = "Running tests...\n";
  consoleOut.style.color = "var(--text-secondary)";
  
  const userCode = document.getElementById("codeTextArea").value;
  let allPassed = true;
  
  try {
    for (let i = 0; i < problem.testCases.length; i++) {
      const tc = problem.testCases[i];
      consoleOut.innerText += `Test Case ${i+1}: Input: ${tc.input}\n`;
      
      // Setup compilation sandbox inside client
      const testRunner = new Function(`
        ${userCode}
        return (async () => {
          ${tc.run}
        })();
      `);
      
      const res = await testRunner();
      if (res === true) {
        consoleOut.innerText += `-> SUCCESS\n`;
      } else {
        consoleOut.innerText += `-> FAILED (Test case did not return expected value)\n`;
        allPassed = false;
      }
    }
    
    if (allPassed) {
      consoleOut.innerText += `\nALL TESTS PASSED! 🎉`;
      consoleOut.style.color = "var(--color-success)";
      
      if (!State.solvedProblems.includes(problem.id)) {
        State.solvedProblems.push(problem.id);
        saveState();
        renderPrepSidebar();
      }
    } else {
      consoleOut.innerText += `\nSome test cases failed. Please inspect your code logic.`;
      consoleOut.style.color = "var(--color-danger)";
    }
  } catch(err) {
    consoleOut.innerText += `\nRUNTIME ERROR: ${err.message}`;
    consoleOut.style.color = "var(--color-danger)";
  }
}

// ----------------------------------------------------
// 4. COMPANIES GUIDE RENDERS
// ----------------------------------------------------
function renderCompanies() {
  document.getElementById("companiesGrid").style.display = "grid";
  document.getElementById("singleCompanyView").style.display = "none";
  
  const grid = document.getElementById("companiesGrid");
  grid.innerHTML = "";
  
  COMPANIES_DATA.forEach(comp => {
    const card = document.createElement("div");
    card.className = "card company-card";
    card.onclick = () => {
      State.activeCompany = comp.name;
      showCompanyDetail(comp.name);
    };
    card.innerHTML = `
      <div class="company-logo" style="background-color: ${comp.logoColor}">${comp.logoText}</div>
      <h3 class="company-name">${comp.name}</h3>
      <p class="company-tagline">${comp.tagline}</p>
    `;
    grid.appendChild(card);
  });
}

function showCompanyDetail(companyName) {
  const comp = COMPANIES_DATA.find(c => c.name === companyName);
  if (!comp) return;

  document.getElementById("companiesGrid").style.display = "none";
  document.getElementById("singleCompanyView").style.display = "block";

  document.getElementById("compViewLogo").style.backgroundColor = comp.logoColor;
  document.getElementById("compViewLogo").innerText = comp.logoText;
  document.getElementById("compViewName").innerText = comp.name;
  document.getElementById("compViewTagline").innerText = comp.tagline;

  // Render pattern table
  const tbody = document.getElementById("compViewPatternTable");
  tbody.innerHTML = "";
  comp.pattern.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${p.section}</strong></td>
      <td>${p.duration}</td>
      <td>${p.questions}</td>
    `;
    tbody.appendChild(tr);
  });

  // Render syllabus list
  const syllabusUl = document.getElementById("compViewSyllabusList");
  syllabusUl.innerHTML = "";
  comp.syllabus.forEach(s => {
    const li = document.createElement("li");
    li.innerText = s;
    syllabusUl.appendChild(li);
  });

  // Render eligibility
  const eligDiv = document.getElementById("compViewEligibility");
  eligDiv.innerHTML = `
    <div><strong>Degrees Permitted:</strong> ${comp.eligibility.degree}</div>
    <div><strong>Academic Cutoff:</strong> ${comp.eligibility.cgpa}</div>
    <div><strong>Backlog Criteria:</strong> ${comp.eligibility.backlogs}</div>
  `;

  // Render Strategy
  document.getElementById("compViewStrategy").innerText = comp.strategy;
}

// ----------------------------------------------------
// 5. DSA PREP SHEET RENDERS
// ----------------------------------------------------
function renderDsaSheet() {
  const container = document.getElementById("dsaSheetTopicsContainer");
  container.innerHTML = "";

  DSA_SHEET_DATA.forEach(topic => {
    const section = document.createElement("div");
    section.className = "dsa-topic-section";
    
    const solvedCount = topic.problems.filter(p => State.dsaProgress.includes(p.id)).length;
    const totalCount = topic.problems.length;
    
    section.innerHTML = `
      <div class="dsa-topic-title">
        <span>${topic.topic}</span>
        <span style="font-size:0.9rem; color:var(--text-secondary); font-weight:normal;">${solvedCount}/${totalCount} Completed</span>
      </div>
      <table class="dsa-table">
        <tbody>
          <!-- problems row loaded dynamic -->
        </tbody>
      </table>
    `;
    
    const tbody = section.querySelector("tbody");
    
    topic.problems.forEach(prob => {
      const isChecked = State.dsaProgress.includes(prob.id);
      const tr = document.createElement("tr");
      if (isChecked) tr.className = "row-checked";
      
      tr.innerHTML = `
        <td class="col-checkbox">
          <input type="checkbox" class="dsa-checkbox" ${isChecked ? 'checked' : ''} onchange="toggleDsaProblem('${prob.id}', this.checked)">
        </td>
        <td>
          <span class="dsa-prob-title">${prob.title}</span>
        </td>
        <td class="col-difficulty">
          <span class="tag-difficulty ${prob.difficulty.toLowerCase()}">${prob.difficulty}</span>
        </td>
        <td class="col-actions">
          ${prob.leetcode ? `
            <a href="${prob.leetcode}" target="_blank" class="link-icon-btn" title="LeetCode Link">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          ` : ''}
          <a href="${prob.link}" target="_blank" class="link-icon-btn" title="GeeksForGeeks Link">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
          </a>
        </td>
      `;
      tbody.appendChild(tr);
    });

    container.appendChild(section);
  });
}

window.toggleDsaProblem = function(probId, isChecked) {
  if (isChecked) {
    if (!State.dsaProgress.includes(probId)) {
      State.dsaProgress.push(probId);
    }
  } else {
    State.dsaProgress = State.dsaProgress.filter(id => id !== probId);
  }
  saveState();
  renderDsaSheet();
};

// ----------------------------------------------------
// EVENT LISTENERS & SETUP
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  updateGlobalStats();
  
  // Router hash listener
  window.addEventListener("hashchange", handleRoute);
  
  // Sidebar item manual click handler (if hashes are clicked)
  document.querySelectorAll(".sidebar-menu .menu-item").forEach(item => {
    item.addEventListener("click", () => {
      // Clear company view target when navigating out
      if (item.getAttribute("data-target") !== "companies") {
        State.activeCompany = null;
      }
    });
  });

  // Init Route
  handleRoute();

  // Close job details drawer handlers
  document.getElementById("drawerCloseBtn").onclick = closeJobDrawer;
  document.getElementById("drawerOverlay").onclick = closeJobDrawer;

  // Apply Modal handlers
  document.getElementById("applyCancelBtn").onclick = () => {
    document.getElementById("applyModalOverlay").classList.remove("active");
  };

  // Profile Save handler
  document.getElementById("saveResumeBtn").onclick = () => {
    State.userProfile.name = document.getElementById("resumeName").value;
    State.userProfile.skills = document.getElementById("resumeSkills").value;
    saveState();
    alert("Profile and resume info updated successfully!");
  };

  // Back to company list handler
  document.getElementById("backToCompaniesList").onclick = () => {
    State.activeCompany = null;
    renderCompanies();
  };

  // Job filtering listeners
  document.getElementById("jobSearchInput").oninput = (e) => {
    activeJobFilter.search = e.target.value;
    renderJobs();
  };
  document.getElementById("filterType").onchange = (e) => {
    activeJobFilter.type = e.target.value;
    renderJobs();
  };
  document.getElementById("filterLocation").onchange = (e) => {
    activeJobFilter.location = e.target.value;
    renderJobs();
  };
  document.getElementById("filterExp").onchange = (e) => {
    activeJobFilter.exp = e.target.value;
    renderJobs();
  };

  // Global search input in header
  document.getElementById("globalSearchInput").onkeydown = (e) => {
    if (e.key === "Enter") {
      const q = e.target.value.toLowerCase();
      // Simple routing matching
      if (q.includes("job") || q.includes("hire") || q.includes("opening")) {
        window.location.hash = "#jobs";
        activeJobFilter.search = q;
        document.getElementById("jobSearchInput").value = q;
        renderJobs();
      } else if (q.includes("dsa") || q.includes("sheet") || q.includes("array") || q.includes("string") || q.includes("tree")) {
        window.location.hash = "#dsa-sheet";
      } else if (q.includes("google") || q.includes("tcs") || q.includes("amazon") || q.includes("company") || q.includes("microsoft")) {
        window.location.hash = "#companies";
        // Show Google or Amazon if matched
        if (q.includes("google")) {
          State.activeCompany = "Google";
          showCompanyDetail("Google");
        } else if (q.includes("amazon")) {
          State.activeCompany = "Amazon";
          showCompanyDetail("Amazon");
        } else if (q.includes("tcs")) {
          State.activeCompany = "TCS (NQT - Ninja & Digital)";
          showCompanyDetail("TCS (NQT - Ninja & Digital)");
        }
      } else {
        // Go to prep
        window.location.hash = "#preparation";
      }
    }
  };

  // Light / Dark Theme Toggle
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  
  // Load initial theme from localStorage
  const savedTheme = localStorage.getItem("cf_theme") || "dark";
  if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    updateThemeIcon("light");
  }

  themeToggleBtn.onclick = () => {
    if (document.body.classList.contains("light-theme")) {
      document.body.classList.remove("light-theme");
      localStorage.setItem("cf_theme", "dark");
      updateThemeIcon("dark");
    } else {
      document.body.classList.add("light-theme");
      localStorage.setItem("cf_theme", "light");
      updateThemeIcon("light");
    }
  };

  function updateThemeIcon(theme) {
    if (theme === "light") {
      // Show Sun icon
      themeIcon.innerHTML = `
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="1" x2="12" y2="3" />
        <line x1="12" y1="21" x2="12" y2="23" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="1" y1="12" x2="3" y2="12" />
        <line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
      `;
    } else {
      // Show Moon icon
      themeIcon.innerHTML = `
        <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
      `;
    }
  }
});
