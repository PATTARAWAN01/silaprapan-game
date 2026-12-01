/**
 * stage2.js - ด่านที่ 2: เรียงร้อยบทร้อยกรอง (Drag & Drop + Tap-to-Swap มือถือ 4 ข้อ)
 * รองรับ: หมดเวลาพัก 10 วิแล้วเล่นต่อจุดเดิม, โหมดเล่นทบทวน (ไม่ทับสถิติครั้งแรก)
 */

let stage2CurrentIndex = 0;
let stage2Score = 0;
let stage2UserOrder = [];
let stage2SelectedIdx = null;
let stage2DraggedIdx = null;
let stage2IsReviewMode = false;

function initStage2(options = {}) {
  const { resume = false, reviewMode = false } = options;
  stage2IsReviewMode = Boolean(reviewMode);
  stage2SelectedIdx = null;
  stage2DraggedIdx = null;

  const student = gameState.student;
  if (stage2IsReviewMode) {
    if (!resume) {
      stage2CurrentIndex = 0;
      stage2Score = 0;
      stage2UserOrder = [];
    }
  } else {
    const savedProg = student.stageProgress?.stage2;
    if (resume || (savedProg && typeof savedProg.currentIndex === "number" && savedProg.currentIndex > 0 && !student.tablets?.[1])) {
      stage2CurrentIndex = Math.min(savedProg?.currentIndex ?? stage2CurrentIndex, STAGE2_REORDER_TASKS.length - 1);
      stage2Score = savedProg?.score ?? student.stageScores?.stage2 ?? 0;
    } else {
      stage2CurrentIndex = 0;
      stage2Score = student.stageScores?.stage2 || 0;
      stage2UserOrder = [];
      saveStage2Checkpoint();
    }
  }

  gameState.activeStageNum = 2;
  gameState.activeStageReviewMode = stage2IsReviewMode;

  startStageTimer(480, () => {
    saveStage2Checkpoint();
    triggerStageTimeoutCooldown(2, stage2IsReviewMode);
  });

  renderStage2Task(false);
}

function saveStage2Checkpoint() {
  if (stage2IsReviewMode || !gameState.student) return;
  if (!gameState.student.stageProgress) gameState.student.stageProgress = {};
  gameState.student.stageProgress.stage2 = {
    currentIndex: stage2CurrentIndex,
    score: stage2Score
  };
  saveStudentData(gameState.student);
}

