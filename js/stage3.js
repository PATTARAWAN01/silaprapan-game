/**
 * stage3.js - ด่านที่ 3: แต่งคำประพันธ์ 2 บท (แบ่ง 2 ช่อง: ชื่อคำประพันธ์ + เนื้อหาคำประพันธ์)
 * กดส่งครั้งแรก -> เข้าแบบทดสอบหลังเรียน (7 นาที 30 วินาที) ทันที
 */

let stage3SelectedTopic = null;
let stage3SelectedVerseType = null;
let stage3HasSpun = false;
let stage3DraftTitle = "";
let stage3DraftText = "";
let stage3IsReviewMode = false;

function initStage3(options = {}) {
  const { resume = false, reviewMode = false } = options;
  stage3IsReviewMode = Boolean(reviewMode);
  const student = gameState.student;

  if (stage3IsReviewMode) {
    if (!resume) {
      stage3SelectedTopic = null;
      stage3SelectedVerseType = null;
      stage3HasSpun = false;
      stage3DraftTitle = "";
      stage3DraftText = "";
    }
  } else {
    const savedSub = student.stage3Submission;
    const savedProg = student.stageProgress?.stage3;
    if (savedSub && savedSub.topic) {
      stage3SelectedTopic = savedSub.topic;
      stage3SelectedVerseType = savedSub.verseType;
      stage3HasSpun = true;
      stage3DraftTitle = savedSub.submitted ? (savedSub.poemTitle || "") : (savedProg?.draftTitle || savedSub.poemTitle || "");
      stage3DraftText = savedSub.submitted ? (savedSub.poemText || "") : (savedProg?.draftText || savedSub.poemText || "");
    } else if (savedProg && savedProg.topic) {
      stage3SelectedTopic = savedProg.topic;
      stage3SelectedVerseType = savedProg.verseType;
      stage3HasSpun = true;
      stage3DraftTitle = savedProg.draftTitle || "";
      stage3DraftText = savedProg.draftText || "";
    } else {
      stage3SelectedTopic = null;
      stage3SelectedVerseType = null;
      stage3HasSpun = false;
      stage3DraftTitle = "";
      stage3DraftText = "";
    }
  }

  gameState.activeStageNum = 3;
  gameState.activeStageReviewMode = stage3IsReviewMode;

  const isOfficiallySubmitted = !stage3IsReviewMode && student.stage3Submission?.submitted;
  if (!isOfficiallySubmitted) {
    startStageTimer(720, () => {
      saveStage3Draft();
      triggerStageTimeoutCooldown(3, stage3IsReviewMode);
    });
  } else {
    stopStageTimer();
  }

  renderStage3Screen(false);
}

function saveStage3Draft() {
  const titleEl = document.getElementById("s3TitleInput");
  const textEl = document.getElementById("s3TextInput");
  if (titleEl) stage3DraftTitle = titleEl.value;
  if (textEl) stage3DraftText = textEl.value;

  if (!stage3IsReviewMode && gameState.student && !gameState.student.stage3Submission?.submitted) {
    if (!gameState.student.stageProgress) gameState.student.stageProgress = {};
    gameState.student.stageProgress.stage3 = {
      topic: stage3SelectedTopic,
      verseType: stage3SelectedVerseType,
      draftTitle: stage3DraftTitle,
      draftText: stage3DraftText
    };
    saveStudentData(gameState.student);
  }
}

