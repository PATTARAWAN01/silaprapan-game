/**
 * prepost.js - ระบบแบบทดสอบก่อนเรียน (Pre-test) และแบบทดสอบหลังเรียน (Post-test)
 * ข้อสอบ 15 ข้อ เวลา 7 นาที 30 วินาที (450 วินาที) ตอบได้ข้อละ 1 ครั้ง ไม่หักหัวใจ ไม่เปิดคลังความรู้ หมดเวลาส่งอัตโนมัติ
 */

const TEST_DURATION_SECONDS = 450; // 7 นาที 30 วินาที

let testMode = "pre"; // "pre" หรือ "post"
let testQuestionsOrder = [];
let testCurrentIndex = 0;
let testSelectedOption = null;
let testShuffledOptions = [];
let testAnswers = [];
let testStartTimeMs = 0;
let testIsActive = false;

function shuffleTestArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startPrePostTest(mode) {
  const student = gameState.student;
  if (!student) {
    switchScreen("login");
    return;
  }

  testMode = mode === "post" ? "post" : "pre";

  // ถ้าเคยทำเสร็จแล้ว ไม่ให้ทำทับสถิติเดิม
  if (testMode === "pre" && student.preTest?.completed) {
    switchScreen("knowledge");
    return;
  }
  if (testMode === "post" && student.postTest?.completed) {
    switchScreen("dashboard");
    return;
  }

  // โหลดข้อสอบ 15 ข้อ (หลังเรียนสลับลำดับข้อด้วย เพื่อลดการจำตำแหน่ง)
  testQuestionsOrder = testMode === "post" ? shuffleTestArray(TEST_QUESTIONS) : [...TEST_QUESTIONS];
  testCurrentIndex = 0;
  testSelectedOption = null;
  testAnswers = [];
  testStartTimeMs = Date.now();
  testIsActive = true;

  switchScreen("test");

  // แสดงหน้าจอแนะนำสั้นๆ หรือเริ่มจับเวลาเลย — เริ่มทำพร้อมนับถอยหลัง 07:30 ทันที
  startStageTimer(TEST_DURATION_SECONDS, () => {
    finishPrePostTest(true);
  }, "testTimerDisplay");

  renderTestQuestion();
}

function renderTestQuestion() {
  const container = document.getElementById("testContainer");
  if (!container) return;

  const total = testQuestionsOrder.length;
  if (testCurrentIndex >= total) {
    finishPrePostTest(false);
    return;
  }

  const q = testQuestionsOrder[testCurrentIndex];
  testSelectedOption = null;

  testShuffledOptions = shuffleTestArray(
    q.options.map((text, idx) => ({ text, originalIndex: idx }))
  );

  const isPre = testMode === "pre";
  const badgeBg = isPre ? "bg-indigo-100 text-indigo-900 border-indigo-300" : "bg-emerald-100 text-emerald-900 border-emerald-300";
  const accentGrad = isPre ? "from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700" : "from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700";
  const titleLabel = isPre ? "แบบทดสอบก่อนเรียน" : "แบบทดสอบหลังเรียน";
  const subLabel = isPre
    ? "15 ข้อ • เวลา 7 นาที 30 วินาที • ตอบได้ข้อละ 1 ครั้ง"
    : "15 ข้อ • เวลา 7 นาที 30 วินาที • วัดผลหลังเรียน";

  const student = gameState.student;
  const mins = Math.floor(gameState.stageTimerRemaining / 60);
  const secs = gameState.stageTimerRemaining % 60;
  const timeText = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  container.innerHTML = `
    <div class="glass-card rounded-3xl p-6 md:p-8 max-w-3xl mx-auto">
      <!-- Top Bar -->
      <div class="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-gray-200 mb-5">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold border ${badgeBg}">
            <i class="fas ${isPre ? "fa-clipboard-list" : "fa-graduation-cap"}"></i> ${titleLabel}
          </span>
          <p class="text-xs text-gray-500 mt-1">${student.prefix}${student.fullName} | ${student.userType === "guest" ? `บุคคลทั่วไป (รหัส ${student.studentId})` : `ชั้น ${student.grade}/${student.room} (เลขที่ ${student.seatNo || "-"})`}</p>
        </div>

        <div class="flex items-center gap-2 bg-amber-100 px-4 py-2 rounded-xl border border-amber-300 shadow-sm">
          <i class="fas fa-clock text-amber-600 text-lg animate-pulse"></i>
          <span class="text-xs font-bold text-amber-900">เวลาที่เหลือ:</span>
          <span id="testTimerDisplay" class="font-mono font-extrabold text-amber-950 text-lg">${timeText}</span>
        </div>
      </div>

      <p class="text-xs text-gray-600 mb-4 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
        <i class="fas fa-info-circle text-indigo-500 mr-1"></i> ${subLabel}
      </p>

      <!-- Progress -->
      <div class="flex justify-between items-center mb-2 text-xs font-extrabold text-gray-700">
        <span>ข้อที่ ${testCurrentIndex + 1} / ${total}</span>
        <span>ตอบแล้ว ${testAnswers.length} / ${total} ข้อ</span>
      </div>
      <div class="w-full bg-gray-100 h-3 rounded-full mb-6 overflow-hidden">
        <div class="bg-gradient-to-r ${isPre ? "from-indigo-500 to-blue-500" : "from-emerald-500 to-teal-500"} h-full transition-all duration-300" style="width: ${((testCurrentIndex + 1) / total) * 100}%"></div>
      </div>

      <!-- Question -->
      <h3 class="text-lg md:text-xl font-extrabold text-slate-900 mb-6 leading-snug">
        ${testCurrentIndex + 1}. ${q.question}
      </h3>

      <!-- Options -->
      <div class="space-y-3 mb-6">
        ${testShuffledOptions.map((optObj, idx) => `
          <button
            type="button"
            onclick="selectTestOption(${idx})"
            id="testOpt_${idx}"
            class="w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/50 font-medium text-gray-800 transition-all flex items-center gap-3 cursor-pointer">
            <span class="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 font-bold flex items-center justify-center shrink-0">
              ${["ก", "ข", "ค", "ง"][idx]}
            </span>
            <span class="flex-1 text-sm md:text-base">${optObj.text}</span>
          </button>
        `).join("")}
      </div>

      <!-- Next / Submit Button -->
      <div class="flex justify-end pt-2">
        <button
          id="testSubmitBtn"
          type="button"
          onclick="submitTestQuestion()"
          disabled
          class="bg-gray-300 text-gray-500 cursor-not-allowed font-extrabold px-7 py-3 rounded-xl shadow-md transition-all flex items-center gap-2">
          ${testCurrentIndex === total - 1 ? "ส่งแบบทดสอบ" : "ข้อถัดไป"} <i class="fas ${testCurrentIndex === total - 1 ? "fa-check-circle" : "fa-arrow-right"}"></i>
        </button>
      </div>
    </div>
  `;
}

