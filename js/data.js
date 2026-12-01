/**
 * data.js - คลังข้อมูลเนื้อหาการเรียนรู้ ข้อสอบก่อนเรียน-หลังเรียน ผังฉันทลักษณ์ 3 ด่าน และรายชื่อนักเรียนปีการศึกษา 2569
 */

const KNOWLEDGE_DATA = [
  {
    id: "general",
    title: "1. ความรู้ทั่วไปเกี่ยวกับการแต่งคำประพันธ์",
    icon: "fa-book-open",
    content: `
      <h3 class="text-xl font-bold text-amber-800 mb-3">คำประพันธ์คืออะไร?</h3>
      <p class="mb-4 text-gray-700 leading-relaxed">
        <strong>คำประพันธ์</strong> คือ การนำถ้อยคำมาเรียบเรียงให้เป็นระเบียบตามรูปแบบที่กำหนดไว้ให้มีสัมผัสที่ไพเราะ เช่น โคลง ฉันท์ กาพย์ กลอน เป็นต้น ซึ่งแต่ละชนิดมีรูปแบบและวิธีการประพันธ์ที่แตกต่างกัน
      </p>
      
      <h3 class="text-lg font-bold text-amber-800 mb-2">วิธีการแต่งคำประพันธ์ (5 ขั้นตอน)</h3>
      <ul class="list-disc list-inside mb-4 text-gray-700 space-y-1 font-bold">
        <li>กำหนดหัวข้อเรื่องที่จะนำมาแต่งคำประพันธ์</li>
        <li>กำหนดชนิด รูปแบบของคำประพันธ์ว่าจะแต่งในรูปแบบใด</li>
        <li>กำหนดโครงเรื่อง พร้อมตั้งชื่อเรื่อง</li>
        <li>แต่งคำประพันธ์ตามโครงเรื่องที่ได้วางไว้และให้เนื้อหาสอดคล้องกับชื่อเรื่องที่ตั้งไว้</li>
        <li>อ่านทบทวนคำประพันธ์ที่แต่งเสร็จแล้วอีกครั้งหนึ่งหากพบข้อผิดพลาดให้รีบแก้ไข</li>
      </ul>

      <h3 class="text-lg font-bold text-amber-800 mb-2">ลักษณะของคำประพันธ์ที่ดี</h3>
      <ol class="list-decimal list-inside mb-4 text-gray-700 space-y-1">
        <li>รูปแบบถูกต้องตามลักษณะบังคับของแต่ละชนิด</li>
        <li>มีการใช้ข้อความหรือถ้อยคำที่ดี</li>
        <li>มีสัมผัสที่ดีเกิดความไพเราะ</li>
      </ol>

      <h3 class="text-lg font-bold text-amber-800 mb-2">สัมผัสสระ VS สัมผัสอักษร / สัมผัสนอก VS สัมผัสใน</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
        <div class="p-3 bg-amber-100/70 rounded-xl border border-amber-300">
          <strong class="text-amber-900">สัมผัสสระ:</strong> ใช้สระและมาตราตัวสะกดเดียวกัน
        </div>
        <div class="p-3 bg-amber-100/70 rounded-xl border border-amber-300">
          <strong class="text-amber-900">สัมผัสอักษร:</strong> ใช้เสียงพยัญชนะต้นเดียวกัน
        </div>
        <div class="p-3 bg-amber-100/70 rounded-xl border border-amber-300">
          <strong class="text-amber-900">สัมผัสนอก:</strong> สัมผัสต่างวรรค บังคับเฉพาะสัมผัสสระเท่านั้น
        </div>
        <div class="p-3 bg-amber-100/70 rounded-xl border border-amber-300">
          <strong class="text-amber-900">สัมผัสใน:</strong> สัมผัสในวรรคเดียวกัน ไม่บังคับ (สัมผัสสระหรือพยัญชนะก็ได้)
        </div>
      </div>
    `
  },
  {
    id: "kap",
    title: "2. การแต่งกาพย์ (กาพย์ยานี 11)",
    icon: "fa-feather",
    content: `
      <h3 class="text-xl font-bold text-emerald-800 mb-3">ผังผูกพันฉันทลักษณ์ กาพย์ยานี 11</h3>
      <p class="mb-3 text-gray-700 leading-relaxed">
        <strong>กาพย์ยานี 11</strong> 1 บทมี 2 บาท 4 วรรค วรรคหน้า 5 คำ วรรคหลัง 6 คำ ("วรรคหน้ามีห้าคำ วรรคหลังจำไว้มีหก")
      </p>

      <div class="my-4 p-3 bg-white rounded-2xl border border-indigo-100 shadow-sm flex flex-col items-center">
        <svg viewBox="0 0 640 315" fill="none" class="w-full max-w-2xl h-auto rounded-xl">
          <rect width="640" height="315" rx="20" fill="#f8faff"/>
          <rect x="1" y="1" width="638" height="313" rx="19" stroke="#e0e7ff" stroke-width="2"/>
          <rect x="24" y="20" width="96" height="30" rx="15" fill="#4f46e5"/>
          <text x="72" y="40" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">แผนผัง</text>
          <text x="320" y="42" text-anchor="middle" fill="#1e1b4b" font-size="22" font-weight="800">กาพย์ยานี 11 (2 บท)</text>
          <text x="610" y="40" text-anchor="end" fill="#64748b" font-size="12" font-weight="600">วรรคหน้า 5 คำ • วรรคหลัง 6 คำ</text>
          <g stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M 240 105 V 80 H 404 V 105"/>
            <path d="M 500 105 V 134 H 192 V 160"/>
            <path d="M 500 160 H 534 V 215 H 500"/>
            <path d="M 240 215 V 190 H 404 V 215"/>
            <path d="M 500 215 V 244 H 192 V 270"/>
          </g>
          <text x="26" y="109" fill="#94a3b8" font-size="11" font-weight="700">บทที่ 1</text>
          <text x="26" y="219" fill="#94a3b8" font-size="11" font-weight="700">บทที่ 2</text>
          <g fill="#dc2626" stroke="#ffffff" stroke-width="2">
            <circle cx="112" cy="105" r="10"/><circle cx="144" cy="105" r="10"/><circle cx="176" cy="105" r="10"/><circle cx="208" cy="105" r="10"/><circle cx="240" cy="105" r="10"/>
            <circle cx="340" cy="105" r="10"/><circle cx="372" cy="105" r="10"/><circle cx="404" cy="105" r="10"/><circle cx="436" cy="105" r="10"/><circle cx="468" cy="105" r="10"/><circle cx="500" cy="105" r="10"/>
            <circle cx="64" cy="160" r="10"/><circle cx="96" cy="160" r="10"/><circle cx="128" cy="160" r="10"/><circle cx="160" cy="160" r="10"/><circle cx="192" cy="160" r="10"/>
            <circle cx="340" cy="160" r="10"/><circle cx="372" cy="160" r="10"/><circle cx="404" cy="160" r="10"/><circle cx="436" cy="160" r="10"/><circle cx="468" cy="160" r="10"/><circle cx="500" cy="160" r="10"/>
            <circle cx="112" cy="215" r="10"/><circle cx="144" cy="215" r="10"/><circle cx="176" cy="215" r="10"/><circle cx="208" cy="215" r="10"/><circle cx="240" cy="215" r="10"/>
            <circle cx="340" cy="215" r="10"/><circle cx="372" cy="215" r="10"/><circle cx="404" cy="215" r="10"/><circle cx="436" cy="215" r="10"/><circle cx="468" cy="215" r="10"/><circle cx="500" cy="215" r="10"/>
            <circle cx="64" cy="270" r="10"/><circle cx="96" cy="270" r="10"/><circle cx="128" cy="270" r="10"/><circle cx="160" cy="270" r="10"/><circle cx="192" cy="270" r="10"/>
            <circle cx="340" cy="270" r="10"/><circle cx="372" cy="270" r="10"/><circle cx="404" cy="270" r="10"/><circle cx="436" cy="270" r="10"/><circle cx="468" cy="270" r="10"/><circle cx="500" cy="270" r="10"/>
          </g>
          <text x="544" y="191" fill="#4f46e5" font-size="11" font-weight="700">สัมผัสระหว่างบท</text>
        </svg>
        <p class="text-xs text-slate-600 font-semibold mt-2 text-center">คำท้ายวรรค 1 ➔ คำที่ 3 วรรค 2 • คำท้ายวรรค 2 ➔ คำท้ายวรรค 3 • สัมผัสระหว่างบท: คำท้ายวรรค 4 ➔ คำท้ายวรรค 6</p>
      </div>

      <div class="overflow-x-auto mb-4">
        <table class="w-full text-sm text-left text-gray-700 border border-emerald-200">
          <thead class="text-xs text-emerald-900 bg-emerald-100 uppercase font-bold">
            <tr>
              <th class="px-3 py-2 border">ชนิดกาพย์</th>
              <th class="px-3 py-2 border">คณะ (บท/บาท/วรรค)</th>
              <th class="px-3 py-2 border">พยางค์หรือคำ</th>
            </tr>
          </thead>
          <tbody>
            <tr class="bg-white border-b">
              <td class="px-3 py-2 border font-bold">กาพย์ยานี 11</td>
              <td class="px-3 py-2 border">บทหนึ่งมี 2 บาท บาทหนึ่งมี 2 วรรค (4 วรรค)</td>
              <td class="px-3 py-2 border">วรรคหน้า 5 คำ วรรคหลัง 6 คำ</td>
            </tr>
            <tr class="bg-emerald-50/50 border-b">
              <td class="px-3 py-2 border font-bold">กาพย์ฉบัง 16</td>
              <td class="px-3 py-2 border">บทหนึ่งมี 16 คำ 3 วรรค</td>
              <td class="px-3 py-2 border">วรรคแรก 6 คำ วรรคสอง 4 คำ วรรคสาม 6 คำ</td>
            </tr>
            <tr class="bg-white border-b">
              <td class="px-3 py-2 border font-bold">กาพย์สุรางคนางค์ 28</td>
              <td class="px-3 py-2 border">บทหนึ่งมี 28 คำ 7 วรรค</td>
              <td class="px-3 py-2 border">แต่ละวรรคมี 4 คำ</td>
            </tr>
          </tbody>
        </table>
      </div>
    `
  },
  {
    id: "khlong",
    title: "3. การแต่งโคลง (โคลงสี่สุภาพ)",
    icon: "fa-scroll",
    content: `
      <h3 class="text-xl font-bold text-indigo-800 mb-3">ผังผูกพันฉันทลักษณ์ โคลงสี่สุภาพ</h3>
      <p class="mb-3 text-gray-700 leading-relaxed">
        <strong>โคลงสี่สุภาพ</strong> 1 บทมี 4 บาท บังคับ <strong>คำเอก 7 แห่ง</strong> และ <strong>คำโท 4 แห่ง</strong> (มีสร้อยคำในบาท 1 และ 3)
      </p>

      <div class="my-4 p-3 bg-white rounded-2xl border border-indigo-100 shadow-sm flex flex-col items-center">
        <svg viewBox="0 0 640 315" fill="none" class="w-full max-w-2xl h-auto rounded-xl">
          <rect width="640" height="315" rx="20" fill="#f8faff"/>
          <rect x="1" y="1" width="638" height="313" rx="19" stroke="#e0e7ff" stroke-width="2"/>
          <rect x="24" y="20" width="96" height="30" rx="15" fill="#4f46e5"/>
          <text x="72" y="40" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">แผนผัง</text>
          <text x="320" y="42" text-anchor="middle" fill="#1e1b4b" font-size="22" font-weight="800">โคลงสี่สุภาพ (1 บท)</text>
          <text x="608" y="40" text-anchor="end" fill="#64748b" font-size="12" font-weight="600">เอก 7 แห่ง • โท 4 แห่ง</text>
          <g stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M 424 105 V 133 H 244 V 160"/>
            <path d="M 314 133 V 215 H 244"/>
            <path d="M 424 174 V 188 H 344 V 270 H 264"/>
          </g>
          <g fill="#94a3b8" font-size="11" font-weight="700">
            <text x="26" y="109">บาท 1</text><text x="26" y="164">บาท 2</text><text x="26" y="219">บาท 3</text><text x="26" y="274">บาท 4</text>
          </g>
          <g fill="#475569" font-size="22" font-weight="700">
            <text x="454" y="112">(</text><text x="536" y="112">)</text>
            <text x="454" y="222">(</text><text x="536" y="222">)</text>
          </g>
          <g fill="#dc2626" stroke="#ffffff" stroke-width="2">
            <circle cx="136" cy="105" r="10"/><circle cx="172" cy="105" r="10"/><circle cx="208" cy="105" r="10"/>
            <circle cx="388" cy="105" r="10"/><circle cx="424" cy="105" r="10"/>
            <circle cx="482" cy="105" r="10"/><circle cx="518" cy="105" r="10"/>
            <circle cx="100" cy="160" r="10"/><circle cx="172" cy="160" r="10"/><circle cx="208" cy="160" r="10"/><circle cx="244" cy="160" r="10"/>
            <circle cx="100" cy="215" r="10"/><circle cx="136" cy="215" r="10"/><circle cx="208" cy="215" r="10"/><circle cx="244" cy="215" r="10"/>
            <circle cx="388" cy="215" r="10"/>
            <circle cx="482" cy="215" r="10"/><circle cx="518" cy="215" r="10"/>
            <circle cx="100" cy="270" r="10"/><circle cx="172" cy="270" r="10"/><circle cx="208" cy="270" r="10"/>
            <circle cx="460" cy="270" r="10"/><circle cx="496" cy="270" r="10"/>
          </g>
          <g font-size="16" font-weight="800" text-anchor="middle">
            <text x="244" y="111" fill="#334155">เอก</text><text x="280" y="111" fill="#4f46e5">โท</text>
            <text x="136" y="166" fill="#334155">เอก</text><text x="388" y="166" fill="#334155">เอก</text><text x="424" y="166" fill="#4f46e5">โท</text>
            <text x="172" y="221" fill="#334155">เอก</text><text x="424" y="221" fill="#334155">เอก</text>
            <text x="136" y="276" fill="#334155">เอก</text><text x="244" y="276" fill="#4f46e5">โท</text><text x="388" y="276" fill="#334155">เอก</text><text x="424" y="276" fill="#4f46e5">โท</text>
          </g>
        </svg>
        <p class="text-xs text-slate-600 font-semibold mt-2 text-center">เอก 7 แห่ง โท 4 แห่ง • คำท้ายบาท 1 ➔ คำที่ 5 บาท 2 และบาท 3 • คำท้ายบาท 2 ➔ คำที่ 5 บาท 4</p>
      </div>
    `
  },
  {
    id: "klon",
    title: "4. การแต่งกลอน (กลอนแปด / กลอนสุภาพ)",
    icon: "fa-pen-nib",
    content: `
      <h3 class="text-xl font-bold text-rose-800 mb-3">ผังผูกพันฉันทลักษณ์ กลอนแปด</h3>
      <p class="mb-3 text-gray-700 leading-relaxed">
        <strong>กลอนแปด</strong> 1 บทมี 2 บาท 4 วรรค (สดับ, รับ, รอง, ส่ง)
      </p>

      <div class="my-4 p-3 bg-white rounded-2xl border border-indigo-100 shadow-sm flex flex-col items-center">
        <svg viewBox="0 0 680 315" fill="none" class="w-full max-w-2xl h-auto rounded-xl">
          <rect width="680" height="315" rx="20" fill="#f8faff"/>
          <rect x="1" y="1" width="678" height="313" rx="19" stroke="#e0e7ff" stroke-width="2"/>
          <rect x="24" y="20" width="96" height="30" rx="15" fill="#4f46e5"/>
          <text x="72" y="40" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">แผนผัง</text>
          <text x="340" y="42" text-anchor="middle" fill="#1e1b4b" font-size="22" font-weight="800">กลอนแปด หรือกลอนสุภาพ (2 บท)</text>
          <g stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M 284 105 V 80 H 432 V 105"/>
            <path d="M 572 105 V 134 H 256 V 160"/>
            <path d="M 432 134 V 160"/>
            <path d="M 572 160 H 604 V 215 H 572"/>
            <path d="M 284 215 V 190 H 432 V 215"/>
            <path d="M 572 215 V 244 H 256 V 270"/>
            <path d="M 432 244 V 270"/>
          </g>
          <text x="18" y="109" fill="#94a3b8" font-size="11" font-weight="700">บท 1</text>
          <text x="18" y="219" fill="#94a3b8" font-size="11" font-weight="700">บท 2</text>
          <g fill="#dc2626" stroke="#ffffff" stroke-width="1.8">
            <circle cx="88" cy="105" r="9.5"/><circle cx="116" cy="105" r="9.5"/><circle cx="144" cy="105" r="9.5"/><circle cx="172" cy="105" r="9.5"/><circle cx="200" cy="105" r="9.5"/><circle cx="228" cy="105" r="9.5"/><circle cx="256" cy="105" r="9.5"/><circle cx="284" cy="105" r="9.5"/>
            <circle cx="376" cy="105" r="9.5"/><circle cx="404" cy="105" r="9.5"/><circle cx="432" cy="105" r="9.5"/><circle cx="460" cy="105" r="9.5"/><circle cx="488" cy="105" r="9.5"/><circle cx="516" cy="105" r="9.5"/><circle cx="544" cy="105" r="9.5"/><circle cx="572" cy="105" r="9.5"/>
            <circle cx="60" cy="160" r="9.5"/><circle cx="88" cy="160" r="9.5"/><circle cx="116" cy="160" r="9.5"/><circle cx="144" cy="160" r="9.5"/><circle cx="172" cy="160" r="9.5"/><circle cx="200" cy="160" r="9.5"/><circle cx="228" cy="160" r="9.5"/><circle cx="256" cy="160" r="9.5"/>
            <circle cx="376" cy="160" r="9.5"/><circle cx="404" cy="160" r="9.5"/><circle cx="432" cy="160" r="9.5"/><circle cx="460" cy="160" r="9.5"/><circle cx="488" cy="160" r="9.5"/><circle cx="516" cy="160" r="9.5"/><circle cx="544" cy="160" r="9.5"/><circle cx="572" cy="160" r="9.5"/>
            <circle cx="88" cy="215" r="9.5"/><circle cx="116" cy="215" r="9.5"/><circle cx="144" cy="215" r="9.5"/><circle cx="172" cy="215" r="9.5"/><circle cx="200" cy="215" r="9.5"/><circle cx="228" cy="215" r="9.5"/><circle cx="256" cy="215" r="9.5"/><circle cx="284" cy="215" r="9.5"/>
            <circle cx="376" cy="215" r="9.5"/><circle cx="404" cy="215" r="9.5"/><circle cx="432" cy="215" r="9.5"/><circle cx="460" cy="215" r="9.5"/><circle cx="488" cy="215" r="9.5"/><circle cx="516" cy="215" r="9.5"/><circle cx="544" cy="215" r="9.5"/><circle cx="572" cy="215" r="9.5"/>
            <circle cx="60" cy="270" r="9.5"/><circle cx="88" cy="270" r="9.5"/><circle cx="116" cy="270" r="9.5"/><circle cx="144" cy="270" r="9.5"/><circle cx="172" cy="270" r="9.5"/><circle cx="200" cy="270" r="9.5"/><circle cx="228" cy="270" r="9.5"/><circle cx="256" cy="270" r="9.5"/>
            <circle cx="376" cy="270" r="9.5"/><circle cx="404" cy="270" r="9.5"/><circle cx="432" cy="270" r="9.5"/><circle cx="460" cy="270" r="9.5"/><circle cx="488" cy="270" r="9.5"/><circle cx="516" cy="270" r="9.5"/><circle cx="544" cy="270" r="9.5"/><circle cx="572" cy="270" r="9.5"/>
          </g>
          <text x="612" y="191" fill="#4f46e5" font-size="10.5" font-weight="700">ระหว่างบท</text>
        </svg>
        <p class="text-xs text-slate-600 font-semibold mt-2 text-center">ท้ายวรรคสดับ ➔ คำที่ 3 วรรครับ • ท้ายวรรครับ ➔ ท้ายวรรครอง ➔ คำที่ 3 วรรคส่ง • ระหว่างบท: ท้ายวรรคส่งบท 1 ➔ ท้ายวรรครับบท 2</p>
      </div>
    `
  },
  {
    id: "chan",
    title: "5. การแต่งฉันท์ (อินทรวิเชียรฉันท์ 11)",
    icon: "fa-crown",
    content: `
      <h3 class="text-xl font-bold text-purple-800 mb-3">ผังผูกพัน อินทรวิเชียรฉันท์ 11</h3>
      <p class="mb-3 text-gray-700 leading-relaxed">
        บังคับคำ <strong>ครุ ( ั )</strong> เสียงหนัก และ <strong>ลหุ ( ุ )</strong> เสียงเบา
      </p>

      <div class="my-4 p-3 bg-white rounded-2xl border border-indigo-100 shadow-sm flex flex-col items-center">
        <svg viewBox="0 0 640 340" fill="none" class="w-full max-w-2xl h-auto rounded-xl">
          <rect width="640" height="340" rx="20" fill="#f8faff"/>
          <rect x="1" y="1" width="638" height="338" rx="19" stroke="#e0e7ff" stroke-width="2"/>
          <rect x="24" y="20" width="96" height="30" rx="15" fill="#4f46e5"/>
          <text x="72" y="40" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">แผนผัง</text>
          <text x="320" y="42" text-anchor="middle" fill="#1e1b4b" font-size="22" font-weight="800">อินทรวิเชียรฉันท์ 11 (2 บท)</text>
          <text x="608" y="40" text-anchor="end" fill="#64748b" font-size="12" font-weight="600">ครุ (ั) • ลหุ (ุ)</text>
          <g stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M 256 91 V 77 H 408 V 91"/>
            <path d="M 504 121 V 141 H 192 V 151"/>
            <path d="M 514 172 H 542 V 234 H 514"/>
            <path d="M 256 215 V 201 H 408 V 215"/>
            <path d="M 504 245 V 265 H 192 V 275"/>
          </g>
          <text x="20" y="114" fill="#94a3b8" font-size="11" font-weight="700">บท 1</text>
          <text x="20" y="238" fill="#94a3b8" font-size="11" font-weight="700">บท 2</text>
          <g fill="#dc2626" stroke="#ffffff" stroke-width="2">
            <circle cx="128" cy="110" r="9.5"/><circle cx="160" cy="110" r="9.5"/><circle cx="192" cy="110" r="9.5"/><circle cx="224" cy="110" r="9.5"/><circle cx="256" cy="110" r="9.5"/>
            <circle cx="344" cy="110" r="9.5"/><circle cx="376" cy="110" r="9.5"/><circle cx="408" cy="110" r="9.5"/><circle cx="440" cy="110" r="9.5"/><circle cx="472" cy="110" r="9.5"/><circle cx="504" cy="110" r="9.5"/>
            <circle cx="64" cy="172" r="9.5"/><circle cx="96" cy="172" r="9.5"/><circle cx="128" cy="172" r="9.5"/><circle cx="160" cy="172" r="9.5"/><circle cx="192" cy="172" r="9.5"/>
            <circle cx="344" cy="172" r="9.5"/><circle cx="376" cy="172" r="9.5"/><circle cx="408" cy="172" r="9.5"/><circle cx="440" cy="172" r="9.5"/><circle cx="472" cy="172" r="9.5"/><circle cx="504" cy="172" r="9.5"/>
            <circle cx="128" cy="234" r="9.5"/><circle cx="160" cy="234" r="9.5"/><circle cx="192" cy="234" r="9.5"/><circle cx="224" cy="234" r="9.5"/><circle cx="256" cy="234" r="9.5"/>
            <circle cx="344" cy="234" r="9.5"/><circle cx="376" cy="234" r="9.5"/><circle cx="408" cy="234" r="9.5"/><circle cx="440" cy="234" r="9.5"/><circle cx="472" cy="234" r="9.5"/><circle cx="504" cy="234" r="9.5"/>
            <circle cx="64" cy="296" r="9.5"/><circle cx="96" cy="296" r="9.5"/><circle cx="128" cy="296" r="9.5"/><circle cx="160" cy="296" r="9.5"/><circle cx="192" cy="296" r="9.5"/>
            <circle cx="344" cy="296" r="9.5"/><circle cx="376" cy="296" r="9.5"/><circle cx="408" cy="296" r="9.5"/><circle cx="440" cy="296" r="9.5"/><circle cx="472" cy="296" r="9.5"/><circle cx="504" cy="296" r="9.5"/>
          </g>
          <g font-size="14" font-weight="800" text-anchor="middle" fill="#334155">
            <text x="128" y="96">ั</text><text x="160" y="96">ั</text><text x="192" y="131">ุ</text><text x="224" y="96">ั</text><text x="256" y="96">ั</text>
            <text x="344" y="131">ุ</text><text x="376" y="131">ุ</text><text x="408" y="96">ั</text><text x="440" y="131">ุ</text><text x="472" y="96">ั</text><text x="504" y="96">ั</text>
            <text x="64" y="158">ั</text><text x="96" y="158">ั</text><text x="128" y="193">ุ</text><text x="160" y="158">ั</text><text x="192" y="158">ั</text>
            <text x="344" y="193">ุ</text><text x="376" y="193">ุ</text><text x="408" y="158">ั</text><text x="440" y="193">ุ</text><text x="472" y="158">ั</text><text x="504" y="158">ั</text>
            <text x="128" y="220">ั</text><text x="160" y="220">ั</text><text x="192" y="255">ุ</text><text x="224" y="220">ั</text><text x="256" y="220">ั</text>
            <text x="344" y="255">ุ</text><text x="376" y="255">ุ</text><text x="408" y="220">ั</text><text x="440" y="255">ุ</text><text x="472" y="220">ั</text><text x="504" y="220">ั</text>
            <text x="64" y="282">ั</text><text x="96" y="282">ั</text><text x="128" y="317">ุ</text><text x="160" y="282">ั</text><text x="192" y="282">ั</text>
            <text x="344" y="317">ุ</text><text x="376" y="317">ุ</text><text x="408" y="282">ั</text><text x="440" y="317">ุ</text><text x="472" y="282">ั</text><text x="504" y="282">ั</text>
          </g>
          <text x="550" y="207" fill="#4f46e5" font-size="10.5" font-weight="700">ระหว่างบท</text>
        </svg>
        <p class="text-xs text-slate-600 font-semibold mt-2 text-center">คำท้ายวรรค 1 ➔ คำที่ 3 วรรค 2 • คำท้ายวรรค 2 ➔ คำท้ายวรรค 3 • ระหว่างบท: คำท้ายวรรค 4 ➔ คำท้ายวรรค 6</p>
      </div>
    `
  }
];

