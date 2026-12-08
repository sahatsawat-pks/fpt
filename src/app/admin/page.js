"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import defaultTournamentData from "../data/tournament.json";
import historyData from "../data/history.json";
import AdminUserMenu from "@/app/components/admin/AdminUserMenu";
import AdminLoginScreen from "@/app/components/admin/AdminLoginScreen";
import AdminUserManagement from "@/app/components/admin/AdminUserManagement";
import { useAdminSession } from "@/lib/useAdminSession";

function AdminPhotoPreview({ src, name, size = 36 }) {
  const [err, setErr] = useState(false);
  useEffect(() => {
    setErr(false);
  }, [src]);
  let clean = (src || "").trim().split("?authuser=")[0];
  if (clean.startsWith("http://")) {
    clean = clean.replace("http://", "https://");
  }
  if (clean.includes("googleusercontent.com") && clean.includes("=")) {
    clean = `${clean.split("=")[0]}=s${Math.min(Math.max(size * 2, 72), 300)}-c`;
  }
  if (!clean || err) {
    return <span style={{ fontSize: `${Math.round(size * 0.42)}px`, opacity: 0.6 }}>👤</span>;
  }
  return (
    <img
      key={clean}
      src={clean}
      alt={name || ""}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setErr(true)}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}

export default function AdminPage() {
  const {
    isAuthenticated,
    setIsAuthenticated,
    authChecking,
    user,
    token,
    noAccessInfo,
    handleLoginSuccess,
    handleLogout: handleAdminLogout,
  } = useAdminSession("main");

  const isMaintainer = user?.role === "maintainer";
  const canVoteApplications = Boolean(
    user?.username === "admin" || user?.isMainAdmin || user?.permissions?.main?.canVoteApplications
  );

  // Tab State: 'scoring', 'contestants', 'applications', 'poll', 'weekly', 'settings', 'users', 'history'
  const [activeTab, setActiveTab] = useState("scoring");

  // Audition Applications State (from /api/applications)
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [appStatusInput, setAppStatusInput] = useState("pending");
  const [appNotesInput, setAppNotesInput] = useState("");
  const [savingApp, setSavingApp] = useState(false);
  const [appSearch, setAppSearch] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState("all");
  const [registerBadge, setRegisterBadge] = useState("FAN OF THE YEAR 2026 • AUDITION");
  const [registerTitle, setRegisterTitle] = useState("รับสมัครผู้เข้าแข่งขันแฟนพันธุ์แท้ 2026");
  const [registerSubtitle, setRegisterSubtitle] = useState("ทีมงานจะเก็บรักษาข้อมูลส่วนตัวเป็นความลับ และไม่เผยแพร่ก่อนได้รับอนุญาต");
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [savingRegisterConfig, setSavingRegisterConfig] = useState(false);
  const [pollSubTab, setPollSubTab] = useState("poll"); // 'poll' | 'fav_fan'
  const [gamePassword, setGamePassword] = useState("fanpantae_2026");
  const [adminPassword, setAdminPassword] = useState("admin_fan_2026");
  const [trialAdminPassword, setTrialAdminPassword] = useState("trial_admin_2026");
  const [totalContestants, setTotalContestants] = useState(23);
  const [protectHome, setProtectHome] = useState(false);
  const [homePassword, setHomePassword] = useState("");
  const [protectDraw, setProtectDraw] = useState(false);
  const [drawPassword, setDrawPassword] = useState("");
  const [protectHistory, setProtectHistory] = useState(false);
  const [historyPassword, setHistoryPassword] = useState("");
  const [protectRestrict, setProtectRestrict] = useState(false);
  const [restrictPassword, setRestrictPassword] = useState("");
  const [showPollTable, setShowPollTable] = useState(true);
  const [showTrialPollTable, setShowTrialPollTable] = useState(true);
  const [showContestantsOnHome, setShowContestantsOnHome] = useState(false);
  const [hidePollScoresDuringVote, setHidePollScoresDuringVote] = useState(true);
  const [togglingHidePollScores, setTogglingHidePollScores] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState("");

  // Subtitles / Slogans states
  const [fotySubtitle, setFotySubtitle] = useState("รอบคัดเลือก (Qualifying Phase) ค้นหา 5 ยอดฝีมือที่มีคะแนนสูงสุด เพื่อผ่านเข้าสู่รอบชิงชนะเลิศ (The Finals)");
  const [tournamentSubtitle, setTournamentSubtitle] = useState("การประลองความรู้แฟนพันธุ์แท้ตัวจริงแบบตัวต่อตัว (3 วินาที, ถาม-ตอบ, จิ๊กซอว์, คุณสมบัติ) 2 กลุ่ม รวม 24 ยอดฝีมือ ชิง 4 อันดับแรกเพื่อผ่านเข้ารอบถัดไป");
  const [trialSubtitle, setTrialSubtitle] = useState("ศึกประลองความรู้แฟนพันธุ์แท้ฉบับทดสอบ (Trial Edition) คำนวณแบบ Dense Ranking พร้อมระบบโควตาตัดตัว 5 อันดับแรก");
  const [savingSubtitles, setSavingSubtitles] = useState(false);

  // FOTY (/fan-of-the-year) & Tournament Current (/current) Protection & Nav States
  const [protectFoty, setProtectFoty] = useState(false);
  const [fotyPassword, setFotyPassword] = useState("");
  const [showFotyInNav, setShowFotyInNav] = useState(true);
  const [protectCurrent, setProtectCurrent] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [showCurrentInNav, setShowCurrentInNav] = useState(true);
  const [showChampionsOnHome, setShowChampionsOnHome] = useState(true);
  const [tournamentUpdateUpToMatch, setTournamentUpdateUpToMatch] = useState("all");
  const [tournamentAwardOverride, setTournamentAwardOverride] = useState("auto");
  const [tournamentPenaltyOverride, setTournamentPenaltyOverride] = useState("auto");
  const [fotyAirUpToEpisode, setFotyAirUpToEpisode] = useState(1);
  const [fotyUpcomingEpisode, setFotyUpcomingEpisode] = useState("auto");
  const [fotyBroadcastCustoms, setFotyBroadcastCustoms] = useState({});
  const [showFotyQualifyingOnHome, setShowFotyQualifyingOnHome] = useState(false);
  const [fotyRevealUpToOrder, setFotyRevealUpToOrder] = useState("all");
  const [fotyRevealCategory, setFotyRevealCategory] = useState("attribute");
  const [fotyReveal3SecPartial, setFotyReveal3SecPartial] = useState(0);

  // Fav Fan (/fav-fan) & Poll (/poll) Voting and Nav States
  const [favFanVotingOpen, setFavFanVotingOpen] = useState(false);
  const [showFavFanInNav, setShowFavFanInNav] = useState(false);
  const [pollVotingOpen, setPollVotingOpen] = useState(false);
  const [showPollInNav, setShowPollInNav] = useState(false);
  const [favFanVotes, setFavFanVotes] = useState([]);
  const [favFanStats, setFavFanStats] = useState({ total: 0, valid: 0 });
  const [loadingFavFan, setLoadingFavFan] = useState(false);
  const [favFanNotice, setFavFanNotice] = useState("");

  // 2026 Audition Episodes from history.json (14 episodes)
  const fotyAuditionEpisodes = useMemo(() => {
    const auditionList = historyData?.seasons?.["2026"]?.audition || [];
    const map = new Map();
    auditionList.forEach((c) => {
      const epNum = Number(c.episode) || 1;
      if (!map.has(epNum)) {
        map.set(epNum, {
          episode: epNum,
          episodeName: `ตอนที่ ${epNum}`,
          defaultDate: c.date || "",
          contestants: [],
        });
      }
      map.get(epNum).contestants.push(c);
    });
    return Array.from(map.values()).sort((a, b) => a.episode - b.episode);
  }, []);

  // All tournament matches list for dropdown selection
  const allTournamentMatches = useMemo(() => {
    const list = [];
    (defaultTournamentData?.matchdays || []).forEach((md) => {
      (md.matches || []).forEach((m) => {
        list.push({ ...m, matchdayName: md.name });
      });
    });
    return list.sort((a, b) => (Number(a.matchNumber) || 0) - (Number(b.matchNumber) || 0));
  }, []);

  // Weekly Broadcast Matches States
  const [weeklyMatches, setWeeklyMatches] = useState([]);
  const [tournamentWeeklyMatches, setTournamentWeeklyMatches] = useState([]);
  const [weeklySubTab, setWeeklySubTab] = useState("foty"); // 'foty' | 'tournament'
  const [weeklyNotice, setWeeklyNotice] = useState("");

  // Archive & Tournament Phase States
  const [isArchived, setIsArchived] = useState(false);
  const [archivedAt, setArchivedAt] = useState(null);
  const [currentPhase, setCurrentPhase] = useState("qualifying"); // 'qualifying' | 'finals'
  const [qualifyingLocked, setQualifyingLocked] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // Finals Tournament States
  const [finalsRounds, setFinalsRounds] = useState([]);
  const [selectedFinalsRoundIdx, setSelectedFinalsRoundIdx] = useState(0);
  const [selectedFinalsPlayerOrder, setSelectedFinalsPlayerOrder] = useState("");
  const [selectedFinalsCategory, setSelectedFinalsCategory] = useState("qa");
  const [finalsInputScore, setFinalsInputScore] = useState("");
  const [finalsSavingNotice, setFinalsSavingNotice] = useState("");
  const [showFinalsRules, setShowFinalsRules] = useState(false);

  // Leaderboard / Contestants State
  const [contestants, setContestants] = useState([]);
  const [loadingContestants, setLoadingContestants] = useState(false);
  const [contestantSearch, setContestantSearch] = useState("");
  const [contestantFilter, setContestantFilter] = useState("all"); // 'all' | 'withPhoto' | 'noPhoto' | 'hasScores'
  const [toast, setToast] = useState(null); // { message, type }

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Active Scoring Session State
  const [selectedContestantId, setSelectedContestantId] = useState("");
  const [activeContestant, setActiveContestant] = useState(null);
  const [activeScores, setActiveScores] = useState({
    "3sec": "",
    qa: "",
    jigsaw: "",
    attribute: "",
  });
  const [scoringNotice, setScoringNotice] = useState("");

  // Custom Contestant Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState("");
  const dropdownRef = useRef(null);

  // Custom Finals Player Dropdown State
  const [isFinalsDropdownOpen, setIsFinalsDropdownOpen] = useState(false);
  const [finalsDropdownSearch, setFinalsDropdownSearch] = useState("");
  const finalsDropdownRef = useRef(null);

  // Add Scoreboard Slot Modal State
  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [slotModalSearch, setSlotModalSearch] = useState("");

  // Contestant Edit / Modal State
  const [showContestantModal, setShowContestantModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // 'add' or 'edit'

  // Reset Competition State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    nickname: "",
    topic: "",
    image: "",
    scores: { "3sec": "", qa: "", jigsaw: "", attribute: "" },
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);



  // Poll Rankings State
  const [pollItems, setPollItems] = useState([]);
  const [loadingPoll, setLoadingPoll] = useState(false);
  const [savingPoll, setSavingPoll] = useState(false);
  const [pollNotice, setPollNotice] = useState("");
  const [editingPollCandidate, setEditingPollCandidate] = useState(null);
  const [pollCandidateForm, setPollCandidateForm] = useState({
    id: "",
    name: "",
    nickname: "",
    topic: "",
    description: "",
    videoUrl: "",
    scores: { "3sec": "", qa: "", jigsaw: "", attribute: "" },
    totalScore: "",
  });
  const [savingCandidateDetails, setSavingCandidateDetails] = useState(false);

  // History & Hall of Fame Admin States
  const [adminHistoryData, setAdminHistoryData] = useState(null);
  const [loadingHistoryAdmin, setLoadingHistoryAdmin] = useState(false);
  const [savingHistoryAdmin, setSavingHistoryAdmin] = useState(false);
  const [historyAdminNotice, setHistoryAdminNotice] = useState("");
  const [selectedAdminYear, setSelectedAdminYear] = useState("2024");
  const [editChampData, setEditChampData] = useState({
    year: "2024",
    name: "",
    nickname: "",
    topic: "",
    badge: "",
    description: "",
    image: "",
  });
  const [editingContestantIdx, setEditingContestantIdx] = useState(null);
  const [contestantFormData, setContestantFormData] = useState({
    name: "",
    nickname: "",
    topic: "",
    rank: "",
    order: "",
    pollRank: "",
    scores: { "3sec": 0, qa: 0, jigsaw: 0, attribute: 0 },
    totalScore: 0,
    image: "",
  });

  // Audition Admin States (specifically for weekly audition & eliminated contestants)
  const [historySubTab, setHistorySubTab] = useState("qualifying"); // "qualifying" | "audition"
  const [auditionFilter, setAuditionFilter] = useState("eliminated"); // "eliminated" | "all" | "noPhoto" | "hasPhoto"
  const [auditionSearch, setAuditionSearch] = useState("");
  const [editingAuditionIdx, setEditingAuditionIdx] = useState(null);
  const [auditionFormData, setAuditionFormData] = useState({
    name: "",
    nickname: "",
    topic: "",
    episode: "",
    date: "",
    final: "",
    note: "",
    image: "",
  });
  const [quickAuditionPhotos, setQuickAuditionPhotos] = useState({});
  const [savingAuditionIdx, setSavingAuditionIdx] = useState(null);

  // 2. Fetch Settings, Contestants, Poll, and History when authenticated
  const loadApplications = async (authToken = token) => {
    if (!authToken || isMaintainer) return;
    setLoadingApps(true);
    try {
      const res = await fetch(`/api/applications?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${authToken}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setApplications(json.data);
        if (json.registerBadge !== undefined) setRegisterBadge(json.registerBadge);
        if (json.registerTitle !== undefined) setRegisterTitle(json.registerTitle);
        if (json.registerSubtitle !== undefined) setRegisterSubtitle(json.registerSubtitle);
        if (json.registrationOpen !== undefined) setRegistrationOpen(Boolean(json.registrationOpen));
      }
    } catch (e) {
      console.error("Failed to load applications:", e);
    } finally {
      setLoadingApps(false);
    }
  };

  const handleSaveRegisterConfig = async () => {
    if (!token) return;
    setSavingRegisterConfig(true);
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "update_register_config",
          registerBadge,
          registerTitle,
          registerSubtitle,
          registrationOpen,
        }),
      });
      const json = await res.json();
      if (json.success) {
        showToast("บันทึกข้อความและสถานะหน้าแบบฟอร์มรับสมัครเรียบร้อยแล้ว");
      } else {
        showToast(json.error || "บันทึกไม่สำเร็จ", "error");
      }
    } catch (e) {
      showToast("เกิดข้อผิดพลาดในการบันทึก", "error");
    } finally {
      setSavingRegisterConfig(false);
    }
  };

  const handleSaveApplicationReview = async () => {
    if (!selectedApp || !token) return;
    setSavingApp(true);
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: selectedApp.id,
          status: appStatusInput,
          notes: appNotesInput,
        }),
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setApplications(json.data);
        setSelectedApp(json.updated || null);
        showToast("บันทึกสถานะใบสมัครเรียบร้อยแล้ว");
      } else {
        showToast(json.error || "บันทึกไม่สำเร็จ", "error");
      }
    } catch (e) {
      showToast("เกิดข้อผิดพลาดในการบันทึก", "error");
    } finally {
      setSavingApp(false);
    }
  };

  const handleCastApplicationVote = async (appId, decision) => {
    if (!token || !canVoteApplications) return;
    setSavingApp(true);
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "vote",
          id: appId,
          decision,
        }),
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setApplications(json.data);
        if (selectedApp?.id === appId && json.updated) {
          setSelectedApp(json.updated);
        }
        const label = decision === "pass" ? "✅ ผ่าน" : decision === "fail" ? "❌ ไม่ผ่าน" : "🤔 ยังไม่ตัดสินใจ";
        showToast(`บันทึกการตัดสินใจของคุณ: ${label}`);
      } else {
        showToast(json.error || "ไม่สามารถโหวตได้", "error");
      }
    } catch (e) {
      showToast("เกิดข้อผิดพลาดในการส่งผลโหวต", "error");
    } finally {
      setSavingApp(false);
    }
  };

  const handleDeleteApplication = async (id) => {
    if (!token || !window.confirm(`ต้องการลบใบสมัคร ${id} ใช่หรือไม่?`)) return;
    try {
      const res = await fetch(`/api/applications?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setApplications(json.data);
        if (selectedApp?.id === id) setSelectedApp(null);
        showToast("ลบใบสมัครเรียบร้อยแล้ว");
      }
    } catch (e) {
      showToast("ลบใบสมัครไม่สำเร็จ", "error");
    }
  };

  const handleExportApplicationsCsv = () => {
    if (!applications.length) {
      showToast("ยังไม่มีข้อมูลใบสมัครให้ส่งออก", "info");
      return;
    }
    const headers = [
      "รหัส", "วันที่ส่ง", "สถานะ", "ชื่อ นามสกุล", "วัน/เดือนเกิด", "ปีเกิด", "อาชีพ", "หัวข้อที่สมัคร",
      "Facebook", "Fanpage", "Line ID", "Instagram", "กลุ่มออนไลน์",
      "ความคลั่งไคล้/วีรกรรม", "บุคคล/เรื่องราวที่ชอบ", "แหล่งอ้างอิง", "ของสะสม",
      "ข้อมูลลับ", "ความใฝ่ฝัน", "เหตุผลที่ต้องเลือก",
      "ความสามารถพิเศษ", "งานอดิเรก", "บอกทีมงานเพิ่มเติม", "เคยออกรายการจริง", "ตัวอย่างคำถาม", "หัวข้อและปี Workpoint", "บันทึกทีมงาน"
    ];
    const esc = (v) => `"${String(v || "").replace(/"/g, '""')}"`;
    const rows = applications.map((a) => [
      a.id, a.date, a.status, a.fullName || a.name, a.birthMonthDay, a.birthYear, a.occupation, a.topic,
      a.facebook, a.fanpage, a.lineId, a.instagram, a.communities,
      a.passionStory, a.favoriteStories, a.references, a.collections,
      a.secretTrivia, a.ultimateDream, a.whyChooseMe,
      a.talents, a.hobbies, a.additionalNotes, a.joinedRealShow, a.sampleQuestions, a.previousWorkpointTopicYear, a.notes
    ].map(esc).join(","));
    const csv = "\uFEFF" + [headers.map(esc).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fanpantae-2026-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadSettings();
      loadContestants();
      loadPoll();
      loadAdminHistory();
      loadFavFanVotes();
      if (token && !isMaintainer) {
        loadApplications(token);
      }
    }
  }, [isAuthenticated, token, isMaintainer]);

  const loadAdminHistory = async () => {
    setLoadingHistoryAdmin(true);
    try {
      const res = await fetch("/api/history");
      const json = await res.json();
      if (json.success && json.data) {
        setAdminHistoryData(json.data);
        const champ = (json.data.champions || []).find((c) => String(c.year) === selectedAdminYear);
        if (champ) {
          setEditChampData({ ...champ, year: String(champ.year) });
        }
      }
    } catch (err) {
      console.error("Failed to load history in admin:", err);
    } finally {
      setLoadingHistoryAdmin(false);
    }
  };

  useEffect(() => {
    if (adminHistoryData && adminHistoryData.champions) {
      const champ = adminHistoryData.champions.find((c) => String(c.year) === selectedAdminYear);
      if (champ) {
        setEditChampData({
          year: String(champ.year),
          name: champ.name || "",
          nickname: champ.nickname || "",
          topic: champ.topic || "",
          badge: champ.badge || "",
          description: champ.description || "",
          image: champ.image || "",
        });
      } else {
        setEditChampData({
          year: selectedAdminYear,
          name: "",
          nickname: "",
          topic: "",
          badge: "",
          description: "",
          image: "",
        });
      }
      setEditingContestantIdx(null);
    }
  }, [selectedAdminYear, adminHistoryData]);

  const handleToggleYearVisibility = async (year) => {
    if (!adminHistoryData) return;
    const curr = adminHistoryData.enabledYears || { "2021": true, "2022": true, "2023": true, "2024": true };
    const updated = {
      ...curr,
      [year]: !curr[year],
    };
    setSavingHistoryAdmin(true);
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_years", enabledYears: updated }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAdminHistoryData(json.data);
        const statusMsg = updated[year] ? "เปิดใช้งานบนหน้าเว็บ" : "ปิดการแสดงผลแล้ว";
        setHistoryAdminNotice(`✅ อัปเดตปี ${year}: ${statusMsg}`);
        showToast(`ปี ${year}: ${statusMsg}`);
        setTimeout(() => setHistoryAdminNotice(""), 3500);
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setSavingHistoryAdmin(false);
    }
  };

  const handleSaveChampionInfo = async (e) => {
    if (e) e.preventDefault();
    setSavingHistoryAdmin(true);
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_champion",
          champion: {
            ...editChampData,
            year: Number(editChampData.year),
          },
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAdminHistoryData(json.data);
        setHistoryAdminNotice(`✅ บันทึกข้อมูลทำเนียบแชมป์ปี ${editChampData.year} สำเร็จ!`);
        showToast(`บันทึกข้อมูลแชมป์ปี ${editChampData.year} แล้ว`);
        setTimeout(() => setHistoryAdminNotice(""), 3500);
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึกข้อมูลแชมป์");
    } finally {
      setSavingHistoryAdmin(false);
    }
  };

  const handleSelectContestantForEdit = (idx, player) => {
    setEditingContestantIdx(idx);
    setContestantFormData({
      name: player.name || "",
      nickname: player.nickname || "",
      topic: player.topic || "",
      rank: player.rank !== undefined ? String(player.rank) : "",
      order: player.order !== undefined ? String(player.order) : "",
      pollRank: player.pollRank !== undefined ? String(player.pollRank) : "",
      scores: {
        "3sec": player.scores?.["3sec"] !== undefined ? player.scores["3sec"] : 0,
        qa: player.scores?.qa !== undefined ? player.scores.qa : 0,
        jigsaw: player.scores?.jigsaw !== undefined ? player.scores.jigsaw : 0,
        attribute: player.scores?.attribute !== undefined ? player.scores.attribute : 0,
      },
      totalScore: player.totalScore !== undefined ? player.totalScore : 0,
      image: player.image || "",
    });
  };

  const handleSaveHistoryContestant = async (e) => {
    if (e) e.preventDefault();
    if (editingContestantIdx === null) {
      alert("กรุณาเลือกผู้เข้าแข่งขันที่ต้องการแก้ไข");
      return;
    }
    setSavingHistoryAdmin(true);
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_contestant",
          year: selectedAdminYear,
          contestantIndex: editingContestantIdx,
          contestant: contestantFormData,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAdminHistoryData(json.data);
        setHistoryAdminNotice(`✅ บันทึกคะแนนของ ${contestantFormData.nickname || contestantFormData.name} สำเร็จ!`);
        showToast(`บันทึกข้อมูลเรียบร้อย`);
        setTimeout(() => setHistoryAdminNotice(""), 3500);
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setSavingHistoryAdmin(false);
    }
  };

  const handleSelectAuditionForEdit = (idx, player) => {
    setEditingAuditionIdx(idx);
    setAuditionFormData({
      name: player.name || "",
      nickname: player.nickname || "",
      topic: player.topic || "",
      episode: player.episode || "",
      date: player.date || "",
      final: player.final || "",
      note: player.note || "",
      image: player.image || "",
    });
  };

  const handleSaveAuditionContestant = async (e) => {
    if (e) e.preventDefault();
    if (editingAuditionIdx === null) return;
    setSavingHistoryAdmin(true);
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_audition_contestant",
          year: selectedAdminYear,
          contestantIndex: editingAuditionIdx,
          playerName: auditionFormData.name,
          contestant: auditionFormData,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAdminHistoryData(json.data);
        setHistoryAdminNotice(`✅ บันทึกข้อมูลของ ${auditionFormData.nickname || auditionFormData.name} สำเร็จ!`);
        showToast(`บันทึกข้อมูลเรียบร้อย`);
        setEditingAuditionIdx(null);
        setTimeout(() => setHistoryAdminNotice(""), 3500);
      } else {
        alert(json.error || "บันทึกไม่สำเร็จ");
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setSavingHistoryAdmin(false);
    }
  };

  const handleQuickSaveAuditionPhoto = async (idx, player, photoUrl) => {
    let url = photoUrl !== undefined ? photoUrl : (quickAuditionPhotos[idx] ?? player.image ?? "");
    url = (url || "").trim();
    if (url.startsWith("http://")) url = url.replace("http://", "https://");
    if (url.includes("?authuser=")) url = url.split("?authuser=")[0];

    setSavingAuditionIdx(idx);
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_audition_photo",
          year: selectedAdminYear,
          contestantIndex: idx,
          playerName: player.name,
          image: url,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAdminHistoryData(json.data);
        setQuickAuditionPhotos((prev) => {
          const next = { ...prev };
          delete next[idx];
          return next;
        });
        showToast(`บันทึกรูปของ ${player.nickname || player.name} เรียบร้อย!`);
        setHistoryAdminNotice(`✅ บันทึกรูปของ ${player.nickname || player.name} สำเร็จ!`);
        setTimeout(() => setHistoryAdminNotice(""), 3500);
      } else {
        alert(json.error || "บันทึกรูปไม่สำเร็จ");
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึกรูป");
    } finally {
      setSavingAuditionIdx(null);
    }
  };

  const loadSettings = async () => {
    try {
      const res = await fetch("/api/settings?admin=1");
      const data = await res.json();
      if (data.success) {
        setGamePassword(data.gamePassword || "fanpantae_2026");
        setAdminPassword(data.adminPassword || "admin_fan_2026");
        setTrialAdminPassword(data.trialAdminPassword || "trial_admin_2026");
        setTotalContestants(data.totalContestants || 23);
        setProtectHome(Boolean(data.protectHome));
        setHomePassword(data.homePassword || "");
        setProtectDraw(Boolean(data.protectDraw));
        setDrawPassword(data.drawPassword || "");
        setProtectHistory(Boolean(data.protectHistory));
        setHistoryPassword(data.historyPassword || "");
        setProtectRestrict(Boolean(data.protectRestrict));
        setRestrictPassword(data.restrictPassword || "");
        setIsArchived(Boolean(data.isArchived));
        setArchivedAt(data.archivedAt || null);
        setCurrentPhase(data.currentPhase || "qualifying");
        setQualifyingLocked(Boolean(data.qualifyingLocked));
        if (data.showPollTable !== undefined) {
          setShowPollTable(Boolean(data.showPollTable));
        }
        if (data.showTrialPollTable !== undefined) {
          setShowTrialPollTable(Boolean(data.showTrialPollTable));
        }
        if (data.showContestantsOnHome !== undefined) {
          setShowContestantsOnHome(Boolean(data.showContestantsOnHome));
        }
        setProtectFoty(Boolean(data.protectFoty));
        setFotyPassword(data.fotyPassword || "");
        setShowFotyInNav(data.showFotyInNav !== false);
        setProtectCurrent(Boolean(data.protectCurrent));
        setCurrentPassword(data.currentPassword || "");
        setShowCurrentInNav(data.showCurrentInNav !== false);
        if (Array.isArray(data.weeklyMatches)) {
          setWeeklyMatches(data.weeklyMatches);
        }
        if (Array.isArray(data.tournamentWeeklyMatches)) {
          setTournamentWeeklyMatches(data.tournamentWeeklyMatches);
        }
        if (data.showChampionsOnHome !== undefined) {
          setShowChampionsOnHome(Boolean(data.showChampionsOnHome));
        }
        if (data.tournamentUpdateUpToMatch !== undefined) {
          setTournamentUpdateUpToMatch(data.tournamentUpdateUpToMatch);
        }
        if (data.tournamentAwardOverride) {
          setTournamentAwardOverride(data.tournamentAwardOverride);
        }
        if (data.tournamentPenaltyOverride) {
          setTournamentPenaltyOverride(data.tournamentPenaltyOverride);
        }
        if (data.fotyAirUpToEpisode !== undefined) {
          setFotyAirUpToEpisode(data.fotyAirUpToEpisode);
        }
        if (data.fotyUpcomingEpisode !== undefined) {
          setFotyUpcomingEpisode(data.fotyUpcomingEpisode);
        }
        if (data.fotyBroadcastCustoms) {
          setFotyBroadcastCustoms(data.fotyBroadcastCustoms);
        }
        if (data.showFotyQualifyingOnHome !== undefined) {
          setShowFotyQualifyingOnHome(Boolean(data.showFotyQualifyingOnHome));
        }
        if (data.fotyRevealUpToOrder !== undefined) {
          setFotyRevealUpToOrder(data.fotyRevealUpToOrder);
        }
        if (data.fotyRevealCategory !== undefined) {
          setFotyRevealCategory(data.fotyRevealCategory);
        }
        if (data.fotyReveal3SecPartial !== undefined) {
          setFotyReveal3SecPartial(data.fotyReveal3SecPartial);
        }
        if (data.favFanVotingOpen !== undefined) {
          setFavFanVotingOpen(Boolean(data.favFanVotingOpen));
        }
        if (data.showFavFanInNav !== undefined) {
          setShowFavFanInNav(Boolean(data.showFavFanInNav));
        }
        if (data.pollVotingOpen !== undefined) {
          setPollVotingOpen(Boolean(data.pollVotingOpen));
        }
        if (data.showPollInNav !== undefined) {
          setShowPollInNav(Boolean(data.showPollInNav));
        }
        if (data.hidePollScoresDuringVote !== undefined) {
          setHidePollScoresDuringVote(Boolean(data.hidePollScoresDuringVote));
        }
        if (data.fotySubtitle) setFotySubtitle(data.fotySubtitle);
        if (data.tournamentSubtitle) setTournamentSubtitle(data.tournamentSubtitle);
        if (data.trialSubtitle) setTrialSubtitle(data.trialSubtitle);
      }
    } catch (err) {
      console.error("Failed to load settings:", err);
    }
  };

  const handleSaveSubtitles = async () => {
    setSavingSubtitles(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_subtitles",
          fotySubtitle: fotySubtitle.trim(),
          tournamentSubtitle: tournamentSubtitle.trim(),
          trialSubtitle: trialSubtitle.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.fotySubtitle) setFotySubtitle(data.fotySubtitle);
        if (data.tournamentSubtitle) setTournamentSubtitle(data.tournamentSubtitle);
        if (data.trialSubtitle) setTrialSubtitle(data.trialSubtitle);
        setSettingsNotice("✅ บันทึกข้อความคำเปรยเรียบร้อยแล้ว");
        setTimeout(() => setSettingsNotice(""), 3500);
      } else {
        alert(data.error || "เกิดข้อผิดพลาดในการบันทึก");
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setSavingSubtitles(false);
    }
  };

  const loadContestants = async () => {
    setLoadingContestants(true);
    try {
      const res = await fetch(`/api/scores?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setContestants(data.data);
      }
      if (data.finals && Array.isArray(data.finals)) {
        setFinalsRounds(data.finals);
      }
    } catch (err) {
      console.error("Failed to load contestants:", err);
    } finally {
      setLoadingContestants(false);
    }
  };

  const loadPoll = async () => {
    setLoadingPoll(true);
    try {
      const res = await fetch(`/api/poll?admin=1&t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setPollItems(data.data);
      }
      if (data.votingOpen !== undefined) setPollVotingOpen(Boolean(data.votingOpen));
      if (data.showInNav !== undefined) setShowPollInNav(Boolean(data.showInNav));
    } catch (err) {
      console.error("Failed to load poll:", err);
    } finally {
      setLoadingPoll(false);
    }
  };

  const loadFavFanVotes = async () => {
    setLoadingFavFan(true);
    try {
      const res = await fetch(`/api/fav-fan?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setFavFanVotes(Array.isArray(data.votes) ? data.votes : []);
        setFavFanStats({
          total: data.totalVotes || 0,
          valid: data.validVotesCount || 0,
        });
        if (data.votingOpen !== undefined) setFavFanVotingOpen(Boolean(data.votingOpen));
        if (data.showInNav !== undefined) setShowFavFanInNav(Boolean(data.showInNav));
      }
    } catch (err) {
      console.error("Failed to load fav-fan votes:", err);
    } finally {
      setLoadingFavFan(false);
    }
  };

  const handleToggleFavFanVoting = async (val) => {
    setFavFanVotingOpen(val);
    try {
      await fetch("/api/fav-fan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_voting", votingOpen: val }),
      });
      setFavFanNotice(`✅ ${val ? "เปิดรับโหวต Tellme เรียบร้อยแล้ว" : "ปิดรับโหวต Tellme เรียบร้อยแล้ว"}`);
      setTimeout(() => setFavFanNotice(""), 3000);
    } catch (err) {
      setFavFanNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  const handleToggleFavFanNav = async (val) => {
    setShowFavFanInNav(val);
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update", showFavFanInNav: val }),
      });
      setFavFanNotice(`✅ ${val ? "แสดง /fav-fan บน Navbar แล้ว" : "ซ่อน /fav-fan จาก Navbar แล้ว"}`);
      setTimeout(() => setFavFanNotice(""), 3000);
    } catch (err) {
      setFavFanNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  const handleResetFavFanVotes = async () => {
    if (!window.confirm("⚠️ ยืนยันการล้างผลโหวต Tellme ทั้งหมดใช่หรือไม่? ข้อมูลคะแนนโหวตทั้งหมดจะถูกรีเซ็ตเป็นศูนย์")) return;
    try {
      const res = await fetch("/api/fav-fan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_votes" }),
      });
      const data = await res.json();
      if (data.success) {
        setFavFanNotice("✅ ล้างข้อมูลคะแนนโหวต Tellme เรียบร้อยแล้ว");
        await loadFavFanVotes();
        setTimeout(() => setFavFanNotice(""), 3500);
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการรีเซ็ตผลโหวต");
    }
  };

  const handleDeleteFavFanVote = async (id) => {
    if (!window.confirm("ต้องการลบการส่งโหวตนี้ใช่หรือไม่?")) return;
    try {
      const res = await fetch("/api/fav-fan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_vote", id }),
      });
      const data = await res.json();
      if (data.success) {
        await loadFavFanVotes();
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการลบโหวต");
    }
  };

  const handleTogglePollVoting = async (val) => {
    setPollVotingOpen(val);
    try {
      await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_voting", votingOpen: val }),
      });
      setPollNotice(`✅ ${val ? "เปิดรับโหวตโพลล์แห่งปีเรียบร้อยแล้ว" : "ปิดรับโหวตโพลล์แห่งปีเรียบร้อยแล้ว"}`);
      setTimeout(() => setPollNotice(""), 3000);
    } catch (err) {
      setPollNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  const handleTogglePollNav = async (val) => {
    setShowPollInNav(val);
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update", showPollInNav: val }),
      });
      setPollNotice(`✅ ${val ? "แสดง /poll บน Navbar แล้ว" : "ซ่อน /poll จาก Navbar แล้ว"}`);
      setTimeout(() => setPollNotice(""), 3000);
    } catch (err) {
      setPollNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  const handleToggleHidePollScores = async (val) => {
    setHidePollScoresDuringVote(val);
    setTogglingHidePollScores(true);
    try {
      await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_hide_poll_scores", hidePollScoresDuringVote: val }),
      });
      setPollNotice(`✅ ${val ? "เปิดระบบปิดการมองเห็นคะแนนโพลล์ระหว่างโหวต (กันสปอยล์) แล้ว" : "ปิดระบบกันสปอยล์ (แสดงคะแนนตามปกติ) แล้ว"}`);
      setTimeout(() => setPollNotice(""), 3000);
    } catch (err) {
      setPollNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setTogglingHidePollScores(false);
    }
  };

  const handleResetPollVotes = async () => {
    if (!window.confirm("⚠️ ยืนยันการรีเซ็ตผลโพลล์แห่งปีทั้งหมดเป็นค่าเริ่มต้น (0 โหวต / กระจายเท่ากัน)?")) return;
    try {
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = await res.json();
      if (data.success) {
        setPollNotice("✅ รีเซ็ตผลโหวตโพลล์เรียบร้อยแล้ว");
        await loadPoll();
        setTimeout(() => setPollNotice(""), 3500);
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการรีเซ็ตผลโพลล์");
    }
  };

  // Close custom dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
      if (finalsDropdownRef.current && !finalsDropdownRef.current.contains(e.target)) {
        setIsFinalsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getContestantPollRank = (c) => {
    if (!pollItems || pollItems.length === 0) return 999;
    const match = pollItems.find((p) =>
      (p.name && c.name && (p.name.trim() === c.name.trim() || c.name.includes(p.name) || p.name.includes(c.name))) ||
      (p.nickname && c.nickname && p.nickname.trim() === c.nickname.trim()) ||
      (p.topic && c.topic && (p.topic.trim() === c.topic.trim() || c.topic.includes(p.topic) || p.topic.includes(c.topic)))
    );
    return match ? match.pollRank : 999;
  };

  const handlePollFieldChange = (index, field, value) => {
    setPollItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleMovePoll = (index, delta) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= pollItems.length) return;
    setPollItems((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[targetIndex];
      updated[targetIndex] = temp;
      return updated.map((item, idx) => ({ ...item, pollRank: idx + 1 }));
    });
  };

  const handleAddPollItem = () => {
    const newRank = pollItems.length + 1;
    setPollItems((prev) => [
      ...prev,
      {
        pollRank: newRank,
        name: "ผู้เข้าแข่งขันใหม่",
        nickname: "",
        topic: "-",
        percent: "0.00%",
      },
    ]);
  };

  const handleDeletePollItem = (index) => {
    const item = pollItems[index];
    if (!window.confirm(`ต้องการลบ "${item.nickname || item.name}" ออกจากตารางโพลล์ใช่หรือไม่?`)) {
      return;
    }
    setPollItems((prev) => {
      const filtered = prev.filter((_, idx) => idx !== index);
      return filtered.map((it, idx) => ({ ...it, pollRank: idx + 1 }));
    });
  };

  const handleSaveAllPoll = async () => {
    setSavingPoll(true);
    setPollNotice("");
    try {
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_all", items: pollItems }),
      });
      const data = await res.json();
      if (data.success) {
        setPollNotice("✅ บันทึกตารางอันดับโพลล์เรียบร้อยแล้ว!");
        showToast("บันทึกตารางอันดับโพลล์เรียบร้อยแล้ว");
        if (Array.isArray(data.data)) {
          setPollItems(data.data);
        }
      } else {
        setPollNotice("❌ บันทึกไม่สำเร็จ: " + (data.error || ""));
      }
    } catch (err) {
      setPollNotice("❌ เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setSavingPoll(false);
    }
  };

  const handleResetPoll = async () => {
    if (!window.confirm("ต้องการรีเซ็ตตารางอันดับโพลล์กลับเป็นค่าเริ่มต้น 22 คนใช่หรือไม่?")) {
      return;
    }
    setSavingPoll(true);
    try {
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = await res.json();
      if (data.success) {
        setPollNotice("✅ รีเซ็ตตารางอันดับโพลล์เป็นค่าเริ่มต้นเรียบร้อยแล้ว!");
        showToast("รีเซ็ตผลโพลล์เป็นค่าเริ่มต้นแล้ว");
        if (Array.isArray(data.data)) {
          setPollItems(data.data);
        }
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการรีเซ็ตผลโพลล์");
    } finally {
      setSavingPoll(false);
    }
  };

  const handleOpenEditCandidate = (item) => {
    setEditingPollCandidate(item);
    setPollCandidateForm({
      id: item.id || "",
      name: item.name || "",
      nickname: item.nickname || "",
      topic: item.topic || "",
      description: item.description || "",
      videoUrl: item.videoUrl || "",
      scores: {
        "3sec": item.scores?.["3sec"] !== null && item.scores?.["3sec"] !== undefined ? item.scores["3sec"] : "",
        qa: item.scores?.qa !== null && item.scores?.qa !== undefined ? item.scores.qa : "",
        jigsaw: item.scores?.jigsaw !== null && item.scores?.jigsaw !== undefined ? item.scores.jigsaw : "",
        attribute: item.scores?.attribute !== null && item.scores?.attribute !== undefined ? item.scores.attribute : "",
      },
      totalScore: item.totalScore !== null && item.totalScore !== undefined ? item.totalScore : "",
    });
  };

  const handleScoreChange = (category, value) => {
    setPollCandidateForm((prev) => {
      const newScores = { ...prev.scores, [category]: value };
      const s3 = Number(newScores["3sec"]) || 0;
      const sq = Number(newScores.qa) || 0;
      const sj = Number(newScores.jigsaw) || 0;
      const sa = Number(newScores.attribute) || 0;
      const calcTotal = s3 + sq + sj + sa;
      return {
        ...prev,
        scores: newScores,
        totalScore: calcTotal,
      };
    });
  };

  const handleSaveCandidateDetails = async () => {
    if (!editingPollCandidate) return;
    setSavingCandidateDetails(true);
    try {
      const payload = {
        action: "save_candidate_details",
        id: pollCandidateForm.id,
        name: pollCandidateForm.name,
        nickname: pollCandidateForm.nickname,
        topic: pollCandidateForm.topic,
        description: pollCandidateForm.description,
        videoUrl: pollCandidateForm.videoUrl,
        scores: {
          "3sec": pollCandidateForm.scores["3sec"] !== "" ? Number(pollCandidateForm.scores["3sec"]) : null,
          qa: pollCandidateForm.scores.qa !== "" ? Number(pollCandidateForm.scores.qa) : null,
          jigsaw: pollCandidateForm.scores.jigsaw !== "" ? Number(pollCandidateForm.scores.jigsaw) : null,
          attribute: pollCandidateForm.scores.attribute !== "" ? Number(pollCandidateForm.scores.attribute) : null,
        },
        totalScore: Number(pollCandidateForm.totalScore) || 0,
      };
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        showToast("บันทึกข้อมูลและคลิปเรียบร้อยแล้ว");
        setPollItems((prev) =>
          prev.map((item) => {
            if (
              (payload.id && String(item.id) === String(payload.id)) ||
              (payload.name && item.name === payload.name)
            ) {
              return {
                ...item,
                description: payload.description,
                videoUrl: payload.videoUrl,
                scores: payload.scores,
                totalScore: payload.totalScore,
              };
            }
            return item;
          })
        );
        setEditingPollCandidate(null);
      } else {
        alert("เกิดข้อผิดพลาด: " + (data.error || "ไม่สามารถบันทึกได้"));
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setSavingCandidateDetails(false);
    }
  };



  // Save Settings
  const handleSaveSettings = async (e) => {
    if (e) e.preventDefault();
    setSettingsNotice("กำลังบันทึก...");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          gamePassword,
          adminPassword,
          trialAdminPassword,
          totalContestants,
          protectHome,
          homePassword,
          protectDraw,
          drawPassword,
          protectHistory,
          historyPassword,
          protectRestrict,
          restrictPassword,
          showPollTable,
          showTrialPollTable,
          protectFoty,
          fotyPassword,
          showFotyInNav,
          protectCurrent,
          currentPassword,
          showCurrentInNav,
          weeklyMatches,
          tournamentWeeklyMatches,
          showChampionsOnHome,
          favFanVotingOpen,
          showFavFanInNav,
          pollVotingOpen,
          showPollInNav,
          tournamentUpdateUpToMatch,
          tournamentAwardOverride,
          tournamentPenaltyOverride,
          fotyAirUpToEpisode,
          fotyUpcomingEpisode,
          fotyBroadcastCustoms,
          showFotyQualifyingOnHome,
          fotyRevealUpToOrder,
          fotyRevealCategory,
          fotyReveal3SecPartial,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSettingsNotice("✅ บันทึกการตั้งค่าเรียบร้อยแล้ว");
        setTimeout(() => setSettingsNotice(""), 3500);
      } else {
        setSettingsNotice("❌ " + (data.error || "เกิดข้อผิดพลาด"));
      }
    } catch (err) {
      setSettingsNotice("❌ เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  // Helper functions for Weekly Broadcast Matches
  const handleAddWeeklyMatch = (type) => {
    const newMatch = {
      id: `match-${Date.now()}`,
      episode: type === "foty" ? `คู่ที่ ${weeklyMatches.length + 1}` : `คู่ที่ ${tournamentWeeklyMatches.length + 1}`,
      title: "",
      airDate: "",
      airTime: "",
      replayUrl: "",
      status: "upcoming", // 'upcoming' | 'live' | 'completed'
      isShown: true,
      contestant1: { name: "", nickname: "", topic: "", photo: "" },
      contestant2: { name: "", nickname: "", topic: "", photo: "" },
      note: "",
    };
    if (type === "foty") {
      setWeeklyMatches((prev) => [...prev, newMatch]);
    } else {
      setTournamentWeeklyMatches((prev) => [...prev, newMatch]);
    }
  };

  const handleUpdateWeeklyMatch = (type, index, field, value) => {
    if (type === "foty") {
      setWeeklyMatches((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], [field]: value };
        return next;
      });
    } else {
      setTournamentWeeklyMatches((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], [field]: value };
        return next;
      });
    }
  };

  const handleUpdateWeeklyPlayer = (type, index, playerKey, field, value) => {
    if (type === "foty") {
      setWeeklyMatches((prev) => {
        const next = [...prev];
        const player = { ...(next[index][playerKey] || {}), [field]: value };
        next[index] = { ...next[index], [playerKey]: player };
        return next;
      });
    } else {
      setTournamentWeeklyMatches((prev) => {
        const next = [...prev];
        const player = { ...(next[index][playerKey] || {}), [field]: value };
        next[index] = { ...next[index], [playerKey]: player };
        return next;
      });
    }
  };

  const handleDeleteWeeklyMatch = (type, index) => {
    if (type === "foty") {
      setWeeklyMatches((prev) => prev.filter((_, idx) => idx !== index));
    } else {
      setTournamentWeeklyMatches((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleSaveWeeklyMatches = async (type) => {
    setWeeklyNotice("กำลังบันทึก...");
    try {
      if (type === "foty") {
        const res = await fetch("/api/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "save_foty_broadcast",
            fotyAirUpToEpisode,
            fotyUpcomingEpisode,
            fotyBroadcastCustoms,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setWeeklyNotice("✅ บันทึกตารางออกอากาศแฟนพันธุ์แท้ 2026 สำเร็จ!");
          setTimeout(() => setWeeklyNotice(""), 3500);
        } else {
          setWeeklyNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
        }
      } else {
        const action = "save_tournament_weekly_matches";
        const payload = { tournamentWeeklyMatches };
        const res = await fetch("/api/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, ...payload }),
        });
        const data = await res.json();
        if (data.success) {
          setWeeklyNotice("✅ บันทึกตารางแข่งขันประจำสัปดาห์ทัวร์นาเมนต์สำเร็จ!");
          setTimeout(() => setWeeklyNotice(""), 3500);
        } else {
          setWeeklyNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
        }
      }
    } catch (e) {
      setWeeklyNotice("❌ เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  // Toggle Poll Table Visibility on Homepage (/)
  const handleTogglePollTable = async (newVal) => {
    setShowPollTable(newVal);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_poll_table", showPollTable: newVal }),
      });
      const data = await res.json();
      if (data.success) {
        const msg = newVal ? "🟢 เปิดแสดงตารางโพลล์ในหน้าแรกแล้ว" : "🔴 ปิดซ่อนตารางโพลล์ในหน้าแรกแล้ว";
        setPollNotice(msg);
        setSettingsNotice(msg);
        setTimeout(() => {
          setPollNotice("");
          setSettingsNotice("");
        }, 3500);
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  // Toggle Contestants Profile Mode on Homepage (/)
  const handleToggleContestantsOnHome = async (newVal) => {
    setShowContestantsOnHome(newVal);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_contestants_on_home", showContestantsOnHome: newVal }),
      });
      const data = await res.json();
      if (data.success) {
        const msg = newVal ? "🟢 เปลี่ยนหน้าแรกเป็นหน้าข้อมูลผู้เข้าแข่งขันแล้ว" : "🔴 ปิดโหมดหน้าข้อมูลผู้เข้าแข่งขันแล้ว";
        setPollNotice(msg);
        setSettingsNotice(msg);
        setTimeout(() => {
          setPollNotice("");
          setSettingsNotice("");
        }, 3500);
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  // Save FOTY Qualifying & Poll on Home Reveal Settings
  const handleSaveFotyRevealSettings = async (overrides = {}) => {
    const payload = {
      action: "save_foty_qualifying_reveal",
      showFotyQualifyingOnHome: overrides.showFotyQualifyingOnHome !== undefined ? overrides.showFotyQualifyingOnHome : showFotyQualifyingOnHome,
      showPollTable: overrides.showPollTable !== undefined ? overrides.showPollTable : showPollTable,
      showContestantsOnHome: overrides.showContestantsOnHome !== undefined ? overrides.showContestantsOnHome : showContestantsOnHome,
      fotyRevealUpToOrder: overrides.fotyRevealUpToOrder !== undefined ? overrides.fotyRevealUpToOrder : fotyRevealUpToOrder,
      fotyRevealCategory: overrides.fotyRevealCategory !== undefined ? overrides.fotyRevealCategory : fotyRevealCategory,
      fotyReveal3SecPartial: overrides.fotyReveal3SecPartial !== undefined ? overrides.fotyReveal3SecPartial : fotyReveal3SecPartial,
    };
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setWeeklyNotice("✅ บันทึกการเปิดเผยคะแนนแฟนพันธุ์แท้แห่งปีบนหน้าแรกสำเร็จ!");
        setSettingsNotice("✅ บันทึกการเปิดเผยคะแนนแฟนพันธุ์แท้แห่งปีบนหน้าแรกสำเร็จ!");
        setTimeout(() => {
          setWeeklyNotice("");
          setSettingsNotice("");
        }, 3500);
      }
    } catch (e) {
      console.error(e);
      setWeeklyNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  // Toggle Trial FOTY Poll Table Visibility (/trial-foty)
  const handleToggleTrialPollTable = async (newVal) => {
    setShowTrialPollTable(newVal);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_trial_poll_table", showTrialPollTable: newVal }),
      });
      const data = await res.json();
      if (data.success) {
        const msg = newVal ? "🟢 เปิดแสดงตารางโพลล์ Trial FOTY แล้ว" : "🔴 ปิดซ่อนตารางโพลล์ Trial FOTY แล้ว";
        setSettingsNotice(msg);
        setTimeout(() => setSettingsNotice(""), 3500);
      }
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  // Handle Reset Competition (Affects ONLY the main website tournament table)
  const handleResetScoresOnly = async () => {
    if (!window.confirm("ยืนยันการล้างคะแนนในหน้าเว็บหลักใช่หรือไม่?\n\n- รีเซ็ตเฉพาะตารางคะแนนหน้าเว็บหลักเท่านั้น (ไม่ยุ่งกับห้องเกม /game)\n- รายชื่อผู้เข้าแข่งขันและรูปภาพหน้าเว็บหลักยังคงอยู่ครบ\n- คะแนนทุกหมวดของหน้าเว็บหลักจะถูกรีเซ็ตเป็น 0\n- หน้าแรกจะแสดง 'ยังไม่เริ่มต้นการแข่งขัน'")) {
      return;
    }
    setResetting(true);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_scores" }),
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ รีเซ็ตคะแนนการแข่งขันในหน้าเว็บหลักเรียบร้อยแล้ว!\n(ไม่มีผลกระทบต่อตารางคะแนนในห้องเกม /game)");
        setShowResetModal(false);
        setActiveContestant(null);
        setSelectedContestantId("");
        setActiveScores({ "3sec": "", qa: "", jigsaw: "", attribute: "" });
        loadContestants();
      } else {
        alert("❌ เกิดข้อผิดพลาด: " + (data.error || "ไม่สามารถรีเซ็ตได้"));
      }
    } catch (err) {
      alert("❌ เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setResetting(false);
    }
  };

  const handleClearAllContestantsAndScores = async () => {
    if (!window.confirm("⚠️ คำเตือน: คุณต้องการลบรายชื่อผู้เข้าแข่งขันและคะแนนทั้งหมดออกจากระบบใช่หรือไม่?\n\n(ข้อมูลจะถูกล้างทั้งหมดเพื่อเริ่มใหม่)")) {
      return;
    }
    setResetting(true);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_all" }),
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ ล้างข้อมูลผู้เข้าแข่งขันและการแข่งขันทั้งหมดเรียบร้อยแล้ว!");
        setShowResetModal(false);
        setActiveContestant(null);
        setSelectedContestantId("");
        setActiveScores({ "3sec": "", qa: "", jigsaw: "", attribute: "" });
        loadContestants();
      } else {
        alert("❌ เกิดข้อผิดพลาด: " + (data.error || "ไม่สามารถล้างได้"));
      }
    } catch (err) {
      alert("❌ เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setResetting(false);
    }
  };

  const handleRestoreDefaultContestants = async () => {
    if (!window.confirm("ยืนยันการคืนค่าข้อมูลเริ่มต้นของระบบ (Sample Contestants) ใช่หรือไม่?")) {
      return;
    }
    setResetting(true);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ คืนค่าข้อมูลเริ่มต้นเรียบร้อยแล้ว!");
        setShowResetModal(false);
        setActiveContestant(null);
        setSelectedContestantId("");
        setActiveScores({ "3sec": "", qa: "", jigsaw: "", attribute: "" });
        loadContestants();
      } else {
        alert("❌ เกิดข้อผิดพลาด");
      }
    } catch (err) {
      alert("❌ เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setResetting(false);
    }
  };

  // Confirm Active Contestant for scoring
  const handleConfirmContestant = () => {
    if (!selectedContestantId) {
      alert("กรุณาเลือกผู้เข้าแข่งขัน");
      return;
    }
    const found = contestants.find((c) => String(c.id) === String(selectedContestantId));
    if (found) {
      setActiveContestant(found);
      const sc = isArchived ? (found.finalScores || {}) : (found.scores || {});
      setActiveScores({
        "3sec": sc?.["3sec"] !== null && sc?.["3sec"] !== undefined ? String(sc["3sec"]) : "",
        qa: sc?.qa !== null && sc?.qa !== undefined ? String(sc.qa) : "",
        jigsaw: sc?.jigsaw !== null && sc?.jigsaw !== undefined ? String(sc.jigsaw) : "",
        attribute: sc?.attribute !== null && sc?.attribute !== undefined ? String(sc.attribute) : "",
      });
      setScoringNotice(`✅ ยืนยันเลือก: ${found.name} (${found.nickname || "ไม่มีชื่อเล่น"}) เรียบร้อยแล้ว`);
      setTimeout(() => setScoringNotice(""), 3000);
    }
  };

  // Toggle currently playing status on stage
  const handleToggleActivePlaying = async () => {
    if (!activeContestant) return;
    const nextState = !activeContestant.isPlaying;
    setScoringNotice(nextState ? "⏳ กำลังตั้งเป็นผู้เล่นปัจจุบันบนเวที..." : "⏳ กำลังปลดสถานะกำลังเล่น...");
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_playing",
          id: activeContestant.id,
          isPlaying: nextState,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setContestants(data.data);
        const updated = data.data.find((c) => String(c.id) === String(activeContestant.id));
        if (updated) {
          setActiveContestant(updated);
        }
        const msg = nextState
          ? `🎮 ตั้งให้ "${activeContestant.nickname || activeContestant.name}" กำลังเล่นบนเวทีเรียบร้อยแล้ว!`
          : `✅ ปลดสถานะกำลังเล่นของ "${activeContestant.nickname || activeContestant.name}" เรียบร้อยแล้ว!`;
        setScoringNotice(msg);
        showToast(msg, "success");
        setTimeout(() => setScoringNotice(""), 3500);
      } else {
        showToast(data.error || "เกิดข้อผิดพลาด", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  // Toggle "waitingNextMatch" slot in competition table
  const handleToggleWaitingNextMatch = async (target = null) => {
    let contestantToUpdate = null;
    if (target && typeof target === "object" && target.id) {
      contestantToUpdate = target;
    } else if (target && typeof target === "string") {
      contestantToUpdate = contestants.find((c) => String(c.id) === String(target));
    } else if (activeContestant) {
      contestantToUpdate = activeContestant;
    } else if (selectedContestantId) {
      contestantToUpdate = contestants.find((c) => String(c.id) === String(selectedContestantId));
    }

    if (!contestantToUpdate) {
      setShowAddSlotModal(true);
      return;
    }

    const nextState = !Boolean(contestantToUpdate.waitingNextMatch);
    setScoringNotice(
      nextState
        ? `⏳ กำลังเพิ่ม "${contestantToUpdate.nickname || contestantToUpdate.name}" ในตารางคะแนน (รอลุ้นผล)...`
        : `⏳ กำลังนำ "${contestantToUpdate.nickname || contestantToUpdate.name}" ออกจากช่องตารางคะแนน...`
    );

    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_waiting_slot",
          id: contestantToUpdate.id,
          waitingNextMatch: nextState,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setContestants(data.data);
        if (activeContestant && String(activeContestant.id) === String(contestantToUpdate.id)) {
          const updated = data.data.find((c) => String(c.id) === String(activeContestant.id));
          if (updated) setActiveContestant(updated);
        }
        const displayName = contestantToUpdate.nickname || contestantToUpdate.name;
        const msg = nextState
          ? `📋 เพิ่ม "${displayName}" เข้าตารางคะแนนแล้ว (แสดง: "รอลุ้นผลในวันแข่งขันถัดไป" แทนหัวข้อ)`
          : `✅ นำ "${displayName}" ออกจากตารางคะแนนเรียบร้อยแล้ว`;
        setScoringNotice(msg);
        showToast(msg, "success");
        setTimeout(() => setScoringNotice(""), 3500);
      } else {
        showToast(data.error || "เกิดข้อผิดพลาด", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  // Update specific category or all scores for active contestant
  const handleSaveActiveScore = async (category = null) => {
    if (!activeContestant) {
      alert("กรุณาเลือกและยืนยันผู้เข้าแข่งขันก่อน");
      return;
    }

    setScoringNotice("กำลังบันทึกคะแนน...");

    const payloadScores = {};
    if (category) {
      payloadScores[category] = activeScores[category] === "" ? null : Number(activeScores[category]);
    } else {
      payloadScores["3sec"] = activeScores["3sec"] === "" ? null : Number(activeScores["3sec"]);
      payloadScores.qa = activeScores.qa === "" ? null : Number(activeScores.qa);
      payloadScores.jigsaw = activeScores.jigsaw === "" ? null : Number(activeScores.jigsaw);
      payloadScores.attribute = activeScores.attribute === "" ? null : Number(activeScores.attribute);
    }

    try {
      if (isArchived) {
        // Save Final Round score
        const res = await fetch("/api/scores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update_final_scores",
            id: activeContestant.id,
            finalScores: payloadScores,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setContestants(data.data);
          const updated = data.data.find((c) => String(c.id) === String(activeContestant.id));
          if (updated) {
            setActiveContestant(updated);
            const sc = updated.finalScores || {};
            setActiveScores({
              "3sec": sc?.["3sec"] !== null && sc?.["3sec"] !== undefined ? String(sc["3sec"]) : "",
              qa: sc?.qa !== null && sc?.qa !== undefined ? String(sc.qa) : "",
              jigsaw: sc?.jigsaw !== null && sc?.jigsaw !== undefined ? String(sc.jigsaw) : "",
              attribute: sc?.attribute !== null && sc?.attribute !== undefined ? String(sc.attribute) : "",
            });
          }
          const msg = category ? `บันทึกคะแนนรอบชิง หมวด "${category}" สำเร็จ!` : "บันทึกคะแนนรอบชิงชนะเลิศทั้งหมดสำเร็จ!";
          setScoringNotice(`✅ ${msg}`);
          showToast(msg, "success");
          setTimeout(() => setScoringNotice(""), 3500);
        } else {
          setScoringNotice("❌ " + (data.error || "เกิดข้อผิดพลาด"));
          showToast(data.error || "เกิดข้อผิดพลาดในการบันทึก", "error");
        }
      } else {
        // Save Qualifying Round score
        const res = await fetch("/api/scores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: activeContestant.id,
            name: activeContestant.name,
            nickname: activeContestant.nickname,
            topic: activeContestant.topic,
            scores: payloadScores,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setContestants(data.data);
          const updated = data.data.find((c) => String(c.id) === String(activeContestant.id));
          if (updated) {
            setActiveContestant(updated);
            setActiveScores({
              "3sec": updated.scores?.["3sec"] !== null && updated.scores?.["3sec"] !== undefined ? String(updated.scores["3sec"]) : "",
              qa: updated.scores?.qa !== null && updated.scores?.qa !== undefined ? String(updated.scores.qa) : "",
              jigsaw: updated.scores?.jigsaw !== null && updated.scores?.jigsaw !== undefined ? String(updated.scores.jigsaw) : "",
              attribute: updated.scores?.attribute !== null && updated.scores?.attribute !== undefined ? String(updated.scores.attribute) : "",
            });
          }
          const msg = category ? `บันทึกคะแนนหมวด "${category}" สำเร็จ!` : "บันทึกคะแนนทั้งหมดสำเร็จ!";
          setScoringNotice(`✅ ${msg}`);
          showToast(msg, "success");
          setTimeout(() => setScoringNotice(""), 3500);
        } else {
          setScoringNotice("❌ " + (data.error || "เกิดข้อผิดพลาด"));
          showToast(data.error || "เกิดข้อผิดพลาดในการบันทึก", "error");
        }
      }
    } catch (err) {
      setScoringNotice("❌ เกิดข้อผิดพลาดในการบันทึก");
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  // Archive Season 2026 into History and lock qualifying
  const handleArchiveSeason2026 = async () => {
    setIsArchiving(true);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "archive_season_2026" }),
      });
      const data = await res.json();
      if (data.success) {
        setIsArchived(true);
        setQualifyingLocked(true);
        setShowArchiveModal(false);
        showToast("📦 บันทึกข้อมูลเข้า Archive และล็อกตารางคะแนนเรียบร้อยแล้ว!", "success");
        await loadSettings();
        await loadContestants();
        await loadAdminHistory();
        setActiveContestant(null);
        setSelectedContestantId("");
        setActiveScores({ "3sec": "", qa: "", jigsaw: "", attribute: "" });
      } else {
        showToast(data.error || "เกิดข้อผิดพลาดในการบันทึก Archive", "error");
      }
    } catch (err) {
      console.error("Archive error:", err);
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    } finally {
      setIsArchiving(false);
    }
  };

  // Set phase (qualifying <-> finals)
  const handleSetPhase = async (newPhase) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_phase", phase: newPhase }),
      });
      const data = await res.json();
      if (data.success) {
        setCurrentPhase(newPhase);
        const msg = newPhase === "finals"
          ? "🚀 เริ่มต้นรอบชิงชนะเลิศแล้ว! หน้าแรกจะแสดงตารางรอบชิงชนะเลิศเป็นหลัก"
          : "📋 สลับกลับเป็นรอบคัดเลือกแล้ว! หน้าแรกจะแสดงตารางรอบคัดเลือกเป็นหลัก";
        showToast(msg, "success");
        await loadSettings();
      } else {
        showToast(data.error || "เกิดข้อผิดพลาด", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  const handleSaveFinalsPlayerScore = async () => {
    if (!selectedFinalsPlayerOrder) {
      showToast("กรุณาเลือกผู้เข้าแข่งขันที่ต้องการบันทึกคะแนน", "error");
      return;
    }
    if (!selectedFinalsCategory) {
      showToast("กรุณาเลือกหมวดที่แข่งขัน", "error");
      return;
    }
    if (finalsInputScore === "" || isNaN(Number(finalsInputScore))) {
      showToast("กรุณากรอกคะแนน (0 - 25)", "error");
      return;
    }

    try {
      setFinalsSavingNotice("⏳ กำลังบันทึกคะแนนรอบชิงชนะเลิศและคำนวณกติกา...");
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_finals_player",
          roundIndex: selectedFinalsRoundIdx,
          order: selectedFinalsPlayerOrder,
          category: selectedFinalsCategory,
          score: Number(finalsInputScore),
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.finals) setFinalsRounds(data.finals);
        setFinalsSavingNotice("✅ บันทึกคะแนนและคำนวณกติการอบชิงสำเร็จ!");
        showToast("บันทึกคะแนนรอบชิงชนะเลิศเรียบร้อยแล้ว", "success");
        setTimeout(() => setFinalsSavingNotice(""), 3500);
      } else {
        setFinalsSavingNotice("❌ " + (data.error || "เกิดข้อผิดพลาด"));
        showToast(data.error || "เกิดข้อผิดพลาดในการบันทึก", "error");
      }
    } catch (err) {
      setFinalsSavingNotice("❌ เกิดข้อผิดพลาดในการเชื่อมต่อ");
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  const handleCreateNextFinalsRound = async () => {
    if (!confirm("คุณต้องการสร้างรอบถัดไปสำหรับผู้เข้าแข่งขันที่เสมอกันใช่หรือไม่? (ระบบจะล็อกหมวดที่เคยเล่นไปแล้วเป็น X)")) {
      return;
    }
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_finals_next_round" }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.finals) {
          setFinalsRounds(data.finals);
          setSelectedFinalsRoundIdx(data.finals.length - 1);
        }
        showToast(data.message || "สร้างรอบถัดไปสำเร็จ!", "success");
      } else {
        showToast(data.error || "ไม่สามารถสร้างรอบถัดไปได้", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  const handleResetFinals = async () => {
    if (!confirm("⚠️ คุณแน่ใจหรือไม่ว่าต้องการรีเซ็ตการแข่งขันรอบชิงชนะเลิศทั้งหมดกลับสู่ Round 1/4? คะแนนรอบชิงทั้งหมดจะถูกล้างใหม่")) {
      return;
    }
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_finals" }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.finals) {
          setFinalsRounds(data.finals);
          setSelectedFinalsRoundIdx(0);
        }
        showToast("รีเซ็ตรอบชิงชนะเลิศเรียบร้อยแล้ว", "success");
      } else {
        showToast(data.error || "เกิดข้อผิดพลาด", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  // Force-sync history.json → KV
  const handleSyncHistoryToKV = async () => {
    if (!confirm("🔄 Sync history.json ขึ้น KV?\n\nจะบังคับเขียนข้อมูลจาก JSON ไฟล์ล่าสุดทับ KV store (ใช้เมื่อแก้ JSON แล้วต้องการให้ production รับรู้)")) return;
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_history_to_kv" }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✅ Sync KV สำเร็จ! Qualifying ${data.qualifyingCount} คน · Finalists ${data.finalistsCount} คน`, "success");
      } else {
        showToast(data.error || "เกิดข้อผิดพลาด", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  // Unlock qualifying if needed
  const handleUnlockQualifying = async () => {    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock_qualifying" }),
      });
      const data = await res.json();
      if (data.success) {
        setQualifyingLocked(false);
        setShowUnlockModal(false);
        showToast("🔓 ปลดล็อกตารางรอบคัดเลือกแล้ว สามารถแก้ไขคะแนนได้", "success");
        await loadSettings();
      } else {
        showToast(data.error || "เกิดข้อผิดพลาด", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    }
  };

  // Image Upload handler
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormData((prev) => ({ ...prev, image: data.url }));
      } else {
        alert("อัปโหลดไม่สำเร็จ: " + (data.error || ""));
      }
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
    } finally {
      setUploadingImage(false);
    }
  };

  // Save Contestant (Add or Edit)
  const handleSaveContestant = async (e) => {
    if (e) e.preventDefault();
    if (!formData.name.trim() || !formData.topic.trim()) {
      alert("กรุณากรอกชื่อ-นามสกุล และหัวข้อแฟนพันธุ์แท้");
      return;
    }

    try {
      let finalName = formData.name;
      let finalNickname = formData.nickname;
      let finalTopic = formData.topic;
      let formattedScores = {
        "3sec": formData.scores["3sec"] === "" ? null : Number(formData.scores["3sec"]),
        qa: formData.scores.qa === "" ? null : Number(formData.scores.qa),
        jigsaw: formData.scores.jigsaw === "" ? null : Number(formData.scores.jigsaw),
        attribute: formData.scores.attribute === "" ? null : Number(formData.scores.attribute),
      };

      // Maintainer cannot update player info (name, nickname, topic) but CAN update image and scores
      if (isMaintainer) {
        const orig = contestants.find((c) => String(c.id) === String(formData.id));
        if (orig) {
          finalName = orig.name;
          finalNickname = orig.nickname;
          finalTopic = orig.topic;
        }
      }

      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: modalMode === "edit" ? formData.id : undefined,
          name: finalName,
          nickname: finalNickname,
          topic: finalTopic,
          image: formData.image,
          scores: formattedScores,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setContestants(data.data);
        setShowContestantModal(false);
        if (activeContestant && String(activeContestant.id) === String(formData.id)) {
          const updated = data.data.find((c) => String(c.id) === String(formData.id));
          if (updated) setActiveContestant(updated);
        }
        showToast("บันทึกข้อมูลผู้เข้าแข่งขันสำเร็จ!", "success");
      } else {
        showToast("บันทึกไม่สำเร็จ: " + (data.error || ""), "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการบันทึกข้อมูล", "error");
    }
  };

  // Delete Contestant
  const handleDeleteContestant = async (id, name) => {
    if (!confirm(`ต้องการลบผู้เข้าแข่งขัน "${name}" หรือไม่?`)) return;
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id }),
      });
      const data = await res.json();
      if (data.success) {
        setContestants(data.data);
        if (activeContestant && String(activeContestant.id) === String(id)) {
          setActiveContestant(null);
          setSelectedContestantId("");
        }
        showToast(`ลบผู้เข้าแข่งขัน "${name}" เรียบร้อย`, "success");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการลบ", "error");
    }
  };

  // Open Edit Modal
  const openEditModal = (c) => {
    setModalMode("edit");
    setFormData({
      id: c.id,
      name: c.name || "",
      nickname: c.nickname || "",
      topic: c.topic || "",
      image: c.image || "",
      scores: {
        "3sec": c.scores?.["3sec"] !== null && c.scores?.["3sec"] !== undefined ? String(c.scores["3sec"]) : "",
        qa: c.scores?.qa !== null && c.scores?.qa !== undefined ? String(c.scores.qa) : "",
        jigsaw: c.scores?.jigsaw !== null && c.scores?.jigsaw !== undefined ? String(c.scores.jigsaw) : "",
        attribute: c.scores?.attribute !== null && c.scores?.attribute !== undefined ? String(c.scores.attribute) : "",
      },
    });
    setShowContestantModal(true);
  };

  // Open Add Modal
  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      id: "",
      name: "",
      nickname: "",
      topic: "",
      image: "",
      scores: { "3sec": "", qa: "", jigsaw: "", attribute: "" },
    });
    setShowContestantModal(true);
  };

  // Auth Gate
  if (authChecking) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#060b14", color: "#fff" }}>
        <p>กำลังตรวจสอบสิทธิ์...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLoginScreen
        section="main"
        title="ระบบจัดการแข่งขัน (Admin Room)"
        subtitle="กรุณากรอก Username และ Password เพื่อเข้าสู่ระบบผู้ดูแล"
        theme="cyan"
        noAccessInfo={noAccessInfo}
        onLogout={handleAdminLogout}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Active Contestant calculated total score
  const activeCalculatedTotal = [
    activeScores["3sec"],
    activeScores.qa,
    activeScores.jigsaw,
    activeScores.attribute,
  ].reduce((acc, v) => acc + (v !== "" && !isNaN(Number(v)) ? Number(v) : 0), 0);

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at top center, #0f2744 0%, #07101f 60%, #02050a 100%)",
      color: "#ffffff",
      fontFamily: "var(--font-th, 'Sukhumvit Set', 'Kanit', 'Noto Sans Thai', sans-serif)"
    }}>
      {/* Top Navbar */}
      <header style={{
        background: "rgba(5, 15, 30, 0.95)",
        borderBottom: "1px solid rgba(0, 229, 255, 0.25)",
        backdropFilter: "blur(10px)",
        padding: "14px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <Link href="/" title="กลับหน้าหลัก">
            <img src="/img/logo.png" alt="Fanpantae 2026" style={{ height: "36px", width: "auto", objectFit: "contain", filter: "drop-shadow(0 0 10px rgba(0, 229, 255, 0.6))" }} />
          </Link>
          <div style={{ borderLeft: "1px solid rgba(0, 229, 255, 0.3)", paddingLeft: "12px" }}>
            <h1 style={{ fontSize: "16px", fontWeight: "800", color: "#00e5ff", margin: 0 }}>
              ห้องควบคุมแอดมิน (Admin Control Room)
            </h1>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", margin: 0 }}>
              แฟนพันธุ์แท้แห่งปี 2026
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <AdminUserMenu
            user={user}
            section="main"
            onLogout={handleAdminLogout}
            onReset={() => setShowResetModal(true)}
            resetLabel="รีเซ็ตการแข่งขัน"
            theme="cyan"
          />
        </div>
      </header>

      {/* Main Container */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px 20px" }}>
        {/* Navigation Tabs */}
        <div style={{
          display: "flex",
          gap: "8px",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          marginBottom: "24px"
        }}>
          <button
            onClick={() => setActiveTab("scoring")}
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: activeTab === "scoring" ? "rgba(0, 229, 255, 0.12)" : "transparent",
              color: activeTab === "scoring" ? "#00e5ff" : "rgba(255,255,255,0.6)",
              border: "none",
              borderBottom: activeTab === "scoring" ? "2px solid #00e5ff" : "2px solid transparent",
              cursor: "pointer",
              borderRadius: "6px 6px 0 0"
            }}
          >
            🎯 จัดการคะแนนแข่งขัน (Live Scoring)
          </button>
          <button
            onClick={() => setActiveTab("contestants")}
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: activeTab === "contestants" ? "rgba(0, 229, 255, 0.12)" : "transparent",
              color: activeTab === "contestants" ? "#00e5ff" : "rgba(255,255,255,0.6)",
              border: "none",
              borderBottom: activeTab === "contestants" ? "2px solid #00e5ff" : "2px solid transparent",
              cursor: "pointer",
              borderRadius: "6px 6px 0 0"
            }}
          >
            👥 รายชื่อผู้เข้าแข่งขัน & ผูกรูป ({contestants.length})
          </button>
          <button
            onClick={() => setActiveTab("applications")}
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: activeTab === "applications" ? "rgba(168, 85, 247, 0.15)" : "transparent",
              color: activeTab === "applications" ? "#c084fc" : "rgba(255,255,255,0.6)",
              border: "none",
              borderBottom: activeTab === "applications" ? "2px solid #c084fc" : "2px solid transparent",
              cursor: "pointer",
              borderRadius: "6px 6px 0 0",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}
          >
            <span>📝</span> ใบสมัครผู้เข้าแข่งขัน ({isMaintainer ? "🔒" : applications.length})
          </button>
          <button
            onClick={() => setActiveTab("poll")}
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: activeTab === "poll" ? "rgba(255, 215, 0, 0.15)" : "transparent",
              color: activeTab === "poll" ? "#ffd700" : "rgba(255,255,255,0.6)",
              border: "none",
              borderBottom: activeTab === "poll" ? "2px solid #ffd700" : "2px solid transparent",
              cursor: "pointer",
              borderRadius: "6px 6px 0 0"
            }}
          >
            📊 จัดการอันดับโพลล์ & ผลโหวต ({isMaintainer ? "🔒" : pollItems.length})
          </button>
          <button
            onClick={() => setActiveTab("weekly")}
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: activeTab === "weekly" ? "rgba(0, 229, 255, 0.15)" : "transparent",
              color: activeTab === "weekly" ? "#00e5ff" : "rgba(255,255,255,0.6)",
              border: "none",
              borderBottom: activeTab === "weekly" ? "2px solid #00e5ff" : "2px solid transparent",
              cursor: "pointer",
              borderRadius: "6px 6px 0 0",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span>🗓️</span> จัดการตารางแข่งขันประจำสัปดาห์
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: activeTab === "settings" ? "rgba(0, 229, 255, 0.12)" : "transparent",
              color: activeTab === "settings" ? "#00e5ff" : "rgba(255,255,255,0.6)",
              border: "none",
              borderBottom: activeTab === "settings" ? "2px solid #00e5ff" : "2px solid transparent",
              cursor: "pointer",
              borderRadius: "6px 6px 0 0"
            }}
          >
            🔐 ตั้งค่ารหัสผ่าน & ระบบ
          </button>
          {user?.isMainAdmin && (
            <button
              onClick={() => setActiveTab("users")}
              style={{
                padding: "12px 20px",
                fontSize: "15px",
                fontWeight: "700",
                background: activeTab === "users" ? "rgba(0, 229, 255, 0.15)" : "transparent",
                color: activeTab === "users" ? "#00e5ff" : "rgba(255,255,255,0.6)",
                border: "none",
                borderBottom: activeTab === "users" ? "2px solid #00e5ff" : "2px solid transparent",
                cursor: "pointer",
                borderRadius: "6px 6px 0 0",
                display: "flex",
                alignItems: "center",
                gap: "6px"
              }}
            >
              👥 จัดการผู้ใช้ (Users)
            </button>
          )}
          <button
            onClick={() => setActiveTab("history")}
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: activeTab === "history" ? "rgba(255, 215, 0, 0.15)" : "transparent",
              color: activeTab === "history" ? "#ffd700" : "rgba(255,255,255,0.6)",
              border: "none",
              borderBottom: activeTab === "history" ? "2px solid #ffd700" : "2px solid transparent",
              cursor: "pointer",
              borderRadius: "6px 6px 0 0",
              transition: "all 0.2s ease"
            }}
          >
            🏆 จัดการทำเนียบแชมป์ & สถิติเก่า
          </button>
          <Link
            href="/admin/tournament"
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: "rgba(0, 229, 255, 0.12)",
              color: "#00e5ff",
              border: "1px solid rgba(0, 229, 255, 0.35)",
              borderRadius: "6px 6px 0 0",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              transition: "all 0.2s ease"
            }}
          >
            ⚔️ จัดการ Tournament 2026-27 ↗
          </Link>
          <Link
            href="/admin/question-archive"
            style={{
              padding: "12px 20px",
              fontSize: "15px",
              fontWeight: "700",
              background: "rgba(255, 215, 0, 0.12)",
              color: "#ffd700",
              border: "1px solid rgba(255, 215, 0, 0.35)",
              borderRadius: "6px 6px 0 0",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              transition: "all 0.2s ease"
            }}
          >
            📚 คลังคำถาม (Question Archive) ↗
          </Link>
        </div>

        {/* ========================================================
            TAB 1: LIVE SCORING
           ======================================================== */}
        {activeTab === "scoring" && (() => {
          const completedContestants = contestants.filter((p) => {
            const s = p.scores || {};
            return ["3sec", "qa", "jigsaw", "attribute"].every(
              (k) => s[k] !== null && s[k] !== undefined && s[k] !== ""
            );
          });
          const allCompleted = completedContestants.length >= totalContestants && totalContestants > 0;

          return (
          <div>
            {/* Archive / Final Round Transition Banner */}
            {allCompleted && !isArchived && (
              <div style={{
                background: "linear-gradient(135deg, rgba(255, 215, 0, 0.18) 0%, rgba(18, 30, 56, 0.95) 100%)",
                border: "2px solid #ffd700",
                borderRadius: "16px",
                padding: "20px 24px",
                marginBottom: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "16px",
                boxShadow: "0 0 30px rgba(255, 215, 0, 0.25)"
              }}>
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "3px 10px", borderRadius: "12px", background: "rgba(255, 215, 0, 0.25)", color: "#ffd700", fontWeight: "900", fontSize: "12px", marginBottom: "6px" }}>
                    <span>🏆</span> ครบ 22 คนแล้ว
                  </div>
                  <h3 style={{ fontSize: "18px", fontWeight: "900", color: "#ffffff", margin: "0 0 4px" }}>
                    การแข่งขันรอบคัดเลือกเสร็จสิ้นสมบูรณ์!
                  </h3>
                  <p style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.8)", margin: 0 }}>
                    ผู้เข้าแข่งขันกรอกคะแนนครบทั้ง {completedContestants.length} คน พร้อมบันทึกเข้าสู่ Archive และเตรียมตัวสำหรับรอบชิงชนะเลิศ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowArchiveModal(true)}
                  style={{
                    padding: "12px 24px",
                    borderRadius: "12px",
                    background: "linear-gradient(90deg, #ffd700 0%, #ff9900 100%)",
                    color: "#030814",
                    fontSize: "15px",
                    fontWeight: "900",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 0 20px rgba(255, 215, 0, 0.5)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "transform 0.15s ease"
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  <span>📦</span> บันทึกข้อมูลทั้งหมดเข้า Archive
                </button>
              </div>
            )}

            {/* Archived Status & Phase Control Card */}
            {isArchived && (
              <div style={{
                background: "linear-gradient(135deg, rgba(16, 32, 60, 0.9) 0%, rgba(8, 16, 32, 0.95) 100%)",
                border: "1.5px solid rgba(255, 215, 0, 0.4)",
                borderRadius: "16px",
                padding: "18px 24px",
                marginBottom: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "16px"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
                  <div style={{
                    padding: "6px 12px",
                    borderRadius: "10px",
                    background: "rgba(255, 215, 0, 0.18)",
                    border: "1px solid #ffd700",
                    color: "#ffd700",
                    fontWeight: "900",
                    fontSize: "13px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px"
                  }}>
                    <span>🔒</span> ล็อกรอบคัดเลือกแล้ว (Archived)
                  </div>
                  <div>
                    <span style={{ fontSize: "14px", fontWeight: "800", color: "#ffffff" }}>
                      สถานะหน้าแรก:{" "}
                      <span style={{ color: currentPhase === "finals" ? "#ffd700" : "#00e5ff" }}>
                        {currentPhase === "finals" ? "🏆 กำลังแสดงตารางรอบชิงชนะเลิศ" : "📋 กำลังแสดงตารางรอบคัดเลือก"}
                      </span>
                    </span>
                    <span style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.55)", display: "block" }}>
                      ตารางคะแนนในหน้านี้ถูกปรับให้แสดงเฉพาะผู้เข้ารอบ 5 อันดับแรกเพื่อเตรียมกรอกคะแนนรอบชิง
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  {currentPhase === "qualifying" ? (
                    <button
                      type="button"
                      onClick={() => handleSetPhase("finals")}
                      style={{
                        padding: "10px 20px",
                        borderRadius: "10px",
                        background: "linear-gradient(90deg, #ffd700 0%, #ff9900 100%)",
                        color: "#030814",
                        fontSize: "14px",
                        fontWeight: "900",
                        border: "none",
                        cursor: "pointer",
                        boxShadow: "0 0 15px rgba(255, 215, 0, 0.4)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px"
                      }}
                    >
                      <span>🚀</span> เริ่มรอบชิงชนะเลิศ
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSetPhase("qualifying")}
                      style={{
                        padding: "10px 18px",
                        borderRadius: "10px",
                        background: "rgba(0, 229, 255, 0.18)",
                        color: "#00e5ff",
                        border: "1px solid #00e5ff",
                        fontSize: "13px",
                        fontWeight: "800",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px"
                      }}
                    >
                      <span>📋</span> สลับหน้าแรกกลับไปรอบคัดเลือก
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowUnlockModal(true)}
                    style={{
                      padding: "10px 14px",
                      borderRadius: "10px",
                      background: "rgba(255, 255, 255, 0.08)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      color: "rgba(255, 255, 255, 0.7)",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer"
                    }}
                    title="ปลดล็อกหากจำเป็นต้องแก้ไขคะแนนรอบคัดเลือก"
                  >
                    🔓 ปลดล็อกรอบคัดเลือก
                  </button>
                </div>
              </div>
            )}

            {currentPhase === "finals" ? (
              <div style={{ marginBottom: "32px" }}>
                {/* Finals Header Card with Golden Accent */}
                <div style={{
                  background: "linear-gradient(145deg, rgba(30, 20, 0, 0.85) 0%, rgba(15, 10, 0, 0.95) 100%)",
                  border: "1.5px solid rgba(255, 215, 0, 0.5)",
                  borderRadius: "16px",
                  padding: "24px",
                  marginBottom: "20px",
                  boxShadow: "0 8px 30px rgba(255, 215, 0, 0.15)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
                    <div>
                      <h2 style={{ fontSize: "20px", fontWeight: "900", color: "#ffd700", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>👑</span> ระบบจัดการแข่งขันรอบชิงชนะเลิศ (The Finals Manager)
                      </h2>
                      <span style={{ fontSize: "13px", color: "rgba(255, 215, 0, 0.7)" }}>
                        บันทึกคะแนนทีละหมวด • คำนวณสถานะตัวตั้ง / ล้มตัวตั้ง / เสมอ / ตกรอบ อัตโนมัติตามกติกาสากล
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => setShowFinalsRules(!showFinalsRules)}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "10px",
                          background: "rgba(255, 215, 0, 0.15)",
                          border: "1px solid rgba(255, 215, 0, 0.4)",
                          color: "#ffd700",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer"
                        }}
                      >
                        {showFinalsRules ? "ซ่อนกติกา ▲" : "📜 ดูกติกาสากล ▼"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCreateNextFinalsRound}
                        style={{
                          padding: "8px 16px",
                          borderRadius: "10px",
                          background: "linear-gradient(90deg, #10b981 0%, #059669 100%)",
                          border: "none",
                          color: "#ffffff",
                          fontSize: "13px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: "0 0 12px rgba(16, 185, 129, 0.4)"
                        }}
                        title="สร้างรอบถัดไปสำหรับผู้เล่นที่เสมอกัน (จะล็อกหมวดที่เคยเล่นไปแล้วเป็น X)"
                      >
                        ➕ สร้างรอบถัดไป (สำหรับคนเสมอกัน)
                      </button>
                      <button
                        type="button"
                        onClick={handleResetFinals}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "10px",
                          background: "rgba(239, 68, 68, 0.15)",
                          border: "1px solid rgba(239, 68, 68, 0.4)",
                          color: "#fca5a5",
                          fontSize: "12px",
                          fontWeight: "700",
                          cursor: "pointer"
                        }}
                      >
                        🔄 รีเซ็ตรอบชิง
                      </button>
                      <button
                        type="button"
                        onClick={handleSyncHistoryToKV}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "10px",
                          background: "rgba(251, 191, 36, 0.12)",
                          border: "1px solid rgba(251, 191, 36, 0.4)",
                          color: "#fbbf24",
                          fontSize: "12px",
                          fontWeight: "700",
                          cursor: "pointer"
                        }}
                        title="บังคับ sync history.json ขึ้น KV (ใช้หลังแก้ JSON ไฟล์)"
                      >
                        📤 Sync JSON → KV
                      </button>
                    </div>
                  </div>

                  {/* Rules Explainer */}
                  {showFinalsRules && (
                    <div style={{
                      marginBottom: "18px",
                      padding: "14px 16px",
                      borderRadius: "12px",
                      background: "rgba(0, 0, 0, 0.4)",
                      border: "1px solid rgba(255, 215, 0, 0.25)",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: "10px",
                      fontSize: "12px"
                    }}>
                      <div>
                        <strong style={{ color: "#ffd700" }}>1. 4 หมวด:</strong> 3 วินาที, ถาม-ตอบ, จิ๊กซอว์, คุณสมบัติ (เต็ม 25)
                      </div>
                      <div>
                        <strong style={{ color: "#ffd700" }}>2. ตัวตั้ง:</strong> คนแรกของรอบเป็นตัวตั้งเสมอ
                      </div>
                      <div>
                        <strong style={{ color: "#ffd700" }}>3. ล้มตัวตั้ง:</strong> มากกว่า = ตัวตั้งเดิมตกรอบและเป็นตัวตั้งใหม่ / น้อยกว่า = ตกรอบ
                      </div>
                      <div>
                        <strong style={{ color: "#ffd700" }}>4. เสมอกัน:</strong> แข่งต่อรอบถัดไป (ห้ามเลือกหมวดที่เล่นไปแล้ว)
                      </div>
                      <div>
                        <strong style={{ color: "#ff7875" }}>5. ได้ 0 ทุกคน:</strong> ไม่มีผู้ชนะ
                      </div>
                    </div>
                  )}

                  {/* Multi-Round Switcher Tabs */}
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "18px" }}>
                    {finalsRounds && finalsRounds.length > 0 ? (
                      finalsRounds.map((rnd, rIdx) => {
                        const isActive = selectedFinalsRoundIdx === rIdx;
                        return (
                          <button
                            key={rIdx}
                            type="button"
                            onClick={() => {
                              setSelectedFinalsRoundIdx(rIdx);
                              setSelectedFinalsPlayerOrder("");
                              setFinalsInputScore("");
                            }}
                            style={{
                              padding: "8px 16px",
                              borderRadius: "10px",
                              background: isActive ? "linear-gradient(90deg, #ffd700 0%, #ff9900 100%)" : "rgba(0, 15, 30, 0.7)",
                              color: isActive ? "#030814" : "#ffd700",
                              border: isActive ? "1px solid #ffd700" : "1px solid rgba(255, 215, 0, 0.3)",
                              fontSize: "13px",
                              fontWeight: "800",
                              cursor: "pointer",
                              boxShadow: isActive ? "0 0 14px rgba(255, 215, 0, 0.4)" : "none"
                            }}
                          >
                            👑 {rnd.roundName} ({rnd.players?.length || 0} คน)
                          </button>
                        );
                      })
                    ) : (
                      <span style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.5)" }}>ยังไม่มีรอบการแข่งขัน</span>
                    )}
                  </div>

                  {(() => {
                    const curRound = (finalsRounds && finalsRounds[selectedFinalsRoundIdx]) || (finalsRounds && finalsRounds[0]);
                    const curPlayers = curRound?.players || [];
                    const benchmark = curPlayers.find((p) => p.result && p.result.includes("ตัวตั้ง"));
                    const selectedPlayer = curPlayers.find((p) => String(p.order) === String(selectedFinalsPlayerOrder));

                    const isCatLocked = (cat) => selectedPlayer?.scores?.[cat] === "X";

                    let predictionText = "";
                    let predictionColor = "#ffd700";
                    if (selectedPlayer && finalsInputScore !== "" && !isNaN(Number(finalsInputScore))) {
                      const scoreNum = Number(finalsInputScore);
                      if (!benchmark || benchmark === selectedPlayer) {
                        predictionText = `🎯 คนนี้จะกลายเป็น "ตัวตั้ง" ของรอบนี้ด้วย ${scoreNum} คะแนน`;
                        predictionColor = "#ffd700";
                      } else {
                        const bScore = Number(benchmark.totalScore) || 0;
                        if (scoreNum > bScore) {
                          predictionText = `🔥 จะล้มตัวตั้ง! คุณ ${benchmark.nickname || benchmark.name} จะตกรอบทันที และ ${selectedPlayer.nickname || selectedPlayer.name} จะกลายเป็น "ตัวตั้งใหม่" ด้วย ${scoreNum} คะแนน`;
                          predictionColor = "#52c41a";
                        } else if (scoreNum < bScore) {
                          predictionText = `❌ จะตกรอบทันที (เนื่องจากได้ ${scoreNum} คะแนน ซึ่งน้อยกว่าตัวตั้ง ${bScore} คะแนน)`;
                          predictionColor = "#ff7875";
                        } else {
                          predictionText = `🤝 จะเสมอกับตัวตั้ง (${bScore} คะแนน)! ทั้งคู่จะได้ "เข้ารอบ" เพื่อไปชิงต่อในรอบถัดไป`;
                          predictionColor = "#38bdf8";
                        }
                      }
                    }

                    return (
                      <div>
                        {/* Benchmark Alert Box */}
                        <div style={{
                          background: benchmark ? "rgba(255, 215, 0, 0.12)" : "rgba(255, 255, 255, 0.05)",
                          border: benchmark ? "1.5px solid #ffd700" : "1px dashed rgba(255, 255, 255, 0.2)",
                          borderRadius: "12px",
                          padding: "12px 18px",
                          marginBottom: "18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "10px"
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span style={{ fontSize: "22px" }}>👑</span>
                            <div>
                              <span style={{ fontSize: "11px", color: "#ffd700", fontWeight: "700", textTransform: "uppercase" }}>
                                สถานะตัวตั้งประจำรอบ ({curRound?.roundName || "Round 1/4"})
                              </span>
                              <div style={{ fontSize: "14px", fontWeight: "800", color: "#ffffff" }}>
                                {benchmark ? (
                                  <>
                                    ตัวตั้งปัจจุบัน: <span style={{ color: "#ffd700" }}>{benchmark.name} ({benchmark.nickname})</span> • {benchmark.topic}
                                  </>
                                ) : (
                                  "ยังไม่มีตัวตั้งประจำรอบนี้ (ผู้เข้าแข่งขันคนแรกที่ลงเล่นจะเป็นตัวตั้งเสมอ)"
                                )}
                              </div>
                            </div>
                          </div>
                          {benchmark && (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>คะแนนที่เป็นเกณฑ์:</span>
                              <span style={{ fontSize: "20px", fontWeight: "900", color: "#ffd700" }}>{benchmark.totalScore} คะแนน</span>
                            </div>
                          )}
                        </div>

                        {/* Turn & Score Input Form */}
                        <div style={{
                          background: "rgba(0, 15, 30, 0.8)",
                          border: "1px solid rgba(255, 215, 0, 0.3)",
                          borderRadius: "14px",
                          padding: "18px",
                          marginBottom: "20px"
                        }}>
                          <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#ffd700", margin: "0 0 14px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                            <span>🎮</span> กรอกคะแนนผู้เข้าแข่งขันในรอบนี้
                          </h3>

                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px", marginBottom: "14px" }}>
                            {/* 1. Select Contestant */}
                            <div style={{ gridColumn: "1 / -1" }}>
                              <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.7)", marginBottom: "6px", fontWeight: "700" }}>
                                1. เลือกผู้เข้าแข่งขัน (เรียงตามลำดับ Order):
                              </label>
                              {/* Custom Rich Finals Dropdown */}
                              <div ref={finalsDropdownRef} style={{ position: "relative" }}>
                                {/* Trigger Box */}
                                <div
                                  onClick={() => {
                                    setIsFinalsDropdownOpen(!isFinalsDropdownOpen);
                                    setFinalsDropdownSearch("");
                                  }}
                                  style={{
                                    padding: "8px 14px",
                                    borderRadius: "10px",
                                    background: "rgba(0, 15, 30, 0.9)",
                                    border: isFinalsDropdownOpen ? "1.5px solid #ffd700" : "1px solid rgba(255, 215, 0, 0.4)",
                                    boxShadow: isFinalsDropdownOpen ? "0 0 16px rgba(255, 215, 0, 0.25)" : "none",
                                    color: "#ffffff",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "12px",
                                    minHeight: "56px",
                                    transition: "all 0.2s ease"
                                  }}
                                >
                                  {(() => {
                                    const selP = curPlayers.find((pl) => String(pl.order) === String(selectedFinalsPlayerOrder));
                                    if (!selP) {
                                      return (
                                        <span style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "15px" }}>
                                          -- กรุณาเลือกผู้เข้าแข่งขัน --
                                        </span>
                                      );
                                    }
                                    const resultColor = selP.result?.includes("ตัวตั้ง") ? "#ffd700" : selP.result?.includes("เข้ารอบ") ? "#52c41a" : selP.result?.includes("ตกรอบ") ? "#ff7875" : "rgba(255,255,255,0.6)";
                                    return (
                                      <div style={{ display: "flex", alignItems: "center", gap: "12px", overflow: "hidden", flex: 1 }}>
                                        {/* Order badge */}
                                        <span style={{
                                          display: "inline-block", padding: "3px 8px", borderRadius: "6px",
                                          fontWeight: "900", fontSize: "12px",
                                          background: "rgba(255, 215, 0, 0.2)", color: "#ffd700", border: "1px solid rgba(255,215,0,0.5)",
                                          flexShrink: 0
                                        }}>
                                          #{selP.order}
                                        </span>
                                        {/* Photo */}
                                        <div style={{
                                          width: "38px", height: "38px", borderRadius: "50%", overflow: "hidden",
                                          background: "rgba(255,215,0,0.1)", border: "2px solid #ffd700",
                                          flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center"
                                        }}>
                                          {selP.image ? (
                                            <img src={selP.image} alt={selP.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                          ) : (
                                            <span style={{ fontSize: "18px" }}>👤</span>
                                          )}
                                        </div>
                                        {/* Name & topic */}
                                        <div style={{ display: "flex", flexDirection: "column", textAlign: "left", overflow: "hidden", flex: 1 }}>
                                          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                            <span style={{ fontWeight: "800", fontSize: "15px", color: "#ffffff" }}>{selP.name}</span>
                                            {selP.nickname && <span style={{ color: "#ffd700", fontWeight: "700", fontSize: "13px" }}>({selP.nickname})</span>}
                                          </div>
                                          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.65)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            หัวข้อ: {selP.topic}
                                          </span>
                                        </div>
                                        {/* Result badge */}
                                        <span style={{
                                          marginLeft: "auto", padding: "3px 10px", borderRadius: "8px",
                                          background: "rgba(255,215,0,0.1)", color: resultColor,
                                          fontSize: "12px", fontWeight: "800", flexShrink: 0, border: `1px solid ${resultColor}`
                                        }}>
                                          {selP.result || "รอแข่ง"} · {selP.totalScore ?? 0} คะแนน
                                        </span>
                                      </div>
                                    );
                                  })()}
                                  <span style={{
                                    fontSize: "12px", color: "#ffd700",
                                    transform: isFinalsDropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                                    transition: "transform 0.2s ease", flexShrink: 0
                                  }}>▼</span>
                                </div>

                                {/* Dropdown List */}
                                {isFinalsDropdownOpen && (
                                  <div style={{
                                    position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 1000,
                                    background: "linear-gradient(160deg, #0d1f0a 0%, #030a04 100%)",
                                    border: "1.5px solid #ffd700", borderRadius: "12px",
                                    boxShadow: "0 14px 40px rgba(0,0,0,0.85), 0 0 25px rgba(255,215,0,0.2)",
                                    maxHeight: "340px", overflowY: "auto", backdropFilter: "blur(12px)"
                                  }}>
                                    {/* Search */}
                                    <div style={{ position: "sticky", top: 0, zIndex: 10, background: "#0d1f0a", padding: "10px 12px", borderBottom: "1px solid rgba(255,215,0,0.25)" }}>
                                      <input
                                        type="text"
                                        value={finalsDropdownSearch}
                                        onChange={(e) => setFinalsDropdownSearch(e.target.value)}
                                        placeholder="🔍 ค้นหาชื่อเล่น, ชื่อจริง หรือ หัวข้อ..."
                                        autoFocus
                                        style={{
                                          width: "100%", padding: "8px 12px", borderRadius: "8px",
                                          background: "#030a04", border: "1px solid rgba(255,215,0,0.4)",
                                          color: "#ffffff", fontSize: "13px", outline: "none"
                                        }}
                                      />
                                    </div>
                                    {/* Items */}
                                    {(() => {
                                      const q = finalsDropdownSearch.trim().toLowerCase();
                                      const filtered = curPlayers.filter((p) => {
                                        if (!q) return true;
                                        return p.name?.toLowerCase().includes(q) || p.nickname?.toLowerCase().includes(q) || p.topic?.toLowerCase().includes(q);
                                      });
                                      if (filtered.length === 0) {
                                        return <div style={{ padding: "20px", textAlign: "center", color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>ไม่พบผู้เข้าแข่งขัน</div>;
                                      }
                                      return filtered.map((p) => {
                                        const isSel = String(p.order) === String(selectedFinalsPlayerOrder);
                                        const resultColor = p.result?.includes("ตัวตั้ง") ? "#ffd700" : p.result?.includes("เข้ารอบ") ? "#52c41a" : p.result?.includes("ตกรอบ") ? "#ff7875" : "rgba(255,255,255,0.5)";
                                        return (
                                          <div
                                            key={p.order}
                                            onClick={() => {
                                              setSelectedFinalsPlayerOrder(String(p.order));
                                              setIsFinalsDropdownOpen(false);
                                              const catKeys = selectedHistoryYear === "2023"
                                                ? ["3sec", "actionGame", "qa", "jigsaw", "attribute"]
                                                : ["3sec", "qa", "jigsaw", "attribute"];
                                              for (const k of catKeys) {
                                                const v = p.scores?.[k] ?? (k === "actionGame" ? p.scores?.action : null);
                                                if (v !== null && v !== undefined && v !== "X") {
                                                  setSelectedFinalsCategory(k);
                                                  setFinalsInputScore(String(v));
                                                  break;
                                                }
                                              }
                                            }}
                                            style={{
                                              display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px",
                                              borderBottom: "1px solid rgba(255,255,255,0.06)",
                                              background: isSel ? "rgba(255,215,0,0.15)" : "transparent",
                                              cursor: "pointer", transition: "background 0.15s ease"
                                            }}
                                            onMouseEnter={(e) => { if (!isSel) e.currentTarget.style.background = "rgba(255,215,0,0.08)"; }}
                                            onMouseLeave={(e) => { if (!isSel) e.currentTarget.style.background = "transparent"; }}
                                          >
                                            {/* Order badge */}
                                            <span style={{
                                              display: "inline-block", minWidth: "34px", textAlign: "center", padding: "3px 6px", borderRadius: "6px",
                                              fontWeight: "900", fontSize: "11px", background: "rgba(255,215,0,0.2)", color: "#ffd700", border: "1px solid rgba(255,215,0,0.4)", flexShrink: 0
                                            }}>#{p.order}</span>
                                            {/* Photo */}
                                            <div style={{
                                              width: "36px", height: "36px", borderRadius: "50%", overflow: "hidden",
                                              background: "rgba(255,215,0,0.1)", border: "2px solid #ffd700",
                                              flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center"
                                            }}>
                                              {p.image ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "16px" }}>👤</span>}
                                            </div>
                                            {/* Name & topic */}
                                            <div style={{ flex: 1, overflow: "hidden" }}>
                                              <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                                <span style={{ fontWeight: "700", fontSize: "14px", color: "#ffffff" }}>{p.name}</span>
                                                {p.nickname && <span style={{ color: "#ffd700", fontSize: "12px", fontWeight: "700" }}>({p.nickname})</span>}
                                              </div>
                                              <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.55)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>
                                                {p.topic}
                                              </span>
                                            </div>
                                            {/* Status */}
                                            <span style={{ fontSize: "11px", fontWeight: "800", color: resultColor, flexShrink: 0, textAlign: "right" }}>
                                              {p.result || "รอแข่ง"}<br />{p.totalScore ?? 0} คะแนน
                                            </span>
                                          </div>
                                        );
                                      });
                                    })()}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* 2. Select Category */}
                            <div>
                              <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.7)", marginBottom: "6px", fontWeight: "700" }}>
                                2. เลือกหมวดการแข่งขัน (เลือกได้ 1 หมวด):
                              </label>
                              <div style={{ display: "grid", gridTemplateColumns: selectedHistoryYear === "2023" ? "repeat(auto-fit, minmax(130px, 1fr))" : "1fr 1fr", gap: "6px" }}>
                                {(selectedHistoryYear === "2023"
                                  ? [
                                      { key: "3sec", label: "⏱️ 3 วินาที" },
                                      { key: "actionGame", label: "🎮 แอ็คชั่นเกม" },
                                      { key: "qa", label: "❓ ถาม-ตอบ" },
                                      { key: "jigsaw", label: "🧩 จิ๊กซอว์" },
                                      { key: "attribute", label: "🔍 คุณสมบัติ" },
                                    ]
                                  : [
                                      { key: "3sec", label: "⏱️ 3 วินาที" },
                                      { key: "qa", label: "❓ ถาม-ตอบ" },
                                      { key: "jigsaw", label: "🧩 จิ๊กซอว์" },
                                      { key: "attribute", label: "🔍 คุณสมบัติ" },
                                    ]
                                ).map((cat) => {
                                  const locked = isCatLocked(cat.key);
                                  const isSelected = selectedFinalsCategory === cat.key;
                                  return (
                                    <button
                                      key={cat.key}
                                      type="button"
                                      disabled={locked}
                                      onClick={() => setSelectedFinalsCategory(cat.key)}
                                      style={{
                                        padding: "8px 10px",
                                        borderRadius: "8px",
                                        background: locked
                                          ? "rgba(40, 10, 15, 0.6)"
                                          : isSelected
                                          ? "linear-gradient(90deg, #ffd700 0%, #ff9900 100%)"
                                          : "rgba(0, 15, 30, 0.7)",
                                        color: locked ? "#ff7875" : isSelected ? "#030814" : "#ffffff",
                                        border: locked ? "1px solid rgba(255, 77, 79, 0.3)" : isSelected ? "1px solid #ffd700" : "1px solid rgba(255, 255, 255, 0.15)",
                                        fontSize: "12px",
                                        fontWeight: "700",
                                        cursor: locked ? "not-allowed" : "pointer",
                                        opacity: locked ? 0.6 : 1
                                      }}
                                    >
                                      {cat.label} {locked && "(X ล็อก)"}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* 3. Input Score */}
                            <div>
                              <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.7)", marginBottom: "6px", fontWeight: "700" }}>
                                3. คะแนนที่ทำได้ (0 - 25 คะแนน):
                              </label>
                              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                                <input
                                  type="number"
                                  min="0"
                                  max="25"
                                  placeholder="0-25"
                                  value={finalsInputScore}
                                  onChange={(e) => setFinalsInputScore(e.target.value)}
                                  style={{
                                    flex: 1,
                                    padding: "10px 12px",
                                    borderRadius: "8px",
                                    background: "rgba(0, 10, 20, 0.9)",
                                    border: "1px solid rgba(255, 215, 0, 0.4)",
                                    color: "#ffd700",
                                    fontSize: "16px",
                                    fontWeight: "900",
                                    textAlign: "center"
                                  }}
                                />
                                {[0, 10, 20, 25].map((sc) => (
                                  <button
                                    key={sc}
                                    type="button"
                                    onClick={() => setFinalsInputScore(String(sc))}
                                    style={{
                                      padding: "10px 10px",
                                      borderRadius: "8px",
                                      background: "rgba(255, 215, 0, 0.15)",
                                      border: "1px solid rgba(255, 215, 0, 0.3)",
                                      color: "#ffd700",
                                      fontSize: "12px",
                                      fontWeight: "800",
                                      cursor: "pointer"
                                    }}
                                  >
                                    {sc}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Prediction Text Pill */}
                          {predictionText && (
                            <div style={{
                              padding: "8px 14px",
                              borderRadius: "8px",
                              background: "rgba(0, 0, 0, 0.5)",
                              border: `1.5px solid ${predictionColor}`,
                              color: predictionColor,
                              fontSize: "13px",
                              fontWeight: "700",
                              marginBottom: "14px"
                            }}>
                              {predictionText}
                            </div>
                          )}

                          {/* Save Button */}
                          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <button
                              type="button"
                              onClick={handleSaveFinalsPlayerScore}
                              style={{
                                padding: "12px 28px",
                                borderRadius: "10px",
                                background: "linear-gradient(90deg, #ffd700 0%, #ff9900 100%)",
                                color: "#030814",
                                fontSize: "15px",
                                fontWeight: "900",
                                border: "none",
                                cursor: "pointer",
                                boxShadow: "0 0 15px rgba(255, 215, 0, 0.4)"
                              }}
                            >
                              💾 บันทึกผลการแข่งขันคนนี้
                            </button>
                            {finalsSavingNotice && (
                              <span style={{ fontSize: "13px", color: finalsSavingNotice.startsWith("✅") ? "#86efac" : "#ff7875", fontWeight: "700" }}>
                                {finalsSavingNotice}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Standings Table for Current Round */}
                        <div style={{ overflowX: "auto" }}>
                          <div style={{ minWidth: "700px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontSize: "12px", color: "#ffd700", fontWeight: "800" }}>
                              <div style={{ width: "50px", textAlign: "center" }}>Order</div>
                              <div style={{ flex: 1, paddingLeft: "10px" }}>ผู้เข้าแข่งขัน</div>
                              <div style={{ width: "60px", textAlign: "center" }}>3 วินาที</div>
                              {selectedHistoryYear === "2023" && (
                                <div style={{ width: "60px", textAlign: "center" }}>แอ็คชั่น</div>
                              )}
                              <div style={{ width: "60px", textAlign: "center" }}>ถาม-ตอบ</div>
                              <div style={{ width: "60px", textAlign: "center" }}>จิ๊กซอว์</div>
                              <div style={{ width: "60px", textAlign: "center" }}>คุณสมบัติ</div>
                              <div style={{ width: "160px", textAlign: "center" }}>สถานะการแข่งขัน</div>
                              <div style={{ width: "70px", textAlign: "center" }}>เลือก</div>
                            </div>

                            {curPlayers.map((p) => {
                              const isCurrentBenchmark = p.result && p.result.includes("ตัวตั้ง");
                              const isChamp = p.result && p.result.includes("FAN OF THE YEAR");
                              const isDead = p.result === "ตกรอบ";
                              const isAdv = p.result === "เข้ารอบ" || isChamp;

                              return (
                                <div
                                  key={p.order}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    padding: "8px",
                                    marginBottom: "6px",
                                    borderRadius: "10px",
                                    background: isChamp
                                      ? "rgba(60, 45, 10, 0.7)"
                                      : isCurrentBenchmark
                                      ? "rgba(40, 30, 5, 0.6)"
                                      : "rgba(0, 15, 30, 0.6)",
                                    border: isChamp
                                      ? "1.5px solid #ffd700"
                                      : isCurrentBenchmark
                                      ? "1.5px solid rgba(255, 215, 0, 0.6)"
                                      : isDead
                                      ? "1px solid rgba(255, 77, 79, 0.3)"
                                      : "1px solid rgba(255, 255, 255, 0.1)"
                                  }}
                                >
                                  <div style={{ width: "50px", textAlign: "center", fontWeight: "900", color: "#ffd700", fontSize: "15px" }}>
                                    #{p.order}
                                  </div>

                                  <div style={{ flex: 1, display: "flex", alignItems: "center", gap: "10px" }}>
                                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", overflow: "hidden", background: "#000", flexShrink: 0 }}>
                                      {p.image ? (
                                        <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                      ) : (
                                        <span>👤</span>
                                      )}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: "800", fontSize: "13px", color: isChamp ? "#ffd700" : "#ffffff" }}>
                                        {p.nickname ? `${p.nickname} - ` : ""}{p.name}
                                      </div>
                                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.6)" }}>
                                        {p.topic}
                                      </div>
                                    </div>
                                  </div>

                                  {(selectedHistoryYear === "2023"
                                    ? ["3sec", "actionGame", "qa", "jigsaw", "attribute"]
                                    : ["3sec", "qa", "jigsaw", "attribute"]
                                  ).map((k) => {
                                    const val = p.scores?.[k] ?? (k === "actionGame" ? p.scores?.action : null);
                                    const locked = val === "X";
                                    const sc = typeof val === "number";
                                    return (
                                      <div
                                        key={k}
                                        style={{
                                          width: "60px",
                                          textAlign: "center",
                                          fontWeight: "800",
                                          fontSize: locked ? "14px" : sc ? "16px" : "13px",
                                          color: locked ? "#ff7875" : sc ? "#52c41a" : "rgba(255,255,255,0.3)"
                                        }}
                                      >
                                        {locked ? "X" : sc ? val : "-"}
                                      </div>
                                    );
                                  })}

                                  <div style={{ width: "160px", textAlign: "center" }}>
                                    <span style={{
                                      display: "inline-block",
                                      padding: "3px 8px",
                                      borderRadius: "6px",
                                      fontSize: "11px",
                                      fontWeight: "800",
                                      background: isChamp
                                        ? "rgba(255, 215, 0, 0.25)"
                                        : isCurrentBenchmark
                                        ? "rgba(255, 215, 0, 0.2)"
                                        : isAdv
                                        ? "rgba(34, 197, 94, 0.2)"
                                        : isDead
                                        ? "rgba(255, 77, 79, 0.2)"
                                        : "rgba(255, 255, 255, 0.1)",
                                      color: isChamp || isCurrentBenchmark
                                        ? "#ffd700"
                                        : isAdv
                                        ? "#86efac"
                                        : isDead
                                        ? "#ff7875"
                                        : "rgba(255,255,255,0.7)",
                                      border: isChamp || isCurrentBenchmark
                                        ? "1px solid #ffd700"
                                        : isAdv
                                        ? "1px solid #52c41a"
                                        : isDead
                                        ? "1px solid #ff4d4f"
                                        : "1px solid rgba(255, 255, 255, 0.2)"
                                    }}>
                                      {p.result || "รอแข่ง"}
                                    </span>
                                  </div>

                                  <div style={{ width: "70px", textAlign: "center" }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedFinalsPlayerOrder(String(p.order));
                                        const catKeys = selectedHistoryYear === "2023"
                                          ? ["3sec", "actionGame", "qa", "jigsaw", "attribute"]
                                          : ["3sec", "qa", "jigsaw", "attribute"];
                                        for (const k of catKeys) {
                                          const v = p.scores?.[k] ?? (k === "actionGame" ? p.scores?.action : null);
                                          if (v !== null && v !== undefined && v !== "X") {
                                            setSelectedFinalsCategory(k);
                                            setFinalsInputScore(String(v));
                                            break;
                                          }
                                        }
                                      }}
                                      style={{
                                        padding: "4px 8px",
                                        borderRadius: "6px",
                                        background: "rgba(255, 215, 0, 0.2)",
                                        border: "1px solid rgba(255, 215, 0, 0.4)",
                                        color: "#ffd700",
                                        fontSize: "11px",
                                        fontWeight: "700",
                                        cursor: "pointer"
                                      }}
                                    >
                                      แก้ไข
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : (
              <>
            {/* Step 1: Select Contestant */}
            <div style={{
              background: "linear-gradient(145deg, rgba(16, 32, 60, 0.8) 0%, rgba(10, 20, 40, 0.9) 100%)",
              border: isArchived ? "1.5px solid rgba(255, 215, 0, 0.4)" : "1px solid rgba(0, 229, 255, 0.25)",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "24px"
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px", flexWrap: "wrap", gap: "8px" }}>
                <h2 style={{ fontSize: "18px", fontWeight: "700", color: isArchived ? "#ffd700" : "#80d0ff", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>1️⃣</span> {isArchived ? "เลือกผู้เข้ารอบชิงชนะเลิศ (Top 5 Finalists)" : "เลือกผู้เข้าแข่งขันที่กำลังแข่งขัน (เรียงตามอันดับโพลล์)"}
                </h2>
                {isArchived && (
                  <span style={{ fontSize: "12px", color: "#ffd700", background: "rgba(255, 215, 0, 0.15)", padding: "3px 10px", borderRadius: "12px", border: "1px solid rgba(255, 215, 0, 0.4)", fontWeight: "700" }}>
                    👑 โหมดกรอกคะแนนรอบชิงชนะเลิศ (เหลือเฉพาะผู้เข้ารอบ 5 อันดับแรก)
                  </span>
                )}
              </div>

              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "stretch" }}>
                {/* Custom Rich Contestant Dropdown */}
                <div ref={dropdownRef} style={{ position: "relative", flex: "1", minWidth: "320px" }}>
                  {/* Dropdown Trigger Box */}
                  <div
                    onClick={() => {
                      setIsDropdownOpen(!isDropdownOpen);
                      setDropdownSearch("");
                    }}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "10px",
                      background: "rgba(0, 15, 30, 0.9)",
                      border: isDropdownOpen ? "1.5px solid #00e5ff" : "1px solid rgba(0, 229, 255, 0.4)",
                      boxShadow: isDropdownOpen ? "0 0 16px rgba(0, 229, 255, 0.3)" : "none",
                      color: "#ffffff",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      minHeight: "56px",
                      transition: "all 0.2s ease"
                    }}
                  >
                    {(() => {
                      const selected = contestants.find((c) => String(c.id) === String(selectedContestantId));
                      if (!selected) {
                        return (
                          <span style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "15px" }}>
                            {isArchived ? "-- กรุณาเลือกผู้เข้ารอบชิงชนะเลิศ (Top 5 Finalists) --" : "-- กรุณาเลือกผู้เข้าแข่งขัน (เรียงตามอันดับโพลล์) --"}
                          </span>
                        );
                      }
                      const pRank = getContestantPollRank(selected);
                      const isTop5 = pRank <= 5;
                      return (
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", overflow: "hidden", flex: 1 }}>
                          {/* Rank Badge */}
                          <span style={{
                            display: "inline-block",
                            padding: "3px 8px",
                            borderRadius: "6px",
                            fontWeight: "900",
                            fontSize: "12px",
                            background: isArchived ? "rgba(255, 215, 0, 0.25)" : isTop5 ? "rgba(255, 215, 0, 0.2)" : "rgba(0, 229, 255, 0.15)",
                            color: isArchived ? "#ffd700" : isTop5 ? "#ffd700" : "#67e8f9",
                            border: isArchived ? "1px solid #ffd700" : isTop5 ? "1px solid #ffd700" : "1px solid rgba(0, 229, 255, 0.4)",
                            flexShrink: 0
                          }}>
                            {isArchived ? `อันดับ #${selected.qualifyingRank || "-"}` : pRank !== 999 ? `โพลล์ #${pRank}` : "-"}
                          </span>

                          {/* Contestant Photo */}
                          <div style={{
                            width: "38px",
                            height: "38px",
                            borderRadius: "50%",
                            overflow: "hidden",
                            background: "rgba(0, 229, 255, 0.1)",
                            border: isTop5 ? "2px solid #ffd700" : "2px solid #00e5ff",
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}>
                            {selected.image ? (
                              <img src={selected.image} alt={selected.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              <span style={{ fontSize: "18px" }}>👤</span>
                            )}
                          </div>

                          {/* Contestant Name & Topic */}
                          <div style={{ display: "flex", flexDirection: "column", textAlign: "left", overflow: "hidden" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                              <span style={{ fontWeight: "800", fontSize: "15px", color: "#ffffff" }}>
                                {selected.name}
                              </span>
                              {selected.nickname && (
                                <span style={{ color: "#ffd700", fontWeight: "700", fontSize: "13px" }}>
                                  ({selected.nickname})
                                </span>
                              )}
                            </div>
                            <span style={{
                              fontSize: "12px",
                              color: "rgba(255, 255, 255, 0.65)",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis"
                            }}>
                              หัวข้อ: {selected.topic}
                            </span>
                          </div>

                          {/* Total Score */}
                          <span style={{
                            marginLeft: "auto",
                            padding: "3px 10px",
                            borderRadius: "8px",
                            background: "rgba(255, 215, 0, 0.15)",
                            color: "#ffd700",
                            fontSize: "12px",
                            fontWeight: "800",
                            flexShrink: 0
                          }}>
                            {selected.totalScore ?? 0} คะแนน
                          </span>
                        </div>
                      );
                    })()}

                    <span style={{
                      fontSize: "12px",
                      color: "#00e5ff",
                      transform: isDropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s ease",
                      flexShrink: 0
                    }}>
                      ▼
                    </span>
                  </div>

                  {/* Dropdown Options List */}
                  {isDropdownOpen && (
                    <div style={{
                      position: "absolute",
                      top: "calc(100% + 6px)",
                      left: 0,
                      right: 0,
                      zIndex: 1000,
                      background: "linear-gradient(160deg, #07162b 0%, #030a14 100%)",
                      border: "1.5px solid #00e5ff",
                      borderRadius: "12px",
                      boxShadow: "0 14px 40px rgba(0, 0, 0, 0.85), 0 0 25px rgba(0, 229, 255, 0.3)",
                      maxHeight: "380px",
                      overflowY: "auto",
                      backdropFilter: "blur(12px)"
                    }}>
                      {/* Search inside dropdown */}
                      <div style={{
                        position: "sticky",
                        top: 0,
                        zIndex: 10,
                        background: "#07162b",
                        padding: "10px 12px",
                        borderBottom: "1px solid rgba(0, 229, 255, 0.25)"
                      }}>
                        <input
                          type="text"
                          value={dropdownSearch}
                          onChange={(e) => setDropdownSearch(e.target.value)}
                          placeholder="🔍 ค้นหาชื่อเล่น, ชื่อจริง หรือ หัวข้อ..."
                          autoFocus
                          style={{
                            width: "100%",
                            padding: "8px 12px",
                            borderRadius: "8px",
                            background: "#030a14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#ffffff",
                            fontSize: "13px",
                            outline: "none"
                          }}
                        />
                      </div>

                      {/* Items */}
                      {(() => {
                        const sorted = isArchived
                          ? [...contestants]
                              .filter((c) => c.isFinalist || (c.qualifyingRank && c.qualifyingRank <= 5))
                              .sort((a, b) => (a.qualifyingRank || 99) - (b.qualifyingRank || 99))
                          : [...contestants].sort((a, b) => getContestantPollRank(a) - getContestantPollRank(b));
                        const q = dropdownSearch.trim().toLowerCase();
                        const filtered = sorted.filter((c) => {
                          if (!q) return true;
                          return (
                            c.name?.toLowerCase().includes(q) ||
                            c.nickname?.toLowerCase().includes(q) ||
                            c.topic?.toLowerCase().includes(q)
                          );
                        });

                        if (filtered.length === 0) {
                          return (
                            <div style={{ padding: "20px", textAlign: "center", color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
                              ไม่พบผู้เข้าแข่งขันที่ตรงกับการค้นหา
                            </div>
                          );
                        }

                        return filtered.map((c) => {
                          const isSelected = String(c.id) === String(selectedContestantId);
                          const pRank = getContestantPollRank(c);
                          const isTop5 = pRank <= 5;
                          return (
                            <div
                              key={c.id}
                              onClick={() => {
                                setSelectedContestantId(c.id);
                                setIsDropdownOpen(false);
                                setActiveContestant(c);
                                const sc = isArchived ? (c.finalScores || {}) : (c.scores || {});
                                setActiveScores({
                                  "3sec": sc?.["3sec"] !== null && sc?.["3sec"] !== undefined ? String(sc["3sec"]) : "",
                                  qa: sc?.qa !== null && sc?.qa !== undefined ? String(sc.qa) : "",
                                  jigsaw: sc?.jigsaw !== null && sc?.jigsaw !== undefined ? String(sc.jigsaw) : "",
                                  attribute: sc?.attribute !== null && sc?.attribute !== undefined ? String(sc.attribute) : "",
                                });
                              }}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                padding: "10px 14px",
                                borderBottom: "1px solid rgba(255,255,255,0.06)",
                                background: isSelected ? "rgba(0, 229, 255, 0.18)" : "transparent",
                                cursor: "pointer",
                                transition: "background 0.15s ease"
                              }}
                              onMouseEnter={(e) => {
                                if (!isSelected) e.currentTarget.style.background = "rgba(0, 229, 255, 0.1)";
                              }}
                              onMouseLeave={(e) => {
                                if (!isSelected) e.currentTarget.style.background = "transparent";
                              }}
                            >
                              {/* Rank Badge */}
                              <span style={{
                                display: "inline-block",
                                minWidth: "46px",
                                textAlign: "center",
                                padding: "3px 6px",
                                borderRadius: "6px",
                                fontWeight: "900",
                                fontSize: "11px",
                                background: isArchived ? "rgba(255, 215, 0, 0.25)" : isTop5 ? "rgba(255, 215, 0, 0.2)" : "rgba(0, 229, 255, 0.12)",
                                color: isArchived ? "#ffd700" : isTop5 ? "#ffd700" : "#67e8f9",
                                border: isArchived ? "1px solid #ffd700" : isTop5 ? "1px solid #ffd700" : "1px solid rgba(0, 229, 255, 0.3)",
                                flexShrink: 0
                              }}>
                                {isArchived ? `อันดับ #${c.qualifyingRank || "-"}` : pRank !== 999 ? `#${pRank}` : "-"}
                              </span>

                              {/* Photo Avatar */}
                              <div style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "50%",
                                overflow: "hidden",
                                background: "rgba(0, 229, 255, 0.1)",
                                border: isTop5 ? "2px solid #ffd700" : "1px solid rgba(0, 229, 255, 0.4)",
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}>
                                {c.image ? (
                                  <img src={c.image} alt={c.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                ) : (
                                  <span style={{ fontSize: "16px" }}>👤</span>
                                )}
                              </div>

                              {/* Details */}
                              <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                  <span style={{ fontWeight: "700", fontSize: "14px", color: isSelected ? "#00e5ff" : "#ffffff" }}>
                                    {c.name}
                                  </span>
                                  {c.nickname && (
                                    <span style={{ color: "#ffd700", fontSize: "12px", fontWeight: "600" }}>
                                      ({c.nickname})
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {c.topic}
                                </div>
                              </div>

                              {/* Score & Check */}
                              <div style={{ textAlign: "right", flexShrink: 0 }}>
                                <div style={{ fontSize: "12px", fontWeight: "700", color: "#ffd700" }}>
                                  {c.totalScore ?? 0} คะแนน
                                </div>
                                {isSelected && (
                                  <span style={{ fontSize: "11px", color: "#00e5ff", fontWeight: "800" }}>
                                    ✓ กำลังเลือก
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleConfirmContestant}
                  style={{
                    padding: "12px 24px",
                    borderRadius: "10px",
                    background: "linear-gradient(90deg, #00e5ff 0%, #0077b6 100%)",
                    color: "#030812",
                    fontSize: "15px",
                    fontWeight: "800",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 0 15px rgba(0, 229, 255, 0.3)",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  ✅ ยืนยันเลือกคนนี้
                </button>

                {(() => {
                  const sel = contestants.find((c) => String(c.id) === String(selectedContestantId));
                  const isWaiting = sel && Boolean(sel.waitingNextMatch);
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        if (sel) {
                          handleToggleWaitingNextMatch(sel);
                        } else {
                          setShowAddSlotModal(true);
                        }
                      }}
                      style={{
                        padding: "12px 20px",
                        borderRadius: "10px",
                        background: isWaiting
                          ? "linear-gradient(90deg, #4f46e5 0%, #3730a3 100%)"
                          : "rgba(99, 102, 241, 0.18)",
                        border: isWaiting ? "1.5px solid #818cf8" : "1.5px solid rgba(129, 140, 248, 0.5)",
                        color: isWaiting ? "#ffffff" : "#c7d2fe",
                        fontSize: "15px",
                        fontWeight: "800",
                        cursor: "pointer",
                        boxShadow: isWaiting ? "0 0 15px rgba(99, 102, 241, 0.5)" : "none",
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        transition: "all 0.2s ease"
                      }}
                      title="เพิ่มช่องผู้เข้าแข่งขันนี้ลงในตารางคะแนนหน้าแรก โดยระบบจะซ่อนหัวข้อและแสดงเป็น 'รอลุ้นผลในวันแข่งขันถัดไป' แทน"
                    >
                      <span>{isWaiting ? "📋 อยู่ในตารางแล้ว (คลิกเพื่อนำออก)" : "➕ เพิ่มช่องในตารางคะแนน"}</span>
                    </button>
                  );
                })()}
              </div>

              {scoringNotice && (
                <div style={{
                  marginTop: "14px",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: scoringNotice.startsWith("✅") ? "rgba(34, 197, 94, 0.15)" : "rgba(255, 77, 79, 0.15)",
                  color: scoringNotice.startsWith("✅") ? "#86efac" : "#ff7875",
                  fontWeight: "600",
                  fontSize: "14px"
                }}>
                  {scoringNotice}
                </div>
              )}
            </div>

            {/* Step 2: Scoring Cards */}
            {activeContestant ? (
              <div style={{
                background: "linear-gradient(145deg, rgba(16, 32, 60, 0.8) 0%, rgba(10, 20, 40, 0.9) 100%)",
                border: activeContestant.isPlaying ? "2px solid #00e5ff" : "1px solid rgba(0, 229, 255, 0.35)",
                boxShadow: activeContestant.isPlaying ? "0 0 25px rgba(0, 229, 255, 0.3)" : "none",
                borderRadius: "16px",
                padding: "24px"
              }}>
                {/* Active Contestant Meta */}
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "16px",
                  borderBottom: "1px solid rgba(255,255,255,0.1)",
                  paddingBottom: "18px",
                  marginBottom: "24px"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "50%",
                      overflow: "hidden",
                      background: "rgba(0, 229, 255, 0.1)",
                      border: "2px solid #00e5ff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "24px"
                    }}>
                      {activeContestant.image ? (
                        <img src={activeContestant.image} alt={activeContestant.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        "👤"
                      )}
                    </div>
                    <div>
                      <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#ffffff", margin: "0 0 4px 0" }}>
                        {activeContestant.name} {activeContestant.nickname && <span style={{ color: "#ffd700" }}>({activeContestant.nickname})</span>}
                      </h3>
                      <p style={{ fontSize: "14px", color: "var(--gold-light, #ffd700)", margin: 0, display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                        <span>📌 หัวข้อ: <strong>{activeContestant.topic}</strong></span>
                        {isArchived && (
                          <span style={{
                            padding: "2px 10px",
                            borderRadius: "12px",
                            background: "rgba(255, 215, 0, 0.2)",
                            border: "1px solid #ffd700",
                            color: "#ffd700",
                            fontSize: "12px",
                            fontWeight: "800"
                          }}>
                            👑 รอบคัดเลือก: {activeContestant.totalScore} คะแนน (อันดับ #{activeContestant.qualifyingRank || "-"})
                          </span>
                        )}
                        {activeContestant.order && (
                          <span style={{ color: "#00e5ff", fontWeight: "700" }}>
                            • 🎲 ลำดับแข่ง #{activeContestant.order}
                          </span>
                        )}
                        {activeContestant.waitingNextMatch && (
                          <span style={{
                            padding: "2px 10px",
                            borderRadius: "12px",
                            background: "rgba(99, 102, 241, 0.25)",
                            border: "1px solid #818cf8",
                            color: "#c7d2fe",
                            fontSize: "12px",
                            fontWeight: "700"
                          }}>
                            ⏳ ในตาราง: รอลุ้นผลในวันแข่งขันถัดไป
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    flexWrap: "wrap"
                  }}>
                    {/* Toggle Playing Button */}
                    <button
                      type="button"
                      onClick={handleToggleActivePlaying}
                      style={{
                        padding: "10px 18px",
                        borderRadius: "12px",
                        background: activeContestant.isPlaying
                          ? "linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)"
                          : "rgba(0, 229, 255, 0.12)",
                        border: activeContestant.isPlaying ? "1.5px solid #ef4444" : "1.5px solid rgba(0, 229, 255, 0.4)",
                        color: "#ffffff",
                        fontSize: "14px",
                        fontWeight: "800",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        boxShadow: activeContestant.isPlaying ? "0 0 16px rgba(239, 68, 68, 0.6)" : "none",
                        transition: "all 0.2s ease"
                      }}
                    >
                      {activeContestant.isPlaying ? (
                        <>
                          <span style={{
                            display: "inline-block",
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            background: "#fff",
                            boxShadow: "0 0 8px #fff"
                          }} />
                          <span>🔴 กำลังแข่งขันอยู่บนเวที (คลิกเพื่อจบการแข่ง)</span>
                        </>
                      ) : (
                        <>
                          <span>🎮 ตั้งเป็นคนกำลังแข่ง (ขึ้นเวที)</span>
                        </>
                      )}
                    </button>

                    {/* Toggle Waiting Next Match Slot Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleWaitingNextMatch(activeContestant)}
                      style={{
                        padding: "10px 18px",
                        borderRadius: "12px",
                        background: activeContestant.waitingNextMatch
                          ? "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)"
                          : "rgba(99, 102, 241, 0.15)",
                        border: activeContestant.waitingNextMatch ? "1.5px solid #818cf8" : "1.5px solid rgba(129, 140, 248, 0.4)",
                        color: "#ffffff",
                        fontSize: "14px",
                        fontWeight: "800",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        boxShadow: activeContestant.waitingNextMatch ? "0 0 16px rgba(99, 102, 241, 0.5)" : "none",
                        transition: "all 0.2s ease"
                      }}
                      title="เพิ่มช่องคนนี้ลงในตารางคะแนนหน้าแรก โดยซ่อนหัวข้อและแสดงเป็น 'รอลุ้นผลในวันแข่งขันถัดไป'"
                    >
                      {activeContestant.waitingNextMatch ? (
                        <>
                          <span style={{
                            display: "inline-block",
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: "#a5b4fc",
                            boxShadow: "0 0 8px #818cf8"
                          }} />
                          <span>📋 ในตาราง: รอลุ้นผลวันถัดไป (คลิกเพื่อนำออก)</span>
                        </>
                      ) : (
                        <>
                          <span>➕ เพิ่มช่องในตารางคะแนน</span>
                        </>
                      )}
                    </button>

                    <div style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: "6px"
                    }}>
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        background: "rgba(0, 229, 255, 0.08)",
                        border: "1px solid rgba(0, 229, 255, 0.3)",
                        padding: "8px 20px",
                        borderRadius: "12px"
                      }}>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", display: "block" }}>คะแนนรวมคำนวณ</span>
                        <strong style={{ fontSize: "28px", color: activeCalculatedTotal === 100 ? "#52c41a" : "#ffd700", fontFamily: "monospace", textShadow: activeCalculatedTotal === 100 ? "0 0 12px rgba(82,196,26,0.8)" : "none" }}>{activeCalculatedTotal}</strong>
                        <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}> / 100</span>
                      </div>
                    </div>
                    {activeCalculatedTotal === 100 && (
                      <div style={{
                        padding: "4px 12px",
                        borderRadius: "20px",
                        background: "linear-gradient(90deg, rgba(255, 215, 0, 0.2) 0%, rgba(82, 196, 26, 0.25) 100%)",
                        border: "1px solid rgba(255, 215, 0, 0.7)",
                        color: "#ffd700",
                        fontSize: "12px",
                        fontWeight: "800",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 0 14px rgba(255, 215, 0, 0.35)"
                      }}>
                        <span>👑</span> ได้ 100 เต็ม! การันตีเข้ารอบอัตโนมัติ
                      </div>
                    )}
                  </div>
                </div>
              </div>

                {/* 4 Category Scoring Grid */}
                <h2 style={{ fontSize: "16px", fontWeight: "700", color: isArchived ? "#ffd700" : "#80d0ff", marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>2️⃣ {isArchived ? "กรอกคะแนนรอบชิงชนะเลิศ (0 - 25 คะแนนต่อหมวด)" : "อัปเดตคะแนนทีละหมวด (0 - 25 คะแนนต่อหมวด)"}</span>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontWeight: "normal" }}>
                    {isArchived ? "บันทึกคะแนนรอบชิงชนะเลิศ (ไม่ทับคะแนนรอบคัดเลือก)" : "กดปุ่มด่วนหรือกรอกตัวเลขแล้วกดบันทึก"}
                  </span>
                </h2>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px", marginBottom: "24px" }}>
                  {/* Category 1: 3 วินาที */}
                  <div style={{ background: "rgba(0, 15, 30, 0.75)", border: "1px solid rgba(0, 229, 255, 0.25)", borderRadius: "14px", padding: "18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <strong style={{ fontSize: "16px", color: "#00e5ff", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span>⏱️</span> 1. 3 วินาที
                      </strong>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontWeight: "700" }}>
                        {activeScores["3sec"] !== "" ? `${activeScores["3sec"]}/25` : "ยังไม่ใส่"}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "10px" }}>
                      <button
                        type="button"
                        onClick={() => {
                          const cur = Math.max(0, (Number(activeScores["3sec"]) || 0) - 1);
                          setActiveScores({ ...activeScores, "3sec": String(cur) });
                        }}
                        style={{
                          width: "38px",
                          height: "38px",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.08)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          color: "#fff",
                          fontSize: "18px",
                          fontWeight: "800",
                          cursor: "pointer"
                        }}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        max="25"
                        value={activeScores["3sec"]}
                        onChange={(e) => setActiveScores({ ...activeScores, "3sec": e.target.value })}
                        placeholder="0-25"
                        style={{
                          flex: 1,
                          padding: "10px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1px solid rgba(0, 229, 255, 0.4)",
                          color: "#ffd700",
                          fontSize: "20px",
                          fontWeight: "800",
                          textAlign: "center"
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const cur = Math.min(25, (Number(activeScores["3sec"]) || 0) + 1);
                          setActiveScores({ ...activeScores, "3sec": String(cur) });
                        }}
                        style={{
                          width: "38px",
                          height: "38px",
                          borderRadius: "8px",
                          background: "rgba(0, 229, 255, 0.15)",
                          border: "1px solid rgba(0, 229, 255, 0.4)",
                          color: "#00e5ff",
                          fontSize: "18px",
                          fontWeight: "800",
                          cursor: "pointer"
                        }}
                      >
                        +
                      </button>
                    </div>

                    {/* Quick Preset Buttons */}
                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "12px" }}>
                      {[0, 5, 10, 15, 20, 25].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setActiveScores({ ...activeScores, "3sec": String(val) })}
                          style={{
                            flex: "1",
                            padding: "4px 6px",
                            fontSize: "12px",
                            borderRadius: "6px",
                            background: activeScores["3sec"] === String(val) ? "rgba(0, 229, 255, 0.3)" : "rgba(255,255,255,0.06)",
                            color: activeScores["3sec"] === String(val) ? "#00e5ff" : "#fff",
                            border: activeScores["3sec"] === String(val) ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.12)",
                            fontWeight: activeScores["3sec"] === String(val) ? "800" : "500",
                            cursor: "pointer"
                          }}
                        >
                          {val}
                        </button>
                      ))}
                    </div>

                    {/* Mini Meter */}
                    <div style={{ width: "100%", height: "5px", background: "rgba(255,255,255,0.08)", borderRadius: "3px", overflow: "hidden", marginBottom: "12px" }}>
                      <div style={{
                        width: `${Math.min(100, Math.max(0, ((Number(activeScores["3sec"]) || 0) / 25) * 100))}%`,
                        height: "100%",
                        background: (Number(activeScores["3sec"]) || 0) === 25 ? "linear-gradient(90deg, #ffd700, #52c41a)" : "linear-gradient(90deg, #00b4d8, #00e5ff)",
                        transition: "width 0.25s ease"
                      }} />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveActiveScore("3sec")}
                      style={{
                        width: "100%",
                        padding: "8px",
                        borderRadius: "8px",
                        background: "rgba(0, 180, 216, 0.25)",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#00e5ff",
                        fontWeight: "700",
                        cursor: "pointer",
                        fontSize: "13px"
                      }}
                    >
                      💾 บันทึก 3 วินาที
                    </button>
                  </div>

                  {/* Category 2: ถาม-ตอบ */}
                  <div style={{ background: "rgba(0, 15, 30, 0.75)", border: "1px solid rgba(0, 229, 255, 0.25)", borderRadius: "14px", padding: "18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <strong style={{ fontSize: "16px", color: "#00e5ff", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span>❓</span> 2. ถาม-ตอบ
                      </strong>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontWeight: "700" }}>
                        {activeScores.qa !== "" ? `${activeScores.qa}/25` : "ยังไม่ใส่"}
                      </span>
                    </div>

                    {/* Quick Award Buttons: Correct (25) or Wrong (0) */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setActiveScores({ ...activeScores, qa: "25" })}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "8px",
                          background: activeScores.qa === "25" ? "linear-gradient(135deg, #237804 0%, #52c41a 100%)" : "rgba(82, 196, 26, 0.15)",
                          border: activeScores.qa === "25" ? "1px solid #73d13d" : "1px solid rgba(82, 196, 26, 0.4)",
                          color: "#ffffff",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: activeScores.qa === "25" ? "0 0 12px rgba(82, 196, 26, 0.5)" : "none"
                        }}
                      >
                        ✅ ถูก 25 เต็ม
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveScores({ ...activeScores, qa: "0" })}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "8px",
                          background: activeScores.qa === "0" ? "linear-gradient(135deg, #a8071a 0%, #ff4d4f 100%)" : "rgba(255, 77, 79, 0.15)",
                          border: activeScores.qa === "0" ? "1px solid #ff7875" : "1px solid rgba(255, 77, 79, 0.4)",
                          color: "#ffffff",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: activeScores.qa === "0" ? "0 0 12px rgba(255, 77, 79, 0.5)" : "none"
                        }}
                      >
                        ❌ ผิด 0 คะแนน
                      </button>
                    </div>

                    <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                      <input
                        type="number"
                        min="0"
                        max="25"
                        value={activeScores.qa}
                        onChange={(e) => setActiveScores({ ...activeScores, qa: e.target.value })}
                        placeholder="คะแนน (0-25)"
                        style={{
                          width: "100%",
                          padding: "8px 10px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1px solid rgba(0, 229, 255, 0.4)",
                          color: "#ffd700",
                          fontSize: "18px",
                          fontWeight: "800",
                          textAlign: "center"
                        }}
                      />
                    </div>

                    {/* Presets */}
                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "12px" }}>
                      {[0, 5, 10, 15, 20, 25].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setActiveScores({ ...activeScores, qa: String(val) })}
                          style={{
                            flex: "1",
                            padding: "4px 6px",
                            fontSize: "12px",
                            borderRadius: "6px",
                            background: activeScores.qa === String(val) ? "rgba(0, 229, 255, 0.3)" : "rgba(255,255,255,0.06)",
                            color: activeScores.qa === String(val) ? "#00e5ff" : "#fff",
                            border: activeScores.qa === String(val) ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.12)",
                            fontWeight: activeScores.qa === String(val) ? "800" : "500",
                            cursor: "pointer"
                          }}
                        >
                          {val}
                        </button>
                      ))}
                    </div>

                    {/* Mini Meter */}
                    <div style={{ width: "100%", height: "5px", background: "rgba(255,255,255,0.08)", borderRadius: "3px", overflow: "hidden", marginBottom: "12px" }}>
                      <div style={{
                        width: `${Math.min(100, Math.max(0, ((Number(activeScores.qa) || 0) / 25) * 100))}%`,
                        height: "100%",
                        background: (Number(activeScores.qa) || 0) === 25 ? "linear-gradient(90deg, #ffd700, #52c41a)" : "linear-gradient(90deg, #00b4d8, #00e5ff)",
                        transition: "width 0.25s ease"
                      }} />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveActiveScore("qa")}
                      style={{
                        width: "100%",
                        padding: "8px",
                        borderRadius: "8px",
                        background: "rgba(0, 180, 216, 0.25)",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#00e5ff",
                        fontWeight: "700",
                        cursor: "pointer",
                        fontSize: "13px"
                      }}
                    >
                      💾 บันทึก ถาม-ตอบ
                    </button>
                  </div>

                  {/* Category 3: จิ๊กซอว์ */}
                  <div style={{ background: "rgba(0, 15, 30, 0.75)", border: "1px solid rgba(0, 229, 255, 0.25)", borderRadius: "14px", padding: "18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <strong style={{ fontSize: "16px", color: "#00e5ff", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span>🧩</span> 3. จิ๊กซอว์
                      </strong>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontWeight: "700" }}>
                        {activeScores.jigsaw !== "" ? `${activeScores.jigsaw}/25` : "ยังไม่ใส่"}
                      </span>
                    </div>

                    {/* Quick Award Buttons */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setActiveScores({ ...activeScores, jigsaw: "25" })}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "8px",
                          background: activeScores.jigsaw === "25" ? "linear-gradient(135deg, #237804 0%, #52c41a 100%)" : "rgba(82, 196, 26, 0.15)",
                          border: activeScores.jigsaw === "25" ? "1px solid #73d13d" : "1px solid rgba(82, 196, 26, 0.4)",
                          color: "#ffffff",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: activeScores.jigsaw === "25" ? "0 0 12px rgba(82, 196, 26, 0.5)" : "none"
                        }}
                      >
                        ✅ ตอบถูก 25 เต็ม
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveScores({ ...activeScores, jigsaw: "0" })}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "8px",
                          background: activeScores.jigsaw === "0" ? "linear-gradient(135deg, #a8071a 0%, #ff4d4f 100%)" : "rgba(255, 77, 79, 0.15)",
                          border: activeScores.jigsaw === "0" ? "1px solid #ff7875" : "1px solid rgba(255, 77, 79, 0.4)",
                          color: "#ffffff",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: activeScores.jigsaw === "0" ? "0 0 12px rgba(255, 77, 79, 0.5)" : "none"
                        }}
                      >
                        ❌ ตอบผิด 0 คะแนน
                      </button>
                    </div>

                    <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                      <input
                        type="number"
                        min="0"
                        max="25"
                        value={activeScores.jigsaw}
                        onChange={(e) => setActiveScores({ ...activeScores, jigsaw: e.target.value })}
                        placeholder="คะแนน (0-25)"
                        style={{
                          width: "100%",
                          padding: "8px 10px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1px solid rgba(0, 229, 255, 0.4)",
                          color: "#ffd700",
                          fontSize: "18px",
                          fontWeight: "800",
                          textAlign: "center"
                        }}
                      />
                    </div>

                    {/* Presets */}
                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "12px" }}>
                      {[0, 5, 10, 15, 20, 25].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setActiveScores({ ...activeScores, jigsaw: String(val) })}
                          style={{
                            flex: "1",
                            padding: "4px 6px",
                            fontSize: "12px",
                            borderRadius: "6px",
                            background: activeScores.jigsaw === String(val) ? "rgba(0, 229, 255, 0.3)" : "rgba(255,255,255,0.06)",
                            color: activeScores.jigsaw === String(val) ? "#00e5ff" : "#fff",
                            border: activeScores.jigsaw === String(val) ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.12)",
                            fontWeight: activeScores.jigsaw === String(val) ? "800" : "500",
                            cursor: "pointer"
                          }}
                        >
                          {val}
                        </button>
                      ))}
                    </div>

                    {/* Mini Meter */}
                    <div style={{ width: "100%", height: "5px", background: "rgba(255,255,255,0.08)", borderRadius: "3px", overflow: "hidden", marginBottom: "12px" }}>
                      <div style={{
                        width: `${Math.min(100, Math.max(0, ((Number(activeScores.jigsaw) || 0) / 25) * 100))}%`,
                        height: "100%",
                        background: (Number(activeScores.jigsaw) || 0) === 25 ? "linear-gradient(90deg, #ffd700, #52c41a)" : "linear-gradient(90deg, #00b4d8, #00e5ff)",
                        transition: "width 0.25s ease"
                      }} />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveActiveScore("jigsaw")}
                      style={{
                        width: "100%",
                        padding: "8px",
                        borderRadius: "8px",
                        background: "rgba(0, 180, 216, 0.25)",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#00e5ff",
                        fontWeight: "700",
                        cursor: "pointer",
                        fontSize: "13px"
                      }}
                    >
                      💾 บันทึก จิ๊กซอว์
                    </button>
                  </div>

                  {/* Category 4: คุณสมบัติ */}
                  <div style={{ background: "rgba(0, 15, 30, 0.75)", border: "1px solid rgba(0, 229, 255, 0.25)", borderRadius: "14px", padding: "18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <strong style={{ fontSize: "16px", color: "#00e5ff", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span>🏷️</span> 4. คุณสมบัติ
                      </strong>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontWeight: "700" }}>
                        {activeScores.attribute !== "" ? `${activeScores.attribute}/25` : "ยังไม่ใส่"}
                      </span>
                    </div>

                    {/* Quick Award Buttons */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setActiveScores({ ...activeScores, attribute: "25" })}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "8px",
                          background: activeScores.attribute === "25" ? "linear-gradient(135deg, #237804 0%, #52c41a 100%)" : "rgba(82, 196, 26, 0.15)",
                          border: activeScores.attribute === "25" ? "1px solid #73d13d" : "1px solid rgba(82, 196, 26, 0.4)",
                          color: "#ffffff",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: activeScores.attribute === "25" ? "0 0 12px rgba(82, 196, 26, 0.5)" : "none"
                        }}
                      >
                        ✅ ตอบถูก 25 เต็ม
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveScores({ ...activeScores, attribute: "0" })}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "8px",
                          background: activeScores.attribute === "0" ? "linear-gradient(135deg, #a8071a 0%, #ff4d4f 100%)" : "rgba(255, 77, 79, 0.15)",
                          border: activeScores.attribute === "0" ? "1px solid #ff7875" : "1px solid rgba(255, 77, 79, 0.4)",
                          color: "#ffffff",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: activeScores.attribute === "0" ? "0 0 12px rgba(255, 77, 79, 0.5)" : "none"
                        }}
                      >
                        ❌ ตอบผิด 0 คะแนน
                      </button>
                    </div>

                    <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                      <input
                        type="number"
                        min="0"
                        max="25"
                        value={activeScores.attribute}
                        onChange={(e) => setActiveScores({ ...activeScores, attribute: e.target.value })}
                        placeholder="คะแนน (0-25)"
                        style={{
                          width: "100%",
                          padding: "8px 10px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1px solid rgba(0, 229, 255, 0.4)",
                          color: "#ffd700",
                          fontSize: "18px",
                          fontWeight: "800",
                          textAlign: "center"
                        }}
                      />
                    </div>

                    {/* Presets */}
                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "12px" }}>
                      {[0, 5, 10, 15, 20, 25].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setActiveScores({ ...activeScores, attribute: String(val) })}
                          style={{
                            flex: "1",
                            padding: "4px 6px",
                            fontSize: "12px",
                            borderRadius: "6px",
                            background: activeScores.attribute === String(val) ? "rgba(0, 229, 255, 0.3)" : "rgba(255,255,255,0.06)",
                            color: activeScores.attribute === String(val) ? "#00e5ff" : "#fff",
                            border: activeScores.attribute === String(val) ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.12)",
                            fontWeight: activeScores.attribute === String(val) ? "800" : "500",
                            cursor: "pointer"
                          }}
                        >
                          {val}
                        </button>
                      ))}
                    </div>

                    {/* Mini Meter */}
                    <div style={{ width: "100%", height: "5px", background: "rgba(255,255,255,0.08)", borderRadius: "3px", overflow: "hidden", marginBottom: "12px" }}>
                      <div style={{
                        width: `${Math.min(100, Math.max(0, ((Number(activeScores.attribute) || 0) / 25) * 100))}%`,
                        height: "100%",
                        background: (Number(activeScores.attribute) || 0) === 25 ? "linear-gradient(90deg, #ffd700, #52c41a)" : "linear-gradient(90deg, #00b4d8, #00e5ff)",
                        transition: "width 0.25s ease"
                      }} />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveActiveScore("attribute")}
                      style={{
                        width: "100%",
                        padding: "8px",
                        borderRadius: "8px",
                        background: "rgba(0, 180, 216, 0.25)",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#00e5ff",
                        fontWeight: "700",
                        cursor: "pointer",
                        fontSize: "13px"
                      }}
                    >
                      💾 บันทึก คุณสมบัติ
                    </button>
                  </div>
                </div>

                {/* Save All Button */}
                <div style={{ textAlign: "center" }}>
                  <button
                    type="button"
                    onClick={() => handleSaveActiveScore(null)}
                    style={{
                      padding: "14px 32px",
                      borderRadius: "10px",
                      background: "linear-gradient(90deg, #22c55e 0%, #16a34a 100%)",
                      color: "#ffffff",
                      fontSize: "16px",
                      fontWeight: "800",
                      border: "none",
                      cursor: "pointer",
                      boxShadow: "0 0 20px rgba(34, 197, 94, 0.4)"
                    }}
                  >
                    💾 บันทึกคะแนนทั้งหมดของ {activeContestant.name} ทันที
                  </button>
                </div>
              </div>
            ) : (
              <div style={{
                textAlign: "center",
                padding: "60px 20px",
                background: "rgba(0, 15, 30, 0.4)",
                borderRadius: "16px",
                border: "1px dashed rgba(255,255,255,0.15)"
              }}>
                <div style={{ fontSize: "40px", marginBottom: "12px" }}>👈</div>
                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "16px" }}>
                  กรุณาเลือกผู้เข้าแข่งขันจากช่องด้านบน แล้วกด <strong>"ยืนยันเลือกคนนี้"</strong> เพื่อเริ่มใส่คะแนน
                </p>
              </div>
            )}
              </>
            )}
          </div>
          );
        })()}

        {/* ========================================================
            TAB 2: CONTESTANTS & PHOTOS
           ======================================================== */}
        {activeTab === "contestants" && (() => {
          const withPhotoCount = contestants.filter((c) => Boolean(c.image)).length;
          const noPhotoCount = contestants.filter((c) => !c.image).length;
          const hasScoreCount = contestants.filter((c) => (c.totalScore ?? 0) > 0).length;

          const filteredContestants = contestants.filter((c) => {
            if (contestantFilter === "withPhoto" && !c.image) return false;
            if (contestantFilter === "noPhoto" && c.image) return false;
            if (contestantFilter === "hasScores" && (!c.totalScore || c.totalScore === 0)) return false;

            if (contestantSearch.trim()) {
              const q = contestantSearch.trim().toLowerCase();
              const matchName = (c.name || "").toLowerCase().includes(q);
              const matchNick = (c.nickname || "").toLowerCase().includes(q);
              const matchTopic = (c.topic || "").toLowerCase().includes(q);
              if (!matchName && !matchNick && !matchTopic) return false;
            }
            return true;
          });

          // เรียงตามอันดับโพลล์ (Poll Rankings)
          filteredContestants.sort((a, b) => getContestantPollRank(a) - getContestantPollRank(b));

          return (
            <div>
              {/* Header & Add Button */}
              {isMaintainer && (
                <div style={{
                  marginBottom: "16px",
                  padding: "12px 18px",
                  borderRadius: "10px",
                  background: "rgba(168, 85, 247, 0.15)",
                  border: "1px solid rgba(168, 85, 247, 0.45)",
                  color: "#e9d5ff",
                  fontSize: "13px",
                  fontWeight: "700",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px"
                }}>
                  <span style={{ fontSize: "18px" }}>🛠️</span>
                  <span><strong>สิทธิ์ Maintainer:</strong> สามารถกรอกคะแนนการแข่งขันและเปลี่ยน URL รูปภาพหรืออัปโหลดรูปได้ (แต่ไม่สามารถเพิ่ม/ลบ หรือแก้ไขชื่อและหัวข้อของผู้เข้าแข่งขันได้)</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
                <div>
                  <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#80d0ff", margin: "0 0 4px 0" }}>
                    👥 รายชื่อผู้เข้าแข่งขันทั้งหมด ({contestants.length} คน — เรียงตามอันดับโพลล์)
                  </h2>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: 0 }}>
                    ผูกรูปโปรไฟล์ อัปเดตข้อมูล และตรวจสอบคะแนนรวมของผู้เข้าแข่งขัน
                  </p>
                </div>
                {!isMaintainer && (
                  <button
                    type="button"
                    onClick={openAddModal}
                    style={{
                      padding: "10px 18px",
                      borderRadius: "8px",
                      background: "linear-gradient(90deg, #00e5ff 0%, #0077b6 100%)",
                      color: "#030812",
                      fontWeight: "800",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "14px",
                      boxShadow: "0 0 15px rgba(0, 229, 255, 0.3)"
                    }}
                  >
                    ➕ เพิ่มผู้เข้าแข่งขันใหม่
                  </button>
                )}
              </div>

              {/* Search & Filter Toolbar */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(0, 229, 255, 0.2)",
                borderRadius: "12px",
                padding: "14px 18px",
                marginBottom: "16px",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px"
              }}>
                {/* Search Bar */}
                <div style={{ position: "relative", flex: "1", minWidth: "240px", maxWidth: "420px" }}>
                  <input
                    type="text"
                    value={contestantSearch}
                    onChange={(e) => setContestantSearch(e.target.value)}
                    placeholder="🔍 ค้นหาชื่อ, ชื่อเล่น หรือหัวข้อ..."
                    style={{
                      width: "100%",
                      padding: "8px 12px 8px 34px",
                      borderRadius: "8px",
                      background: "#050b14",
                      border: "1px solid rgba(0, 229, 255, 0.35)",
                      color: "#ffffff",
                      fontSize: "13px"
                    }}
                  />
                  <span style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", fontSize: "14px", opacity: 0.6 }}>
                    🔍
                  </span>
                  {contestantSearch && (
                    <button
                      type="button"
                      onClick={() => setContestantSearch("")}
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "transparent",
                        border: "none",
                        color: "rgba(255,255,255,0.6)",
                        cursor: "pointer",
                        fontSize: "14px"
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Filter Chips */}
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {[
                    { key: "all", label: `ทั้งหมด (${contestants.length})` },
                    { key: "withPhoto", label: `📷 มีรูปแล้ว (${withPhotoCount})` },
                    { key: "noPhoto", label: `👤 ยังไม่มีรูป (${noPhotoCount})` },
                    { key: "hasScores", label: `🏆 มีคะแนน (${hasScoreCount})` },
                  ].map((chip) => {
                    const active = contestantFilter === chip.key;
                    return (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => setContestantFilter(chip.key)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: active ? "800" : "600",
                          background: active ? "linear-gradient(90deg, #00e5ff 0%, #0077b6 100%)" : "rgba(255,255,255,0.06)",
                          color: active ? "#030812" : "rgba(255,255,255,0.75)",
                          border: active ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.12)",
                          cursor: "pointer",
                          transition: "all 0.15s ease"
                        }}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contestants Table */}
              <div style={{ overflowX: "auto", background: "rgba(0, 15, 30, 0.8)", borderRadius: "12px", border: "1px solid rgba(0, 229, 255, 0.25)" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "14px" }}>
                  <thead>
                    <tr style={{ background: "rgba(0, 229, 255, 0.12)", borderBottom: "1px solid rgba(0, 229, 255, 0.3)" }}>
                      <th style={{ padding: "12px 14px", width: "95px", textAlign: "center", color: "#ffd700" }}>อันดับโพลล์</th>
                      <th style={{ padding: "12px 14px", width: "60px", textAlign: "center" }}>รูป</th>
                      <th style={{ padding: "12px 14px" }}>ชื่อจริง-นามสกุล</th>
                      <th style={{ padding: "12px 14px" }}>ชื่อเล่น</th>
                      <th style={{ padding: "12px 14px" }}>หัวข้อ</th>
                      <th style={{ padding: "12px 14px", textAlign: "center", width: "60px" }}>3วิ</th>
                      <th style={{ padding: "12px 14px", textAlign: "center", width: "60px" }}>ถาม</th>
                      <th style={{ padding: "12px 14px", textAlign: "center", width: "60px" }}>จิ๊ก</th>
                      <th style={{ padding: "12px 14px", textAlign: "center", width: "60px" }}>คุณ</th>
                      <th style={{ padding: "12px 14px", textAlign: "center", width: "80px" }}>รวม</th>
                      <th style={{ padding: "12px 14px", textAlign: "center", width: "140px" }}>จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContestants.map((c) => (
                      <tr key={c.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", transition: "background 0.15s ease" }}>
                        <td style={{ padding: "10px", textAlign: "center" }}>
                          {(() => {
                            const pRank = getContestantPollRank(c);
                            if (pRank === 999) return <span style={{ color: "rgba(255,255,255,0.3)" }}>-</span>;
                            const isTop5 = pRank <= 5;
                            return (
                              <span style={{
                                display: "inline-block",
                                padding: "3px 8px",
                                borderRadius: "6px",
                                fontWeight: "800",
                                fontSize: "12px",
                                background: isTop5 ? "rgba(255, 215, 0, 0.2)" : "rgba(0, 229, 255, 0.12)",
                                color: isTop5 ? "#ffd700" : "#67e8f9",
                                border: isTop5 ? "1px solid #ffd700" : "1px solid rgba(0, 229, 255, 0.3)"
                              }}>
                                #{pRank}
                              </span>
                            );
                          })()}
                        </td>
                        <td style={{ padding: "10px", textAlign: "center" }}>
                          <div
                            onClick={() => openEditModal(c)}
                            title="คลิกเพื่อผูกรูปหรือแก้ไข"
                            style={{
                              width: "40px",
                              height: "40px",
                              borderRadius: "50%",
                              overflow: "hidden",
                              background: "rgba(0, 229, 255, 0.1)",
                              border: c.image ? "2px solid #52c41a" : "1px dashed rgba(255, 77, 79, 0.6)",
                              margin: "0 auto",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer"
                            }}
                          >
                            {c.image ? (
                              <img src={c.image} alt={c.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              <span style={{ fontSize: "16px" }} title="ยังไม่มีรูป">👤</span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px", fontWeight: "700" }}>
                          {c.name}
                          {c.waitingNextMatch && (
                            <span style={{
                              marginLeft: "6px",
                              fontSize: "11px",
                              padding: "2px 6px",
                              borderRadius: "4px",
                              background: "rgba(99, 102, 241, 0.25)",
                              border: "1px solid #818cf8",
                              color: "#c7d2fe",
                              fontWeight: "600"
                            }}>
                              รอลุ้นผล
                            </span>
                          )}
                        </td>
                        <td style={{ padding: "12px 14px", color: "var(--gold-light, #ffd700)" }}>{c.nickname || "-"}</td>
                        <td style={{ padding: "12px 14px", color: "rgba(255,255,255,0.85)" }}>{c.topic}</td>
                        <td style={{ padding: "12px 14px", textAlign: "center", fontFamily: "monospace" }}>{c.scores?.["3sec"] ?? "-"}</td>
                        <td style={{ padding: "12px 14px", textAlign: "center", fontFamily: "monospace" }}>{c.scores?.qa ?? "-"}</td>
                        <td style={{ padding: "12px 14px", textAlign: "center", fontFamily: "monospace" }}>{c.scores?.jigsaw ?? "-"}</td>
                        <td style={{ padding: "12px 14px", textAlign: "center", fontFamily: "monospace" }}>{c.scores?.attribute ?? "-"}</td>
                        <td style={{ padding: "12px 14px", textAlign: "center", fontWeight: "800", color: "#ffd700", fontFamily: "monospace" }}>
                          {c.totalScore ?? 0}
                        </td>
                        <td style={{ padding: "12px 14px", textAlign: "center" }}>
                          <div style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
                            <button
                              type="button"
                              onClick={() => handleToggleWaitingNextMatch(c)}
                              style={{
                                padding: "4px 8px",
                                borderRadius: "6px",
                                background: c.waitingNextMatch ? "rgba(99, 102, 241, 0.25)" : "rgba(255, 255, 255, 0.06)",
                                border: c.waitingNextMatch ? "1px solid #818cf8" : "1px solid rgba(255, 255, 255, 0.2)",
                                color: c.waitingNextMatch ? "#c7d2fe" : "rgba(255, 255, 255, 0.75)",
                                fontSize: "12px",
                                cursor: "pointer",
                                whiteSpace: "nowrap"
                              }}
                              title={c.waitingNextMatch ? "นำออกจากตารางคะแนน" : "เพิ่มช่องในตารางคะแนน (รอลุ้นผลวันถัดไป)"}
                            >
                              {c.waitingNextMatch ? "📋 อยู่ในตาราง" : "➕ เพิ่มช่อง"}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(c)}
                              style={{
                                padding: "4px 8px",
                                borderRadius: "6px",
                                background: isMaintainer ? "rgba(168, 85, 247, 0.2)" : "rgba(0, 180, 216, 0.2)",
                                border: isMaintainer ? "1px solid rgba(168, 85, 247, 0.5)" : "1px solid rgba(0, 229, 255, 0.4)",
                                color: isMaintainer ? "#e9d5ff" : "#00e5ff",
                                fontSize: "12px",
                                fontWeight: isMaintainer ? "700" : "500",
                                cursor: "pointer"
                              }}
                              title={isMaintainer ? "กรอกคะแนน / เปลี่ยนรูปภาพผู้เข้าแข่งขัน" : "แก้ไขข้อมูล / ผูกรูป"}
                            >
                              {isMaintainer ? "📝 กรอกคะแนน / รูป" : "✏️ แก้ไข"}
                            </button>
                            {!isMaintainer && (
                              <button
                                type="button"
                                onClick={() => handleDeleteContestant(c.id, c.name)}
                                style={{
                                  padding: "4px 8px",
                                  borderRadius: "6px",
                                  background: "rgba(255, 77, 79, 0.15)",
                                  border: "1px solid rgba(255, 77, 79, 0.4)",
                                  color: "#ff7875",
                                  fontSize: "12px",
                                  cursor: "pointer"
                                }}
                                title="ลบผู้เข้าแข่งขัน"
                              >
                                🗑️ ลบ
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredContestants.length === 0 && (
                      <tr>
                        <td colSpan={11} style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.4)" }}>
                          {contestants.length === 0
                            ? "ยังไม่มีรายชื่อผู้เข้าแข่งขันในระบบ"
                            : "ไม่พบรายชื่อผู้เข้าแข่งขันที่ตรงตามเงื่อนไขการค้นหา/ฟิลเตอร์"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* ========================================================
            TAB: APPLICATIONS (AUDITION CANDIDATES PLACEHOLDER)
           ======================================================== */}
        {activeTab === "applications" && (
          <div>
            {isMaintainer ? (
              <div
                style={{
                  background: "linear-gradient(145deg, rgba(30, 20, 50, 0.9) 0%, rgba(15, 10, 30, 0.95) 100%)",
                  border: "1.5px solid rgba(168, 85, 247, 0.4)",
                  borderRadius: "16px",
                  padding: "48px 24px",
                  textAlign: "center",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                }}
              >
                <div style={{ fontSize: "56px", marginBottom: "16px" }}>🔒</div>
                <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#e9d5ff", marginBottom: "8px" }}>
                  สิทธิ์การเข้าถึงถูกจำกัด (Restricted Access)
                </h3>
                <p style={{ fontSize: "14px", color: "rgba(255, 255, 255, 0.7)", maxWidth: "540px", margin: "0 auto 16px auto", lineHeight: "1.6" }}>
                  หน้าฟอร์มรับสมัครและข้อมูลใบสมัครของผู้เข้าแข่งขัน สามารถเข้าถึงได้เฉพาะ <strong>Admin</strong> หรือ <strong>Main Admin</strong> ของฝั่งนี้เท่านั้น
                  <br />
                  <span style={{ color: "#c084fc", fontSize: "13px" }}>บทบาท Maintainer ไม่มีสิทธิ์เปิดดูข้อมูลส่วนตัวหรือใบสมัครของผู้เข้าแข่งขัน</span>
                </p>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 16px", borderRadius: "20px", background: "rgba(168, 85, 247, 0.15)", border: "1px solid rgba(168, 85, 247, 0.4)", color: "#e9d5ff", fontSize: "12px", fontWeight: "700" }}>
                  🛠️ สถานะบัญชีของคุณ: Maintainer (ผู้ดูแลข้อมูลการแข่งขัน)
                </div>
              </div>
            ) : (
              <div>
                {/* Header & Controls */}
                <div
                  style={{
                    background: "linear-gradient(145deg, rgba(16, 28, 54, 0.9) 0%, rgba(8, 16, 32, 0.95) 100%)",
                    border: "1px solid rgba(168, 85, 247, 0.3)",
                    borderRadius: "16px",
                    padding: "24px",
                    marginBottom: "20px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "16px" }}>
                    <div>
                      <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#c084fc", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>📝</span> ระบบจัดการใบสมัครผู้เข้าแข่งขัน (Audition Applications 2026)
                      </h2>
                      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: "1.6" }}>
                        ตรวจสอบใบสมัคร ประวัติ และสถานะการพิจารณาคัดเลือกผู้เข้าแข่งขันรอบ Audition ของรายการแฟนพันธุ์แท้แห่งปี 2026<br />
                        <span style={{ color: "#86efac", fontSize: "12px" }}>🔒 เฉพาะระดับ Admin และ Main Admin เท่านั้นที่สามารถเข้าถึงข้อมูลส่วนตัวของผู้สมัครได้</span>
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                      <Link
                        href="/register"
                        target="_blank"
                        style={{
                          padding: "9px 16px",
                          borderRadius: "8px",
                          background: "linear-gradient(135deg, #ffd700 0%, #ff8800 100%)",
                          color: "#030812",
                          fontSize: "13px",
                          fontWeight: "800",
                          textDecoration: "none",
                        }}
                      >
                        📝 เปิดหน้าฟอร์มรับสมัคร (/register)
                      </Link>
                      <button
                        type="button"
                        onClick={handleExportApplicationsCsv}
                        style={{
                          padding: "9px 16px",
                          borderRadius: "8px",
                          background: "rgba(168, 85, 247, 0.15)",
                          border: "1px solid rgba(168, 85, 247, 0.5)",
                          color: "#c084fc",
                          fontSize: "13px",
                          fontWeight: "700",
                          cursor: "pointer",
                        }}
                      >
                        📥 ส่งออก CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => loadApplications(token)}
                        disabled={loadingApps}
                        style={{
                          padding: "9px 16px",
                          borderRadius: "8px",
                          background: "rgba(0, 229, 255, 0.15)",
                          border: "1px solid rgba(0, 229, 255, 0.5)",
                          color: "#00e5ff",
                          fontSize: "13px",
                          fontWeight: "700",
                          cursor: "pointer",
                        }}
                      >
                        {loadingApps ? "⏳ กำลังโหลด..." : "🔄 รีเฟรชข้อมูล"}
                      </button>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
                    <input
                      type="text"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      placeholder="🔍 ค้นหาชื่อผู้สมัคร, หัวข้อแฟนพันธุ์แท้, Facebook, Instagram..."
                      style={{
                        flex: 1,
                        minWidth: "240px",
                        padding: "9px 14px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(168, 85, 247, 0.3)",
                        color: "#fff",
                        fontSize: "13px",
                      }}
                    />
                    <select
                      value={appStatusFilter}
                      onChange={(e) => setAppStatusFilter(e.target.value)}
                      style={{
                        padding: "9px 14px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(168, 85, 247, 0.3)",
                        color: "#e9d5ff",
                        fontSize: "13px",
                        fontWeight: "700",
                        cursor: "pointer",
                      }}
                    >
                      <option value="all">สถานะทั้งหมด</option>
                      <option value="passed">✅ ผ่านรอบสัมภาษณ์</option>
                      <option value="pending">⏳ รอพิจารณา</option>
                      <option value="rejected">❌ ไม่ผ่าน</option>
                    </select>
                  </div>
                </div>

                {/* Main Admin: Registration Form Header Settings */}
                {(user?.isMainAdmin || user?.username === "admin") && (
                  <div
                    style={{
                      background: "rgba(10, 20, 38, 0.9)",
                      border: "1px solid rgba(255, 215, 0, 0.35)",
                      borderRadius: "14px",
                      padding: "16px 20px",
                      marginBottom: "18px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                      <div style={{ fontSize: "14px", fontWeight: "800", color: "#ffd700" }}>
                        ⚙️ ตั้งค่าข้อความหัวข้อหน้าแบบฟอร์มรับสมัคร (/register) — เฉพาะ Main Admin
                      </div>
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700", color: registrationOpen ? "#4ade80" : "#fca5a5", cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={registrationOpen}
                          onChange={(e) => setRegistrationOpen(e.target.checked)}
                        />
                        <span>{registrationOpen ? "🟢 เปิดรับสมัครอยู่" : "🔴 ปิดรับสมัคร"}</span>
                      </label>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px", marginBottom: "10px" }}>
                      <div>
                        <div style={{ fontSize: "11.5px", color: "rgba(255,255,255,0.65)", marginBottom: "4px" }}>ป้ายด้านบน (Badge)</div>
                        <input
                          type="text"
                          value={registerBadge}
                          onChange={(e) => setRegisterBadge(e.target.value)}
                          placeholder="AUDITION APPLICATION 2026"
                          style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", background: "#050b14", border: "1px solid rgba(255,215,0,0.3)", color: "#ffd700", fontSize: "13px", fontWeight: "700" }}
                        />
                      </div>
                      <div>
                        <div style={{ fontSize: "11.5px", color: "rgba(255,255,255,0.65)", marginBottom: "4px" }}>หัวข้อหลัก (Title)</div>
                        <input
                          type="text"
                          value={registerTitle}
                          onChange={(e) => setRegisterTitle(e.target.value)}
                          placeholder="รับสมัครผู้เข้าแข่งขันแฟนพันธุ์แท้ 2026"
                          style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", background: "#050b14", border: "1px solid rgba(0,229,255,0.3)", color: "#ffffff", fontSize: "13px", fontWeight: "700" }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "flex-end" }}>
                      <div style={{ flex: 1, minWidth: "240px" }}>
                        <div style={{ fontSize: "11.5px", color: "rgba(255,255,255,0.65)", marginBottom: "4px" }}>คำอธิบายใต้หัวข้อ (Subtitle)</div>
                        <input
                          type="text"
                          value={registerSubtitle}
                          onChange={(e) => setRegisterSubtitle(e.target.value)}
                          placeholder="กรอกข้อมูลและเล่าความหลงใหลในเรื่องราวที่คุณรักให้ทีมงานรู้จัก"
                          style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", background: "#050b14", border: "1px solid rgba(0,229,255,0.3)", color: "#e2e8f0", fontSize: "13px" }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveRegisterConfig}
                        disabled={savingRegisterConfig}
                        style={{
                          padding: "9px 18px",
                          borderRadius: "8px",
                          background: "linear-gradient(135deg, #ffd700 0%, #ff8800 100%)",
                          border: "none",
                          color: "#030812",
                          fontSize: "13px",
                          fontWeight: "800",
                          cursor: "pointer",
                        }}
                      >
                        {savingRegisterConfig ? "⏳ กำลังบันทึก..." : "💾 บันทึกการตั้งค่าฟอร์ม"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Applications Table */}
                <div style={{ background: "rgba(10, 20, 38, 0.95)", border: "1px solid rgba(168, 85, 247, 0.25)", borderRadius: "14px", overflow: "hidden" }}>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                      <thead>
                        <tr style={{ background: "rgba(168, 85, 247, 0.15)", borderBottom: "1px solid rgba(168, 85, 247, 0.3)" }}>
                          <th style={{ padding: "12px 14px", textAlign: "left", color: "#c084fc", width: "120px" }}>รหัสใบสมัคร</th>
                          <th style={{ padding: "12px 14px", textAlign: "left", color: "#ffffff" }}>ชื่อผู้สมัคร</th>
                          <th style={{ padding: "12px 14px", textAlign: "left", color: "#ffd700" }}>หัวข้อแฟนพันธุ์แท้</th>
                          <th style={{ padding: "12px 14px", textAlign: "left", color: "#80d0ff" }}>Social ติดต่อ</th>
                          <th style={{ padding: "12px 14px", textAlign: "center", color: "#e9d5ff", width: "110px" }}>วันที่ส่ง</th>
                          <th style={{ padding: "12px 14px", textAlign: "center", color: "#34d399", minWidth: "180px" }}>🗳️ ผลโหวตกรรมการ</th>
                          <th style={{ padding: "12px 14px", textAlign: "center", color: "#ffffff", width: "140px" }}>สถานะ</th>
                          <th style={{ padding: "12px 14px", textAlign: "left", color: "rgba(255,255,255,0.7)" }}>บันทึกเพิ่มเติม</th>
                          <th style={{ padding: "12px 14px", textAlign: "center", width: "100px" }}>จัดการ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications
                          .filter((app) => {
                            if (appStatusFilter !== "all" && app.status !== appStatusFilter) return false;
                            if (appSearch.trim()) {
                              const q = appSearch.toLowerCase().trim();
                              return (
                                String(app.fullName || app.name || "").toLowerCase().includes(q) ||
                                String(app.nickname || "").toLowerCase().includes(q) ||
                                String(app.topic || "").toLowerCase().includes(q) ||
                                String(app.facebook || "").toLowerCase().includes(q) ||
                                String(app.instagram || "").toLowerCase().includes(q) ||
                                String(app.lineId || "").toLowerCase().includes(q)
                              );
                            }
                            return true;
                          })
                          .map((app, idx) => (
                            <tr
                              key={app.id}
                              style={{
                                borderBottom: "1px solid rgba(255,255,255,0.06)",
                                background: idx % 2 === 0 ? "rgba(0,0,0,0.15)" : "transparent",
                              }}
                            >
                              <td style={{ padding: "12px 14px", color: "rgba(255,255,255,0.6)", fontFamily: "monospace" }}>{app.id}</td>
                              <td style={{ padding: "12px 14px" }}>
                                <div style={{ fontWeight: "700", color: "#ffffff" }}>{app.fullName || app.name}</div>
                                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.55)" }}>
                                  {app.occupation || "-"} • เกิด: {app.birthMonthDay || "-"}/{app.birthYear || "-"}
                                </div>
                              </td>
                              <td style={{ padding: "12px 14px", fontWeight: "700", color: "#ffd700" }}>{app.topic}</td>
                              <td style={{ padding: "12px 14px" }}>
                                <div style={{ color: "#80d0ff", fontSize: "12px", maxWidth: "220px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                  FB: {app.facebook || "-"}
                                </div>
                                <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "11px" }}>
                                  IG: {app.instagram || "-"} {app.lineId ? `• Line: ${app.lineId}` : ""}
                                </div>
                              </td>
                              <td style={{ padding: "12px 14px", textAlign: "center", color: "rgba(255,255,255,0.7)", fontSize: "12px" }}>{app.date}</td>
                              <td style={{ padding: "10px 12px", textAlign: "center" }}>
                                {(() => {
                                  const voteList = Object.values(app.votes || {});
                                  const passCount = voteList.filter((v) => v.decision === "pass").length;
                                  const failCount = voteList.filter((v) => v.decision === "fail").length;
                                  const undCount = voteList.filter((v) => v.decision === "undecided").length;
                                  const myDecision = user?.username ? app.votes?.[user.username]?.decision : null;

                                  return (
                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                                      <div style={{ display: "flex", gap: "8px", fontSize: "12px", fontWeight: "800" }}>
                                        <span style={{ color: "#4ade80" }}>✅ {passCount}</span>
                                        <span style={{ color: "#f87171" }}>❌ {failCount}</span>
                                        <span style={{ color: "#facc15" }}>🤔 {undCount}</span>
                                      </div>
                                      {canVoteApplications && (
                                        <div style={{ display: "flex", gap: "4px" }}>
                                          {[
                                            { key: "pass", icon: "✅", label: "ผ่าน", activeBg: "rgba(34,197,94,0.3)", border: "#4ade80" },
                                            { key: "fail", icon: "❌", label: "ไม่ผ่าน", activeBg: "rgba(239,68,68,0.3)", border: "#f87171" },
                                            { key: "undecided", icon: "🤔", label: "ยังไม่ตัดสินใจ", activeBg: "rgba(234,179,8,0.3)", border: "#facc15" },
                                          ].map((btn) => (
                                            <button
                                              key={btn.key}
                                              type="button"
                                              disabled={savingApp}
                                              onClick={() => handleCastApplicationVote(app.id, btn.key)}
                                              title={`โหวต: ${btn.label}`}
                                              style={{
                                                padding: "3px 7px",
                                                borderRadius: "6px",
                                                fontSize: "12px",
                                                cursor: "pointer",
                                                background: myDecision === btn.key ? btn.activeBg : "rgba(255,255,255,0.05)",
                                                border: myDecision === btn.key ? `1.5px solid ${btn.border}` : "1px solid rgba(255,255,255,0.15)",
                                              }}
                                            >
                                              {btn.icon}
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}
                              </td>
                              <td style={{ padding: "12px 14px", textAlign: "center" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "4px 10px",
                                    borderRadius: "12px",
                                    fontSize: "11px",
                                    fontWeight: "800",
                                    background:
                                      app.status === "passed"
                                        ? "rgba(34, 197, 94, 0.2)"
                                        : app.status === "rejected"
                                        ? "rgba(239, 68, 68, 0.2)"
                                        : "rgba(234, 179, 8, 0.2)",
                                    border:
                                      app.status === "passed"
                                        ? "1px solid #4ade80"
                                        : app.status === "rejected"
                                        ? "1px solid #f87171"
                                        : "1px solid #facc15",
                                    color:
                                      app.status === "passed"
                                        ? "#86efac"
                                        : app.status === "rejected"
                                        ? "#fca5a5"
                                        : "#fde047",
                                  }}
                                >
                                  {app.status === "passed" ? "✅ ผ่านสัมภาษณ์" : app.status === "rejected" ? "❌ ไม่ผ่าน" : "⏳ รอพิจารณา"}
                                </span>
                              </td>
                              <td style={{ padding: "12px 14px", color: "rgba(255,255,255,0.65)", fontSize: "12px" }}>{app.notes || "-"}</td>
                              <td style={{ padding: "12px 14px", textAlign: "center" }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedApp(app);
                                    setAppStatusInput(app.status || "pending");
                                    setAppNotesInput(app.notes || "");
                                  }}
                                  style={{
                                    padding: "5px 10px",
                                    borderRadius: "6px",
                                    background: "rgba(168, 85, 247, 0.2)",
                                    border: "1px solid rgba(168, 85, 247, 0.5)",
                                    color: "#e9d5ff",
                                    fontSize: "11px",
                                    fontWeight: "700",
                                    cursor: "pointer",
                                  }}
                                >
                                  ดูข้อมูล
                                </button>
                              </td>
                            </tr>
                          ))}
                        {applications.length === 0 && (
                          <tr>
                            <td colSpan={9} style={{ padding: "36px", textAlign: "center", color: "rgba(255,255,255,0.5)" }}>
                              {loadingApps ? "⏳ กำลังโหลดข้อมูลใบสมัคร..." : "ยังไม่มีใบสมัครเข้ามาในระบบ"}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div style={{ padding: "12px 18px", borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: "12px", color: "rgba(255,255,255,0.5)", display: "flex", justifyContent: "space-between" }}>
                    <span>แสดง {applications.length} รายการ (เชื่อมต่อฐานข้อมูลจริง /api/applications)</span>
                    <span>ฟอร์มรับสมัคร: /register</span>
                  </div>
                </div>

                {/* Application Detail Modal */}
                {selectedApp && (
                  <div
                    onClick={() => setSelectedApp(null)}
                    style={{
                      position: "fixed",
                      inset: 0,
                      zIndex: 9999,
                      background: "rgba(0, 0, 0, 0.78)",
                      backdropFilter: "blur(6px)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "20px",
                    }}
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        width: "100%",
                        maxWidth: "780px",
                        maxHeight: "88vh",
                        overflowY: "auto",
                        background: "#071022",
                        border: "1.5px solid rgba(168, 85, 247, 0.55)",
                        borderRadius: "16px",
                        padding: "24px",
                        color: "#ffffff",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "18px", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "14px" }}>
                        <div>
                          <div style={{ fontSize: "12px", color: "#c084fc", fontFamily: "monospace", fontWeight: "700" }}>{selectedApp.id} • ส่งเมื่อ {selectedApp.date}</div>
                          <h3 style={{ margin: "4px 0 2px 0", fontSize: "20px", fontWeight: "900", color: "#ffffff" }}>{selectedApp.fullName || selectedApp.name}</h3>
                          <div style={{ fontSize: "14px", color: "#ffd700", fontWeight: "700" }}>หัวข้อ: {selectedApp.topic}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedApp(null)}
                          style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: "32px", height: "32px", color: "#fff", cursor: "pointer" }}
                        >
                          ✕
                        </button>
                      </div>

                      <div style={{ display: "grid", gap: "12px", fontSize: "13.5px", lineHeight: "1.6" }}>
                        <div style={{ background: "rgba(255,255,255,0.03)", padding: "12px 14px", borderRadius: "10px" }}>
                          <strong style={{ color: "#00e5ff" }}>1. ข้อมูลส่วนตัว:</strong> เกิด {selectedApp.birthMonthDay || "-"} / ปี {selectedApp.birthYear || "-"} • อาชีพ: {selectedApp.occupation || "-"}
                        </div>
                        <div style={{ background: "rgba(255,255,255,0.03)", padding: "12px 14px", borderRadius: "10px" }}>
                          <strong style={{ color: "#38bdf8" }}>2. Social ติดต่อ:</strong><br />
                          Facebook: {selectedApp.facebook || "-"}<br />
                          Fanpage: {selectedApp.fanpage || "-"} • Line ID: {selectedApp.lineId || "-"} • Instagram: {selectedApp.instagram || "-"}<br />
                          กลุ่ม/ชุมชน: {selectedApp.communities || "-"}
                        </div>
                        <div style={{ background: "rgba(255,255,255,0.03)", padding: "12px 14px", borderRadius: "10px", whiteSpace: "pre-line" }}>
                          <strong style={{ color: "#ffd700" }}>3. ข้อมูลหัวข้อที่สมัคร:</strong><br />
                          <strong>• ความคลั่งไคล้/วีรกรรม:</strong> {selectedApp.passionStory || "-"}<br />
                          <strong>• บุคคล/เรื่องราวที่ชอบ (2-3 อย่าง):</strong> {selectedApp.favoriteStories || "-"}<br />
                          <strong>• แหล่งอ้างอิง:</strong> {selectedApp.references || "-"}<br />
                          <strong>• ของสะสม:</strong> {selectedApp.collections || "-"}<br />
                          <strong>• ข้อมูลลับที่คนอื่นไม่รู้:</strong> {selectedApp.secretTrivia || "-"}<br />
                          <strong>• ความใฝ่ฝันสูงสุด:</strong> {selectedApp.ultimateDream || "-"}<br />
                          <strong>• เหตุผลที่ทีมงานต้องเลือก:</strong> {selectedApp.whyChooseMe || "-"}
                        </div>
                        <div style={{ background: "rgba(255,255,255,0.03)", padding: "12px 14px", borderRadius: "10px", whiteSpace: "pre-line" }}>
                          <strong style={{ color: "#c084fc" }}>4-5. ข้อมูลอื่นๆ & ประวัติรายการ:</strong><br />
                          <strong>• ความสามารถพิเศษ:</strong> {selectedApp.talents || "-"}<br />
                          <strong>• งานอดิเรก:</strong> {selectedApp.hobbies || "-"}<br />
                          <strong>• บอกทีมงานเพิ่มเติม:</strong> {selectedApp.additionalNotes || "-"}<br />
                          <strong>• เคยออกรายการแฟนพันธุ์แท้ (Workpoint):</strong> {selectedApp.joinedRealShow || "-"} {selectedApp.previousWorkpointTopicYear ? `(${selectedApp.previousWorkpointTopicYear})` : ""}<br />
                          <strong>• ตัวอย่างคำถามที่ออกเอง:</strong> {selectedApp.sampleQuestions || "-"}
                        </div>
                      </div>

                      {/* Committee Vote Section */}
                      {(() => {
                        const voteList = Object.values(selectedApp.votes || {});
                        const passCount = voteList.filter((v) => v.decision === "pass").length;
                        const failCount = voteList.filter((v) => v.decision === "fail").length;
                        const undCount = voteList.filter((v) => v.decision === "undecided").length;
                        const myDecision = user?.username ? selectedApp.votes?.[user.username]?.decision : null;

                        return (
                          <div style={{ marginTop: "16px", padding: "14px", borderRadius: "12px", background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(52, 211, 153, 0.3)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
                              <strong style={{ color: "#6ee7b7", fontSize: "14px" }}>🗳️ การตัดสินใจของกรรมการ (Committee Vote)</strong>
                              <div style={{ display: "flex", gap: "12px", fontSize: "13px", fontWeight: "800" }}>
                                <span style={{ color: "#4ade80" }}>✅ ผ่าน: {passCount}</span>
                                <span style={{ color: "#f87171" }}>❌ ไม่ผ่าน: {failCount}</span>
                                <span style={{ color: "#facc15" }}>🤔 ยังไม่ตัดสินใจ: {undCount}</span>
                              </div>
                            </div>

                            {canVoteApplications ? (
                              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
                                {[
                                  { key: "pass", label: "✅ ผ่าน", color: "#86efac", bg: "rgba(34, 197, 94, 0.25)", border: "#4ade80" },
                                  { key: "fail", label: "❌ ไม่ผ่าน", color: "#fca5a5", bg: "rgba(239, 68, 68, 0.25)", border: "#f87171" },
                                  { key: "undecided", label: "🤔 ยังไม่ตัดสินใจ", color: "#fde047", bg: "rgba(234, 179, 8, 0.25)", border: "#facc15" },
                                ].map((btn) => (
                                  <button
                                    key={btn.key}
                                    type="button"
                                    disabled={savingApp}
                                    onClick={() => handleCastApplicationVote(selectedApp.id, btn.key)}
                                    style={{
                                      flex: 1,
                                      minWidth: "130px",
                                      padding: "9px 14px",
                                      borderRadius: "8px",
                                      fontSize: "13px",
                                      fontWeight: "800",
                                      cursor: "pointer",
                                      background: myDecision === btn.key ? btn.bg : "rgba(255,255,255,0.05)",
                                      border: myDecision === btn.key ? `1.5px solid ${btn.border}` : "1px solid rgba(255,255,255,0.18)",
                                      color: myDecision === btn.key ? btn.color : "#e2e8f0",
                                    }}
                                  >
                                    {btn.label} {myDecision === btn.key ? "(ที่เลือก)" : ""}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <div style={{ fontSize: "12px", color: "#fca5a5", marginBottom: "10px" }}>
                                🔒 เฉพาะผู้ที่มีสิทธิ์ตัดสินใจ (Vote) เท่านั้นที่สามารถกดโหวตได้ (Main Admin สามารถเพิ่มสิทธิ์ได้ที่แท็บ จัดการผู้ใช้)
                              </div>
                            )}

                            {voteList.length > 0 && (
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                {voteList.map((v) => (
                                  <span
                                    key={v.username}
                                    style={{
                                      padding: "4px 10px",
                                      borderRadius: "20px",
                                      fontSize: "11.5px",
                                      fontWeight: "700",
                                      background: "rgba(0,0,0,0.35)",
                                      border: "1px solid rgba(255,255,255,0.14)",
                                      color: v.decision === "pass" ? "#86efac" : v.decision === "fail" ? "#fca5a5" : "#fde047",
                                    }}
                                  >
                                    {v.decision === "pass" ? "✅" : v.decision === "fail" ? "❌" : "🤔"} {v.name || v.username}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      <div style={{ marginTop: "18px", paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,0.12)", display: "grid", gap: "10px" }}>
                        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
                          <label style={{ fontSize: "13px", fontWeight: "700" }}>สถานะ:</label>
                          <select
                            value={appStatusInput}
                            onChange={(e) => setAppStatusInput(e.target.value)}
                            style={{ padding: "8px 12px", borderRadius: "8px", background: "#030814", border: "1px solid rgba(168,85,247,0.45)", color: "#fff", fontSize: "13px" }}
                          >
                            <option value="pending">⏳ รอพิจารณา</option>
                            <option value="passed">✅ ผ่านรอบสัมภาษณ์</option>
                            <option value="rejected">❌ ไม่ผ่าน</option>
                          </select>
                        </div>
                        <textarea
                          value={appNotesInput}
                          onChange={(e) => setAppNotesInput(e.target.value)}
                          placeholder="บันทึกเพิ่มเติมของทีมงาน..."
                          style={{ width: "100%", minHeight: "70px", padding: "10px", borderRadius: "8px", background: "#030814", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", fontSize: "13px" }}
                        />
                        <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
                          <button
                            type="button"
                            onClick={() => handleDeleteApplication(selectedApp.id)}
                            style={{ padding: "9px 16px", borderRadius: "8px", background: "rgba(239, 68, 68, 0.2)", border: "1px solid #ef4444", color: "#fca5a5", fontWeight: "700", cursor: "pointer" }}
                          >
                            🗑️ ลบใบสมัคร
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveApplicationReview}
                            disabled={savingApp}
                            style={{ padding: "9px 22px", borderRadius: "8px", background: "linear-gradient(135deg, #c084fc 0%, #9333ea 100%)", border: "none", color: "#fff", fontWeight: "800", cursor: "pointer" }}
                          >
                            {savingApp ? "⏳ กำลังบันทึก..." : "💾 บันทึกผลการพิจารณา"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 3: POLL RANKINGS & VOTING MANAGEMENT
           ======================================================== */}
        {activeTab === "poll" && (
          isMaintainer ? (
            <div
              style={{
                background: "linear-gradient(145deg, rgba(30, 20, 50, 0.9) 0%, rgba(15, 10, 30, 0.95) 100%)",
                border: "1.5px solid rgba(255, 77, 79, 0.4)",
                borderRadius: "16px",
                padding: "48px 24px",
                textAlign: "center",
                boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ fontSize: "56px", marginBottom: "16px" }}>🔒</div>
              <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#fca5a5", marginBottom: "8px" }}>
                สิทธิ์การเข้าถึงถูกจำกัด (Restricted Access)
              </h3>
              <p style={{ fontSize: "14px", color: "rgba(255, 255, 255, 0.7)", maxWidth: "540px", margin: "0 auto 16px auto", lineHeight: "1.6" }}>
                โพลล์แห่งปี (FAN OF THE YEAR) และผลโหวตความนิยม สามารถเข้าถึงและจัดการได้เฉพาะ <strong>Admin</strong> หรือ <strong>Main Admin</strong> เท่านั้น
                <br />
                <span style={{ color: "#fca5a5", fontSize: "13px" }}>บทบาท Maintainer ไม่สามารถเข้าถึงหรือจัดการระบบโพลล์ได้เพื่อความปลอดภัยและป้องกันสปอยล์</span>
              </p>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 16px", borderRadius: "20px", background: "rgba(255, 77, 79, 0.15)", border: "1px solid rgba(255, 77, 79, 0.4)", color: "#fca5a5", fontSize: "12px", fontWeight: "700" }}>
                🛠️ สถานะบัญชีของคุณ: Maintainer (ผู้ดูแลข้อมูลการแข่งขัน)
              </div>
            </div>
          ) : (
          <div>
            {/* Sub-tabs: 1. โพลล์แห่งปี (/poll) | 2. โหวตความนิยม Tellme (/fav-fan) */}
            <div style={{ display: "flex", gap: "8px", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "20px" }}>
                  <button
                    type="button"
                    onClick={() => setPollSubTab("poll")}
                    style={{
                      padding: "10px 20px",
                      borderRadius: "8px 8px 0 0",
                      background: pollSubTab === "poll" ? "rgba(255, 215, 0, 0.18)" : "transparent",
                      border: "none",
                      borderBottom: pollSubTab === "poll" ? "2px solid #ffd700" : "2px solid transparent",
                      color: pollSubTab === "poll" ? "#ffd700" : "rgba(255,255,255,0.6)",
                      fontWeight: "800",
                      fontSize: "14px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      transition: "all 0.2s"
                    }}
                  >
                    <span>🗳️</span> โพลล์แห่งปี FAN OF THE YEAR (/poll)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPollSubTab("fav_fan")}
                    style={{
                      padding: "10px 20px",
                      borderRadius: "8px 8px 0 0",
                      background: pollSubTab === "fav_fan" ? "rgba(255, 117, 143, 0.18)" : "transparent",
                      border: "none",
                      borderBottom: pollSubTab === "fav_fan" ? "2px solid #ff758f" : "2px solid transparent",
                      color: pollSubTab === "fav_fan" ? "#ff758f" : "rgba(255,255,255,0.6)",
                      fontWeight: "800",
                      fontSize: "14px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      transition: "all 0.2s"
                    }}
                  >
                    <span>💄</span> โหวตความนิยม Tellme (/fav-fan) ({favFanVotes.length} รายการ)
                  </button>
                </div>

                {pollSubTab === "poll" && (
                  <div>
                    {/* Poll (/poll) Quick Settings Card */}
                    <div style={{
                      background: "linear-gradient(145deg, rgba(16, 32, 60, 0.85) 0%, rgba(10, 20, 40, 0.95) 100%)",
                      border: "1.5px solid rgba(255, 215, 0, 0.35)",
                      borderRadius: "16px",
                      padding: "20px",
                      marginBottom: "20px"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
                        <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#ffd700", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                          <span>🗳️</span> การตั้งค่าโพลล์แห่งปี (/poll)
                        </h3>
                        <a
                          href="/poll"
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            padding: "5px 12px",
                            borderRadius: "6px",
                            background: "rgba(255, 215, 0, 0.15)",
                            border: "1px solid rgba(255, 215, 0, 0.4)",
                            color: "#ffd700",
                            fontSize: "12px",
                            fontWeight: "700",
                            textDecoration: "none",
                          }}
                        >
                          เปิดหน้า /poll ↗
                        </a>
                      </div>
                      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "center", marginBottom: "14px" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "700", color: pollVotingOpen ? "#ffd700" : "rgba(255,255,255,0.6)" }}>
                          <input
                            type="checkbox"
                            checked={pollVotingOpen}
                            onChange={(e) => handleTogglePollVoting(e.target.checked)}
                            style={{ width: "16px", height: "16px", accentColor: "#ffd700", cursor: "pointer" }}
                          />
                          <span>เปิดรับการโหวตโพลล์แห่งปี: {pollVotingOpen ? "🟢 เปิดอยู่" : "🔴 ปิดโหวต"}</span>
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "700", color: showPollInNav ? "#ffd700" : "rgba(255,255,255,0.6)" }}>
                          <input
                            type="checkbox"
                            checked={showPollInNav}
                            onChange={(e) => handleTogglePollNav(e.target.checked)}
                            style={{ width: "16px", height: "16px", accentColor: "#ffd700", cursor: "pointer" }}
                          />
                          <span>แสดงเมนู /poll บนแถบนำทาง (Navbar): {showPollInNav ? "👁️ แสดง" : "🙈 ซ่อน"}</span>
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "700", color: hidePollScoresDuringVote ? "#38bdf8" : "rgba(255,255,255,0.6)" }}>
                          <input
                            type="checkbox"
                            checked={hidePollScoresDuringVote}
                            disabled={togglingHidePollScores}
                            onChange={(e) => handleToggleHidePollScores(e.target.checked)}
                            style={{ width: "16px", height: "16px", accentColor: "#38bdf8", cursor: "pointer" }}
                          />
                          <span>🛡️ ปิดการมองเห็นคะแนนโพลล์ระหว่างโหวต (กันสปอยล์): {hidePollScoresDuringVote ? "🟢 เปิดใช้งาน (ซ่อนคะแนนสด)" : "⚪ ปิด (แสดงตามปกติ)"}</span>
                        </label>
                        <button
                          type="button"
                          onClick={handleResetPollVotes}
                          style={{
                            padding: "7px 14px",
                            borderRadius: "8px",
                            background: "rgba(255, 77, 79, 0.15)",
                            border: "1px solid rgba(255, 77, 79, 0.4)",
                            color: "#ff7875",
                            fontSize: "12px",
                            fontWeight: "700",
                            cursor: "pointer",
                            marginLeft: "auto"
                          }}
                        >
                          🔄 รีเซ็ตผลโพลล์แห่งปีทั้งหมด
                        </button>
                      </div>
                    </div>
            {/* Header & Action Bar */}
            <div style={{
              background: "linear-gradient(145deg, rgba(16, 32, 60, 0.85) 0%, rgba(10, 20, 40, 0.95) 100%)",
              border: "1px solid rgba(255, 215, 0, 0.3)",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "20px"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: "16px",
                marginBottom: "16px"
              }}>
                <div>
                  <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#ffd700", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>📊</span> จัดการตารางอันดับโพลล์ (Poll Rankings)
                  </h2>
                  <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: "1.6" }}>
                    ตารางนี้จะแสดงบนหน้าแรก (/) และใช้เป็นลำดับการเรียงผู้เข้าแข่งขันในหน้านี้ (คะแนนสด และรายชื่อผู้เข้าแข่งขัน)<br />
                    คุณสามารถกดปุ่ม <strong style={{ color: "#00e5ff" }}>⬆️ / ⬇️</strong> เพื่อสลับอันดับ หรือแก้ไขข้อมูลในช่องได้โดยตรง แล้วกดปุ่ม <strong>"บันทึกผลโพลล์ทั้งหมด"</strong>
                  </p>
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "9px 14px",
                      borderRadius: "8px",
                      background: showContestantsOnHome ? "rgba(0, 229, 255, 0.18)" : "rgba(255, 255, 255, 0.05)",
                      color: showContestantsOnHome ? "#00e5ff" : "rgba(255,255,255,0.6)",
                      fontSize: "13px",
                      border: showContestantsOnHome ? "1.5px solid rgba(0, 229, 255, 0.5)" : "1px solid rgba(255, 255, 255, 0.2)",
                      fontWeight: "800",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    title="สลับหน้าแรกให้เปลี่ยนเป็นหน้าข้อมูลผู้เข้าแข่งขันทันที โดยไม่ต้องรอให้เปิดรับโหวตโพลล์"
                  >
                    <input
                      type="checkbox"
                      checked={showContestantsOnHome}
                      onChange={(e) => handleToggleContestantsOnHome(e.target.checked)}
                      style={{ accentColor: "#00e5ff", width: "16px", height: "16px", cursor: "pointer" }}
                    />
                    <span>🎴 หน้าแรกเป็นข้อมูลผู้เข้าแข่งขัน: {showContestantsOnHome ? "เปิด (ON)" : "ปิด (OFF)"}</span>
                  </label>

                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "9px 14px",
                      borderRadius: "8px",
                      background: showPollTable ? "rgba(255, 215, 0, 0.18)" : "rgba(255, 255, 255, 0.05)",
                      color: showPollTable ? "#ffd700" : "rgba(255,255,255,0.6)",
                      fontSize: "13px",
                      border: showPollTable ? "1.5px solid rgba(255, 215, 0, 0.5)" : "1px solid rgba(255, 255, 255, 0.2)",
                      fontWeight: "800",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    title="ติ๊กเพื่อเปิดหรือปิดแสดงตารางโพลล์ในหน้าแรก (/)"
                  >
                    <input
                      type="checkbox"
                      checked={showPollTable}
                      onChange={(e) => handleTogglePollTable(e.target.checked)}
                      style={{ accentColor: "#ffd700", width: "16px", height: "16px", cursor: "pointer" }}
                    />
                    <span>📊 ตารางโพลล์หน้าแรก: {showPollTable ? "เปิดแสดง (ON)" : "ปิดซ่อน (OFF)"}</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddPollItem}
                    style={{
                      padding: "10px 16px",
                      borderRadius: "8px",
                      background: "rgba(0, 229, 255, 0.15)",
                      border: "1px solid rgba(0, 229, 255, 0.5)",
                      color: "#00e5ff",
                      fontSize: "13px",
                      fontWeight: "700",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    ➕ เพิ่มคนในโพลล์
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPoll}
                    disabled={savingPoll}
                    style={{
                      padding: "10px 16px",
                      borderRadius: "8px",
                      background: "rgba(255, 255, 255, 0.08)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      color: "rgba(255, 255, 255, 0.8)",
                      fontSize: "13px",
                      fontWeight: "700",
                      cursor: savingPoll ? "not-allowed" : "pointer"
                    }}
                  >
                    🔄 รีเซ็ตค่าเริ่มต้น (22 คน)
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAllPoll}
                    disabled={savingPoll}
                    style={{
                      padding: "10px 22px",
                      borderRadius: "8px",
                      background: "linear-gradient(90deg, #ffd700 0%, #ffb703 100%)",
                      border: "none",
                      color: "#030812",
                      fontSize: "14px",
                      fontWeight: "800",
                      cursor: savingPoll ? "not-allowed" : "pointer",
                      boxShadow: "0 0 16px rgba(255, 215, 0, 0.35)",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    {savingPoll ? "⏳ กำลังบันทึก..." : "💾 บันทึกผลโพลล์ทั้งหมด"}
                  </button>
                </div>
              </div>

              {pollNotice && (
                <div style={{
                  padding: "10px 16px",
                  borderRadius: "8px",
                  background: pollNotice.startsWith("✅") ? "rgba(34, 197, 94, 0.15)" : "rgba(255, 77, 79, 0.15)",
                  color: pollNotice.startsWith("✅") ? "#86efac" : "#ff7875",
                  fontWeight: "700",
                  fontSize: "14px"
                }}>
                  {pollNotice}
                </div>
              )}
            </div>

            {/* Poll Table Editor */}
            <div style={{
              background: "linear-gradient(145deg, rgba(16, 32, 60, 0.85) 0%, rgba(10, 20, 40, 0.95) 100%)",
              border: "1px solid rgba(0, 229, 255, 0.25)",
              borderRadius: "16px",
              padding: "20px",
              overflowX: "auto"
            }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "750px", fontSize: "14px" }}>
                <thead>
                  <tr style={{ background: "rgba(0, 229, 255, 0.08)", borderBottom: "1px solid rgba(0, 229, 255, 0.2)" }}>
                    <th style={{ padding: "12px 14px", textAlign: "center", width: "95px", color: "#ffd700", fontWeight: "800" }}>อันดับโพลล์</th>
                    <th style={{ padding: "12px 14px", textAlign: "left", color: "#80d0ff" }}>ชื่อจริง - นามสกุล</th>
                    <th style={{ padding: "12px 14px", textAlign: "left", width: "130px", color: "#80d0ff" }}>ชื่อเล่น</th>
                    <th style={{ padding: "12px 14px", textAlign: "left", color: "#80d0ff" }}>หัวข้อแฟนพันธุ์แท้</th>
                    <th style={{ padding: "12px 14px", textAlign: "center", width: "130px", color: "#80d0ff" }}>คิดเป็น %</th>
                    <th style={{ padding: "12px 14px", textAlign: "center", width: "140px", color: "#ffd700" }}>โปรไฟล์ & คลิป</th>
                    <th style={{ padding: "12px 14px", textAlign: "center", width: "110px", color: "#80d0ff" }}>เลื่อนลำดับ</th>
                    <th style={{ padding: "12px 14px", textAlign: "center", width: "80px", color: "#80d0ff" }}>ลบ</th>
                  </tr>
                </thead>
                <tbody>
                  {pollItems.map((item, index) => {
                    const isTop5 = item.pollRank <= 5;
                    return (
                      <tr
                        key={item.pollRank + "-" + index}
                        style={{
                          borderBottom: "1px solid rgba(255,255,255,0.06)",
                          background: index % 2 === 0 ? "rgba(0,0,0,0.15)" : "transparent"
                        }}
                      >
                        {/* Poll Rank Badge */}
                        <td style={{ padding: "10px", textAlign: "center" }}>
                          <span style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: "8px",
                            fontWeight: "800",
                            fontSize: "13px",
                            background: isTop5 ? "rgba(255, 215, 0, 0.2)" : "rgba(0, 229, 255, 0.12)",
                            color: isTop5 ? "#ffd700" : "#67e8f9",
                            border: isTop5 ? "1px solid #ffd700" : "1px solid rgba(0, 229, 255, 0.3)",
                            boxShadow: isTop5 ? "0 0 8px rgba(255, 215, 0, 0.25)" : "none"
                          }}>
                            {isTop5 ? `⭐ #${item.pollRank}` : `#${item.pollRank}`}
                          </span>
                        </td>

                        {/* Name Input */}
                        <td style={{ padding: "8px 10px" }}>
                          <input
                            type="text"
                            value={item.name || ""}
                            onChange={(e) => handlePollFieldChange(index, "name", e.target.value)}
                            placeholder="ชื่อ-นามสกุล..."
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0, 229, 255, 0.3)",
                              color: "#ffffff",
                              fontSize: "13px"
                            }}
                          />
                        </td>

                        {/* Nickname Input */}
                        <td style={{ padding: "8px 10px" }}>
                          <input
                            type="text"
                            value={item.nickname || ""}
                            onChange={(e) => handlePollFieldChange(index, "nickname", e.target.value)}
                            placeholder="ชื่อเล่น..."
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0, 229, 255, 0.3)",
                              color: "#ffd700",
                              fontSize: "13px",
                              fontWeight: "600"
                            }}
                          />
                        </td>

                        {/* Topic Input */}
                        <td style={{ padding: "8px 10px" }}>
                          <input
                            type="text"
                            value={item.topic || ""}
                            onChange={(e) => handlePollFieldChange(index, "topic", e.target.value)}
                            placeholder="หัวข้อแฟนพันธุ์แท้..."
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0, 229, 255, 0.3)",
                              color: "rgba(255,255,255,0.9)",
                              fontSize: "13px"
                            }}
                          />
                        </td>

                        {/* Percent Input */}
                        <td style={{ padding: "8px 10px" }}>
                          <input
                            type="text"
                            value={item.percent || ""}
                            onChange={(e) => handlePollFieldChange(index, "percent", e.target.value)}
                            placeholder="เช่น 12.50%"
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0, 229, 255, 0.3)",
                              color: "#67e8f9",
                              fontSize: "13px",
                              textAlign: "center",
                              fontFamily: "monospace",
                              fontWeight: "700"
                            }}
                          />
                        </td>

                        {/* Profile & Video Button */}
                        <td style={{ padding: "8px 10px", textAlign: "center" }}>
                          <button
                            type="button"
                            onClick={() => handleOpenEditCandidate(item)}
                            title="แก้ไขคำอธิบาย, ลิงก์คลิป Google Drive, และคะแนนรอบเก็บโพลล์"
                            style={{
                              padding: "6px 10px",
                              borderRadius: "6px",
                              background: item.videoUrl || item.description ? "rgba(0, 229, 255, 0.2)" : "rgba(255, 255, 255, 0.08)",
                              border: item.videoUrl || item.description ? "1px solid #00e5ff" : "1px solid rgba(255, 255, 255, 0.2)",
                              color: item.videoUrl || item.description ? "#00e5ff" : "rgba(255,255,255,0.7)",
                              fontSize: "12px",
                              fontWeight: "700",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              whiteSpace: "nowrap"
                            }}
                          >
                            <span>🎬</span>
                            <span>{item.videoUrl ? "มีคลิปแล้ว" : "ข้อมูล/คลิป"}</span>
                          </button>
                        </td>

                        {/* Reorder Buttons */}
                        <td style={{ padding: "8px 10px", textAlign: "center" }}>
                          <div style={{ display: "inline-flex", gap: "4px" }}>
                            <button
                              type="button"
                              onClick={() => handleMovePoll(index, -1)}
                              disabled={index === 0}
                              title="เลื่อนขึ้น"
                              style={{
                                width: "30px",
                                height: "30px",
                                borderRadius: "6px",
                                background: index === 0 ? "rgba(255,255,255,0.04)" : "rgba(0, 229, 255, 0.15)",
                                border: index === 0 ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0, 229, 255, 0.4)",
                                color: index === 0 ? "rgba(255,255,255,0.2)" : "#00e5ff",
                                cursor: index === 0 ? "not-allowed" : "pointer",
                                fontSize: "12px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              ▲
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMovePoll(index, 1)}
                              disabled={index === pollItems.length - 1}
                              title="เลื่อนลง"
                              style={{
                                width: "30px",
                                height: "30px",
                                borderRadius: "6px",
                                background: index === pollItems.length - 1 ? "rgba(255,255,255,0.04)" : "rgba(0, 229, 255, 0.15)",
                                border: index === pollItems.length - 1 ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0, 229, 255, 0.4)",
                                color: index === pollItems.length - 1 ? "rgba(255,255,255,0.2)" : "#00e5ff",
                                cursor: index === pollItems.length - 1 ? "not-allowed" : "pointer",
                                fontSize: "12px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              ▼
                            </button>
                          </div>
                        </td>

                        {/* Delete Button */}
                        <td style={{ padding: "8px 10px", textAlign: "center" }}>
                          <button
                            type="button"
                            onClick={() => handleDeletePollItem(index)}
                            title="ลบออกจากโพลล์"
                            style={{
                              width: "30px",
                              height: "30px",
                              borderRadius: "6px",
                              background: "rgba(255, 77, 79, 0.15)",
                              border: "1px solid rgba(255, 77, 79, 0.4)",
                              color: "#ff7875",
                              cursor: "pointer",
                              fontSize: "12px",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {pollItems.length === 0 && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.4)" }}>
                        ยังไม่มีข้อมูลในตารางอันดับโพลล์ กดปุ่ม "➕ เพิ่มคนในโพลล์" หรือ "🔄 รีเซ็ตค่าเริ่มต้น" เพื่อเริ่มต้น
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Bottom Quick Save */}
              <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  onClick={handleSaveAllPoll}
                  disabled={savingPoll}
                  style={{
                    padding: "12px 24px",
                    borderRadius: "8px",
                    background: "linear-gradient(90deg, #ffd700 0%, #ffb703 100%)",
                    border: "none",
                    color: "#030812",
                    fontSize: "15px",
                    fontWeight: "800",
                    cursor: savingPoll ? "not-allowed" : "pointer",
                    boxShadow: "0 0 16px rgba(255, 215, 0, 0.35)",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  {savingPoll ? "⏳ กำลังบันทึก..." : "💾 บันทึกผลโพลล์ทั้งหมด"}
                </button>
              </div>
            </div>

            {/* Candidate Profile & Video Edit Modal */}
            {editingPollCandidate && (
              <div style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                backdropFilter: "blur(6px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 9999,
                padding: "20px"
              }}>
                <div style={{
                  background: "linear-gradient(145deg, #0d192e 0%, #060b14 100%)",
                  border: "1.5px solid rgba(0, 229, 255, 0.4)",
                  borderRadius: "16px",
                  maxWidth: "600px",
                  width: "100%",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  padding: "24px",
                  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.8)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", borderBottom: "1px solid rgba(0,229,255,0.2)", paddingBottom: "12px" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800", color: "#ffd700", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>🎬</span> แก้ไขข้อมูลและคลิปผู้เข้าแข่งขัน
                      </h3>
                      <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#80d0ff" }}>
                        {pollCandidateForm.name} ({pollCandidateForm.nickname}) - {pollCandidateForm.topic}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingPollCandidate(null)}
                      style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "22px", cursor: "pointer", lineHeight: "1" }}
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {/* Description */}
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#ffd700", marginBottom: "6px" }}>
                        📝 คำอธิบาย (Admin ใส่เอง แสดงในการ์ดผู้เข้าแข่งขัน):
                      </label>
                      <textarea
                        rows={3}
                        value={pollCandidateForm.description}
                        onChange={(e) => setPollCandidateForm({ ...pollCandidateForm, description: e.target.value })}
                        placeholder="พิมพ์ประวัติ ผลงาน หรือคำอธิบายเกี่ยวกับผู้เข้าแข่งขันท่านนี้..."
                        style={{
                          width: "100%",
                          padding: "10px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1px solid rgba(0,229,255,0.3)",
                          color: "#fff",
                          fontSize: "13px",
                          lineHeight: "1.5"
                        }}
                      />
                    </div>

                    {/* Google Drive Video URL */}
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#00e5ff", marginBottom: "6px" }}>
                        🎬 ลิงก์คลิปจาก Google Drive (หรือ YouTube):
                      </label>
                      <input
                        type="text"
                        value={pollCandidateForm.videoUrl}
                        onChange={(e) => setPollCandidateForm({ ...pollCandidateForm, videoUrl: e.target.value })}
                        placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                        style={{
                          width: "100%",
                          padding: "10px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1px solid rgba(0,229,255,0.3)",
                          color: "#fff",
                          fontSize: "13px"
                        }}
                      />
                      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginTop: "4px", display: "block" }}>
                        💡 วางลิงก์แชร์ของ Google Drive (ตั้งค่า Anyone with link can view) หรือ YouTube ระบบจะแปลงเป็น Embed ให้อัตโนมัติ
                      </span>
                    </div>

                    {/* Scores Section */}
                    <div style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,215,0,0.25)", borderRadius: "10px", padding: "14px" }}>
                      <div style={{ fontSize: "13px", fontWeight: "700", color: "#ffd700", marginBottom: "10px" }}>
                        🏆 คะแนนรอบเก็บโพลล์ (4 หมวดการแข่งขัน):
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.8)", marginBottom: "4px" }}>
                            ⚡ 3 วินาที (คะแนน):
                          </label>
                          <input
                            type="number"
                            value={pollCandidateForm.scores["3sec"]}
                            onChange={(e) => handleScoreChange("3sec", e.target.value)}
                            placeholder="0"
                            style={{
                              width: "100%",
                              padding: "8px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0,229,255,0.3)",
                              color: "#fff",
                              fontSize: "13px"
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.8)", marginBottom: "4px" }}>
                            ❓ คำถาม-คำตอบ (คะแนน):
                          </label>
                          <input
                            type="number"
                            value={pollCandidateForm.scores.qa}
                            onChange={(e) => handleScoreChange("qa", e.target.value)}
                            placeholder="0"
                            style={{
                              width: "100%",
                              padding: "8px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0,229,255,0.3)",
                              color: "#fff",
                              fontSize: "13px"
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.8)", marginBottom: "4px" }}>
                            🧩 จิ๊กซอว์ (คะแนน):
                          </label>
                          <input
                            type="number"
                            value={pollCandidateForm.scores.jigsaw}
                            onChange={(e) => handleScoreChange("jigsaw", e.target.value)}
                            placeholder="0"
                            style={{
                              width: "100%",
                              padding: "8px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0,229,255,0.3)",
                              color: "#fff",
                              fontSize: "13px"
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "rgba(255,255,255,0.8)", marginBottom: "4px" }}>
                            🔍 คุณสมบัติ (คะแนน):
                          </label>
                          <input
                            type="number"
                            value={pollCandidateForm.scores.attribute}
                            onChange={(e) => handleScoreChange("attribute", e.target.value)}
                            placeholder="0"
                            style={{
                              width: "100%",
                              padding: "8px",
                              borderRadius: "6px",
                              background: "#050b14",
                              border: "1px solid rgba(0,229,255,0.3)",
                              color: "#fff",
                              fontSize: "13px"
                            }}
                          />
                        </div>
                      </div>
                      <div style={{ marginTop: "12px", paddingTop: "10px", borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "13px", fontWeight: "800", color: "#ffd700" }}>คะแนนรวม:</span>
                        <input
                          type="number"
                          value={pollCandidateForm.totalScore}
                          onChange={(e) => setPollCandidateForm({ ...pollCandidateForm, totalScore: e.target.value })}
                          style={{
                            width: "110px",
                            padding: "8px",
                            borderRadius: "6px",
                            background: "#050b14",
                            border: "1px solid #ffd700",
                            color: "#ffd700",
                            fontSize: "15px",
                            fontWeight: "800",
                            textAlign: "right"
                          }}
                        />
                      </div>
                    </div>

                    {/* Modal Actions */}
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                      <button
                        type="button"
                        onClick={() => setEditingPollCandidate(null)}
                        style={{
                          padding: "10px 18px",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.08)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          color: "#fff",
                          fontSize: "13px",
                          fontWeight: "700",
                          cursor: "pointer"
                        }}
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveCandidateDetails}
                        disabled={savingCandidateDetails}
                        style={{
                          padding: "10px 22px",
                          borderRadius: "8px",
                          background: "linear-gradient(90deg, #00e5ff 0%, #00a8ff 100%)",
                          border: "none",
                          color: "#030812",
                          fontSize: "13px",
                          fontWeight: "800",
                          cursor: savingCandidateDetails ? "not-allowed" : "pointer",
                          boxShadow: "0 0 14px rgba(0,229,255,0.4)"
                        }}
                      >
                        {savingCandidateDetails ? "⏳ กำลังบันทึก..." : "💾 บันทึกข้อมูลและคลิป"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Subtab 2: Fav Fan Tellme (/fav-fan) */}
        {pollSubTab === "fav_fan" && (
          <div>
            {/* Fav Fan (/fav-fan) Tellme Card */}
            <div style={{
              background: "linear-gradient(145deg, rgba(20, 20, 45, 0.85) 0%, rgba(12, 10, 30, 0.95) 100%)",
              border: "1.5px solid rgba(255, 117, 143, 0.35)",
              borderRadius: "16px",
              padding: "20px",
              marginBottom: "20px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#ff758f", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>💄</span> โหวต Tellme Popular Vote (/fav-fan)
                </h3>
                <a
                  href="/fav-fan"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: "5px 12px",
                    borderRadius: "6px",
                    background: "rgba(255, 117, 143, 0.15)",
                    border: "1px solid rgba(255, 117, 143, 0.4)",
                    color: "#ff758f",
                    fontSize: "12px",
                    fontWeight: "700",
                    textDecoration: "none",
                  }}
                >
                  เปิดหน้า /fav-fan ↗
                </a>
              </div>
              <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "center", marginBottom: "16px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "700", color: favFanVotingOpen ? "#ff758f" : "rgba(255,255,255,0.6)" }}>
                  <input
                    type="checkbox"
                    checked={favFanVotingOpen}
                    onChange={(e) => handleToggleFavFanVoting(e.target.checked)}
                    style={{ width: "16px", height: "16px", accentColor: "#ff758f", cursor: "pointer" }}
                  />
                  <span>เปิดรับการโหวต Tellme: {favFanVotingOpen ? "🟢 เปิดอยู่" : "🔴 ปิดโหวต"}</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "700", color: showFavFanInNav ? "#ff758f" : "rgba(255,255,255,0.6)" }}>
                  <input
                    type="checkbox"
                    checked={showFavFanInNav}
                    onChange={(e) => handleToggleFavFanNav(e.target.checked)}
                    style={{ width: "16px", height: "16px", accentColor: "#ff758f", cursor: "pointer" }}
                  />
                  <span>แสดงเมนู /fav-fan บนแถบนำทาง (Navbar): {showFavFanInNav ? "👁️ แสดง" : "🙈 ซ่อน"}</span>
                </label>
                <div style={{ display: "flex", gap: "10px", marginLeft: "auto", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={loadFavFanVotes}
                    disabled={loadingFavFan}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "8px",
                      background: "rgba(0, 229, 255, 0.15)",
                      border: "1px solid rgba(0, 229, 255, 0.4)",
                      color: "#00e5ff",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    🔄 รีเฟรชรายชื่อ ({favFanStats.total} คน)
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFavFanVotes}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "8px",
                      background: "rgba(255, 77, 79, 0.15)",
                      border: "1px solid rgba(255, 77, 79, 0.4)",
                      color: "#ff7875",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    🗑️ ล้างคะแนนทั้งหมด
                  </button>
                </div>
              </div>
            </div>

            {favFanNotice && (
              <div style={{
                marginTop: "16px",
                padding: "10px 16px",
                borderRadius: "8px",
                background: favFanNotice.startsWith("✅") ? "rgba(34, 197, 94, 0.15)" : "rgba(255, 77, 79, 0.15)",
                color: favFanNotice.startsWith("✅") ? "#86efac" : "#ff7875",
                fontWeight: "700",
                fontSize: "14px",
              }}>
                {favFanNotice}
              </div>
            )}

            {/* Tellme Votes Viewer Table */}
            <div style={{
              marginTop: "20px",
              background: "linear-gradient(145deg, rgba(16, 24, 45, 0.85) 0%, rgba(10, 16, 32, 0.95) 100%)",
              border: "1px solid rgba(255, 117, 143, 0.25)",
              borderRadius: "16px",
              padding: "20px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
                <div>
                  <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#ff758f", margin: "0 0 4px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>💄</span> รายชื่อผู้ร่วมสนุกโหวตเครื่องสำอาง Tellme ({favFanVotes.length} รายการ)
                  </h3>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", margin: 0 }}>
                    ผู้มีสิทธิ์ลุ้นรับรางวัลต้องเขียนสโลแกนถูกต้อง: <strong style={{ color: "#ffd700" }}>"เครื่องสำอางเทลมี ภูมิใจใช้เทลมี"</strong>
                  </p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <div style={{ padding: "6px 12px", borderRadius: "8px", background: "rgba(34, 197, 94, 0.15)", border: "1px solid rgba(34, 197, 94, 0.4)", color: "#86efac", fontSize: "12px", fontWeight: "700" }}>
                    ✅ สโลแกนถูกต้อง: {favFanStats.valid} คน
                  </div>
                  <div style={{ padding: "6px 12px", borderRadius: "8px", background: "rgba(255, 77, 79, 0.15)", border: "1px solid rgba(255, 77, 79, 0.4)", color: "#ff7875", fontSize: "12px", fontWeight: "700" }}>
                    ❌ ไม่ถูกต้อง: {favFanStats.total - favFanStats.valid} คน
                  </div>
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "750px", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "rgba(255, 117, 143, 0.1)", borderBottom: "1px solid rgba(255, 117, 143, 0.3)" }}>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "50px", color: "#ffd700" }}>ลำดับ</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", color: "#ff758f" }}>ชื่อ - นามสกุล</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", width: "120px", color: "#80d0ff" }}>จังหวัด</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", color: "#ffd700" }}>โหวตให้</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", color: "#ffffff" }}>สโลแกนที่กรอก</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "120px", color: "#86efac" }}>สถานะสิทธิ์</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "140px", color: "rgba(255,255,255,0.6)" }}>เวลาโหวต</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "60px", color: "#ff7875" }}>ลบ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {favFanVotes.map((v, idx) => (
                      <tr
                        key={v.id || idx}
                        style={{
                          borderBottom: "1px solid rgba(255,255,255,0.06)",
                          background: idx % 2 === 0 ? "rgba(0,0,0,0.15)" : "transparent",
                        }}
                      >
                        <td style={{ padding: "8px 10px", textAlign: "center", color: "rgba(255,255,255,0.6)" }}>{idx + 1}</td>
                        <td style={{ padding: "8px 10px", fontWeight: "700", color: "#ffffff" }}>{v.voterName || "-"}</td>
                        <td style={{ padding: "8px 10px", color: "#80d0ff" }}>{v.province || "-"}</td>
                        <td style={{ padding: "8px 10px", color: "#ffd700", fontWeight: "700" }}>
                          {v.contestantName ? `${v.contestantName} (${v.topic})` : `ID: ${v.contestantId}`}
                        </td>
                        <td style={{ padding: "8px 10px", color: "rgba(255,255,255,0.85)", fontStyle: "italic", fontSize: "12px" }}>
                          "{v.slogan || ""}"
                        </td>
                        <td style={{ padding: "8px 10px", textAlign: "center" }}>
                          {v.isValidSlogan !== false ? (
                            <span style={{ padding: "3px 8px", borderRadius: "6px", background: "rgba(34, 197, 94, 0.2)", border: "1px solid #22c55e", color: "#86efac", fontSize: "11px", fontWeight: "800" }}>
                              ✅ มีสิทธิ์
                            </span>
                          ) : (
                            <span style={{ padding: "3px 8px", borderRadius: "6px", background: "rgba(255, 77, 79, 0.2)", border: "1px solid #ef4444", color: "#ff7875", fontSize: "11px", fontWeight: "800" }}>
                              ❌ ผิดสโลแกน
                            </span>
                          )}
                        </td>
                        <td style={{ padding: "8px 10px", textAlign: "center", fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>
                          {v.createdAt ? new Date(v.createdAt).toLocaleString("th-TH") : "-"}
                        </td>
                        <td style={{ padding: "8px 10px", textAlign: "center" }}>
                          <button
                            type="button"
                            onClick={() => handleDeleteFavFanVote(v.id)}
                            style={{
                              padding: "4px 8px",
                              borderRadius: "4px",
                              background: "rgba(255, 77, 79, 0.2)",
                              border: "1px solid rgba(255, 77, 79, 0.5)",
                              color: "#ff7875",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                    {favFanVotes.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center", padding: "30px", color: "rgba(255,255,255,0.4)" }}>
                          ยังไม่มีผู้ส่งผลโหวต Tellme ในขณะนี้
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
      )
    )}

        {/* ========================================================
            TAB: WEEKLY BROADCAST MATCHES (หน้าแรกแฟนพันธุ์แท้ 2026)
           ======================================================== */}
        {activeTab === "weekly" && (
          <div
            style={{
              background: "linear-gradient(145deg, rgba(16, 32, 60, 0.85) 0%, rgba(10, 20, 40, 0.95) 100%)",
              border: "1px solid rgba(0, 229, 255, 0.25)",
              borderRadius: "16px",
              padding: "28px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
              <div>
                <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#00e5ff", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>🗓️</span> จัดการตารางแข่งขันรอบประจำสัปดาห์ (แฟนพันธุ์แท้ 2026)
                </h2>
                <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", margin: 0 }}>
                  กำหนดแมตช์และตอนที่จะแสดงในหน้าแรก พร้อมระบุวันเวลาออกอากาศ ลิงก์รับชมย้อนหลัง และสถานะการแข่งขัน
                </p>
              </div>

              <Link
                href="/admin/tournament"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  background: "rgba(0, 229, 255, 0.12)",
                  border: "1px solid rgba(0, 229, 255, 0.35)",
                  color: "#00e5ff",
                  fontSize: "13px",
                  fontWeight: "700",
                  textDecoration: "none",
                }}
              >
                ⚔️ จัดการตารางออกอากาศทัวร์นาเมนต์ ที่ห้อง Tournament ↗
              </Link>
            </div>

            {weeklyNotice && (
              <div style={{ padding: "10px 16px", borderRadius: "8px", background: "rgba(0, 229, 255, 0.15)", border: "1px solid #00e5ff", color: "#00e5ff", fontSize: "14px", fontWeight: "700", marginBottom: "20px" }}>
                {weeklyNotice}
              </div>
            )}

            {/* List and Form for FOTY */}
            <div>
                {/* FOTY Cutoff Control */}
                <div
                  style={{
                    background: "rgba(255, 215, 0, 0.08)",
                    border: "1.5px solid rgba(255, 215, 0, 0.4)",
                    borderRadius: "14px",
                    padding: "20px",
                    marginBottom: "24px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "16px" }}>
                    <div>
                      <div style={{ fontSize: "16px", fontWeight: "900", color: "#ffd700", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>📺</span> จัดการการออกอากาศรอบ Audition 2026:
                      </div>
                      <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", marginTop: "4px", maxWidth: "680px" }}>
                        กำหนดว่าเทปใดออกอากาศแล้ว และเทปใดกำลังจะออกอากาศ โดยเทปที่เลือกเป็น <strong>"กำลังจะออกอากาศ"</strong> จะขึ้นในหน้า <code>/history</code> พร้อมวันออกอากาศ แต่จะ<strong>ปิดการแสดงคะแนนเป็น - ทุกช่อง</strong>เพื่อป้องกันการสปอยล์
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveWeeklyMatches("foty")}
                      style={{
                        padding: "10px 22px",
                        borderRadius: "8px",
                        background: "linear-gradient(135deg, #ffd700 0%, #ff9900 100%)",
                        border: "none",
                        color: "#030814",
                        fontSize: "14px",
                        fontWeight: "900",
                        cursor: "pointer",
                        boxShadow: "0 0 15px rgba(255, 215, 0, 0.4)",
                      }}
                    >
                      💾 บันทึกตารางออกอากาศ 2026
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: "800", color: "#86efac", marginBottom: "6px" }}>
                        1. ออกอากาศแล้วถึงตอนที่ (Aired Episodes - แสดงคะแนน):
                      </label>
                      <select
                        value={fotyAirUpToEpisode}
                        onChange={(e) => setFotyAirUpToEpisode(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1.5px solid #52c41a",
                          color: "#86efac",
                          fontSize: "14px",
                          fontWeight: "800",
                          cursor: "pointer",
                        }}
                      >
                        <option value="0">ยังไม่ออกอากาศ (ซ่อนทั้งหมด)</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((ep) => (
                          <option key={ep} value={ep}>
                            ออกอากาศถึงตอนที่ {ep} (คู่ที่ {ep})
                          </option>
                        ))}
                        <option value="all">🌐 แสดงผลครบทุกตอน (14 ตอน)</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: "800", color: "#ffd700", marginBottom: "6px" }}>
                        2. เทปที่กำลังจะออกอากาศ (Upcoming - ห้ามสปอยล์คะแนน):
                      </label>
                      <select
                        value={fotyUpcomingEpisode}
                        onChange={(e) => setFotyUpcomingEpisode(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          borderRadius: "8px",
                          background: "#050b14",
                          border: "1.5px solid #ffd700",
                          color: "#ffd700",
                          fontSize: "14px",
                          fontWeight: "800",
                          cursor: "pointer",
                        }}
                      >
                        <option value="auto">
                          ⚡ ตอนถัดไปอัตโนมัติ {fotyAirUpToEpisode === "all" ? "(ไม่มี)" : `(ตอนที่ ${Math.min(14, (Number(fotyAirUpToEpisode) || 0) + 1)})`}
                        </option>
                        <option value="none">🚫 ไม่แสดงเทปที่กำลังจะออกอากาศ</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((ep) => (
                          <option key={ep} value={ep}>
                            ⏳ ตอนที่ {ep} (คู่ที่ {ep} - ซ่อนคะแนนทั้งหมด)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* FOTY Qualifying & Poll on Homepage Reveal Controls */}
                <div
                  style={{
                    background: "linear-gradient(145deg, rgba(16, 28, 54, 0.95) 0%, rgba(8, 16, 32, 0.95) 100%)",
                    border: showFotyQualifyingOnHome ? "1.5px solid #00e5ff" : "1.5px solid rgba(0, 229, 255, 0.3)",
                    borderRadius: "14px",
                    padding: "20px",
                    marginBottom: "24px",
                    boxShadow: showFotyQualifyingOnHome ? "0 0 25px rgba(0, 229, 255, 0.2)" : "none",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px", paddingBottom: "12px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                    <div>
                      <div style={{ fontSize: "17px", fontWeight: "900", color: "#00e5ff", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>⚔️</span> การแข่งขันแฟนพันธุ์แท้แห่งปี 2026 (รอบคัดเลือก & ผลโพลล์) บนหน้าแรก
                      </div>
                      <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", marginTop: "4px" }}>
                        เปิด/ปิด และควบคุมการเปิดเผยคะแนนสดทีละหมวด/คน ในช่วงที่เข้าสู่การแข่งขันแฟนพันธุ์แท้แห่งปี
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveFotyRevealSettings()}
                      style={{
                        padding: "8px 18px",
                        borderRadius: "8px",
                        background: "linear-gradient(135deg, #00e5ff 0%, #0077b6 100%)",
                        border: "none",
                        color: "#030814",
                        fontSize: "13px",
                        fontWeight: "900",
                        cursor: "pointer",
                        boxShadow: "0 0 12px rgba(0, 229, 255, 0.35)",
                      }}
                    >
                      💾 บันทึกการเปิดเผยคะแนนแห่งปี
                    </button>
                  </div>

                  {/* Toggles */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px", marginBottom: "18px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", background: "rgba(0,0,0,0.3)", padding: "12px 14px", borderRadius: "10px", border: showFotyQualifyingOnHome ? "1px solid #00e5ff" : "1px solid rgba(255,255,255,0.1)" }}>
                      <input
                        type="checkbox"
                        checked={showFotyQualifyingOnHome}
                        onChange={(e) => setShowFotyQualifyingOnHome(e.target.checked)}
                        style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                      />
                      <div>
                        <div style={{ fontSize: "14px", fontWeight: "800", color: showFotyQualifyingOnHome ? "#00e5ff" : "#fff" }}>
                          📊 เปิดแสดงตารางคะแนนแห่งปี (Qualifying) บนหน้าแรก
                        </div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>
                          แสดงตารางคะแนนรอบคัดเลือก 22 คน พร้อมระบบเรียงลำดับสด
                        </div>
                      </div>
                    </label>

                    <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", background: "rgba(0,0,0,0.3)", padding: "12px 14px", borderRadius: "10px", border: showContestantsOnHome ? "1.5px solid #00e5ff" : "1px solid rgba(255,255,255,0.1)" }}>
                      <input
                        type="checkbox"
                        checked={showContestantsOnHome}
                        onChange={(e) => handleToggleContestantsOnHome(e.target.checked)}
                        style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                      />
                      <div>
                        <div style={{ fontSize: "14px", fontWeight: "800", color: showContestantsOnHome ? "#00e5ff" : "#fff" }}>
                          🎴 เปลี่ยนหน้าแรกเป็นหน้าข้อมูลผู้เข้าแข่งขัน (Contestant Profiles Mode)
                        </div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>
                          สลับหน้าแรกให้แสดงการ์ดประวัติ, ข้อมูล, คะแนนรอบเก็บ และคลิปแนะนำตัวทันที โดยไม่ต้องรอให้เปิดรับโหวตโพลล์
                        </div>
                      </div>
                    </label>

                    <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", background: "rgba(0,0,0,0.3)", padding: "12px 14px", borderRadius: "10px", border: showPollTable ? "1px solid #ffd700" : "1px solid rgba(255,255,255,0.1)" }}>
                      <input
                        type="checkbox"
                        checked={showPollTable}
                        onChange={(e) => setShowPollTable(e.target.checked)}
                        style={{ width: "18px", height: "18px", accentColor: "#ffd700", cursor: "pointer" }}
                      />
                      <div>
                        <div style={{ fontSize: "14px", fontWeight: "800", color: showPollTable ? "#ffd700" : "#fff" }}>
                          🗳️ เปิดแสดงตารางอันดับโพลล์ (Fan Poll) บนหน้าแรก
                        </div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>
                          แสดงแท็บหรือตารางอันดับผลสำรวจความนิยมของผู้เข้าแข่งขัน
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* 3 Step Controls */}
                  <div style={{ background: "rgba(0,0,0,0.4)", borderRadius: "12px", padding: "16px", border: "1px solid rgba(0, 229, 255, 0.2)" }}>
                    <div style={{ fontSize: "14px", fontWeight: "800", color: "#ffd700", marginBottom: "14px" }}>
                      ⚙️ กำหนดระดับการเปิดเผยคะแนนสด (Live Reveal Controls):
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
                      {/* Step 1: Up to which contestant */}
                      <div>
                        <label style={{ display: "block", fontSize: "13px", fontWeight: "800", color: "#00e5ff", marginBottom: "6px" }}>
                          1. ให้ขึ้นคะแนนถึงคนไหน (ลำดับแข่งขัน):
                        </label>
                        <select
                          value={fotyRevealUpToOrder}
                          onChange={(e) => setFotyRevealUpToOrder(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1.5px solid #00e5ff",
                            color: "#00e5ff",
                            fontSize: "13.5px",
                            fontWeight: "700",
                            cursor: "pointer",
                          }}
                        >
                          <option value="all">🌐 แสดงคะแนนครบทุกคน (22 คน)</option>
                          {contestants
                            .slice()
                            .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
                            .map((c) => (
                              <option key={c.id || c.order} value={c.order}>
                                ลำดับที่ #{c.order} - {c.nickname ? `(${c.nickname}) ` : ""}{c.name} • {c.topic}
                              </option>
                            ))}
                        </select>
                      </div>

                      {/* Step 2: Up to which category */}
                      <div>
                        <label style={{ display: "block", fontSize: "13px", fontWeight: "800", color: "#ffd700", marginBottom: "6px" }}>
                          2. ขึ้นถึงหมวดไหน (สำหรับคนล่าสุดที่กำลังเล่น):
                        </label>
                        <select
                          value={fotyRevealCategory}
                          onChange={(e) => setFotyRevealCategory(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1.5px solid #ffd700",
                            color: "#ffd700",
                            fontSize: "13.5px",
                            fontWeight: "700",
                            cursor: "pointer",
                          }}
                        >
                          <option value="attribute">🏁 ครบทุกหมวด (จบการแข่งขันแล้ว)</option>
                          <option value="jigsaw">🧩 ถึงหมวดจิ๊กซอว์ (3 วินาที + ถาม-ตอบ + จิ๊กซอว์)</option>
                          <option value="qa">❓ ถึงหมวดถาม-ตอบ (3 วินาที + ถาม-ตอบ)</option>
                          <option value="3sec">⚡ ถึงหมวด 3 วินาที (จบหมวด 3 วินาที)</option>
                          <option value="3sec_in_progress">🔴 กำลังเล่นหมวด 3 วินาที (ใส่คะแนนค้างไว้)</option>
                          <option value="none">⏳ ยังไม่เริ่มแข่งขัน (รอแข่งขัน)</option>
                        </select>
                      </div>

                      {/* Step 3: In-progress 3 sec partial score */}
                      {fotyRevealCategory === "3sec_in_progress" && (
                        <div>
                          <label style={{ display: "block", fontSize: "13px", fontWeight: "800", color: "#ff4d4f", marginBottom: "6px" }}>
                            3. คะแนน 3 วินาทีที่เล่นค้างไว้ (0-25 คะแนน):
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="25"
                            value={fotyReveal3SecPartial}
                            onChange={(e) => setFotyReveal3SecPartial(e.target.value)}
                            placeholder="ใส่คะแนนที่ทำได้ เช่น 5, 8, 12..."
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "8px",
                              background: "#050b14",
                              border: "1.5px solid #ff4d4f",
                              color: "#ff7875",
                              fontSize: "14px",
                              fontWeight: "800",
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* List of 14 episodes */}
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "28px" }}>
                  {fotyAuditionEpisodes.map((ep) => {
                    const custom = fotyBroadcastCustoms?.[ep.episode] || {};
                    const c1 = ep.contestants[0] || null;
                    const c2 = ep.contestants[1] || null;
                    const maxEp = fotyAirUpToEpisode === "all" ? 999 : (Number(fotyAirUpToEpisode) || 0);
                    const isCompleted = ep.episode <= maxEp;
                    const upcomingEpNum = (fotyAirUpToEpisode === "all" || fotyUpcomingEpisode === "none")
                      ? null
                      : (fotyUpcomingEpisode && fotyUpcomingEpisode !== "auto")
                      ? Number(fotyUpcomingEpisode)
                      : (maxEp + 1 <= 14 ? maxEp + 1 : null);
                    const isNext = ep.episode === upcomingEpNum;

                    return (
                      <div
                        key={ep.episode}
                        style={{
                          background: "linear-gradient(145deg, rgba(10, 20, 36, 0.9) 0%, rgba(5, 12, 24, 0.95) 100%)",
                          border: isCompleted
                            ? "1.5px solid rgba(82, 196, 26, 0.5)"
                            : isNext
                            ? "1.5px solid rgba(250, 173, 20, 0.6)"
                            : "1px solid rgba(255, 255, 255, 0.12)",
                          borderRadius: "14px",
                          padding: "18px 20px",
                        }}
                      >
                        {/* Episode Header */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px", paddingBottom: "10px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span style={{ fontSize: "16px", fontWeight: "900", color: "#ffd700" }}>
                              📺 ตอนที่ {ep.episode}
                            </span>
                            {isCompleted && (
                              <span style={{ background: "rgba(82, 196, 26, 0.2)", border: "1px solid #52c41a", color: "#73d13d", fontSize: "11px", fontWeight: "800", padding: "2px 8px", borderRadius: "4px" }}>
                                ✓ ออกอากาศแล้ว (แสดงคะแนน)
                              </span>
                            )}
                            {isNext && (
                              <span style={{ background: "rgba(250, 173, 20, 0.2)", border: "1px solid #faad14", color: "#ffd700", fontSize: "11px", fontWeight: "800", padding: "2px 8px", borderRadius: "4px" }}>
                                ⏳ กำลังจะออกอากาศ (ไม่สปอยล์คะแนน)
                              </span>
                            )}
                            {!isCompleted && !isNext && (
                              <span style={{ background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.5)", fontSize: "11px", fontWeight: "700", padding: "2px 8px", borderRadius: "4px" }}>
                                🔒 ยังไม่ออกอากาศ
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>
                            วันที่เริ่มต้นในประวัติศาสตร์: {ep.defaultDate || "-"}
                          </span>
                        </div>

                        {/* Contestants summary from history */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px", marginBottom: "16px" }}>
                          {c1 && (
                            <div style={{ background: "rgba(0,0,0,0.35)", borderRadius: "10px", padding: "10px 14px", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: "12px" }}>
                              <div style={{ width: "40px", height: "40px", borderRadius: "50%", overflow: "hidden", background: "#0a172e", border: "1.5px solid #ffd700", flexShrink: 0 }}>
                                <AdminPhotoPreview src={c1.image} name={c1.name} size={40} />
                              </div>
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ fontSize: "14px", fontWeight: "800", color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {c1.nickname ? `${c1.nickname} (${c1.name})` : c1.name}
                                </div>
                                <div style={{ fontSize: "12px", color: "#00e5ff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {c1.topic}
                                </div>
                                {c1.totalScore !== undefined && c1.totalScore !== null && (
                                  <div style={{ fontSize: "11px", color: "#ffd700", fontWeight: "800", marginTop: "2px" }}>
                                    คะแนน: {c1.totalScore} {c1.quota && "• 🏆 เข้ารอบ"}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                          {c2 && (
                            <div style={{ background: "rgba(0,0,0,0.35)", borderRadius: "10px", padding: "10px 14px", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: "12px" }}>
                              <div style={{ width: "40px", height: "40px", borderRadius: "50%", overflow: "hidden", background: "#0a172e", border: "1.5px solid #ffd700", flexShrink: 0 }}>
                                <AdminPhotoPreview src={c2.image} name={c2.name} size={40} />
                              </div>
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ fontSize: "14px", fontWeight: "800", color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {c2.nickname ? `${c2.nickname} (${c2.name})` : c2.name}
                                </div>
                                <div style={{ fontSize: "12px", color: "#00e5ff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {c2.topic}
                                </div>
                                {c2.totalScore !== undefined && c2.totalScore !== null && (
                                  <div style={{ fontSize: "11px", color: "#ffd700", fontWeight: "800", marginTop: "2px" }}>
                                    คะแนน: {c2.totalScore} {c2.quota && "• 🏆 เข้ารอบ"}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Inputs: airDate and replayUrl */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                          <div>
                            <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#e0f2fe", marginBottom: "6px" }}>
                              🗓️ วันที่ / เวลาออกอากาศ:
                            </label>
                            <input
                              type="text"
                              value={custom.airDate ?? ep.defaultDate ?? ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFotyBroadcastCustoms((prev) => ({
                                  ...prev,
                                  [ep.episode]: {
                                    ...(prev[ep.episode] || {}),
                                    airDate: val,
                                  },
                                }));
                              }}
                              placeholder="เช่น 14 พ.ย. 2026 - 20:00 น."
                              style={{
                                width: "100%",
                                padding: "9px 12px",
                                borderRadius: "8px",
                                background: "#040914",
                                border: "1px solid rgba(0, 229, 255, 0.4)",
                                color: "#ffffff",
                                fontSize: "13px",
                              }}
                            />
                          </div>

                          <div>
                            <label style={{ display: "block", fontSize: "12px", fontWeight: "700", color: "#e0f2fe", marginBottom: "6px" }}>
                              📺 ลิงก์รับชมย้อนหลัง (YouTube):
                            </label>
                            <input
                              type="text"
                              value={custom.replayUrl ?? ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFotyBroadcastCustoms((prev) => ({
                                  ...prev,
                                  [ep.episode]: {
                                    ...(prev[ep.episode] || {}),
                                    replayUrl: val,
                                  },
                                }));
                              }}
                              placeholder="https://www.youtube.com/watch?v=..."
                              style={{
                                width: "100%",
                                padding: "9px 12px",
                                borderRadius: "8px",
                                background: "#040914",
                                border: "1px solid rgba(255, 215, 0, 0.4)",
                                color: "#ffd700",
                                fontSize: "13px",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Save Button */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                  <button
                    type="button"
                    onClick={() => handleSaveWeeklyMatches("foty")}
                    style={{
                      padding: "12px 28px",
                      borderRadius: "10px",
                      background: "linear-gradient(135deg, #ffd700 0%, #ff9900 100%)",
                      color: "#030814",
                      fontWeight: "900",
                      fontSize: "15px",
                      border: "none",
                      cursor: "pointer",
                      boxShadow: "0 0 16px rgba(255, 215, 0, 0.4)",
                    }}
                  >
                    💾 บันทึกตารางออกอากาศแฟนพันธุ์แท้ 2026 ทั้งหมด
                  </button>
                </div>
              </div>
          </div>
        )}

        {/* ========================================================
            TAB 4: SETTINGS & PASSWORDS
           ======================================================== */}
        {activeTab === "settings" && (
          <div style={{
            maxWidth: "600px",
            background: "linear-gradient(145deg, rgba(16, 32, 60, 0.85) 0%, rgba(10, 20, 40, 0.95) 100%)",
            border: "1px solid rgba(0, 229, 255, 0.25)",
            borderRadius: "16px",
            padding: "28px"
          }}>
            <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#00e5ff", marginBottom: "6px" }}>
              🔐 ตั้งค่ารหัสผ่านและระบบ
            </h2>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", marginBottom: "20px" }}>
              สามารถเปลี่ยนได้เฉพาะแอดมินเท่านั้น รหัสผ่านของเกมจะไม่แสดงบนหน้าเว็บสาธารณะ
            </p>

            <form onSubmit={handleSaveSettings}>
              {/* Game Password */}
              <div style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "600", color: "#80d0ff", marginBottom: "6px" }}>
                  🎮 รหัสผ่านเข้าเกม (/game)
                </label>
                <input
                  type="text"
                  value={gamePassword}
                  onChange={(e) => setGamePassword(e.target.value)}
                  placeholder="เช่น fanpantae_2026"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: "rgba(0, 15, 30, 0.9)",
                    border: "1px solid rgba(0, 229, 255, 0.4)",
                    color: "#ffffff",
                    fontSize: "15px"
                  }}
                />
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", marginTop: "4px", display: "block" }}>
                  ผู้ใช้ทั่วไปจะต้องใส่รหัสนี้ก่อนเข้าเล่นที่หน้า <code>/game</code>
                </span>
              </div>

              {/* Admin Password */}
              <div style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "600", color: "#80d0ff", marginBottom: "6px" }}>
                  ⚙️ รหัสผ่านห้อง Admin (/admin)
                </label>
                <input
                  type="text"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="เช่น admin_fan_2026"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: "rgba(0, 15, 30, 0.9)",
                    border: "1px solid rgba(0, 229, 255, 0.4)",
                    color: "#ffffff",
                    fontSize: "15px"
                  }}
                />
              </div>



              {/* Total Contestants */}
              <div style={{ marginBottom: "22px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "600", color: "#80d0ff", marginBottom: "6px" }}>
                  🏁 จำนวนผู้เข้าแข่งขันทั้งหมด (สำหรับคำนวณตัด 5 อันดับแรก)
                </label>
                <input
                  type="number"
                  min="5"
                  max="100"
                  value={totalContestants}
                  onChange={(e) => setTotalContestants(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: "rgba(0, 15, 30, 0.9)",
                    border: "1px solid rgba(0, 229, 255, 0.4)",
                    color: "#ffffff",
                    fontSize: "15px"
                  }}
                />
              </div>

              {/* Divider */}
              <div style={{ height: "1px", background: "rgba(255,255,255,0.1)", margin: "24px 0" }}></div>

              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#ffd700", marginBottom: "14px" }}>
                🛡️ การตั้งรหัสผ่านสำหรับหน้าต่าง ๆ (เปิด/ปิด ได้)
              </h3>

              {/* Homepage Password Protection */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(0, 229, 255, 0.2)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: "#80d0ff" }}>
                  <input
                    type="checkbox"
                    checked={protectHome}
                    onChange={(e) => setProtectHome(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                  />
                  🏠 เปิดระบบรหัสผ่านสำหรับหน้าแรก (/)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 10px 28px" }}>
                  เมื่อเปิดใช้งาน ผู้เข้าชมหน้าแรกจะต้องกรอกรหัสผ่านก่อนเข้าดูข้อมูล
                </p>
                {protectHome && (
                  <div style={{ marginLeft: "28px" }}>
                    <input
                      type="text"
                      value={homePassword}
                      onChange={(e) => setHomePassword(e.target.value)}
                      placeholder="กำหนดรหัสผ่านสำหรับหน้าแรก..."
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#ffd700",
                        fontSize: "14px"
                      }}
                    />
                  </div>
                )}
                <div style={{ marginLeft: "28px", marginTop: "12px", paddingTop: "8px", borderTop: "1px dashed rgba(255,255,255,0.1)" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px", color: "#ffd700", fontWeight: "700" }}>
                    <input
                      type="checkbox"
                      checked={showChampionsOnHome}
                      onChange={(e) => setShowChampionsOnHome(e.target.checked)}
                      style={{ width: "16px", height: "16px", accentColor: "#ffd700", cursor: "pointer" }}
                    />
                    🏆 แสดงส่วนทำเนียบแชมป์ (4 คน) ในหน้าแรก
                  </label>
                  <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", marginLeft: "24px", display: "block", marginTop: "2px" }}>
                    หากติ๊กออก ส่วนทำเนียบแชมป์ 4 คนบนหน้าแรกจะไม่แสดงผล
                  </span>
                </div>
              </div>

              {/* Fan of the Year (/fan-of-the-year) Protection & Nav */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(0, 229, 255, 0.3)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: "#00e5ff" }}>
                  <input
                    type="checkbox"
                    checked={protectFoty}
                    onChange={(e) => setProtectFoty(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                  />
                  🏆 เปิดระบบรหัสผ่านสำหรับหน้าแฟนพันธุ์แท้แห่งปี (/fan-of-the-year)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 10px 28px" }}>
                  เมื่อเปิดใช้งาน ผู้เข้าชมหน้า /fan-of-the-year จะต้องกรอกรหัสผ่านก่อนเข้าดูตารางคะแนนแข่งขันและอันดับโพลล์ (กันสปอย)
                </p>
                {protectFoty && (
                  <div style={{ marginLeft: "28px", marginBottom: "12px" }}>
                    <input
                      type="text"
                      value={fotyPassword}
                      onChange={(e) => setFotyPassword(e.target.value)}
                      placeholder="กำหนดรหัสผ่านสำหรับหน้าแฟนพันธุ์แท้แห่งปี (/fan-of-the-year)..."
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#ffd700",
                        fontSize: "14px"
                      }}
                    />
                  </div>
                )}
                <div style={{ marginLeft: "28px", paddingTop: "8px", borderTop: "1px dashed rgba(255,255,255,0.1)", fontSize: "12px", color: "rgba(0, 229, 255, 0.8)" }}>
                  🔒 หน้าลับ: เข้าถึงผ่าน URL <code>/fan-of-the-year</code> โดยตรง (ไม่มีปุ่มหรือ Hyperlink บนหน้าเว็บ เพื่อป้องกันสปอยล์)
                </div>
              </div>

              {/* Ball Draw (/draw) Password Protection */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(0, 229, 255, 0.2)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "22px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: "#80d0ff" }}>
                  <input
                    type="checkbox"
                    checked={protectDraw}
                    onChange={(e) => setProtectDraw(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                  />
                  🔮 เปิดระบบรหัสผ่านสำหรับหน้าสุ่มโหล (/draw)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 10px 28px" }}>
                  เมื่อเปิดใช้งาน ผู้เข้าชมหน้าจำลองการจับลูกบอลจะต้องกรอกรหัสผ่านก่อนเข้าใช้งาน
                </p>
                {protectDraw && (
                  <div style={{ marginLeft: "28px" }}>
                    <input
                      type="text"
                      value={drawPassword}
                      onChange={(e) => setDrawPassword(e.target.value)}
                      placeholder="กำหนดรหัสผ่านสำหรับหน้าสุ่มโหล..."
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#ffd700",
                        fontSize: "14px"
                      }}
                    />
                  </div>
                )}
              </div>

              {/* History & Champions (/history, /champions) Password Protection */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(255, 215, 0, 0.3)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "22px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: "#ffd700" }}>
                  <input
                    type="checkbox"
                    checked={protectHistory}
                    onChange={(e) => setProtectHistory(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#ffd700", cursor: "pointer" }}
                  />
                  🏆 เปิดระบบรหัสผ่านสำหรับหน้าทำเนียบแชมป์ & สถิติเก่า (/history, /champions)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 10px 28px" }}>
                  เมื่อเปิดใช้งาน ผู้เข้าชมหน้าทำเนียบแชมป์จะต้องกรอกรหัสผ่านก่อนเข้าดูข้อมูล
                </p>
                {protectHistory && (
                  <div style={{ marginLeft: "28px" }}>
                    <input
                      type="text"
                      value={historyPassword}
                      onChange={(e) => setHistoryPassword(e.target.value)}
                      placeholder="กำหนดรหัสผ่านสำหรับหน้าทำเนียบแชมป์..."
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(255, 215, 0, 0.5)",
                        color: "#ffd700",
                        fontSize: "14px"
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Restrict / Question Archive Protection */}
              <div style={{
                background: "rgba(0, 229, 255, 0.05)",
                border: "1px solid rgba(0, 229, 255, 0.3)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "22px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: "#00e5ff" }}>
                  <input
                    type="checkbox"
                    checked={protectRestrict}
                    onChange={(e) => setProtectRestrict(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                  />
                  🔒 เปิดระบบรหัสผ่านสำหรับหน้าคลังคำถาม (/restrict, /restrict/question-archive)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 10px 28px" }}>
                  เมื่อเปิดใช้งาน ผู้เข้าชมหน้าคลังคำถามและข้อสอบย้อนหลังจะต้องกรอกรหัสผ่านก่อนเข้าดูข้อมูล
                </p>
                {protectRestrict && (
                  <div style={{ marginLeft: "28px" }}>
                    <input
                      type="text"
                      value={restrictPassword}
                      onChange={(e) => setRestrictPassword(e.target.value)}
                      placeholder="กำหนดรหัสผ่านสำหรับหน้าคลังคำถาม (/restrict)..."
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.5)",
                        color: "#00e5ff",
                        fontSize: "14px"
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Homepage & Trial FOTY Display Settings */}
              <div style={{ height: "1px", background: "rgba(255,255,255,0.1)", margin: "24px 0" }}></div>

              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#ffd700", marginBottom: "14px" }}>
                ⚔️ การแสดงผลตารางแฟนพันธุ์แท้แห่งปี 2026 และโพลล์บนหน้าแรก (/)
              </h3>

              {/* FOTY Qualifying Table on Home Toggle */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: showFotyQualifyingOnHome ? "1.5px solid rgba(0, 229, 255, 0.5)" : "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: showFotyQualifyingOnHome ? "#00e5ff" : "rgba(255,255,255,0.7)" }}>
                  <input
                    type="checkbox"
                    checked={showFotyQualifyingOnHome}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setShowFotyQualifyingOnHome(val);
                      handleSaveFotyRevealSettings({ showFotyQualifyingOnHome: val });
                    }}
                    style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                  />
                  <span>📊 เปิดแสดงตารางคะแนนแฟนพันธุ์แท้แห่งปี (รอบคัดเลือก / Qualifying) บนหน้าแรก</span>
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 0 28px" }}>
                  เมื่อเปิดใช้งาน หน้าแรกจะแสดงตารางคะแนนรอบคัดเลือก 22 คน เพื่อชิง 5 อันดับแรกสู่รอบชิงชนะเลิศ
                </p>
              </div>

              {/* Main Homepage Contestant Profiles Mode */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: showContestantsOnHome ? "1.5px solid rgba(0, 229, 255, 0.4)" : "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: showContestantsOnHome ? "#00e5ff" : "rgba(255,255,255,0.7)" }}>
                  <input
                    type="checkbox"
                    checked={showContestantsOnHome}
                    onChange={(e) => handleToggleContestantsOnHome(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                  />
                  <span>🎴 เปลี่ยนหน้าแรกเป็นหน้าข้อมูลผู้เข้าแข่งขัน (ไม่ต้องรอเปิดโหวตโพลล์)</span>
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 0 28px" }}>
                  เมื่อเปิดใช้งาน ผู้ชมเข้าหน้าแรก (/) จะเห็นการ์ดข้อมูลและประวัติผู้เข้าแข่งขันทั้งหมด พร้อมคลิปและคะแนนรอบเก็บทันที
                </p>
              </div>

              {/* Main Homepage Poll */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: showPollTable ? "1.5px solid rgba(255, 215, 0, 0.4)" : "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: showPollTable ? "#ffd700" : "rgba(255,255,255,0.7)" }}>
                  <input
                    type="checkbox"
                    checked={showPollTable}
                    onChange={(e) => handleTogglePollTable(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#ffd700", cursor: "pointer" }}
                  />
                  <span>🗳️ เปิดแสดงตารางอันดับโพลล์ (Fan Poll) ในหน้าแรกหลัก (/)</span>
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 0 28px" }}>
                  หากปิดใช้งาน หน้าแรกจะซ่อนตารางอันดับโพลล์ทั้งหมด
                </p>
              </div>

              {/* Trial FOTY Poll */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: showTrialPollTable ? "1.5px solid rgba(0, 229, 255, 0.4)" : "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "22px"
              }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "700", color: showTrialPollTable ? "#00e5ff" : "rgba(255,255,255,0.7)" }}>
                  <input
                    type="checkbox"
                    checked={showTrialPollTable}
                    onChange={(e) => handleToggleTrialPollTable(e.target.checked)}
                    style={{ width: "18px", height: "18px", accentColor: "#00e5ff", cursor: "pointer" }}
                  />
                  <span>🏁 เปิดแสดงตารางอันดับโพลล์ (Poll) ในหน้า Trial FOTY (/trial-foty)</span>
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "6px 0 0 28px" }}>
                  หากปิดใช้งาน หน้า <code>/trial-foty</code> จะซ่อนแท็บสลับและตารางอันดับโพลล์มหาชน
                </p>
              </div>

              {/* Custom Subtitles / Slogans Section */}
              <div style={{ height: "1px", background: "rgba(255,255,255,0.1)", margin: "24px 0" }}></div>

              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#00e5ff", marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>📝</span> ปรับแต่งข้อความคำเปรย / สโลแกนหน้าเว็บ (Subtitles & Slogans)
              </h3>

              {/* FOTY Subtitle */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(0, 229, 255, 0.35)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "800", color: "#00e5ff", marginBottom: "6px" }}>
                  🏆 คำเปรย แฟนพันธุ์แท้แห่งปี 2026 (/fan-of-the-year และหน้าแรก)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "0 0 10px 0" }}>
                  แสดงอยู่ใต้หัวข้อการแข่งขันแฟนพันธุ์แท้แห่งปี 2026
                </p>
                <textarea
                  rows={2}
                  value={fotySubtitle}
                  onChange={(e) => setFotySubtitle(e.target.value)}
                  placeholder="พิมพ์คำเปรยแฟนพันธุ์แท้แห่งปี..."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "rgba(0, 15, 30, 0.9)",
                    border: "1px solid rgba(0, 229, 255, 0.4)",
                    color: "#ffffff",
                    fontSize: "14px",
                    lineHeight: "1.5",
                    resize: "vertical",
                  }}
                />
              </div>

              {/* Tournament Subtitle */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(255, 136, 0, 0.35)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "800", color: "#ffa940", marginBottom: "6px" }}>
                  ⚔️ คำเปรย แฟนพันธุ์แท้ ทัวร์นาเมนต์ (/tournament)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "0 0 10px 0" }}>
                  แสดงอยู่ใต้หัวข้อใหญ่ในหน้าแรกของทัวร์นาเมนต์
                </p>
                <textarea
                  rows={2}
                  value={tournamentSubtitle}
                  onChange={(e) => setTournamentSubtitle(e.target.value)}
                  placeholder="พิมพ์คำเปรยทัวร์นาเมนต์..."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "rgba(0, 15, 30, 0.9)",
                    border: "1px solid rgba(255, 136, 0, 0.4)",
                    color: "#ffffff",
                    fontSize: "14px",
                    lineHeight: "1.5",
                    resize: "vertical",
                  }}
                />
              </div>

              {/* Trial FOTY Subtitle */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(255, 215, 0, 0.35)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "800", color: "#ffd700", marginBottom: "6px" }}>
                  🌟 คำเปรย งุ่นง่าน Of The Year (/trial-foty)
                </label>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "0 0 10px 0" }}>
                  แสดงอยู่ใต้หัวข้อใหญ่ในหน้าแรกของ Trial FOTY (สามารถแก้ไขจากหน้า /trial-foty/admin ได้เช่นกัน)
                </p>
                <textarea
                  rows={2}
                  value={trialSubtitle}
                  onChange={(e) => setTrialSubtitle(e.target.value)}
                  placeholder="พิมพ์คำเปรย Trial FOTY..."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "rgba(0, 15, 30, 0.9)",
                    border: "1px solid rgba(255, 215, 0, 0.4)",
                    color: "#ffffff",
                    fontSize: "14px",
                    lineHeight: "1.5",
                    resize: "vertical",
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "22px" }}>
                <button
                  type="button"
                  disabled={savingSubtitles}
                  onClick={handleSaveSubtitles}
                  style={{
                    padding: "10px 24px",
                    borderRadius: "8px",
                    background: "linear-gradient(90deg, #00e5ff 0%, #0077b6 100%)",
                    border: "none",
                    color: "#030814",
                    fontSize: "14px",
                    fontWeight: "900",
                    cursor: savingSubtitles ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 0 15px rgba(0, 229, 255, 0.3)",
                  }}
                >
                  {savingSubtitles ? "⏳ กำลังบันทึก..." : "💾 บันทึกคำเปรยทั้งหมด"}
                </button>
              </div>

              {/* Tellme Popular Vote & FOTY Poll Section */}
              <div style={{ height: "1px", background: "rgba(255,255,255,0.1)", margin: "24px 0" }}></div>

              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#ff758f", marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>💄</span> ระบบโหวต Tellme (/fav-fan) และโพลล์แห่งปี (/poll)
              </h3>

              {/* Fav Fan (Tellme) Settings */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(255, 117, 143, 0.35)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "16px"
              }}>
                <div style={{ fontSize: "14px", fontWeight: "800", color: "#ff758f", marginBottom: "10px" }}>
                  💄 โหวตสุดยอดแฟนพันธุ์แท้ที่คุณชื่นชอบกับ Tellme (/fav-fan)
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginLeft: "6px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "14px", fontWeight: "600", color: "#ffffff" }}>
                    <input
                      type="checkbox"
                      checked={showFavFanInNav}
                      onChange={(e) => setShowFavFanInNav(e.target.checked)}
                      style={{ width: "18px", height: "18px", accentColor: "#ff758f", cursor: "pointer" }}
                    />
                    <span>แสดงเมนู /fav-fan (โหวต Tellme) บนแถบนำทาง (Navbar)</span>
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "14px", fontWeight: "600", color: "#ff758f" }}>
                    <input
                      type="checkbox"
                      checked={favFanVotingOpen}
                      onChange={(e) => setFavFanVotingOpen(e.target.checked)}
                      style={{ width: "18px", height: "18px", accentColor: "#ff758f", cursor: "pointer" }}
                    />
                    <span>เปิดรับการโหวต Tellme (/fav-fan)</span>
                  </label>
                </div>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "8px 0 0 34px" }}>
                  หากปิดโหวต ผู้ชมจะเห็นหน้าสรุปผลโหวตและข้อความปิดรับโหวตชั่วคราว
                </p>
              </div>

              {/* FOTY Poll Settings */}
              <div style={{
                background: "rgba(0, 15, 30, 0.6)",
                border: "1px solid rgba(255, 215, 0, 0.35)",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "22px"
              }}>
                <div style={{ fontSize: "14px", fontWeight: "800", color: "#ffd700", marginBottom: "10px" }}>
                  🗳️ โพลล์แห่งปี FAN OF THE YEAR 2026 (/poll)
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginLeft: "6px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "14px", fontWeight: "600", color: "#ffffff" }}>
                    <input
                      type="checkbox"
                      checked={showPollInNav}
                      onChange={(e) => setShowPollInNav(e.target.checked)}
                      style={{ width: "18px", height: "18px", accentColor: "#ffd700", cursor: "pointer" }}
                    />
                    <span>แสดงเมนู /poll (โพลล์แห่งปี) บนแถบนำทาง (Navbar)</span>
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "14px", fontWeight: "600", color: "#ffd700" }}>
                    <input
                      type="checkbox"
                      checked={pollVotingOpen}
                      onChange={(e) => setPollVotingOpen(e.target.checked)}
                      style={{ width: "18px", height: "18px", accentColor: "#ffd700", cursor: "pointer" }}
                    />
                    <span>เปิดรับการโหวตโพลล์แห่งปี (/poll)</span>
                  </label>
                </div>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "8px 0 0 34px" }}>
                  หากปิดโหวต ผู้ชมจะเห็นผลอันดับโพลล์รวมและไม่สามารถส่งบัตรลงคะแนนใหม่ได้
                </p>
              </div>

              {settingsNotice && (
                <div style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: settingsNotice.startsWith("✅") ? "rgba(34, 197, 94, 0.15)" : "rgba(255, 77, 79, 0.15)",
                  color: settingsNotice.startsWith("✅") ? "#86efac" : "#ff7875",
                  fontWeight: "600",
                  fontSize: "14px",
                  marginBottom: "16px"
                }}>
                  {settingsNotice}
                </div>
              )}

              <button
                type="submit"
                style={{
                  width: "100%",
                  padding: "12px 20px",
                  borderRadius: "8px",
                  background: "linear-gradient(90deg, #00e5ff 0%, #0077b6 100%)",
                  color: "#030812",
                  fontSize: "16px",
                  fontWeight: "800",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                💾 บันทึกการตั้งค่าทั้งหมด
              </button>
            </form>

            {/* Danger Zone: Reset Competition */}
            <div style={{
              marginTop: "24px",
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              borderRadius: "16px",
              padding: "20px"
            }}>
              <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#fca5a5", marginBottom: "8px" }}>
                ⚠️ จัดการและรีเซ็ตการแข่งขัน (Tournament Reset)
              </h3>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", marginBottom: "16px", lineHeight: "1.5" }}>
                ใช้เมื่อต้องการเริ่มรอบการแข่งขันใหม่ สามารถเลือกล้างเฉพาะคะแนน (คงรายชื่อและรูปไว้) หรือล้างข้อมูลทั้งหมดได้
              </p>
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                style={{
                  padding: "10px 20px",
                  borderRadius: "8px",
                  background: "linear-gradient(90deg, #ef4444 0%, #dc2626 100%)",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: "800",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 0 15px rgba(239, 68, 68, 0.4)"
                }}
              >
                ⚠️ เปิดเมนูรีเซ็ตการแข่งขัน
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 5: HISTORY & HALL OF FAME MANAGEMENT
           ======================================================== */}
        {activeTab === "history" && (
          <div>
            {/* Header / Intro banner */}
            <div style={{
              background: "linear-gradient(135deg, rgba(255, 215, 0, 0.12) 0%, rgba(0, 229, 255, 0.08) 100%)",
              border: "1px solid rgba(255, 215, 0, 0.35)",
              borderRadius: "16px",
              padding: "22px 26px",
              marginBottom: "24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px"
            }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#ffd700", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "10px" }}>
                  <span>🏆</span> จัดการทำเนียบแชมป์ & สถิติการแข่งขันย้อนหลัง
                </h2>
                <p style={{ margin: 0, fontSize: "14px", color: "rgba(255,255,255,0.75)", lineHeight: "1.5" }}>
                  ตั้งค่าเปิด/ปิดการแสดงผลแต่ละปี (2021 - 2024), แก้ไขข้อมูลสุดยอดแฟนพันธุ์แท้ และปรับแต่งคะแนนการแข่งขันในอดีต
                </p>
              </div>

              <Link
                href="/history"
                target="_blank"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 18px",
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)",
                  color: "#050b14",
                  fontSize: "13px",
                  fontWeight: "800",
                  textDecoration: "none",
                  boxShadow: "0 0 15px rgba(255, 215, 0, 0.35)",
                  transition: "all 0.2s ease"
                }}
              >
                <span>↗️</span> ดูหน้าทำเนียบแชมป์จริง
              </Link>
            </div>

            {/* Notification message */}
            {historyAdminNotice && (
              <div style={{
                background: "rgba(16, 185, 129, 0.2)",
                border: "1px solid #10b981",
                color: "#6ee7b7",
                borderRadius: "10px",
                padding: "12px 18px",
                marginBottom: "20px",
                fontWeight: "700",
                fontSize: "14px",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}>
                {historyAdminNotice}
              </div>
            )}

            {/* CARD 1: เปิด/ปิด การแสดงผลแต่ละปี */}
            <div style={{
              background: "linear-gradient(145deg, rgba(16, 32, 60, 0.8) 0%, rgba(10, 20, 40, 0.9) 100%)",
              border: "1px solid rgba(255, 215, 0, 0.3)",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "24px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#ffd700", margin: "0 0 4px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>👁️</span> ติ๊กเปิด / ปิด การแสดงผลคะแนนและแชมป์แต่ละปี
                  </h3>
                  <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>
                    ปีที่ถูกปิดการแสดงผล จะไม่ปรากฏทั้งการ์ดทำเนียบแชมป์และแท็บตารางคะแนนในหน้า /history
                  </p>
                </div>
              </div>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "16px"
              }}>
                {["2024", "2023", "2022", "2021"].map((yr) => {
                  const isEnabled = adminHistoryData?.enabledYears?.[yr] !== false;
                  const champ = adminHistoryData?.champions?.find((c) => String(c.year) === yr);

                  return (
                    <div
                      key={yr}
                      style={{
                        background: isEnabled ? "rgba(0, 229, 255, 0.05)" : "rgba(239, 68, 68, 0.05)",
                        border: isEnabled ? "1px solid rgba(0, 229, 255, 0.35)" : "1px solid rgba(239, 68, 68, 0.3)",
                        borderRadius: "12px",
                        padding: "16px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "12px",
                        transition: "all 0.2s ease"
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                          <span style={{ fontSize: "18px", fontWeight: "800", color: "#ffd700" }}>
                            ปี {yr}
                          </span>
                          <span style={{
                            fontSize: "11px",
                            fontWeight: "800",
                            padding: "3px 8px",
                            borderRadius: "12px",
                            background: isEnabled ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)",
                            color: isEnabled ? "#34d399" : "#f87171",
                            border: isEnabled ? "1px solid #10b981" : "1px solid #ef4444"
                          }}>
                            {isEnabled ? "🟢 เปิดแสดงผล" : "🔴 ปิดการแสดงผล"}
                          </span>
                        </div>

                        {champ ? (
                          <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)" }}>
                            <span style={{ fontWeight: "700", color: "#67e8f9" }}>{champ.nickname ? `${champ.name} (${champ.nickname})` : champ.name}</span>
                            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", marginTop: "2px" }}>
                              หัวข้อ: {champ.topic}
                            </div>
                          </div>
                        ) : (
                          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>ไม่มีข้อมูลแชมป์</div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleYearVisibility(yr)}
                        disabled={savingHistoryAdmin}
                        style={{
                          width: "100%",
                          padding: "8px 14px",
                          borderRadius: "8px",
                          fontSize: "13px",
                          fontWeight: "700",
                          cursor: savingHistoryAdmin ? "not-allowed" : "pointer",
                          border: "none",
                          background: isEnabled
                            ? "linear-gradient(90deg, rgba(239, 68, 68, 0.25) 0%, rgba(220, 38, 38, 0.35) 100%)"
                            : "linear-gradient(90deg, rgba(16, 185, 129, 0.25) 0%, rgba(5, 150, 105, 0.35) 100%)",
                          color: isEnabled ? "#fca5a5" : "#6ee7b7",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px",
                          transition: "all 0.15s ease"
                        }}
                      >
                        {isEnabled ? "คลิกเพื่อปิดการแสดงผล" : "คลิกเพื่อเปิดการแสดงผล"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CARD 2: แก้ไขตารางคะแนนย้อนหลัง & รอบประจำสัปดาห์ */}
            <div style={{
              background: "linear-gradient(145deg, rgba(16, 32, 60, 0.8) 0%, rgba(10, 20, 40, 0.9) 100%)",
              border: "1px solid rgba(0, 229, 255, 0.25)",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "24px"
            }}>
              {/* Sub-tab selection between Qualifying and Audition */}
              <div style={{ display: "flex", gap: "10px", marginBottom: "20px", borderBottom: "1px solid rgba(255,255,255,0.12)", paddingBottom: "14px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => {
                    setHistorySubTab("qualifying");
                    setEditingAuditionIdx(null);
                  }}
                  style={{
                    padding: "9px 20px",
                    borderRadius: "10px",
                    fontSize: "13.5px",
                    fontWeight: "800",
                    border: "none",
                    cursor: "pointer",
                    background: historySubTab === "qualifying" ? "linear-gradient(135deg, #00e5ff 0%, #0077b6 100%)" : "rgba(255,255,255,0.06)",
                    color: historySubTab === "qualifying" ? "#030814" : "rgba(255,255,255,0.7)",
                    boxShadow: historySubTab === "qualifying" ? "0 0 15px rgba(0, 229, 255, 0.4)" : "none",
                    transition: "all 0.15s ease",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <span>🏆</span> รอบคัดเลือกแห่งปี (Qualifying)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHistorySubTab("audition");
                    setEditingContestantIdx(null);
                    if (selectedAdminYear === "2021") {
                      setSelectedAdminYear("2024");
                    }
                  }}
                  style={{
                    padding: "9px 20px",
                    borderRadius: "10px",
                    fontSize: "13.5px",
                    fontWeight: "800",
                    border: "none",
                    cursor: "pointer",
                    background: historySubTab === "audition" ? "linear-gradient(135deg, #52c41a 0%, #237804 100%)" : "rgba(255,255,255,0.06)",
                    color: historySubTab === "audition" ? "#ffffff" : "rgba(255,255,255,0.7)",
                    boxShadow: historySubTab === "audition" ? "0 0 15px rgba(82, 196, 26, 0.45)" : "none",
                    transition: "all 0.15s ease",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <span>📺</span> รอบประจำสัปดาห์ (Audition) — ใส่รูปผู้ตกรอบ & ผู้เข้าแข่งขัน
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "12px" }}>
                <div>
                  <h3 style={{ fontSize: "17px", fontWeight: "800", color: historySubTab === "audition" ? "#86efac" : "#80d0ff", margin: "0 0 4px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>{historySubTab === "audition" ? "📺" : "📊"}</span> {historySubTab === "audition" ? `จัดการรูปภาพ & ผู้เข้าแข่งขันรอบประจำสัปดาห์ (ปี ${selectedAdminYear})` : `แก้ไขตารางคะแนนย้อนหลัง (ปี ${selectedAdminYear})`}
                  </h3>
                  <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>
                    {historySubTab === "audition"
                      ? "ใส่ URL รูปภาพ (Google Photos) ให้ผู้เข้าแข่งขัน โดยเฉพาะคนที่ตกรอบประจำสัปดาห์ เพื่อให้มีรูปโชว์ในสถิติและหน้าประวัติศาสตร์"
                      : "เลือกปีการแข่งขันที่ต้องการแก้ไขคะแนน หรือปรับปรุงรายละเอียดผู้เข้าแข่งขันในรอบคัดเลือก"}
                  </p>
                </div>

                {/* Year Selection Pills */}
                <div style={{ display: "flex", gap: "8px", background: "rgba(3, 8, 20, 0.8)", padding: "4px", borderRadius: "10px", border: "1px solid rgba(0, 229, 255, 0.2)" }}>
                  {(historySubTab === "audition" ? ["2026", "2024", "2023", "2022"] : ["2024", "2023", "2022", "2021"]).map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setSelectedAdminYear(yr);
                        setEditingContestantIdx(null);
                        setEditingAuditionIdx(null);
                      }}
                      style={{
                        padding: "7px 16px",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: "700",
                        border: "none",
                        cursor: "pointer",
                        background: selectedAdminYear === yr
                          ? historySubTab === "audition" ? "linear-gradient(135deg, #52c41a 0%, #237804 100%)" : "linear-gradient(135deg, #00e5ff 0%, #0088cc 100%)"
                          : "transparent",
                        color: selectedAdminYear === yr ? "#ffffff" : "rgba(255,255,255,0.7)",
                        boxShadow: selectedAdminYear === yr
                          ? historySubTab === "audition" ? "0 0 10px rgba(82, 196, 26, 0.4)" : "0 0 10px rgba(0, 229, 255, 0.4)"
                          : "none",
                        transition: "all 0.15s ease"
                      }}
                    >
                      ปี {yr}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUB-TAB 1: QUALIFYING ROUND */}
              {historySubTab === "qualifying" && (
                <div>
                  {/* Contestant Edit Form Drawer / Box (when editing) */}
                  {editingContestantIdx !== null && (
                <div style={{
                  background: "linear-gradient(135deg, rgba(0, 229, 255, 0.08) 0%, rgba(255, 215, 0, 0.06) 100%)",
                  border: "2px solid #00e5ff",
                  borderRadius: "14px",
                  padding: "20px",
                  marginBottom: "24px",
                  boxShadow: "0 0 25px rgba(0, 229, 255, 0.25)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span style={{ fontSize: "20px" }}>✏️</span>
                      <div>
                        <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "800", color: "#ffd700" }}>
                          แก้ไขคะแนน: {contestantFormData.nickname ? `${contestantFormData.name} (${contestantFormData.nickname})` : contestantFormData.name}
                        </h4>
                        <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>
                          หัวข้อ: {contestantFormData.topic} | ปี {selectedAdminYear}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingContestantIdx(null)}
                      style={{
                        background: "rgba(255,255,255,0.1)",
                        border: "none",
                        color: "#fff",
                        padding: "6px 12px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "12px"
                      }}
                    >
                      ✕ ยกเลิก
                    </button>
                  </div>

                  <form onSubmit={handleSaveHistoryContestant}>
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: "14px",
                      marginBottom: "16px"
                    }}>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                          ชื่อจริง
                        </label>
                        <input
                          type="text"
                          value={contestantFormData.name}
                          onChange={(e) => setContestantFormData({ ...contestantFormData, name: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#fff",
                            fontSize: "13px"
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                          ชื่อเล่น
                        </label>
                        <input
                          type="text"
                          value={contestantFormData.nickname}
                          onChange={(e) => setContestantFormData({ ...contestantFormData, nickname: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#fff",
                            fontSize: "13px"
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                          หัวข้อแฟนพันธุ์แท้
                        </label>
                        <input
                          type="text"
                          value={contestantFormData.topic}
                          onChange={(e) => setContestantFormData({ ...contestantFormData, topic: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#ffd700",
                            fontSize: "13px",
                            fontWeight: "600"
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                          อันดับคะแนน (Rank)
                        </label>
                        <input
                          type="text"
                          value={contestantFormData.rank}
                          onChange={(e) => setContestantFormData({ ...contestantFormData, rank: e.target.value })}
                          placeholder="เช่น 1 หรือ 10 (ร่วม)"
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#fff",
                            fontSize: "13px"
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                          ลำดับการแข่งขัน (Order)
                        </label>
                        <input
                          type="number"
                          value={contestantFormData.order}
                          onChange={(e) => setContestantFormData({ ...contestantFormData, order: e.target.value })}
                          placeholder="เช่น 1, 2, 3..."
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#fff",
                            fontSize: "13px"
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                          อันดับผลโพล (Poll Rank)
                        </label>
                        <input
                          type="number"
                          value={contestantFormData.pollRank}
                          onChange={(e) => setContestantFormData({ ...contestantFormData, pollRank: e.target.value })}
                          placeholder="เช่น 1, 2, 3..."
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#fff",
                            fontSize: "13px"
                          }}
                        />
                      </div>

                      <div style={{ gridColumn: "span 2" }}>
                        <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                          URL รูปภาพผู้เข้าแข่งขัน
                        </label>
                        <input
                          type="text"
                          value={contestantFormData.image || ""}
                          onChange={(e) => setContestantFormData({ ...contestantFormData, image: e.target.value })}
                          placeholder="https://... หรือเว้นว่างเพื่อใช้ Avatar เริ่มต้น"
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            background: "#050b14",
                            border: "1px solid rgba(0, 229, 255, 0.4)",
                            color: "#fff",
                            fontSize: "13px"
                          }}
                        />
                      </div>
                    </div>

                    {/* Scores row */}
                    <div style={{
                      background: "rgba(3, 8, 20, 0.6)",
                      border: "1px solid rgba(0, 229, 255, 0.2)",
                      borderRadius: "10px",
                      padding: "16px",
                      marginBottom: "18px"
                    }}>
                      <div style={{ fontSize: "13px", fontWeight: "700", color: "#67e8f9", marginBottom: "12px" }}>
                        🎯 คะแนนแต่ละหมวดการแข่งขัน (รอบคัดเลือก)
                      </div>
                      <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                        gap: "12px",
                        alignItems: "end"
                      }}>
                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#cbd5e1", marginBottom: "4px" }}>
                            3 วินาที (25)
                          </label>
                          <input
                            type="number"
                            value={contestantFormData.scores["3sec"]}
                            onChange={(e) => {
                              const v = e.target.value === "" ? "" : Number(e.target.value);
                              const newScores = { ...contestantFormData.scores, "3sec": v };
                              const total = [newScores["3sec"], newScores.qa, newScores.jigsaw, newScores.attribute]
                                .reduce((acc, n) => acc + (typeof n === "number" && !isNaN(n) ? n : 0), 0);
                              setContestantFormData({ ...contestantFormData, scores: newScores, totalScore: total });
                            }}
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#081326",
                              border: "1px solid rgba(0, 229, 255, 0.4)",
                              color: "#fff",
                              fontSize: "14px",
                              fontWeight: "700",
                              textAlign: "center"
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#cbd5e1", marginBottom: "4px" }}>
                            คำถาม-คำตอบ (25)
                          </label>
                          <input
                            type="number"
                            value={contestantFormData.scores.qa}
                            onChange={(e) => {
                              const v = e.target.value === "" ? "" : Number(e.target.value);
                              const newScores = { ...contestantFormData.scores, qa: v };
                              const total = [newScores["3sec"], newScores.qa, newScores.jigsaw, newScores.attribute]
                                .reduce((acc, n) => acc + (typeof n === "number" && !isNaN(n) ? n : 0), 0);
                              setContestantFormData({ ...contestantFormData, scores: newScores, totalScore: total });
                            }}
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#081326",
                              border: "1px solid rgba(0, 229, 255, 0.4)",
                              color: "#fff",
                              fontSize: "14px",
                              fontWeight: "700",
                              textAlign: "center"
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#cbd5e1", marginBottom: "4px" }}>
                            จิ๊กซอว์ (25)
                          </label>
                          <input
                            type="number"
                            value={contestantFormData.scores.jigsaw}
                            onChange={(e) => {
                              const v = e.target.value === "" ? "" : Number(e.target.value);
                              const newScores = { ...contestantFormData.scores, jigsaw: v };
                              const total = [newScores["3sec"], newScores.qa, newScores.jigsaw, newScores.attribute]
                                .reduce((acc, n) => acc + (typeof n === "number" && !isNaN(n) ? n : 0), 0);
                              setContestantFormData({ ...contestantFormData, scores: newScores, totalScore: total });
                            }}
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#081326",
                              border: "1px solid rgba(0, 229, 255, 0.4)",
                              color: "#fff",
                              fontSize: "14px",
                              fontWeight: "700",
                              textAlign: "center"
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#cbd5e1", marginBottom: "4px" }}>
                            คุณสมบัติ (25)
                          </label>
                          <input
                            type="number"
                            value={contestantFormData.scores.attribute}
                            onChange={(e) => {
                              const v = e.target.value === "" ? "" : Number(e.target.value);
                              const newScores = { ...contestantFormData.scores, attribute: v };
                              const total = [newScores["3sec"], newScores.qa, newScores.jigsaw, newScores.attribute]
                                .reduce((acc, n) => acc + (typeof n === "number" && !isNaN(n) ? n : 0), 0);
                              setContestantFormData({ ...contestantFormData, scores: newScores, totalScore: total });
                            }}
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "#081326",
                              border: "1px solid rgba(0, 229, 255, 0.4)",
                              color: "#fff",
                              fontSize: "14px",
                              fontWeight: "700",
                              textAlign: "center"
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#ffd700", fontWeight: "800", marginBottom: "4px" }}>
                            คะแนนรวม (Total)
                          </label>
                          <input
                            type="number"
                            value={contestantFormData.totalScore}
                            onChange={(e) => setContestantFormData({ ...contestantFormData, totalScore: Number(e.target.value) || 0 })}
                            style={{
                              width: "100%",
                              padding: "8px 10px",
                              borderRadius: "6px",
                              background: "rgba(255, 215, 0, 0.15)",
                              border: "1px solid #ffd700",
                              color: "#ffd700",
                              fontSize: "15px",
                              fontWeight: "900",
                              textAlign: "center"
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        type="submit"
                        disabled={savingHistoryAdmin}
                        style={{
                          padding: "10px 22px",
                          borderRadius: "8px",
                          background: "linear-gradient(135deg, #00e5ff 0%, #0077b6 100%)",
                          color: "#030814",
                          fontSize: "14px",
                          fontWeight: "800",
                          border: "none",
                          cursor: savingHistoryAdmin ? "not-allowed" : "pointer",
                          boxShadow: "0 0 15px rgba(0, 229, 255, 0.4)"
                        }}
                      >
                        {savingHistoryAdmin ? "⏳ กำลังบันทึก..." : "💾 บันทึกคะแนนลงตาราง"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingContestantIdx(null)}
                        style={{
                          padding: "10px 18px",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.08)",
                          color: "#fff",
                          fontSize: "14px",
                          border: "1px solid rgba(255,255,255,0.2)",
                          cursor: "pointer"
                        }}
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Table of Contestants for Selected Year */}
              <div style={{ overflowX: "auto", borderRadius: "10px", border: "1px solid rgba(0, 229, 255, 0.2)" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
                  <thead>
                    <tr style={{ background: "rgba(0, 229, 255, 0.1)", color: "#80d0ff", borderBottom: "1px solid rgba(0, 229, 255, 0.25)" }}>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "70px" }}>อันดับ</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "75px" }}>ลำดับแข่ง</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "75px" }}>อันดับโพล</th>
                      <th style={{ padding: "10px 14px" }}>ผู้เข้าแข่งขัน & หัวข้อ</th>
                      <th style={{ padding: "10px 10px", textAlign: "center", width: "65px" }}>3 วิ</th>
                      <th style={{ padding: "10px 10px", textAlign: "center", width: "75px" }}>ถาม-ตอบ</th>
                      <th style={{ padding: "10px 10px", textAlign: "center", width: "70px" }}>จิ๊กซอว์</th>
                      <th style={{ padding: "10px 10px", textAlign: "center", width: "75px" }}>คุณสมบัติ</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "80px", color: "#ffd700", fontWeight: "800" }}>รวม</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", width: "100px" }}>การจัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const season = adminHistoryData?.seasons?.[selectedAdminYear];
                      const qList = season?.qualifying || [];

                      if (qList.length === 0) {
                        return (
                          <tr>
                            <td colSpan="10" style={{ padding: "30px", textAlign: "center", color: "rgba(255,255,255,0.5)" }}>
                              ไม่มีข้อมูลการแข่งขันสำหรับปี {selectedAdminYear}
                            </td>
                          </tr>
                        );
                      }

                      return qList.map((player, idx) => {
                        const isBeingEdited = editingContestantIdx === idx;
                        return (
                          <tr
                            key={idx}
                            style={{
                              borderBottom: "1px solid rgba(255,255,255,0.06)",
                              background: isBeingEdited ? "rgba(0, 229, 255, 0.12)" : idx % 2 === 0 ? "rgba(3, 8, 20, 0.4)" : "rgba(8, 19, 38, 0.4)",
                              transition: "all 0.15s ease"
                            }}
                          >
                            <td style={{ padding: "10px 12px", textAlign: "center", fontWeight: "800", color: "#ffd700" }}>
                              {player.rank || "-"}
                            </td>
                            <td style={{ padding: "10px 12px", textAlign: "center", color: "rgba(255,255,255,0.7)" }}>
                              {player.order !== undefined ? `#${player.order}` : "-"}
                            </td>
                            <td style={{ padding: "10px 12px", textAlign: "center" }}>
                              <span style={{
                                padding: "2px 6px",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: "700",
                                background: player.pollRank && Number(player.pollRank) <= 5 ? "rgba(255, 215, 0, 0.15)" : "rgba(0, 229, 255, 0.08)",
                                color: player.pollRank && Number(player.pollRank) <= 5 ? "#ffd700" : "#67e8f9",
                                border: player.pollRank && Number(player.pollRank) <= 5 ? "1px solid rgba(255, 215, 0, 0.4)" : "1px solid rgba(0, 229, 255, 0.2)"
                              }}>
                                {player.pollRank ? `#${player.pollRank}` : "-"}
                              </span>
                            </td>
                            <td style={{ padding: "10px 14px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <div style={{
                                  width: "32px",
                                  height: "32px",
                                  borderRadius: "50%",
                                  overflow: "hidden",
                                  background: "rgba(0, 229, 255, 0.1)",
                                  border: "1px solid rgba(0, 229, 255, 0.3)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  flexShrink: 0
                                }}>
                                  <AdminPhotoPreview src={player.image} name={player.name} size={32} />
                                </div>
                                <div>
                                  <div style={{ fontWeight: "700", color: "#fff", fontSize: "13px" }}>
                                    {player.name} {player.nickname && <span style={{ color: "#ffd700", fontSize: "12px" }}>({player.nickname})</span>}
                                  </div>
                                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>
                                    {player.topic}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: "10px", textAlign: "center", color: "#e2e8f0" }}>{player.scores?.["3sec"] ?? 0}</td>
                            <td style={{ padding: "10px", textAlign: "center", color: "#e2e8f0" }}>{player.scores?.qa ?? 0}</td>
                            <td style={{ padding: "10px", textAlign: "center", color: "#e2e8f0" }}>{player.scores?.jigsaw ?? 0}</td>
                            <td style={{ padding: "10px", textAlign: "center", color: "#e2e8f0" }}>{player.scores?.attribute ?? 0}</td>
                            <td style={{ padding: "10px 12px", textAlign: "center", fontWeight: "800", color: "#ffd700", fontSize: "14px" }}>
                              {player.totalScore ?? 0}
                            </td>
                            <td style={{ padding: "10px 12px", textAlign: "center" }}>
                              <button
                                type="button"
                                onClick={() => handleSelectContestantForEdit(idx, player)}
                                style={{
                                  padding: "5px 10px",
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  background: isBeingEdited ? "rgba(0, 229, 255, 0.3)" : "rgba(0, 229, 255, 0.12)",
                                  color: "#00e5ff",
                                  border: "1px solid rgba(0, 229, 255, 0.4)",
                                  cursor: "pointer",
                                  transition: "all 0.15s ease"
                                }}
                              >
                                {isBeingEdited ? "กำลังแก้ไข" : "✏️ แก้ไข"}
                              </button>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: AUDITION ROUND (รอบประจำสัปดาห์ & จัดการรูปผู้ตกรอบ) */}
          {historySubTab === "audition" && (() => {
            const season = adminHistoryData?.seasons?.[selectedAdminYear];
            const audList = season?.audition || [];

            if (selectedAdminYear === "2021" || audList.length === 0) {
              return (
                <div style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  background: "rgba(3, 8, 20, 0.5)",
                  borderRadius: "14px",
                  border: "1px dashed rgba(82, 196, 26, 0.4)",
                  margin: "10px 0"
                }}>
                  <div style={{ fontSize: "36px", marginBottom: "10px" }}>ℹ️</div>
                  <h4 style={{ fontSize: "16px", color: "#86efac", margin: "0 0 6px 0" }}>
                    ปี {selectedAdminYear} ไม่มีการแข่งขันรอบประจำสัปดาห์ (Audition)
                  </h4>
                  <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", margin: "0 0 16px 0" }}>
                    {selectedAdminYear === "2021"
                      ? "การแข่งขันปี 2021 เริ่มต้นที่รอบคัดเลือกแห่งปี (16 คน) ทันที ท่านสามารถแก้ไขรูปภาพและข้อมูลได้ที่แท็บ 'รอบคัดเลือกแห่งปี (Qualifying)'"
                      : `ไม่พบข้อมูลรอบประจำสัปดาห์สำหรับปี ${selectedAdminYear}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setHistorySubTab("qualifying")}
                    style={{
                      padding: "8px 20px",
                      borderRadius: "8px",
                      background: "linear-gradient(135deg, #00e5ff 0%, #0088cc 100%)",
                      color: "#030814",
                      fontWeight: "800",
                      fontSize: "13px",
                      border: "none",
                      cursor: "pointer"
                    }}
                  >
                    👉 ไปที่แท็บรอบคัดเลือกแห่งปี (Qualifying)
                  </button>
                </div>
              );
            }

            const isContestantEliminated = (c) => {
              if (c.final === "ผิด" || c.final === "-") return true;
              if (c.note && c.note.includes("สละสิทธิ์")) return true;
              const inQual = season?.qualifying?.some((q) => q.name === c.name);
              if (!inQual && c.final !== "ถูก") return true;
              return false;
            };

            const eliminatedList = audList.filter(isContestantEliminated);
            const noPhotoList = audList.filter((c) => !c.image || !c.image.startsWith("http"));
            const hasPhotoList = audList.filter((c) => c.image && c.image.startsWith("http"));

            const filteredAudList = audList.filter((c) => {
              if (auditionFilter === "eliminated" && !isContestantEliminated(c)) return false;
              if (auditionFilter === "noPhoto" && c.image && c.image.startsWith("http")) return false;
              if (auditionFilter === "hasPhoto" && (!c.image || !c.image.startsWith("http"))) return false;

              if (auditionSearch.trim()) {
                const q = auditionSearch.trim().toLowerCase();
                const matchName = (c.name || "").toLowerCase().includes(q);
                const matchNick = (c.nickname || "").toLowerCase().includes(q);
                const matchTopic = (c.topic || "").toLowerCase().includes(q);
                const matchEp = String(c.episode || "").includes(q);
                if (!matchName && !matchNick && !matchTopic && !matchEp) return false;
              }
              return true;
            });

            return (
              <div>
                {/* Audition Edit Drawer / Box (when editing) */}
                {editingAuditionIdx !== null && (
                  <div style={{
                    background: "linear-gradient(135deg, rgba(82, 196, 26, 0.1) 0%, rgba(0, 229, 255, 0.08) 100%)",
                    border: "2px solid #52c41a",
                    borderRadius: "14px",
                    padding: "20px",
                    marginBottom: "24px",
                    boxShadow: "0 0 25px rgba(82, 196, 26, 0.3)"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "20px" }}>✏️</span>
                        <div>
                          <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "800", color: "#86efac" }}>
                            แก้ไขข้อมูลรอบประจำสัปดาห์: {auditionFormData.nickname ? `${auditionFormData.name} (${auditionFormData.nickname})` : auditionFormData.name}
                          </h4>
                          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>
                            EP.{auditionFormData.episode} | หัวข้อ: {auditionFormData.topic} | ปี {selectedAdminYear}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingAuditionIdx(null)}
                        style={{
                          background: "rgba(255,255,255,0.1)",
                          border: "none",
                          color: "#fff",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px"
                        }}
                      >
                        ✕ ยกเลิก
                      </button>
                    </div>

                    <form onSubmit={handleSaveAuditionContestant}>
                      <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: "14px",
                        marginBottom: "16px"
                      }}>
                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#86efac", fontWeight: "700", marginBottom: "4px" }}>
                            ชื่อจริง
                          </label>
                          <input
                            type="text"
                            value={auditionFormData.name}
                            onChange={(e) => setAuditionFormData({ ...auditionFormData, name: e.target.value })}
                            style={{
                              width: "100%",
                              padding: "9px 12px",
                              borderRadius: "8px",
                              background: "#050b14",
                              border: "1px solid rgba(82, 196, 26, 0.4)",
                              color: "#fff",
                              fontSize: "13px"
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#86efac", fontWeight: "700", marginBottom: "4px" }}>
                            ชื่อเล่น
                          </label>
                          <input
                            type="text"
                            value={auditionFormData.nickname}
                            onChange={(e) => setAuditionFormData({ ...auditionFormData, nickname: e.target.value })}
                            style={{
                              width: "100%",
                              padding: "9px 12px",
                              borderRadius: "8px",
                              background: "#050b14",
                              border: "1px solid rgba(82, 196, 26, 0.4)",
                              color: "#fff",
                              fontSize: "13px"
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#86efac", fontWeight: "700", marginBottom: "4px" }}>
                            หัวข้อแฟนพันธุ์แท้
                          </label>
                          <input
                            type="text"
                            value={auditionFormData.topic}
                            onChange={(e) => setAuditionFormData({ ...auditionFormData, topic: e.target.value })}
                            style={{
                              width: "100%",
                              padding: "9px 12px",
                              borderRadius: "8px",
                              background: "#050b14",
                              border: "1px solid rgba(82, 196, 26, 0.4)",
                              color: "#ffd700",
                              fontSize: "13px",
                              fontWeight: "600"
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#86efac", fontWeight: "700", marginBottom: "4px" }}>
                            ตอนที่ (EP) & วันที่
                          </label>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <input
                              type="number"
                              value={auditionFormData.episode}
                              onChange={(e) => setAuditionFormData({ ...auditionFormData, episode: Number(e.target.value) })}
                              placeholder="EP"
                              style={{
                                width: "70px",
                                padding: "9px 10px",
                                borderRadius: "8px",
                                background: "#050b14",
                                border: "1px solid rgba(82, 196, 26, 0.4)",
                                color: "#fff",
                                fontSize: "13px"
                              }}
                            />
                            <input
                              type="text"
                              value={auditionFormData.date}
                              onChange={(e) => setAuditionFormData({ ...auditionFormData, date: e.target.value })}
                              placeholder="เช่น 29 พฤษภาคม 2023"
                              style={{
                                flex: 1,
                                padding: "9px 12px",
                                borderRadius: "8px",
                                background: "#050b14",
                                border: "1px solid rgba(82, 196, 26, 0.4)",
                                color: "#fff",
                                fontSize: "13px"
                              }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#86efac", fontWeight: "700", marginBottom: "4px" }}>
                            ผลคำถามสุดท้าย (Final)
                          </label>
                          <select
                            value={auditionFormData.final}
                            onChange={(e) => setAuditionFormData({ ...auditionFormData, final: e.target.value })}
                            style={{
                              width: "100%",
                              padding: "9px 12px",
                              borderRadius: "8px",
                              background: "#050b14",
                              border: "1px solid rgba(82, 196, 26, 0.4)",
                              color: auditionFormData.final === "ถูก" ? "#86efac" : auditionFormData.final === "ผิด" ? "#ff7875" : "#fff",
                              fontSize: "13px",
                              fontWeight: "700"
                            }}
                          >
                            <option value="ถูก">✅ ถูก (สุดยอดแฟนพันธุ์แท้)</option>
                            <option value="ผิด">❌ ผิด (ตกรอบ)</option>
                            <option value="-">- ตกรอบก่อนถึงคำถามสุดท้าย</option>
                          </select>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", color: "#86efac", fontWeight: "700", marginBottom: "4px" }}>
                            หมายเหตุกำกับ (Note)
                          </label>
                          <input
                            type="text"
                            value={auditionFormData.note}
                            onChange={(e) => setAuditionFormData({ ...auditionFormData, note: e.target.value })}
                            placeholder="เช่น สละสิทธิ์การแข่งขันแห่งปี"
                            style={{
                              width: "100%",
                              padding: "9px 12px",
                              borderRadius: "8px",
                              background: "#050b14",
                              border: "1px solid rgba(82, 196, 26, 0.4)",
                              color: "#fca5a5",
                              fontSize: "13px"
                            }}
                          />
                        </div>

                        <div style={{ gridColumn: "span 2" }}>
                          <label style={{ display: "block", fontSize: "12px", color: "#86efac", fontWeight: "700", marginBottom: "4px" }}>
                            📸 URL รูปภาพผู้เข้าแข่งขัน (Google Photos)
                          </label>
                          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                            <input
                              type="text"
                              value={auditionFormData.image || ""}
                              onChange={(e) => setAuditionFormData({ ...auditionFormData, image: e.target.value })}
                              placeholder="https://lh3.googleusercontent.com/..."
                              style={{
                                flex: 1,
                                padding: "9px 12px",
                                borderRadius: "8px",
                                background: "#050b14",
                                border: "1px solid rgba(82, 196, 26, 0.4)",
                                color: "#fff",
                                fontSize: "13px"
                              }}
                            />
                            {auditionFormData.image && (
                              <div style={{
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                overflow: "hidden",
                                border: "2px solid #52c41a",
                                flexShrink: 0
                              }}>
                                <AdminPhotoPreview src={auditionFormData.image} name="preview" size={40} />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          type="submit"
                          disabled={savingHistoryAdmin}
                          style={{
                            padding: "10px 22px",
                            borderRadius: "8px",
                            background: "linear-gradient(135deg, #52c41a 0%, #237804 100%)",
                            color: "#ffffff",
                            fontSize: "14px",
                            fontWeight: "800",
                            border: "none",
                            cursor: savingHistoryAdmin ? "not-allowed" : "pointer",
                            boxShadow: "0 0 15px rgba(82, 196, 26, 0.4)"
                          }}
                        >
                          {savingHistoryAdmin ? "⏳ กำลังบันทึก..." : "💾 บันทึกข้อมูลรอบประจำสัปดาห์"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingAuditionIdx(null)}
                          style={{
                            padding: "10px 18px",
                            borderRadius: "8px",
                            background: "rgba(255,255,255,0.08)",
                            color: "#fff",
                            fontSize: "14px",
                            border: "1px solid rgba(255,255,255,0.2)",
                            cursor: "pointer"
                          }}
                        >
                          ยกเลิก
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Filter and Search Bar for Audition */}
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                  background: "rgba(3, 8, 20, 0.6)",
                  border: "1px solid rgba(82, 196, 26, 0.25)",
                  borderRadius: "12px",
                  padding: "12px 16px",
                  marginBottom: "16px"
                }}>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", fontWeight: "700" }}>กรองรายชื่อ:</span>
                    <button
                      type="button"
                      onClick={() => setAuditionFilter("eliminated")}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: "800",
                        border: auditionFilter === "eliminated" ? "1.5px solid #ff4d4f" : "1px solid rgba(255,255,255,0.15)",
                        background: auditionFilter === "eliminated" ? "rgba(255, 77, 79, 0.25)" : "rgba(255,255,255,0.05)",
                        color: auditionFilter === "eliminated" ? "#ff7875" : "rgba(255,255,255,0.7)",
                        boxShadow: auditionFilter === "eliminated" ? "0 0 10px rgba(255, 77, 79, 0.3)" : "none",
                        cursor: "pointer",
                        transition: "all 0.15s ease"
                      }}
                    >
                      ❌ เฉพาะคนที่ตกรอบประจำสัปดาห์ ({eliminatedList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuditionFilter("all")}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: "800",
                        border: auditionFilter === "all" ? "1.5px solid #52c41a" : "1px solid rgba(255,255,255,0.15)",
                        background: auditionFilter === "all" ? "rgba(82, 196, 26, 0.25)" : "rgba(255,255,255,0.05)",
                        color: auditionFilter === "all" ? "#86efac" : "rgba(255,255,255,0.7)",
                        boxShadow: auditionFilter === "all" ? "0 0 10px rgba(82, 196, 26, 0.3)" : "none",
                        cursor: "pointer",
                        transition: "all 0.15s ease"
                      }}
                    >
                      🔘 ทั้งหมด ({audList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuditionFilter("noPhoto")}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: "800",
                        border: auditionFilter === "noPhoto" ? "1.5px solid #faad14" : "1px solid rgba(255,255,255,0.15)",
                        background: auditionFilter === "noPhoto" ? "rgba(250, 173, 20, 0.25)" : "rgba(255,255,255,0.05)",
                        color: auditionFilter === "noPhoto" ? "#ffc069" : "rgba(255,255,255,0.7)",
                        boxShadow: auditionFilter === "noPhoto" ? "0 0 10px rgba(250, 173, 20, 0.3)" : "none",
                        cursor: "pointer",
                        transition: "all 0.15s ease"
                      }}
                    >
                      📷 ยังไม่มีรูป ({noPhotoList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuditionFilter("hasPhoto")}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: "800",
                        border: auditionFilter === "hasPhoto" ? "1.5px solid #00e5ff" : "1px solid rgba(255,255,255,0.15)",
                        background: auditionFilter === "hasPhoto" ? "rgba(0, 229, 255, 0.25)" : "rgba(255,255,255,0.05)",
                        color: auditionFilter === "hasPhoto" ? "#67e8f9" : "rgba(255,255,255,0.7)",
                        boxShadow: auditionFilter === "hasPhoto" ? "0 0 10px rgba(0, 229, 255, 0.3)" : "none",
                        cursor: "pointer",
                        transition: "all 0.15s ease"
                      }}
                    >
                      ✅ มีรูปภาพแล้ว ({hasPhotoList.length})
                    </button>
                  </div>

                  <div style={{ minWidth: "240px", flex: "1", maxWidth: "340px" }}>
                    <input
                      type="text"
                      placeholder="🔍 ค้นหาชื่อ, ชื่อเล่น, หัวข้อ หรือ EP..."
                      value={auditionSearch}
                      onChange={(e) => setAuditionSearch(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "8px 14px",
                        borderRadius: "8px",
                        background: "rgba(0,0,0,0.5)",
                        border: "1px solid rgba(82, 196, 26, 0.4)",
                        color: "#fff",
                        fontSize: "13px"
                      }}
                    />
                  </div>
                </div>

                {/* Audition Contestants Table */}
                <div style={{ overflowX: "auto", borderRadius: "10px", border: "1px solid rgba(82, 196, 26, 0.3)" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "rgba(82, 196, 26, 0.12)", color: "#86efac", borderBottom: "1px solid rgba(82, 196, 26, 0.3)" }}>
                        <th style={{ padding: "10px 12px", textAlign: "center", width: "95px" }}>EP / วันที่</th>
                        <th style={{ padding: "10px 10px", textAlign: "center", width: "50px" }}>รูปภาพ</th>
                        <th style={{ padding: "10px 14px" }}>ผู้เข้าแข่งขัน & หัวข้อ</th>
                        <th style={{ padding: "10px 12px", textAlign: "center", width: "140px" }}>ผลการแข่งขัน</th>
                        <th style={{ padding: "10px 12px" }}>📸 ใส่ URL รูป Google Photos ด่วน</th>
                        <th style={{ padding: "10px 12px", textAlign: "center", width: "85px" }}>จัดการ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAudList.length === 0 ? (
                        <tr>
                          <td colSpan="6" style={{ padding: "30px", textAlign: "center", color: "rgba(255,255,255,0.5)" }}>
                            ไม่พบรายชื่อผู้เข้าแข่งขันตามเงื่อนไขที่เลือก
                          </td>
                        </tr>
                      ) : (
                        filteredAudList.map((player) => {
                          const origIdx = audList.indexOf(player);
                          const isBeingEdited = editingAuditionIdx === origIdx;
                          const isSavingPhoto = savingAuditionIdx === origIdx;
                          const isElim = isContestantEliminated(player);
                          const currentInputUrl = quickAuditionPhotos[origIdx] ?? player.image ?? "";

                          return (
                            <tr
                              key={origIdx}
                              style={{
                                borderBottom: "1px solid rgba(255,255,255,0.06)",
                                background: isBeingEdited
                                  ? "rgba(82, 196, 26, 0.15)"
                                  : isElim
                                  ? "rgba(255, 77, 79, 0.04)"
                                  : "rgba(3, 8, 20, 0.4)",
                                transition: "all 0.15s ease"
                              }}
                            >
                              {/* EP & Date */}
                              <td style={{ padding: "10px 12px", textAlign: "center" }}>
                                <div style={{
                                  display: "inline-block",
                                  padding: "3px 8px",
                                  borderRadius: "6px",
                                  background: "linear-gradient(135deg, #52c41a 0%, #237804 100%)",
                                  color: "#fff",
                                  fontWeight: "800",
                                  fontSize: "11.5px",
                                  marginBottom: "3px"
                                }}>
                                  EP.{player.episode}
                                </div>
                                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>
                                  {player.date || "-"}
                                </div>
                              </td>

                              {/* Photo Preview */}
                              <td style={{ padding: "10px 10px", textAlign: "center" }}>
                                <div style={{
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "50%",
                                  overflow: "hidden",
                                  margin: "0 auto",
                                  background: "rgba(0, 229, 255, 0.1)",
                                  border: player.image ? "1.5px solid #52c41a" : "1.5px dashed rgba(255,255,255,0.3)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center"
                                }}>
                                  <AdminPhotoPreview src={player.image} name={player.name} size={36} />
                                </div>
                              </td>

                              {/* Contestant Name & Topic */}
                              <td style={{ padding: "10px 14px" }}>
                                <div style={{ fontWeight: "800", color: "#fff", fontSize: "13.5px" }}>
                                  {player.nickname && <span style={{ color: "#00e5ff" }}>({player.nickname}) </span>}
                                  <span>{player.name}</span>
                                  {player.note && (
                                    <span style={{
                                      marginLeft: "8px",
                                      padding: "1px 6px",
                                      background: "rgba(239, 68, 68, 0.25)",
                                      border: "1px solid #ef4444",
                                      color: "#fca5a5",
                                      fontSize: "10px",
                                      fontWeight: "800",
                                      borderRadius: "4px"
                                    }}>
                                      {player.note}
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", marginTop: "2px" }}>
                                  {player.topic}
                                </div>
                              </td>

                              {/* Result / Status */}
                              <td style={{ padding: "10px 12px", textAlign: "center" }}>
                                {player.final === "ถูก" ? (
                                  <span style={{
                                    display: "inline-block",
                                    padding: "3px 8px",
                                    borderRadius: "6px",
                                    background: "rgba(255, 215, 0, 0.18)",
                                    border: "1px solid #ffd700",
                                    color: "#ffd700",
                                    fontSize: "11px",
                                    fontWeight: "800"
                                  }}>
                                    🏆 แชมป์ประจำสัปดาห์
                                  </span>
                                ) : player.final === "ผิด" ? (
                                  <span style={{
                                    display: "inline-block",
                                    padding: "3px 8px",
                                    borderRadius: "6px",
                                    background: "rgba(255, 77, 79, 0.2)",
                                    border: "1px solid #ff4d4f",
                                    color: "#ff7875",
                                    fontSize: "11px",
                                    fontWeight: "800"
                                  }}>
                                    ❌ ตกรอบประจำสัปดาห์
                                  </span>
                                ) : (
                                  <span style={{
                                    display: "inline-block",
                                    padding: "3px 8px",
                                    borderRadius: "6px",
                                    background: "rgba(255,255,255,0.06)",
                                    border: "1px solid rgba(255,255,255,0.2)",
                                    color: "rgba(255,255,255,0.6)",
                                    fontSize: "11px"
                                  }}>
                                    ตกรอบก่อน Stage 3
                                  </span>
                                )}
                              </td>

                              {/* Quick Image URL Input */}
                              <td style={{ padding: "10px 12px" }}>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                  <input
                                    type="text"
                                    placeholder="วางลิงก์ Google Photos (https://lh3.googleusercontent.com/...)"
                                    value={currentInputUrl}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setQuickAuditionPhotos((prev) => ({ ...prev, [origIdx]: val }));
                                    }}
                                    style={{
                                      flex: 1,
                                      padding: "7px 10px",
                                      borderRadius: "6px",
                                      background: "rgba(0,0,0,0.5)",
                                      border: currentInputUrl ? "1px solid #52c41a" : "1px solid rgba(255,255,255,0.2)",
                                      color: "#fff",
                                      fontSize: "12px"
                                    }}
                                  />
                                  <button
                                    type="button"
                                    disabled={isSavingPhoto}
                                    onClick={() => handleQuickSaveAuditionPhoto(origIdx, player, currentInputUrl)}
                                    style={{
                                      padding: "7px 12px",
                                      borderRadius: "6px",
                                      background: "linear-gradient(135deg, #52c41a 0%, #237804 100%)",
                                      color: "#fff",
                                      fontWeight: "800",
                                      fontSize: "12px",
                                      border: "none",
                                      cursor: isSavingPhoto ? "not-allowed" : "pointer",
                                      whiteSpace: "nowrap",
                                      boxShadow: "0 0 10px rgba(82, 196, 26, 0.3)"
                                    }}
                                  >
                                    {isSavingPhoto ? "⏳" : "💾 บันทึกรูป"}
                                  </button>
                                </div>
                              </td>

                              {/* Actions */}
                              <td style={{ padding: "10px 12px", textAlign: "center" }}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectAuditionForEdit(origIdx, player)}
                                  style={{
                                    padding: "5px 10px",
                                    borderRadius: "6px",
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    background: isBeingEdited ? "rgba(82, 196, 26, 0.3)" : "rgba(82, 196, 26, 0.12)",
                                    color: "#86efac",
                                    border: "1px solid rgba(82, 196, 26, 0.4)",
                                    cursor: "pointer",
                                    transition: "all 0.15s ease"
                                  }}
                                >
                                  {isBeingEdited ? "กำลังแก้ไข" : "✏️ แก้ไข"}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>

            {/* CARD 3: ข้อมูลสุดยอดแฟนพันธุ์แท้แห่งปี (ทำเนียบแชมป์) */}
            <div style={{
              background: "linear-gradient(145deg, rgba(16, 32, 60, 0.8) 0%, rgba(10, 20, 40, 0.9) 100%)",
              border: "1px solid rgba(255, 215, 0, 0.35)",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "24px"
            }}>
              <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#ffd700", margin: "0 0 16px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>👑</span> แก้ไขข้อมูลทำเนียบแชมป์ (สุดยอดแฟนพันธุ์แท้แห่งปี {editChampData.year})
              </h3>

              <form onSubmit={handleSaveChampionInfo}>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "14px",
                  marginBottom: "16px"
                }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "#ffd700", fontWeight: "700", marginBottom: "4px" }}>
                      เลือกปีแชมป์ที่ต้องการแก้ไข
                    </label>
                    <select
                      value={editChampData.year}
                      onChange={(e) => {
                        const yr = e.target.value;
                        const c = adminHistoryData?.champions?.find((champ) => String(champ.year) === yr);
                        if (c) {
                          setEditChampData({
                            year: yr,
                            name: c.name || "",
                            nickname: c.nickname || "",
                            topic: c.topic || "",
                            badge: c.badge || "",
                            description: c.description || "",
                            image: c.image || ""
                          });
                        } else {
                          setEditChampData({
                            year: yr,
                            name: "",
                            nickname: "",
                            topic: "",
                            badge: "",
                            description: "",
                            image: ""
                          });
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(255, 215, 0, 0.5)",
                        color: "#ffd700",
                        fontSize: "14px",
                        fontWeight: "700"
                      }}
                    >
                      <option value="2024">ปี 2024 (ณชนน - เจสัน)</option>
                      <option value="2023">ปี 2023 (ณัฐพงษ์ - อั้ม)</option>
                      <option value="2022">ปี 2022 (มาลัภร์ชัย - หนึ่ง)</option>
                      <option value="2021">ปี 2021 (พงศ์ภรณ์ - ยูโร)</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                      ชื่อจริง - นามสกุล *
                    </label>
                    <input
                      type="text"
                      value={editChampData.name}
                      onChange={(e) => setEditChampData({ ...editChampData, name: e.target.value })}
                      required
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#fff",
                        fontSize: "13px"
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                      ชื่อเล่น
                    </label>
                    <input
                      type="text"
                      value={editChampData.nickname}
                      onChange={(e) => setEditChampData({ ...editChampData, nickname: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#fff",
                        fontSize: "13px"
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                      หัวข้อแฟนพันธุ์แท้ *
                    </label>
                    <input
                      type="text"
                      value={editChampData.topic}
                      onChange={(e) => setEditChampData({ ...editChampData, topic: e.target.value })}
                      required
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#ffd700",
                        fontSize: "13px",
                        fontWeight: "700"
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                      ตราสัญลักษณ์ / ฉายา (Badge)
                    </label>
                    <input
                      type="text"
                      value={editChampData.badge}
                      onChange={(e) => setEditChampData({ ...editChampData, badge: e.target.value })}
                      placeholder="เช่น 🏆 แชมป์คนล่าสุด"
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#fff",
                        fontSize: "13px"
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                      URL รูปภาพแชมป์
                    </label>
                    <input
                      type="text"
                      value={editChampData.image}
                      onChange={(e) => setEditChampData({ ...editChampData, image: e.target.value })}
                      placeholder="https://... หรือ /images/champions/..."
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        background: "#050b14",
                        border: "1px solid rgba(0, 229, 255, 0.4)",
                        color: "#fff",
                        fontSize: "13px"
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "12px", color: "#80d0ff", fontWeight: "700", marginBottom: "4px" }}>
                    คำบรรยายความสำเร็จ / ไฮไลต์รอบชิงชนะเลิศ
                  </label>
                  <textarea
                    rows="3"
                    value={editChampData.description}
                    onChange={(e) => setEditChampData({ ...editChampData, description: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "#050b14",
                      border: "1px solid rgba(0, 229, 255, 0.4)",
                      color: "#fff",
                      fontSize: "13px",
                      lineHeight: "1.5"
                    }}
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <button
                    type="submit"
                    disabled={savingHistoryAdmin}
                    style={{
                      padding: "10px 24px",
                      borderRadius: "8px",
                      background: "linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)",
                      color: "#050b14",
                      fontSize: "14px",
                      fontWeight: "800",
                      border: "none",
                      cursor: savingHistoryAdmin ? "not-allowed" : "pointer",
                      boxShadow: "0 0 15px rgba(255, 215, 0, 0.4)"
                    }}
                  >
                    {savingHistoryAdmin ? "⏳ กำลังบันทึก..." : `💾 บันทึกข้อมูลทำเนียบแชมป์ปี ${editChampData.year}`}
                  </button>

                  {editChampData.image && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>
                      <span>พรีวิวรูป:</span>
                      <img
                        src={editChampData.image}
                        alt="Preview"
                        style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover", border: "1px solid #ffd700" }}
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB: USER MANAGEMENT (ADMIN ACCOUNTS)
           ======================================================== */}
        {activeTab === "users" && (
          <AdminUserManagement
            token={token}
            section="main"
            currentUser={user}
            theme="cyan"
            sectionLabel="หน้าหลัก (Main Admin)"
          />
        )}
      </div>

      {/* ========================================================
          MODAL: ADD / EDIT CONTESTANT & PHOTO BINDING
         ======================================================== */}
      {showContestantModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            maxWidth: "520px",
            width: "100%",
            maxHeight: "90vh",
            overflowY: "auto",
            background: "linear-gradient(150deg, #0d213a 0%, #07101f 100%)",
            border: "1px solid rgba(0, 229, 255, 0.4)",
            borderRadius: "18px",
            padding: "26px",
            boxShadow: "0 0 40px rgba(0, 229, 255, 0.25)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "800", color: isMaintainer ? "#c084fc" : "#00e5ff", margin: 0 }}>
                {isMaintainer ? "📷 เปลี่ยนรูปภาพผู้เข้าแข่งขัน (Maintainer)" : (modalMode === "edit" ? "✏️ แก้ไขข้อมูล / ผูกรูปผู้เข้าแข่งขัน" : "➕ เพิ่มผู้เข้าแข่งขันใหม่")}
              </h3>
              <button
                onClick={() => setShowContestantModal(false)}
                style={{ background: "transparent", border: "none", color: "#fff", fontSize: "20px", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            {isMaintainer && (
              <div style={{
                marginBottom: "14px",
                padding: "8px 12px",
                borderRadius: "8px",
                background: "rgba(168, 85, 247, 0.15)",
                border: "1px solid rgba(168, 85, 247, 0.4)",
                color: "#e9d5ff",
                fontSize: "12px",
                lineHeight: "1.5"
              }}>
                ℹ️ <strong>สิทธิ์ Maintainer:</strong> สามารถเปลี่ยน URL รูปภาพหรืออัปโหลดรูปภาพใหม่ได้เท่านั้น (ช่องชื่อ หัวข้อ และคะแนนถูกล็อกไว้)
              </div>
            )}

            <form onSubmit={handleSaveContestant}>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#80d0ff", marginBottom: "4px" }}>
                  ชื่อจริง - นามสกุล *
                </label>
                <input
                  type="text"
                  required
                  disabled={isMaintainer}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="เช่น นัทธภพ ธนวัฒนาเจริญ"
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    background: isMaintainer ? "rgba(255,255,255,0.05)" : "#050b14",
                    border: "1px solid rgba(0,229,255,0.3)",
                    color: isMaintainer ? "rgba(255,255,255,0.6)" : "#fff",
                    cursor: isMaintainer ? "not-allowed" : "text"
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "14px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#80d0ff", marginBottom: "4px" }}>
                    ชื่อเล่น
                  </label>
                  <input
                    type="text"
                    disabled={isMaintainer}
                    value={formData.nickname}
                    onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                    placeholder="เช่น นนท์"
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      background: isMaintainer ? "rgba(255,255,255,0.05)" : "#050b14",
                      border: "1px solid rgba(0,229,255,0.3)",
                      color: isMaintainer ? "rgba(255,255,255,0.6)" : "#fff",
                      cursor: isMaintainer ? "not-allowed" : "text"
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#80d0ff", marginBottom: "4px" }}>
                    หัวข้อแฟนพันธุ์แท้ *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isMaintainer}
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="เช่น Battle Spirits"
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      background: isMaintainer ? "rgba(255,255,255,0.05)" : "#050b14",
                      border: "1px solid rgba(0,229,255,0.3)",
                      color: isMaintainer ? "rgba(255,255,255,0.6)" : "#fff",
                      cursor: isMaintainer ? "not-allowed" : "text"
                    }}
                  />
                </div>
              </div>

              {/* Photo Binding Section */}
              <div style={{
                background: "rgba(0, 15, 30, 0.7)",
                border: "1px solid rgba(0, 229, 255, 0.25)",
                borderRadius: "10px",
                padding: "14px",
                marginBottom: "16px"
              }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#00e5ff", marginBottom: "8px" }}>
                  🖼️ ผูกรูปภาพผู้เข้าแข่งขัน (Photo Binding)
                </label>

                <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "10px" }}>
                  <div style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    background: "#050b14",
                    border: "2px solid #00e5ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                  }}>
                    {formData.image ? (
                      <img src={formData.image} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <span style={{ fontSize: "20px" }}>👤</span>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="ใส่ URL รูปภาพ หรือกดอัปโหลดด้านล่าง..."
                      style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", background: "#050b14", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", fontSize: "13px" }}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    style={{ display: "none" }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      background: "rgba(0, 180, 216, 0.25)",
                      border: "1px solid rgba(0, 229, 255, 0.4)",
                      color: "#00e5ff",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer"
                    }}
                  >
                    {uploadingImage ? "กำลังอัปโหลด..." : "📁 อัปโหลดไฟล์รูปภาพ"}
                  </button>
                  {formData.image && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, image: "" })}
                      style={{
                        padding: "6px 10px",
                        borderRadius: "6px",
                        background: "rgba(255,77,79,0.15)",
                        border: "1px solid rgba(255,77,79,0.3)",
                        color: "#ff7875",
                        fontSize: "12px",
                        cursor: "pointer"
                      }}
                    >
                      ลบรูป
                    </button>
                  )}
                </div>
              </div>

              {/* Optional Score Inputs */}
              <div style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#80d0ff", marginBottom: "6px" }}>
                  คะแนนแต่ละหมวด (เว้นว่างได้หากยังไม่ได้แข่ง)
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "8px" }}>
                  <div>
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.6)", display: "block", textAlign: "center" }}>3 วินาที</span>
                    <input
                      type="number"
                      min="0"
                      max="25"
                      value={formData.scores["3sec"]}
                      onChange={(e) => setFormData({ ...formData, scores: { ...formData.scores, "3sec": e.target.value } })}
                      style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#050b14", border: "1px solid rgba(255,255,255,0.2)", color: "#ffd700", textAlign: "center" }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.6)", display: "block", textAlign: "center" }}>ถาม-ตอบ</span>
                    <input
                      type="number"
                      min="0"
                      max="25"
                      value={formData.scores.qa}
                      onChange={(e) => setFormData({ ...formData, scores: { ...formData.scores, qa: e.target.value } })}
                      style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#050b14", border: "1px solid rgba(255,255,255,0.2)", color: "#ffd700", textAlign: "center" }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.6)", display: "block", textAlign: "center" }}>จิ๊กซอว์</span>
                    <input
                      type="number"
                      min="0"
                      max="25"
                      value={formData.scores.jigsaw}
                      onChange={(e) => setFormData({ ...formData, scores: { ...formData.scores, jigsaw: e.target.value } })}
                      style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#050b14", border: "1px solid rgba(255,255,255,0.2)", color: "#ffd700", textAlign: "center" }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.6)", display: "block", textAlign: "center" }}>คุณสมบัติ</span>
                    <input
                      type="number"
                      min="0"
                      max="25"
                      value={formData.scores.attribute}
                      onChange={(e) => setFormData({ ...formData, scores: { ...formData.scores, attribute: e.target.value } })}
                      style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#050b14", border: "1px solid rgba(255,255,255,0.2)", color: "#ffd700", textAlign: "center" }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={() => setShowContestantModal(false)}
                  style={{ padding: "10px 18px", borderRadius: "8px", background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", cursor: "pointer" }}
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 22px",
                    borderRadius: "8px",
                    background: isMaintainer
                      ? "linear-gradient(90deg, #c084fc 0%, #7e22ce 100%)"
                      : "linear-gradient(90deg, #00e5ff 0%, #0077b6 100%)",
                    border: "none",
                    color: isMaintainer ? "#ffffff" : "#030812",
                    fontWeight: "800",
                    cursor: "pointer"
                  }}
                >
                  {isMaintainer ? "💾 บันทึกคะแนน & รูปภาพ" : "💾 บันทึกข้อมูล"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: ADD SLOT TO SCOREBOARD (เพิ่มช่องในตารางคะแนน)
         ======================================================== */}
      {showAddSlotModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.82)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            maxWidth: "600px",
            width: "100%",
            maxHeight: "85vh",
            background: "linear-gradient(150deg, #101c36 0%, #080f1d 100%)",
            border: "1.5px solid #818cf8",
            borderRadius: "20px",
            padding: "24px",
            boxShadow: "0 0 40px rgba(99, 102, 241, 0.35)",
            display: "flex",
            flexDirection: "column"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#c7d2fe", margin: "0 0 4px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>➕</span> เพิ่มช่องในตารางคะแนน
                </h3>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: 1.4 }}>
                  เลือกผู้เข้าแข่งขันเพื่อนำชื่อเข้าสู่ตารางคะแนนหน้าแรก โดยระบบจะ<strong>ซ่อนหัวข้อ</strong>และแสดงเป็น <strong>"รอลุ้นผลในวันแข่งขันถัดไป"</strong> แทนโดยอัตโนมัติ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSlotModal(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255,255,255,0.6)",
                  fontSize: "20px",
                  cursor: "pointer",
                  padding: "4px"
                }}
              >
                ✕
              </button>
            </div>

            {/* Search filter inside modal */}
            <input
              type="text"
              placeholder="🔍 ค้นหาชื่อ หรือชื่อเล่น..."
              value={slotModalSearch}
              onChange={(e) => setSlotModalSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "10px",
                background: "rgba(0, 10, 25, 0.8)",
                border: "1px solid rgba(129, 140, 248, 0.4)",
                color: "#fff",
                fontSize: "14px",
                marginBottom: "14px",
                outline: "none"
              }}
            />

            {/* Contestants List */}
            <div style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              paddingRight: "4px"
            }}>
              {contestants
                .filter((c) => {
                  const q = slotModalSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    (c.name || "").toLowerCase().includes(q) ||
                    (c.nickname || "").toLowerCase().includes(q) ||
                    (c.topic || "").toLowerCase().includes(q)
                  );
                })
                .sort((a, b) => {
                  const aWaiting = Boolean(a.waitingNextMatch);
                  const bWaiting = Boolean(b.waitingNextMatch);
                  if (aWaiting !== bWaiting) return aWaiting ? -1 : 1;
                  return (getContestantPollRank(a) || 999) - (getContestantPollRank(b) || 999);
                })
                .map((c) => {
                  const isWaiting = Boolean(c.waitingNextMatch);
                  const pRank = getContestantPollRank(c);
                  return (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        background: isWaiting ? "rgba(99, 102, 241, 0.15)" : "rgba(255, 255, 255, 0.04)",
                        border: isWaiting ? "1px solid #818cf8" : "1px solid rgba(255, 255, 255, 0.08)",
                        gap: "12px"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                        <div style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          overflow: "hidden",
                          background: "#081020",
                          border: isWaiting ? "1.5px solid #818cf8" : "1px solid rgba(255,255,255,0.2)",
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}>
                          {c.image ? (
                            <img src={c.image} alt={c.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <span style={{ fontSize: "16px" }}>👤</span>
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span style={{ fontWeight: "700", color: "#fff", fontSize: "14px" }}>
                              {c.name} {c.nickname && <span style={{ color: "#ffd700" }}>({c.nickname})</span>}
                            </span>
                            {pRank && (
                              <span style={{
                                fontSize: "10px",
                                padding: "1px 6px",
                                borderRadius: "4px",
                                background: "rgba(0, 229, 255, 0.15)",
                                color: "#67e8f9",
                                border: "1px solid rgba(0, 229, 255, 0.3)"
                              }}>
                                #{pRank}
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: "12px", color: isWaiting ? "#a5b4fc" : "rgba(255,255,255,0.5)", display: "block", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                            {isWaiting ? "⏳ อยู่ในตาราง: รอลุ้นผลในวันแข่งขันถัดไป" : `หัวข้อจริง: ${c.topic}`}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleWaitingNextMatch(c)}
                        style={{
                          padding: "6px 14px",
                          borderRadius: "8px",
                          background: isWaiting
                            ? "linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)"
                            : "linear-gradient(90deg, #6366f1 0%, #4338ca 100%)",
                          border: isWaiting ? "1px solid #ef4444" : "1px solid #818cf8",
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: "800",
                          cursor: "pointer",
                          boxShadow: isWaiting ? "0 0 10px rgba(239, 68, 68, 0.4)" : "0 0 10px rgba(99, 102, 241, 0.4)",
                          flexShrink: 0
                        }}
                      >
                        {isWaiting ? "🗑️ นำออก" : "➕ เพิ่มลงตาราง"}
                      </button>
                    </div>
                  );
                })}
            </div>

            <div style={{ textAlign: "right", marginTop: "16px" }}>
              <button
                type="button"
                onClick={() => setShowAddSlotModal(false)}
                style={{
                  padding: "8px 20px",
                  borderRadius: "8px",
                  background: "rgba(255,255,255,0.1)",
                  border: "none",
                  color: "#fff",
                  fontSize: "13px",
                  cursor: "pointer"
                }}
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: RESET COMPETITION (รีเซ็ตการแข่งขัน)
         ======================================================== */}
      {showResetModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.8)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            maxWidth: "520px",
            width: "100%",
            background: "linear-gradient(150deg, #1f0c10 0%, #0d060a 100%)",
            border: "2px solid #ef4444",
            borderRadius: "20px",
            padding: "28px",
            boxShadow: "0 0 50px rgba(239, 68, 68, 0.4)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "28px" }}>⚠️</span>
                <h3 style={{ fontSize: "20px", fontWeight: "900", color: "#fca5a5", margin: 0 }}>
                  รีเซ็ตการแข่งขัน (Reset Tournament)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                style={{ background: "transparent", border: "none", color: "#fff", fontSize: "20px", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.75)", marginBottom: "20px", lineHeight: "1.5" }}>
              กรุณาเลือกรูปแบบการรีเซ็ตที่ต้องการด้านล่าง เพื่อความปลอดภัยระบบจะขอให้ยืนยันก่อนดำเนินการ:
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "24px" }}>
              {/* Option 1: Reset Scores Only (Recommended) */}
              <div style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255, 215, 0, 0.4)",
                borderRadius: "12px",
                padding: "16px"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                  <strong style={{ fontSize: "15px", color: "#ffd700" }}>
                    🔄 ล้างเฉพาะคะแนน (คงรายชื่อ & รูปผู้เข้าแข่งขันไว้)
                  </strong>
                  <span style={{
                    fontSize: "11px",
                    fontWeight: "800",
                    background: "rgba(34, 197, 94, 0.2)",
                    color: "#86efac",
                    padding: "2px 8px",
                    borderRadius: "10px",
                    border: "1px solid #22c55e"
                  }}>
                    แนะนำ
                  </span>
                </div>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", margin: "0 0 12px 0", lineHeight: "1.4" }}>
                  รีเซ็ตคะแนนทุกหมวด (3 วินาที, ถาม-ตอบ, จิ๊กซอว์, คุณสมบัติ) <strong>เฉพาะตารางหน้าเว็บหลัก</strong> ให้เป็น 0 โดยหน้าแรกจะเปลี่ยนเป็น <em>"ยังไม่เริ่มต้นการแข่งขัน"</em> (<strong>ไม่ส่งผลกระทบ</strong> ต่อตารางคะแนนในห้องเกม /game)
                </p>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleResetScoresOnly}
                  style={{
                    width: "100%",
                    padding: "10px 16px",
                    borderRadius: "8px",
                    background: "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)",
                    color: "#030812",
                    fontSize: "14px",
                    fontWeight: "800",
                    border: "none",
                    cursor: resetting ? "wait" : "pointer"
                  }}
                >
                  {resetting ? "กำลังรีเซ็ต..." : "🔄 ยืนยันล้างคะแนนหน้าเว็บหลัก"}
                </button>
              </div>

              {/* Option 2: Clear All Contestants & Scores */}
              <div style={{
                background: "rgba(239, 68, 68, 0.08)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "12px",
                padding: "16px"
              }}>
                <strong style={{ fontSize: "15px", color: "#fca5a5", display: "block", marginBottom: "6px" }}>
                  🗑️ ลบรายชื่อผู้เข้าแข่งขันและคะแนนทั้งหมด (เฉพาะเว็บหลัก)
                </strong>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", margin: "0 0 12px 0", lineHeight: "1.4" }}>
                  ลบผู้เข้าแข่งขันทั้งหมดออกจากหน้าเว็บหลัก เพื่อเริ่มตั้งต้นใหม่ (ไม่ยุ่งกับข้อมูลในห้องเกม /game)
                </p>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleClearAllContestantsAndScores}
                  style={{
                    width: "100%",
                    padding: "10px 16px",
                    borderRadius: "8px",
                    background: "rgba(239, 68, 68, 0.25)",
                    border: "1px solid rgba(239, 68, 68, 0.6)",
                    color: "#ff7875",
                    fontSize: "14px",
                    fontWeight: "800",
                    cursor: resetting ? "wait" : "pointer"
                  }}
                >
                  {resetting ? "กำลังล้าง..." : "🗑️ ยืนยันลบข้อมูลทั้งหมด"}
                </button>
              </div>

              {/* Option 3: Restore Default Contestants */}
              <button
                type="button"
                disabled={resetting}
                onClick={handleRestoreDefaultContestants}
                style={{
                  background: "transparent",
                  border: "1px dashed rgba(255,255,255,0.25)",
                  borderRadius: "8px",
                  padding: "8px",
                  color: "rgba(255,255,255,0.6)",
                  fontSize: "12px",
                  cursor: "pointer"
                }}
              >
                🔙 คืนค่าตัวอย่างผู้เข้าแข่งขันเริ่มต้น (3 คน)
              </button>
            </div>

            <div style={{ textAlign: "right" }}>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                style={{
                  padding: "8px 20px",
                  borderRadius: "8px",
                  background: "rgba(255,255,255,0.1)",
                  border: "none",
                  color: "#fff",
                  fontSize: "14px",
                  cursor: "pointer"
                }}
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: ARCHIVE SEASON 2026 QUALIFYING
         ======================================================== */}
      {showArchiveModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.85)",
          backdropFilter: "blur(8px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            maxWidth: "560px",
            width: "100%",
            background: "linear-gradient(150deg, #182038 0%, #0a0f1d 100%)",
            border: "2px solid #ffd700",
            borderRadius: "20px",
            padding: "30px",
            boxShadow: "0 0 60px rgba(255, 215, 0, 0.4)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "32px" }}>📦</span>
                <div>
                  <h3 style={{ fontSize: "20px", fontWeight: "900", color: "#ffd700", margin: 0 }}>
                    บันทึกข้อมูลทั้งหมดเข้า Archive
                  </h3>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>
                    แฟนพันธุ์แท้แห่งปี 2026 (รอบคัดเลือก)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                style={{ background: "transparent", border: "none", color: "#fff", fontSize: "20px", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.85)", marginBottom: "18px", lineHeight: "1.6" }}>
              การยืนยันบันทึกเข้าสู่ Archive จะดำเนินการดังนี้:
            </p>

            <div style={{
              background: "rgba(0, 0, 0, 0.35)",
              border: "1px solid rgba(255, 215, 0, 0.3)",
              borderRadius: "14px",
              padding: "16px",
              marginBottom: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              fontSize: "13px",
              color: "rgba(255,255,255,0.9)",
              lineHeight: "1.5"
            }}>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span>🔒</span>
                <div><strong>ล็อกตารางคะแนนรอบคัดเลือก:</strong> ผลคะแนนทั้ง 22 คนจะถูกตรึงไว้เพื่อความโปร่งใสและถูกต้อง</div>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span>📜</span>
                <div><strong>บันทึกเข้าสู่ทำเนียบแชมป์ (History):</strong> เพิ่มซีซั่น 2026 พร้อมตารางคะแนนรอบคัดเลือกทั้งหมดลงในหน้าประวัติศาสตร์</div>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span>❓</span>
                <div><strong>ขึ้นแชมป์ 2026 เป็น "รอลุ้นแชมป์":</strong> ในทำเนียบแชมป์จะขึ้นสถานะรอลุ้นแชมป์ เพราะยังไม่ได้ตัดสินในรอบชิงชนะเลิศ</div>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span>👑</span>
                <div><strong>เตรียมกรอกรอบชิงชนะเลิศ:</strong> ช่องเลือกผู้เข้าแข่งขันในหน้านี้จะถูกปรับให้เหลือเฉพาะผู้เข้ารอบ 5 อันดับแรก</div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button
                type="button"
                disabled={isArchiving}
                onClick={() => setShowArchiveModal(false)}
                style={{
                  padding: "10px 20px",
                  borderRadius: "10px",
                  background: "rgba(255,255,255,0.1)",
                  border: "none",
                  color: "#fff",
                  fontSize: "14px",
                  cursor: isArchiving ? "not-allowed" : "pointer"
                }}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={isArchiving}
                onClick={handleArchiveSeason2026}
                style={{
                  padding: "10px 24px",
                  borderRadius: "10px",
                  background: "linear-gradient(90deg, #ffd700 0%, #ff9900 100%)",
                  color: "#030814",
                  fontSize: "15px",
                  fontWeight: "900",
                  border: "none",
                  cursor: isArchiving ? "wait" : "pointer",
                  boxShadow: "0 0 20px rgba(255, 215, 0, 0.4)"
                }}
              >
                {isArchiving ? "กำลังบันทึกเข้า Archive..." : "📦 ยืนยันบันทึกเข้า Archive"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: UNLOCK QUALIFYING ROUND
         ======================================================== */}
      {showUnlockModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.85)",
          backdropFilter: "blur(8px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            maxWidth: "480px",
            width: "100%",
            background: "linear-gradient(150deg, #241416 0%, #0d0607 100%)",
            border: "2px solid #f59e0b",
            borderRadius: "20px",
            padding: "26px",
            boxShadow: "0 0 40px rgba(245, 158, 11, 0.35)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
              <span style={{ fontSize: "28px" }}>🔓</span>
              <h3 style={{ fontSize: "19px", fontWeight: "900", color: "#fcd34d", margin: 0 }}>
                ยืนยันการปลดล็อกตารางคะแนนรอบคัดเลือก
              </h3>
            </div>
            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.8)", marginBottom: "20px", lineHeight: "1.5" }}>
              เมื่อปลดล็อก คุณจะสามารถเลือกและแก้ไขคะแนนของผู้เข้าแข่งขันรอบคัดเลือกทั้ง 22 คนได้อีกครั้ง หากแก้ไขเสร็จแล้วสามารถกดบันทึก Archive เพื่อล็อกอีกครั้งได้
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setShowUnlockModal(false)}
                style={{
                  padding: "8px 18px",
                  borderRadius: "8px",
                  background: "rgba(255,255,255,0.1)",
                  border: "none",
                  color: "#fff",
                  fontSize: "14px",
                  cursor: "pointer"
                }}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleUnlockQualifying}
                style={{
                  padding: "8px 20px",
                  borderRadius: "8px",
                  background: "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)",
                  color: "#030814",
                  fontSize: "14px",
                  fontWeight: "800",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                🔓 ยืนยันปลดล็อก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Animated Toast Notification */}
      {toast && (
        <div style={{
          position: "fixed",
          bottom: "28px",
          right: "28px",
          background: toast.type === "error"
            ? "linear-gradient(135deg, rgba(168, 7, 26, 0.95) 0%, rgba(114, 17, 17, 0.95) 100%)"
            : "linear-gradient(135deg, rgba(35, 120, 4, 0.95) 0%, rgba(13, 71, 161, 0.95) 100%)",
          border: toast.type === "error" ? "1px solid #ff7875" : "1px solid #52c41a",
          boxShadow: toast.type === "error" ? "0 8px 30px rgba(255, 77, 79, 0.4)" : "0 8px 30px rgba(82, 196, 26, 0.4)",
          color: "#ffffff",
          padding: "14px 22px",
          borderRadius: "14px",
          fontSize: "15px",
          fontWeight: "800",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          zIndex: 9999,
          backdropFilter: "blur(8px)"
        }}>
          <span style={{ fontSize: "20px" }}>{toast.type === "error" ? "❌" : "✨"}</span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