function selectTestOption(shuffledIdx) {
  testSelectedOption = shuffledIdx;
  const isPre = testMode === "pre";
  const activeBorder = isPre ? "border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-300" : "border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-300";

  testShuffledOptions.forEach((_, idx) => {
    const btn = document.getElementById(`testOpt_${idx}`);
    if (!btn) return;
    if (idx === shuffledIdx) {
      btn.className = `w-full text-left p-4 rounded-xl border-2 font-bold transition-all flex items-center gap-3 cursor-pointer ${activeBorder}`;
    } else {
      btn.className = "w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/50 font-medium text-gray-800 transition-all flex items-center gap-3 cursor-pointer";
    }
  });

  const btn = document.getElementById("testSubmitBtn");
  if (btn) {
    btn.disabled = false;
    btn.className = `bg-gradient-to-r ${isPre ? "from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700" : "from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"} text-white font-extrabold px-7 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center gap-2 active:scale-95`;
  }
}

function submitTestQuestion() {
  if (testSelectedOption === null) return;

  const q = testQuestionsOrder[testCurrentIndex];
  const chosen = testShuffledOptions[testSelectedOption];
  const isCorrect = chosen.originalIndex === q.answer;

  testAnswers.push({
    questionId: q.id,
    selectedIndex: chosen.originalIndex,
    correctIndex: q.answer,
    isCorrect
  });

  testCurrentIndex++;
  renderTestQuestion();
}

async function finishPrePostTest(isAutoTimeout = false) {
  if (!testIsActive) return;
  testIsActive = false;
  stopStageTimer();

  const student = gameState.student;
  if (!student) return;

  const total = testQuestionsOrder.length;
  // ข้อที่ยังไม่ได้ตอบ (กรณีหมดเวลา) ถือว่าไม่ได้คะแนน
  const answeredIds = new Set(testAnswers.map(a => a.questionId));
  testQuestionsOrder.forEach(q => {
    if (!answeredIds.has(q.id)) {
      testAnswers.push({
        questionId: q.id,
        selectedIndex: -1,
        correctIndex: q.answer,
        isCorrect: false
      });
    }
  });

  const score = testAnswers.filter(a => a.isCorrect).length;
  const timeUsedSec = Math.min(TEST_DURATION_SECONDS, Math.round((Date.now() - testStartTimeMs) / 1000));

  const resultRecord = {
    completed: true,
    score,
    total,
    answers: testAnswers,
    timeUsedSec,
    autoSubmitted: isAutoTimeout,
    completedAt: new Date().toISOString()
  };

  if (testMode === "pre") {
    student.preTest = resultRecord;
    await saveStudentData(student);
    logAccessEvent("PRETEST_DONE", student, { score, total, timeUsedSec, isAutoTimeout });
    updateNavHeaderUI();
    renderPreTestSummary(resultRecord, isAutoTimeout);
  } else {
    student.postTest = resultRecord;
    student.gameCompleted = true;
    await saveStudentData(student);
    logAccessEvent("POSTTEST_DONE", student, {
      preScore: student.preTest?.score ?? 0,
      postScore: score,
      total,
      timeUsedSec,
      isAutoTimeout
    });
    updateNavHeaderUI();
    renderPostTestSummary(resultRecord, isAutoTimeout);
  }
}