function renderStage2Task(isReadOnly = false) {
  const container = document.getElementById("stage2Container");
  if (!container) return;

  const totalTasks = STAGE2_REORDER_TASKS.length;
  if (stage2CurrentIndex >= totalTasks && !isReadOnly) {
    finishStage2();
    return;
  }

  const task = STAGE2_REORDER_TASKS[stage2CurrentIndex] || STAGE2_REORDER_TASKS[0];

  if (isReadOnly) {
    stage2UserOrder = task.correctOrder.map(id => task.shuffledLines.find(l => l.id === id)).filter(Boolean);
  } else {
    const validIds = new Set(task.shuffledLines.map(l => l.id));
    const currentMatchesTask =
      stage2UserOrder.length === task.shuffledLines.length &&
      stage2UserOrder.every(item => validIds.has(item.id));
    if (!currentMatchesTask) {
      stage2UserOrder = [...task.shuffledLines];
    }
  }

  stage2SelectedIdx = null;

  container.innerHTML = `
    <div class="bg-white/95 backdrop-blur-md rounded-3xl p-5 md:p-8 shadow-2xl border-2 border-rose-400 max-w-4xl mx-auto transition-all">
      ${stage2IsReviewMode && !isReadOnly ? `
        <div class="mb-4 px-4 py-2.5 rounded-2xl bg-indigo-50 border-2 border-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-2">
          <i class="fas fa-redo-alt text-indigo-600"></i>
          <span>โหมดเล่นทบทวน (ฝึกซ้อม) — คุณสามารถเล่นซ้ำเพื่อทบทวนได้ไม่จำกัด โดยระบบจะยึดสถิติและคะแนนจากการเล่นจบครั้งแรกไว้</span>
        </div>
      ` : ""}

      <!-- Progress & Header -->
      <div class="flex justify-between items-center mb-3">
        <div>
          <span class="bg-rose-100 text-rose-900 font-extrabold px-4 py-1.5 rounded-full text-xs md:text-sm shadow-sm">
            ข้อที่ ${stage2CurrentIndex + 1} / ${totalTasks} (${task.type})
          </span>
          <h3 class="text-lg md:text-xl font-extrabold text-rose-950 mt-1">${task.title}</h3>
        </div>
        <span class="text-rose-900 font-bold text-xs md:text-sm bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200">
          <i class="fas fa-coins text-amber-500 mr-1"></i>${stage2IsReviewMode ? "คะแนนฝึกซ้อม" : "คะแนนด่านนี้"}: <span id="s2ScoreText">${stage2Score}</span>
        </span>
      </div>

      <p class="text-gray-600 text-xs md:text-sm mb-4">
        ${isReadOnly ? '👁️ <strong>โหมดดูเฉลยทบทวนผลคะแนน</strong> (แสดงการเรียงลำดับบทประพันธ์ที่ถูกต้อง)' : '<i class="fas fa-hand-pointer text-rose-600 mr-1"></i>ลากสลับตำแหน่ง หรือ <strong>กดแตะบรรทัดแรกแล้วกดแตะอีกบรรทัดเพื่อสลับตำแหน่ง (สำหรับมือถือ)</strong>'}
      </p>

      <!-- Reorder List Container -->
      <div id="stage2SortableList" class="space-y-2.5 mb-6">
        ${stage2UserOrder.map((item, idx) => `
          <div 
            id="s2_item_${idx}"
            draggable="${!isReadOnly}"
            ondragstart="handleStage2DragStart(event, ${idx})"
            ondragover="handleStage2DragOver(event)"
            ondrop="handleStage2Drop(event, ${idx})"
            onclick="${isReadOnly ? "" : `handleStage2ItemClick(${idx})`}"
            class="p-3.5 md:p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 select-none ${isReadOnly ? "bg-amber-50/60 border-amber-300 text-gray-800" : "bg-white hover:bg-rose-50/50 border-rose-200 cursor-pointer shadow-sm active:scale-[0.99]"}">
            
            <div class="flex items-center gap-3 flex-1">
              <span class="w-7 h-7 rounded-full bg-rose-100 text-rose-900 font-extrabold text-xs flex items-center justify-center shadow-inner shrink-0">
                ${idx + 1}
              </span>
              <span class="text-sm md:text-base font-bold text-gray-800 leading-relaxed">${item.text}</span>
            </div>

            ${!isReadOnly ? `
              <div class="flex items-center gap-1 text-gray-400">
                <button type="button" onclick="event.stopPropagation(); moveStage2Item(${idx}, -1)" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 transition-all ${idx === 0 ? "opacity-30 pointer-events-none" : ""}">
                  <i class="fas fa-chevron-up"></i>
                </button>
                <button type="button" onclick="event.stopPropagation(); moveStage2Item(${idx}, 1)" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 transition-all ${idx === stage2UserOrder.length - 1 ? "opacity-30 pointer-events-none" : ""}">
                  <i class="fas fa-chevron-down"></i>
                </button>
                <i class="fas fa-grip-vertical text-rose-300 ml-1"></i>
              </div>
            ` : ""}
          </div>
        `).join("")}
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-wrap justify-between items-center gap-3">
        ${isReadOnly ? `
          <div class="flex gap-2">
            ${stage2CurrentIndex > 0 ? `
              <button onclick="stage2CurrentIndex--; renderStage2Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer">
                <i class="fas fa-chevron-left"></i> ข้อก่อนหน้า
              </button>
            ` : ""}
            ${stage2CurrentIndex < totalTasks - 1 ? `
              <button onclick="stage2CurrentIndex++; renderStage2Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white cursor-pointer">
                ข้อถัดไป <i class="fas fa-chevron-right"></i>
              </button>
            ` : ""}
          </div>
          <button 
            onclick="renderStageSelectionHub()" 
            class="bg-amber-500 hover:bg-amber-600 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer">
            กลับสู่แผนที่ด่าน <i class="fas fa-map-marked-alt ml-1"></i>
          </button>
        ` : `
          <div class="flex gap-2">
            <button 
              onclick="shuffleStage2Items()" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition-all flex items-center gap-1 cursor-pointer shadow-sm">
              <i class="fas fa-random"></i> สลับตำแหน่งใหม่
            </button>
            <button 
              onclick="openKnowledgePopup(${stage2IsReviewMode})" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 transition-all flex items-center gap-1 cursor-pointer shadow-sm">
              <i class="fas fa-lightbulb text-amber-500"></i> เปิดคลังความรู้ ${stage2IsReviewMode ? "(ฟรีในโหมดทบทวน)" : "(-100 คะแนน)"}
            </button>
          </div>

          <button 
            onclick="submitStage2Answer()" 
            class="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-extrabold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 active:scale-95 cursor-pointer">
            ตรวจคำตอบ <i class="fas fa-check"></i>
          </button>
        `}
      </div>
    </div>
  `;
}

