/**
 * config.js - การเชื่อมต่อ Firebase Firestore แบบแยกตามปีการศึกษา + นำเข้ารายชื่อนักเรียนจาก CSV + ระบบ Access Logs
 */

const STORAGE_KEYS = {
  CURRENT_SESSION: "silaprapan_current_session_v2",
  SETTINGS: "silaprapan_system_settings_v2",
  ROSTER_PREFIX: "silaprapan_roster_",
  STUDENTS_PREFIX: "silaprapan_students_year_",
  LOGS_PREFIX: "silaprapan_logs_year_",
  GUESTS: "silaprapan_guests_v2",
  GUEST_LOGS: "silaprapan_guest_logs_v2",
  FIREBASE_CONFIG: "silaprapan_firebase_config"
};

/**
 * 🔑 คีย์ Firebase Config ของโปรเจกต์ (games-thai)
 */
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyA2DG9r1mJBa6OWbO2ow5Nf5CvI1Ks3emc",
  authDomain: "games-thai.firebaseapp.com",
  projectId: "games-thai",
  storageBucket: "games-thai.firebasestorage.app",
  messagingSenderId: "441081719100",
  appId: "1:441081719100:web:7ed9116376c896c5de1639",
  measurementId: "G-4F3B5SDG3J"
};

let firebaseApp = null;
let firestoreDb = null;

// Cache settings in memory
let systemSettings = {
  activeAcademicYear: "2569",
  academicYears: ["2569"]
};

function getFirebaseConfig() {
  if (DEFAULT_FIREBASE_CONFIG && DEFAULT_FIREBASE_CONFIG.apiKey) {
    return DEFAULT_FIREBASE_CONFIG;
  }
  const saved = localStorage.getItem(STORAGE_KEYS.FIREBASE_CONFIG);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Invalid saved Firebase config", e);
    }
  }
  return null;
}

function saveFirebaseConfig(configObj) {
  localStorage.setItem(STORAGE_KEYS.FIREBASE_CONFIG, JSON.stringify(configObj));
  initFirebase();
}

function initFirebase() {
  const config = getFirebaseConfig();
  if (config && config.apiKey && typeof firebase !== "undefined") {
    try {
      if (!firebase.apps.length) {
        firebaseApp = firebase.initializeApp(config);
      } else {
        firebaseApp = firebase.app();
      }
      firestoreDb = firebase.firestore();
      console.log("🟢 Firebase (games-thai) initialized successfully!");
    } catch (e) {
      console.warn("⚠️ Firebase initialization warning, falling back to LocalStorage:", e);
    }
  } else {
    console.log("ℹ️ Running in LocalStorage fallback mode");
  }
}

// =========================================================================
// 1. การตั้งค่าปีการศึกษา (System Settings / Active Academic Year)
// =========================================================================

function getSystemSettingsLocal() {
  const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.activeAcademicYear) {
        if (!Array.isArray(parsed.academicYears) || parsed.academicYears.length === 0) {
          parsed.academicYears = [parsed.activeAcademicYear];
        }
        return parsed;
      }
    } catch (e) {}
  }
  return { activeAcademicYear: "2569", academicYears: ["2569"] };
}

function saveSystemSettingsLocal(settings) {
  systemSettings = settings;
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

async function fetchSystemSettings() {
  let local = getSystemSettingsLocal();
  systemSettings = local;

  if (firestoreDb) {
    try {
      const doc = await firestoreDb.collection("settings").doc("game_config").get();
      if (doc.exists) {
        const remote = doc.data();
        if (remote && remote.activeAcademicYear) {
          const yearsSet = new Set([...(remote.academicYears || []), remote.activeAcademicYear, "2569"]);
          systemSettings = {
            activeAcademicYear: String(remote.activeAcademicYear),
            academicYears: Array.from(yearsSet).sort((a, b) => b.localeCompare(a))
          };
          saveSystemSettingsLocal(systemSettings);
          return systemSettings;
        }
      } else {
        // Seed initial settings to Firebase
        await firestoreDb.collection("settings").doc("game_config").set({
          ...local,
          updatedAt: new Date().toISOString()
        });
      }
    } catch (e) {
      console.warn("Could not fetch settings from Firebase, using local:", e);
    }
  }
  return systemSettings;
}

async function setActiveAcademicYear(yearStr) {
  const year = String(yearStr).trim();
  if (!year) return;

  const current = await fetchSystemSettings();
  const yearsSet = new Set([...(current.academicYears || []), year]);
  const updated = {
    activeAcademicYear: year,
    academicYears: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)),
    updatedAt: new Date().toISOString()
  };

  saveSystemSettingsLocal(updated);

  if (firestoreDb) {
    try {
      await firestoreDb.collection("settings").doc("game_config").set(updated, { merge: true });
    } catch (e) {
      console.warn("Failed to sync activeAcademicYear to Firebase:", e);
    }
  }
  return updated;
}

