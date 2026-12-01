/**
 * stage1.js - ด่านที่ 1: ผังผูกพันฉันทลักษณ์ (ลากเส้น SVG 4 ข้อ)
 * รองรับ: หมดเวลาพัก 10 วิแล้วเล่นต่อจุดเดิม, โหมดเล่นทบทวน (ไม่ทับสถิติครั้งแรก), กฎข้ามข้อหลังผิด 2 ครั้ง, เส้นโคลงสี่สุภาพไม่ทับวงกลม
 */

let stage1CurrentIndex = 0;
let stage1Score = 0;
let stage1Connections = [];
let stage1SelectedNode = null;
let stage1TaskWrongAttempts = 0;
let stage1IsReviewMode = false;

function initStage1(options = {}) {
  const { resume = false, reviewMode = false } = options;
  stage1IsReviewMode = Boolean(reviewMode);
  stage1Connections = [];
  stage1SelectedNode = null;
  stage1TaskWrongAttempts = 0;

  const student = gameState.student;
  if (stage1IsReviewMode) {
    if (!resume) {
      stage1CurrentIndex = 0;
      stage1Score = 0;
    }
  } else {
    const savedProg = student.stageProgress?.stage1;
    if (resume || (savedProg && typeof savedProg.currentIndex === "number" && savedProg.currentIndex > 0 && !student.tablets?.[0])) {
      stage1CurrentIndex = Math.min(savedProg?.currentIndex ?? stage1CurrentIndex, STAGE1_DIAGRAMS.length - 1);
      stage1Score = savedProg?.score ?? student.stageScores?.stage1 ?? 0;
    } else {
      stage1CurrentIndex = 0;
      stage1Score = student.stageScores?.stage1 || 0;
      saveStage1Checkpoint();
    }
  }

  gameState.activeStageNum = 1;
  gameState.activeStageReviewMode = stage1IsReviewMode;

  startStageTimer(480, () => {
    saveStage1Checkpoint();
    triggerStageTimeoutCooldown(1, stage1IsReviewMode);
  });

  renderStage1Task(false);
}

function saveStage1Checkpoint() {
  if (stage1IsReviewMode || !gameState.student) return;
  if (!gameState.student.stageProgress) gameState.student.stageProgress = {};
  gameState.student.stageProgress.stage1 = {
    currentIndex: stage1CurrentIndex,
    score: stage1Score
  };
  saveStudentData(gameState.student);
}

