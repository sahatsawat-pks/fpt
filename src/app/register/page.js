"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const DRAFT_KEY = "fpt_register_draft_2026";

const INITIAL_FORM = {
  // Part 1: ข้อมูลส่วนตัว
  fullName: "",
  birthMonth: "",
  birthDay: "",
  birthYear: "",
  occupation: "",
  occupationOther: "",
  topic: "",

  // Part 2: ข้อมูล SOCIAL ผู้สมัคร
  facebook: "",
  fanpage: "",
  lineId: "",
  instagram: "",
  communities: "",

  // Part 3: ข้อมูลหัวข้อที่สมัคร
  passionStory: "",
  favoriteStories: "",
  references: "",
  collections: "",
  secretTrivia: "",
  ultimateDream: "",
  whyChooseMe: "",

  // Part 4: ข้อมูลอื่นๆ ที่น่าสนใจ
  talents: "",
  hobbies: "",
  additionalNotes: "",
  joinedRealShow: "",
  sampleQuestions: "",

  // Part 5: เคยลงแข่ง Workpoint
  previousWorkpointTopicYear: "",
};

const STEPS = [
  { id: 1, title: "ข้อมูลส่วนตัว", icon: "👤" },
  { id: 2, title: "ข้อมูล Social", icon: "📱" },
  { id: 3, title: "ข้อมูลหัวข้อที่สมัคร", icon: "🏆" },
  { id: 4, title: "ข้อมูลอื่นๆ & คำถาม", icon: "✨" },
  { id: 5, title: "ประวัติ Workpoint", icon: "📺" },
];

const OCCUPATION_OPTIONS = [
  "นักเรียน / นักศึกษา",
  "ค้าขาย / รับจ้าง",
  "ข้าราชการ / พนักงานรัฐวิสาหกิจ",
  "ธุรกิจส่วนตัว",
];

const MONTHS = [
  { val: "01", label: "01 - มกราคม" },
  { val: "02", label: "02 - กุมภาพันธ์" },
  { val: "03", label: "03 - มีนาคม" },
  { val: "04", label: "04 - เมษายน" },
  { val: "05", label: "05 - พฤษภาคม" },
  { val: "06", label: "06 - มิถุนายน" },
  { val: "07", label: "07 - กรกฎาคม" },
  { val: "08", label: "08 - สิงหาคม" },
  { val: "09", label: "09 - กันยายน" },
  { val: "10", label: "10 - ตุลาคม" },
  { val: "11", label: "11 - พฤศจิกายน" },
  { val: "12", label: "12 - ธันวาคม" },
];