function getActiveAcademicYear() {
  return systemSettings?.activeAcademicYear || getSystemSettingsLocal().activeAcademicYear || "2569";
}

// =========================================================================
// 2. ตัวอ่านไฟล์ CSV รายชื่อนักเรียน (รองรับรูปแบบโรงเรียนหนองวัวซอพิทยาคม)
// =========================================================================

function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function splitThaiPrefixAndName(rawFullName) {
  const cleaned = String(rawFullName || "").replace(/\s+/g, " ").trim();
  const prefixes = ["นางสาว", "เด็กหญิง", "เด็กชาย", "นาย", "นาง", "น.ส.", "ด.ญ.", "ด.ช."];
  for (const p of prefixes) {
    if (cleaned.startsWith(p)) {
      let rest = cleaned.slice(p.length).trim();
      let normalizedPrefix = p;
      if (p === "น.ส.") normalizedPrefix = "นางสาว";
      if (p === "ด.ญ.") normalizedPrefix = "เด็กหญิง";
      if (p === "ด.ช.") normalizedPrefix = "เด็กชาย";
      return { prefix: normalizedPrefix, fullName: rest };
    }
  }
  return { prefix: "", fullName: cleaned };
}

/**
 * แปลงไฟล์ CSV รายชื่อนักเรียน (รองรับไฟล์รูปแบบทางการของโรงเรียนที่มีสรุปท้ายห้อง และ CSV ทั่วไป)
 */