// ข้อสอบแบบทดสอบก่อนเรียน - หลังเรียน (15 ข้อ เวลา 7 นาที 30 วินาที = 450 วินาที)
const TEST_QUESTIONS = [
  {
    id: 1,
    question: "ข้อใดอธิบายความหมายของ 'คำประพันธ์' ได้ถูกต้องที่สุด",
    options: [
      "การนำคำมาเรียงกันโดยไม่จำเป็นต้องมีรูปแบบ",
      "การนำถ้อยคำมาเรียบเรียงตามรูปแบบที่กำหนดและมีสัมผัสที่ไพเราะ",
      "การนำเรื่องราวมาเขียนเป็นความเรียงให้มีเนื้อหายาว",
      "การนำคำศัพท์ยาก ๆ มาเรียบเรียงเป็นประโยค"
    ],
    answer: 1,
    explanation: "การนำถ้อยคำมาเรียบเรียงตามรูปแบบที่กำหนดและมีสัมผัสที่ไพเราะ"
  },
  {
    id: 2,
    question: "ข้อใดกล่าวถึง 'การแต่งคำประพันธ์' ได้ถูกต้อง",
    options: [
      "การนำคำมาเรียบเรียงเป็นบทร้อยแก้วตามความต้องการ",
      "การนำคำมาเรียบเรียงเป็นบทร้อยกรองตามรูปแบบที่กำหนด",
      "การนำคำมาเขียนเป็นเรื่องสั้นโดยไม่มีข้อบังคับ",
      "การนำคำที่มีความหมายเหมือนกันมาเรียงต่อกัน"
    ],
    answer: 1,
    explanation: "การนำคำมาเรียบเรียงเป็นบทร้อยกรองตามรูปแบบที่กำหนด"
  },
  {
    id: 3,
    question: "หากนักเรียนต้องการแต่งคำประพันธ์เกี่ยวกับ 'การอนุรักษ์สิ่งแวดล้อม' ขั้นตอนแรกควรทำสิ่งใด",
    options: [
      "แต่งคำประพันธ์ทันที",
      "กำหนดจำนวนบทก่อน",
      "กำหนดหัวข้อเรื่องที่จะนำมาแต่ง",
      "อ่านทบทวนคำประพันธ์ที่แต่งเสร็จแล้ว"
    ],
    answer: 2,
    explanation: "ขั้นตอนแรกของการแต่งคำประพันธ์คือกำหนดหัวข้อเรื่องที่จะนำมาแต่ง"
  },
  {
    id: 4,
    question: "ข้อใดเรียงลำดับวิธีการแต่งคำประพันธ์ได้เหมาะสมที่สุด",
    options: [
      "กำหนดหัวข้อ ➔ กำหนดชนิดคำประพันธ์ ➔ กำหนดโครงเรื่อง ➔ แต่ง ➔ ทบทวนแก้ไข",
      "กำหนดโครงเรื่อง ➔ แต่ง ➔ กำหนดหัวข้อ ➔ ทบทวน ➔ กำหนดชนิดคำประพันธ์",
      "แต่ง ➔ กำหนดหัวข้อ ➔ กำหนดชนิดคำประพันธ์ ➔ ทบทวน ➔ กำหนดโครงเรื่อง",
      "กำหนดชนิดคำประพันธ์ ➔ แต่ง ➔ กำหนดหัวข้อ ➔ กำหนดโครงเรื่อง ➔ ทบทวน"
    ],
    answer: 0,
    explanation: "ลำดับที่ถูกต้อง: กำหนดหัวข้อ ➔ กำหนดชนิดคำประพันธ์ ➔ กำหนดโครงเรื่อง ➔ แต่ง ➔ ทบทวนแก้ไข"
  },
  {
    id: 5,
    question: "หากแต่งคำประพันธ์เสร็จแล้วพบว่าจำนวนคำและสัมผัสไม่ตรงตามข้อบังคับ ควรดำเนินการอย่างไร",
    options: [
      "ปล่อยไว้เพราะเนื้อหาสำคัญกว่า",
      "เปลี่ยนชื่อเรื่องเพื่อให้เข้ากับบทประพันธ์",
      "อ่านทบทวนและแก้ไขข้อผิดพลาดให้ถูกต้อง",
      "ตัดบทที่มีข้อผิดพลาดออกทั้งหมด"
    ],
    answer: 2,
    explanation: "อ่านทบทวนและแก้ไขข้อผิดพลาดให้ถูกต้อง"
  },
  {
    id: 6,
    question: "ข้อใด ไม่ใช่ ลักษณะของคำประพันธ์ที่ดี",
    options: [
      "มีรูปแบบถูกต้องตามลักษณะบังคับ",
      "มีการใช้ข้อความหรือถ้อยคำที่ดี",
      "มีสัมผัสที่ทำให้เกิดความไพเราะ",
      "ใช้คำศัพท์ยากและซับซ้อนมากที่สุด"
    ],
    answer: 3,
    explanation: "คำประพันธ์ที่ดีไม่จำเป็นต้องใช้คำศัพท์ยากและซับซ้อนมากที่สุด"
  },
  {
    id: 7,
    question: "ข้อใดกล่าวถึง 'สัมผัสสระ' ได้ถูกต้อง",
    options: [
      "การใช้พยัญชนะต้นเหมือนกันโดยไม่สนใจเสียงสระ",
      "การใช้คำที่มีเสียงสระเหมือนกันและเป็นไปตามหลักของสัมผัส",
      "การใช้คำที่มีความหมายเหมือนกันมาเรียงกัน",
      "การใช้คำที่มีวรรณยุกต์เหมือนกันทุกคำ"
    ],
    answer: 1,
    explanation: "สัมผัสสระ คือ การใช้คำที่มีเสียงสระและตัวสะกดมาตราเดียวกัน"
  },
  {
    id: 8,
    question: "ข้อใดเป็นลักษณะสำคัญของ 'สัมผัสพยัญชนะ'",
    options: [
      "ใช้พยัญชนะต้นตัวเดียวกันหรือเสียงเดียวกัน",
      "ใช้สระเดียวกันและตัวสะกดมาตราเดียวกัน",
      "ใช้คำที่อยู่ท้ายวรรคเท่านั้น",
      "ใช้คำที่มีความหมายตรงข้ามกัน"
    ],
    answer: 0,
    explanation: "สัมผัสพยัญชนะ (สัมผัสอักษร) คือการใช้พยัญชนะต้นตัวเดียวกันหรือเสียงเดียวกัน"
  },
  {
    id: 9,
    question: "ข้อใดอธิบายความแตกต่างระหว่าง 'สัมผัสนอก' และ 'สัมผัสใน' ได้ถูกต้องที่สุด",
    options: [
      "สัมผัสนอกเป็นสัมผัสบังคับ ส่วนสัมผัสในเป็นสัมผัสที่เพิ่มเพื่อความไพเราะ",
      "สัมผัสนอกใช้เฉพาะสัมผัสพยัญชนะ ส่วนสัมผัสในใช้เฉพาะสัมผัสสระ",
      "สัมผัสนอกอยู่ในวรรคเดียวกัน ส่วนสัมผัสในอยู่ระหว่างบท",
      "สัมผัสนอกไม่จำเป็นต้องมี แต่สัมผัสในเป็นข้อบังคับ"
    ],
    answer: 0,
    explanation: "สัมผัสนอกเป็นสัมผัสบังคับระหว่างวรรค ส่วนสัมผัสในเป็นสัมผัสในวรรคเพื่อเพิ่มความไพเราะ"
  },
  {
    id: 10,
    question: "เพราะเหตุใด 'สัมผัสนอก' จึงมีความสำคัญต่อคำประพันธ์",
    options: [
      "เพราะช่วยกำหนดความยาวของเรื่อง",
      "เพราะเป็นสัมผัสบังคับ หากไม่เป็นไปตามฉันทลักษณ์ถือว่าผิด",
      "เพราะทำให้คำประพันธ์มีเนื้อหามากขึ้น",
      "เพราะช่วยให้สามารถใช้คำซ้ำได้ทุกตำแหน่ง"
    ],
    answer: 1,
    explanation: "เพราะสัมผัสนอกเป็นสัมผัสบังคับ หากไม่ถูกต้องถือว่าผิดฉันทลักษณ์"
  },
  {
    id: 11,
    question: "'ฉันทลักษณ์' หมายถึงข้อใด",
    options: [
      "ศิลปะการเลือกใช้คำให้มีความหมาย",
      "ตำราว่าด้วยคำประพันธ์หรือลักษณะบังคับของคำประพันธ์",
      "การกำหนดหัวข้อในการแต่งคำประพันธ์",
      "การตรวจสอบความถูกต้องของตัวสะกด"
    ],
    answer: 1,
    explanation: "ตำราว่าด้วยคำประพันธ์หรือลักษณะบังคับของคำประพันธ์"
  },
  {
    id: 12,
    question: "ข้อใดเป็น 'ลักษณะบังคับร่วม' ของคำประพันธ์",
    options: [
      "คำเอกและคำโท",
      "คำครุและคำลหุ",
      "คณะและสัมผัส",
      "คำเป็นและคำตาย"
    ],
    answer: 2,
    explanation: "คณะและสัมผัส เป็นลักษณะบังคับร่วมที่คำประพันธ์ทุกชนิดต้องมี"
  },
  {
    id: 13,
    question: "ข้อใดกล่าวถึง 'วรรค' ได้ถูกต้อง",
    options: [
      "ส่วนย่อยของบท",
      "ส่วนย่อยของบาท",
      "คำประพันธ์ตอนหนึ่ง ๆ",
      "การกำหนดจำนวนคำในบทประพันธ์"
    ],
    answer: 2,
    explanation: "วรรค หมายถึง คำประพันธ์ตอนหนึ่ง ๆ"
  },
  {
    id: 14,
    question: "หากกล่าวว่า 'โคลงสี่สุภาพ 1 บาท มี 2 วรรค' ข้อความนี้แสดงความสัมพันธ์ของข้อใด",
    options: [
      "คำกับวรรค",
      "วรรคกับบาท",
      "บาทกับบท",
      "คณะและสัมผัส"
    ],
    answer: 1,
    explanation: "ข้อความแสดงความสัมพันธ์ระหว่าง วรรคกับบาท"
  },
  {
    id: 15,
    question: "ข้อใดอธิบายคำว่า 'คณะ' ในการแต่งคำประพันธ์ได้ถูกต้องที่สุด",
    options: [
      "การกำหนดหัวข้อและเนื้อหาของคำประพันธ์",
      "การกำหนดเสียงวรรณยุกต์ของคำทุกคำ",
      "การกำหนดตำแหน่งของสัมผัสพยัญชนะ",
      "การกำหนดจำนวนคำในวรรค บาท หรือบทของคำประพันธ์"
    ],
    answer: 3,
    explanation: "คณะ คือการกำหนดจำนวนคำในวรรค บาท หรือบทของคำประพันธ์"
  }
];