function renderPreTestSummary(result, isAutoTimeout) {
  const container = document.getElementById("testContainer");
  if (!container) return;

  container.innerHTML = `
    <div class="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border-4 border-indigo-400 max-w-xl mx-auto text-center animate-scale-up">
      <div class="w-20 h-20 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-4xl mx-auto mb-4 shadow-md">
        📝
      </div>
      ${isAutoTimeout ? `<span class="inline-block bg-amber-100 text-amber-800 text-xs font-extrabold px-3 py-1 rounded-full mb-2">⏰ หมดเวลา 7 นาที 30 วินาที ระบบส่งคำตอบให้อัตโนมัติ</span>` : ""}
      <h2 class="text-2xl font-extrabold text-indigo-950 mb-2">บันทึกคะแนนก่อนเรียนแล้ว</h2>
      <p class="text-xs text-slate-500 mb-5">
        ดูเฉลยได้หลังทำแบบทดสอบหลังเรียนเสร็จสิ้น
      </p>

      <div class="bg-indigo-50 p-6 rounded-2xl border border-indigo-200 mb-6">
        <span class="text-xs font-bold text-indigo-700 block mb-1">คะแนนก่อนเรียน</span>
        <span class="text-5xl font-black text-indigo-900 font-mono">${result.score} <span class="text-2xl text-indigo-400">/ ${result.total}</span></span>
      </div>

      <button
        onclick="switchScreen('knowledge')"
        class="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all active:scale-95 text-base cursor-pointer flex items-center justify-center gap-2">
        ไปที่แหล่งเรียนรู้ <i class="fas fa-book-open"></i>
      </button>
    </div>
  `;
}

function renderPostTestSummary(result, isAutoTimeout) {
  const container = document.getElementById("testContainer");
  if (!container) return;

  const student = gameState.student;
  const preScore = student.preTest?.score ?? 0;
  const diff = result.score - preScore;
  const diffText = diff > 0 ? `+${diff} คะแนน (พัฒนาขึ้น!)` : diff === 0 ? "เท่าเดิม" : `${diff} คะแนน`;
  const diffColor = diff > 0 ? "text-emerald-600" : diff === 0 ? "text-amber-600" : "text-rose-600";

  container.innerHTML = `
    <div class="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border-4 border-emerald-400 max-w-2xl mx-auto text-center animate-scale-up">
      <div class="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-4xl mx-auto mb-4 shadow-md animate-bounce">
        🎓
      </div>
      ${isAutoTimeout ? `<span class="inline-block bg-amber-100 text-amber-800 text-xs font-extrabold px-3 py-1 rounded-full mb-2">⏰ หมดเวลา 7 นาที 30 วินาที ระบบส่งคำตอบให้อัตโนมัติ</span>` : ""}
      <h2 class="text-2xl font-extrabold text-emerald-950 mb-2">เสร็จสิ้นการทดสอบหลังเรียน</h2>
      <p class="text-xs text-slate-500 mb-6">
        บันทึกสถิติเรียบร้อยแล้ว สามารถดูเฉลยหรือเข้าทบทวนด่านต่างๆ ได้ตลอดเวลา
      </p>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div class="bg-indigo-50 p-4 rounded-2xl border border-indigo-200">
          <span class="text-xs font-bold text-indigo-700 block mb-1">ก่อนเรียน</span>
          <span class="text-3xl font-black text-indigo-900 font-mono">${preScore}/${result.total}</span>
        </div>
        <div class="bg-emerald-50 p-4 rounded-2xl border-2 border-emerald-300">
          <span class="text-xs font-bold text-emerald-700 block mb-1">หลังเรียน</span>
          <span class="text-3xl font-black text-emerald-900 font-mono">${result.score}/${result.total}</span>
        </div>
        <div class="bg-amber-50 p-4 rounded-2xl border border-amber-200">
          <span class="text-xs font-bold text-amber-800 block mb-1">พัฒนาการ</span>
          <span class="text-lg font-black ${diffColor} block mt-1">${diffText}</span>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-3">
        <button
          onclick="openPostTestAnswerReviewModal()"
          class="flex-1 bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-extrabold py-3.5 px-5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2">
          <i class="fas fa-eye"></i> ดูเฉลยแบบทดสอบ 15 ข้อ
        </button>
        <button
          onclick="switchScreen('dashboard')"
          class="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold py-3.5 px-5 rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2">
          ไปที่ Dashboard สรุปผล <i class="fas fa-trophy"></i>
        </button>
      </div>
    </div>
  `;
}