function parseSchoolRosterCSV(csvText, fallbackYear = "", fallbackGrade = "ม.5") {
  const text = String(csvText || "").replace(/^\uFEFF/, "");
  const lines = text.split(/\r?\n/);

  let detectedYear = fallbackYear ? String(fallbackYear).trim() : "";
  let detectedGrade = fallbackGrade || "ม.5";
  let currentHeaderRoom = "";

  const students = [];
  let pendingBlock = [];

  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    const cols = parseCSVLine(rawLine);
    const joined = cols.join(" ").replace(/\s+/g, " ").trim();

    // 1. ตรวจจับ ปีการศึกษา และ ชั้น จากหัวกระดาษ
    const yearMatch = joined.match(/ปีการศึกษา\s*(\d{4})/);
    if (yearMatch && !detectedYear) {
      detectedYear = yearMatch[1];
    }
    const gradeMatch = joined.match(/ชั้น\s*(ม\.\d+|ป\.\d+)/);
    if (gradeMatch) {
      detectedGrade = gradeMatch[1];
    }

    // 2. ตรวจจับบรรทัดสรุปท้ายห้อง เช่น "ห้องที่ 1 รวม 29 คน ( ช. 12, ญ. 17)"
    const footerRoomMatch = joined.match(/ห้องที่\s*(\d+)\s*รวม/);
    if (footerRoomMatch) {
      const roomNum = footerRoomMatch[1];
      pendingBlock.forEach(st => {
        st.room = roomNum;
        students.push(st);
      });
      pendingBlock = [];
      continue;
    }

    // 3. ตรวจจับหัวห้องกรณีไม่มีบรรทัดสรุปท้ายห้อง เช่น "ชั้น ม.5 ห้องที่ 0"
    const headerRoomMatch = joined.match(/ห้องที่\s*(\d+)/);
    if (headerRoomMatch && !joined.includes("รวม")) {
      currentHeaderRoom = headerRoomMatch[1];
      continue;
    }

    // ข้ามบรรทัดหัวตารางซ้ำ (เช่น กรณีขึ้นหน้าใหม่ระหว่างห้อง 3)
    if (joined.includes("เลขประจำตัว") && joined.includes("ชื่อ")) {
      continue;
    }

    // 4. ดึงแถวข้อมูลนักเรียน: หาเซลล์ที่เป็นเลขประจำตัว (ตัวเลข 4-6 หลัก) และชื่อไทย
    const nonEmpty = cols.filter(c => c !== "");
    if (nonEmpty.length >= 3) {
      // หารูปแบบ: [เลขที่ (1-2 หลัก), เลขประจำตัว (4-6 หลัก), ชื่อ-นามสกุล, (optional ห้อง)]
      let seatNo = "";
      let studentId = "";
      let rawName = "";
      let explicitRoom = "";

      for (let i = 0; i < nonEmpty.length; i++) {
        const val = nonEmpty[i];
        if (!studentId && /^\d{4,6}$/.test(val)) {
          studentId = val;
          if (i > 0 && /^\d{1,3}$/.test(nonEmpty[i - 1])) {
            seatNo = nonEmpty[i - 1];
          }
          if (i + 1 < nonEmpty.length && /[ก-๙a-zA-Z]/.test(nonEmpty[i + 1])) {
            rawName = nonEmpty[i + 1];
            if (i + 2 < nonEmpty.length && /^\d{1,2}$/.test(nonEmpty[i + 2])) {
              explicitRoom = nonEmpty[i + 2];
            }
          }
          break;
        }
      }

      if (studentId && rawName) {
        const { prefix, fullName } = splitThaiPrefixAndName(rawName);
        const entry = {
          seatNo: seatNo || String(pendingBlock.length + 1),
          studentId: studentId.trim(),
          prefix,
          fullName,
          grade: detectedGrade,
          room: explicitRoom || currentHeaderRoom || "1"
        };
        if (explicitRoom) {
          students.push(entry);
        } else {
          pendingBlock.push(entry);
        }
      }
    }
  }

  // หากยังมีรายการค้างอยู่ใน pendingBlock (กรณีไฟล์ไม่มีแถวสรุปท้ายห้อง)
  if (pendingBlock.length > 0) {
    pendingBlock.forEach(st => students.push(st));
  }

  // กรองซ้ำด้วย studentId (ยึดรายการล่าสุด)
  const uniqueMap = new Map();
  students.forEach(s => uniqueMap.set(s.studentId, s));
  const uniqueList = Array.from(uniqueMap.values());

  return {
    academicYear: detectedYear || fallbackYear || getActiveAcademicYear(),
    grade: detectedGrade,
    students: uniqueList
  };
}

// =========================================================================
// 3. การจัดการรายชื่อนักเรียนแยกตามปีการศึกษา (Rosters per Academic Year)
// =========================================================================

function getRosterLocal(year) {
  const y = String(year || getActiveAcademicYear());
  const raw = localStorage.getItem(STORAGE_KEYS.ROSTER_PREFIX + y);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {}
  }
  if (y === "2569" && typeof DEFAULT_ROSTER_2569 !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.ROSTER_PREFIX + "2569", JSON.stringify(DEFAULT_ROSTER_2569));
    return DEFAULT_ROSTER_2569;
  }
  return [];
}

async function fetchRosterByYear(year) {
  const y = String(year || getActiveAcademicYear());
  let localRoster = getRosterLocal(y);

  if (firestoreDb) {
    try {
      const doc = await firestoreDb.collection("rosters").doc(y).get();
      if (doc.exists && Array.isArray(doc.data().students) && doc.data().students.length > 0) {
        const remoteStudents = doc.data().students;
        localStorage.setItem(STORAGE_KEYS.ROSTER_PREFIX + y, JSON.stringify(remoteStudents));
        return remoteStudents;
      } else if (y === "2569" && localRoster.length > 0) {
        // Seed default 2569 roster to Firebase automatically on first load
        await firestoreDb.collection("rosters").doc("2569").set({
          academicYear: "2569",
          grade: "ม.5",
          students: localRoster,
          updatedAt: new Date().toISOString()
        });
      }
    } catch (e) {
      console.warn("Error fetching roster from Firebase, using local:", e);
    }
  }
  return localRoster;
}

