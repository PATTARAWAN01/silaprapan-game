/**
 * app.js - ตัวจัดการระบบหลัก (ล็อกอินด้วยเลขประจำตัวแยกปีการศึกษา, Pre/Post Test 7:30, 3 ด่าน, หมดเวลา/หัวใจหมดพัก 10 วิแล้วเล่นต่อจุดเดิม, โหมดทบทวนยึดสถิติครั้งแรก)
 */

const gameState = {
  currentScreen: "login",
  student: null,
  stageTimer: null,
  stageTimerRemaining: 0,
  stageTimerElementId: "gameTimerDisplay",
  restTimer: null,
  restTimerRemaining: 0,
  activeStageNum: null,
  activeStageReviewMode: false,
  dashboardRoomFilter: "ALL",
  dashboardMode: null // "school" หรือ "guest" (ตั้งอัตโนมัติตามประเภทผู้ใช้งาน)
};

document.addEventListener("DOMContentLoaded", async () => {
  renderKnowledgeHubTabs();

  // โหลดปีการศึกษาที่เปิดใช้งานจาก Firebase / LocalStorage
  const settings = await fetchSystemSettings();
  updateActiveYearUI(settings.activeAcademicYear);

  // ตรวจสอบ Session ที่ล็อกอินค้างไว้ (รองรับทั้งนักเรียนและบุคคลทั่วไป)
  const saved = getCurrentSessionLocal();
  if (saved && saved.studentId) {
    if (saved.userType === "guest" || isGuestId(saved.studentId)) {
      const latestGuest = await fetchGuestById(saved.studentId);
      gameState.student = normalizeStudentRecord(latestGuest || saved, "GUEST");
      saveCurrentSessionLocal(gameState.student);
      routeAfterLogin(gameState.student);
      return;
    }
    if (String(saved.academicYear) === String(settings.activeAcademicYear)) {
      const latest = await fetchStudentProgress(settings.activeAcademicYear, saved.studentId);
      gameState.student = normalizeStudentRecord(latest || saved, settings.activeAcademicYear);
      saveCurrentSessionLocal(gameState.student);
      routeAfterLogin(gameState.student);
      return;
    }
  }
  switchScreen("login");
});

function updateActiveYearUI(year) {
  const y = String(year || getActiveAcademicYear());
  const navBadge = document.getElementById("navActiveYearBadge");
  const loginBadge = document.getElementById("loginActiveYearText");
  if (navBadge) navBadge.textContent = y;
  if (loginBadge) loginBadge.textContent = y;
}

function normalizeStudentRecord(raw, year) {
  const isGuest = raw.userType === "guest" || isGuestId(raw.studentId) || year === "GUEST";
  return {
    userType: isGuest ? "guest" : "student",
    academicYear: isGuest ? "GUEST" : String(raw.academicYear || year || getActiveAcademicYear()),
    studentId: isGuest ? String(raw.studentId).trim().toUpperCase() : String(raw.studentId).trim(),
    seatNo: isGuest ? "-" : (raw.seatNo || "-"),
    prefix: raw.prefix || "",
    fullName: raw.fullName || "",
    grade: isGuest ? "บุคคลทั่วไป" : (raw.grade || "ม.5"),
    room: isGuest ? "-" : String(raw.room ?? "1"),
    preTest: raw.preTest || { completed: false, score: 0, total: 15, answers: [], completedAt: null },
    postTest: raw.postTest || { completed: false, score: 0, total: 15, answers: [], completedAt: null },
    hearts: raw.hearts !== undefined ? raw.hearts : 10,
    score: raw.score || 0,
    penaltyCount: raw.penaltyCount || 0,
    timeoutCount: raw.timeoutCount || 0,
    currentStage: raw.currentStage || 1,
    tablets: Array.isArray(raw.tablets) && raw.tablets.length === 3 ? raw.tablets : [false, false, false],
    stageScores: {
      stage1: raw.stageScores?.stage1 || 0,
      stage2: raw.stageScores?.stage2 || 0,
      stage3: raw.stageScores?.stage3 || 0
    },
    stageProgress: raw.stageProgress || {
      stage1: { currentIndex: 0, score: 0 },
      stage2: { currentIndex: 0, score: 0 },
      stage3: { topic: null, verseType: null, draftText: "" }
    },
    stage3Submission: raw.stage3Submission || null,
    heartBonusAdded: Boolean(raw.heartBonusAdded),
    gameCompleted: Boolean(raw.gameCompleted),
    createdTime: raw.createdTime || new Date().toISOString(),
    lastUpdated: raw.lastUpdated || new Date().toISOString()
  };
}

function handleBrandClick() {
  if (!gameState.student) {
    switchScreen("login");
  } else {
    navigateWithGuard("knowledge");
  }
}

function navigateWithGuard(targetScreen) {
  const student = gameState.student;
  if (!student) {
    showToast("🔑 กรุณาเข้าสู่ระบบด้วยเลขประจำตัวนักเรียนก่อนครับ", "warning");
    switchScreen("login");
    return;
  }

  // บังคับทำแบบทดสอบก่อนเรียนให้จบก่อน
  if (!student.preTest?.completed) {
    showToast("📝 กรุณาทำแบบทดสอบก่อนเรียน (7 นาที 30 วินาที) ให้เสร็จสิ้นก่อนเข้าสู่บทเรียนครับ", "warning");
    if (gameState.currentScreen !== "test") {
      startPrePostTest("pre");
    }
    return;
  }

  // หากส่งด่านที่ 3 แล้วแต่ยังไม่ทำแบบทดสอบหลังเรียน ให้บังคับทำหลังเรียนก่อน
  if (student.stage3Submission?.submitted && !student.postTest?.completed) {
    showToast("🎓 กรุณาทำแบบทดสอบหลังเรียน (7 นาที 30 วินาที) ให้เสร็จสิ้นก่อนครับ", "warning");
    if (gameState.currentScreen !== "test") {
      startPrePostTest("post");
    }
    return;
  }

  if (gameState.currentScreen === "test" && typeof testIsActive !== "undefined" && testIsActive) {
    showToast("⏳ กำลังทำแบบทดสอบอยู่ กรุณาทำแบบทดสอบให้เสร็จสิ้นก่อนครับ", "warning");
    return;
  }

  stopStageTimer();
  switchScreen(targetScreen);
}

function switchScreen(screenName) {
  gameState.currentScreen = screenName;

  const screens = ["loginScreen", "testScreen", "knowledgeScreen", "gameScreen", "dashboardScreen", "adminScreen", "restScreen"];
  screens.forEach(s => {
    const el = document.getElementById(s);
    if (el) el.classList.add("hidden");
  });

  const target = document.getElementById(screenName + "Screen");
  if (target) target.classList.remove("hidden");

  updateNavHeaderUI();

  if (screenName === "game") {
    renderStageSelectionHub();
  } else if (screenName === "dashboard") {
    renderDashboard();
  } else if (screenName === "admin") {
    stopStageTimer();
    initAdminPanel();
  }
}

