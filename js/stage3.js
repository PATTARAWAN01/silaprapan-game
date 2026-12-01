/**
 * stage3.js - ด่านที่ 3 (ด่านสุดท้าย): จารึกคำประพันธ์ลงผลึก (สุ่มโจทย์ & แต่งคำประพันธ์ส่งครูตรวจ 1,200 คะแนน)
 * เมื่อกดส่งงานครั้งแรก -> เข้าสู่แบบทดสอบหลังเรียน (7 นาที 30 วินาที) ทันที!
 * รองรับ: หมดเวลาพัก 10 วิแล้วพิมพ์ต่อจากข้อความเดิม, และโหมดฝึกแต่งทบทวนไม่ทับงานที่ส่งครูแล้ว
 */

let stage3SelectedTopic = null;
let stage3SelectedVerseType = null;
let stage3HasSpun = false;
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
      stage3DraftText = "";
    }
  } else {
    const savedSub = student.stage3Submission;
    const savedProg = student.stageProgress?.stage3;
    if (savedSub && savedSub.topic) {
      stage3SelectedTopic = savedSub.topic;
      stage3SelectedVerseType = savedSub.verseType;
      stage3HasSpun = true;
      stage3DraftText = savedSub.submitted ? (savedSub.poemText || "") : (savedProg?.draftText || savedSub.poemText || "");
    } else if (savedProg && savedProg.topic) {
      stage3SelectedTopic = savedProg.topic;
      stage3SelectedVerseType = savedProg.verseType;
      stage3HasSpun = true;
      stage3DraftText = savedProg.draftText || "";
    } else {
      stage3SelectedTopic = null;
      stage3SelectedVerseType = null;
      stage3HasSpun = false;
      stage3DraftText = "";
    }
  }

  gameState.activeStageNum = 3;
  gameState.activeStageReviewMode = stage3IsReviewMode;

  const isOfficiallySubmitted = !stage3IsReviewMode && student.stage3Submission?.submitted;
  if (!isOfficiallySubmitted) {
    startStageTimer(720, () => {
      // บันทึกข้อความที่พิมพ์ค้างไว้ก่อนเข้าหน้าพัก 10 วิ แล้วกลับมาพิมพ์ต่อจุดเดิม
      saveStage3Draft();
      triggerStageTimeoutCooldown(3, stage3IsReviewMode);
    });
  } else {
    stopStageTimer();
  }

  renderStage3Screen();
}