async function saveRosterByYear(year, studentsList, grade = "ม.5") {
  const y = String(year).trim();
  if (!y || !Array.isArray(studentsList)) return;

  localStorage.setItem(STORAGE_KEYS.ROSTER_PREFIX + y, JSON.stringify(studentsList));

  // เพิ่มปีการศึกษานี้ลงในรายการปีการศึกษาทั้งหมด
  const currentSettings = await fetchSystemSettings();
  const yearsSet = new Set([...(currentSettings.academicYears || []), y]);
  const updatedSettings = {
    ...currentSettings,
    academicYears: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)),
    updatedAt: new Date().toISOString()
  };
  saveSystemSettingsLocal(updatedSettings);

  if (firestoreDb) {
    try {
      await firestoreDb.collection("rosters").doc(y).set({
        academicYear: y,
        grade: grade,
        count: studentsList.length,
        students: studentsList,
        updatedAt: new Date().toISOString()
      });
      await firestoreDb.collection("settings").doc("game_config").set(updatedSettings, { merge: true });
      console.log(`☁️ Roster for year ${y} (${studentsList.length} students) synced to Firebase!`);
    } catch (e) {
      console.warn("Failed to sync roster to Firebase, saved locally:", e);
    }
  }
}

async function findStudentInRoster(year, studentId) {
  const roster = await fetchRosterByYear(year);
  const targetId = String(studentId || "").trim();
  return roster.find(s => String(s.studentId).trim() === targetId) || null;
}

// =========================================================================
// 4. การจัดเก็บข้อมูลผลการเรียนและสถิตินักเรียนแยกตามปีการศึกษา
// =========================================================================

function getCurrentSessionLocal() {
  const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }
  return null;
}

function saveCurrentSessionLocal(studentObj) {
  if (!studentObj) {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
  } else {
    localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(studentObj));
  }
}

function getAllStudentsLocalByYear(year) {
  const y = String(year || getActiveAcademicYear());
  const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS_PREFIX + y);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }
  return [];
}

async function fetchStudentProgress(year, studentId) {
  const y = String(year || getActiveAcademicYear());
  const sid = String(studentId || "").trim();
  const localAll = getAllStudentsLocalByYear(y);
  let localMatch = localAll.find(s => String(s.studentId) === sid) || null;

  if (firestoreDb) {
    try {
      const doc = await firestoreDb
        .collection("years").doc(y)
        .collection("students").doc(sid)
        .get();
      if (doc.exists) {
        const remoteData = doc.data();
        // อัปเดต local cache ด้วย
        const idx = localAll.findIndex(s => String(s.studentId) === sid);
        if (idx >= 0) localAll[idx] = remoteData;
        else localAll.push(remoteData);
        localStorage.setItem(STORAGE_KEYS.STUDENTS_PREFIX + y, JSON.stringify(localAll));
        return remoteData;
      }
    } catch (e) {
      console.warn("Error fetching student progress from Firebase:", e);
    }
  }
  return localMatch;
}