function handleStage2ItemClick(targetIdx) {
  if (stage2SelectedIdx === null) {
    stage2SelectedIdx = targetIdx;
    highlightStage2Item(targetIdx, true);
    showToast("📍 เลือกบรรทัดแล้ว แตะอีกบรรทัดที่ต้องการสลับตำแหน่ง", "info");
  } else {
    if (stage2SelectedIdx !== targetIdx) {
      const temp = stage2UserOrder[stage2SelectedIdx];
      stage2UserOrder[stage2SelectedIdx] = stage2UserOrder[targetIdx];
      stage2UserOrder[targetIdx] = temp;
      showToast("🔄 สลับตำแหน่งบรรทัดเรียบร้อยแล้ว", "success");
    }
    stage2SelectedIdx = null;
    renderStage2Task(false);
  }
}

function highlightStage2Item(idx, isSelected) {
  const el = document.getElementById(`s2_item_${idx}`);
  if (!el) return;
  if (isSelected) {
    el.classList.add("border-amber-500", "bg-amber-50", "ring-2", "ring-amber-300");
  } else {
    el.classList.remove("border-amber-500", "bg-amber-50", "ring-2", "ring-amber-300");
  }
}

function moveStage2Item(idx, direction) {
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= stage2UserOrder.length) return;
  const temp = stage2UserOrder[idx];
  stage2UserOrder[idx] = stage2UserOrder[targetIdx];
  stage2UserOrder[targetIdx] = temp;
  renderStage2Task(false);
}

function handleStage2DragStart(e, idx) {
  stage2DraggedIdx = idx;
  e.dataTransfer.effectAllowed = "move";
}

function handleStage2DragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
}

function handleStage2Drop(e, targetIdx) {
  e.preventDefault();
  if (stage2DraggedIdx === null || stage2DraggedIdx === targetIdx) return;
  const temp = stage2UserOrder[stage2DraggedIdx];
  stage2UserOrder[stage2DraggedIdx] = stage2UserOrder[targetIdx];
  stage2UserOrder[targetIdx] = temp;
  stage2DraggedIdx = null;
  renderStage2Task(false);
}

function shuffleStage2Items() {
  const task = STAGE2_REORDER_TASKS[stage2CurrentIndex];
  if (!task) return;
  stage2UserOrder = [...task.shuffledLines].sort(() => Math.random() - 0.5);
  renderStage2Task(false);
  showToast("🔀 สลับตำแหน่งข้อความเรียบร้อยแล้ว", "info");
}