function updateNavHeaderUI() {
  const student = gameState.student;
  const navUser = document.getElementById("navUserStats");
  if (student && student.studentId) {
    if (navUser) {
      const isGuest = student.userType === "guest" || isGuestId(student.studentId);
      const subTag = isGuest
        ? `<button type="button" onclick="copyTextToClipboard('${student.studentId}')" title="คลิกเพื่อคัดลอกรหัสเข้าใช้งาน" class="ml-1 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full font-mono text-[10px] font-extrabold cursor-pointer">🌍 ${student.studentId} <i class="fas fa-copy ml-0.5"></i></button>`
        : `<span class="text-[10px] text-gray-500 font-semibold">(${student.grade}/${student.room})</span>`;

      navUser.classList.remove("hidden");
      navUser.innerHTML = `
        <div class="flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200/90 shadow-sm text-xs font-semibold">
          <span class="text-slate-800 flex items-center flex-wrap gap-1">
            <i class="fas fa-user-circle text-indigo-600"></i>${student.prefix}${student.fullName}
            ${subTag}
          </span>
          <span class="text-rose-500 font-bold"><i class="fas fa-heart"></i> ${student.hearts ?? 10}</span>
          <span class="text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full font-bold"><i class="fas fa-coins text-amber-500 mr-1"></i>${(student.score || 0).toLocaleString()}</span>
          <button
            onclick="handleStudentLogout()"
            title="ออกจากระบบ"
            class="ml-0.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 px-2 py-0.5 rounded-full transition-all cursor-pointer border border-slate-200 hover:border-rose-200">
            <i class="fas fa-sign-out-alt"></i> ออก
          </button>
        </div>
      `;
    }
  } else {
    if (navUser) navUser.classList.add("hidden");
  }

  updateTabletBadgesUI();
}

function updateTabletBadgesUI() {
  const tablets = gameState.student?.tablets || [false, false, false];
  const container = document.getElementById("navTabletBadges");
  if (!container) return;

  const names = ["ผังฉันทลักษณ์", "เรียงร้อยบทร้อยกรอง", "จารึกคำประพันธ์"];
  const colors = ["emerald", "indigo", "purple"];

  container.innerHTML = tablets.map((has, idx) => `
    <div 
      title="ศิลาชิ้นที่ ${idx + 1}: ${names[idx]}" 
      class="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold transition-all shadow-md ${has ? `bg-${colors[idx]}-500 text-white ring-2 ring-amber-300 scale-105` : "bg-gray-200 text-gray-400 opacity-50"}">
      <i class="fas ${has ? "fa-gem animate-pulse" : "fa-lock"}"></i>
    </div>
  `).join("");
}

// =========================================================================
// ระบบเข้าสู่ระบบ (รับทั้งเลขประจำตัวนักเรียน และรหัสบุคคลทั่วไป Gxxxxx) + ลงทะเบียนบุคคลทั่วไป
// =========================================================================

function switchLoginTab(tab) {
  const loginForm = document.getElementById("studentLoginForm");
  const guestForm = document.getElementById("guestRegisterForm");
  const btnLogin = document.getElementById("tabBtnLogin");
  const btnGuest = document.getElementById("tabBtnGuest");
  const errLogin = document.getElementById("loginErrorMsg");
  const errGuest = document.getElementById("guestErrorMsg");

  if (errLogin) errLogin.classList.add("hidden");
  if (errGuest) errGuest.classList.add("hidden");

  if (tab === "guest") {
    if (loginForm) loginForm.classList.add("hidden");
    if (guestForm) guestForm.classList.remove("hidden");
    if (btnGuest) btnGuest.className = "py-2.5 px-3 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5";
    if (btnLogin) btnLogin.className = "py-2.5 px-3 rounded-xl text-xs font-bold text-slate-600 hover:text-indigo-700 hover:bg-white/80 transition-all cursor-pointer flex items-center justify-center gap-1.5";
  } else {
    if (guestForm) guestForm.classList.add("hidden");
    if (loginForm) loginForm.classList.remove("hidden");
    if (btnLogin) btnLogin.className = "py-2.5 px-3 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5";
    if (btnGuest) btnGuest.className = "py-2.5 px-3 rounded-xl text-xs font-bold text-slate-600 hover:text-indigo-700 hover:bg-white/80 transition-all cursor-pointer flex items-center justify-center gap-1.5";
  }
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`📋 คัดลอกรหัส "${text}" เรียบร้อยแล้ว!`, "success");
    }).catch(() => {
      fallbackCopyText(text);
    });
  } else {
    fallbackCopyText(text);
  }
}

function fallbackCopyText(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(`📋 คัดลอกรหัส "${text}" เรียบร้อยแล้ว!`, "success");
  } catch (e) {
    showToast(`รหัสของคุณคือ: ${text}`, "info");
  }
  document.body.removeChild(ta);
}

async function handleStudentLoginSubmit(e) {
  e.preventDefault();
  const inputEl = document.getElementById("loginStudentId");
  const errEl = document.getElementById("loginErrorMsg");
  const btnEl = document.getElementById("loginSubmitBtn");
  const rawInput = (inputEl ? inputEl.value : "").trim().toUpperCase();

  if (errEl) {
    errEl.classList.add("hidden");
    errEl.textContent = "";
  }

  const isGuestCode = isGuestId(rawInput);
  const isStudentNum = /^\d{4,6}$/.test(rawInput);

  if (!isGuestCode && !isStudentNum) {
    if (errEl) {
      errEl.textContent = "⚠️ กรุณากรอกเลขประจำตัวนักเรียน 5 หลัก (เช่น 12830) หรือรหัสบุคคลทั่วไป (เช่น G48291)";
      errEl.classList.remove("hidden");
    }
    return;
  }

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = `<i class="fas fa-spinner fa-spin"></i> กำลังตรวจสอบข้อมูล...`;
  }

  try {
    // กรณีที่ 1: รหัสบุคคลทั่วไป (Gxxxxx)
    if (isGuestCode) {
      const existingGuest = await fetchGuestById(rawInput);
      if (!existingGuest) {
        if (errEl) {
          errEl.textContent = `❌ ไม่พบรหัสบุคคลทั่วไป "${rawInput}" ในระบบ กรุณาตรวจสอบตัวอักษรและตัวเลข หรือกดแถบ "บุคคลทั่วไป (ลงทะเบียน)" เพื่อรับรหัสใหม่`;
          errEl.classList.remove("hidden");
        }
        return;
      }

      const guestObj = normalizeStudentRecord(existingGuest, "GUEST");
      gameState.student = guestObj;
      await saveStudentData(guestObj);
      logAccessEvent("LOGIN", guestObj, { action: "บุคคลทั่วไปเข้าสู่ระบบต่อเนื่อง" });

      showToast(`🎉 ยินดีต้อนรับกลับมา ${guestObj.prefix}${guestObj.fullName} (รหัส ${guestObj.studentId})`, "success");
      routeAfterLogin(guestObj);
      return;
    }

    // กรณีที่ 2: นักเรียนในโรงเรียน (เลขประจำตัว 5 หลัก)
    const settings = await fetchSystemSettings();
    const activeYear = settings.activeAcademicYear || "2569";
    updateActiveYearUI(activeYear);

    const rosterEntry = await findStudentInRoster(activeYear, rawInput);
    if (!rosterEntry) {
      if (errEl) {
        errEl.textContent = `❌ ไม่พบเลขประจำตัว "${rawInput}" ในรายชื่อนักเรียนปีการศึกษา ${activeYear} (หากไม่ใช่คนในโรงเรียน สามารถกดลงทะเบียนบุคคลทั่วไปด้านล่างได้เลย)`;
        errEl.classList.remove("hidden");
      }
      return;
    }

    const existingProgress = await fetchStudentProgress(activeYear, rawInput);
    const studentObj = normalizeStudentRecord({
      ...(existingProgress || {}),
      userType: "student",
      academicYear: activeYear,
      studentId: rosterEntry.studentId,
      seatNo: rosterEntry.seatNo,
      prefix: rosterEntry.prefix,
      fullName: rosterEntry.fullName,
      grade: rosterEntry.grade,
      room: rosterEntry.room
    }, activeYear);

    gameState.student = studentObj;
    await saveStudentData(studentObj);
    logAccessEvent("LOGIN", studentObj, {
      action: existingProgress ? "เข้าสู่ระบบต่อเนื่อง" : "เข้าสู่ระบบครั้งแรก",
      academicYear: activeYear
    });

    showToast(`🎉 ยินดีต้อนรับ ${studentObj.prefix}${studentObj.fullName} (ชั้น ${studentObj.grade}/${studentObj.room})`, "success");
    routeAfterLogin(studentObj);
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = `เข้าสู่ระบบ <i class="fas fa-sign-in-alt"></i>`;
    }
  }
}