async function saveStudentData(studentObj) {
  if (!studentObj || !studentObj.studentId) return;

  // แยกการบันทึกบุคคลทั่วไป (รหัส Gxxxxx) ไปเก็บที่คอลเลกชัน guests ต่างหาก
  if (studentObj.userType === "guest" || isGuestId(studentObj.studentId)) {
    return saveGuestData(studentObj);
  }

  const y = String(studentObj.academicYear || getActiveAcademicYear());
  const now = new Date().toISOString();

  const payload = {
    ...studentObj,
    userType: "student",
    academicYear: y,
    lastUpdated: now
  };
  if (!payload.createdTime) payload.createdTime = now;

  // 1. อัปเดต Current Session ถ้าเป็นคนเดียวกับที่ล็อกอินอยู่
  const currentSess = getCurrentSessionLocal();
  if (!currentSess || (String(currentSess.studentId) === String(payload.studentId) && String(currentSess.academicYear) === y)) {
    saveCurrentSessionLocal(payload);
  }

  // 2. อัปเดต LocalStorage ของปีการศึกษานั้น
  let allStudents = getAllStudentsLocalByYear(y);
  const index = allStudents.findIndex(s => String(s.studentId) === String(payload.studentId));
  if (index >= 0) {
    allStudents[index] = { ...allStudents[index], ...payload };
  } else {
    allStudents.push(payload);
  }
  localStorage.setItem(STORAGE_KEYS.STUDENTS_PREFIX + y, JSON.stringify(allStudents));

  // 3. Sync ไป Firebase Firestore: years/{year}/students/{studentId}
  if (firestoreDb) {
    try {
      await firestoreDb
        .collection("years").doc(y)
        .collection("students").doc(String(payload.studentId))
        .set(payload, { merge: true });
      console.log(`☁️ Synced student [${y}] ${payload.studentId} to Firebase`);
    } catch (e) {
      console.warn("Failed to sync student to Firebase, saved locally:", e);
    }
  }
}

async function deleteStudentData(studentId, year = null) {
  const y = String(year || getActiveAcademicYear());
  const sid = String(studentId);

  let allStudents = getAllStudentsLocalByYear(y);
  allStudents = allStudents.filter(s => String(s.studentId) !== sid);
  localStorage.setItem(STORAGE_KEYS.STUDENTS_PREFIX + y, JSON.stringify(allStudents));

  const current = getCurrentSessionLocal();
  if (current && String(current.studentId) === sid && String(current.academicYear) === y) {
    saveCurrentSessionLocal(null);
  }

  if (firestoreDb) {
    try {
      await firestoreDb
        .collection("years").doc(y)
        .collection("students").doc(sid)
        .delete();
      console.log(`🗑️ Deleted student [${y}] ${sid} from Firebase`);
    } catch (e) {
      console.warn("Failed to delete student from Firebase:", e);
    }
  }
}

