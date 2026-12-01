/**
 * stage1.js - ด่านที่ 1: ผังผูกพันฉันทลักษณ์ (ลากเส้น SVG 4 ข้อ)
 * ระบบตรวจเข้มงวดตามหลักฉันทลักษณ์ (ห้ามมีเส้นผิดเกิน, รองรับการโยงต่อกัน/แตกแขนงในกลุ่มสัมผัสเดียวกัน)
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
    <div class="glass-card rounded-3xl p-5 md:p-8 max-w-5xl mx-auto transition-all">
      ${stage1IsReviewMode && !isReadOnly ? `
        <div class="mb-4 px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-2">
          <i class="fas fa-redo-alt text-indigo-600"></i>
          <span>โหมดทบทวน — คะแนนรอบนี้ไม่บันทึกทับสถิติครั้งแรก</span>
        </div>
      ` : ""}

      <div class="flex justify-between items-center mb-3">
        <div>
          <span class="bg-emerald-100 text-emerald-900 font-bold px-3.5 py-1 rounded-full text-xs">
            ข้อที่ ${stage1CurrentIndex + 1} / ${totalTasks}
          </span>
          <h3 class="text-lg md:text-xl font-extrabold text-slate-900 mt-1">${diagram.title}</h3>
        </div>
        <span class="text-slate-700 font-bold text-xs md:text-sm bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <i class="fas fa-coins text-amber-500 mr-1"></i>${stage1IsReviewMode ? "คะแนนฝึกซ้อม" : "คะแนนด่านนี้"}: <span id="s1ScoreText">${stage1Score}</span>
        </span>
      </div>

      <p class="text-slate-500 text-xs md:text-sm mb-4">
        ${isReadOnly ? '<i class="fas fa-eye text-indigo-600 mr-1"></i><strong>เฉลยผังสัมผัสบังคับ</strong>' : '<i class="fas fa-hand-pointer text-emerald-600 mr-1"></i>' + diagram.subtitle + " (แตะจุดต้นทางแล้วแตะจุดปลายทาง / แตะซ้ำคู่เดิมเพื่อลบเส้น)"}
      </p>

      <!-- SVG Drawing Canvas -->
      <div class="relative bg-[#f8faff] rounded-2xl p-4 border border-indigo-200/80 shadow-inner overflow-hidden mb-6 min-h-[250px]">
        <svg 
          id="stage1SvgCanvas" 
          viewBox="0 0 540 235" 
          preserveAspectRatio="xMidYMid meet"
          class="w-full h-auto max-h-[320px] select-none block">
          
          <g id="s1LinesGroup"></g>

          <g id="s1NodesGroup">
            ${diagram.syllables.map(s => {
              const cx = s.x;
              const cy = s.y;
              const fillColor = "#dc2626";
              let badgeMarkup = "";

              if (s.lahokhu === "ek" || s.lahokhu === "ek_target") {
                badgeMarkup = `<text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="#334155" font-size="11" font-weight="800" pointer-events="none">เอก</text>`;
              } else if (s.lahokhu === "tho" || s.lahokhu === "tho_target") {
                badgeMarkup = `<text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="#4f46e5" font-size="11" font-weight="800" pointer-events="none">โท</text>`;
              } else if (s.lahokhu === "kru" || s.lahokhu === "kru_target") {
                badgeMarkup = `<text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="#334155" font-size="12" font-weight="800" pointer-events="none">ั</text>`;
              } else if (s.lahokhu === "lahu" || s.lahokhu === "lahu_target") {
                badgeMarkup = `<text x="${cx}" y="${cy + 19}" text-anchor="middle" fill="#334155" font-size="12" font-weight="800" pointer-events="none">ุ</text>`;
              }

              let parensMarkup = "";
              if (s.inParens === "left") {
                parensMarkup = `<text x="${cx - 17}" y="${cy + 5}" fill="#475569" font-size="17" font-weight="800" pointer-events="none">(</text>`;
              } else if (s.inParens === "right") {
                parensMarkup = `<text x="${cx + 13}" y="${cy + 5}" fill="#475569" font-size="17" font-weight="800" pointer-events="none">)</text>`;
              }

              return `
                <g 
                  class="${isReadOnly ? "cursor-default" : "cursor-pointer"}" 
                  ${isReadOnly ? "" : `onclick="handleStage1NodeClick('${s.id}', ${cx}, ${cy})"`}>
                  <circle cx="${cx}" cy="${cy}" r="16" fill="transparent" />
                  ${parensMarkup}
                  <circle 
                    id="node_circle_${s.id}" 
                    cx="${cx}" 
                    cy="${cy}" 
                    r="7.5" 
                    fill="${fillColor}" 
                    stroke="#ffffff" 
                    stroke-width="1.6" />
                  ${badgeMarkup}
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
              <button onclick="stage1CurrentIndex--; renderStage1Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                <i class="fas fa-chevron-left"></i> ข้อก่อนหน้า
              </button>
            ` : ""}
            ${stage1CurrentIndex < totalTasks - 1 ? `
              <button onclick="stage1CurrentIndex++; renderStage1Task(true);" class="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer">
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
              onclick="clearStage1Lines()" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-all flex items-center gap-1.5 cursor-pointer">
              <i class="fas fa-trash-alt"></i> ล้างเส้น
            </button>
            <button 
              onclick="openKnowledgePopup(${stage1IsReviewMode})" 
              class="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-all flex items-center gap-1.5 cursor-pointer">
              <i class="fas fa-lightbulb text-amber-500"></i> คลังความรู้ ${stage1IsReviewMode ? "(ฟรี)" : "(-100)"}
            </button>
          </div>

          <button 
            onclick="submitStage1Answer()" 
            class="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-95 cursor-pointer">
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
        isInterStanza: reqMatch ? Boolean(reqMatch.isInterStanza) : false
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
    el.setAttribute("stroke", "#4f46e5");
    el.setAttribute("stroke-width", "3.5");
    el.setAttribute("fill", "#f59e0b");
  } else {
    el.setAttribute("stroke", "#ffffff");
    el.setAttribute("stroke-width", "1.6");
    el.setAttribute("fill", "#dc2626");
  }
}

function redrawStage1Lines() {
  const linesGroup = document.getElementById("s1LinesGroup");
  if (!linesGroup) return;

  const currentDiagram = STAGE1_DIAGRAMS[stage1CurrentIndex] || STAGE1_DIAGRAMS[0];
  const isKhlong = currentDiagram.id === "khlong_4";
  const isInthanawichian = currentDiagram.id === "inthanawichian_11";
  const isKlon = currentDiagram.id === "klon_8";

  linesGroup.innerHTML = stage1Connections.map(c => {
    const x1 = c.fromCx;
    const y1 = c.fromCy;
    const x2 = c.toCx;
    const y2 = c.toCy;
    const pair = (a, b) => (c.fromId === a && c.toId === b) || (c.fromId === b && c.toId === a);

    let pathData = "";

    // 1. สัมผัสระหว่างบท (เส้นด้านขวาสุด)
    if (c.isInterStanza || pair("w4_6", "w6_6") || pair("g4_8", "g6_8") || pair("i2_11", "i3_11")) {
      const rightX = Math.max(x1, x2) + 22;
      pathData = `M ${x1} ${y1} H ${rightX} V ${y2} H ${x2}`;
    }
    // 2. โคลงสี่สุภาพ (วิ่งผ่านช่องว่างกลาง ไม่ทับจุดใดเลย)
    else if (isKhlong) {
      if (pair("k1_7", "k2_5")) {
        pathData = `M 348 36 V 62 H 172 V 88`;
      } else if (pair("k1_7", "k3_5")) {
        pathData = `M 348 36 V 62 H 238 V 140 H 172`;
      } else if (pair("k2_5", "k3_5")) {
        pathData = `M 172 88 H 238 V 140 H 172`;
      } else if (pair("k2_7", "k4_5")) {
        pathData = `M 348 88 V 114 H 272 V 192 H 172`;
      } else if (Math.abs(y1 - y2) < 10) {
        pathData = `M ${x1} ${y1} V ${y1 - 16} H ${x2} V ${y2}`;
      } else {
        const midY = (y1 + y2) / 2;
        pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
      }
    }
    // 3. กลอนแปด (เชื่อมบรรทัด 1-2 และ 3-4 ที่แกนกลางเดียวกันสวยงาม)
    else if (isKlon) {
      if (Math.abs(y1 - y2) < 10) {
        // วรรคเดียวกัน (เช่น g1_8 -> g2_3) หรือข้ามวรรคแถวเดียวกัน (เช่น g3_8 -> g4_3)
        if (y1 === 80 || y1 === 180) {
          const barY = y1 - 25;
          pathData = `M ${x1} ${y1} V ${barY} H ${x2} V ${y2}`;
        } else {
          const barY = y1 - 16;
          pathData = `M ${x1} ${y1} V ${barY} H ${x2} V ${y2}`;
        }
      } else {
        const midY = (y1 + y2) / 2;
        pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
      }
    }
    // 4. อินทรวิเชียรฉันท์ 11 (หลบสัญลักษณ์ ครุ/ลหุ)
    else if (isInthanawichian) {
      if (Math.abs(y1 - y2) < 10) {
        const topY = y1 - 22;
        pathData = `M ${x1} ${y1} V ${topY} H ${x2} V ${y2}`;
      } else {
        const midY = (y1 + y2) / 2;
        pathData = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
      }
    }
    // 5. กาพย์ยานี 11 และทั่วไป
    else if (Math.abs(y1 - y2) < 10) {
      const midY = y1 - 16;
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
        stroke-width="2.4" 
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
}

/**
 * ตรวจคำตอบแบบเข้มงวดตามหลักฉันทลักษณ์:
 * 1) กลุ่มสัมผัสทุกกลุ่มต้องเชื่อมถึงกันครบ (รองรับทั้งโยงต่อเป็นสายโซ่ A-B-C และโยงแตกแขนง A-B, A-C)
 * 2) ห้ามมีเส้นผิดเกินที่อยู่นอกกลุ่มสัมผัสที่ถูกต้อง
 */