async function handleGuestRegisterSubmit(e) {
  e.preventDefault();
  const prefixEl = document.getElementById("guestPrefix");
  const nameEl = document.getElementById("guestFullName");
  const errEl = document.getElementById("guestErrorMsg");
  const btnEl = document.getElementById("guestRegisterBtn");

  const prefix = prefixEl ? prefixEl.value : "";
  const fullName = (nameEl ? nameEl.value : "").replace(/\s+/g, " ").trim();

  if (errEl) {
    errEl.classList.add("hidden");
    errEl.textContent = "";
  }

  if (fullName.length < 2) {
    if (errEl) {
      errEl.textContent = "⚠️ กรุณากรอกชื่อ-นามสกุลให้ถูกต้องครับ";
      errEl.classList.remove("hidden");
    }
    return;
  }

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = `<i class="fas fa-spinner fa-spin"></i> กำลังสร้างรหัสประจำตัว...`;
  }

  try {
    const guestCode = await generateUniqueGuestCode();
    const guestObj = normalizeStudentRecord({
      userType: "guest",
      academicYear: "GUEST",
      studentId: guestCode,
      seatNo: "-",
      prefix,
      fullName,
      grade: "บุคคลทั่วไป",
      room: "-"
    }, "GUEST");

    gameState.student = guestObj;
    await saveStudentData(guestObj);
    logAccessEvent("GUEST_REGISTER", guestObj, { action: "ลงทะเบียนบุคคลทั่วไปใหม่", guestCode });

    if (nameEl) nameEl.value = "";
    updateNavHeaderUI();
    showGuestCodeCreatedModal(guestObj);
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = `ลงทะเบียนและสร้างรหัสเข้าใช้งาน <i class="fas fa-key"></i>`;
    }
  }
}