async function fetchAllStudentsByYear(year = null) {
  const y = String(year || getActiveAcademicYear());
  let localData = getAllStudentsLocalByYear(y);

  if (firestoreDb) {
    try {
      const snapshot = await firestoreDb
        .collection("years").doc(y)
        .collection("students")
        .get();
      const firebaseData = [];
      snapshot.forEach(doc => firebaseData.push(doc.data()));

      if (firebaseData.length > 0) {
        const map = new Map();
        localData.forEach(s => map.set(String(s.studentId), s));
        firebaseData.forEach(s => map.set(String(s.studentId), s));
        const merged = Array.from(map.values());
        localStorage.setItem(STORAGE_KEYS.STUDENTS_PREFIX + y, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn("Error fetching students from Firebase, returning local data:", e);
    }
  }
  return localData;
}

// =========================================================================
// 5. ประวัติการเข้าใช้งานแยกตามปีการศึกษา (Access Logs)
// =========================================================================

function getAccessLogsLocalByYear(year) {
  const y = String(year || getActiveAcademicYear());
  const raw = localStorage.getItem(STORAGE_KEYS.LOGS_PREFIX + y);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }
  return [];
}

async function logAccessEvent(eventType, studentObj = null, extraData = {}) {
  const isGuest = studentObj && (studentObj.userType === "guest" || isGuestId(studentObj.studentId));
  const y = isGuest ? "GUEST" : String(studentObj?.academicYear || getActiveAcademicYear());

  const logEntry = {
    id: "log_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
    academicYear: y,
    userType: isGuest ? "guest" : (studentObj ? "student" : "admin"),
    timestamp: new Date().toISOString(),
    eventType: eventType,
    studentId: studentObj?.studentId || "ADMIN",
    studentName: studentObj?.fullName ? `${studentObj.prefix || ""}${studentObj.fullName}` : "ผู้ดูแลระบบ",
    classRoom: isGuest ? "บุคคลทั่วไป" : (studentObj?.grade ? `${studentObj.grade}/${studentObj.room}` : "-"),
    seatNo: studentObj?.seatNo || "-",
    score: studentObj?.score || 0,
    details: extraData
  };

  if (isGuest) {
    let gLogs = getGuestLogsLocal();
    gLogs.unshift(logEntry);
    if (gLogs.length > 500) gLogs = gLogs.slice(0, 500);
    localStorage.setItem(STORAGE_KEYS.GUEST_LOGS, JSON.stringify(gLogs));

    if (firestoreDb) {
      try {
        await firestoreDb.collection("guest_logs").doc(logEntry.id).set(logEntry);
      } catch (e) {
        console.warn("Failed to sync guest log to Firebase:", e);
      }
    }
    return;
  }

  let logs = getAccessLogsLocalByYear(y);
  logs.unshift(logEntry);
  if (logs.length > 500) logs = logs.slice(0, 500);
  localStorage.setItem(STORAGE_KEYS.LOGS_PREFIX + y, JSON.stringify(logs));

  if (firestoreDb) {
    try {
      await firestoreDb
        .collection("years").doc(y)
        .collection("access_logs").doc(logEntry.id)
        .set(logEntry);
    } catch (e) {
      console.warn("Failed to sync log to Firebase:", e);
    }
  }
}

async function fetchAllAccessLogsByYear(year = null) {
  const y = String(year || getActiveAcademicYear());
  let localLogs = getAccessLogsLocalByYear(y);

  if (firestoreDb) {
    try {
      const snapshot = await firestoreDb
        .collection("years").doc(y)
        .collection("access_logs")
        .orderBy("timestamp", "desc")
        .limit(200)
        .get();
      const firebaseLogs = [];
      snapshot.forEach(doc => firebaseLogs.push(doc.data()));
      if (firebaseLogs.length > 0) {
        const map = new Map();
        localLogs.forEach(l => map.set(l.id, l));
        firebaseLogs.forEach(l => map.set(l.id, l));
        const merged = Array.from(map.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        localStorage.setItem(STORAGE_KEYS.LOGS_PREFIX + y, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn("Error fetching access logs from Firebase:", e);
    }
  }
  return localLogs;
}

// =========================================================================
// 6. ระบบจัดเก็บข้อมูลบุคคลทั่วไป / คนนอก (Collection: guests/{Gxxxxx})
// =========================================================================

function isGuestId(id) {
  return /^G\d{5}$/i.test(String(id || "").trim());
}

function getAllGuestsLocal() {
  const raw = localStorage.getItem(STORAGE_KEYS.GUESTS);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }
  return [];
}

function getGuestLogsLocal() {
  const raw = localStorage.getItem(STORAGE_KEYS.GUEST_LOGS);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }
  return [];
}

async function generateUniqueGuestCode() {
  const localGuests = getAllGuestsLocal();
  const existingIds = new Set(localGuests.map(g => String(g.studentId).toUpperCase()));

  for (let attempt = 0; attempt < 20; attempt++) {
    const num = Math.floor(10000 + Math.random() * 90000);
    const candidate = `G${num}`;
    if (existingIds.has(candidate)) continue;

    if (firestoreDb) {
      try {
        const doc = await firestoreDb.collection("guests").doc(candidate).get();
        if (doc.exists) {
          existingIds.add(candidate);
          continue;
        }
      } catch (e) {
        // fallback to local uniqueness
      }
    }
    return candidate;
  }
  return "G" + String(Date.now()).slice(-5);
}

async function saveGuestData(guestObj) {
  if (!guestObj || !guestObj.studentId) return;
  const code = String(guestObj.studentId).trim().toUpperCase();
  const now = new Date().toISOString();

  const payload = {
    ...guestObj,
    studentId: code,
    userType: "guest",
    academicYear: "GUEST",
    grade: "บุคคลทั่วไป",
    room: "-",
    lastUpdated: now
  };
  if (!payload.createdTime) payload.createdTime = now;

  // 1. อัปเดต Current Session ถ้าเป็นบุคคลคนเดียวกัน
  const currentSess = getCurrentSessionLocal();
  if (!currentSess || String(currentSess.studentId).toUpperCase() === code) {
    saveCurrentSessionLocal(payload);
  }

  // 2. อัปเดต LocalStorage ของบุคคลทั่วไป
  let allGuests = getAllGuestsLocal();
  const idx = allGuests.findIndex(g => String(g.studentId).toUpperCase() === code);
  if (idx >= 0) {
    allGuests[idx] = { ...allGuests[idx], ...payload };
  } else {
    allGuests.push(payload);
  }
  localStorage.setItem(STORAGE_KEYS.GUESTS, JSON.stringify(allGuests));

  // 3. Sync ไป Firebase Firestore: guests/{Gxxxxx}
  if (firestoreDb) {
    try {
      await firestoreDb.collection("guests").doc(code).set(payload, { merge: true });
      console.log(`☁️ Synced guest ${code} to Firebase`);
    } catch (e) {
      console.warn("Failed to sync guest to Firebase, saved locally:", e);
    }
  }
}

async function fetchGuestById(guestCode) {
  const code = String(guestCode || "").trim().toUpperCase();
  if (!code) return null;

  let localGuests = getAllGuestsLocal();
  const localMatch = localGuests.find(g => String(g.studentId).toUpperCase() === code) || null;

  if (firestoreDb) {
    try {
      const doc = await firestoreDb.collection("guests").doc(code).get();
      if (doc.exists) {
        const remote = doc.data();
        const idx = localGuests.findIndex(g => String(g.studentId).toUpperCase() === code);
        if (idx >= 0) localGuests[idx] = remote;
        else localGuests.push(remote);
        localStorage.setItem(STORAGE_KEYS.GUESTS, JSON.stringify(localGuests));
        return remote;
      }
    } catch (e) {
      console.warn("Error fetching guest from Firebase:", e);
    }
  }
  return localMatch;
}

async function fetchAllGuests() {
  let localData = getAllGuestsLocal();
  if (firestoreDb) {
    try {
      const snapshot = await firestoreDb.collection("guests").get();
      const firebaseData = [];
      snapshot.forEach(doc => firebaseData.push(doc.data()));
      if (firebaseData.length > 0) {
        const map = new Map();
        localData.forEach(g => map.set(String(g.studentId).toUpperCase(), g));
        firebaseData.forEach(g => map.set(String(g.studentId).toUpperCase(), g));
        const merged = Array.from(map.values());
        localStorage.setItem(STORAGE_KEYS.GUESTS, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn("Error fetching guests from Firebase:", e);
    }
  }
  return localData;
}

async function deleteGuestData(guestCode) {
  const code = String(guestCode || "").trim().toUpperCase();
  let allGuests = getAllGuestsLocal().filter(g => String(g.studentId).toUpperCase() !== code);
  localStorage.setItem(STORAGE_KEYS.GUESTS, JSON.stringify(allGuests));

  const current = getCurrentSessionLocal();
  if (current && String(current.studentId).toUpperCase() === code) {
    saveCurrentSessionLocal(null);
  }

  if (firestoreDb) {
    try {
      await firestoreDb.collection("guests").doc(code).delete();
    } catch (e) {
      console.warn("Failed to delete guest from Firebase:", e);
    }
  }
}

async function fetchAllGuestLogs() {
  let localLogs = getGuestLogsLocal();
  if (firestoreDb) {
    try {
      const snapshot = await firestoreDb.collection("guest_logs").orderBy("timestamp", "desc").limit(200).get();
      const firebaseLogs = [];
      snapshot.forEach(doc => firebaseLogs.push(doc.data()));
      if (firebaseLogs.length > 0) {
        const map = new Map();
        localLogs.forEach(l => map.set(l.id, l));
        firebaseLogs.forEach(l => map.set(l.id, l));
        const merged = Array.from(map.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        localStorage.setItem(STORAGE_KEYS.GUEST_LOGS, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn("Error fetching guest logs from Firebase:", e);
    }
  }
  return localLogs;
}

// เริ่มต้นเชื่อมต่อ Firebase ทันทีที่โหลดไฟล์
initFirebase();
