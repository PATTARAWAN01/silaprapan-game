/**
 * admin.js - ระบบหลังบ้านสำหรับครู (Password nwsp1234)
 * รองรับ: กำหนดปีการศึกษาที่เปิดใช้งาน, นำเข้าไฟล์ CSV รายชื่อนักเรียนแยกปีการศึกษา, ดูคะแนนก่อนเรียน-หลังเรียนและ 3 ด่าน, กรองห้อง, ตรวจด่าน 3, ส่งออก CSV/Excel, และดู Access Logs
 */

let isAdminAuthenticated = false;
let adminViewTab = "school"; // "school" หรือ "guest"
let adminSelectedYear = null;
let adminSelectedRoom = "ALL";
let adminShowAllRoster = true; // แสดงทุกคนในรายชื่อ (รวมคนที่ยังไม่เข้าเล่น)
let adminParsedImportData = null;

function initAdminPanel() {
  if (!isAdminAuthenticated) {
    promptAdminPassword();
  } else {
    renderAdminDashboard();
  }
}

function promptAdminPassword() {
  const container = document.getElementById("adminContainer");
  if (!container) return;

  container.innerHTML = `
    <div class="glass-card rounded-3xl p-8 max-w-md mx-auto text-center my-8 animate-scale-up">
      <div class="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600 text-2xl shadow-sm border border-indigo-200/80">
        <i class="fas fa-user-shield"></i>
      </div>

      <h3 class="text-2xl font-extrabold text-slate-900 mb-2">เข้าสู่ระบบหลังบ้านสำหรับครู</h3>
      <p class="text-xs text-slate-500 mb-6">กรุณาระบุรหัสผ่านเข้าใช้งานระบบจัดการรายชื่อนักเรียน ปีการศึกษา และผลคะแนน</p>

      <form onsubmit="handleAdminLogin(event)" class="space-y-4">
        <div>
          <input 
            type="password" 
            id="adminPasswordInput"
            placeholder="ป้อนรหัสผ่าน..."
            required
            class="w-full p-4 rounded-2xl border border-slate-300 bg-slate-50/70 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 text-center text-lg font-bold tracking-widest text-indigo-950 transition-all outline-none"
          />
        </div>

        <button 
          type="submit"
          class="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold p-4 rounded-2xl shadow-lg shadow-indigo-500/25 hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
          <i class="fas fa-key"></i> ยืนยันรหัสผ่าน
        </button>
      </form>
    </div>
  `;
}

function handleAdminLogin(e) {
  e.preventDefault();
  const input = document.getElementById("adminPasswordInput");
  const pwd = input ? input.value : "";

  if (pwd === "nwsp1234") {
    isAdminAuthenticated = true;
    logAccessEvent("ADMIN_LOGIN", null, { action: "ครูเข้าสู่ระบบแผงจัดการ Admin" });
    showToast("🔓 เข้าสู่ระบบหลังบ้านสำเร็จ!", "success");
    renderAdminDashboard();
  } else {
    showToast("❌ รหัสผ่านไม่ถูกต้อง! กรุณาลองใหม่อีกครั้ง", "error");
    if (input) input.value = "";
  }
}