// ด่านที่ 1 (ใหม่): ผังผูกพันฉันทลักษณ์ SVG 4 ข้อ
const STAGE1_DIAGRAMS = [
  {
    id: "kap_11",
    title: "ข้อที่ 1: กาพย์ยานี 11",
    subtitle: "ลากเส้นตรงฉากเชื่อมจุดสัมผัสบังคับของ กาพย์ยานี 11 ให้ถูกต้องตามผัง",
    type: "กาพย์ยานี 11",
    syllables: [
      { id: "w1_1", text: "", x: 48, y: 30, lahokhu: "normal" },
      { id: "w1_2", text: "", x: 76, y: 30, lahokhu: "normal" },
      { id: "w1_3", text: "", x: 104, y: 30, lahokhu: "normal" },
      { id: "w1_4", text: "", x: 132, y: 30, lahokhu: "normal" },
      { id: "w1_5", text: "", x: 160, y: 30, lahokhu: "target" },

      { id: "w2_1", text: "", x: 290, y: 30, lahokhu: "normal" },
      { id: "w2_2", text: "", x: 318, y: 30, lahokhu: "normal" },
      { id: "w2_3", text: "", x: 346, y: 30, lahokhu: "target" },
      { id: "w2_4", text: "", x: 374, y: 30, lahokhu: "normal" },
      { id: "w2_5", text: "", x: 402, y: 30, lahokhu: "normal" },
      { id: "w2_6", text: "", x: 430, y: 30, lahokhu: "target" },

      { id: "w3_1", text: "", x: 20, y: 80, lahokhu: "normal" },
      { id: "w3_2", text: "", x: 48, y: 80, lahokhu: "normal" },
      { id: "w3_3", text: "", x: 76, y: 80, lahokhu: "normal" },
      { id: "w3_4", text: "", x: 104, y: 80, lahokhu: "normal" },
      { id: "w3_5", text: "", x: 132, y: 80, lahokhu: "target" },

      { id: "w4_1", text: "", x: 290, y: 80, lahokhu: "normal" },
      { id: "w4_2", text: "", x: 318, y: 80, lahokhu: "normal" },
      { id: "w4_3", text: "", x: 346, y: 80, lahokhu: "normal" },
      { id: "w4_4", text: "", x: 374, y: 80, lahokhu: "normal" },
      { id: "w4_5", text: "", x: 402, y: 80, lahokhu: "normal" },
      { id: "w4_6", text: "", x: 430, y: 80, lahokhu: "target" },

      { id: "w5_1", text: "", x: 48, y: 130, lahokhu: "normal" },
      { id: "w5_2", text: "", x: 76, y: 130, lahokhu: "normal" },
      { id: "w5_3", text: "", x: 104, y: 130, lahokhu: "normal" },
      { id: "w5_4", text: "", x: 132, y: 130, lahokhu: "normal" },
      { id: "w5_5", text: "", x: 160, y: 130, lahokhu: "target" },

      { id: "w6_1", text: "", x: 290, y: 130, lahokhu: "normal" },
      { id: "w6_2", text: "", x: 318, y: 130, lahokhu: "normal" },
      { id: "w6_3", text: "", x: 346, y: 130, lahokhu: "target" },
      { id: "w6_4", text: "", x: 374, y: 130, lahokhu: "normal" },
      { id: "w6_5", text: "", x: 402, y: 130, lahokhu: "normal" },
      { id: "w6_6", text: "", x: 430, y: 130, lahokhu: "target" },

      { id: "w7_1", text: "", x: 20, y: 180, lahokhu: "normal" },
      { id: "w7_2", text: "", x: 48, y: 180, lahokhu: "normal" },
      { id: "w7_3", text: "", x: 76, y: 180, lahokhu: "normal" },
      { id: "w7_4", text: "", x: 104, y: 180, lahokhu: "normal" },
      { id: "w7_5", text: "", x: 132, y: 180, lahokhu: "target" },

      { id: "w8_1", text: "", x: 290, y: 180, lahokhu: "normal" },
      { id: "w8_2", text: "", x: 318, y: 180, lahokhu: "normal" },
      { id: "w8_3", text: "", x: 346, y: 180, lahokhu: "normal" },
      { id: "w8_4", text: "", x: 374, y: 180, lahokhu: "normal" },
      { id: "w8_5", text: "", x: 402, y: 180, lahokhu: "normal" },
      { id: "w8_6", text: "", x: 430, y: 180, lahokhu: "normal" }
    ],
    correctConnections: [
      { from: "w1_5", to: "w2_3", altTo: ["w2_1", "w2_2", "w2_3"] },
      { from: "w2_6", to: "w3_5" },
      { from: "w4_6", to: "w6_6", altTo: ["w4_6", "w6_6", "w5_5"], isInterStanza: true },
      { from: "w5_5", to: "w6_3", altTo: ["w6_1", "w6_2", "w6_3"] },
      { from: "w6_6", to: "w7_5" }
    ]
  },
  {
    id: "khlong_4",
    title: "ข้อที่ 2: โคลงสี่สุภาพ",
    subtitle: "โยงเส้นสัมผัสบังคับของโคลงสี่สุภาพ (เอก 7 แห่ง โท 4 แห่ง)",
    type: "โคลงสี่สุภาพ",
    hasParentheses: true,
    syllables: [
      // บาท 1 (ย่อหน้า) : 🔴 🔴 🔴 เอก โท   🔴 🔴 ( 🔴 🔴 )
      { id: "k1_1", text: "", x: 76, y: 36, lahokhu: "normal" },
      { id: "k1_2", text: "", x: 108, y: 36, lahokhu: "normal" },
      { id: "k1_3", text: "", x: 140, y: 36, lahokhu: "normal" },
      { id: "k1_4", text: "", x: 172, y: 36, lahokhu: "ek" },
      { id: "k1_5", text: "", x: 204, y: 36, lahokhu: "tho" },
      { id: "k1_6", text: "", x: 316, y: 36, lahokhu: "normal" },
      { id: "k1_7", text: "", x: 348, y: 36, lahokhu: "target" },
      { id: "k1_8", text: "", x: 396, y: 36, lahokhu: "normal", inParens: "left" },
      { id: "k1_9", text: "", x: 428, y: 36, lahokhu: "normal", inParens: "right" },

      // บาท 2 (ชิดซ้าย) : 🔴 เอก 🔴 🔴 🔴   เอก โท
      { id: "k2_1", text: "", x: 44, y: 88, lahokhu: "normal" },
      { id: "k2_2", text: "", x: 76, y: 88, lahokhu: "ek" },
      { id: "k2_3", text: "", x: 108, y: 88, lahokhu: "normal" },
      { id: "k2_4", text: "", x: 140, y: 88, lahokhu: "normal" },
      { id: "k2_5", text: "", x: 172, y: 88, lahokhu: "target" },
      { id: "k2_6", text: "", x: 316, y: 88, lahokhu: "ek" },
      { id: "k2_7", text: "", x: 348, y: 88, lahokhu: "tho_target" },

      // บาท 3 (ชิดซ้ายตรงกับบาท 2) : 🔴 🔴 เอก 🔴 🔴   🔴 เอก ( 🔴 🔴 )
      { id: "k3_1", text: "", x: 44, y: 140, lahokhu: "normal" },
      { id: "k3_2", text: "", x: 76, y: 140, lahokhu: "normal" },
      { id: "k3_3", text: "", x: 108, y: 140, lahokhu: "ek" },
      { id: "k3_4", text: "", x: 140, y: 140, lahokhu: "normal" },
      { id: "k3_5", text: "", x: 172, y: 140, lahokhu: "target" },
      { id: "k3_6", text: "", x: 316, y: 140, lahokhu: "normal" },
      { id: "k3_7", text: "", x: 348, y: 140, lahokhu: "ek" },
      { id: "k3_8", text: "", x: 396, y: 140, lahokhu: "normal", inParens: "left" },
      { id: "k3_9", text: "", x: 428, y: 140, lahokhu: "normal", inParens: "right" },

      // บาท 4 (ชิดซ้าย) : 🔴 เอก 🔴 🔴 โท   เอก โท 🔴 🔴
      { id: "k4_1", text: "", x: 44, y: 192, lahokhu: "normal" },
      { id: "k4_2", text: "", x: 76, y: 192, lahokhu: "ek" },
      { id: "k4_3", text: "", x: 108, y: 192, lahokhu: "normal" },
      { id: "k4_4", text: "", x: 140, y: 192, lahokhu: "normal" },
      { id: "k4_5", text: "", x: 172, y: 192, lahokhu: "tho_target" },
      { id: "k4_6", text: "", x: 316, y: 192, lahokhu: "ek" },
      { id: "k4_7", text: "", x: 348, y: 192, lahokhu: "tho" },
      { id: "k4_8", text: "", x: 380, y: 192, lahokhu: "normal" },
      { id: "k4_9", text: "", x: 412, y: 192, lahokhu: "normal" }
    ],
    correctConnections: [
      { from: "k1_7", to: "k2_5" },
      { from: "k1_7", to: "k3_5" },
      { from: "k2_7", to: "k4_5" }
    ]
  },
  {
    id: "klon_8",
    title: "ข้อที่ 3: กลอนแปด",
    subtitle: "ลากเส้นตรงฉากเชื่อมจุดสัมผัสบังคับของ กลอนแปด ให้ถูกต้องตามผัง",
    type: "กลอนแปด",
    syllables: [
      { id: "g1_1", text: "", x: 48, y: 30, lahokhu: "normal" },
      { id: "g1_2", text: "", x: 76, y: 30, lahokhu: "normal" },
      { id: "g1_3", text: "", x: 104, y: 30, lahokhu: "normal" },
      { id: "g1_4", text: "", x: 132, y: 30, lahokhu: "normal" },
      { id: "g1_5", text: "", x: 160, y: 30, lahokhu: "normal" },
      { id: "g1_6", text: "", x: 188, y: 30, lahokhu: "normal" },
      { id: "g1_7", text: "", x: 216, y: 30, lahokhu: "normal" },
      { id: "g1_8", text: "", x: 244, y: 30, lahokhu: "target" },

      { id: "g2_1", text: "", x: 300, y: 30, lahokhu: "normal" },
      { id: "g2_2", text: "", x: 328, y: 30, lahokhu: "normal" },
      { id: "g2_3", text: "", x: 356, y: 30, lahokhu: "target" },
      { id: "g2_4", text: "", x: 384, y: 30, lahokhu: "normal" },
      { id: "g2_5", text: "", x: 412, y: 30, lahokhu: "normal" },
      { id: "g2_6", text: "", x: 440, y: 30, lahokhu: "normal" },
      { id: "g2_7", text: "", x: 468, y: 30, lahokhu: "normal" },
      { id: "g2_8", text: "", x: 496, y: 30, lahokhu: "target" },

      { id: "g3_1", text: "", x: 20, y: 80, lahokhu: "normal" },
      { id: "g3_2", text: "", x: 48, y: 80, lahokhu: "normal" },
      { id: "g3_3", text: "", x: 76, y: 80, lahokhu: "normal" },
      { id: "g3_4", text: "", x: 104, y: 80, lahokhu: "normal" },
      { id: "g3_5", text: "", x: 132, y: 80, lahokhu: "normal" },
      { id: "g3_6", text: "", x: 160, y: 80, lahokhu: "normal" },
      { id: "g3_7", text: "", x: 188, y: 80, lahokhu: "normal" },
      { id: "g3_8", text: "", x: 216, y: 80, lahokhu: "target" },

      { id: "g4_1", text: "", x: 300, y: 80, lahokhu: "normal" },
      { id: "g4_2", text: "", x: 328, y: 80, lahokhu: "normal" },
      { id: "g4_3", text: "", x: 356, y: 80, lahokhu: "target" },
      { id: "g4_4", text: "", x: 384, y: 80, lahokhu: "normal" },
      { id: "g4_5", text: "", x: 412, y: 80, lahokhu: "normal" },
      { id: "g4_6", text: "", x: 440, y: 80, lahokhu: "normal" },
      { id: "g4_7", text: "", x: 468, y: 80, lahokhu: "normal" },
      { id: "g4_8", text: "", x: 496, y: 80, lahokhu: "target" },

      { id: "g5_1", text: "", x: 48, y: 130, lahokhu: "normal" },
      { id: "g5_2", text: "", x: 76, y: 130, lahokhu: "normal" },
      { id: "g5_3", text: "", x: 104, y: 130, lahokhu: "normal" },
      { id: "g5_4", text: "", x: 132, y: 130, lahokhu: "normal" },
      { id: "g5_5", text: "", x: 160, y: 130, lahokhu: "normal" },
      { id: "g5_6", text: "", x: 188, y: 130, lahokhu: "normal" },
      { id: "g5_7", text: "", x: 216, y: 130, lahokhu: "normal" },
      { id: "g5_8", text: "", x: 244, y: 130, lahokhu: "target" },

      { id: "g6_1", text: "", x: 300, y: 130, lahokhu: "normal" },
      { id: "g6_2", text: "", x: 328, y: 130, lahokhu: "normal" },
      { id: "g6_3", text: "", x: 356, y: 130, lahokhu: "target" },
      { id: "g6_4", text: "", x: 384, y: 130, lahokhu: "normal" },
      { id: "g6_5", text: "", x: 412, y: 130, lahokhu: "normal" },
      { id: "g6_6", text: "", x: 440, y: 130, lahokhu: "normal" },
      { id: "g6_7", text: "", x: 468, y: 130, lahokhu: "normal" },
      { id: "g6_8", text: "", x: 496, y: 130, lahokhu: "target" },

      { id: "g7_1", text: "", x: 20, y: 180, lahokhu: "normal" },
      { id: "g7_2", text: "", x: 48, y: 180, lahokhu: "normal" },
      { id: "g7_3", text: "", x: 76, y: 180, lahokhu: "normal" },
      { id: "g7_4", text: "", x: 104, y: 180, lahokhu: "normal" },
      { id: "g7_5", text: "", x: 132, y: 180, lahokhu: "normal" },
      { id: "g7_6", text: "", x: 160, y: 180, lahokhu: "normal" },
      { id: "g7_7", text: "", x: 188, y: 180, lahokhu: "normal" },
      { id: "g7_8", text: "", x: 216, y: 180, lahokhu: "target" },

      { id: "g8_1", text: "", x: 300, y: 180, lahokhu: "normal" },
      { id: "g8_2", text: "", x: 328, y: 180, lahokhu: "normal" },
      { id: "g8_3", text: "", x: 356, y: 180, lahokhu: "target" },
      { id: "g8_4", text: "", x: 384, y: 180, lahokhu: "normal" },
      { id: "g8_5", text: "", x: 412, y: 180, lahokhu: "normal" },
      { id: "g8_6", text: "", x: 440, y: 180, lahokhu: "normal" },
      { id: "g8_7", text: "", x: 468, y: 180, lahokhu: "normal" },
      { id: "g8_8", text: "", x: 496, y: 180, lahokhu: "normal" }
    ],
    correctConnections: [
      { from: "g1_8", to: "g2_3", altTo: ["g2_3", "g2_5"] },
      { from: "g2_8", to: "g3_8" },
      { from: "g3_8", to: "g4_3", altTo: ["g4_3", "g4_5"] },
      { from: "g4_8", to: "g6_8", altTo: ["g4_8", "g6_8", "g5_8"], isInterStanza: true },
      { from: "g5_8", to: "g6_3", altTo: ["g6_3", "g6_5"] },
      { from: "g6_8", to: "g7_8" },
      { from: "g7_8", to: "g8_3", altTo: ["g8_3", "g8_5"] }
    ]
  },
  {
    id: "inthanawichian_11",
    title: "ข้อที่ 4: อินทรวิเชียรฉันท์ 11",
    subtitle: "โยงเส้นสัมผัสบังคับของอินทรวิเชียรฉันท์ 11 (ครุ ั บนจุด / ลหุ ุ ใต้จุด)",
    type: "อินทรวิเชียรฉันท์ 11",
    syllables: [
      // บท 1 บาท 1 : ั ั ุ ั ั  |  ุ ุ ั ุ ั ั
      { id: "i1_1", text: "", x: 108, y: 34, lahokhu: "kru" },
      { id: "i1_2", text: "", x: 136, y: 34, lahokhu: "kru" },
      { id: "i1_3", text: "", x: 164, y: 34, lahokhu: "lahu" },
      { id: "i1_4", text: "", x: 192, y: 34, lahokhu: "kru" },
      { id: "i1_5", text: "", x: 220, y: 34, lahokhu: "kru_target" },

      { id: "i1_6", text: "", x: 296, y: 34, lahokhu: "lahu" },
      { id: "i1_7", text: "", x: 324, y: 34, lahokhu: "lahu" },
      { id: "i1_8", text: "", x: 352, y: 34, lahokhu: "kru_target" },
      { id: "i1_9", text: "", x: 380, y: 34, lahokhu: "lahu" },
      { id: "i1_10", text: "", x: 408, y: 34, lahokhu: "kru" },
      { id: "i1_11", text: "", x: 436, y: 34, lahokhu: "kru_target" },

      // บท 1 บาท 2
      { id: "i2_1", text: "", x: 48, y: 88, lahokhu: "kru" },
      { id: "i2_2", text: "", x: 76, y: 88, lahokhu: "kru" },
      { id: "i2_3", text: "", x: 104, y: 88, lahokhu: "lahu" },
      { id: "i2_4", text: "", x: 132, y: 88, lahokhu: "kru" },
      { id: "i2_5", text: "", x: 160, y: 88, lahokhu: "kru_target" },

      { id: "i2_6", text: "", x: 296, y: 88, lahokhu: "lahu" },
      { id: "i2_7", text: "", x: 324, y: 88, lahokhu: "lahu" },
      { id: "i2_8", text: "", x: 352, y: 88, lahokhu: "kru" },
      { id: "i2_9", text: "", x: 380, y: 88, lahokhu: "lahu" },
      { id: "i2_10", text: "", x: 408, y: 88, lahokhu: "kru" },
      { id: "i2_11", text: "", x: 436, y: 88, lahokhu: "kru_target" },

      // บท 2 บาท 1
      { id: "i3_1", text: "", x: 108, y: 142, lahokhu: "kru" },
      { id: "i3_2", text: "", x: 136, y: 142, lahokhu: "kru" },
      { id: "i3_3", text: "", x: 164, y: 142, lahokhu: "lahu" },
      { id: "i3_4", text: "", x: 192, y: 142, lahokhu: "kru" },
      { id: "i3_5", text: "", x: 220, y: 142, lahokhu: "kru_target" },

      { id: "i3_6", text: "", x: 296, y: 142, lahokhu: "lahu" },
      { id: "i3_7", text: "", x: 324, y: 142, lahokhu: "lahu" },
      { id: "i3_8", text: "", x: 352, y: 142, lahokhu: "kru_target" },
      { id: "i3_9", text: "", x: 380, y: 142, lahokhu: "lahu" },
      { id: "i3_10", text: "", x: 408, y: 142, lahokhu: "kru" },
      { id: "i3_11", text: "", x: 436, y: 142, lahokhu: "kru_target" },

      // บท 2 บาท 2
      { id: "i4_1", text: "", x: 48, y: 196, lahokhu: "kru" },
      { id: "i4_2", text: "", x: 76, y: 196, lahokhu: "kru" },
      { id: "i4_3", text: "", x: 104, y: 196, lahokhu: "lahu" },
      { id: "i4_4", text: "", x: 132, y: 196, lahokhu: "kru" },
      { id: "i4_5", text: "", x: 160, y: 196, lahokhu: "kru_target" },

      { id: "i4_6", text: "", x: 296, y: 196, lahokhu: "lahu" },
      { id: "i4_7", text: "", x: 324, y: 196, lahokhu: "lahu" },
      { id: "i4_8", text: "", x: 352, y: 196, lahokhu: "kru" },
      { id: "i4_9", text: "", x: 380, y: 196, lahokhu: "lahu" },
      { id: "i4_10", text: "", x: 408, y: 196, lahokhu: "kru" },
      { id: "i4_11", text: "", x: 436, y: 196, lahokhu: "kru" }
    ],
    correctConnections: [
      { from: "i1_5", to: "i1_8" },
      { from: "i1_11", to: "i2_5" },
      { from: "i2_11", to: "i3_11", isInterStanza: true },
      { from: "i3_5", to: "i3_8" },
      { from: "i3_11", to: "i4_5" }
    ]
  }
];