function openPostTestAnswerReviewModal(initialTab = "post") {
  openTestAnswerReviewModal(initialTab);
}

function openTestAnswerReviewModal(activeTab = "post") {
  const student = gameState.student;
  if (!student || !student.postTest?.completed) {
    showToast("ดูเฉลยได้หลังทำแบบทดสอบหลังเรียนเสร็จสิ้น", "warning");
    return;
  }

  const isPre = activeTab === "pre";
  const record = isPre ? student.preTest : student.postTest;
  const answerMap = new Map();
  (record?.answers || []).forEach(a => answerMap.set(a.questionId, a));

  const existing = document.getElementById("testAnswerReviewModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "testAnswerReviewModal";
  modal.className = "fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4";
  modal.innerHTML = `
    <div class="glass-modal rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden animate-scale-up">
      <div class="p-5 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-violet-50">
        <div class="flex justify-between items-center gap-3 mb-3">
          <div>
            <h3 class="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <i class="fas fa-check-double text-indigo-600"></i>
              เฉลยแบบทดสอบ${isPre ? "ก่อนเรียน" : "หลังเรียน"} (15 ข้อ)
            </h3>
            <p class="text-xs text-slate-600 mt-0.5">
              คะแนน${isPre ? "ก่อนเรียน" : "หลังเรียน"}: <strong class="font-mono text-indigo-900">${record?.score ?? 0} / ${record?.total ?? 15}</strong> คะแนน
            </p>
          </div>
          <button onclick="document.getElementById('testAnswerReviewModal').remove()" class="w-10 h-10 rounded-xl bg-white hover:bg-indigo-100 text-slate-700 border border-slate-200 font-bold cursor-pointer">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <!-- 2-Tab Switcher: ก่อนเรียน vs หลังเรียน -->
        <div class="grid grid-cols-2 gap-2 bg-white/80 p-1 rounded-xl border border-indigo-200/80">
          <button
            type="button"
            onclick="openTestAnswerReviewModal('pre')"
            class="py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${isPre ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"}">
            <i class="fas fa-clipboard-list"></i> ก่อนเรียน (${student.preTest?.score ?? 0}/15)
          </button>
          <button
            type="button"
            onclick="openTestAnswerReviewModal('post')"
            class="py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${!isPre ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"}">
            <i class="fas fa-graduation-cap"></i> หลังเรียน (${student.postTest?.score ?? 0}/15)
          </button>
        </div>
      </div>

      <div class="p-5 overflow-y-auto flex-1 space-y-3.5 text-sm bg-white">
        ${TEST_QUESTIONS.map((q, idx) => {
          const ans = answerMap.get(q.id);
          const isCorrect = ans?.isCorrect;
          const userText = ans && ans.selectedIndex >= 0 ? q.options[ans.selectedIndex] : "(ไม่ได้ตอบ)";
          const correctText = q.options[q.answer];
          return `
            <div class="p-4 rounded-2xl border ${isCorrect ? "bg-emerald-50/60 border-emerald-200" : "bg-rose-50/60 border-rose-200"}">
              <div class="font-bold text-slate-900 mb-2">${idx + 1}. ${q.question}</div>
              <div class="text-xs space-y-1">
                <p class="${isCorrect ? "text-emerald-700" : "text-rose-700"} font-bold">
                  <i class="fas ${isCorrect ? "fa-check-circle" : "fa-times-circle"} mr-1"></i>
                  คำตอบของคุณ: ${userText}
                </p>
                ${!isCorrect ? `<p class="text-emerald-800 font-bold"><i class="fas fa-lightbulb text-amber-500 mr-1"></i>เฉลย: ${correctText}</p>` : ""}
                <p class="text-slate-600 pt-0.5">${q.explanation}</p>
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <div class="p-4 border-t border-slate-100 bg-slate-50 text-right">
        <button onclick="document.getElementById('testAnswerReviewModal').remove()" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer">
          ปิด
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}