function showGuestCodeCreatedModal(guestObj) {
  const existing = document.getElementById("guestCodeCreatedModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "guestCodeCreatedModal";
  modal.className = "fixed inset-0 bg-slate-900/70 backdrop-blur-md z-50 flex items-center justify-center p-4";
  modal.innerHTML = `
    <div class="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full text-center shadow-2xl border-4 border-indigo-400 animate-scale-up">
      <div class="w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-3xl mx-auto mb-3 shadow-md">
        🔑
      </div>
      <span class="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">✅ ลงทะเบียนบุคคลทั่วไปสำเร็จ</span>
      <h3 class="text-2xl font-black text-indigo-950 mt-2 mb-1">รหัสประจำตัวของคุณคือ</h3>
      <p class="text-xs text-gray-500 mb-4">${guestObj.prefix}${guestObj.fullName}</p>

      <div class="bg-indigo-50 border-2 border-indigo-300 rounded-2xl p-5 mb-4">
        <div class="font-mono text-4xl font-black tracking-widest text-indigo-900 select-all mb-3">${guestObj.studentId}</div>
        <button
          type="button"
          onclick="copyTextToClipboard('${guestObj.studentId}')"
          class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5">
          <i class="fas fa-copy"></i> คัดลอกรหัสนี้เก็บไว้
        </button>
      </div>

      <p class="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 mb-5 font-bold">
        บันทึกรหัส <span class="font-mono">${guestObj.studentId}</span> ไว้ใช้เข้าสู่ระบบในครั้งถัดไป
      </p>

      <button
        type="button"
        onclick="document.getElementById('guestCodeCreatedModal').remove(); routeAfterLogin(gameState.student);"
        class="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all active:scale-95 text-base cursor-pointer">
        เริ่มทำแบบทดสอบก่อนเรียน <i class="fas fa-arrow-right ml-1"></i>
      </button>
    </div>
  `;
  document.body.appendChild(modal);
}

function routeAfterLogin(student) {
  if (!student.preTest?.completed) {
    startPrePostTest("pre");
  } else if (student.stage3Submission?.submitted && !student.postTest?.completed) {
    startPrePostTest("post");
  } else {
    switchScreen("knowledge");
  }
}

function handleStudentLogout() {
  if (gameState.currentScreen === "test" && typeof testIsActive !== "undefined" && testIsActive) {
    if (!confirm("⚠️ คุณกำลังทำแบบทดสอบอยู่ หากออกจากระบบตอนนี้ข้อสอบรอบนี้จะยังไม่ถูกส่ง แน่ใจหรือไม่ครับ?")) {
      return;
    }
    testIsActive = false;
  }
  stopStageTimer();
  if (gameState.restTimer) clearInterval(gameState.restTimer);
  gameState.student = null;
  gameState.dashboardMode = null;
  saveCurrentSessionLocal(null);
  const inputEl = document.getElementById("loginStudentId");
  if (inputEl) inputEl.value = "";
  switchLoginTab("login");
  showToast("👋 ออกจากระบบเรียบร้อยแล้ว", "info");
  switchScreen("login");
}

// =========================================================================
// แผนที่ด่านทั้ง 3 ด่าน + โหมดเล่นทบทวน (ยึดสถิติครั้งแรก)
// =========================================================================

function renderStageSelectionHub() {
  stopStageTimer();
  const student = gameState.student;
  if (!student) {
    switchScreen("login");
    return;
  }

  if (!student.preTest?.completed) {
    startPrePostTest("pre");
    return;
  }

  if (student.stage3Submission?.submitted && !student.postTest?.completed) {
    startPrePostTest("post");
    return;
  }

  const stage = student.currentStage || 1;
  const stageScores = student.stageScores || {};
  const tablets = student.tablets || [false, false, false];
  const completedCount = tablets.filter(Boolean).length;
  const progressPercent = Math.min(100, Math.round((completedCount / 3) * 100));

  const hubContainer = document.getElementById("stageSelectionHub");
  if (!hubContainer) return;

  hubContainer.innerHTML = `
    <div class="max-w-5xl mx-auto space-y-6 py-2">
      <!-- Modern Hero Banner -->
      <div class="glass-card rounded-3xl overflow-hidden">
        <div class="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-400"></div>
        <div class="p-6 md:p-8">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
            <div>
              <span class="text-xs font-bold text-indigo-600 block mb-1">
                ${student.userType === "guest" ? `บุคคลทั่วไป • รหัส ${student.studentId}` : `ปีการศึกษา ${student.academicYear}`}
              </span>
              <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">
                ด่านการเรียนรู้ (3 ด่าน)
              </h2>
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              <div
                ${student.postTest?.completed ? `onclick="openTestAnswerReviewModal('pre')" title="คลิกเพื่อดูเฉลยก่อนเรียน"` : ""}
                class="bg-indigo-50/80 px-4 py-2 rounded-2xl border border-indigo-200/80 text-center ${student.postTest?.completed ? "cursor-pointer hover:bg-indigo-100/80 hover:border-indigo-400 transition-all" : ""}">
                <span class="text-[11px] text-indigo-600 font-semibold block">ก่อนเรียน</span>
                <span class="text-lg font-extrabold text-indigo-950 font-mono">${student.preTest?.score ?? 0}/15</span>
              </div>
              <div
                ${student.postTest?.completed ? `onclick="openTestAnswerReviewModal('post')" title="คลิกเพื่อดูเฉลยหลังเรียน"` : ""}
                class="bg-emerald-50/80 px-4 py-2 rounded-2xl border border-emerald-200/80 text-center ${student.postTest?.completed ? "cursor-pointer hover:bg-emerald-100/80 hover:border-emerald-400 transition-all" : ""}">
                <span class="text-[11px] text-emerald-700 font-semibold block">หลังเรียน</span>
                <span class="text-lg font-extrabold text-emerald-950 font-mono">${student.postTest?.completed ? `${student.postTest.score}/15` : "-"}</span>
              </div>
              <div class="bg-amber-50/80 px-4 py-2 rounded-2xl border border-amber-200/80 text-center">
                <span class="text-[11px] text-amber-700 font-semibold block">ความคืบหน้า</span>
                <span class="text-lg font-extrabold text-amber-600 font-mono">${progressPercent}%</span>
              </div>
            </div>
          </div>

          <div class="w-full bg-slate-100 h-3 rounded-full p-0.5 border border-slate-200/80 mb-2.5 overflow-hidden">
            <div 
              class="bg-gradient-to-r from-indigo-600 via-violet-500 to-amber-400 h-full rounded-full transition-all duration-700" 
              style="width: ${progressPercent}%"></div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="text-xs text-slate-500">
              ผ่านแล้ว <strong class="text-indigo-900 font-bold">${completedCount}/3 ด่าน</strong> • ด่านที่ผ่านแล้วเข้าเล่นทบทวนได้ (เก็บสถิติครั้งแรก)
            </p>

            ${student.postTest?.completed ? `
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onclick="openTestAnswerReviewModal('pre')"
                  class="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-all cursor-pointer flex items-center gap-1.5">
                  <i class="fas fa-clipboard-list"></i> ดูเฉลยก่อนเรียน
                </button>
                <button
                  type="button"
                  onclick="openTestAnswerReviewModal('post')"
                  class="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-all cursor-pointer flex items-center gap-1.5">
                  <i class="fas fa-check-double"></i> ดูเฉลยหลังเรียน
                </button>
              </div>
            ` : ""}
          </div>
        </div>
      </div>

      <!-- 3 Modern Stage Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <!-- CARD 1 -->
        <div 
          onclick="playSpecificStage(1)"
          class="group glass-card rounded-3xl overflow-hidden transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between ${stage >= 1 ? "hover:border-indigo-300" : "opacity-55"}">
          <div>
            <div class="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-400"></div>
            <div class="p-6">
              <div class="flex justify-between items-start mb-4">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-lg flex items-center justify-center shadow-md shadow-emerald-500/25">
                  1
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-bold border ${tablets[0] ? "bg-emerald-50 text-emerald-700 border-emerald-200" : stage === 1 ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-slate-100 text-slate-400 border-slate-200"}">
                  ${tablets[0] ? "ผ่านแล้ว" : stage === 1 ? "กำลังทำ" : "ล็อก"}
                </span>
              </div>

              <h3 class="text-lg font-extrabold text-slate-900 mb-1 group-hover:text-emerald-700 transition-colors">
                ด่านที่ 1: ผังฉันทลักษณ์
              </h3>
              <p class="text-xs text-slate-500">
                โยงเส้นสัมผัสบังคับ 4 ข้อ
              </p>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex justify-between items-center text-xs font-bold">
            <span class="text-slate-700"><i class="fas fa-coins text-amber-500 mr-1"></i>${(stageScores.stage1 || 0).toLocaleString()}</span>
            <span class="bg-emerald-600 group-hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 font-bold">
              ${tablets[0] ? 'ทบทวน <i class="fas fa-redo"></i>' : 'เข้าเล่น <i class="fas fa-arrow-right"></i>'}
            </span>
          </div>
        </div>

        <!-- CARD 2 -->
        <div 
          onclick="playSpecificStage(2)"
          class="group glass-card rounded-3xl overflow-hidden transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between ${stage >= 2 ? "hover:border-indigo-300" : "opacity-55"}">
          <div>
            <div class="h-1.5 w-full bg-gradient-to-r from-indigo-500 to-blue-500"></div>
            <div class="p-6">
              <div class="flex justify-between items-start mb-4">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white font-extrabold text-lg flex items-center justify-center shadow-md shadow-indigo-500/25">
                  2
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-bold border ${tablets[1] ? "bg-emerald-50 text-emerald-700 border-emerald-200" : stage === 2 ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-slate-100 text-slate-400 border-slate-200"}">
                  ${tablets[1] ? "ผ่านแล้ว" : stage === 2 ? "กำลังทำ" : "ล็อก"}
                </span>
              </div>

              <h3 class="text-lg font-extrabold text-slate-900 mb-1 group-hover:text-indigo-700 transition-colors">
                ด่านที่ 2: เรียงร้อยคำประพันธ์
              </h3>
              <p class="text-xs text-slate-500">
                เรียงลำดับวรรคคำประพันธ์ 4 ข้อ
              </p>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex justify-between items-center text-xs font-bold">
            <span class="text-slate-700"><i class="fas fa-coins text-amber-500 mr-1"></i>${(stageScores.stage2 || 0).toLocaleString()}</span>
            <span class="bg-indigo-600 group-hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 font-bold">
              ${tablets[1] ? 'ทบทวน <i class="fas fa-redo"></i>' : 'เข้าเล่น <i class="fas fa-arrow-right"></i>'}
            </span>
          </div>
        </div>

        <!-- CARD 3 -->
        <div 
          onclick="playSpecificStage(3)"
          class="group glass-card rounded-3xl overflow-hidden transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between ${stage >= 3 ? "hover:border-violet-300" : "opacity-55"}">
          <div>
            <div class="h-1.5 w-full bg-gradient-to-r from-violet-600 to-amber-400"></div>
            <div class="p-6">
              <div class="flex justify-between items-start mb-4">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 text-white font-extrabold text-lg flex items-center justify-center shadow-md shadow-violet-500/25">
                  3
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-bold border ${tablets[2] ? "bg-emerald-50 text-emerald-700 border-emerald-200" : stage === 3 ? "bg-violet-50 text-violet-700 border-violet-200" : "bg-slate-100 text-slate-400 border-slate-200"}">
                  ${tablets[2] ? "ส่งแล้ว" : stage === 3 ? "ด่านสุดท้าย" : "ล็อก"}
                </span>
              </div>

              <h3 class="text-lg font-extrabold text-slate-900 mb-1 group-hover:text-violet-700 transition-colors">
                ด่านที่ 3: แต่งคำประพันธ์
              </h3>
              <p class="text-xs text-slate-500">
                สุ่มโจทย์แต่งคำประพันธ์ (เต็ม 1,200 คะแนน)
              </p>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex justify-between items-center text-xs font-bold">
            <span class="text-slate-700"><i class="fas fa-coins text-amber-500 mr-1"></i>${student.stage3Submission?.graded ? (stageScores.stage3 || 0).toLocaleString() : (student.stage3Submission?.submitted ? "รอครูตรวจ" : "0")}</span>
            <span class="bg-gradient-to-r from-violet-600 to-indigo-600 group-hover:from-violet-700 group-hover:to-indigo-700 text-white px-3.5 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 font-bold">
              ${tablets[2] ? 'ดูงาน / ฝึกเพิ่ม <i class="fas fa-redo"></i>' : 'เข้าเล่น <i class="fas fa-arrow-right"></i>'}
            </span>
          </div>
        </div>

      </div>
    </div>
  `;

  const mainHub = document.getElementById("stageSelectionHub");
  if (mainHub) mainHub.classList.remove("hidden");

  const stageBar = document.getElementById("gameTopStatusBar");
  if (stageBar) stageBar.classList.add("hidden");

  [1, 2, 3].forEach(i => {
    const el = document.getElementById(`stage${i}Container`);
    if (el) el.classList.add("hidden");
  });
}

function playSpecificStage(stageNum, options = {}) {
  const student = gameState.student;
  if (!student) return;

  const { forceReviewPlay = false, forceReadOnly = false, resume = false } = options;

  if (!resume && stageNum > (student.currentStage || 1) && !student.tablets?.[stageNum - 1]) {
    showToast(`🔒 ด่านที่ ${stageNum} ยังไม่ปลดล็อก กรุณาทำภารกิจด่านที่ ${student.currentStage} ให้สำเร็จก่อนครับ`, "warning");
    return;
  }

  // ถ้าผ่านด่านนี้ไปแล้ว และไม่ได้ระบุโหมดโดยตรง -> เปิด Modal ให้เลือกระหว่าง "เล่นทบทวนซ้ำ" หรือ "ดูเฉลย"
  if (!resume && !forceReviewPlay && !forceReadOnly && student.tablets?.[stageNum - 1]) {
    showStageReviewModal(stageNum);
    return;
  }

  const stageTitles = [
    "ด่านที่ 1: ผังผูกพันฉันทลักษณ์ (ลากเส้น SVG 4 ข้อ)",
    "ด่านที่ 2: เรียงร้อยบทร้อยกรอง (จัดเรียง 4 ข้อ)",
    "ด่านที่ 3: จารึกคำประพันธ์ลงผลึก (แต่งคำประพันธ์ส่งครูตรวจ)"
  ];

  const hub = document.getElementById("stageSelectionHub");
  if (hub) hub.classList.add("hidden");

  const stageBar = document.getElementById("gameTopStatusBar");
  if (stageBar) stageBar.classList.remove("hidden");

  const titleEl = document.getElementById("gameStageTitle");
  if (titleEl) {
    if (forceReadOnly) {
      titleEl.textContent = `👁️ โหมดดูเฉลย ด่านที่ ${stageNum}`;
    } else if (forceReviewPlay) {
      titleEl.textContent = `🔄 โหมดเล่นทบทวน — ${stageTitles[stageNum - 1]}`;
    } else {
      titleEl.textContent = stageTitles[stageNum - 1];
    }
  }

  [1, 2, 3].forEach(i => {
    const el = document.getElementById(`stage${i}Container`);
    if (el) el.classList.add("hidden");
  });

  const currentEl = document.getElementById(`stage${stageNum}Container`);
  if (currentEl) currentEl.classList.remove("hidden");

  if (forceReadOnly) {
    stopStageTimer();
    if (stageNum === 1) {
      stage1IsReviewMode = false;
      stage1CurrentIndex = 0;
      renderStage1Task(true);
    } else if (stageNum === 2) {
      stage2IsReviewMode = false;
      stage2CurrentIndex = 0;
      renderStage2Task(true);
    } else if (stageNum === 3) {
      stage3IsReviewMode = false;
      renderStage3Screen(true);
    }
    return;
  }

  const initOpts = { resume, reviewMode: forceReviewPlay };
  if (stageNum === 1) initStage1(initOpts);
  else if (stageNum === 2) initStage2(initOpts);
  else if (stageNum === 3) initStage3(initOpts);
}

function showStageReviewModal(stageNum) {
  const student = gameState.student;
  const stageScores = student.stageScores || {};
  const earnedScore = stageScores[`stage${stageNum}`] || 0;

  const names = ["ศิลาแห่งฉันทลักษณ์", "ศิลาแห่งร้อยกรอง", "ศิลาแห่งมหาผลึก"];
  const stageTitles = [
    "ด่านที่ 1: ผังผูกพันฉันทลักษณ์",
    "ด่านที่ 2: เรียงร้อยบทร้อยกรอง",
    "ด่านที่ 3: จารึกคำประพันธ์ลงผลึก"
  ];

  const existing = document.getElementById("stageReviewModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "stageReviewModal";
  modal.className = "fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4";

  modal.innerHTML = `
    <div class="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full text-center shadow-2xl border-4 border-amber-400 animate-scale-up">
      <div class="w-20 h-20 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-4xl mx-auto mb-3 shadow-md">
        🏆
      </div>
      
      <span class="bg-emerald-100 text-emerald-800 font-extrabold px-4 py-1 rounded-full text-xs inline-block mb-2">
        ✅ ผ่านภารกิจแล้ว (บันทึกสถิติครั้งแรกเรียบร้อย)
      </span>
      <h3 class="text-2xl font-black text-amber-950 mb-1">${stageTitles[stageNum - 1]}</h3>
      <p class="text-xs text-gray-500 mb-4">ศิลาประจำด่าน: <strong class="text-amber-700">${names[stageNum - 1]} (ชิ้นที่ ${stageNum}/3)</strong></p>

      <div class="bg-amber-50 p-4 rounded-2xl border border-amber-200 mb-6">
        <span class="text-xs text-amber-800 font-bold block mb-1">สถิติคะแนนครั้งแรกจากด่านนี้:</span>
        <span class="text-3xl font-black text-amber-600 font-mono">
          ${stageNum === 3 && !student.stage3Submission?.graded ? "รอคุณครูตรวจ" : `+${earnedScore.toLocaleString()} คะแนน`}
        </span>
        <p class="text-[11px] text-gray-500 mt-2">
          คุณสามารถเข้ามาเล่นซ้ำเพื่อทบทวนความรู้ได้ไม่จำกัด โดยระบบจะคงสถิติการเล่นจบครั้งแรกของคุณไว้ไม่เปลี่ยนแปลง
        </p>
      </div>

      <div class="space-y-2.5">
        <button 
          onclick="document.getElementById('stageReviewModal').remove(); playSpecificStage(${stageNum}, { forceReviewPlay: true });" 
          class="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-extrabold py-3.5 rounded-xl shadow-md transition-all text-sm cursor-pointer flex items-center justify-center gap-2">
          <i class="fas fa-redo-alt"></i> ${stageNum === 3 ? "ฝึกแต่งคำประพันธ์เพิ่มเติม (โหมดทบทวน)" : "เล่นด่านนี้ซ้ำเพื่อทบทวน (โหมดฝึกซ้อม)"}
        </button>
        <button 
          onclick="document.getElementById('stageReviewModal').remove(); playSpecificStage(${stageNum}, { forceReadOnly: true });" 
          class="w-full bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-extrabold py-3 rounded-xl transition-all text-sm cursor-pointer flex items-center justify-center gap-2">
          <i class="fas fa-eye"></i> ${stageNum === 3 ? "ดูบทประพันธ์ที่ส่งคุณครูไว้" : "ดูเฉลยคำตอบที่ถูกต้อง"}
        </button>
        <button 
          onclick="document.getElementById('stageReviewModal').remove();" 
          class="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl transition-all text-xs cursor-pointer">
          ปิดหน้าต่าง
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

// =========================================================================
// ระบบหัวใจ, คะแนน, และหน้าพัก 10 วินาที (หมดเวลา/หัวใจหมด -> กลับมาเล่นต่อจุดเดิมทันที!)
// =========================================================================

function decrementHeart(stageNum = null) {
  if (!gameState.student) return false;

  gameState.student.hearts = Math.max(0, (gameState.student.hearts ?? 10) - 1);
  saveStudentData(gameState.student);
  updateNavHeaderUI();

  if (gameState.student.hearts <= 0) {
    const resumeStage = stageNum || gameState.activeStageNum || 1;
    showCenteredResultPopup(
      "💔 หัวใจของคุณหมดลงแล้ว!",
      "หัวใจหมด 0 ดวง! หัก 500 คะแนน ระบบจะพาไปพักทบทวน 10 วินาที แล้วกลับมาเริ่มต่อจากจุดเดิมพร้อมหัวใจเต็ม 10 ดวงครับ",
      "error",
      () => {
        startCooldownAndResume({
          reason: "hearts",
          stageNum: resumeStage,
          reviewMode: false,
          seconds: 10,
          penaltyPoints: 500
        });
      }
    );
    return true;
  }
  return false;
}

function triggerStageTimeoutCooldown(stageNum, isReviewMode = false) {
  startCooldownAndResume({
    reason: "timeout",
    stageNum,
    reviewMode: isReviewMode,
    seconds: 10,
    penaltyPoints: isReviewMode ? 0 : 200
  });
}

function startCooldownAndResume({ reason, stageNum, reviewMode = false, seconds = 10, penaltyPoints = 200 }) {
  stopStageTimer();
  switchScreen("rest");

  const iconEl = document.getElementById("restScreenIcon");
  const titleEl = document.getElementById("restScreenTitle");
  const msgEl = document.getElementById("restScreenMessage");
  const restText = document.getElementById("restTimerText");

  if (reason === "timeout") {
    if (iconEl) iconEl.textContent = "⏰";
    if (titleEl) titleEl.textContent = `หมดเวลาทำภารกิจด่านที่ ${stageNum}!`;
    if (msgEl) {
      msgEl.innerHTML = reviewMode
        ? `หมดเวลารอบฝึกซ้อมแล้ว กรุณารอพักทบทวน <span class="font-bold text-red-600">${seconds} วินาที</span> แล้วระบบจะพากลับไปเล่นต่อจากจุดเดิมทันที`
        : `หมดเวลาทำภารกิจ ระบบหักคะแนน <span class="font-bold text-red-600">-${penaltyPoints} คะแนน</span> กรุณารอจนครบ <span class="font-bold text-red-600">${seconds} วินาที</span> แล้วระบบจะพากลับไปเล่นต่อตรงจุดเดิมที่หมดเวลาทันที!`;
    }
    if (!reviewMode && gameState.student) {
      deductScore(penaltyPoints);
      gameState.student.timeoutCount = (gameState.student.timeoutCount || 0) + 1;
      saveStudentData(gameState.student);
      logAccessEvent("TIMEOUT_WAIT", gameState.student, { stage: stageNum, penalty: penaltyPoints });
    }
  } else {
    if (iconEl) iconEl.textContent = "💔";
    if (titleEl) titleEl.textContent = "หัวใจของคุณหมดลงแล้ว!";
    if (msgEl) {
      msgEl.innerHTML = `หัวใจเหลือ 0 ดวง ระบบหักคะแนน <span class="font-bold text-red-600">-${penaltyPoints} คะแนน</span> กรุณารอพักทบทวน <span class="font-bold text-red-600">${seconds} วินาที</span> เพื่อรับหัวใจคืน 10 ดวง แล้วกลับมาเล่นต่อตรงจุดเดิมทันที!`;
    }
    if (!reviewMode && gameState.student) {
      deductScore(penaltyPoints);
      gameState.student.penaltyCount = (gameState.student.penaltyCount || 0) + 1;
      saveStudentData(gameState.student);
    }
  }

  gameState.restTimerRemaining = seconds;
  if (restText) restText.textContent = seconds;

  if (gameState.restTimer) clearInterval(gameState.restTimer);

  gameState.restTimer = setInterval(() => {
    gameState.restTimerRemaining--;
    if (restText) restText.textContent = Math.max(0, gameState.restTimerRemaining);

    if (gameState.restTimerRemaining <= 0) {
      clearInterval(gameState.restTimer);
      gameState.restTimer = null;

      if (reason === "hearts" && gameState.student) {
        gameState.student.hearts = 10;
        saveStudentData(gameState.student);
        updateNavHeaderUI();
      }

      // กลับมาเล่นต่อตรงจุดเดิมของด่านนั้นทันที!
      showCenteredResultPopup(
        reason === "hearts" ? "💖 หัวใจเต็ม 10 ดวงแล้ว!" : "⚡ ครบเวลารอพักแล้ว!",
        `ระบบพากลับเข้าสู่ด่านที่ ${stageNum} ณ จุดเดิมที่ค้างไว้ พร้อมเริ่มต้นนับเวลาใหม่ครับ`,
        "success",
        () => {
          // แสดง gameScreen แล้วเปิดด่านเดิมต่อจากจุดเดิมทันที
          gameState.currentScreen = "game";
          ["loginScreen", "testScreen", "knowledgeScreen", "dashboardScreen", "adminScreen", "restScreen"].forEach(s => {
            const el = document.getElementById(s);
            if (el) el.classList.add("hidden");
          });
          const gameEl = document.getElementById("gameScreen");
          if (gameEl) gameEl.classList.remove("hidden");
          updateNavHeaderUI();
          playSpecificStage(stageNum, { resume: true, forceReviewPlay: reviewMode });
        }
      );
    }
  }, 1000);
}

function addScore(points) {
  if (!gameState.student) return;
  gameState.student.score = (gameState.student.score || 0) + points;
  saveStudentData(gameState.student);
  updateNavHeaderUI();
}

function deductScore(points) {
  if (!gameState.student) return;
  gameState.student.score = Math.max(0, (gameState.student.score || 0) - points);
  saveStudentData(gameState.student);
  updateNavHeaderUI();
}

function startStageTimer(seconds, onTimeout, elementId = "gameTimerDisplay") {
  stopStageTimer();
  gameState.stageTimerRemaining = seconds;
  gameState.stageTimerElementId = elementId;
  updateTimerUI();

  gameState.stageTimer = setInterval(() => {
    gameState.stageTimerRemaining--;
    updateTimerUI();

    if (gameState.stageTimerRemaining <= 0) {
      stopStageTimer();
      if (onTimeout) onTimeout();
    }
  }, 1000);
}

function stopStageTimer() {
  if (gameState.stageTimer) {
    clearInterval(gameState.stageTimer);
    gameState.stageTimer = null;
  }
}

function updateTimerUI() {
  const el = document.getElementById(gameState.stageTimerElementId || "gameTimerDisplay");
  if (!el) return;

  const remaining = Math.max(0, gameState.stageTimerRemaining);
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  el.textContent = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  if (remaining <= 60) {
    el.className = "font-mono text-red-600 font-extrabold animate-pulse text-lg";
  } else {
    el.className = "font-mono text-amber-950 font-extrabold text-lg";
  }
}

function openKnowledgePopup(isFreeReview = false) {
  const modalTitle = document.getElementById("knowledgeModalTitle");

  if (!isFreeReview) {
    const currentScore = gameState.student?.score || 0;
    if (currentScore < 100) {
      showCenteredResultPopup(
        "⚠️ คะแนนไม่เพียงพอ!",
        "คุณต้องมีคะแนนสะสมอย่างน้อย 100 คะแนน เพื่อใช้ตัวช่วยเปิดคลังความรู้ (ปัจจุบันคุณมี " + currentScore + " คะแนน)",
        "warning"
      );
      return;
    }
    deductScore(100);
    showToast("💡 เปิดคลังความรู้ (-100 คะแนน)", "warning");
    if (modalTitle) {
      modalTitle.innerHTML = `<i class="fas fa-lightbulb text-amber-500 text-xl"></i> คลังความรู้ทบทวนในเกม (หัก -100 คะแนน)`;
    }
  } else {
    if (modalTitle) {
      modalTitle.innerHTML = `<i class="fas fa-lightbulb text-amber-500 text-xl"></i> คลังความรู้ทบทวน (โหมดทบทวนฟรี)`;
    }
  }

  renderKnowledgeModalContent();

  const modal = document.getElementById("knowledgeModal");
  if (modal) modal.classList.remove("hidden");
}

function renderKnowledgeModalContent() {
  const bodyEl = document.getElementById("knowledgeModalBody");
  if (!bodyEl) return;

  bodyEl.innerHTML = KNOWLEDGE_DATA.map(k => `
    <div class="bg-amber-50/70 p-5 rounded-2xl border border-amber-200 shadow-sm">
      <h4 class="text-base font-extrabold text-amber-950 mb-2 flex items-center gap-2">
        <i class="fas ${k.icon} text-amber-600"></i> ${k.title}
      </h4>
      <div class="text-gray-800 leading-relaxed">${k.content}</div>
    </div>
  `).join("");
}

function closeKnowledgePopup() {
  const modal = document.getElementById("knowledgeModal");
  if (modal) modal.classList.add("hidden");
}

function renderKnowledgeHubTabs() {
  const tabsContainer = document.getElementById("knowledgeTabs");
  const contentContainer = document.getElementById("knowledgeContentDisplay");
  if (!tabsContainer || !contentContainer) return;

  tabsContainer.innerHTML = KNOWLEDGE_DATA.map((k, idx) => `
    <button 
      onclick="selectKnowledgeTab('${k.id}')" 
      id="kTab_${k.id}"
      class="px-4 py-3 rounded-xl font-bold text-xs md:text-sm transition-all text-left flex items-center gap-2 cursor-pointer ${idx === 0 ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20" : "bg-white text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200/80"}">
      <i class="fas ${k.icon}"></i> ${k.title}
    </button>
  `).join("");

  selectKnowledgeTab(KNOWLEDGE_DATA[0].id);
}

function selectKnowledgeTab(id) {
  KNOWLEDGE_DATA.forEach(k => {
    const tab = document.getElementById(`kTab_${k.id}`);
    if (!tab) return;
    if (k.id === id) {
      tab.className = "px-4 py-3 rounded-xl font-bold text-xs md:text-sm transition-all text-left flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 cursor-pointer";
    } else {
      tab.className = "px-4 py-3 rounded-xl font-bold text-xs md:text-sm transition-all text-left flex items-center gap-2 bg-white text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200/80 cursor-pointer";
    }
  });

  const selected = KNOWLEDGE_DATA.find(k => k.id === id);
  const display = document.getElementById("knowledgeContentDisplay");
  if (display && selected) {
    display.innerHTML = selected.content;
  }
}

// =========================================================================
// Dashboard แสดงสถิติก่อนเรียน-หลังเรียน + คะแนนเกม 3 ด่าน แยกตามปีการศึกษาและห้อง
// =========================================================================

async function renderDashboard() {
  const container = document.getElementById("dashboardContent");
  if (!container) return;

  const activeYear = getActiveAcademicYear();
  const current = gameState.student;
  const isCurrentGuest = current && (current.userType === "guest" || isGuestId(current.studentId));

  // ตั้งค่าแท็บเริ่มต้นให้ตรงกับประเภทผู้ใช้ที่ล็อกอินอยู่
  if (!gameState.dashboardMode) {
    gameState.dashboardMode = isCurrentGuest ? "guest" : "school";
  }

  const [students, guests] = await Promise.all([
    fetchAllStudentsByYear(activeYear),
    fetchAllGuests()
  ]);

  const showingGuests = gameState.dashboardMode === "guest";
  const rooms = Array.from(new Set(students.map(s => String(s.room || "1")))).sort((a, b) => Number(a) - Number(b));

  const filtered = showingGuests
    ? [...guests]
    : (gameState.dashboardRoomFilter === "ALL"
      ? [...students]
      : students.filter(s => String(s.room) === String(gameState.dashboardRoomFilter)));

  filtered.sort((a, b) => (b.score || 0) - (a.score || 0));

  const preScore = current?.preTest?.completed ? current.preTest.score : null;
  const postScore = current?.postTest?.completed ? current.postTest.score : null;
  const gain = preScore !== null && postScore !== null ? postScore - preScore : null;

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-6">
      ${current ? `
        <div class="bg-gradient-to-r ${isCurrentGuest ? "from-violet-600 via-indigo-600 to-blue-600" : "from-indigo-700 via-indigo-600 to-violet-600"} text-white rounded-3xl p-6 shadow-xl shadow-indigo-950/15 border border-indigo-400/40 flex flex-col lg:flex-row justify-between items-center gap-4">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl shadow-inner">
              ${isCurrentGuest ? "🌍" : "🧙‍♂️"}
            </div>
            <div>
              <span class="text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
                ${isCurrentGuest ? "บุคคลทั่วไป (External Guest)" : `ปีการศึกษา ${current.academicYear}`}
              </span>
              <h2 class="text-xl md:text-2xl font-extrabold mt-0.5">${current.prefix}${current.fullName}</h2>
              <p class="text-xs text-white/90 flex items-center flex-wrap gap-1.5 mt-0.5">
                ${isCurrentGuest
                  ? `รหัสเข้าใช้งาน: <span class="font-mono font-black bg-white/20 px-2 py-0.5 rounded">${current.studentId}</span> <button type="button" onclick="copyTextToClipboard('${current.studentId}')" class="bg-white/25 hover:bg-white/40 text-white px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer"><i class="fas fa-copy mr-0.5"></i>คัดลอกรหัส</button>`
                  : `เลขประจำตัว: <span class="font-mono font-bold">${current.studentId}</span> | ชั้น ${current.grade}/${current.room} เลขที่ ${current.seatNo || "-"}`}
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3 text-center">
            <div class="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/30">
              <span class="text-[11px] text-white/80 block">ก่อนเรียน</span>
              <span class="text-xl font-black text-white font-mono">${preScore !== null ? `${preScore}/15` : "-"}</span>
            </div>
            <div class="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/30">
              <span class="text-[11px] text-white/80 block">หลังเรียน</span>
              <span class="text-xl font-black text-white font-mono">${postScore !== null ? `${postScore}/15` : "รอทำ"}</span>
              ${gain !== null ? `<span class="text-[10px] text-emerald-200 block font-bold">${gain >= 0 ? "+" : ""}${gain} คะแนน</span>` : ""}
            </div>
            <div class="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/30">
              <span class="text-[11px] text-white/80 block">คะแนนเกม 3 ด่าน</span>
              <span class="text-xl font-black text-white font-mono">${(current.score || 0).toLocaleString()}</span>
            </div>
            ${postScore !== null ? `
              <button onclick="openPostTestAnswerReviewModal()" class="bg-white text-amber-900 hover:bg-amber-50 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md cursor-pointer">
                <i class="fas fa-eye mr-1"></i> ดูเฉลย 15 ข้อ
              </button>
            ` : ""}
          </div>
        </div>
      ` : ""}

      <div class="glass-card rounded-3xl p-6">
        <!-- Leaderboard Mode Switcher -->
        <div class="flex flex-wrap justify-between items-center gap-3 mb-5 pb-4 border-b border-slate-200/80">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              onclick="gameState.dashboardMode = 'school'; renderDashboard();"
              class="px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${!showingGuests ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20" : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200"}">
              <i class="fas fa-school"></i> นักเรียนในโรงเรียน ปี ${activeYear} (${students.length})
            </button>
            <button
              type="button"
              onclick="gameState.dashboardMode = 'guest'; renderDashboard();"
              class="px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${showingGuests ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20" : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200"}">
              <i class="fas fa-globe"></i> บุคคลทั่วไป (${guests.length})
            </button>
          </div>

          ${!showingGuests ? `
            <div class="flex items-center gap-2">
              <label class="text-xs font-bold text-slate-600">กรองห้องเรียน:</label>
              <select
                onchange="gameState.dashboardRoomFilter = this.value; renderDashboard();"
                class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold outline-none cursor-pointer focus:border-indigo-500">
                <option value="ALL" ${gameState.dashboardRoomFilter === "ALL" ? "selected" : ""}>ทุกห้อง (${students.length} คน)</option>
                ${rooms.map(r => `<option value="${r}" ${String(gameState.dashboardRoomFilter) === r ? "selected" : ""}>ห้อง ${r}</option>`).join("")}
              </select>
            </div>
          ` : `
            <span class="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200/80">
              <i class="fas fa-users mr-1"></i> ตารางอันดับบุคคลทั่วไป (ยึดสถิติครั้งแรก)
            </span>
          `}
        </div>

        <div class="overflow-x-auto rounded-2xl border border-slate-200/90">
          <table class="w-full text-sm text-left text-slate-700">
            <thead class="text-xs text-indigo-950 bg-indigo-50/90 uppercase font-bold">
              <tr>
                <th class="px-3 py-3 border-b text-center">อันดับ</th>
                <th class="px-3 py-3 border-b">ชื่อ-สกุล</th>
                <th class="px-3 py-3 border-b text-center">${showingGuests ? "รหัสประจำตัว" : "ห้อง"}</th>
                <th class="px-3 py-3 border-b text-center">ก่อนเรียน</th>
                <th class="px-3 py-3 border-b text-center">หลังเรียน</th>
                <th class="px-3 py-3 border-b text-center">ศิลา (3 ชิ้น)</th>
                <th class="px-3 py-3 border-b text-center">ด่าน 3 (แต่งกลอน)</th>
                <th class="px-3 py-3 border-b text-center">คะแนนเกมรวม</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-amber-100">
              ${filtered.length === 0 ? `
                <tr><td colspan="8" class="text-center py-6 text-gray-400">${showingGuests ? "ยังไม่มีข้อมูลบุคคลทั่วไป" : `ยังไม่มีข้อมูลคะแนนในปีการศึกษา ${activeYear}`}</td></tr>
              ` : filtered.map((s, idx) => {
                const rankBadge = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}`;
                const isCurrent = current && String(current.studentId).toUpperCase() === String(s.studentId).toUpperCase();
                const pre = s.preTest?.completed ? `${s.preTest.score}/15` : "-";
                const post = s.postTest?.completed ? `${s.postTest.score}/15` : "-";
                const tabs = Array.isArray(s.tablets) && s.tablets.length === 3 ? s.tablets : [false, false, false];

                return `
                  <tr class="${isCurrent ? (showingGuests ? "bg-indigo-100/70 font-bold border-l-4 border-l-indigo-600" : "bg-amber-100/80 font-bold border-l-4 border-l-amber-600") : "hover:bg-amber-50/50"}">
                    <td class="px-3 py-3 text-center text-base font-bold">${rankBadge}</td>
                    <td class="px-3 py-3 font-bold text-gray-900">${s.prefix || ""}${s.fullName || ""}</td>
                    <td class="px-3 py-3 text-center text-xs ${showingGuests ? "font-mono font-bold text-indigo-700" : ""}">${showingGuests ? s.studentId : `${s.grade || ""}/${s.room ?? ""}`}</td>
                    <td class="px-3 py-3 text-center font-mono text-xs font-bold text-indigo-700">${pre}</td>
                    <td class="px-3 py-3 text-center font-mono text-xs font-bold text-emerald-700">${post}</td>
                    <td class="px-3 py-3 text-center">
                      <div class="flex justify-center gap-1">
                        ${tabs.map((has, i) => `
                          <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${has ? "bg-amber-500 text-white" : "bg-gray-200 text-gray-400"}">
                            ${i + 1}
                          </span>
                        `).join("")}
                      </div>
                    </td>
                    <td class="px-3 py-3 text-center text-xs">
                      ${s.stage3Submission?.graded ? `<span class="text-emerald-600 font-bold">✅ ${s.stageScores?.stage3 || 0}</span>` :
                        s.stage3Submission?.submitted ? `<span class="text-purple-600 font-bold">⏳ รอตรวจ</span>` :
                        `<span class="text-gray-400">-</span>`}
                    </td>
                    <td class="px-3 py-3 text-center font-black text-amber-700 text-base font-mono">
                      ${(s.score || 0).toLocaleString()}
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// Popups & Toasts
// =========================================================================

function showCenteredResultPopup(title, message, type = "info", onClose = null) {
  const existing = document.getElementById("centeredResultPopupModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "centeredResultPopupModal";
  modal.className = "fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4";

  let iconHeader = "✨";
  let borderColor = "border-amber-400";
  let btnColor = "bg-amber-500 hover:bg-amber-600 text-white";

  if (type === "success") {
    iconHeader = "🎉";
    borderColor = "border-emerald-400";
    btnColor = "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white";
  } else if (type === "error") {
    iconHeader = "❌";
    borderColor = "border-red-400";
    btnColor = "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white";
  } else if (type === "warning") {
    iconHeader = "⚠️";
    borderColor = "border-amber-500";
    btnColor = "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white";
  }

  modal.innerHTML = `
    <div class="bg-white rounded-3xl p-6 md:p-8 max-w-sm md:max-w-md w-full text-center shadow-2xl border-4 ${borderColor} animate-scale-up">
      <div class="text-5xl mb-3">${iconHeader}</div>
      <h3 class="text-2xl font-black text-slate-900 mb-2">${title}</h3>
      <p class="text-sm font-medium text-gray-700 leading-relaxed mb-6">${message}</p>
      
      <button 
        id="resultPopupCloseBtn"
        class="w-full font-extrabold py-3.5 px-6 rounded-xl shadow-lg transition-all active:scale-95 text-base cursor-pointer ${btnColor}">
        ตกลง / ดำเนินการต่อ <i class="fas fa-check ml-1"></i>
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("resultPopupCloseBtn").onclick = () => {
    modal.remove();
    if (onClose) onClose();
  };
}

function showStageCompleteModal(stageNum, tabletName, scoreEarned, msg) {
  const existing = document.getElementById("stageCompleteModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "stageCompleteModal";
  modal.className = "fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4";
  modal.innerHTML = `
    <div class="bg-gradient-to-b from-amber-50 to-amber-100 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl border-4 border-amber-400 animate-scale-up">
      <div class="w-20 h-20 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center text-4xl mx-auto mb-4 shadow-lg animate-bounce">
        💎
      </div>
      <h3 class="text-2xl font-black text-amber-950 mb-1">ปลดล็อกชิ้นส่วนศิลาสำเร็จ!</h3>
      <p class="text-sm font-bold text-amber-700 mb-4">${tabletName}</p>

      <div class="bg-white p-4 rounded-2xl border border-amber-200 mb-6 shadow-inner">
        <p class="text-gray-700 text-sm leading-relaxed mb-2">${msg}</p>
        <span class="text-amber-600 font-extrabold text-lg block">+${scoreEarned.toLocaleString()} คะแนน</span>
      </div>

      <button 
        onclick="document.getElementById('stageCompleteModal').remove(); switchScreen('game');" 
        class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black py-4 rounded-xl shadow-xl transition-all active:scale-95 text-lg cursor-pointer">
        ไปยังแผนที่ภารกิจ <i class="fas fa-map-marked-alt ml-1"></i>
      </button>
    </div>
  `;
  document.body.appendChild(modal);
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  let bgClass = "bg-indigo-900 text-white border-indigo-500";
  if (type === "success") bgClass = "bg-emerald-700 text-white border-emerald-400";
  if (type === "error") bgClass = "bg-rose-700 text-white border-rose-400";
  if (type === "warning") bgClass = "bg-amber-600 text-white border-amber-300";

  toast.className = `p-4 rounded-2xl border-2 shadow-2xl text-sm font-bold flex items-center gap-3 transition-all duration-300 transform translate-y-4 opacity-0 ${bgClass}`;
  toast.innerHTML = `<span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove("translate-y-4", "opacity-0");
  }, 50);

  setTimeout(() => {
    toast.classList.add("opacity-0", "-translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