function renderStage3Screen(isReadOnly = false) {
  const container = document.getElementById("stage3Container");
  if (!container) return;

  const student = gameState.student;
  const isSubmitted = !stage3IsReviewMode && (isReadOnly || Boolean(student.stage3Submission?.submitted));
  const displayTopic = isReadOnly ? (student.stage3Submission?.topic || "-") : stage3SelectedTopic;
  const displayVerse = isReadOnly ? (student.stage3Submission?.verseType || "-") : stage3SelectedVerseType;
  const displayTitle = isReadOnly ? (student.stage3Submission?.poemTitle || "") : stage3DraftTitle;
  const displayPoem = isReadOnly ? (student.stage3Submission?.poemText || "") : stage3DraftText;

  container.innerHTML = `
    <div class="glass-card rounded-3xl p-6 md:p-8 max-w-3xl mx-auto transition-all">
      ${stage3IsReviewMode ? `
        <div class="mb-4 px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-2">
          <i class="fas fa-redo-alt text-indigo-600"></i>
          <span>โหมดฝึกแต่งทบทวน — ไม่บันทึกทับงานที่ส่งครูแล้ว</span>
        </div>
      ` : ""}

      <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
        <span class="bg-violet-100 text-violet-900 font-bold px-3.5 py-1 rounded-full text-xs">
          ด่านที่ 3: แต่งคำประพันธ์
        </span>
        <span class="text-slate-700 font-bold text-xs md:text-sm">
          <i class="fas fa-award text-amber-500 mr-1"></i>คะแนนจากครู:
          <span id="s3ScoreText">${student.stage3Submission?.graded ? (student.stageScores?.stage3 || 0).toLocaleString() + " / 1,200" : "รอตรวจ (เต็ม 1,200)"}</span>
        </span>
      </div>

      <!-- คำสั่งตามที่ครูกำหนด -->
      <div class="bg-indigo-50/80 border border-indigo-200 rounded-2xl p-4 mb-6 text-xs md:text-sm text-indigo-950 leading-relaxed">
        <strong class="text-indigo-800">คำสั่ง :</strong>
        ให้นักเรียนแต่งคำประพันธ์ที่สุ่มได้ จำนวน 2 บท ตามหัวข้อที่สุ่มได้ โดยต้องใช้สัมผัสระหว่างวรรคและสัมผัสระหว่างบทให้ถูกต้องตามฉันทลักษณ์ พร้อมตั้งชื่อคำประพันธ์
      </div>

      <!-- Spinner Section -->
      <div class="bg-slate-50/80 rounded-2xl p-5 border border-slate-200 mb-6 text-center">
        <h4 class="text-xs font-bold text-slate-500 mb-3">โจทย์คำประพันธ์ที่สุ่มได้</h4>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span class="text-xs text-indigo-600 font-bold block mb-1"><i class="fas fa-bookmark mr-1"></i>หัวข้อ</span>
            <span id="s3TopicText" class="text-base font-extrabold text-slate-900">
              ${displayTopic || "--- ยังไม่ได้สุ่ม ---"}
            </span>
          </div>

          <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span class="text-xs text-violet-600 font-bold block mb-1"><i class="fas fa-feather-alt mr-1"></i>ประเภทคำประพันธ์</span>
            <span id="s3VerseTypeText" class="text-base font-extrabold text-slate-900">
              ${displayVerse || "--- ยังไม่ได้สุ่ม ---"}
            </span>
          </div>
        </div>

        ${!isSubmitted ? `
          <button 
            id="s3SpinBtn"
            type="button"
            onclick="spinStage3Prompt()" 
            class="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition-all inline-flex items-center justify-center gap-2 active:scale-95 cursor-pointer text-sm">
            <i class="fas fa-sync-alt"></i> ${stage3HasSpun ? "สุ่มโจทย์ใหม่" : "กดสุ่มโจทย์"}
          </button>
        ` : ""}
      </div>

      <!-- ช่องพิมพ์ตอบที่ 1: ชื่อคำประพันธ์ -->
      <div class="mb-4">
        <label class="block font-bold text-slate-800 text-sm mb-1.5">
          1. ชื่อคำประพันธ์ <span class="text-rose-500">*</span>
        </label>
        <input
          type="text"
          id="s3TitleInput"
          oninput="saveStage3Draft()"
          ${isSubmitted ? "disabled" : ""}
          value="${displayTitle.replace(/"/g, "&quot;")}"
          placeholder="พิมพ์ชื่อคำประพันธ์..."
          class="w-full p-3.5 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 font-bold text-slate-900 text-base transition-all outline-none ${isSubmitted ? "bg-slate-100 cursor-not-allowed" : "bg-white"}"
        />
      </div>

      <!-- ช่องพิมพ์ตอบที่ 2: พิมพ์แต่งคำประพันธ์ -->
      <div class="mb-6">
        <label class="block font-bold text-slate-800 text-sm mb-1.5">
          2. พิมพ์แต่งคำประพันธ์ (จำนวน 2 บท) <span class="text-rose-500">*</span>
        </label>
        <textarea 
          id="s3TextInput"
          rows="7"
          oninput="saveStage3Draft()"
          ${isSubmitted ? "disabled" : ""}
          placeholder="พิมพ์แต่งคำประพันธ์จำนวน 2 บท ตามหัวข้อและประเภทที่สุ่มได้..."
          class="w-full p-4 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 font-medium text-slate-800 transition-all text-base leading-relaxed resize-y outline-none ${isSubmitted ? "bg-slate-100 cursor-not-allowed" : "bg-white"}">${displayPoem}</textarea>
      </div>

      ${isSubmitted ? `
        <div class="p-4 bg-emerald-50 border border-emerald-200 rounded-xl mb-6 flex items-center gap-3 text-emerald-900">
          <i class="fas fa-check-circle text-2xl text-emerald-600"></i>
          <div>
            <strong class="block font-bold text-sm">ส่งคำประพันธ์แล้ว</strong>
            <span class="text-xs text-emerald-700">${student.stage3Submission?.graded ? "ตรวจแล้ว (" + (student.stageScores?.stage3 || 0) + "/1,200 คะแนน)" : "รอคุณครูตรวจให้คะแนน"}</span>
          </div>
        </div>
      ` : ""}

      <!-- Footer Buttons -->
      <div class="flex flex-wrap justify-between items-center gap-3 pt-2">
        ${!isSubmitted ? `
          <button 
            type="button"
            onclick="openKnowledgePopup(${stage3IsReviewMode})" 
            class="text-amber-900 hover:bg-amber-100 font-bold text-xs md:text-sm bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer">
            <i class="fas fa-lightbulb text-amber-500"></i> คลังความรู้ ${stage3IsReviewMode ? "(ฟรี)" : "(-100)"}
          </button>

          <button 
            type="button"
            onclick="submitStage3Composition()" 
            class="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold px-7 py-3 rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-95 cursor-pointer">
            ${stage3IsReviewMode ? "จบการฝึกแต่ง" : "ส่งคำประพันธ์และทำแบบทดสอบหลังเรียน"} <i class="fas fa-paper-plane"></i>
          </button>
        ` : `
          <button 
            type="button"
            onclick="renderStageSelectionHub()" 
            class="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer">
            กลับแผนที่ด่าน
          </button>
          ${!student.postTest?.completed ? `
            <button 
              type="button"
              onclick="startPrePostTest('post')" 
              class="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2">
              ทำแบบทดสอบหลังเรียน <i class="fas fa-graduation-cap"></i>
            </button>
          ` : `
            <button 
              type="button"
              onclick="switchScreen('dashboard')" 
              class="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2">
              ไปที่ Dashboard <i class="fas fa-trophy"></i>
            </button>
          `}
        `}
      </div>
    </div>
  `;
}