async function renderAdminDashboard() {
  const container = document.getElementById("adminContainer");
  if (!container) return;

  const settings = await fetchSystemSettings();
  const activeYear = settings.activeAcademicYear || "2569";
  if (!adminSelectedYear) adminSelectedYear = activeYear;
  const allYears = Array.from(new Set([...(settings.academicYears || []), activeYear, adminSelectedYear])).sort((a, b) => b.localeCompare(a));

  const [roster, playedStudents, logs, guests, guestLogs] = await Promise.all([
    fetchRosterByYear(adminSelectedYear),
    fetchAllStudentsByYear(adminSelectedYear),
    fetchAllAccessLogsByYear(adminSelectedYear),
    fetchAllGuests(),
    fetchAllGuestLogs()
  ]);

  if (adminViewTab === "guest") {
    renderAdminGuestView(container, guests, guestLogs, activeYear);
    return;
  }

  // รวมรายชื่อจาก Roster + ข้อมูลผลการเล่นของปีการศึกษานั้น
  const playedMap = new Map();
  playedStudents.forEach(s => playedMap.set(String(s.studentId), s));

  const mergedRows = [];
  const seenIds = new Set();

  roster.forEach(r => {
    const sid = String(r.studentId);
    seenIds.add(sid);
    const p = playedMap.get(sid);
    mergedRows.push({
      ...r,
      ...(p || {}),
      hasLoggedIn: Boolean(p)
    });
  });

  // เพิ่มนักเรียนที่มีประวัติเล่นแต่ไม่ได้อยู่ใน roster (ถ้ามี)
  playedStudents.forEach(p => {
    const sid = String(p.studentId);
    if (!seenIds.has(sid)) {
      mergedRows.push({ ...p, hasLoggedIn: true });
    }
  });

  // เรียงตามห้อง และ เลขที่
  mergedRows.sort((a, b) => {
    const roomDiff = Number(a.room || 0) - Number(b.room || 0);
    if (roomDiff !== 0) return roomDiff;
    return Number(a.seatNo || 999) - Number(b.seatNo || 999);
  });

  const rooms = Array.from(new Set(mergedRows.map(s => String(s.room ?? "1")))).sort((a, b) => Number(a) - Number(b));

  const displayRows = mergedRows.filter(s => {
    if (adminSelectedRoom !== "ALL" && String(s.room) !== String(adminSelectedRoom)) return false;
    if (!adminShowAllRoster && !s.hasLoggedIn) return false;
    return true;
  });

  const pendingGradeCount = playedStudents.filter(s => s.stage3Submission?.submitted && !s.stage3Submission?.graded).length;
  const completedAllCount = playedStudents.filter(s => s.postTest?.completed).length;

  container.innerHTML = `
    <div class="glass-card rounded-3xl p-5 md:p-8 max-w-7xl mx-auto my-4">
      <!-- Admin Header -->
      <div class="flex flex-wrap justify-between items-center pb-5 border-b border-slate-200/80 gap-4 mb-6">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <i class="fas fa-tasks text-indigo-600"></i> แผงจัดการระบบหลังบ้าน (Teacher Dashboard)
          </h2>
          <p class="text-xs text-slate-500 mt-1">จัดการรายชื่อนักเรียนแยกตามปีการศึกษา ตรวจคำประพันธ์ด่านที่ 3 และส่งออกคะแนนก่อนเรียน-หลังเรียน</p>
        </div>

        <div class="flex flex-wrap gap-2">
          <button 
            onclick="openRosterImportModal()" 
            class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer">
            <i class="fas fa-file-csv"></i> นำเข้ารายชื่อ CSV (ปีการศึกษา)
          </button>
          <button 
            onclick="exportAdminReportCSV()" 
            class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer">
            <i class="fas fa-download"></i> ส่งออกผลคะแนน (CSV/Excel)
          </button>
          <button 
            onclick="openFirebaseConfigModal()" 
            class="bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer">
            <i class="fas fa-database"></i> Firebase
          </button>
          <button 
            onclick="isAdminAuthenticated = false; promptAdminPassword();" 
            class="bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer">
            <i class="fas fa-sign-out-alt"></i> ออกจากระบบ
          </button>
        </div>
      </div>

      <!-- Mode Switcher: นักเรียนในโรงเรียน vs บุคคลทั่วไป -->
      <div class="flex flex-wrap gap-2 mb-5">
        <button
          type="button"
          onclick="adminViewTab = 'school'; renderAdminDashboard();"
          class="px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 cursor-pointer flex items-center gap-2">
          <i class="fas fa-school"></i> นักเรียนในโรงเรียน (แยกตามปีการศึกษา)
        </button>
        <button
          type="button"
          onclick="adminViewTab = 'guest'; renderAdminDashboard();"
          class="px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 cursor-pointer flex items-center gap-2">
          <i class="fas fa-globe"></i> บุคคลทั่วไป / คนนอก (${guests.length} คน)
        </button>
      </div>

      <!-- Academic Year Selector Bar -->
      <div class="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 mb-6 flex flex-wrap justify-between items-center gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <span class="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
            <i class="fas fa-calendar-alt text-amber-600"></i> ปีการศึกษาที่กำลังดู:
          </span>
          <select
            onchange="adminSelectedYear = this.value; adminSelectedRoom = 'ALL'; renderAdminDashboard();"
            class="px-3.5 py-2 rounded-xl border-2 border-amber-300 bg-white text-amber-950 font-extrabold text-sm outline-none cursor-pointer">
            ${allYears.map(y => `<option value="${y}" ${y === adminSelectedYear ? "selected" : ""}>ปีการศึกษา ${y} ${y === activeYear ? "(กำลังเปิดใช้งาน)" : ""}</option>`).join("")}
          </select>

          ${adminSelectedYear !== activeYear ? `
            <button
              onclick="handleSetActiveAcademicYear('${adminSelectedYear}')"
              class="bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow-sm cursor-pointer">
              <i class="fas fa-check-circle mr-1"></i> ตั้งปี ${adminSelectedYear} เป็นปีที่เปิดใช้งานปัจจุบัน
            </button>
          ` : `
            <span class="bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1 rounded-full text-xs font-extrabold">
              🟢 ปีการศึกษาที่นักเรียนล็อกอินใช้งานอยู่ปัจจุบัน
            </span>
          `}
        </div>

        <button
          onclick="promptAddAcademicYear()"
          class="text-xs font-bold text-amber-800 hover:text-amber-950 bg-white border border-amber-300 px-3 py-2 rounded-xl cursor-pointer">
          <i class="fas fa-plus mr-1"></i> เพิ่มปีการศึกษาใหม่
        </button>
      </div>

      <!-- Quick Summary Stats -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <div class="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-center">
          <span class="text-[11px] font-bold text-amber-800 block mb-1">รายชื่อในระบบ (ปี ${adminSelectedYear})</span>
          <span class="text-2xl font-black text-amber-950">${roster.length} คน</span>
        </div>
        <div class="bg-blue-50 p-4 rounded-2xl border border-blue-200 text-center">
          <span class="text-[11px] font-bold text-blue-800 block mb-1">เข้าสู่ระบบแล้ว</span>
          <span class="text-2xl font-black text-blue-950">${playedStudents.length} คน</span>
        </div>
        <div class="bg-purple-50 p-4 rounded-2xl border border-purple-200 text-center">
          <span class="text-[11px] font-bold text-purple-800 block mb-1">ด่าน 3 รอครูตรวจ</span>
          <span class="text-2xl font-black text-purple-950">${pendingGradeCount} รายการ</span>
        </div>
        <div class="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-center">
          <span class="text-[11px] font-bold text-emerald-800 block mb-1">จบครบ + หลังเรียน</span>
          <span class="text-2xl font-black text-emerald-950">${completedAllCount} คน</span>
        </div>
        <div class="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-center">
          <span class="text-[11px] font-bold text-rose-800 block mb-1">Access Logs</span>
          <span class="text-2xl font-black text-rose-950">${logs.length} รายการ</span>
        </div>
      </div>

      <!-- Filters for Student Table -->
      <div class="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h3 class="text-lg font-bold text-amber-950 flex items-center gap-2">
          <i class="fas fa-users text-amber-600"></i> รายชื่อและผลคะแนนนักเรียน ปีการศึกษา ${adminSelectedYear} (${displayRows.length} คน)
        </h3>

        <div class="flex flex-wrap items-center gap-3">
          <select
            onchange="adminSelectedRoom = this.value; renderAdminDashboard();"
            class="px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-amber-950 outline-none cursor-pointer">
            <option value="ALL" ${adminSelectedRoom === "ALL" ? "selected" : ""}>ทุกห้องเรียน</option>
            ${rooms.map(r => `<option value="${r}" ${String(adminSelectedRoom) === r ? "selected" : ""}>ห้อง ${r}</option>`).join("")}
          </select>

          <label class="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 cursor-pointer">
            <input type="checkbox" ${adminShowAllRoster ? "checked" : ""} onchange="adminShowAllRoster = this.checked; renderAdminDashboard();" class="rounded text-amber-600" />
            แสดงนักเรียนที่ยังไม่เข้าเล่นด้วย
          </label>
        </div>
      </div>

      <!-- Students Table -->
      <div class="overflow-x-auto rounded-2xl border border-amber-200 shadow-sm mb-8 max-h-[520px]">
        <table class="w-full text-xs md:text-sm text-left text-gray-700">
          <thead class="text-xs text-amber-950 bg-amber-100 uppercase font-extrabold sticky top-0 z-10">
            <tr>
              <th class="px-3 py-3 border-b text-center">ห้อง/เลขที่</th>
              <th class="px-3 py-3 border-b">เลขประจำตัว</th>
              <th class="px-3 py-3 border-b">ชื่อ-สกุล</th>
              <th class="px-3 py-3 border-b text-center">ก่อนเรียน (15)</th>
              <th class="px-3 py-3 border-b text-center">หลังเรียน (15)</th>
              <th class="px-3 py-3 border-b text-center">ด่าน 1 / 2</th>
              <th class="px-3 py-3 border-b text-center">ด่าน 3 (แต่งกลอน)</th>
              <th class="px-3 py-3 border-b text-center">คะแนนเกมรวม</th>
              <th class="px-3 py-3 border-b text-center">จัดการ</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-amber-100 bg-white">
            ${displayRows.length === 0 ? `
              <tr>
                <td colspan="9" class="text-center py-8 text-gray-400 italic">ไม่พบข้อมูลนักเรียนตามเงื่อนไขที่เลือก</td>
              </tr>
            ` : displayRows.map(s => {
              const hasSub = s.stage3Submission?.submitted;
              const isGraded = s.stage3Submission?.graded;
              const preText = s.preTest?.completed ? `${s.preTest.score}/15` : `<span class="text-gray-400">-</span>`;
              const postText = s.postTest?.completed
                ? `<span class="text-emerald-700 font-extrabold">${s.postTest.score}/15</span>`
                : `<span class="text-gray-400">-</span>`;

              return `
                <tr class="hover:bg-amber-50/50 transition-colors ${!s.hasLoggedIn ? "opacity-65 bg-slate-50/40" : ""}">
                  <td class="px-3 py-2.5 text-center text-xs font-bold text-gray-600">
                    ${s.grade || "ม.5"}/${s.room ?? "-"} <span class="text-gray-400">(#${s.seatNo || "-"})</span>
                  </td>
                  <td class="px-3 py-2.5 font-mono font-bold text-amber-900">${s.studentId}</td>
                  <td class="px-3 py-2.5 font-bold text-gray-900">
                    ${s.prefix || ""}${s.fullName || ""}
                    ${!s.hasLoggedIn ? `<span class="ml-1 text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">ยังไม่เข้าเล่น</span>` : ""}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono font-bold text-indigo-700">${preText}</td>
                  <td class="px-3 py-2.5 text-center font-mono">${postText}</td>
                  <td class="px-3 py-2.5 text-center text-xs font-mono">
                    ${s.hasLoggedIn ? `${s.stageScores?.stage1 || 0} / ${s.stageScores?.stage2 || 0}` : "-"}
                  </td>
                  <td class="px-3 py-2.5 text-center text-xs">
                    ${!hasSub ? `<span class="text-gray-400">-</span>` :
                      !isGraded ? `<button onclick="openGradingModal('${s.studentId}', '${adminSelectedYear}')" class="bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold px-3 py-1 rounded-full animate-pulse cursor-pointer"><i class="fas fa-pen"></i> รอครูตรวจ</button>` :
                      `<button onclick="openGradingModal('${s.studentId}', '${adminSelectedYear}')" class="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold px-2.5 py-1 rounded-full cursor-pointer">✅ +${s.stageScores?.stage3 || 0}</button>`}
                  </td>
                  <td class="px-3 py-2.5 text-center font-extrabold text-amber-700 font-mono">
                    ${s.hasLoggedIn ? (s.score || 0).toLocaleString() : "-"}
                  </td>
                  <td class="px-3 py-2.5 text-center">
                    ${s.hasLoggedIn ? `
                      <button 
                        onclick="confirmDeleteStudent('${s.studentId}', '${(s.fullName || "").replace(/'/g, "")}', '${adminSelectedYear}')"
                        title="รีเซ็ต/ลบสถิติการเล่นของนักเรียนคนนี้"
                        class="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-all cursor-pointer">
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    ` : `<span class="text-gray-300">-</span>`}
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>

      <!-- Access Logs Table -->
      <h3 class="text-lg font-bold text-amber-950 mb-4 flex items-center gap-2 pt-4 border-t border-amber-200">
        <i class="fas fa-history text-amber-600"></i> ประวัติการเข้าใช้งานและกิจกรรม ปีการศึกษา ${adminSelectedYear} (Firebase Access Logs)
      </h3>

      <div class="overflow-x-auto rounded-2xl border border-amber-200 shadow-sm max-h-80">
        <table class="w-full text-xs text-left text-gray-700">
          <thead class="text-xs text-amber-950 bg-amber-100 uppercase font-extrabold sticky top-0">
            <tr>
              <th class="px-3 py-2.5 border-b">วัน-เวลา</th>
              <th class="px-3 py-2.5 border-b">เหตุการณ์</th>
              <th class="px-3 py-2.5 border-b">เลขประจำตัว</th>
              <th class="px-3 py-2.5 border-b">ชื่อนักเรียน</th>
              <th class="px-3 py-2.5 border-b">ห้อง</th>
              <th class="px-3 py-2.5 border-b">รายละเอียด</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-amber-100 bg-white">
            ${logs.length === 0 ? `
              <tr>
                <td colspan="6" class="text-center py-6 text-gray-400 italic">ยังไม่มีประวัติการเข้าใช้งานในปีการศึกษา ${adminSelectedYear}</td>
              </tr>
            ` : logs.map(l => {
              const formattedDate = new Date(l.timestamp).toLocaleString("th-TH");
              let badgeColor = "bg-blue-100 text-blue-800";
              if (l.eventType === "LOGIN") badgeColor = "bg-emerald-100 text-emerald-800";
              if (l.eventType === "PRETEST_DONE") badgeColor = "bg-indigo-100 text-indigo-800";
              if (l.eventType === "POSTTEST_DONE") badgeColor = "bg-teal-100 text-teal-800";
              if (l.eventType === "STAGE_COMPLETE") badgeColor = "bg-purple-100 text-purple-800";
              if (l.eventType === "TIMEOUT_WAIT") badgeColor = "bg-rose-100 text-rose-800";
              if (l.eventType === "ADMIN_LOGIN" || l.eventType === "ROSTER_IMPORT") badgeColor = "bg-amber-100 text-amber-800";

              return `
                <tr class="hover:bg-amber-50/50 transition-colors">
                  <td class="px-3 py-2 text-gray-500 font-mono">${formattedDate}</td>
                  <td class="px-3 py-2"><span class="${badgeColor} font-bold px-2 py-0.5 rounded-full">${l.eventType}</span></td>
                  <td class="px-3 py-2 font-mono font-bold text-amber-900">${l.studentId || "-"}</td>
                  <td class="px-3 py-2 font-bold text-gray-800">${l.studentName || "-"}</td>
                  <td class="px-3 py-2">${l.classRoom || "-"}</td>
                  <td class="px-3 py-2 text-gray-600">${JSON.stringify(l.details || {})}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function handleSetActiveAcademicYear(year) {
  await setActiveAcademicYear(year);
  updateActiveYearUI(year);
  showToast(`✅ ตั้งปีการศึกษา ${year} เป็นปีการศึกษาที่เปิดใช้งานปัจจุบันเรียบร้อยแล้ว!`, "success");
  renderAdminDashboard();
}

async function promptAddAcademicYear() {
  const newYear = prompt("ระบุปีการศึกษาที่ต้องการเพิ่ม (เช่น 2570):", String(Number(getActiveAcademicYear()) + 1));
  if (!newYear || !/^\d{4}$/.test(newYear.trim())) {
    if (newYear !== null) showToast("⚠️ กรุณาระบุปีการศึกษาเป็นตัวเลข 4 หลักครับ (เช่น 2570)", "warning");
    return;
  }
  const y = newYear.trim();
  const settings = await fetchSystemSettings();
  const yearsSet = new Set([...(settings.academicYears || []), y]);
  const updated = { ...settings, academicYears: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)) };
  saveSystemSettingsLocal(updated);
  if (firestoreDb) {
    try {
      await firestoreDb.collection("settings").doc("game_config").set(updated, { merge: true });
    } catch (e) {}
  }
  adminSelectedYear = y;
  showToast(`📅 เพิ่มปีการศึกษา ${y} แล้ว! สามารถกดปุ่ม "นำเข้ารายชื่อ CSV" เพื่ออัปโหลดรายชื่อนักเรียนปีนี้ได้เลย`, "success");
  renderAdminDashboard();
}

// =========================================================================
// Modal นำเข้าไฟล์ CSV รายชื่อนักเรียนแยกตามปีการศึกษา
// =========================================================================

function openRosterImportModal() {
  adminParsedImportData = null;
  const existing = document.getElementById("rosterImportModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "rosterImportModal";
  modal.className = "fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4";
  modal.innerHTML = `
    <div class="bg-white rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-2xl border-2 border-emerald-400 animate-scale-up">
      <div class="flex justify-between items-center mb-4 pb-3 border-b border-emerald-100">
        <h3 class="text-xl font-extrabold text-emerald-950">
          <i class="fas fa-file-csv text-emerald-600 mr-2"></i>นำเข้ารายชื่อนักเรียน (ไฟล์ CSV)
        </h3>
        <button onclick="document.getElementById('rosterImportModal').remove()" class="text-gray-400 hover:text-gray-600 text-xl font-bold cursor-pointer">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="space-y-4 text-left">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">ปีการศึกษา (เช่น 2569, 2570):</label>
            <input type="text" id="importAcademicYear" value="${adminSelectedYear || getActiveAcademicYear()}" maxlength="4" class="w-full p-2.5 rounded-xl border-2 border-emerald-200 font-mono font-bold text-center text-emerald-950 outline-none" />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">ระดับชั้นเริ่มต้น:</label>
            <input type="text" id="importDefaultGrade" value="ม.5" class="w-full p-2.5 rounded-xl border-2 border-emerald-200 font-bold text-center text-emerald-950 outline-none" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">เลือกไฟล์รายชื่อนักเรียน (.csv รูปแบบของโรงเรียน):</label>
          <input
            type="file"
            id="importCsvFileInput"
            accept=".csv,.txt"
            onchange="handleRosterFileSelected(event)"
            class="w-full p-3 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 text-xs cursor-pointer"
          />
          <p class="text-[11px] text-gray-500 mt-1">รองรับไฟล์ CSV รายชื่อโรงเรียนหนองวัวซอพิทยาคมโดยตรง (รองรับทั้ง UTF-8 และรหัสภาษาไทย Windows-874 จาก Excel)</p>
        </div>

        <label class="inline-flex items-center gap-2 text-xs font-bold text-emerald-900 cursor-pointer">
          <input type="checkbox" id="importSetActiveCheckbox" checked class="rounded text-emerald-600" />
          ตั้งปีการศึกษานี้เป็นปีการศึกษาที่เปิดใช้งานปัจจุบันทันทีหลังนำเข้า
        </label>

        <div id="importPreviewBox" class="hidden p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2"></div>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="document.getElementById('rosterImportModal').remove()" class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer">ยกเลิก</button>
          <button
            id="confirmImportBtn"
            type="button"
            disabled
            onclick="confirmSaveImportedRoster()"
            class="bg-gray-300 text-gray-500 cursor-not-allowed px-6 py-2.5 rounded-xl text-xs font-extrabold">
            บันทึกและซิงค์ขึ้น Firebase
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function handleRosterFileSelected(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const buffer = reader.result;
    let text = new TextDecoder("utf-8").decode(buffer);
    // ถ้ารหัสตัวอักษรไม่ใช่ UTF-8 (พบตัวอักษรเพี้ยน \uFFFD) ให้ลองอ่านแบบ Windows-874 (TIS-620)
    if (text.includes("\uFFFD")) {
      try {
        text = new TextDecoder("windows-874").decode(buffer);
      } catch (err) {}
    }

    const fallbackYear = document.getElementById("importAcademicYear")?.value.trim() || getActiveAcademicYear();
    const fallbackGrade = document.getElementById("importDefaultGrade")?.value.trim() || "ม.5";
    const parsed = parseSchoolRosterCSV(text, "", fallbackGrade);

    // ถ้าในไฟล์มีปีการศึกษาที่ตรวจเจอ ให้เติมอัตโนมัติ (หรือยึดตามที่ครูกรอก)
    const yearInput = document.getElementById("importAcademicYear");
    if (parsed.academicYear && yearInput) {
      yearInput.value = parsed.academicYear;
    }

    adminParsedImportData = parsed;

    const previewEl = document.getElementById("importPreviewBox");
    const confirmBtn = document.getElementById("confirmImportBtn");

    if (parsed.students.length === 0) {
      if (previewEl) {
        previewEl.classList.remove("hidden");
        previewEl.innerHTML = `<span class="text-red-600 font-bold">❌ ไม่พบข้อมูลนักเรียนในไฟล์นี้ กรุณาตรวจสอบว่าเป็นไฟล์ CSV รายชื่อนักเรียนที่มีเลขประจำตัวและชื่อ-สกุลครับ</span>`;
      }
      if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.className = "bg-gray-300 text-gray-500 cursor-not-allowed px-6 py-2.5 rounded-xl text-xs font-extrabold";
      }
      return;
    }

    // สรุปจำนวนตามห้อง
    const byRoom = {};
    parsed.students.forEach(s => {
      byRoom[s.room] = (byRoom[s.room] || 0) + 1;
    });
    const roomSummary = Object.keys(byRoom)
      .sort((a, b) => Number(a) - Number(b))
      .map(r => `ห้อง ${r}: <strong>${byRoom[r]} คน</strong>`)
      .join(" | ");

    if (previewEl) {
      previewEl.classList.remove("hidden");
      previewEl.innerHTML = `
        <div class="text-emerald-800 font-extrabold text-sm">✅ อ่านข้อมูลสำเร็จ! พบนักเรียนทั้งหมด ${parsed.students.length} คน (ชั้น ${parsed.grade})</div>
        <div class="text-gray-700">${roomSummary}</div>
        <div class="text-[11px] text-gray-500 pt-1">ตัวอย่างรายการแรก: ${parsed.students[0].studentId} - ${parsed.students[0].prefix}${parsed.students[0].fullName} (ห้อง ${parsed.students[0].room})</div>
      `;
    }

    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.className = "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer px-6 py-2.5 rounded-xl text-xs font-extrabold shadow-md";
    }
  };
  reader.readAsArrayBuffer(file);
}

async function confirmSaveImportedRoster() {
  if (!adminParsedImportData || adminParsedImportData.students.length === 0) return;

  const year = document.getElementById("importAcademicYear")?.value.trim() || adminParsedImportData.academicYear;
  const setActive = document.getElementById("importSetActiveCheckbox")?.checked;

  await saveRosterByYear(year, adminParsedImportData.students, adminParsedImportData.grade);
  if (setActive) {
    await setActiveAcademicYear(year);
    updateActiveYearUI(year);
  }
  logAccessEvent("ROSTER_IMPORT", null, { academicYear: year, count: adminParsedImportData.students.length });

  adminSelectedYear = year;
  adminSelectedRoom = "ALL";
  document.getElementById("rosterImportModal")?.remove();
  showToast(`✅ นำเข้ารายชื่อนักเรียนปีการศึกษา ${year} จำนวน ${adminParsedImportData.students.length} คนเรียบร้อยแล้ว!`, "success");
  renderAdminDashboard();
}

// =========================================================================
// ส่งออกรายงานคะแนนเป็น CSV (เปิดใน Excel ได้ภาษาไทยสมบูรณ์ UTF-8 BOM)
// =========================================================================

async function exportAdminReportCSV() {
  const year = adminSelectedYear || getActiveAcademicYear();
  const [roster, played] = await Promise.all([
    fetchRosterByYear(year),
    fetchAllStudentsByYear(year)
  ]);

  const playedMap = new Map();
  played.forEach(s => playedMap.set(String(s.studentId), s));

  const rows = [];
  const seen = new Set();
  roster.forEach(r => {
    seen.add(String(r.studentId));
    rows.push({ ...r, ...(playedMap.get(String(r.studentId)) || {}) });
  });
  played.forEach(p => {
    if (!seen.has(String(p.studentId))) rows.push(p);
  });

  rows.sort((a, b) => {
    const rd = Number(a.room || 0) - Number(b.room || 0);
    if (rd !== 0) return rd;
    return Number(a.seatNo || 999) - Number(b.seatNo || 999);
  });

  const filtered = adminSelectedRoom === "ALL" ? rows : rows.filter(r => String(r.room) === String(adminSelectedRoom));

  const headers = [
    "ปีการศึกษา", "ชั้น", "ห้อง", "เลขที่", "เลขประจำตัว", "คำนำหน้า", "ชื่อ-นามสกุล",
    "ก่อนเรียน (เต็ม 15)", "หลังเรียน (เต็ม 15)", "พัฒนาการ (หลัง-ก่อน)",
    "ด่าน 1 ผังฉันทลักษณ์", "ด่าน 2 เรียงร้อย", "ด่าน 3 แต่งคำประพันธ์", "คะแนนเกมรวม",
    "หัวใจคงเหลือ", "พักหัวใจ (ครั้ง)", "หมดเวลา (ครั้ง)", "สถานะ"
  ];

  const csvLines = [headers.join(",")];
  filtered.forEach(s => {
    const pre = s.preTest?.completed ? s.preTest.score : "";
    const post = s.postTest?.completed ? s.postTest.score : "";
    const diff = pre !== "" && post !== "" ? post - pre : "";
    const status = s.postTest?.completed
      ? "เรียนจบครบทุกขั้นตอน"
      : s.stage3Submission?.submitted
        ? "ส่งด่าน 3 แล้ว (รอหลังเรียน)"
        : s.preTest?.completed
          ? `กำลังเล่นด่าน ${s.currentStage || 1}`
          : "ยังไม่เข้าใช้งาน";

    const vals = [
      year,
      s.grade || "ม.5",
      s.room ?? "",
      s.seatNo || "",
      s.studentId || "",
      s.prefix || "",
      s.fullName || "",
      pre,
      post,
      diff,
      s.stageScores?.stage1 || 0,
      s.stageScores?.stage2 || 0,
      s.stageScores?.stage3 || 0,
      s.score || 0,
      s.hearts !== undefined ? s.hearts : "",
      s.penaltyCount || 0,
      s.timeoutCount || 0,
      status
    ].map(v => `"${String(v).replace(/"/g, '""')}"`);

    csvLines.push(vals.join(","));
  });

  const csvContent = "\uFEFF" + csvLines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `silaprapan_scores_${year}_${adminSelectedRoom === "ALL" ? "all" : "room" + adminSelectedRoom}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`📥 ดาวน์โหลดรายงานผลคะแนนปีการศึกษา ${year} เรียบร้อยแล้ว!`, "success");
}

// =========================================================================
// Modal ตรวจบทกลอนด่านที่ 3 (เต็ม 1,200 คะแนน)
// =========================================================================

async function openGradingModal(studentId, year = null) {
  const isGuestTarget = year === "GUEST" || isGuestId(studentId);
  const y = isGuestTarget ? "GUEST" : (year || adminSelectedYear || getActiveAcademicYear());
  const list = isGuestTarget ? await fetchAllGuests() : await fetchAllStudentsByYear(y);
  const student = list.find(s => String(s.studentId).toUpperCase() === String(studentId).toUpperCase());
  if (!student || !student.stage3Submission) return;

  const existing = document.getElementById("gradingModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "gradingModal";
  modal.className = "fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4";
  modal.innerHTML = `
    <div class="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl border-2 border-purple-400 animate-scale-up">
      <div class="flex justify-between items-center mb-4 pb-3 border-b border-purple-100">
        <h3 class="text-xl font-extrabold text-purple-950">
          <i class="fas fa-award text-amber-500 mr-2"></i>ตรวจให้คะแนนการแต่งคำประพันธ์ (ด่านที่ 3)
        </h3>
        <button onclick="document.getElementById('gradingModal').remove()" class="text-gray-400 hover:text-gray-600 text-xl font-bold cursor-pointer">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="mb-4 bg-purple-50 p-4 rounded-2xl border border-purple-200 space-y-1">
        <p class="text-sm font-bold text-purple-900">ผู้ส่งงาน: <span class="text-purple-700">${student.prefix}${student.fullName} (${isGuestTarget ? `บุคคลทั่วไป รหัส ${student.studentId}` : `ชั้น ${student.grade}/${student.room} เลขที่ ${student.seatNo || "-"}`})</span></p>
        <p class="text-xs text-purple-700">หัวข้อ: <strong>${student.stage3Submission.topic}</strong> | ประเภท: <strong>${student.stage3Submission.verseType}</strong></p>
        <p class="text-sm font-extrabold text-indigo-950 pt-1">ชื่อคำประพันธ์: ${student.stage3Submission.poemTitle || "(ไม่ได้ระบุ)"}</p>
      </div>

      <div class="mb-6">
        <label class="block text-xs font-bold text-gray-500 mb-2">บทประพันธ์ที่พิมพ์ส่งมา:</label>
        <div class="bg-slate-900 text-amber-200 font-mono p-4 rounded-xl leading-relaxed whitespace-pre-line text-base border border-slate-700 shadow-inner">
          ${student.stage3Submission.poemText || "(ไม่พบข้อความ)"}
        </div>
      </div>

      <form onsubmit="saveGradeSubmit(event, '${student.studentId}', '${y}')" class="space-y-4">
        <div>
          <label class="block text-sm font-bold text-gray-800 mb-1">
            ระบุคะแนนที่ได้ (สูงสุด 1,200 คะแนน):
          </label>
          <input 
            type="number" 
            id="gradeScoreInput" 
            min="0" 
            max="1200" 
            required 
            value="${student.stageScores?.stage3 || 1000}"
            class="w-full p-3 rounded-xl border-2 border-purple-300 focus:border-purple-600 text-center font-extrabold text-2xl text-purple-950 outline-none"
          />
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button 
            type="button" 
            onclick="document.getElementById('gradingModal').remove()" 
            class="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold px-5 py-2.5 rounded-xl text-sm transition-all cursor-pointer">
            ยกเลิก
          </button>
          <button 
            type="submit" 
            class="bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-lg transition-all cursor-pointer">
            บันทึกคะแนน <i class="fas fa-save ml-1"></i>
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
}

async function saveGradeSubmit(e, studentId, year) {
  e.preventDefault();
  const input = document.getElementById("gradeScoreInput");
  const scoreVal = parseInt(input ? input.value : 0, 10);

  const isGuestTarget = year === "GUEST" || isGuestId(studentId);
  const list = isGuestTarget ? await fetchAllGuests() : await fetchAllStudentsByYear(year);
  const student = list.find(s => String(s.studentId).toUpperCase() === String(studentId).toUpperCase());

  if (student) {
    const oldStage3Score = student.stageScores?.stage3 || 0;
    const scoreDiff = scoreVal - oldStage3Score;

    if (!student.stageScores) student.stageScores = {};
    student.stageScores.stage3 = scoreVal;
    student.score = (student.score || 0) + scoreDiff;

    if (!student.stage3Submission) student.stage3Submission = {};
    student.stage3Submission.graded = true;

    await saveStudentData(student);
    logAccessEvent("GRADE_SAVED", student, { stage: 3, scoreVal });
    showToast(`✅ บันทึกคะแนน ${scoreVal} คะแนน ให้ ${student.fullName} เรียบร้อยแล้ว!`, "success");

    const modal = document.getElementById("gradingModal");
    if (modal) modal.remove();

    renderAdminDashboard();
  }
}

async function confirmDeleteStudent(studentId, fullName, year) {
  if (confirm(`⚠️ คุณแน่ใจหรือไม่ที่จะรีเซ็ต/ลบสถิติการเล่นเกมของ "${fullName}" (ID: ${studentId} ปี ${year})? (รายชื่อในระบบยังคงอยู่)`)) {
    await deleteStudentData(studentId, year);
    showToast(`🗑️ ลบสถิติของ ${fullName} เรียบร้อยแล้ว`, "info");
    renderAdminDashboard();
  }
}

async function confirmDeleteGuest(guestCode, fullName) {
  if (confirm(`⚠️ คุณแน่ใจหรือไม่ที่จะลบบัญชีและสถิติของบุคคลทั่วไป "${fullName}" (รหัส ${guestCode})?`)) {
    await deleteGuestData(guestCode);
    showToast(`🗑️ ลบข้อมูลบุคคลทั่วไป ${fullName} (${guestCode}) เรียบร้อยแล้ว`, "info");
    renderAdminDashboard();
  }
}

function renderAdminGuestView(container, guests, guestLogs, activeYear) {
  const sortedGuests = [...guests].sort((a, b) => new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0));
  const pendingGradeCount = sortedGuests.filter(g => g.stage3Submission?.submitted && !g.stage3Submission?.graded).length;
  const completedAllCount = sortedGuests.filter(g => g.postTest?.completed).length;

  container.innerHTML = `
    <div class="bg-white/95 backdrop-blur-md rounded-3xl p-5 md:p-8 shadow-2xl border-2 border-indigo-300 max-w-7xl mx-auto my-4">
      <div class="flex flex-wrap justify-between items-center pb-5 border-b border-indigo-200 gap-4 mb-6">
        <div>
          <h2 class="text-2xl font-extrabold text-indigo-950 flex items-center gap-2">
            <i class="fas fa-globe text-indigo-600"></i> แผงจัดการบุคคลทั่วไป / ผู้สนใจภายนอก
          </h2>
          <p class="text-xs text-gray-500 mt-1">แยกเก็บข้อมูลจากนักเรียนในโรงเรียนอย่างชัดเจน (Firebase Collection: guests)</p>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            onclick="exportGuestReportCSV()"
            class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-md cursor-pointer">
            <i class="fas fa-download"></i> ส่งออกผลคะแนนบุคคลทั่วไป (CSV)
          </button>
          <button
            onclick="isAdminAuthenticated = false; promptAdminPassword();"
            class="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer">
            <i class="fas fa-sign-out-alt"></i> ออกจากระบบ
          </button>
        </div>
      </div>

      <!-- Mode Switcher -->
      <div class="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onclick="adminViewTab = 'school'; renderAdminDashboard();"
          class="px-5 py-2.5 rounded-2xl text-xs md:text-sm font-extrabold bg-amber-50 text-amber-900 hover:bg-amber-100 border-2 border-amber-200 cursor-pointer flex items-center gap-2">
          <i class="fas fa-school"></i> นักเรียนในโรงเรียน (ปี ${activeYear})
        </button>
        <button
          type="button"
          onclick="adminViewTab = 'guest'; renderAdminDashboard();"
          class="px-5 py-2.5 rounded-2xl text-xs md:text-sm font-extrabold bg-indigo-600 text-white shadow-md cursor-pointer flex items-center gap-2">
          <i class="fas fa-globe"></i> บุคคลทั่วไป / คนนอก (${sortedGuests.length} คน)
        </button>
      </div>

      <!-- Summary Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div class="bg-indigo-50 p-4 rounded-2xl border border-indigo-200 text-center">
          <span class="text-[11px] font-bold text-indigo-800 block mb-1">บุคคลทั่วไปลงทะเบียนทั้งหมด</span>
          <span class="text-2xl font-black text-indigo-950">${sortedGuests.length} คน</span>
        </div>
        <div class="bg-purple-50 p-4 rounded-2xl border border-purple-200 text-center">
          <span class="text-[11px] font-bold text-purple-800 block mb-1">ด่าน 3 รอครูตรวจ</span>
          <span class="text-2xl font-black text-purple-950">${pendingGradeCount} รายการ</span>
        </div>
        <div class="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-center">
          <span class="text-[11px] font-bold text-emerald-800 block mb-1">จบครบ + หลังเรียน</span>
          <span class="text-2xl font-black text-emerald-950">${completedAllCount} คน</span>
        </div>
        <div class="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-center">
          <span class="text-[11px] font-bold text-rose-800 block mb-1">Guest Logs</span>
          <span class="text-2xl font-black text-rose-950">${guestLogs.length} รายการ</span>
        </div>
      </div>

      <!-- Guests Table -->
      <h3 class="text-lg font-bold text-indigo-950 mb-4 flex items-center gap-2">
        <i class="fas fa-users text-indigo-600"></i> รายชื่อและผลคะแนนบุคคลทั่วไป (${sortedGuests.length} คน)
      </h3>

      <div class="overflow-x-auto rounded-2xl border border-indigo-200 shadow-sm mb-8 max-h-[480px]">
        <table class="w-full text-xs md:text-sm text-left text-gray-700">
          <thead class="text-xs text-indigo-950 bg-indigo-100 uppercase font-extrabold sticky top-0 z-10">
            <tr>
              <th class="px-3 py-3 border-b">รหัสคีย์หลัก</th>
              <th class="px-3 py-3 border-b">ชื่อ-สกุล</th>
              <th class="px-3 py-3 border-b text-center">ก่อนเรียน (15)</th>
              <th class="px-3 py-3 border-b text-center">หลังเรียน (15)</th>
              <th class="px-3 py-3 border-b text-center">ด่าน 1 / 2</th>
              <th class="px-3 py-3 border-b text-center">ด่าน 3 (แต่งกลอน)</th>
              <th class="px-3 py-3 border-b text-center">คะแนนเกมรวม</th>
              <th class="px-3 py-3 border-b text-center">จัดการ</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-indigo-100 bg-white">
            ${sortedGuests.length === 0 ? `
              <tr>
                <td colspan="8" class="text-center py-8 text-gray-400 italic">ยังไม่มีบุคคลทั่วไปลงทะเบียนเข้าใช้งาน</td>
              </tr>
            ` : sortedGuests.map(g => {
              const hasSub = g.stage3Submission?.submitted;
              const isGraded = g.stage3Submission?.graded;
              const preText = g.preTest?.completed ? `${g.preTest.score}/15` : `<span class="text-gray-400">-</span>`;
              const postText = g.postTest?.completed ? `<span class="text-emerald-700 font-extrabold">${g.postTest.score}/15</span>` : `<span class="text-gray-400">-</span>`;

              return `
                <tr class="hover:bg-indigo-50/50 transition-colors">
                  <td class="px-3 py-2.5 font-mono font-extrabold text-indigo-800">${g.studentId}</td>
                  <td class="px-3 py-2.5 font-bold text-gray-900">${g.prefix || ""}${g.fullName || ""}</td>
                  <td class="px-3 py-2.5 text-center font-mono font-bold text-indigo-700">${preText}</td>
                  <td class="px-3 py-2.5 text-center font-mono">${postText}</td>
                  <td class="px-3 py-2.5 text-center text-xs font-mono">${g.stageScores?.stage1 || 0} / ${g.stageScores?.stage2 || 0}</td>
                  <td class="px-3 py-2.5 text-center text-xs">
                    ${!hasSub ? `<span class="text-gray-400">-</span>` :
                      !isGraded ? `<button onclick="openGradingModal('${g.studentId}', 'GUEST')" class="bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold px-3 py-1 rounded-full animate-pulse cursor-pointer"><i class="fas fa-pen"></i> รอครูตรวจ</button>` :
                      `<button onclick="openGradingModal('${g.studentId}', 'GUEST')" class="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold px-2.5 py-1 rounded-full cursor-pointer">✅ +${g.stageScores?.stage3 || 0}</button>`}
                  </td>
                  <td class="px-3 py-2.5 text-center font-extrabold text-amber-700 font-mono">${(g.score || 0).toLocaleString()}</td>
                  <td class="px-3 py-2.5 text-center">
                    <button
                      onclick="confirmDeleteGuest('${g.studentId}', '${(g.fullName || "").replace(/'/g, "")}')"
                      title="ลบข้อมูลบุคคลทั่วไป"
                      class="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-all cursor-pointer">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>

      <!-- Guest Logs -->
      <h3 class="text-lg font-bold text-indigo-950 mb-4 flex items-center gap-2 pt-4 border-t border-indigo-200">
        <i class="fas fa-history text-indigo-600"></i> ประวัติการเข้าใช้งานบุคคลทั่วไป (Guest Access Logs)
      </h3>

      <div class="overflow-x-auto rounded-2xl border border-indigo-200 shadow-sm max-h-72">
        <table class="w-full text-xs text-left text-gray-700">
          <thead class="text-xs text-indigo-950 bg-indigo-100 uppercase font-extrabold sticky top-0">
            <tr>
              <th class="px-3 py-2.5 border-b">วัน-เวลา</th>
              <th class="px-3 py-2.5 border-b">เหตุการณ์</th>
              <th class="px-3 py-2.5 border-b">รหัสประจำตัว</th>
              <th class="px-3 py-2.5 border-b">ชื่อ-สกุล</th>
              <th class="px-3 py-2.5 border-b">รายละเอียด</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-indigo-100 bg-white">
            ${guestLogs.length === 0 ? `
              <tr><td colspan="5" class="text-center py-6 text-gray-400 italic">ยังไม่มีประวัติการเข้าใช้งานของบุคคลทั่วไป</td></tr>
            ` : guestLogs.map(l => `
              <tr class="hover:bg-indigo-50/50">
                <td class="px-3 py-2 text-gray-500 font-mono">${new Date(l.timestamp).toLocaleString("th-TH")}</td>
                <td class="px-3 py-2"><span class="bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">${l.eventType}</span></td>
                <td class="px-3 py-2 font-mono font-bold text-indigo-900">${l.studentId || "-"}</td>
                <td class="px-3 py-2 font-bold text-gray-800">${l.studentName || "-"}</td>
                <td class="px-3 py-2 text-gray-600">${JSON.stringify(l.details || {})}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function exportGuestReportCSV() {
  const guests = await fetchAllGuests();
  const headers = [
    "รหัสประจำตัว", "คำนำหน้า", "ชื่อ-นามสกุล",
    "ก่อนเรียน (เต็ม 15)", "หลังเรียน (เต็ม 15)", "พัฒนาการ (หลัง-ก่อน)",
    "ด่าน 1 ผังฉันทลักษณ์", "ด่าน 2 เรียงร้อย", "ด่าน 3 แต่งคำประพันธ์", "คะแนนเกมรวม",
    "หัวใจคงเหลือ", "พักหัวใจ (ครั้ง)", "หมดเวลา (ครั้ง)", "สถานะ"
  ];

  const csvLines = [headers.join(",")];
  guests.forEach(g => {
    const pre = g.preTest?.completed ? g.preTest.score : "";
    const post = g.postTest?.completed ? g.postTest.score : "";
    const diff = pre !== "" && post !== "" ? post - pre : "";
    const status = g.postTest?.completed
      ? "เรียนจบครบทุกขั้นตอน"
      : g.stage3Submission?.submitted
        ? "ส่งด่าน 3 แล้ว (รอหลังเรียน)"
        : g.preTest?.completed
          ? `กำลังเล่นด่าน ${g.currentStage || 1}`
          : "ลงทะเบียนแล้ว (รอก่อนเรียน)";

    const vals = [
      g.studentId || "",
      g.prefix || "",
      g.fullName || "",
      pre, post, diff,
      g.stageScores?.stage1 || 0,
      g.stageScores?.stage2 || 0,
      g.stageScores?.stage3 || 0,
      g.score || 0,
      g.hearts !== undefined ? g.hearts : "",
      g.penaltyCount || 0,
      g.timeoutCount || 0,
      status
    ].map(v => `"${String(v).replace(/"/g, '""')}"`);
    csvLines.push(vals.join(","));
  });

  const csvContent = "\uFEFF" + csvLines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `silaprapan_guests_report.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 ดาวน์โหลดรายงานผลคะแนนบุคคลทั่วไปเรียบร้อยแล้ว!", "success");
}

function openFirebaseConfigModal() {
  const currentConfig = getFirebaseConfig() || {};
  const existing = document.getElementById("firebaseModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "firebaseModal";
  modal.className = "fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4";
  modal.innerHTML = `
    <div class="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border-2 border-blue-400 animate-scale-up">
      <div class="flex justify-between items-center mb-4 pb-3 border-b border-blue-100">
        <h3 class="text-xl font-extrabold text-blue-950">
          <i class="fas fa-database text-blue-600 mr-2"></i>ตั้งค่า Firebase Credentials
        </h3>
        <button onclick="document.getElementById('firebaseModal').remove()" class="text-gray-400 hover:text-gray-600 text-xl font-bold cursor-pointer">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <form onsubmit="saveFirebaseSettingsSubmit(event)" class="space-y-3 text-left">
        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">API Key:</label>
          <input type="text" id="fbApiKey" value="${currentConfig.apiKey || ""}" class="w-full p-2.5 rounded-lg border border-gray-300 text-xs font-mono" />
        </div>
        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">Auth Domain:</label>
          <input type="text" id="fbAuthDomain" value="${currentConfig.authDomain || ""}" class="w-full p-2.5 rounded-lg border border-gray-300 text-xs font-mono" />
        </div>
        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">Project ID:</label>
          <input type="text" id="fbProjectId" value="${currentConfig.projectId || ""}" class="w-full p-2.5 rounded-lg border border-gray-300 text-xs font-mono" />
        </div>

        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="document.getElementById('firebaseModal').remove()" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer">ยกเลิก</button>
          <button type="submit" class="bg-blue-600 text-white px-5 py-2 rounded-lg text-xs font-bold cursor-pointer">บันทึกคีย์ Firebase</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

function saveFirebaseSettingsSubmit(e) {
  e.preventDefault();
  const apiKey = document.getElementById("fbApiKey").value.trim();
  const authDomain = document.getElementById("fbAuthDomain").value.trim();
  const projectId = document.getElementById("fbProjectId").value.trim();

  saveFirebaseConfig({ apiKey, authDomain, projectId });
  showToast("💾 บันทึกการตั้งค่า Firebase สำเร็จ!", "success");
  document.getElementById("firebaseModal")?.remove();
}