function evaluateStage1Connections(diagramId, connections) {
  if (!Array.isArray(connections) || connections.length === 0) {
    return { isCorrect: false };
  }

  // ตรวจสอบว่ากลุ่มจุด slots (แต่ละ slot มีชุด node ที่ยอมรับได้) ถูกเชื่อมถึงกันทั้งหมดด้วยเส้นที่อยู่ในกลุ่มนั้นเท่านั้น
  function verifyStrictRhymeGroups(groupSpecs) {
    // 1. ตรวจทุกเส้นที่นักเรียนลาก ต้องเชื่อม 2 จุดที่อยู่ใน "กลุ่มเดียวกัน" อย่างน้อย 1 กลุ่ม
    for (const c of connections) {
      const validEdge = groupSpecs.some(spec => {
        const idxA = spec.findIndex(slot => slot.includes(c.fromId));
        const idxB = spec.findIndex(slot => slot.includes(c.toId));
        return idxA !== -1 && idxB !== -1 && idxA !== idxB;
      });
      if (!validEdge) {
        return { isCorrect: false, reason: "invalid_edge" };
      }
    }

    // 2. สำหรับแต่ละกลุ่มสัมผัส ต้องมีเส้นเชื่อมให้ทุก slot ในกลุ่มนั้นเชื่อมถึงกันหมด (Connected Component)
    for (const spec of groupSpecs) {
      // หา edges ที่เป็นของกลุ่มนี้
      const groupEdges = connections.filter(c => {
        const idxA = spec.findIndex(slot => slot.includes(c.fromId));
        const idxB = spec.findIndex(slot => slot.includes(c.toId));
        return idxA !== -1 && idxB !== -1 && idxA !== idxB;
      });

      // สร้างกราฟระดับ slot index (0 .. spec.length-1)
      const adj = Array.from({ length: spec.length }, () => new Set());
      const usedPerSlot = Array.from({ length: spec.length }, () => new Set());
      groupEdges.forEach(c => {
        const idxA = spec.findIndex(slot => slot.includes(c.fromId));
        const idxB = spec.findIndex(slot => slot.includes(c.toId));
        adj[idxA].add(idxB);
        adj[idxB].add(idxA);
        usedPerSlot[idxA].add(c.fromId);
        usedPerSlot[idxB].add(c.toId);
      });

      // ห้ามโยงพร้อมกันทั้งคำที่ 3 และคำที่ 5 ในวรรคเดียวกัน (เช่น โยงทั้ง g2_3 และ g2_5)
      if (usedPerSlot.some(s => s.size > 1)) {
        return { isCorrect: false, reason: "duplicate_slot_target" };
      }

      // BFS จาก slot 0 ต้องไปถึงทุก slot ในกลุ่มนี้
      const visited = new Set([0]);
      const queue = [0];
      while (queue.length > 0) {
        const u = queue.shift();
        for (const v of adj[u]) {
          if (!visited.has(v)) {
            visited.add(v);
            queue.push(v);
          }
        }
      }
      if (visited.size !== spec.length) {
        return { isCorrect: false, reason: "missing_connection" };
      }
    }

    return { isCorrect: true };
  }

  // 1. กาพย์ยานี 11 (2 บท): 5 เส้นบังคับ
  if (diagramId === "kap_11") {
    return verifyStrictRhymeGroups([
      [["w1_5"], ["w2_1", "w2_2", "w2_3"]],
      [["w2_6"], ["w3_5"]],
      [["w4_6"], ["w6_6"]],
      [["w5_5"], ["w6_1", "w6_2", "w6_3"]],
      [["w6_6"], ["w7_5"]]
    ]);
  }

  // 2. โคลงสี่สุภาพ (1 บท): กลุ่มเอก/สัมผัส 2 กลุ่ม (k1_7-k2_5-k3_5 และ k2_7-k4_5)
  if (diagramId === "khlong_4") {
    return verifyStrictRhymeGroups([
      [["k1_7"], ["k2_5"], ["k3_5"]],
      [["k2_7"], ["k4_5"]]
    ]);
  }

  // 3. กลอนแปด (2 บท): 5 กลุ่มสัมผัส (รองรับคำที่ 3 หรือคำที่ 5 และรองรับทั้งโยงต่อกัน/แตกแขนงในกลุ่ม 3 จุด)
  if (diagramId === "klon_8") {
    return verifyStrictRhymeGroups([
      [["g1_8"], ["g2_3", "g2_5"]],
      [["g2_8"], ["g3_8"], ["g4_3", "g4_5"]],
      [["g4_8"], ["g6_8"]],
      [["g5_8"], ["g6_3", "g6_5"]],
      [["g6_8"], ["g7_8"], ["g8_3", "g8_5"]]
    ]);
  }

  // 4. อินทรวิเชียรฉันท์ 11 (2 บท): ยอมรับทั้งคำท้ายวรรค 2 (คำที่ 6) และคำที่ 5 (กันพลาดเวลาเทียบภาพเดิม)
  if (diagramId === "inthanawichian_11") {
    return verifyStrictRhymeGroups([
      [["i1_5"], ["i1_8"]],
      [["i1_11", "i1_10"], ["i2_5"]],
      [["i2_11"], ["i3_11"]],
      [["i3_5"], ["i3_8"]],
      [["i3_11", "i3_10"], ["i4_5"]]
    ]);
  }

  return { isCorrect: false };
}