function spinStage3Prompt() {
  const spinBtn = document.getElementById("s3SpinBtn");
  if (spinBtn) {
    spinBtn.disabled = true;
    spinBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> กำลังสุ่ม...`;
  }

  setTimeout(() => {
    const randomTopic = STAGE3_TOPICS[Math.floor(Math.random() * STAGE3_TOPICS.length)];
    const randomVerse = STAGE3_VERSE_TYPES[Math.floor(Math.random() * STAGE3_VERSE_TYPES.length)];

    stage3SelectedTopic = randomTopic;
    stage3SelectedVerseType = randomVerse;
    stage3HasSpun = true;

    if (!stage3IsReviewMode && gameState.student) {
      if (!gameState.student.stage3Submission) gameState.student.stage3Submission = {};
      gameState.student.stage3Submission.topic = randomTopic;
      gameState.student.stage3Submission.verseType = randomVerse;
      gameState.student.stage3Submission.submitted = false;
      saveStage3Draft();
    }

    renderStage3Screen(false);
  }, 600);
}

function submitStage3Composition() {
  if (!stage3HasSpun) {
    showToast("กรุณากดสุ่มโจทย์ก่อนแต่งคำประพันธ์", "warning");
    return;
  }

  const titleEl = document.getElementById("s3TitleInput");
  const textEl = document.getElementById("s3TextInput");
  const poemTitle = titleEl ? titleEl.value.trim() : "";
  const poemText = textEl ? textEl.value.trim() : "";

  if (!poemTitle) {
    showToast("กรุณาพิมพ์ชื่อคำประพันธ์ในช่องที่ 1", "warning");
    if (titleEl) titleEl.focus();
    return;
  }

  if (!poemText) {
    showToast("กรุณาพิมพ์แต่งคำประพันธ์ในช่องที่ 2", "warning");
    if (textEl) textEl.focus();
    return;
  }

  if (stage3IsReviewMode) {
    stopStageTimer();
    showCenteredResultPopup(
      "จบการฝึกแต่งทบทวน",
      "ผลงานที่ส่งครูตรวจครั้งแรกยังคงเก็บไว้เหมือนเดิม",
      "success",
      () => {
        switchScreen("game");
      }
    );
    return;
  }

  gameState.student.stage3Submission = {
    topic: stage3SelectedTopic,
    verseType: stage3SelectedVerseType,
    poemTitle: poemTitle,
    poemText: poemText,
    submitted: true,
    submitTime: new Date().toISOString(),
    graded: false
  };

  if (!gameState.student.stageScores) gameState.student.stageScores = {};
  if (gameState.student.stageScores.stage3 === undefined) {
    gameState.student.stageScores.stage3 = 0;
  }

  if (!gameState.student.tablets) gameState.student.tablets = [false, false, false];
  gameState.student.tablets[2] = true;
  gameState.student.currentStage = 4;

  if (!gameState.student.heartBonusAdded) {
    const bonus = (gameState.student.hearts ?? 10) * 100;
    gameState.student.score = (gameState.student.score || 0) + bonus;
    gameState.student.heartBonusAdded = true;
    showToast(`โบนัสหัวใจเหลือ (${gameState.student.hearts ?? 10} x 100) +${bonus} คะแนน`, "success");
  }

  saveStudentData(gameState.student);
  logAccessEvent("STAGE_COMPLETE", gameState.student, {
    stage: 3,
    topic: stage3SelectedTopic,
    verseType: stage3SelectedVerseType,
    poemTitle
  });
  updateTabletBadgesUI();
  stopStageTimer();

  showCenteredResultPopup(
    "ส่งคำประพันธ์แล้ว",
    "ขั้นตอนสุดท้าย: ทำแบบทดสอบหลังเรียน 15 ข้อ (7 นาที 30 วินาที)",
    "success",
    () => {
      startPrePostTest("post");
    }
  );
}