function renderStage1Task(isReadOnly = false) {
  const container = document.getElementById("stage1Container");
  if (!container) return;

  const totalTasks = STAGE1_DIAGRAMS.length;
  if (stage1CurrentIndex >= totalTasks && !isReadOnly) {
    finishStage1();
    return;
  }

  const diagram = STAGE1_DIAGRAMS[stage1CurrentIndex] || STAGE1_DIAGRAMS[0];
  stage1TaskWrongAttempts = 0;

  if (isReadOnly) {
    stage1Connections = diagram.correctConnections.map(req => {
      const fromNode = diagram.syllables.find(s => s.id === req.from);
      const toNode = diagram.syllables.find(s => s.id === req.to);
      return {
        fromId: req.from,
        toId: req.to,
        fromCx: fromNode ? fromNode.x : 0,
        fromCy: fromNode ? fromNode.y : 0,
        toCx: toNode ? toNode.x : 0,
        toCy: toNode ? toNode.y : 0,
        isInterStanza: req.isInterStanza || false
      };
    });
  } else {
    stage1Connections = [];
  }

  stage1SelectedNode = null;

  container.innerHTML = `
    <div class="bg-white/95 backdrop-blur-md rounded-3xl p-5 md:p-8 shadow-2xl border-2 border-emerald-400 max-w-5xl mx-auto transition-all">
      ${stage1IsReviewMode && !isReadOnly ? `
        <div class="mb-4 px-4 py-2.5 rounded-2xl bg-indigo-50 border-2 border-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-2">
          <i class="fas fa-redo-alt text-indigo-600"></i>
          <span>โหมดเล่นทบทวน (ฝึกซ้อม) — คุณสามารถเล่นซ้ำเพื่อทบทวนได้ไม่จำกัด โดยระบบจะยึดสถิติและคะแนนจากการเล่นจบครั้งแรกไว้</span>
        </div>
      ` : ""}

      <!-- Progress Bar & Header -->
      <div class="flex justify-between items-center mb-3">
        <div>
          <span class="bg-emerald-100 text-emerald-900 font-extrabold px-4 py-1.5 rounded-full text-xs md:text-sm shadow-sm">
            ข้อที่ ${stage1CurrentIndex + 1} / ${totalTasks}
          </span>
          <h3 class="text-lg md:text-xl font-extrabold text-emerald-950 mt-1">${diagram.title}</h3>
        </div>
        <span class="text-emerald-900 font-bold text-xs md:text-sm bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
          <i class="fas fa-coins text-amber-500 mr-1"></i>${stage1IsReviewMode ? "คะแนนฝึกซ้อม" : "คะแนนด่านนี้"}: <span id="s1ScoreText">${stage1Score}</span>
        </span>
      </div>

      <p class="text-gray-600 text-xs md:text-sm mb-4">
        ${isReadOnly ? '👁️ <strong>โหมดดูเฉลยทบทวนผลคะแนน</strong> (แสดงผังเส้นสัมผัสบังคับที่ถูกต้อง)' : '<i class="fas fa-hand-pointer text-emerald-600 mr-1"></i>' + diagram.subtitle}
      </p>

      <!-- SVG Drawing Canvas Container -->
      <div class="relative bg-amber-50/40 rounded-2xl p-4 border-2 border-emerald-300 shadow-inner overflow-hidden mb-6 min-h-[240px]">
        <svg 
          id="stage1SvgCanvas" 
          viewBox="0 0 540 230" 
          preserveAspectRatio="xMidYMid meet"
          class="w-full h-auto max-h-[300px] select-none block">
          
          <g id="s1LinesGroup"></g>

          <g id="s1NodesGroup">
            ${diagram.syllables.map(s => {
              const cx = s.x;
              const cy = s.y;
              const fillColor = "#dc2626";
              let badgeText = "";

              if (s.lahokhu === "ek" || s.lahokhu === "ek_target") badgeText = "เอก";
              else if (s.lahokhu === "tho" || s.lahokhu === "tho_target") badgeText = "โท";
              else if (s.lahokhu === "kru" || s.lahokhu === "kru_target") badgeText = "ั";
              else if (s.lahokhu === "lahu" || s.lahokhu === "lahu_target") badgeText = "ุ";

              let parensMarkup = "";
              if (s.inParens === "left") {
                parensMarkup = `<text x="${cx - 15}" y="${cy + 4}" fill="#334155" font-size="16" font-weight="900" pointer-events="none">(</text>`;
              } else if (s.inParens === "right") {
                parensMarkup = `<text x="${cx + 13}" y="${cy + 4}" fill="#334155" font-size="16" font-weight="900" pointer-events="none">)</text>`;
              }

              return `
                <g 
                  class="${isReadOnly ? "cursor-default" : "cursor-pointer"}" 
                  ${isReadOnly ? "" : `onclick="handleStage1NodeClick('${s.id}', ${cx}, ${cy})"`}>
                  <circle cx="${cx}" cy="${cy}" r="18" fill="transparent" />
                  ${parensMarkup}
                  <circle 
                    id="node_circle_${s.id}" 
                    cx="${cx}" 
                    cy="${cy}" 
                    r="7.5" 
                    fill="${fillColor}" 
                    stroke="#ffffff" 
                    stroke-width="1.5" />
                  ${badgeText ? `
                    <text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="bold" pointer-events="none">${badgeText}</text>
                  ` : ""}
                </g>
              `;
            }).join("")}
          </g>
        </svg>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-wrap justify-between items-center gap-3">
        ${isReadOnly ? `
          <div class="flex gap-2">
            ${stage1CurrentIndex > 0 ? `
              <button onclick="stage1CurrentIndex--; renderStage1Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer">
                <i class="fas fa-chevron-left"></i> ข้อก่อนหน้า
              </button>
            ` : ""}
            ${stage1CurrentIndex < totalTasks - 1 ? `
              <button onclick="stage1CurrentIndex++; renderStage1Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white cursor-pointer">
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
              onclick="clearStage1Lines()" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-red-100 hover:bg-red-200 text-red-700 transition-all flex items-center gap-1 cursor-pointer shadow-sm">
              <i class="fas fa-trash-alt"></i> ล้างเส้นทั้งหมด
            </button>
            <button 
              onclick="openKnowledgePopup(${stage1IsReviewMode})" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 transition-all flex items-center gap-1 cursor-pointer shadow-sm">
              <i class="fas fa-lightbulb text-amber-500"></i> เปิดคลังความรู้ ${stage1IsReviewMode ? "(ฟรีในโหมดทบทวน)" : "(-100 คะแนน)"}
            </button>
          </div>

          <button 
            onclick="submitStage1Answer()" 
            class="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 active:scale-95 cursor-pointer">
            ตรวจคำตอบ <i class="fas fa-check"></i>
          </button>
        `}
      </div>
    </div>
  `;

  redrawStage1Lines();
}

function handleStage1NodeClick(nodeId, cx, cy) {
  if (!stage1SelectedNode) {
    stage1SelectedNode = { id: nodeId, cx, cy };
    highlightStage1Node(nodeId, true);
    showToast("📍 เลือกจุดเริ่มต้นแล้ว แตะจุดปลายทางเพื่อโยงเส้นสัมผัส", "info");
  } else {
    if (stage1SelectedNode.id === nodeId) {
      highlightStage1Node(nodeId, false);
      stage1SelectedNode = null;
      return;
    }

    const fromId = stage1SelectedNode.id;
    const toId = nodeId;

    const existingIdx = stage1Connections.findIndex(
      c => (c.fromId === fromId && c.toId === toId) || (c.fromId === toId && c.toId === fromId)
    );

    if (existingIdx >= 0) {
      stage1Connections.splice(existingIdx, 1);
    } else {
      const diagram = STAGE1_DIAGRAMS[stage1CurrentIndex];
      const reqMatch = diagram.correctConnections.find(
        r => (r.from === fromId && r.to === toId) || (r.from === toId && r.to === fromId)
      );

      stage1Connections.push({
        fromId,
        toId,
        fromCx: stage1SelectedNode.cx,
        fromCy: stage1SelectedNode.cy,
        toCx: cx,
        toCy: cy,
        isInterStanza: reqMatch ? reqMatch.isInterStanza || false : false
      });
    }

    highlightStage1Node(stage1SelectedNode.id, false);
    stage1SelectedNode = null;
    redrawStage1Lines();
  }
}

function highlightStage1Node(nodeId, isSelected) {
  const el = document.getElementById(`node_circle_${nodeId}`);
  if (!el) return;
  if (isSelected) {
    el.setAttribute("stroke", "#f59e0b");
    el.setAttribute("stroke-width", "3.5");
    el.setAttribute("fill", "#f59e0b");
  } else {
    el.setAttribute("stroke", "#ffffff");
    el.setAttribute("stroke-width", "1.5");
    el.setAttribute("fill", "#dc2626");
  }
}

function redrawStage1Lines() {
  const linesGroup = document.getElementById("s1LinesGroup");
  if (!linesGroup) return;

  const currentDiagram = STAGE1_DIAGRAMS[stage1CurrentIndex] || STAGE1_DIAGRAMS[0];
  const isKhlong = currentDiagram.id === "khlong_4";
  const isInthanawichian = currentDiagram.id === "inthanawichian_11";

  linesGroup.innerHTML = stage1Connections.map(c => {
    const x1 = c.fromCx;
    const y1 = c.fromCy;
    const x2 = c.toCx;
    const y2 = c.toCy;

    let pathData = "";

    if (c.isInterStanza) {
      const rightX = Math.max(x1, x2) + 20;
      pathData = `M ${x1} ${y1} H ${rightX} V ${y2} H ${x2}`;
    } else if (isKhlong) {
      if ((c.fromId === "k1_7" && c.toId === "k2_5") || (c.toId === "k1_7" && c.fromId === "k2_5")) {
        pathData = `M ${x1} ${y1} H 334 V 85 H ${x2}`;
      } else if ((c.fromId === "k1_7" && c.toId === "k3_5") || (c.toId === "k1_7" && c.fromId === "k3_5")) {
        pathData = `M ${x1} ${y1} H 334 V 135 H ${x2}`;
      } else if ((c.fromId === "k2_7" && c.toId === "k4_5") || (c.toId === "k2_7" && c.fromId === "k4_5")) {
        pathData = `M ${x1} ${y1} V 110 H ${x2} V ${y2}`;
      } else if (Math.abs(y1 - y2) < 10) {
        pathData = `M ${x1} ${y1} V ${y1 - 15} H ${x2} V ${y2}`;
      } else {
        const midY = (y1 + y2) / 2;
        pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
      }
    } else if (isInthanawichian) {
      if (Math.abs(y1 - y2) > 10) {
        const midY = (y1 + y2) / 2;
        pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
      } else {
        const midY = y1 - 15;
        pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
      }
    } else if (Math.abs(y1 - y2) < 10) {
      const midY = y1 - 15;
      pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
    } else {
      const midY = (y1 + y2) / 2;
      pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
    }

    return `
      <path 
        d="${pathData}" 
        fill="none" 
        stroke="#dc2626" 
        stroke-width="2.5" 
        stroke-linecap="round" 
        stroke-linejoin="round" />
    `;
  }).join("");
}

function clearStage1Lines() {
  stage1Connections = [];
  if (stage1SelectedNode) {
    highlightStage1Node(stage1SelectedNode.id, false);
    stage1SelectedNode = null;
  }
  redrawStage1Lines();
  showToast("🗑️ ล้างเส้นทั้งหมดเรียบร้อยแล้ว", "info");
}

function evaluateStage1Connections(diagramId, connections) {
  function hasLine(fromList, toList) {
    const froms = Array.isArray(fromList) ? fromList : [fromList];
    const tos = Array.isArray(toList) ? toList : [toList];
    return connections.some(c => {
      const match1 = froms.includes(c.fromId) && tos.includes(c.toId);
      const match2 = tos.includes(c.fromId) && froms.includes(c.toId);
      return match1 || match2;
    });
  }

  let missingCount = 0;

  if (diagramId === "klon_8") {
    if (!hasLine(["g1_8"], ["g2_3", "g2_5"])) missingCount++;
    if (!hasLine(["g2_8"], ["g3_8", "g3_1"])) missingCount++;
    if (!hasLine(["g3_8", "g3_1"], ["g4_3", "g4_5"])) missingCount++;
    if (!hasLine(["g4_8"], ["g6_8", "g5_8", "g6_3", "g6_5", "g7_8", "g7_1"])) missingCount++;
    if (!hasLine(["g5_8", "g4_8"], ["g6_3", "g6_5"])) missingCount++;
    if (!hasLine(["g6_8"], ["g7_8", "g7_1"])) missingCount++;
    if (!hasLine(["g7_8", "g7_1"], ["g8_3", "g8_5"])) missingCount++;
    return { isCorrect: missingCount === 0 };
  }

  if (diagramId === "kap_11") {
    if (!hasLine(["w1_5"], ["w2_1", "w2_2", "w2_3"])) missingCount++;
    if (!hasLine(["w2_6"], ["w3_5"])) missingCount++;
    if (!hasLine(["w4_6"], ["w6_6", "w5_5"])) missingCount++;
    if (!hasLine(["w5_5"], ["w6_1", "w6_2", "w6_3"])) missingCount++;
    if (!hasLine(["w6_6"], ["w7_5"])) missingCount++;
    return { isCorrect: missingCount === 0 };
  }

  if (diagramId === "khlong_4") {
    if (!hasLine(["k1_7"], ["k2_5"])) missingCount++;
    if (!hasLine(["k1_7"], ["k3_5"])) missingCount++;
    if (!hasLine(["k2_7"], ["k4_5"])) missingCount++;
    return { isCorrect: missingCount === 0 };
  }

  if (diagramId === "inthanawichian_11") {
    if (!hasLine(["i1_5"], ["i1_8"])) missingCount++;
    if (!hasLine(["i1_11"], ["i2_5"])) missingCount++;
    if (!hasLine(["i2_11"], ["i3_11", "i3_5"])) missingCount++;
    if (!hasLine(["i3_5"], ["i3_8"])) missingCount++;
    if (!hasLine(["i3_11"], ["i4_5"])) missingCount++;
    return { isCorrect: missingCount === 0 };
  }

  return { isCorrect: true };
}

function submitStage1Answer() {
  const diagram = STAGE1_DIAGRAMS[stage1CurrentIndex];

  if (stage1Connections.length === 0) {
    showToast("⚠️ กรุณาลากเส้นสัมผัสอย่างน้อย 1 เส้นก่อนกดตรวจคำตอบครับ", "warning");
    return;
  }

  const result = evaluateStage1Connections(diagram.id, stage1Connections);

  if (result.isCorrect) {
    stage1Score += 400;
    if (!stage1IsReviewMode) {
      addScore(400);
    }

    showCenteredResultPopup(
      "✨ ถูกต้องสมบูรณ์!",
      stage1IsReviewMode
        ? "คุณลากเส้นสัมผัสบังคับได้ถูกต้อง! (โหมดทบทวน: ไม่เปลี่ยนแปลงสถิติครั้งแรก)"
        : "คุณลากเส้นสัมผัสบังคับได้ถูกต้องตามผังฉาก! ได้รับ +400 คะแนน",
      "success",
      () => {
        stage1CurrentIndex++;
        if (!stage1IsReviewMode) {
          if (!gameState.student.stageScores) gameState.student.stageScores = {};
          gameState.student.stageScores.stage1 = stage1Score;
          saveStage1Checkpoint();
        }
        renderStage1Task(false);
      }
    );
  } else {
    stage1TaskWrongAttempts++;

    if (!stage1IsReviewMode) {
      const ranOutOfHearts = decrementHeart(1);
      if (ranOutOfHearts) return; // ระบบจะพัก 10 วิแล้วกลับมาต่อข้อนี้ให้อัตโนมัติ
    }

    if (stage1TaskWrongAttempts >= 2) {
      showCenteredResultPopup(
        "⚠️ พยายามได้ดีมากครับ!",
        "คุณพยายามโยงเส้นในข้อนี้อย่างเต็มที่แล้ว! ระบบนำคุณเข้าสู่ภารกิจข้อถัดไปเรียบร้อยครับ",
        "warning",
        () => {
          stage1CurrentIndex++;
          if (!stage1IsReviewMode) {
            if (!gameState.student.stageScores) gameState.student.stageScores = {};
            gameState.student.stageScores.stage1 = stage1Score;
            saveStage1Checkpoint();
          }
          renderStage1Task(false);
        }
      );
    } else {
      showCenteredResultPopup(
        "❌ เส้นสัมผัสยังไม่ถูกต้อง!",
        stage1IsReviewMode
          ? "เส้นสัมผัสยังไม่ถูกต้องตามฉันทลักษณ์ ลองตรวจสอบผังและโยงใหม่อีกครั้งครับ!"
          : "เส้นสัมผัสยังไม่ถูกต้องตามฉันทลักษณ์ หัก 1 หัวใจ ลองตรวจสอบผังและโยงใหม่อีกครั้งครับ!",
        "error"
      );
    }
  }
}

function finishStage1() {
  stopStageTimer();

  if (stage1IsReviewMode) {
    showCenteredResultPopup(
      "🔄 จบการทบทวนด่านที่ 1!",
      `คุณเล่นทบทวนผังผูกพันฉันทลักษณ์ครบทั้ง 4 ข้อแล้ว (คะแนนฝึกซ้อมรอบนี้: ${stage1Score.toLocaleString()} คะแนน | สถิติครั้งแรกของคุณยังคงเดิมที่ ${(gameState.student.stageScores?.stage1 || 0).toLocaleString()} คะแนน)`,
      "success",
      () => {
        switchScreen("game");
      }
    );
    return;
  }

  if (!gameState.student.tablets) gameState.student.tablets = [false, false, false];
  gameState.student.tablets[0] = true;
  gameState.student.currentStage = Math.max(gameState.student.currentStage || 1, 2);
  if (!gameState.student.stageScores) gameState.student.stageScores = {};
  gameState.student.stageScores.stage1 = stage1Score;
  if (gameState.student.stageProgress) {
    gameState.student.stageProgress.stage1 = { currentIndex: 0, score: stage1Score };
  }
  saveStudentData(gameState.student);
  logAccessEvent("STAGE_COMPLETE", gameState.student, { stage: 1, stageScore: stage1Score });

  updateTabletBadgesUI();

  showStageCompleteModal(
    "1",
    "ศิลาแห่งฉันทลักษณ์ (ชิ้นที่ 1 / 3)",
    stage1Score,
    "ยอดเยี่ยมมาก! คุณผ่านด่านที่ 1 ผังผูกพันฉันทลักษณ์ ได้รับชิ้นส่วนศิลาชิ้นที่ 1 พร้อมปลดล็อกสู่ด่านที่ 2 เรียงร้อยบทร้อยกรอง!"
  );
}