function submitStage2Answer() {
  const task = STAGE2_REORDER_TASKS[stage2CurrentIndex];
  const userOrderIds = stage2UserOrder.map(l => l.id);

  let isCorrect = true;
  for (let i = 0; i < task.correctOrder.length; i++) {
    if (userOrderIds[i] !== task.correctOrder[i]) {
      isCorrect = false;
      break;
    }
  }

  if (isCorrect) {
    stage2Score += 400;
    if (!stage2IsReviewMode) {
      addScore(400);
    }

    showCenteredResultPopup(
      "✨ ถูกต้องสมบูรณ์!",
      stage2IsReviewMode
        ? "คุณเรียงลำดับวรรคคำประพันธ์ได้ถูกต้อง! (โหมดทบทวน: ไม่เปลี่ยนแปลงสถิติครั้งแรก)"
        : "คุณเรียงลำดับวรรคคำประพันธ์ได้ถูกต้องตามฉันทลักษณ์! ได้รับ +400 คะแนน",
      "success",
      () => {
        stage2CurrentIndex++;
        stage2UserOrder = [];
        if (!stage2IsReviewMode) {
          if (!gameState.student.stageScores) gameState.student.stageScores = {};
          gameState.student.stageScores.stage2 = stage2Score;
          saveStage2Checkpoint();
        }
        renderStage2Task(false);
      }
    );
  } else {
    if (!stage2IsReviewMode) {
      const ranOutOfHearts = decrementHeart(2);
      if (ranOutOfHearts) return; // พัก 10 วิแล้วกลับมาต่อข้อนี้ทันที
    }
    showCenteredResultPopup(
      "❌ การเรียงลำดับยังไม่ถูกต้อง!",
      stage2IsReviewMode
        ? "การเรียงลำดับบทประพันธ์ยังไม่ถูกต้องตามเนื้อหา ลองตรวจสอบและสลับตำแหน่งใหม่อีกครั้งครับ!"
        : "การเรียงลำดับบทประพันธ์ยังไม่ถูกต้องตามเนื้อหา หัก 1 หัวใจ ลองตรวจสอบและสลับตำแหน่งใหม่อีกครั้งครับ!",
      "error"
    );
  }
}

function finishStage2() {
  stopStageTimer();

  if (stage2IsReviewMode) {
    showCenteredResultPopup(
      "🔄 จบการทบทวนด่านที่ 2!",
      `คุณเล่นทบทวนเรียงร้อยบทร้อยกรองครบทั้ง 4 ข้อแล้ว (คะแนนฝึกซ้อมรอบนี้: ${stage2Score.toLocaleString()} คะแนน | สถิติครั้งแรกของคุณยังคงเดิมที่ ${(gameState.student.stageScores?.stage2 || 0).toLocaleString()} คะแนน)`,
      "success",
      () => {
        switchScreen("game");
      }
    );
    return;
  }

  if (!gameState.student.tablets) gameState.student.tablets = [false, false, false];
  gameState.student.tablets[1] = true;
  gameState.student.currentStage = Math.max(gameState.student.currentStage || 1, 3);
  if (!gameState.student.stageScores) gameState.student.stageScores = {};
  gameState.student.stageScores.stage2 = stage2Score;
  if (gameState.student.stageProgress) {
    gameState.student.stageProgress.stage2 = { currentIndex: 0, score: stage2Score };
  }
  saveStudentData(gameState.student);
  logAccessEvent("STAGE_COMPLETE", gameState.student, { stage: 2, stageScore: stage2Score });

  updateTabletBadgesUI();

  showStageCompleteModal(
    "2",
    "ศิลาแห่งร้อยกรอง (ชิ้นที่ 2 / 3)",
    stage2Score,
    "ยอดเยี่ยมมาก! คุณเรียงร้อยบทประพันธ์ถูกต้องทุกข้อ ได้รับชิ้นส่วนศิลาชิ้นที่ 2 พร้อมปลดล็อกสู่ด่านที่ 3 จารึกคำประพันธ์ลงผลึก!"
  );
}