// ด่านที่ 2 (ใหม่): เรียงร้อยบทร้อยกรอง 4 ข้อ
const STAGE2_REORDER_TASKS = [
  {
    id: 1,
    type: "กาพย์ยานี 11",
    title: "ข้อที่ 1: กาพย์ยานี 11 (เรื่องเสน่ห์อาหารไทย)",
    unitName: "วรรค",
    shuffledLines: [
      { id: "line_1_4", text: "เมื่อลิ้มลองจะติดใจ" },
      { id: "line_1_1", text: "เสน่ห์อาหารไทย" },
      { id: "line_1_3", text: "สำรับไทยทั้งผอง" },
      { id: "line_1_2", text: "มีอะไรให้ลิ้มลอง" },
      { id: "line_1_8", text: "แซ่บสะใจเมื่อได้ชิม" },
      { id: "line_1_5", text: "เริ่มที่ต้มยำกุ้ง" },
      { id: "line_1_7", text: "รสเด็ดเกินกว่าใคร" },
      { id: "line_1_6", text: "ใส่เครื่องปรุงสมุนไพร" }
    ],
    correctOrder: [
      "line_1_1", "line_1_2", "line_1_3", "line_1_4",
      "line_1_5", "line_1_6", "line_1_7", "line_1_8"
    ]
  },
  {
    id: 2,
    type: "กลอนแปด",
    title: "ข้อที่ 2: กลอนแปด (เรื่องเกิดเป็นคนดิ้นรนสู้ชีวิต)",
    unitName: "วรรค",
    shuffledLines: [
      { id: "line_2_4", text: "แต่สังขารไม่อยู่อย่างยั่งยืน" },
      { id: "line_2_1", text: "เกิดเป็นคนดิ้นรนสู้ชีวิต" },
      { id: "line_2_3", text: "มีสมบัติมากค่าอ่าโอฬาร" },
      { id: "line_2_2", text: "ต่างมุ่งคิดหาทรัพย์สร้างหลักฐาน" },
      { id: "line_2_8", text: "ชื่อยังตื่นฟื้นความดีที่ได้ทำ" },
      { id: "line_2_5", text: "แบ่งเวลาหาทรัพย์สร้างความดี" },
      { id: "line_2_7", text: "แม้ชีพดับลับร่างผ่านวันคืน" },
      { id: "line_2_6", text: "ให้เป็นที่เล่าขานของผู้อื่น" }
    ],
    correctOrder: [
      "line_2_1", "line_2_2", "line_2_3", "line_2_4",
      "line_2_5", "line_2_6", "line_2_7", "line_2_8"
    ]
  },
  {
    id: 3,
    type: "โคลงสี่สุภาพ",
    title: "ข้อที่ 3: โคลงสี่สุภาพ (ห้ามเพลิงไว้อย่าให้มีควัน)",
    unitName: "วรรค",
    shuffledLines: [
      { id: "line_3_4", text: "ส่องไซร้" },
      { id: "line_3_1", text: "ห้ามเพลิงไว้อย่าให้" },
      { id: "line_3_3", text: "ห้ามสุริยแสงจันทร์" },
      { id: "line_3_2", text: "มีควัน" },
      { id: "line_3_8", text: "จึ่งห้ามนินทา" },
      { id: "line_3_5", text: "ห้ามอายุให้ทัน" },
      { id: "line_3_7", text: "ห้ามดั่งนี้ไว้ได้" },
      { id: "line_3_6", text: "คืนเล่า" }
    ],
    correctOrder: [
      "line_3_1", "line_3_2", "line_3_3", "line_3_4",
      "line_3_5", "line_3_6", "line_3_7", "line_3_8"
    ]
  },
  {
    id: 4,
    type: "อินทรวิเชียรฉันท์ 11",
    title: "ข้อที่ 4: อินทรวิเชียรฉันท์ 11 (พึงมรรยาทยึด)",
    unitName: "วรรค",
    shuffledLines: [
      { id: "line_4_4", text: "อุปเฉทไมตรี" },
      { id: "line_4_1", text: "พึงมรรยาทยึด" },
      { id: "line_4_3", text: "รื้อริษยาอัน" },
      { id: "line_4_2", text: "สุประพฤติสงวนพรรค์" },
      { id: "line_4_8", text: "รวิวาทระแวงกัน" },
      { id: "line_4_5", text: "ดั่งนั้น ณ หมู่ใด" },
      { id: "line_4_7", text: "พร้อมเพรียงนิพัทธ์นี" },
      { id: "line_4_6", text: "ผิบไร้สมัครมี" }
    ],
    correctOrder: [
      "line_4_1", "line_4_2", "line_4_3", "line_4_4",
      "line_4_5", "line_4_6", "line_4_7", "line_4_8"
    ]
  }
];

