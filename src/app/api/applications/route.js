import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getKVData, saveKVData } from "@/lib/kv";
import { verifyToken, findUserByUsername } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const KV_KEY = "fpt_applications";
const LOCAL_FILE = path.join(process.cwd(), "src/app/data/applications.json");
const SETTINGS_FILE = path.join(process.cwd(), "src/app/data/settings.json");

function readLocalApplications() {
  try {
    if (fs.existsSync(LOCAL_FILE)) {
      const raw = fs.readFileSync(LOCAL_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (err) {
    console.error("Error reading local applications:", err);
  }
  return [];
}

function writeLocalApplications(data) {
  try {
    const dir = path.dirname(LOCAL_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    if (err.code !== "EROFS") {
      console.error("Error writing local applications:", err);
    }
  }
}

function readSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      return JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
    }
  } catch (e) {}
  return {};
}

function writeSettingsLocal(data) {
  try {
    const dir = path.dirname(SETTINGS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    if (err.code !== "EROFS") {
      console.error("Error writing local settings:", err);
    }
  }
}

const DEFAULT_REGISTER_BADGE = "FAN OF THE YEAR 2026 • AUDITION";
const DEFAULT_REGISTER_TITLE = "รับสมัครผู้เข้าแข่งขันแฟนพันธุ์แท้ 2026";
const DEFAULT_REGISTER_SUBTITLE = "ทีมงานจะเก็บรักษาข้อมูลส่วนตัวเป็นความลับ และไม่เผยแพร่ก่อนได้รับอนุญาต";

async function authorizeAdmin(req) {
  const authHeader = req.headers.get("authorization") || "";
  const headerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const token = headerToken || req.headers.get("x-admin-token") || "";
  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded) return null;

  const user = await findUserByUsername(decoded.username);
  if (!user) return null;

  const perm = user.permissions?.main;
  const isSuperAdmin = user.username === "admin" || Boolean(perm?.isMainAdmin);
  const hasAccess = Boolean(user.username === "admin" || perm?.access || isSuperAdmin);
  const isMaintainer = !isSuperAdmin && perm?.role === "maintainer";

  if (!hasAccess || isMaintainer) return null;
  return user;
}

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const settings = await getKVData("fpt_settings", readSettings);
    const registrationOpen = settings ? settings.registrationOpen !== false : true;
    const registerBadge = settings?.registerBadge || DEFAULT_REGISTER_BADGE;
    const registerTitle = settings?.registerTitle || DEFAULT_REGISTER_TITLE;
    const registerSubtitle = settings?.registerSubtitle || DEFAULT_REGISTER_SUBTITLE;

    if (url.searchParams.get("public") === "1") {
      return NextResponse.json(
        { success: true, registrationOpen, registerBadge, registerTitle, registerSubtitle },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const adminUser = await authorizeAdmin(req);
    if (!adminUser) {
      return NextResponse.json(
        { success: false, error: "ไม่มีสิทธิ์เข้าถึงข้อมูลใบสมัคร (เฉพาะ Admin / Main Admin)" },
        { status: 401 }
      );
    }

    const apps = await getKVData(KV_KEY, readLocalApplications);
    const list = Array.isArray(apps) ? apps : [];

    return NextResponse.json(
      { success: true, data: list, registrationOpen, registerBadge, registerTitle, registerSubtitle },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/applications error:", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถโหลดข้อมูลใบสมัครได้" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const settings = await getKVData("fpt_settings", readSettings);
    const registrationOpen = settings ? settings.registrationOpen !== false : true;
    if (!registrationOpen) {
      return NextResponse.json(
        { success: false, error: "ขณะนี้ปิดรับสมัครผู้เข้าแข่งขันแล้ว" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const requiredFields = [
      ["fullName", "ชื่อ นามสกุล"],
      ["birthMonth", "เดือนเกิด"],
      ["birthDay", "วันเกิด"],
      ["birthYear", "ปีเกิด"],
      ["occupation", "อาชีพ"],
      ["topic", "ลงทะเบียนในหัวข้อใด"],
      ["facebook", "Facebook"],
      ["instagram", "Instagram"],
      ["passionStory", "อธิบายความคลั่งไคล้ หรือวีรกรรมที่เคยทำ"],
      ["favoriteStories", "ชื่อบุคคล หรือเรื่องราวที่เกี่ยวข้องที่สนใจ/ชื่นชอบมากที่สุด"],
      ["references", "แหล่งข้อมูลที่ใช้ค้นคว้าหรืออ้างอิง"],
      ["secretTrivia", "ข้อมูลเกี่ยวกับหัวข้อที่สมัคร ที่คุณคิดว่าคนอื่นไม่รู้"],
      ["ultimateDream", "ความใฝ่ฝันสูงสุดเกี่ยวกับเรื่องราวที่สมัคร"],
      ["whyChooseMe", "เหตุผลที่ทีมงานจะต้องเลือกคุณ"],
      ["additionalNotes", "สิ่งที่อยากบอกทีมงานเพิ่มเติม"],
      ["joinedRealShow", "เคยเข้าร่วมรายการแฟนพันธุ์แท้หรือไม่"],
    ];

    for (const [key, label] of requiredFields) {
      if (!body[key] || !String(body[key]).trim()) {
        return NextResponse.json(
          { success: false, error: `กรุณากรอกข้อมูล: ${label}` },
          { status: 400 }
        );
      }
    }

    if (body.occupation === "Other" && (!body.occupationOther || !String(body.occupationOther).trim())) {
      return NextResponse.json(
        { success: false, error: "กรุณาระบุอาชีพของคุณในช่อง Other" },
        { status: 400 }
      );
    }

    const existing = await getKVData(KV_KEY, readLocalApplications);
    const currentList = Array.isArray(existing) ? existing : [];

    // Generate sequential ID APP-2026-XXX
    let maxNum = 0;
    for (const item of currentList) {
      const m = String(item.id || "").match(/APP-2026-(\d+)/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    const nextNum = String(maxNum + 1).padStart(3, "0");
    const appId = `APP-2026-${nextNum}`;

    const fullName = String(body.fullName).trim();
    const nickMatch = fullName.match(/\(([^)]+)\)/);
    const nickname = nickMatch ? nickMatch[1].trim() : "";

    const now = new Date();
    const bangkokDate = now.toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" });

    const occupationDisplay =
      body.occupation === "Other"
        ? `อื่นๆ: ${String(body.occupationOther).trim()}`
        : String(body.occupation).trim();

    const newApp = {
      id: appId,
      fullName,
      name: fullName,
      nickname,
      birthMonthDay: `${String(body.birthMonth).padStart(2, "0")}/${String(body.birthDay).padStart(2, "0")}`,
      birthMonth: String(body.birthMonth).padStart(2, "0"),
      birthDay: String(body.birthDay).padStart(2, "0"),
      birthYear: String(body.birthYear).trim(),
      occupation: occupationDisplay,
      occupationRaw: String(body.occupation).trim(),
      occupationOther: String(body.occupationOther || "").trim(),
      topic: String(body.topic).trim(),

      facebook: String(body.facebook).trim(),
      fanpage: String(body.fanpage || "").trim(),
      lineId: String(body.lineId || "").trim(),
      instagram: String(body.instagram).trim(),
      communities: String(body.communities || "").trim(),

      passionStory: String(body.passionStory).trim(),
      favoriteStories: String(body.favoriteStories).trim(),
      references: String(body.references).trim(),
      collections: String(body.collections || "").trim(),
      secretTrivia: String(body.secretTrivia).trim(),
      ultimateDream: String(body.ultimateDream).trim(),
      whyChooseMe: String(body.whyChooseMe).trim(),

      talents: String(body.talents || "").trim(),
      hobbies: String(body.hobbies || "").trim(),
      additionalNotes: String(body.additionalNotes).trim(),
      joinedRealShow: String(body.joinedRealShow).trim(),
      sampleQuestions: String(body.sampleQuestions || "").trim(),
      previousWorkpointTopicYear:
        body.joinedRealShow === "เคย" ? String(body.previousWorkpointTopicYear || "").trim() : "",

      date: bangkokDate,
      submittedAt: now.toISOString(),
      status: "pending",
      notes: "",
    };

    const updatedList = [newApp, ...currentList];
    await saveKVData(KV_KEY, updatedList, writeLocalApplications);

    return NextResponse.json({
      success: true,
      applicationId: appId,
      message: "ส่งใบสมัครเรียบร้อยแล้ว!",
    });
  } catch (err) {
    console.error("POST /api/applications error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "เกิดข้อผิดพลาดในการบันทึกใบสมัคร" },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const adminUser = await authorizeAdmin(req);
    if (!adminUser) {
      return NextResponse.json(
        { success: false, error: "ไม่มีสิทธิ์แก้ไขข้อมูลใบสมัคร" },
        { status: 401 }
      );
    }

    const body = await req.json();

    // Main Admin: update registration form header text & open/close status
    if (body.action === "update_register_config") {
      const isMainAdmin = Boolean(
        adminUser.username === "admin" || adminUser.permissions?.main?.isMainAdmin
      );
      if (!isMainAdmin) {
        return NextResponse.json(
          { success: false, error: "เฉพาะ Main Admin เท่านั้นที่สามารถแก้ไขข้อความหน้าแบบฟอร์มรับสมัครได้" },
          { status: 403 }
        );
      }

      const currentSettings = (await getKVData("fpt_settings", readSettings)) || {};
      const nextSettings = {
        ...currentSettings,
        registerBadge:
          body.registerBadge !== undefined
            ? String(body.registerBadge).trim()
            : currentSettings.registerBadge || DEFAULT_REGISTER_BADGE,
        registerTitle:
          body.registerTitle !== undefined
            ? String(body.registerTitle).trim()
            : currentSettings.registerTitle || DEFAULT_REGISTER_TITLE,
        registerSubtitle:
          body.registerSubtitle !== undefined
            ? String(body.registerSubtitle).trim()
            : currentSettings.registerSubtitle || DEFAULT_REGISTER_SUBTITLE,
        registrationOpen:
          body.registrationOpen !== undefined
            ? Boolean(body.registrationOpen)
            : currentSettings.registrationOpen !== false,
      };

      await saveKVData("fpt_settings", nextSettings, writeSettingsLocal);
      return NextResponse.json({
        success: true,
        registerBadge: nextSettings.registerBadge,
        registerTitle: nextSettings.registerTitle,
        registerSubtitle: nextSettings.registerSubtitle,
        registrationOpen: nextSettings.registrationOpen,
      });
    }

    if (!body.id) {
      return NextResponse.json({ success: false, error: "ไม่พบรหัสใบสมัคร" }, { status: 400 });
    }

    const existing = await getKVData(KV_KEY, readLocalApplications);
    const currentList = Array.isArray(existing) ? existing : [];
    const idx = currentList.findIndex((a) => a.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ success: false, error: "ไม่พบใบสมัครที่ระบุ" }, { status: 404 });
    }

    // Committee Vote action (pass / fail / undecided)
    if (body.action === "vote") {
      const canVote = Boolean(
        adminUser.username === "admin" ||
          adminUser.permissions?.main?.isMainAdmin ||
          adminUser.permissions?.main?.canVoteApplications
      );
      if (!canVote) {
        return NextResponse.json(
          { success: false, error: "คุณไม่มีสิทธิ์ตัดสินใจ (Vote) ใบสมัคร กรุณาติดต่อ Main Admin" },
          { status: 403 }
        );
      }

      const validDecisions = ["pass", "fail", "undecided"];
      if (!validDecisions.includes(body.decision)) {
        return NextResponse.json({ success: false, error: "ค่าตัดสินใจไม่ถูกต้อง" }, { status: 400 });
      }

      const votes = { ...(currentList[idx].votes || {}) };
      votes[adminUser.username] = {
        username: adminUser.username,
        name: adminUser.name || adminUser.username,
        decision: body.decision,
        comment: body.comment !== undefined ? String(body.comment).trim() : (votes[adminUser.username]?.comment || ""),
        updatedAt: new Date().toISOString(),
      };

      currentList[idx] = {
        ...currentList[idx],
        votes,
      };

      await saveKVData(KV_KEY, currentList, writeLocalApplications);
      return NextResponse.json({
        success: true,
        data: currentList,
        updated: currentList[idx],
      });
    }

    const validStatuses = ["pending", "passed", "rejected"];
    const nextStatus = validStatuses.includes(body.status) ? body.status : currentList[idx].status;

    currentList[idx] = {
      ...currentList[idx],
      status: nextStatus,
      notes: body.notes !== undefined ? String(body.notes) : currentList[idx].notes,
      reviewedBy: adminUser.username,
      reviewedAt: new Date().toISOString(),
    };

    await saveKVData(KV_KEY, currentList, writeLocalApplications);

    return NextResponse.json({
      success: true,
      data: currentList,
      updated: currentList[idx],
    });
  } catch (err) {
    console.error("PATCH /api/applications error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "ไม่สามารถอัปเดตใบสมัครได้" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const adminUser = await authorizeAdmin(req);
    if (!adminUser) {
      return NextResponse.json(
        { success: false, error: "ไม่มีสิทธิ์ลบใบสมัคร" },
        { status: 401 }
      );
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "ไม่พบรหัสใบสมัคร" }, { status: 400 });
    }

    const existing = await getKVData(KV_KEY, readLocalApplications);
    const currentList = Array.isArray(existing) ? existing : [];
    const nextList = currentList.filter((a) => a.id !== id);

    await saveKVData(KV_KEY, nextList, writeLocalApplications);

    return NextResponse.json({
      success: true,
      data: nextList,
    });
  } catch (err) {
    console.error("DELETE /api/applications error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "ไม่สามารถลบใบสมัครได้" },
      { status: 500 }
    );
  }
}