export default function RegisterPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);
  const [registrationOpen, setRegistrationOpen] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setForm((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch (e) {}

    fetch("/api/applications?public=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data && data.registrationOpen !== undefined) {
          setRegistrationOpen(Boolean(data.registrationOpen));
        }
      })
      .catch(() => {});
  }, []);

  const updateField = (key, value) => {
    setErrorMsg("");
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const validateStep = (targetStep) => {
    if (targetStep === 1) {
      if (!form.fullName.trim()) return "กรุณากรอก ชื่อ นามสกุล";
      if (!form.birthMonth) return "กรุณาเลือก เดือนเกิด";
      if (!form.birthDay) return "กรุณาเลือก วันเกิด";
      if (!form.birthYear.trim()) return "กรุณากรอก ปีเกิด (หากไม่ประสงค์บอกให้ใส่ -)";
      if (!form.occupation) return "กรุณาเลือก อาชีพ";
      if (form.occupation === "Other" && !form.occupationOther.trim()) {
        return "กรุณาระบุอาชีพของคุณในช่อง Other";
      }
      if (!form.topic.trim()) return "กรุณากรอก หัวข้อที่ต้องการลงทะเบียน";
    }

    if (targetStep === 2) {
      if (!form.facebook.trim()) return "กรุณากรอกข้อมูล Facebook";
      if (!form.instagram.trim()) return "กรุณากรอกข้อมูล Instagram";
    }

    if (targetStep === 3) {
      if (!form.passionStory.trim()) return "กรุณาอธิบายความคลั่งไคล้ หรือวีรกรรมที่เคยทำ";
      if (!form.favoriteStories.trim()) return "กรุณาบอกชื่อบุคคล หรือเรื่องราวที่ชื่นชอบมากที่สุดพร้อมอธิบาย";
      if (!form.references.trim()) return "กรุณาระบุแหล่งข้อมูลที่ใช้ค้นคว้าหรืออ้างอิง";
      if (!form.secretTrivia.trim()) return "กรุณากรอกข้อมูลเกี่ยวกับหัวข้อที่สมัคร ที่คุณคิดว่าคนอื่นไม่รู้";
      if (!form.ultimateDream.trim()) return "กรุณากรอกความใฝ่ฝันสูงสุดเกี่ยวกับเรื่องราวที่สมัคร";
      if (!form.whyChooseMe.trim()) return "กรุณากรอกเหตุผลที่ทีมงานจะต้องเลือกคุณ";
    }

    if (targetStep === 4) {
      if (!form.additionalNotes.trim()) return "กรุณากรอกสิ่งที่อยากบอกทีมงานเพิ่มเติม";
      if (!form.joinedRealShow) return "กรุณาเลือกว่าเคยเข้าร่วมรายการแฟนพันธุ์แท้หรือไม่";
    }

    return "";
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setErrorMsg("");
    setStep((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrev = () => {
    setErrorMsg("");
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || "ส่งใบสมัครไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      setSubmittedId(json.applicationId || "APP-2026");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch (errRm) {}
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (errFetch) {
      setErrorMsg("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "10px",
    background: "rgba(3, 10, 24, 0.9)",
    border: "1px solid rgba(0, 229, 255, 0.3)",
    color: "#ffffff",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  };

  const textareaStyle = {
    ...inputStyle,
    minHeight: "105px",
    resize: "vertical",
    lineHeight: "1.6",
  };

  const labelStyle = {
    display: "block",
    fontSize: "15px",
    fontWeight: "700",
    color: "#f1f5f9",
    marginBottom: "6px",
    lineHeight: "1.45",
  };

  const helperStyle = {
    fontSize: "12.5px",
    color: "rgba(148, 163, 184, 0.9)",
    marginBottom: "10px",
    lineHeight: "1.5",
  };

  const cardStyle = {
    background: "linear-gradient(155deg, rgba(10, 24, 50, 0.88) 0%, rgba(4, 10, 24, 0.96) 100%)",
    border: "1px solid rgba(0, 229, 255, 0.25)",
    borderRadius: "16px",
    padding: "22px",
    marginBottom: "18px",
    boxShadow: "0 8px 30px rgba(0, 0, 0, 0.45)",
  };

  const visibleSteps = form.joinedRealShow === "เคย" ? STEPS : STEPS.slice(0, 4);
  const isFinalStep = step === 5 || (step === 4 && form.joinedRealShow !== "เคย");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #0a1d42 0%, #030814 55%, #02050d 100%)",
        color: "#ffffff",
        fontFamily: "var(--font-th, 'Sukhumvit Set', var(--font-prompt), 'Prompt', 'Kanit', sans-serif)",
        paddingBottom: "70px",
      }}
    >
      {/* Top Navbar */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(3, 8, 20, 0.88)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(0, 229, 255, 0.25)",
        }}
      >
        <div
          style={{
            maxWidth: "960px",
            margin: "0 auto",
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <img
              src="/img/logo.png"
              alt="Fanpantae 2026"
              style={{ height: "38px", width: "auto", filter: "drop-shadow(0 0 10px rgba(0, 229, 255, 0.55))" }}
            />
            <span style={{ fontSize: "15px", fontWeight: "800", color: "#00e5ff" }}>
              รับสมัครแฟนพันธุ์แท้ 2026
            </span>
          </Link>

          <Link
            href="/"
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              background: "rgba(0, 229, 255, 0.12)",
              border: "1px solid rgba(0, 229, 255, 0.35)",
              color: "#80d0ff",
              fontSize: "13px",
              fontWeight: "700",
              textDecoration: "none",
            }}
          >
            🏠 กลับหน้าหลัก
          </Link>
        </div>
      </nav>

      <main style={{ maxWidth: "780px", margin: "0 auto", padding: "32px 18px 0" }}>
        {/* Header Hero */}
        <div
          style={{
            background: "linear-gradient(135deg, rgba(0, 229, 255, 0.14) 0%, rgba(255, 215, 0, 0.1) 100%)",
            border: "1.5px solid rgba(0, 229, 255, 0.45)",
            borderTop: "5px solid #ffd700",
            borderRadius: "18px",
            padding: "26px 24px",
            marginBottom: "24px",
            boxShadow: "0 0 35px rgba(0, 229, 255, 0.15)",
          }}
        >
          <div style={{ fontSize: "12px", fontWeight: "800", color: "#ffd700", letterSpacing: "1px", marginBottom: "6px" }}>
            AUDITION APPLICATION 2026
          </div>
          <h1 style={{ fontSize: "26px", fontWeight: "900", color: "#ffffff", margin: "0 0 8px 0" }}>
            รับสมัครผู้เข้าแข่งขันแฟนพันธุ์แท้ 2026
          </h1>
          <p style={{ margin: 0, fontSize: "13.5px", color: "rgba(226, 232, 240, 0.85)", lineHeight: "1.6" }}>
            กรอกข้อมูลและเล่าความหลงใหลในเรื่องราวที่คุณรักให้ทีมงานรู้จัก <span style={{ color: "#f87171", fontWeight: "700" }}>* จำเป็นต้องกรอก</span>
          </p>
        </div>

        {!registrationOpen ? (
          <div
            style={{
              ...cardStyle,
              textAlign: "center",
              padding: "56px 24px",
              borderColor: "rgba(239, 68, 68, 0.45)",
            }}
          >
            <div style={{ fontSize: "48px", marginBottom: "14px" }}>🔒</div>
            <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#fca5a5", marginBottom: "10px" }}>
              ขณะนี้ปิดรับสมัครผู้เข้าแข่งขันแล้ว
            </h2>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", marginBottom: "24px" }}>
              ขอบคุณที่ให้ความสนใจ สามารถติดตามการแข่งขันและข่าวสารได้ที่หน้าหลัก
            </p>
            <Link
              href="/"
              style={{
                display: "inline-block",
                padding: "11px 24px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #00e5ff 0%, #0077b6 100%)",
                color: "#030812",
                fontWeight: "800",
                textDecoration: "none",
              }}
            >
              กลับสู่หน้าหลัก
            </Link>
          </div>
        ) : submittedId ? (
          <div
            style={{
              ...cardStyle,
              textAlign: "center",
              padding: "48px 26px",
              borderColor: "rgba(34, 197, 94, 0.5)",
              boxShadow: "0 0 40px rgba(34, 197, 94, 0.2)",
            }}
          >
            <div style={{ fontSize: "56px", marginBottom: "14px" }}>🎉</div>
            <h2 style={{ fontSize: "24px", fontWeight: "900", color: "#4ade80", marginBottom: "10px" }}>
              ส่งใบสมัครเรียบร้อยแล้ว!
            </h2>
            <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.85)", marginBottom: "18px", lineHeight: "1.6" }}>
              ทีมงานได้รับใบสมัครของ <strong>{form.fullName}</strong> ในหัวข้อ{" "}
              <strong style={{ color: "#ffd700" }}>{form.topic}</strong> เรียบร้อยแล้วครับ
            </p>
            <div
              style={{
                display: "inline-block",
                padding: "10px 22px",
                borderRadius: "12px",
                background: "rgba(0, 229, 255, 0.12)",
                border: "1px solid rgba(0, 229, 255, 0.45)",
                color: "#00e5ff",
                fontSize: "16px",
                fontWeight: "900",
                fontFamily: "monospace",
                marginBottom: "28px",
              }}
            >
              รหัสใบสมัคร: {submittedId}
            </div>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link
                href="/"
                style={{
                  padding: "11px 24px",
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #00e5ff 0%, #0077b6 100%)",
                  color: "#030812",
                  fontWeight: "800",
                  textDecoration: "none",
                }}
              >
                🏠 กลับหน้าหลัก
              </Link>
              <button
                type="button"
                onClick={() => {
                  setForm(INITIAL_FORM);
                  setStep(1);
                  setSubmittedId(null);
                }}
                style={{
                  padding: "11px 22px",
                  borderRadius: "10px",
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.25)",
                  color: "#ffffff",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                ส่งใบสมัครอีกชุด
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Step Progress Bar */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                marginBottom: "22px",
                overflowX: "auto",
                paddingBottom: "4px",
              }}
            >
              {visibleSteps.map((s) => {
                const isActive = step === s.id;
                const isDone = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (s.id < step) {
                        setErrorMsg("");
                        setStep(s.id);
                      }
                    }}
                    style={{
                      flex: 1,
                      minWidth: "125px",
                      padding: "10px 12px",
                      borderRadius: "12px",
                      background: isActive
                        ? "linear-gradient(135deg, rgba(0, 229, 255, 0.25) 0%, rgba(0, 119, 182, 0.3) 100%)"
                        : isDone
                        ? "rgba(16, 185, 129, 0.14)"
                        : "rgba(255, 255, 255, 0.04)",
                      border: isActive
                        ? "1.5px solid #00e5ff"
                        : isDone
                        ? "1px solid rgba(52, 211, 153, 0.45)"
                        : "1px solid rgba(255, 255, 255, 0.12)",
                      color: isActive ? "#00e5ff" : isDone ? "#6ee7b7" : "rgba(255,255,255,0.55)",
                      fontSize: "12.5px",
                      fontWeight: isActive ? "800" : "700",
                      cursor: s.id < step ? "pointer" : "default",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span>{isDone ? "✅" : s.icon}</span>
                    <span>
                      {s.id}. {s.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {errorMsg && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.18)",
                  border: "1.5px solid #ef4444",
                  borderRadius: "12px",
                  padding: "12px 16px",
                  marginBottom: "18px",
                  color: "#fca5a5",
                  fontSize: "14px",
                  fontWeight: "700",
                }}
              >
                ⚠️ {errorMsg}
              </div>
            )}

            {/* STEP 1: ข้อมูลส่วนตัว */}
            {step === 1 && (
              <div>
                <div style={{ ...cardStyle, borderLeft: "4px solid #00e5ff" }}>
                  <h2 style={{ margin: "0 0 6px 0", fontSize: "19px", fontWeight: "900", color: "#00e5ff" }}>
                    👤 ส่วนที่ 1: ข้อมูลส่วนตัว
                  </h2>
                  <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                    ทีมงานขอให้สัญญาว่าจะไม่นำข้อมูลอื่นใดไปเผยแพร่ ก่อนได้รับอนุญาต
                  </p>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    ชื่อ นามสกุล <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <div style={helperStyle}>
                    ให้ระบุคำนำหน้าชื่อ ชื่อจริง นามสกุล แล้ววงเล็บด้วยชื่อเล่นเช่น นายณัฐวัฒน์ วุฒิช่วย (เปเล่)
                    หรือถ้าไม่ประสงค์ใช้ชื่อจริง นามสกุลจริงสามารถใช้ชื่อ นามสกุลและชื่อเล่นแฝงได้
                  </div>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="เช่น นายณัฐวัฒน์ วุฒิช่วย (เปเล่)"
                    style={inputStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    วันและเดือนเกิด <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "8px" }}>
                    <div>
                      <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "4px" }}>เดือน (MM)</div>
                      <select
                        value={form.birthMonth}
                        onChange={(e) => updateField("birthMonth", e.target.value)}
                        style={inputStyle}
                      >
                        <option value="">-- เลือกเดือน --</option>
                        {MONTHS.map((m) => (
                          <option key={m.val} value={m.val}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "4px" }}>วัน (DD)</div>
                      <select
                        value={form.birthDay}
                        onChange={(e) => updateField("birthDay", e.target.value)}
                        style={inputStyle}
                      >
                        <option value="">-- เลือกวัน --</option>
                        {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    ปีเกิด <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <div style={helperStyle}>หากไม่ประสงค์บอกปีเกิดให้ใส่ -</div>
                  <input
                    type="text"
                    value={form.birthYear}
                    onChange={(e) => updateField("birthYear", e.target.value)}
                    placeholder="เช่น 2545 หรือ -"
                    style={inputStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    อาชีพ <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
                    {OCCUPATION_OPTIONS.map((opt) => (
                      <label
                        key={opt}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "10px 14px",
                          borderRadius: "10px",
                          background: form.occupation === opt ? "rgba(0, 229, 255, 0.14)" : "rgba(255,255,255,0.03)",
                          border: form.occupation === opt ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.1)",
                          cursor: "pointer",
                          fontSize: "14px",
                        }}
                      >
                        <input
                          type="radio"
                          name="occupation"
                          checked={form.occupation === opt}
                          onChange={() => updateField("occupation", opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                    <div
                      style={{
                        padding: "10px 14px",
                        borderRadius: "10px",
                        background: form.occupation === "Other" ? "rgba(0, 229, 255, 0.14)" : "rgba(255,255,255,0.03)",
                        border: form.occupation === "Other" ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "14px" }}>
                        <input
                          type="radio"
                          name="occupation"
                          checked={form.occupation === "Other"}
                          onChange={() => updateField("occupation", "Other")}
                        />
                        <span>Other:</span>
                      </label>
                      {form.occupation === "Other" && (
                        <input
                          type="text"
                          value={form.occupationOther}
                          onChange={(e) => updateField("occupationOther", e.target.value)}
                          placeholder="โปรดระบุอาชีพของคุณ..."
                          style={{ ...inputStyle, marginTop: "10px" }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    ลงทะเบียนในหัวข้อใด <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={form.topic}
                    onChange={(e) => updateField("topic", e.target.value)}
                    placeholder="ระบุหัวข้อแฟนพันธุ์แท้ที่คุณต้องการสมัคร..."
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {/* STEP 2: ข้อมูล SOCIAL ผู้สมัคร */}
            {step === 2 && (
              <div>
                <div style={{ ...cardStyle, borderLeft: "4px solid #38bdf8" }}>
                  <h2 style={{ margin: "0 0 6px 0", fontSize: "19px", fontWeight: "900", color: "#38bdf8" }}>
                    📱 ส่วนที่ 2: ข้อมูล SOCIAL ผู้สมัคร
                  </h2>
                  <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                    เอาไว้สำหรับติดต่อประสานงานภายในรายการ
                  </p>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    Facebook <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <div style={helperStyle}>หากใส่เป็นลิงก์ URL จะดีที่สุด</div>
                  <input
                    type="text"
                    value={form.facebook}
                    onChange={(e) => updateField("facebook", e.target.value)}
                    placeholder="https://www.facebook.com/..."
                    style={inputStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>Facebook Fanpage (หากมี)</label>
                  <input
                    type="text"
                    value={form.fanpage}
                    onChange={(e) => updateField("fanpage", e.target.value)}
                    placeholder="ชื่อเพจ หรือลิงก์ URL (ถ้ามี)"
                    style={inputStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>Line ID</label>
                  <input
                    type="text"
                    value={form.lineId}
                    onChange={(e) => updateField("lineId", e.target.value)}
                    placeholder="ระบุ Line ID ของคุณ"
                    style={inputStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    Instagram <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={form.instagram}
                    onChange={(e) => updateField("instagram", e.target.value)}
                    placeholder="@username หรือลิงก์ Instagram"
                    style={inputStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>กลุ่ม/ชุมชน ออนไลน์อื่นๆ ที่เป็นสมาชิก</label>
                  <textarea
                    value={form.communities}
                    onChange={(e) => updateField("communities", e.target.value)}
                    placeholder="เช่น กลุ่ม Facebook, Discord, OpenChat ฯลฯ"
                    style={textareaStyle}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: ข้อมูลหัวข้อที่สมัคร */}
            {step === 3 && (
              <div>
                <div style={{ ...cardStyle, borderLeft: "4px solid #ffd700" }}>
                  <h2 style={{ margin: "0 0 6px 0", fontSize: "19px", fontWeight: "900", color: "#ffd700" }}>
                    🏆 ส่วนที่ 3: ข้อมูลหัวข้อที่สมัคร
                  </h2>
                  <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                    ในฟอร์มนี้เราจะถามคำถามแบบสบายๆ ให้คุณตอบในเรื่องราวที่คุณชอบ
                  </p>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    อธิบายความคลั่งไคล้ หรือวีรกรรมที่เคยทำ เกี่ยวกับหัวข้อที่สมัคร <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <textarea
                    value={form.passionStory}
                    onChange={(e) => updateField("passionStory", e.target.value)}
                    placeholder="เล่าเรื่องราวความคลั่งไคล้หรือวีรกรรมของคุณ..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    บอกชื่อบุคคล หรือเรื่องราวที่เกี่ยวข้องกับหัวข้อที่สมัคร ที่คุณสนใจ หรือชื่นชอบมากที่สุด พร้อมอธิบาย (อย่างน้อย 2-3 อย่าง){" "}
                    <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <textarea
                    value={form.favoriteStories}
                    onChange={(e) => updateField("favoriteStories", e.target.value)}
                    placeholder="ระบุอย่างน้อย 2-3 อย่าง พร้อมคำอธิบาย..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    แหล่งข้อมูลที่ใช้ค้นคว้าหรืออ้างอิงเกี่ยวกับหัวข้อที่สมัคร <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <textarea
                    value={form.references}
                    onChange={(e) => updateField("references", e.target.value)}
                    placeholder="หนังสือ เว็บไซต์ ช่องทาง หรือแหล่งอ้างอิงที่ใช้ค้นคว้า..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>ของสะสมเกี่ยวกับหัวข้อที่สมัคร (ถ้ามี)</label>
                  <textarea
                    value={form.collections}
                    onChange={(e) => updateField("collections", e.target.value)}
                    placeholder="ระบุของสะสมที่คุณมี (ถ้ามี)..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    ข้อมูลเกี่ยวกับหัวข้อที่สมัคร ที่คุณคิดว่าคนอื่นไม่รู้ <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <textarea
                    value={form.secretTrivia}
                    onChange={(e) => updateField("secretTrivia", e.target.value)}
                    placeholder="เกร็ดความรู้ลับๆ หรือข้อมูลเชิงลึก..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    ความใฝ่ฝันสูงสุดเกี่ยวกับเรื่องราวที่สมัคร <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <textarea
                    value={form.ultimateDream}
                    onChange={(e) => updateField("ultimateDream", e.target.value)}
                    placeholder="ความฝันสูงสุดของคุณเกี่ยวกับหัวข้อนี้..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    เหตุผลที่ทีมงานจะต้องเลือกคุณเข้าร่วมการแข่งขันในรายการ <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <textarea
                    value={form.whyChooseMe}
                    onChange={(e) => updateField("whyChooseMe", e.target.value)}
                    placeholder="บอกเหตุผลที่ทำให้คุณโดดเด่นและพร้อมสำหรับเวทีนี้..."
                    style={textareaStyle}
                  />
                </div>
              </div>
            )}

            {/* STEP 4: ข้อมูลอื่นๆ ที่น่าสนใจ */}
            {step === 4 && (
              <div>
                <div style={{ ...cardStyle, borderLeft: "4px solid #c084fc" }}>
                  <h2 style={{ margin: "0 0 6px 0", fontSize: "19px", fontWeight: "900", color: "#c084fc" }}>
                    ✨ ส่วนที่ 4: ข้อมูลอื่นๆ ที่น่าสนใจหรือคิดว่าเราควรต้องสนใจ
                  </h2>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>ความสามารถพิเศษ และความสนใจในด้านอื่นๆ</label>
                  <textarea
                    value={form.talents}
                    onChange={(e) => updateField("talents", e.target.value)}
                    placeholder="ระบุความสามารถพิเศษหรือความสนใจด้านอื่นๆ..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>งานอดิเรก / กิจกรรมที่ชื่นชอบ</label>
                  <textarea
                    value={form.hobbies}
                    onChange={(e) => updateField("hobbies", e.target.value)}
                    placeholder="ระบุงานอดิเรกหรือกิจกรรมที่ชอบทำ..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    สิ่งที่อยากบอกทีมงานเพิ่มเติม <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <textarea
                    value={form.additionalNotes}
                    onChange={(e) => updateField("additionalNotes", e.target.value)}
                    placeholder="ข้อความถึงทีมงาน..."
                    style={textareaStyle}
                  />
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    เคยเข้าร่วมรายการแฟนพันธุ์แท้หรือไม่ <span style={{ color: "#f87171" }}>*</span>
                  </label>
                  <div style={helperStyle}>หมายถึงแบบฉบับของจริงหรือของบริษัท Workpoint Entertainment จำกัด</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
                    {["เคย", "ไม่เคย"].map((opt) => (
                      <label
                        key={opt}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "11px 14px",
                          borderRadius: "10px",
                          background: form.joinedRealShow === opt ? "rgba(0, 229, 255, 0.14)" : "rgba(255,255,255,0.03)",
                          border: form.joinedRealShow === opt ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.1)",
                          cursor: "pointer",
                          fontSize: "14px",
                        }}
                      >
                        <input
                          type="radio"
                          name="joinedRealShow"
                          checked={form.joinedRealShow === opt}
                          onChange={() => updateField("joinedRealShow", opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    ถ้าคุณจะออกคำถามในหัวข้อของคุณ คุณจะถามอะไร คำตอบคืออะไร เพราะอะไรถึงได้คำตอบนี้ ขออย่างน้อย 2 ข้อ
                  </label>
                  <textarea
                    value={form.sampleQuestions}
                    onChange={(e) => updateField("sampleQuestions", e.target.value)}
                    placeholder="ข้อ 1: คำถาม... / คำตอบ... / เหตุผล...&#10;ข้อ 2: คำถาม... / คำตอบ... / เหตุผล..."
                    style={{ ...textareaStyle, minHeight: "140px" }}
                  />
                </div>
              </div>
            )}

            {/* STEP 5: ประวัติ Workpoint (แสดงเมื่อตอบว่า "เคย") */}
            {step === 5 && (
              <div>
                <div style={{ ...cardStyle, borderLeft: "4px solid #f59e0b" }}>
                  <h2 style={{ margin: "0 0 6px 0", fontSize: "19px", fontWeight: "900", color: "#fbbf24" }}>
                    📺 ส่วนที่ 5: หัวข้อและปีที่เคยลงแข่งแฟนพันธุ์แท้ของบริษัท Workpoint Entertainment จำกัด
                  </h2>
                </div>

                <div style={cardStyle}>
                  <label style={labelStyle}>
                    หัวข้อและปีที่เคยลงแข่งแฟนพันธุ์แท้ของบริษัท Workpoint Entertainment จำกัด
                  </label>
                  <div style={helperStyle}>(จากข้อที่แล้ว) หากเคย กรุณาระบุหัวข้อและปีที่เคยลงแข่ง</div>
                  <textarea
                    value={form.previousWorkpointTopicYear}
                    onChange={(e) => updateField("previousWorkpointTopicYear", e.target.value)}
                    placeholder="เช่น แฟนพันธุ์แท้... ปี พ.ศ. ..."
                    style={textareaStyle}
                  />
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginTop: "24px" }}>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  style={{
                    padding: "12px 24px",
                    borderRadius: "10px",
                    background: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    color: "#ffffff",
                    fontSize: "14px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  ⬅️ ย้อนกลับ
                </button>
              ) : (
                <div />
              )}

              {!isFinalStep ? (
                <button
                  type="button"
                  onClick={handleNext}
                  style={{
                    padding: "12px 28px",
                    borderRadius: "10px",
                    background: "linear-gradient(135deg, #00e5ff 0%, #0077b6 100%)",
                    border: "none",
                    color: "#030812",
                    fontSize: "15px",
                    fontWeight: "900",
                    cursor: "pointer",
                    boxShadow: "0 0 20px rgba(0, 229, 255, 0.4)",
                  }}
                >
                  ถัดไป ➡️
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: "12px 32px",
                    borderRadius: "10px",
                    background: submitting
                      ? "rgba(255, 215, 0, 0.4)"
                      : "linear-gradient(135deg, #ffd700 0%, #ff8800 100%)",
                    border: "none",
                    color: "#030812",
                    fontSize: "15px",
                    fontWeight: "900",
                    cursor: submitting ? "not-allowed" : "pointer",
                    boxShadow: "0 0 22px rgba(255, 215, 0, 0.45)",
                  }}
                >
                  {submitting ? "⏳ กำลังส่งใบสมัคร..." : "✅ ส่งใบสมัคร"}
                </button>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