// ด่านที่ 3 (ใหม่): จารึกคำประพันธ์ลงผลึก
const STAGE3_TOPICS = [
  "1. โรงเรียนน่าอยู่",
  "2. อนุรักษ์ธรรมชาติและสิ่งแวดล้อม",
  "3. ความเพียรพยายามนำสู่ความสำเร็จ",
  "4. วัฒนธรรมไทยงดงามล้ำค่า",
  "5. วินัยชนะความเกียจคร้าน"
];

const STAGE3_VERSE_TYPES = [
  "กาพย์ยานี 11",
  "กลอนแปด / กลอนสุภาพ",
  "โคลงสี่สุภาพ",
  "อินทรวิเชียรฉันท์ 11"
];

// รายชื่อนักเรียนตั้งต้น ปีการศึกษา 2569 ภาคเรียนที่ 1 ชั้น ม.5 (โรงเรียนหนองวัวซอพิทยาคม ห้อง 0-4 รวม 133 คน)
const DEFAULT_ROSTER_2569 = [
  // ห้อง 0 (1 คน)
  { seatNo: "3", studentId: "12851", prefix: "นางสาว", fullName: "ชไมพร แก่นนาคำ", grade: "ม.5", room: "0" },

  // ห้อง 1 (29 คน)
  { seatNo: "1", studentId: "12830", prefix: "นาย", fullName: "กรวีร์ จันปุย", grade: "ม.5", room: "1" },
  { seatNo: "2", studentId: "12832", prefix: "นาย", fullName: "จักริน เอกราช", grade: "ม.5", room: "1" },
  { seatNo: "3", studentId: "12835", prefix: "นาย", fullName: "ดรากอน ศรีหาราช", grade: "ม.5", room: "1" },
  { seatNo: "4", studentId: "12844", prefix: "นาย", fullName: "สงกรานต์ ศรีมะณี", grade: "ม.5", room: "1" },
  { seatNo: "5", studentId: "12855", prefix: "นางสาว", fullName: "ธาดารัศมิ์ สุภาเรือง", grade: "ม.5", room: "1" },
  { seatNo: "6", studentId: "12856", prefix: "นางสาว", fullName: "นัฐนิชา ภัยระงับ", grade: "ม.5", room: "1" },
  { seatNo: "7", studentId: "12857", prefix: "นางสาว", fullName: "นารีรัตน์ คนกลาง", grade: "ม.5", room: "1" },
  { seatNo: "8", studentId: "12858", prefix: "นางสาว", fullName: "พรพรรณ ถวิลไพร", grade: "ม.5", room: "1" },
  { seatNo: "9", studentId: "12860", prefix: "นางสาว", fullName: "วรรัตน์ แกะมา", grade: "ม.5", room: "1" },
  { seatNo: "10", studentId: "12861", prefix: "นางสาว", fullName: "ศิรินญา หงษ์คำ", grade: "ม.5", room: "1" },
  { seatNo: "11", studentId: "12914", prefix: "นาย", fullName: "ภัทรพล โมกศิริ", grade: "ม.5", room: "1" },
  { seatNo: "12", studentId: "12957", prefix: "นาย", fullName: "เพชร พิมพ์ภูลาด", grade: "ม.5", room: "1" },
  { seatNo: "13", studentId: "12962", prefix: "นางสาว", fullName: "กันยากร เมืองน้ำเที่ยง", grade: "ม.5", room: "1" },
  { seatNo: "14", studentId: "12989", prefix: "นาย", fullName: "มนัญชัย หนูสวัสดิ์", grade: "ม.5", room: "1" },
  { seatNo: "15", studentId: "12992", prefix: "นาย", fullName: "ศุภเกียรติ ศรีซุย", grade: "ม.5", room: "1" },
  { seatNo: "16", studentId: "12998", prefix: "นางสาว", fullName: "กมลพรรณ ชัยชาญ", grade: "ม.5", room: "1" },
  { seatNo: "17", studentId: "13001", prefix: "นางสาว", fullName: "จันทกานต์ แนวหาร", grade: "ม.5", room: "1" },
  { seatNo: "18", studentId: "13004", prefix: "นางสาว", fullName: "ชนิตสิรี ใคร่ครวญ", grade: "ม.5", room: "1" },
  { seatNo: "19", studentId: "13005", prefix: "นางสาว", fullName: "ชุติกาญจน์ ทองอุที", grade: "ม.5", room: "1" },
  { seatNo: "20", studentId: "13012", prefix: "นางสาว", fullName: "สิดาพร แก้วสาระพัดนึก", grade: "ม.5", room: "1" },
  { seatNo: "21", studentId: "13013", prefix: "นางสาว", fullName: "สุกัญญา บัวพันธุ์", grade: "ม.5", room: "1" },
  { seatNo: "22", studentId: "13263", prefix: "นางสาว", fullName: "สิริกัญญา ผาสุข", grade: "ม.5", room: "1" },
  { seatNo: "23", studentId: "13501", prefix: "นาย", fullName: "ศิวรักษ์ ศักดิ์อุบล", grade: "ม.5", room: "1" },
  { seatNo: "24", studentId: "13674", prefix: "นางสาว", fullName: "สุภารัตน์ กลิ่นรื่น", grade: "ม.5", room: "1" },
  { seatNo: "25", studentId: "13675", prefix: "นาย", fullName: "สราวุธ สีหาวงษ์", grade: "ม.5", room: "1" },
  { seatNo: "26", studentId: "13676", prefix: "นางสาว", fullName: "สุภัทรา สีสุทำ", grade: "ม.5", room: "1" },
  { seatNo: "27", studentId: "13677", prefix: "นาย", fullName: "ชัยวัฒน์ ไชยคิรินทร์", grade: "ม.5", room: "1" },
  { seatNo: "28", studentId: "13678", prefix: "นาย", fullName: "จิตรกร อุดมชาลี", grade: "ม.5", room: "1" },
  { seatNo: "29", studentId: "13711", prefix: "นางสาว", fullName: "จิรัฎฐ์ รักพร้า", grade: "ม.5", room: "1" },

  // ห้อง 2 (23 คน)
  { seatNo: "1", studentId: "12834", prefix: "นาย", fullName: "ณัฐวุฒิ สหะโต", grade: "ม.5", room: "2" },
  { seatNo: "2", studentId: "12842", prefix: "นาย", fullName: "วรารัญ มะรี", grade: "ม.5", room: "2" },
  { seatNo: "3", studentId: "12847", prefix: "นางสาว", fullName: "กวินธิดา ศรีปะโค", grade: "ม.5", room: "2" },
  { seatNo: "4", studentId: "12852", prefix: "นางสาว", fullName: "โชติกา ดงแสนสุข", grade: "ม.5", room: "2" },
  { seatNo: "5", studentId: "12864", prefix: "นางสาว", fullName: "สุกัญญา ศรีทาพุธ", grade: "ม.5", room: "2" },
  { seatNo: "6", studentId: "12865", prefix: "นางสาว", fullName: "อมิตา วงค์ศรีชา", grade: "ม.5", room: "2" },
  { seatNo: "7", studentId: "12869", prefix: "นางสาว", fullName: "ไอริสา จันทร์ปาน", grade: "ม.5", room: "2" },
  { seatNo: "8", studentId: "12929", prefix: "นางสาว", fullName: "จันทการติ์ ศรีจันทร์", grade: "ม.5", room: "2" },
  { seatNo: "9", studentId: "12936", prefix: "นางสาว", fullName: "ยุภาวดี ไกรสุข", grade: "ม.5", room: "2" },
  { seatNo: "10", studentId: "12938", prefix: "นางสาว", fullName: "ศรันยา สินโพธิ์", grade: "ม.5", room: "2" },
  { seatNo: "11", studentId: "12940", prefix: "นางสาว", fullName: "หนึ่งธิดา ทองอินทร์", grade: "ม.5", room: "2" },
  { seatNo: "12", studentId: "12942", prefix: "นางสาว", fullName: "อิศวรา ใจเป็น", grade: "ม.5", room: "2" },
  { seatNo: "13", studentId: "12949", prefix: "นาย", fullName: "ตะวัน ขาวแดง", grade: "ม.5", room: "2" },
  { seatNo: "14", studentId: "12953", prefix: "นาย", fullName: "ปฏิภาณ ศรีแจ่ม", grade: "ม.5", room: "2" },
  { seatNo: "15", studentId: "12960", prefix: "นาย", fullName: "สิทธิโชค ชมชื่น", grade: "ม.5", room: "2" },
  { seatNo: "16", studentId: "12974", prefix: "นางสาว", fullName: "สุพรรณกัลยา แสนพันดร", grade: "ม.5", room: "2" },
  { seatNo: "17", studentId: "13008", prefix: "นางสาว", fullName: "ภัทราพร อ้อยแขม", grade: "ม.5", room: "2" },
  { seatNo: "18", studentId: "13251", prefix: "นาย", fullName: "ภูดนัย สุประภาดา", grade: "ม.5", room: "2" },
  { seatNo: "19", studentId: "13494", prefix: "นางสาว", fullName: "สุกัลยา ปาเส", grade: "ม.5", room: "2" },
  { seatNo: "20", studentId: "13510", prefix: "นางสาว", fullName: "เบญญาพา เตียรถ์วัฒนานนท์", grade: "ม.5", room: "2" },
  { seatNo: "21", studentId: "13679", prefix: "นาย", fullName: "ชนะพล คำเขียว", grade: "ม.5", room: "2" },
  { seatNo: "22", studentId: "13681", prefix: "นาย", fullName: "อดิเทพ พุฒเขียว", grade: "ม.5", room: "2" },
  { seatNo: "23", studentId: "13713", prefix: "นาย", fullName: "ศักรินทร์ ทองคำดี", grade: "ม.5", room: "2" },

  // ห้อง 3 (43 คน)
  { seatNo: "1", studentId: "12695", prefix: "นางสาว", fullName: "อักษราภัค วงษ์ลา", grade: "ม.5", room: "3" },
  { seatNo: "2", studentId: "12833", prefix: "นาย", fullName: "ณัฐพงศ์ โสมรักษ์", grade: "ม.5", room: "3" },
  { seatNo: "3", studentId: "12838", prefix: "นาย", fullName: "ธรรมศักดิ์ วิชาศรี", grade: "ม.5", room: "3" },
  { seatNo: "4", studentId: "12839", prefix: "นาย", fullName: "ธีร์ธวัช สาระกุล", grade: "ม.5", room: "3" },
  { seatNo: "5", studentId: "12843", prefix: "นาย", fullName: "พิสิษฐ์ สุขสำราญ", grade: "ม.5", room: "3" },
  { seatNo: "6", studentId: "12846", prefix: "นาย", fullName: "อานนทวัฒน์ ภักดีนพรัตน์", grade: "ม.5", room: "3" },
  { seatNo: "7", studentId: "12867", prefix: "นางสาว", fullName: "อารียา รัตนวรรณ", grade: "ม.5", room: "3" },
  { seatNo: "8", studentId: "12870", prefix: "นาย", fullName: "กิตติศักดิ์ สิงห์ชาญ", grade: "ม.5", room: "3" },
  { seatNo: "9", studentId: "12883", prefix: "นาย", fullName: "ธนาธิป แสนพลี", grade: "ม.5", room: "3" },
  { seatNo: "10", studentId: "12885", prefix: "นาย", fullName: "ปฏิพล ศรีสินธ์", grade: "ม.5", room: "3" },
  { seatNo: "11", studentId: "12894", prefix: "นางสาว", fullName: "ชาลิสา บุตรกันหา", grade: "ม.5", room: "3" },
  { seatNo: "12", studentId: "12897", prefix: "นางสาว", fullName: "ธนวรรณ เรืองวิเศษ", grade: "ม.5", room: "3" },
  { seatNo: "13", studentId: "12898", prefix: "นางสาว", fullName: "ธัญชนก พระสว่าง", grade: "ม.5", room: "3" },
  { seatNo: "14", studentId: "12900", prefix: "นางสาว", fullName: "นิตยา ประกาเสติ", grade: "ม.5", room: "3" },
  { seatNo: "15", studentId: "12901", prefix: "นางสาว", fullName: "นิธินันท์ บุดดาซุย", grade: "ม.5", room: "3" },
  { seatNo: "16", studentId: "12917", prefix: "นาย", fullName: "ภูตะวัน แซ่เตียว", grade: "ม.5", room: "3" },
  { seatNo: "17", studentId: "12920", prefix: "นาย", fullName: "วรรณชนะ นาคะปักษิณ", grade: "ม.5", room: "3" },
  { seatNo: "18", studentId: "12928", prefix: "นางสาว", fullName: "กัลยรัตน์ สวนลา", grade: "ม.5", room: "3" },
  { seatNo: "19", studentId: "12948", prefix: "นาย", fullName: "โชเดชา สมสีดา", grade: "ม.5", room: "3" },
  { seatNo: "20", studentId: "12969", prefix: "นางสาว", fullName: "นิธิวดี เรืองวิเศษ", grade: "ม.5", room: "3" },
  { seatNo: "21", studentId: "12972", prefix: "นางสาว", fullName: "มุฑิตา ซ้อนซุย", grade: "ม.5", room: "3" },
  { seatNo: "22", studentId: "12976", prefix: "นาย", fullName: "เมธาสิทธิ์ ถวิลอำพันธ์", grade: "ม.5", room: "3" },
  { seatNo: "23", studentId: "12981", prefix: "นาย", fullName: "ธีรภัทร เหนาตีบ", grade: "ม.5", room: "3" },
  { seatNo: "24", studentId: "12988", prefix: "นาย", fullName: "ภานุวัฒน์ ภวังคาม", grade: "ม.5", room: "3" },
  { seatNo: "25", studentId: "12990", prefix: "นาย", fullName: "วชิรากร แพงระรอน", grade: "ม.5", room: "3" },
  { seatNo: "26", studentId: "12993", prefix: "นาย", fullName: "สิริชัย เก่งสกุล", grade: "ม.5", room: "3" },
  { seatNo: "27", studentId: "12995", prefix: "นาย", fullName: "อานนท์ บัวหอม", grade: "ม.5", room: "3" },
  { seatNo: "28", studentId: "12999", prefix: "นางสาว", fullName: "กานต์ธิดา รัตนพลแสน", grade: "ม.5", room: "3" },
  { seatNo: "29", studentId: "13006", prefix: "นางสาว", fullName: "นฤมล จันทราช", grade: "ม.5", room: "3" },
  { seatNo: "30", studentId: "13007", prefix: "นางสาว", fullName: "นิพาภรณ์ มีศิลชัย", grade: "ม.5", room: "3" },
  { seatNo: "31", studentId: "13016", prefix: "นาย", fullName: "เดชฑะณะ อินธิแสน", grade: "ม.5", room: "3" },
  { seatNo: "32", studentId: "13252", prefix: "นาย", fullName: "ปัณณธร เอกราช", grade: "ม.5", room: "3" },
  { seatNo: "33", studentId: "13682", prefix: "นางสาว", fullName: "ภัทรธิดา มูลตรีสา", grade: "ม.5", room: "3" },
  { seatNo: "34", studentId: "13683", prefix: "นางสาว", fullName: "ปรียะดา บุรีนอก", grade: "ม.5", room: "3" },
  { seatNo: "35", studentId: "13684", prefix: "นางสาว", fullName: "รุ่งลดา สูงเรือง", grade: "ม.5", room: "3" },
  { seatNo: "36", studentId: "13685", prefix: "นาย", fullName: "สุรกานต์ พาแกดำ", grade: "ม.5", room: "3" },
  { seatNo: "37", studentId: "13686", prefix: "นางสาว", fullName: "พิมพกานต์ คำภาคย์", grade: "ม.5", room: "3" },
  { seatNo: "38", studentId: "13687", prefix: "นาย", fullName: "ธนกร คำบาล", grade: "ม.5", room: "3" },
  { seatNo: "39", studentId: "13693", prefix: "นาย", fullName: "ณัฐพล ไกรค้างพลู", grade: "ม.5", room: "3" },
  { seatNo: "40", studentId: "13701", prefix: "นาย", fullName: "กฤษณพงศ์ อินทร์กง", grade: "ม.5", room: "3" },
  { seatNo: "41", studentId: "13707", prefix: "นางสาว", fullName: "นาตาลี สทีน", grade: "ม.5", room: "3" },
  { seatNo: "42", studentId: "13709", prefix: "นาย", fullName: "ชลนกร แสนบุญ", grade: "ม.5", room: "3" },
  { seatNo: "43", studentId: "13928", prefix: "นางสาว", fullName: "วนิดา สิงห์ขอนอาจ", grade: "ม.5", room: "3" },

  // ห้อง 4 (37 คน)
  { seatNo: "1", studentId: "12620", prefix: "นางสาว", fullName: "สุพรรณษา กุลาสา", grade: "ม.5", room: "4" },
  { seatNo: "2", studentId: "12848", prefix: "นางสาว", fullName: "กัญญาวีร์ วรรณคีรี", grade: "ม.5", room: "4" },
  { seatNo: "3", studentId: "12863", prefix: "นางสาว", fullName: "สิริน สมขัง", grade: "ม.5", room: "4" },
  { seatNo: "4", studentId: "12874", prefix: "นาย", fullName: "ทัศพล สุภา", grade: "ม.5", room: "4" },
  { seatNo: "5", studentId: "12877", prefix: "นาย", fullName: "ธนภัทร เย็นวัฒนา", grade: "ม.5", room: "4" },
  { seatNo: "6", studentId: "12880", prefix: "นาย", fullName: "ธนากร กงกาเรียน", grade: "ม.5", room: "4" },
  { seatNo: "7", studentId: "12890", prefix: "นาย", fullName: "ภูริภัทร ไชยคำภา", grade: "ม.5", room: "4" },
  { seatNo: "8", studentId: "12892", prefix: "นางสาว", fullName: "ขวัญจิรา รัตนปัญญา", grade: "ม.5", room: "4" },
  { seatNo: "9", studentId: "12896", prefix: "นางสาว", fullName: "ฐิติพร แก้วนิล", grade: "ม.5", room: "4" },
  { seatNo: "10", studentId: "12905", prefix: "นางสาว", fullName: "พิมพ์รภัทร สมฤดี", grade: "ม.5", room: "4" },
  { seatNo: "11", studentId: "12911", prefix: "นาย", fullName: "ธรรมาธิป วรรณหอม", grade: "ม.5", room: "4" },
  { seatNo: "12", studentId: "12922", prefix: "นาย", fullName: "สิทธิพร อ่อนตาจันทร์", grade: "ม.5", room: "4" },
  { seatNo: "13", studentId: "12932", prefix: "นางสาว", fullName: "พิชิตา ตรุษฎี", grade: "ม.5", room: "4" },
  { seatNo: "14", studentId: "12933", prefix: "นางสาว", fullName: "พิมพ์นิภา พิมพ์สุด", grade: "ม.5", room: "4" },
  { seatNo: "15", studentId: "12937", prefix: "นางสาว", fullName: "รวิภา ผาไธสงค์", grade: "ม.5", room: "4" },
  { seatNo: "16", studentId: "12945", prefix: "นาย", fullName: "จิรพันธุ์ นามแก้ว", grade: "ม.5", room: "4" },
  { seatNo: "17", studentId: "12966", prefix: "นางสาว", fullName: "จิรัชญา อารีย์สนั่น", grade: "ม.5", room: "4" },
  { seatNo: "18", studentId: "12967", prefix: "นางสาว", fullName: "ธนารีย์ สาวงค์", grade: "ม.5", room: "4" },
  { seatNo: "19", studentId: "12968", prefix: "นางสาว", fullName: "นริศรา บุตรปาน", grade: "ม.5", room: "4" },
  { seatNo: "20", studentId: "12973", prefix: "นางสาว", fullName: "สุดา ดอนเมืองพรม", grade: "ม.5", room: "4" },
  { seatNo: "21", studentId: "12986", prefix: "นาย", fullName: "ภัทรดนย์ พาพักดี", grade: "ม.5", room: "4" },
  { seatNo: "22", studentId: "12991", prefix: "นาย", fullName: "ศตวรรษ แก้วหิน", grade: "ม.5", room: "4" },
  { seatNo: "23", studentId: "12997", prefix: "นาย", fullName: "อิทธิกร แก้วระวัง", grade: "ม.5", room: "4" },
  { seatNo: "24", studentId: "13010", prefix: "นางสาว", fullName: "ศศิวิมล บุญทอด", grade: "ม.5", room: "4" },
  { seatNo: "25", studentId: "13072", prefix: "นาย", fullName: "จตุภัทร์ จันทะนาม", grade: "ม.5", room: "4" },
  { seatNo: "26", studentId: "13503", prefix: "นาย", fullName: "ยศพร เจริญพร", grade: "ม.5", room: "4" },
  { seatNo: "27", studentId: "13680", prefix: "นางสาว", fullName: "ตระกาลฝัน เอื่อมอินทร์", grade: "ม.5", room: "4" },
  { seatNo: "28", studentId: "13688", prefix: "นางสาว", fullName: "ปัณธิตา แก้วพิลา", grade: "ม.5", room: "4" },
  { seatNo: "29", studentId: "13689", prefix: "นางสาว", fullName: "อริสา ขานดา", grade: "ม.5", room: "4" },
  { seatNo: "30", studentId: "13690", prefix: "นาย", fullName: "นรวิชญ์ รังรื่น", grade: "ม.5", room: "4" },
  { seatNo: "31", studentId: "13691", prefix: "นางสาว", fullName: "ณัฐรัตน์ แพไธสง", grade: "ม.5", room: "4" },
  { seatNo: "32", studentId: "13692", prefix: "นาย", fullName: "พีรทัต คำสาลา", grade: "ม.5", room: "4" },
  { seatNo: "33", studentId: "13694", prefix: "นางสาว", fullName: "พัชริดา นาระทำ", grade: "ม.5", room: "4" },
  { seatNo: "34", studentId: "13695", prefix: "นางสาว", fullName: "วรัทยา แพไธสง", grade: "ม.5", room: "4" },
  { seatNo: "35", studentId: "13696", prefix: "นางสาว", fullName: "ศิริพา พลเยี่ยม", grade: "ม.5", room: "4" },
  { seatNo: "36", studentId: "13697", prefix: "นางสาว", fullName: "ภัทรานิษฐ์ ชัยยะ", grade: "ม.5", room: "4" },
  { seatNo: "37", studentId: "13705", prefix: "นาย", fullName: "ธรรมราช สร้อยสน", grade: "ม.5", room: "4" }
];