function submitStage1Answer() {
  const diagram = STAGE1_DIAGRAMS[stage1CurrentIndex];

  if (stage1Connections.length === 0) {
    showToast("กรุณาโยงเส้นสัมผัสก่อนกดตรวจคำตอบ", "warning");
    return;
  }

  const result = evaluateStage1Connections(diagram.id, stage1Connections);

  if (result.isCorrect) {
    stage1Score += 400;
    if (!stage1IsReviewMode) {
      addScore(400);
    }

    showCenteredResultPopup(
      "ถูกต้อง",
      stage1IsReviewMode ? "ถูกต้อง (โหมดทบทวน)" : "ได้รับ +400 คะแนน",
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
      if (ranOutOfHearts) return;
    }

    if (stage1TaskWrongAttempts >= 2) {
      showCenteredResultPopup(
        "ข้ามไปข้อถัดไป",
        "ตอบผิดครบ 2 ครั้ง ระบบพาไปข้อถัดไป",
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
        "ยังไม่ถูกต้อง",
        stage1IsReviewMode ? "ลองตรวจสอบผังและโยงใหม่อีกครั้ง" : "หัก 1 หัวใจ ลองโยงใหม่อีกครั้ง",
        "error"
      );
    }
  }
}

function finishStage1() {
  stopStageTimer();

  if (stage1IsReviewMode) {
    showCenteredResultPopup(
      "จบทบทวนด่านที่ 1",
      `คะแนนฝึกซ้อม: ${stage1Score.toLocaleString()} คะแนน (สถิติครั้งแรกคงเดิมที่ ${(gameState.student.stageScores?.stage1 || 0).toLocaleString()} คะแนน)`,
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
    "ผ่านด่านที่ 1: ผังฉันทลักษณ์",
    stage1Score,
    "ปลดล็อกด่านที่ 2 เรียงร้อยคำประพันธ์แล้ว"
  );
}