function saveStage3Draft() {
  const input = document.getElementById("s3TextInput");
  if (input) {
    stage3DraftText = input.value;
  }
  if (!stage3IsReviewMode && gameState.student && !gameState.student.stage3Submission?.submitted) {
    if (!gameState.student.stageProgress) gameState.student.stageProgress = {};
    gameState.student.stageProgress.stage3 = {
      topic: stage3SelectedTopic,
      verseType: stage3SelectedVerseType,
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
  const displayPoem = isReadOnly ? (student.stage3Submission?.poemText || "") : stage3DraftText;

  container.innerHTML = `
    <div class="bg-white/95 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-2xl border-2 border-purple-300 max-w-3xl mx-auto transition-all">
      ${stage3IsReviewMode ? `
        <div class="mb-4 px-4 py-2.5 rounded-2xl bg-indigo-50 border-2 border-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-2">
          <i class="fas fa-redo-alt text-indigo-600"></i>
          <span>โหมดฝึกแต่งทบทวน — คุณสามารถสุ่มโจทย์และฝึกแต่งเพิ่มเติมได้อย่างอิสระ โดยไม่ทับงานที่ส่งคุณครูไปแล้ว</span>
        </div>
      ` : ""}

      <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
        <span class="bg-purple-100 text-purple-900 font-extrabold px-4 py-1.5 rounded-full text-xs md:text-sm">
          ด่านที่ 3 (ด่านสุดท้าย): จารึกคำประพันธ์ลงผลึก
        </span>
        <span class="text-purple-800 font-bold text-xs md:text-sm">
          <i class="fas fa-award text-amber-500 mr-1"></i>คะแนนจากครู:
          <span id="s3ScoreText">${student.stage3Submission?.graded ? (student.stageScores?.stage3 || 0).toLocaleString() + " / 1,200" : "รอตรวจ (เต็ม 1,200)"}</span>
        </span>
      </div>

      <!-- Story Banner -->
      <div class="bg-gradient-to-r from-purple-800 to-indigo-900 text-white rounded-2xl p-5 mb-6 shadow-lg border border-purple-400">
        <h3 class="text-lg font-bold text-amber-300 mb-1"><i class="fas fa-gem mr-2"></i>ภารกิจหลอมรวมศิลาลงผลึก</h3>
        <p class="text-xs text-purple-100 leading-relaxed">
          กดปุ่มสุ่มโจทย์เพื่อรับ "เนื้อเรื่อง" และ "ประเภทคำประพันธ์" จากนั้นแต่งบทประพันธ์แล้วกดส่งเข้าสู่ระบบ
          ${!stage3IsReviewMode ? " <strong>(เมื่อกดส่งเรียบร้อยแล้ว จะเข้าสู่แบบทดสอบหลังเรียน 7 นาที 30 วินาทีทันที!)</strong>" : ""}
        </p>
      </div>

      <!-- Spinner Section -->
      <div class="bg-purple-50/80 rounded-2xl p-5 border-2 border-dashed border-purple-300 mb-6 text-center">
        <h4 class="text-xs font-bold text-purple-900 uppercase tracking-wider mb-3">โจทย์คำประพันธ์ที่คุณได้รับ:</h4>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div class="bg-white p-4 rounded-xl border border-purple-200 shadow-sm">
            <span class="text-xs text-purple-600 font-bold block mb-1">📌 เนื้อเรื่อง / หัวข้อ</span>
            <span id="s3TopicText" class="text-base font-extrabold text-purple-950">
              ${displayTopic || "--- ยังไม่ได้สุ่มโจทย์ ---"}
            </span>
          </div>

          <div class="bg-white p-4 rounded-xl border border-purple-200 shadow-sm">
            <span class="text-xs text-purple-600 font-bold block mb-1">📜 ประเภทคำประพันธ์</span>
            <span id="s3VerseTypeText" class="text-base font-extrabold text-purple-950">
              ${displayVerse || "--- ยังไม่ได้สุ่มโจทย์ ---"}
            </span>
          </div>
        </div>

        ${!isSubmitted ? `
          <button 
            id="s3SpinBtn"
            type="button"
            onclick="spinStage3Prompt()" 
            class="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-extrabold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mx-auto active:scale-95 cursor-pointer">
            <i class="fas fa-sync-alt"></i> ${stage3HasSpun ? "สุ่มโจทย์ใหม่" : "กดสุ่มโจทย์คำประพันธ์"}
          </button>
        ` : ""}
      </div>

      <!-- Composition Textarea Form -->
      <div class="mb-6">
        <label class="block font-bold text-purple-950 text-sm mb-2">
          <i class="fas fa-edit text-purple-600 mr-1"></i>พิมพ์แต่งคำประพันธ์ของคุณที่นี่:
        </label>
        <textarea 
          id="s3TextInput"
          rows="6"
          oninput="saveStage3Draft()"
          ${isSubmitted ? "disabled" : ""}
          placeholder="พิมพ์คำประพันธ์ที่แต่งขึ้นตามหัวข้อและประเภทที่ได้รับสุ่ม..."
          class="w-full p-4 rounded-xl border-2 border-purple-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-300 font-medium text-gray-800 transition-all text-base leading-relaxed resize-y ${isSubmitted ? "bg-gray-100 cursor-not-allowed" : "bg-white"}">${displayPoem}</textarea>
      </div>

      <!-- Submitted Status Card -->
      ${isSubmitted ? `
        <div class="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-xl mb-6 flex items-center gap-3 text-emerald-900">
          <i class="fas fa-check-circle text-2xl text-emerald-600"></i>
          <div>
            <strong class="block font-bold">ส่งบทประพันธ์เข้าสู่ระบบเรียบร้อยแล้ว!</strong>
            <span class="text-xs text-emerald-700">สถานะ: ${student.stage3Submission?.graded ? "✅ ตรวจคะแนนแล้ว (" + (student.stageScores?.stage3 || 0) + "/1,200 คะแนน)" : "⏳ กำลังรอคุณครูเข้ามาตรวจให้คะแนนในระบบหลังบ้าน"}</span>
          </div>
        </div>
      ` : ""}

      <!-- Footer Buttons -->
      <div class="flex flex-wrap justify-between items-center gap-3 pt-2">
        ${!isSubmitted ? `
          <button 
            type="button"
            onclick="openKnowledgePopup(${stage3IsReviewMode})" 
            class="text-purple-700 hover:text-purple-900 font-bold text-xs md:text-sm bg-purple-50 border border-purple-300 hover:bg-purple-100 px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer">
            <i class="fas fa-lightbulb text-amber-500"></i> เปิดคลังความรู้ ${stage3IsReviewMode ? "(ฟรีในโหมดทบทวน)" : "(-100 คะแนน)"}
          </button>

          <button 
            type="button"
            onclick="submitStage3Composition()" 
            class="bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 text-white font-extrabold px-7 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 active:scale-95 cursor-pointer">
            ${stage3IsReviewMode ? "จบการฝึกแต่งทบทวน" : "ส่งจารึกและทำแบบทดสอบหลังเรียน"} <i class="fas fa-paper-plane"></i>
          </button>
        ` : `
          <button 
            type="button"
            onclick="renderStageSelectionHub()" 
            class="bg-amber-500 hover:bg-amber-600 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer">
            กลับสู่แผนที่ด่าน <i class="fas fa-map-marked-alt ml-1"></i>
          </button>
          ${!student.postTest?.completed ? `
            <button 
              type="button"
              onclick="startPrePostTest('post')" 
              class="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold px-7 py-3 rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2">
              ทำแบบทดสอบหลังเรียนทันที <i class="fas fa-graduation-cap"></i>
            </button>
          ` : `
            <button 
              type="button"
              onclick="switchScreen('dashboard')" 
              class="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold px-7 py-3 rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2">
              ไปที่ Dashboard สรุปผล <i class="fas fa-trophy"></i>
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
    spinBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> กำลังหมุนสุ่มโจทย์...`;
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
    showToast("🎉 สุ่มโจทย์สำเร็จ! อ่านหัวข้อและแต่งคำประพันธ์ได้เลย", "success");
  }, 700);
}

function submitStage3Composition() {
  if (!stage3HasSpun) {
    showToast("⚠️ กรุณากดปุ่มสุ่มโจทย์ก่อนแต่งคำประพันธ์ครับ", "warning");
    return;
  }

  const textInput = document.getElementById("s3TextInput");
  const poemText = textInput ? textInput.value.trim() : "";

  if (!poemText) {
    showToast("⚠️ กรุณาพิมพ์แต่งคำประพันธ์ก่อนกดส่งครับ", "warning");
    return;
  }

  if (stage3IsReviewMode) {
    stopStageTimer();
    showCenteredResultPopup(
      "🔄 ฝึกแต่งคำประพันธ์ทบทวนสำเร็จ!",
      "เยี่ยมมากครับ! นี่คือโหมดฝึกแต่งทบทวน ผลงานทางการที่คุณส่งให้คุณครูตรวจครั้งแรกยังคงถูกเก็บไว้เหมือนเดิมครับ",
      "success",
      () => {
        switchScreen("game");
      }
    );
    return;
  }

  // บันทึกผลงานทางการครั้งแรก
  gameState.student.stage3Submission = {
    topic: stage3SelectedTopic,
    verseType: stage3SelectedVerseType,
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

  // โบนัสหัวใจเหลือครั้งแรก
  if (!gameState.student.heartBonusAdded) {
    const bonus = (gameState.student.hearts ?? 10) * 100;
    gameState.student.score = (gameState.student.score || 0) + bonus;
    gameState.student.heartBonusAdded = true;
    showToast(`💖 ได้รับโบนัสหัวใจเหลือ (${gameState.student.hearts ?? 10} ดวง x 100) +${bonus} คะแนน!`, "success");
  }

  saveStudentData(gameState.student);
  logAccessEvent("STAGE_COMPLETE", gameState.student, {
    stage: 3,
    topic: stage3SelectedTopic,
    verseType: stage3SelectedVerseType
  });
  updateTabletBadgesUI();
  stopStageTimer();

  // พาเข้าสู่แบบทดสอบหลังเรียน (7 นาที 30 วินาที) ทันที!
  showCenteredResultPopup(
    "💎 ส่งคำประพันธ์ครบทั้ง 3 ด่านสำเร็จ!",
    "ส่งบทประพันธ์ให้คุณครูตรวจเรียบร้อยแล้ว! ขั้นตอนสุดท้ายคือการทำ 'แบบทดสอบหลังเรียน' จำนวน 15 ข้อ (เวลา 7 นาที 30 วินาที) กดตกลงเพื่อเริ่มทำแบบทดสอบหลังเรียนทันทีครับ",
    "success",
    () => {
      startPrePostTest("post");
    }
  );
}
