/**
 * stage2.js - ด่านที่ 2: เรียงร้อยคำประพันธ์ (Drag & Drop + Tap-to-Swap พร้อมไฮไลต์สถานะชัดเจนทุกจังหวะ)
 */

let stage2CurrentIndex = 0;
let stage2Score = 0;
let stage2UserOrder = [];
let stage2SelectedIdx = null;
let stage2DraggedIdx = null;
let stage2DragOverIdx = null;
let stage2LastMovedIds = [];
let stage2MoveFlashTimer = null;
let stage2IsReviewMode = false;

function initStage2(options = {}) {
  const { resume = false, reviewMode = false } = options;
  stage2IsReviewMode = Boolean(reviewMode);
  stage2SelectedIdx = null;
  stage2DraggedIdx = null;
  stage2DragOverIdx = null;
  stage2LastMovedIds = [];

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

function flashMovedStage2Items(ids) {
  stage2LastMovedIds = ids || [];
  if (stage2MoveFlashTimer) clearTimeout(stage2MoveFlashTimer);
  stage2MoveFlashTimer = setTimeout(() => {
    stage2LastMovedIds = [];
    // อัปเดตเฉพาะสไตล์เมื่อไม่ได้เลือกค้างไว้ เพื่อไม่ให้สะดุด
    if (gameState.currentScreen === "game" && gameState.activeStageNum === 2) {
      renderStage2Task(false);
    }
  }, 950);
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
    stage2SelectedIdx = null;
  } else {
    const validIds = new Set(task.shuffledLines.map(l => l.id));
    const currentMatchesTask =
      stage2UserOrder.length === task.shuffledLines.length &&
      stage2UserOrder.every(item => validIds.has(item.id));
    if (!currentMatchesTask) {
      stage2UserOrder = [...task.shuffledLines];
      stage2SelectedIdx = null;
    }
  }

  const hasSelection = !isReadOnly && stage2SelectedIdx !== null;
  const selectedItem = hasSelection ? stage2UserOrder[stage2SelectedIdx] : null;

  container.innerHTML = `
    <div class="glass-card rounded-3xl p-5 md:p-8 max-w-4xl mx-auto transition-all">
      ${stage2IsReviewMode && !isReadOnly ? `
        <div class="mb-4 px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-2">
          <i class="fas fa-redo-alt text-indigo-600"></i>
          <span>โหมดทบทวน — คะแนนรอบนี้ไม่บันทึกทับสถิติครั้งแรก</span>
        </div>
      ` : ""}

      <div class="flex justify-between items-center mb-3">
        <div>
          <span class="bg-indigo-100 text-indigo-900 font-bold px-3.5 py-1 rounded-full text-xs">
            ข้อที่ ${stage2CurrentIndex + 1} / ${totalTasks} (${task.type})
          </span>
          <h3 class="text-lg md:text-xl font-extrabold text-slate-900 mt-1">${task.title}</h3>
        </div>
        <span class="text-slate-700 font-bold text-xs md:text-sm bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <i class="fas fa-coins text-amber-500 mr-1"></i>${stage2IsReviewMode ? "คะแนนฝึกซ้อม" : "คะแนนด่านนี้"}: <span id="s2ScoreText">${stage2Score}</span>
        </span>
      </div>

      <!-- Status Instruction Bar (บอกสถานะชัดเจนว่ากำลังเลือกแถวไหน) -->
      ${isReadOnly ? `
        <p class="text-slate-600 text-xs md:text-sm mb-4"><i class="fas fa-eye text-indigo-600 mr-1"></i><strong>เฉลยการเรียงลำดับที่ถูกต้อง</strong></p>
      ` : hasSelection ? `
        <div class="mb-4 px-4 py-3 rounded-2xl bg-indigo-600 text-white text-xs md:text-sm font-bold flex flex-wrap items-center justify-between gap-2 shadow-md">
          <span class="flex items-center gap-2">
            <i class="fas fa-hand-point-right animate-pulse"></i>
            กำลังเลือกวรรคที่ ${stage2SelectedIdx + 1}: "${selectedItem?.text}" — แตะตำแหน่งที่ต้องการสลับ
          </span>
          <button type="button" onclick="cancelStage2Selection()" class="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-lg text-xs font-bold cursor-pointer">
            ยกเลิก
          </button>
        </div>
      ` : `
        <p class="text-slate-500 text-xs md:text-sm mb-4">
          <i class="fas fa-arrows-alt text-indigo-500 mr-1"></i>ลากวาง, กดลูกศรขึ้น-ลง หรือ <strong>แตะวรรคแรกแล้วแตะอีกวรรคเพื่อสลับตำแหน่ง</strong>
        </p>
      `}

      <!-- Reorder List Container -->
      <div id="stage2SortableList" class="space-y-2.5 mb-6">
        ${stage2UserOrder.map((item, idx) => {
          const isSelected = hasSelection && stage2SelectedIdx === idx;
          const isTargetCandidate = hasSelection && stage2SelectedIdx !== idx;
          const isJustMoved = !hasSelection && stage2LastMovedIds.includes(item.id);

          let cardClass = "bg-white hover:bg-indigo-50/40 border-slate-200 text-slate-800 shadow-xs";
          let badgeClass = "bg-indigo-50 text-indigo-700 border border-indigo-200";
          let statusPill = "";

          if (isReadOnly) {
            cardClass = "bg-slate-50 border-slate-200 text-slate-800";
          } else if (isSelected) {
            cardClass = "bg-indigo-600 text-white border-indigo-700 ring-4 ring-indigo-300 shadow-xl scale-[1.015] z-10 relative";
            badgeClass = "bg-white text-indigo-700";
            statusPill = `<span class="bg-amber-300 text-indigo-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0">กำลังเลือก</span>`;
          } else if (isTargetCandidate) {
            cardClass = "bg-indigo-50/40 hover:bg-indigo-100/70 border-2 border-dashed border-indigo-300 text-slate-800";
            statusPill = `<span class="bg-white text-indigo-600 border border-indigo-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0">แตะสลับมาที่นี่</span>`;
          } else if (isJustMoved) {
            cardClass = "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300 text-slate-900 shadow-md";
            badgeClass = "bg-emerald-600 text-white";
            statusPill = `<span class="bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0">ย้ายแล้ว</span>`;
          }

          return `
            <div 
              id="s2_item_${idx}"
              data-idx="${idx}"
              draggable="${!isReadOnly}"
              ondragstart="handleStage2DragStart(event, ${idx})"
              ondragenter="handleStage2DragEnter(event, ${idx})"
              ondragover="handleStage2DragOver(event, ${idx})"
              ondragleave="handleStage2DragLeave(event, ${idx})"
              ondrop="handleStage2Drop(event, ${idx})"
              ondragend="handleStage2DragEnd(event)"
              onclick="${isReadOnly ? "" : `handleStage2ItemClick(${idx})`}"
              class="p-3.5 md:p-4 rounded-2xl border-2 transition-all duration-150 flex items-center justify-between gap-3 select-none ${isReadOnly ? "" : "cursor-pointer"} ${cardClass}">
              
              <div class="flex items-center gap-3 flex-1 min-w-0">
                <span class="w-8 h-8 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 ${badgeClass}">
                  ${idx + 1}
                </span>
                <span class="text-sm md:text-base font-bold leading-relaxed truncate sm:whitespace-normal">${item.text}</span>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                ${statusPill}
                ${!isReadOnly && !isSelected ? `
                  <button type="button" title="เลื่อนขึ้น" onclick="event.stopPropagation(); moveStage2Item(${idx}, -1)" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 flex items-center justify-center transition-all cursor-pointer ${idx === 0 ? "opacity-25 pointer-events-none" : ""}">
                    <i class="fas fa-chevron-up text-xs"></i>
                  </button>
                  <button type="button" title="เลื่อนลง" onclick="event.stopPropagation(); moveStage2Item(${idx}, 1)" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 flex items-center justify-center transition-all cursor-pointer ${idx === stage2UserOrder.length - 1 ? "opacity-25 pointer-events-none" : ""}">
                    <i class="fas fa-chevron-down text-xs"></i>
                  </button>
                  <span class="hidden sm:flex w-6 h-8 items-center justify-center text-slate-300 cursor-grab">
                    <i class="fas fa-grip-vertical"></i>
                  </span>
                ` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-wrap justify-between items-center gap-3">
        ${isReadOnly ? `
          <div class="flex gap-2">
            ${stage2CurrentIndex > 0 ? `
              <button onclick="stage2CurrentIndex--; renderStage2Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                <i class="fas fa-chevron-left"></i> ข้อก่อนหน้า
              </button>
            ` : ""}
            ${stage2CurrentIndex < totalTasks - 1 ? `
              <button onclick="stage2CurrentIndex++; renderStage2Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer">
                ข้อถัดไป <i class="fas fa-chevron-right"></i>
              </button>
            ` : ""}
          </div>
          <button 
            onclick="renderStageSelectionHub()" 
            class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer">
            กลับแผนที่ด่าน <i class="fas fa-map-marked-alt ml-1"></i>
          </button>
        ` : `
          <div class="flex gap-2">
            <button 
              onclick="shuffleStage2Items()" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all flex items-center gap-1.5 cursor-pointer">
              <i class="fas fa-random"></i> สลับใหม่
            </button>
            <button 
              onclick="openKnowledgePopup(${stage2IsReviewMode})" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-all flex items-center gap-1.5 cursor-pointer">
              <i class="fas fa-lightbulb text-amber-500"></i> คลังความรู้ ${stage2IsReviewMode ? "(ฟรี)" : "(-100)"}
            </button>
          </div>

          <button 
            onclick="submitStage2Answer()" 
            class="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-95 cursor-pointer">
            ตรวจคำตอบ <i class="fas fa-check"></i>
          </button>
        `}
      </div>
    </div>
  `;
}

function cancelStage2Selection() {
  stage2SelectedIdx = null;
  renderStage2Task(false);
}

function handleStage2ItemClick(targetIdx) {
  if (stage2SelectedIdx === null) {
    stage2SelectedIdx = targetIdx;
    stage2LastMovedIds = [];
    renderStage2Task(false);
  } else if (stage2SelectedIdx === targetIdx) {
    stage2SelectedIdx = null;
    renderStage2Task(false);
  } else {
    const itemA = stage2UserOrder[stage2SelectedIdx];
    const itemB = stage2UserOrder[targetIdx];
    stage2UserOrder[stage2SelectedIdx] = itemB;
    stage2UserOrder[targetIdx] = itemA;
    stage2SelectedIdx = null;
    flashMovedStage2Items([itemA.id, itemB.id]);
    renderStage2Task(false);
  }
}

function moveStage2Item(idx, direction) {
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= stage2UserOrder.length) return;
  const itemA = stage2UserOrder[idx];
  const itemB = stage2UserOrder[targetIdx];
  stage2UserOrder[idx] = itemB;
  stage2UserOrder[targetIdx] = itemA;
  stage2SelectedIdx = null;
  flashMovedStage2Items([itemA.id]);
  renderStage2Task(false);
}

// Desktop Drag & Drop พร้อมไฮไลต์ตัวที่ลากค้าง + กรอบจุดที่จะวางชัดเจน
function handleStage2DragStart(e, idx) {
  stage2DraggedIdx = idx;
  stage2SelectedIdx = null;
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("text/plain", String(idx));

  setTimeout(() => {
    const el = document.getElementById(`s2_item_${idx}`);
    if (el) {
      el.classList.add("opacity-40", "border-dashed", "border-indigo-500", "scale-[0.98]");
    }
  }, 0);
}

function handleStage2DragEnter(e, idx) {
  e.preventDefault();
  if (stage2DraggedIdx === null || stage2DraggedIdx === idx) return;
  stage2DragOverIdx = idx;
  updateStage2DragTargetHighlight();
}

function handleStage2DragOver(e, idx) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  if (stage2DraggedIdx !== null && stage2DraggedIdx !== idx && stage2DragOverIdx !== idx) {
    stage2DragOverIdx = idx;
    updateStage2DragTargetHighlight();
  }
}

function handleStage2DragLeave(e, idx) {
  // ไม่ลบไฮไลต์ถ้ายังอยู่ใน child element
  if (e.currentTarget && e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return;
  if (stage2DragOverIdx === idx) {
    stage2DragOverIdx = null;
    updateStage2DragTargetHighlight();
  }
}

function updateStage2DragTargetHighlight() {
  stage2UserOrder.forEach((_, i) => {
    const el = document.getElementById(`s2_item_${i}`);
    if (!el || i === stage2DraggedIdx) return;
    if (i === stage2DragOverIdx) {
      el.classList.add("ring-4", "ring-indigo-400", "bg-indigo-100/80", "border-indigo-600", "scale-[1.01]");
    } else {
      el.classList.remove("ring-4", "ring-indigo-400", "bg-indigo-100/80", "border-indigo-600", "scale-[1.01]");
    }
  });
}

function handleStage2Drop(e, targetIdx) {
  e.preventDefault();
  if (stage2DraggedIdx === null || stage2DraggedIdx === targetIdx) {
    handleStage2DragEnd();
    return;
  }
  const itemA = stage2UserOrder[stage2DraggedIdx];
  const itemB = stage2UserOrder[targetIdx];
  stage2UserOrder[stage2DraggedIdx] = itemB;
  stage2UserOrder[targetIdx] = itemA;

  stage2DraggedIdx = null;
  stage2DragOverIdx = null;
  flashMovedStage2Items([itemA.id, itemB.id]);
  renderStage2Task(false);
}

function handleStage2DragEnd() {
  stage2DraggedIdx = null;
  stage2DragOverIdx = null;
  renderStage2Task(false);
}

function shuffleStage2Items() {
  const task = STAGE2_REORDER_TASKS[stage2CurrentIndex];
  if (!task) return;
  stage2SelectedIdx = null;
  stage2LastMovedIds = [];
  stage2UserOrder = [...task.shuffledLines].sort(() => Math.random() - 0.5);
  renderStage2Task(false);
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
      "ถูกต้อง",
      stage2IsReviewMode ? "เรียงลำดับถูกต้อง (โหมดทบทวน)" : "ได้รับ +400 คะแนน",
      "success",
      () => {
        stage2CurrentIndex++;
        stage2UserOrder = [];
        stage2SelectedIdx = null;
        stage2LastMovedIds = [];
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
      if (ranOutOfHearts) return;
    }
    showCenteredResultPopup(
      "ยังไม่ถูกต้อง",
      stage2IsReviewMode ? "ลองสลับตำแหน่งใหม่อีกครั้ง" : "หัก 1 หัวใจ ลองสลับตำแหน่งใหม่อีกครั้ง",
      "error"
    );
  }
}

function finishStage2() {
  stopStageTimer();

  if (stage2IsReviewMode) {
    showCenteredResultPopup(
      "จบทบทวนด่านที่ 2",
      `คะแนนฝึกซ้อม: ${stage2Score.toLocaleString()} คะแนน (สถิติครั้งแรกคงเดิมที่ ${(gameState.student.stageScores?.stage2 || 0).toLocaleString()} คะแนน)`,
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
    "ผ่านด่านที่ 2: เรียงร้อยคำประพันธ์",
    stage2Score,
    "ปลดล็อกด่านที่ 3 แต่งคำประพันธ์แล้ว"
  );
}
