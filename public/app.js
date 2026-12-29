(() => {
  "use strict";

  const STORAGE_KEYS = {
    USER: "dcdn_user_profile_v1",
    CHECKINS: "dcdn_checkins_v1",
    FORTUNES: "dcdn_fortunes_v1",
    LAST_LOCATION: "dcdn_last_location_v1",
  };

  // Tọa độ dự phòng (% trong khung Chánh Điện HD 16:9) cho 7 đệm tròn đỏ trên sàn
  const SEAT_POSITIONS = [
    { x: 14, y: 68 },
    { x: 26, y: 68 },
    { x: 38, y: 68 },
    { x: 50, y: 68 },
    { x: 62, y: 68 },
    { x: 74, y: 68 },
    { x: 86, y: 68 },
  ];

  // App State
  const state = {
    user: null, // { id, username, gender: 'male' | 'female', avatar }
    checkins: [],
    fortunesByPagoda: {}, // pagodaId -> { pagodaId, pagodaName, fortuneId, timestamp, matchedPagodas: [] }
    currentModalFortune: null,
    selectedProvinceId: "dong-thap",
    selectedWardId: "all",
    searchQuery: "",
    activePagoda: null,
    pagodaCounts: {},
    roomUsers: new Map(), // userId -> userState
    prevPositions: new Map(), // userId -> { x, y } để phát hiện hướng & bật bước chân
    walkTimers: new Map(),
    prevOccupiedCount: 0,
    ws: null,
    wsConnected: false,
    bc: null,
    pendingGender: "male",
    pendingAvatarDataUrl: "",
    wishTimers: new Map(),
  };

  // DOM References
  const dom = {
    toastContainer: document.getElementById("toast-container"),
    onboardingOverlay: document.getElementById("onboarding-overlay"),
    step1: document.getElementById("onboarding-step-1"),
    step2: document.getElementById("onboarding-step-2"),
    inputUsername: document.getElementById("input-username"),
    usernameError: document.getElementById("username-error"),
    onboardingGenderPicker: document.getElementById("onboarding-gender-picker"),
    previewChibiMale: document.getElementById("preview-chibi-male"),
    previewChibiFemale: document.getElementById("preview-chibi-female"),
    btnStep1Next: document.getElementById("btn-step1-next"),
    step2UsernamePreview: document.getElementById("step2-username-preview"),
    onboardingAvatarImg: document.getElementById("onboarding-avatar-img"),
    onboardingAvatarPlaceholder: document.getElementById("onboarding-avatar-placeholder"),
    inputAvatarFile: document.getElementById("input-avatar-file"),
    btnStep2Back: document.getElementById("btn-step2-back"),
    btnCompleteOnboarding: document.getElementById("btn-complete-onboarding"),

    profileModal: document.getElementById("profile-modal"),
    btnOpenProfile: document.getElementById("btn-open-profile"),
    btnCloseProfile: document.getElementById("btn-close-profile"),
    profileAvatarImg: document.getElementById("profile-avatar-img"),
    profileAvatarPlaceholder: document.getElementById("profile-avatar-placeholder"),
    profileAvatarFile: document.getElementById("profile-avatar-file"),
    profileUsernameInput: document.getElementById("profile-username-input"),
    profileGenderPicker: document.getElementById("profile-gender-picker"),
    btnSaveProfile: document.getElementById("btn-save-profile"),

    historyModal: document.getElementById("history-modal"),
    btnOpenHistory: document.getElementById("btn-open-history"),
    btnCloseHistory: document.getElementById("btn-close-history"),
    btnDownloadPassport: document.getElementById("btn-download-passport"),
    btnCopyPassportCaption: document.getElementById("btn-copy-passport-caption"),
    passportCanvas: document.getElementById("passport-canvas"),
    historyList: document.getElementById("history-list"),
    historyLatestFortune: document.getElementById("history-latest-fortune"),
    checkinCountBadge: document.getElementById("checkin-count-badge"),

    photoModal: document.getElementById("photo-modal"),
    btnClosePhoto: document.getElementById("btn-close-photo"),
    souvenirPhotoImg: document.getElementById("souvenir-photo-img"),
    btnDownloadSouvenir: document.getElementById("btn-download-souvenir"),
    btnShareNative: document.getElementById("btn-share-native"),
    btnCopySouvenirCaption: document.getElementById("btn-copy-souvenir-caption"),
    btnExitCleanMode: document.getElementById("btn-exit-clean-mode"),

    btnGoHome: document.getElementById("btn-go-home"),
    btnHeroPassport: document.getElementById("btn-hero-passport"),
    btnHeroInvite: document.getElementById("btn-hero-invite"),
    navAvatarWrap: document.getElementById("nav-avatar-wrap"),
    navUsername: document.getElementById("nav-username"),

    viewDirectory: document.getElementById("view-directory"),
    selectProvince: document.getElementById("select-province"),
    selectWard: document.getElementById("select-ward"),
    inputSearch: document.getElementById("input-search"),
    pagodaResultSummary: document.getElementById("pagoda-result-summary"),
    wsStatusPill: document.getElementById("ws-status-pill"),
    pagodaGrid: document.getElementById("pagoda-grid"),

    viewSanctuary: document.getElementById("view-sanctuary"),
    btnLeavePagoda: document.getElementById("btn-leave-pagoda"),
    btnQuickBack: document.getElementById("btn-quick-back"),
    btnToggleDrawer: document.getElementById("btn-toggle-drawer"),
    btnCloseDrawerArrow: document.getElementById("btn-close-drawer-arrow"),
    sanctuaryDrawer: document.getElementById("sanctuary-drawer"),
    sanctuaryDrawerBackdrop: document.getElementById("sanctuary-drawer-backdrop"),
    btnInviteFriend: document.getElementById("btn-invite-friend"),
    sanctuaryPagodaName: document.getElementById("sanctuary-pagoda-name"),
    sanctuaryPagodaAddr: document.getElementById("sanctuary-pagoda-addr"),
    stampPagodaName: document.getElementById("stamp-pagoda-name"),
    buddhaAltarImg: document.getElementById("buddha-altar-img"),
    sanctuaryOnlineBadge: document.getElementById("sanctuary-online-badge"),
    btnSanctuaryCheckin: document.getElementById("btn-sanctuary-checkin"),
    hallFloor: document.getElementById("hall-floor"),
    seatQueueBanner: document.getElementById("seat-queue-banner"),
    seatStatusText: document.getElementById("seat-status-text"),
    waitingCountPill: document.getElementById("waiting-count-pill"),
    seatsRow: document.getElementById("seats-row"),
    avatarsLayer: document.getElementById("avatars-layer"),
    btnAutoSeat: document.getElementById("btn-auto-seat"),
    btnLeaveSeat: document.getElementById("btn-leave-seat"),
    btnOfferIncense: document.getElementById("btn-offer-incense"),
    btnBowBuddha: document.getElementById("btn-bow-buddha"),
    btnTakePhoto: document.getElementById("btn-take-photo"),
    btnDrawFortune: document.getElementById("btn-draw-fortune"),
    btnCleanScreenshot: document.getElementById("btn-clean-screenshot"),
    stageFortuneBadge: document.getElementById("stage-fortune-badge"),
    stageFortuneText: document.getElementById("stage-fortune-text"),

    fortuneModal: document.getElementById("fortune-modal"),
    btnCloseFortune: document.getElementById("btn-close-fortune"),
    fortuneShakeStage: document.getElementById("fortune-shake-stage"),
    fortuneScrollStage: document.getElementById("fortune-scroll-stage"),
    fortuneScrollPaper: document.getElementById("fortune-scroll-paper"),
    fortuneLuckyMatch: document.getElementById("fortune-lucky-match"),
    fortuneLuckyMatchDesc: document.getElementById("fortune-lucky-match-desc"),
    fortuneNumberBadge: document.getElementById("fortune-number-badge"),
    fortuneRankBadge: document.getElementById("fortune-rank-badge"),
    fortuneCategory: document.getElementById("fortune-category"),
    fortunePoem: document.getElementById("fortune-poem"),
    fortuneMeaning: document.getElementById("fortune-meaning"),
    fortuneAdvice: document.getElementById("fortune-advice"),
    fortunePagodaOrigin: document.getElementById("fortune-pagoda-origin"),
    btnShareFortuneRoom: document.getElementById("btn-share-fortune-room"),
    btnCopyFortune: document.getElementById("btn-copy-fortune"),
    btnRedrawFortune: document.getElementById("btn-redraw-fortune"),
    wishForm: document.getElementById("wish-form"),
    inputWish: document.getElementById("input-wish"),
    presentUsersList: document.getElementById("present-users-list"),
  };

  // --- Animated SVG Chibi Characters (QUAY LƯNG HƯỚNG MẶT LÊN PHẬT — PHONG CÁCH ẢNH MẪU) ---
  function createChibiSVG(gender) {
    if (gender === "male") {
      // Chibi Nam nhìn từ phía sau, áo đỏ Tết 2027 in hoa sen vàng, chắp tay hướng lên Phật
      return `
        <svg class="chibi-svg" viewBox="0 0 70 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="35" cy="74" rx="18" ry="5" fill="rgba(110,68,20,0.24)" />
          <!-- Chân quỳ khi ngồi trên chiếu -->
          <g class="chibi-kneel-legs">
            <rect x="21" y="61" width="28" height="12" rx="6" fill="#2b2d38" stroke="#181920" stroke-width="1.4" />
            <ellipse cx="26" cy="72" rx="6" ry="3.2" fill="#3a3d4d" />
            <ellipse cx="44" cy="72" rx="6" ry="3.2" fill="#3a3d4d" />
          </g>
          <!-- Đôi chân bước động khi đi lại -->
          <g class="chibi-foot-left">
            <rect x="24" y="60" width="8.5" height="12" rx="4" fill="#2b2d38" stroke="#181920" stroke-width="1.3" />
            <ellipse cx="28" cy="72" rx="5" ry="2.8" fill="#1f1a17" />
          </g>
          <g class="chibi-foot-right">
            <rect x="37.5" y="60" width="8.5" height="12" rx="4" fill="#2b2d38" stroke="#181920" stroke-width="1.3" />
            <ellipse cx="42" cy="72" rx="5" ry="2.8" fill="#1f1a17" />
          </g>
          <g class="chibi-body-group">
            <!-- Hai bàn tay chắp vái hướng lên Phật (thấp thoáng 2 bên vai) -->
            <ellipse cx="16.5" cy="43" rx="4.2" ry="6" transform="rotate(-14 16.5 43)" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
            <ellipse cx="53.5" cy="43" rx="4.2" ry="6" transform="rotate(14 53.5 43)" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
            <!-- Áo đỏ Tết có cổ bẻ (lưng hướng về camera) -->
            <path d="M18 42 C18 37 52 37 52 42 L54 63 C54 66 16 66 16 63 Z" fill="#d92b2b" stroke="#8a1414" stroke-width="1.7" />
            <!-- Cổ áo -->
            <path d="M26 38 Q35 43 44 38" fill="none" stroke="#9e1919" stroke-width="2.6" stroke-linecap="round" />
            <!-- Biểu tượng hoa sen vàng sau lưng áo -->
            <path d="M35 47 C32 51 32 55 35 57 C38 55 38 51 35 47 Z" fill="#ffe17a" />
            <path d="M35 57 C29 56 27 52 30 49 C32 51 33 54 35 57 Z" fill="#ffd25a" />
            <path d="M35 57 C41 56 43 52 40 49 C38 51 37 54 35 57 Z" fill="#ffd25a" />
            <!-- Tai hai bên -->
            <circle cx="17.5" cy="25" r="3.8" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
            <circle cx="52.5" cy="25" r="3.8" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
            <!-- Đầu & Tóc Nam gọn gàng nhìn từ phía sau -->
            <circle cx="35" cy="23" r="17.5" fill="#2c2420" stroke="#1a1412" stroke-width="1.6" />
            <!-- Gáy cổ -->
            <rect x="30" y="37" width="10" height="4.5" rx="2" fill="#ffe0c4" />
            <!-- Ánh sáng bóng trên tóc -->
            <path d="M23 15 Q35 9 47 15" fill="none" stroke="#52443d" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />
            <path d="M26 36 L28 32 M35 37 L35 33 M44 36 L42 32" stroke="#1a1412" stroke-width="1.4" stroke-linecap="round" />
          </g>
        </svg>
      `;
    }

    // Chibi Nữ nhìn từ phía sau, tóc buộc đuôi ngựa có nơ trắng/hồng, áo đỏ Tết chắp tay hướng lên Phật
    return `
      <svg class="chibi-svg" viewBox="0 0 70 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="35" cy="74" rx="18" ry="5" fill="rgba(110,68,20,0.24)" />
        <!-- Chân quỳ khi ngồi trên chiếu -->
        <g class="chibi-kneel-legs">
          <rect x="21" y="61" width="28" height="12" rx="6" fill="#2b2d38" stroke="#181920" stroke-width="1.4" />
          <ellipse cx="26" cy="72" rx="6" ry="3.2" fill="#3a3d4d" />
          <ellipse cx="44" cy="72" rx="6" ry="3.2" fill="#3a3d4d" />
        </g>
        <!-- Đôi chân bước động khi đi lại -->
        <g class="chibi-foot-left">
          <rect x="24.5" y="60" width="8" height="12" rx="4" fill="#2b2d38" stroke="#181920" stroke-width="1.3" />
          <ellipse cx="28.5" cy="72" rx="4.8" ry="2.7" fill="#4a2128" />
        </g>
        <g class="chibi-foot-right">
          <rect x="37.5" y="60" width="8" height="12" rx="4" fill="#2b2d38" stroke="#181920" stroke-width="1.3" />
          <ellipse cx="41.5" cy="72" rx="4.8" ry="2.7" fill="#4a2128" />
        </g>
        <g class="chibi-body-group">
          <!-- Hai bàn tay chắp vái hướng lên Phật -->
          <ellipse cx="16.5" cy="43" rx="4" ry="5.8" transform="rotate(-14 16.5 43)" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
          <ellipse cx="53.5" cy="43" rx="4" ry="5.8" transform="rotate(14 53.5 43)" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
          <!-- Áo đỏ Tết nữ -->
          <path d="M18.5 42 C18.5 37 51.5 37 51.5 42 L53.5 63 C53.5 66 16.5 66 16.5 63 Z" fill="#e03444" stroke="#8f1723" stroke-width="1.7" />
          <!-- Cổ áo -->
          <path d="M26 38 Q35 43 44 38" fill="none" stroke="#9e1925" stroke-width="2.5" stroke-linecap="round" />
          <!-- Hoa sen vàng sau lưng áo -->
          <path d="M35 48 C32.5 52 32.5 56 35 58 C37.5 56 37.5 52 35 48 Z" fill="#ffe17a" />
          <path d="M35 58 C29.5 57 27.5 53 30.5 50 C32.5 52 33.5 55 35 58 Z" fill="#ffd25a" />
          <path d="M35 58 C40.5 57 42.5 53 39.5 50 C37.5 52 36.5 55 35 58 Z" fill="#ffd25a" />
          <!-- Tai hai bên -->
          <circle cx="17.5" cy="25" r="3.6" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
          <circle cx="52.5" cy="25" r="3.6" fill="#ffe0c4" stroke="#b8845c" stroke-width="1.3" />
          <!-- Đầu & Tóc nâu ấm nhìn từ phía sau -->
          <circle cx="35" cy="23" r="17.5" fill="#6b422a" stroke="#422515" stroke-width="1.6" />
          <path d="M23 14 Q35 8 47 14" fill="none" stroke="#8f5d3e" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />
          <!-- Dây cột tóc hoa trắng/hồng xinh xắn + Đuôi tóc buộc sau -->
          <path d="M35 30 C44 31 47 41 44 50 C40 48 36 45 35 39 Z" fill="#6b422a" stroke="#422515" stroke-width="1.5" />
          <circle cx="37.5" cy="30.5" r="4.2" fill="#fff5f8" stroke="#e87a98" stroke-width="1.5" />
          <circle cx="37.5" cy="30.5" r="1.5" fill="#ffd25a" />
        </g>
      </svg>
    `;
  }

  // --- Utilities ---
  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return "u-" + window.crypto.randomUUID().slice(0, 12);
    }
    return "u-" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  }

  function getSessionUserId() {
    try {
      let sid = sessionStorage.getItem("dcdn_tab_session_id");
      if (!sid) {
        sid = generateId();
        sessionStorage.setItem("dcdn_tab_session_id", sid);
      }
      return sid;
    } catch {
      return generateId();
    }
  }

  function showToast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    dom.toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    return d.toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Tệp không phải hình ảnh hợp lệ."));
        img.onload = () => {
          const size = 160;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // --- LocalStorage Persistence ---
  function loadFromLocalStorage() {
    try {
      const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed && parsed.username) {
          state.user = {
            id: getSessionUserId(),
            username: parsed.username,
            gender: parsed.gender === "male" ? "male" : "female",
            avatar: parsed.avatar || "",
          };
        }
      }

      const rawCheckins = localStorage.getItem(STORAGE_KEYS.CHECKINS);
      if (rawCheckins) {
        const parsed = JSON.parse(rawCheckins);
        if (Array.isArray(parsed)) state.checkins = normalizeCheckins(parsed);
      }

      const rawFortunes = localStorage.getItem(STORAGE_KEYS.FORTUNES);
      if (rawFortunes) {
        const parsed = JSON.parse(rawFortunes);
        if (parsed && typeof parsed === "object") state.fortunesByPagoda = parsed;
      }

      const rawLoc = localStorage.getItem(STORAGE_KEYS.LAST_LOCATION);
      if (rawLoc) {
        const loc = JSON.parse(rawLoc);
        if (loc.provinceId) state.selectedProvinceId = loc.provinceId;
        if (loc.wardId) state.selectedWardId = loc.wardId;
      }
    } catch (err) {
      console.warn("Lỗi đọc localStorage:", err);
    }
  }

  function saveUserToLocalStorage() {
    if (!state.user) return;
    try {
      localStorage.setItem(
        STORAGE_KEYS.USER,
        JSON.stringify({
          username: state.user.username,
          gender: state.user.gender,
          avatar: state.user.avatar,
        })
      );
    } catch (_) {
      showToast("⚠️ Bộ nhớ trình duyệt đầy, không thể lưu ảnh quá lớn.");
    }
  }

  function saveCheckinsToLocalStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(state.checkins));
    } catch (_) {}
  }

  function saveFortunesToLocalStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.FORTUNES, JSON.stringify(state.fortunesByPagoda));
    } catch (_) {}
  }

  // --- Xin Xăm Đầu Năm (24 Quẻ + Hiệu Ứng Mở Lá Xăm + Tỷ Lệ Trùng May Mắn Từ Chùa Thứ 3) ---
  function getFortuneById(fortuneId) {
    return (window.FORTUNE_DATA || []).find((f) => f.id === fortuneId) || null;
  }

  function getPagodasWithSameFortune(fortuneId, excludePagodaId = null) {
    return Object.values(state.fortunesByPagoda)
      .filter((rec) => rec.fortuneId === fortuneId && rec.pagodaId !== excludePagodaId);
  }

  function pickFortuneForPagoda(pagodaItem) {
    const allFortunes = window.FORTUNE_DATA || [];
    if (allFortunes.length === 0) return null;

    // Các điểm chùa KHÁC mà người dùng đã từng xin xăm trước đó
    const otherRecords = Object.values(state.fortunesByPagoda).filter(
      (rec) => rec.pagodaId !== pagodaItem.id
    );
    const totalDistinctPagodas = otherRecords.length + 1; // Bao gồm chùa hiện tại

    let chosen = null;

    // Từ điểm chùa thứ 3 trở lên (>= 3 điểm chùa): tăng mạnh tỷ lệ trùng lá xăm trước đó (80%)
    // để thể hiện điềm may mắn ứng nghiệm!
    if (totalDistinctPagodas >= 3 && otherRecords.length > 0 && Math.random() < 0.8) {
      // Ưu tiên chọn lá xăm đã từng xuất hiện nhiều nhất hoặc ngẫu nhiên trong các lá đã xin
      const freq = new Map();
      otherRecords.forEach((r) => {
        freq.set(r.fortuneId, (freq.get(r.fortuneId) || 0) + 1);
      });
      const weightedPool = [];
      for (const [fid, count] of freq.entries()) {
        // Lá nào đã trùng càng nhiều thì trọng số càng cao
        const weight = count * count;
        for (let k = 0; k < weight; k++) weightedPool.push(fid);
      }
      const pickedId = weightedPool[Math.floor(Math.random() * weightedPool.length)];
      chosen = getFortuneById(pickedId);
    }

    // Nếu là chùa 1 hoặc 2 (hoặc rơi vào 20% mới mẻ), chọn ngẫu nhiên ưu tiên quẻ chưa rút
    if (!chosen) {
      const usedIds = new Set(otherRecords.map((r) => r.fortuneId));
      const freshPool = allFortunes.filter((f) => !usedIds.has(f.id));
      const pool = freshPool.length > 0 ? freshPool : allFortunes;
      chosen = pool[Math.floor(Math.random() * pool.length)];
    }

    const matchedOthers = getPagodasWithSameFortune(chosen.id, pagodaItem.id);
    const record = {
      pagodaId: pagodaItem.id,
      pagodaName: pagodaItem.name,
      fortuneId: chosen.id,
      timestamp: Date.now(),
      matchedPagodas: matchedOthers.map((m) => m.pagodaName),
    };

    state.fortunesByPagoda[pagodaItem.id] = record;
    saveFortunesToLocalStorage();
    return { fortune: chosen, record };
  }

  function renderFortuneModalContent(fortune, record) {
    state.currentModalFortune = { fortune, record };
    dom.fortuneNumberBadge.textContent = `Quẻ ${fortune.number}`;
    dom.fortuneRankBadge.textContent = fortune.rank;
    dom.fortuneCategory.textContent = fortune.category;
    dom.fortunePoem.textContent = fortune.poem;
    dom.fortuneMeaning.textContent = fortune.meaning;
    dom.fortuneAdvice.textContent = `💡 Lời khuyên đầu xuân: ${fortune.advice}`;
    dom.fortunePagodaOrigin.textContent = `🏮 Xin tại ${record.pagodaName} • ${formatDateTime(record.timestamp)}`;

    // Kiểm tra số điểm chùa trùng lá xăm này
    const allSame = Object.values(state.fortunesByPagoda).filter((r) => r.fortuneId === fortune.id);
    const otherNames = allSame
      .filter((r) => r.pagodaId !== record.pagodaId)
      .map((r) => r.pagodaName);

    if (otherNames.length > 0) {
      dom.fortuneLuckyMatch.classList.remove("hidden");
      dom.fortuneLuckyMatchDesc.textContent = `🎊 Lá xăm ${fortune.number} trùng khớp với lần bạn xin tại ${otherNames.join(", ")} (ứng nghiệm ${allSame.length} chùa)! Điềm báo đại cát cực kỳ may mắn trong năm Đinh Mùi 2027!`;
    } else {
      dom.fortuneLuckyMatch.classList.add("hidden");
    }

    // Re-trigger unroll animation
    dom.fortuneScrollPaper.style.animation = "none";
    void dom.fortuneScrollPaper.offsetWidth;
    dom.fortuneScrollPaper.style.animation = "";
  }

  function openFortuneDraw(pagodaItem, forceRedraw = false) {
    if (!pagodaItem) return;
    const existingRecord = state.fortunesByPagoda[pagodaItem.id];

    dom.fortuneModal.classList.remove("hidden");

    // Nếu đã xin tại chùa này và không bấm "Xin lại", mở thẳng cuộn lá xăm luôn
    if (existingRecord && !forceRedraw) {
      const existingFortune = getFortuneById(existingRecord.fortuneId);
      if (existingFortune) {
        dom.fortuneShakeStage.classList.add("hidden");
        dom.fortuneScrollStage.classList.remove("hidden");
        renderFortuneModalContent(existingFortune, existingRecord);
        return;
      }
    }

    // Hiệu ứng lắc ống xăm 1.15s rồi mới mở cuộn lá xăm!
    dom.fortuneScrollStage.classList.add("hidden");
    dom.fortuneShakeStage.classList.remove("hidden");

    setTimeout(() => {
      const result = pickFortuneForPagoda(pagodaItem);
      if (!result) return;
      dom.fortuneShakeStage.classList.add("hidden");
      dom.fortuneScrollStage.classList.remove("hidden");
      renderFortuneModalContent(result.fortune, result.record);
      updateSanctuaryFortuneBadge();
      renderPagodaCards();
    }, 1150);
  }

  function updateSanctuaryFortuneBadge() {
    if (!state.activePagoda) return;
    const rec = state.fortunesByPagoda[state.activePagoda.id];
    if (!rec) {
      dom.stageFortuneBadge.classList.add("hidden");
      return;
    }
    const f = getFortuneById(rec.fortuneId);
    if (!f) {
      dom.stageFortuneBadge.classList.add("hidden");
      return;
    }
    const sameCount = Object.values(state.fortunesByPagoda).filter((r) => r.fortuneId === f.id).length;
    const matchTag = sameCount >= 2 ? ` • ✨Trùng ${sameCount} chùa!` : "";
    dom.stageFortuneText.textContent = `Quẻ ${f.number} (${f.rank})${matchTag}`;
    dom.stageFortuneBadge.classList.remove("hidden");
  }

  function setupFortuneModalHandlers() {
    dom.btnCloseFortune.addEventListener("click", () => {
      dom.fortuneModal.classList.add("hidden");
    });

    dom.btnDrawFortune.addEventListener("click", () => {
      setDrawerOpen(false);
      if (state.activePagoda) openFortuneDraw(state.activePagoda, false);
    });

    dom.stageFortuneBadge.addEventListener("click", () => {
      if (state.activePagoda) openFortuneDraw(state.activePagoda, false);
    });

    dom.btnRedrawFortune.addEventListener("click", () => {
      const targetPagoda =
        (state.currentModalFortune && findPagodaById(state.currentModalFortune.record.pagodaId)) ||
        state.activePagoda;
      if (targetPagoda) openFortuneDraw(targetPagoda, true);
    });

    dom.btnShareFortuneRoom.addEventListener("click", () => {
      if (!state.currentModalFortune || !state.activePagoda || !state.user) return;
      const { fortune } = state.currentModalFortune;
      const shortLine = fortune.poem.split("\n")[0];
      const wish = `🎋 Quẻ ${fortune.number} (${fortune.rank}): "${shortLine}"`;
      dom.fortuneModal.classList.add("hidden");
      triggerPrayAnimation(state.user.id, "bowing", wish);
      sendRealtime({ type: "pray", pagodaId: state.activePagoda.id, action: "bowing", wish });
      showToast("🪷 Đã khoe lá xăm lên Chánh Điện cho hội bạn cùng xem!");
    });

    dom.btnCopyFortune.addEventListener("click", () => {
      if (!state.currentModalFortune) return;
      const { fortune, record } = state.currentModalFortune;
      const sameCount = Object.values(state.fortunesByPagoda).filter((r) => r.fortuneId === fortune.id).length;
      const matchLine =
        sameCount >= 2 ? `\n✨ ĐIỀM ĐẠI CÁT: Lá xăm này trùng khớp đến ${sameCount} ngôi chùa mình đã đi!` : "";
      const text = `🎋 Xin Xăm Đầu Năm Tết Đinh Mùi 2027 tại ${record.pagodaName}\n👉 Quẻ ${fortune.number} — ${fortune.rank} (${fortune.category})\n"${fortune.poem}"\n${fortune.meaning}${matchLine}\n\nVào xin xăm & lễ Phật cùng hội bạn tại: ${window.location.origin}\n#XinXamTet2027 #DiChuaTet2027 #DongThap`;
      copyTextToClipboard(text, "📋 Đã copy lời xăm! Dán lên Facebook / Zalo / TikTok khoe ngay!");
    });
  }

  function saveLocationPreference() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.LAST_LOCATION,
        JSON.stringify({
          provinceId: state.selectedProvinceId,
          wardId: state.selectedWardId,
        })
      );
    } catch (_) {}
  }

  // --- User Profile & Onboarding ---
  function renderTopbarUser() {
    if (!state.user) return;
    dom.navUsername.textContent = state.user.username;
    dom.navAvatarWrap.innerHTML = "";
    if (state.user.avatar) {
      const img = document.createElement("img");
      img.src = state.user.avatar;
      img.alt = state.user.username;
      dom.navAvatarWrap.appendChild(img);
    } else {
      dom.navAvatarWrap.textContent = state.user.gender === "male" ? "👦" : "👧";
    }
    dom.checkinCountBadge.textContent = String(state.checkins.length);
  }

  function showOnboarding() {
    dom.onboardingOverlay.classList.remove("hidden");
    dom.step1.classList.remove("hidden");
    dom.step2.classList.add("hidden");
    dom.inputUsername.focus();
  }

  function setupOnboardingHandlers() {
    // Render Chibi previews in Gender Picker
    dom.previewChibiMale.innerHTML = createChibiSVG("male");
    dom.previewChibiFemale.innerHTML = createChibiSVG("female");

    dom.onboardingGenderPicker.querySelectorAll(".gender-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pendingGender = btn.dataset.gender === "female" ? "female" : "male";
        dom.onboardingGenderPicker.querySelectorAll(".gender-card").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
      });
    });

    const goToStep2 = () => {
      const name = dom.inputUsername.value.trim();
      if (name.length < 2) {
        dom.usernameError.textContent = "Vui lòng nhập tên người dùng (tối thiểu 2 ký tự).";
        dom.usernameError.classList.remove("hidden");
        dom.inputUsername.focus();
        return;
      }
      dom.usernameError.classList.add("hidden");
      dom.step2UsernamePreview.textContent = `${name} (${state.pendingGender === "male" ? "Nam" : "Nữ"})`;
      dom.step1.classList.add("hidden");
      dom.step2.classList.remove("hidden");
    };

    dom.btnStep1Next.addEventListener("click", goToStep2);
    dom.inputUsername.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        goToStep2();
      }
    });

    dom.btnStep2Back.addEventListener("click", () => {
      dom.step2.classList.add("hidden");
      dom.step1.classList.remove("hidden");
      dom.inputUsername.focus();
    });

    dom.inputAvatarFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file);
        state.pendingAvatarDataUrl = dataUrl;
        dom.onboardingAvatarImg.src = dataUrl;
        dom.onboardingAvatarImg.classList.remove("hidden");
        dom.onboardingAvatarPlaceholder.classList.add("hidden");
        showToast("✅ Đã tải ảnh đại diện thành công!");
      } catch (err) {
        showToast("⚠️ " + err.message);
      }
    });

    dom.btnCompleteOnboarding.addEventListener("click", () => {
      const name = dom.inputUsername.value.trim();
      if (name.length < 2) {
        dom.step2.classList.add("hidden");
        dom.step1.classList.remove("hidden");
        return;
      }
      state.user = {
        id: getSessionUserId(),
        username: name,
        gender: state.pendingGender,
        avatar: state.pendingAvatarDataUrl || "",
      };
      saveUserToLocalStorage();
      renderTopbarUser();
      dom.onboardingOverlay.classList.add("hidden");
      showToast(`🙏 Chào mừng ${state.user.username}! Chúc Tết Đinh Mùi 2027 bình an.`);
      connectRealtime();
      checkDeepLinkPagoda();
    });
  }

  function setupProfileModalHandlers() {
    let tempAvatar = "";
    let tempGender = "male";

    dom.profileGenderPicker.querySelectorAll(".gender-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        tempGender = btn.dataset.gender === "female" ? "female" : "male";
        dom.profileGenderPicker.querySelectorAll(".gender-card").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
      });
    });

    dom.btnOpenProfile.addEventListener("click", () => {
      if (!state.user) return;
      tempAvatar = state.user.avatar || "";
      tempGender = state.user.gender || "female";
      dom.profileUsernameInput.value = state.user.username;

      dom.profileGenderPicker.querySelectorAll(".gender-card").forEach((b) => {
        b.classList.toggle("active", b.dataset.gender === tempGender);
      });

      if (tempAvatar) {
        dom.profileAvatarImg.src = tempAvatar;
        dom.profileAvatarImg.classList.remove("hidden");
        dom.profileAvatarPlaceholder.classList.add("hidden");
      } else {
        dom.profileAvatarImg.classList.add("hidden");
        dom.profileAvatarPlaceholder.classList.remove("hidden");
      }
      dom.profileModal.classList.remove("hidden");
    });

    dom.btnCloseProfile.addEventListener("click", () => {
      dom.profileModal.classList.add("hidden");
    });

    dom.profileAvatarFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        tempAvatar = await compressImageFile(file);
        dom.profileAvatarImg.src = tempAvatar;
        dom.profileAvatarImg.classList.remove("hidden");
        dom.profileAvatarPlaceholder.classList.add("hidden");
      } catch (err) {
        showToast("⚠️ " + err.message);
      }
    });

    dom.btnSaveProfile.addEventListener("click", () => {
      const newName = dom.profileUsernameInput.value.trim();
      if (newName.length < 2) {
        showToast("⚠️ Tên hiển thị phải có ít nhất 2 ký tự.");
        return;
      }
      state.user.username = newName;
      state.user.gender = tempGender;
      state.user.avatar = tempAvatar;
      saveUserToLocalStorage();
      renderTopbarUser();
      dom.profileModal.classList.add("hidden");
      showToast("✅ Đã cập nhật hồ sơ & nhân vật Chibi!");

      if (state.activePagoda) {
        sendRealtime({
          type: "update_profile",
          username: state.user.username,
          gender: state.user.gender,
          avatar: state.user.avatar,
        });
        const me = state.roomUsers.get(state.user.id);
        if (me) {
          me.username = state.user.username;
          me.gender = state.user.gender;
          me.avatar = state.user.avatar;
          renderSanctuaryUsers();
        }
      }
    });
  }

  // --- Check-in System (1 mục duy nhất mỗi chùa: chỉ cập nhật thời điểm mới nhất & đếm số lần) ---
  function normalizeCheckins(list) {
    const byPagoda = new Map();
    for (const item of list) {
      if (!item || !item.pagodaId) continue;
      const itemCount = Math.max(1, Number(item.count) || 1);
      const itemTs = Number(item.timestamp) || Date.now();
      const existing = byPagoda.get(item.pagodaId);
      if (existing) {
        existing.count += itemCount;
        if (itemTs > existing.timestamp) {
          existing.timestamp = itemTs;
          existing.pagodaName = item.pagodaName || existing.pagodaName;
          existing.provinceName = item.provinceName || existing.provinceName;
          existing.wardName = item.wardName || existing.wardName;
          existing.address = item.address || existing.address;
        }
      } else {
        byPagoda.set(item.pagodaId, {
          ...item,
          count: itemCount,
          timestamp: itemTs,
        });
      }
    }
    return Array.from(byPagoda.values()).sort((a, b) => b.timestamp - a.timestamp);
  }

  function getCheckinRecord(pagodaId) {
    return state.checkins.find((c) => c.pagodaId === pagodaId) || null;
  }

  function getTotalCheckinCount() {
    return state.checkins.reduce((sum, c) => sum + (Number(c.count) || 1), 0);
  }

  function hasCheckedIn(pagodaId) {
    return Boolean(getCheckinRecord(pagodaId));
  }

  function performCheckin(pagodaItem) {
    if (!state.user) return;
    const now = Date.now();
    const existingIdx = state.checkins.findIndex((c) => c.pagodaId === pagodaItem.id);

    if (existingIdx !== -1) {
      // Đã check-in chùa này -> không tạo dòng mới, chỉ cập nhật thời điểm mới nhất & tăng count
      const existing = state.checkins[existingIdx];
      existing.count = (Number(existing.count) || 1) + 1;
      existing.timestamp = now;
      existing.pagodaName = pagodaItem.name;
      existing.provinceName = pagodaItem.provinceName;
      existing.wardName = pagodaItem.wardName;
      existing.address = pagodaItem.address;
      state.checkins.splice(existingIdx, 1);
      state.checkins.unshift(existing);
      saveCheckinsToLocalStorage();
      renderTopbarUser();
      renderPagodaCards();
      updateSanctuaryCheckinButton();
      showToast(`📍 Đã cập nhật Check-in tại ${pagodaItem.name} (lần thứ ${existing.count})!`);
      return;
    }

    const record = {
      id: "ck-" + pagodaItem.id,
      pagodaId: pagodaItem.id,
      pagodaName: pagodaItem.name,
      provinceName: pagodaItem.provinceName,
      wardName: pagodaItem.wardName,
      address: pagodaItem.address,
      count: 1,
      timestamp: now,
    };
    state.checkins.unshift(record);
    saveCheckinsToLocalStorage();
    renderTopbarUser();
    renderPagodaCards();
    updateSanctuaryCheckinButton();
    showToast(`📍 Đã Check-in tại ${pagodaItem.name}!`);
  }

  function getLatestFortuneEntry() {
    const records = Object.values(state.fortunesByPagoda || {});
    if (records.length === 0) return null;
    records.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    const latestRec = records[0];
    const fortune = getFortuneById(latestRec.fortuneId);
    if (!fortune) return null;
    const sameCount = records.filter((r) => r.fortuneId === fortune.id).length;
    return { fortune, record: latestRec, sameCount };
  }

  function renderHistoryModal() {
    dom.historyList.innerHTML = "";
    if (state.checkins.length === 0) {
      dom.historyList.innerHTML = `
        <div class="empty-state">
          🪷 Bạn chưa check-in điểm chùa nào.<br/>
          Hãy chọn một ngôi chùa tại Đồng Tháp và nhấn <strong>Check-in</strong> để lưu dấu đầu xuân!
        </div>
      `;
    } else {
      state.checkins.forEach((item) => {
        const count = Number(item.count) || 1;
        const row = document.createElement("div");
        row.className = "history-item";
        row.innerHTML = `
          <div>
            <div class="history-item-title">🏮 ${escapeHtml(item.pagodaName)} <span class="badge badge-checked" style="margin-left:4px;">${count} lần</span></div>
            <div class="history-item-meta">📍 ${escapeHtml(item.wardName)} • ${escapeHtml(item.provinceName)}</div>
            <div class="history-item-meta">🕒 Gần nhất: ${formatDateTime(item.timestamp)}</div>
          </div>
          <button class="btn btn-outline-gold btn-sm" type="button">Vào Chùa</button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          const found = findPagodaById(item.pagodaId);
          if (found) {
            dom.historyModal.classList.add("hidden");
            enterPagoda(found);
          }
        });
        dom.historyList.appendChild(row);
      });
    }

    // Hiển thị Lá Xăm Cuối Cùng ở phía dưới
    const latest = getLatestFortuneEntry();
    if (latest) {
      dom.historyLatestFortune.classList.remove("hidden");
      dom.historyLatestFortune.innerHTML = `
        <div class="pagoda-fortune-box" style="margin-top: 14px;" title="Nhấn để mở xem chi tiết lá xăm">
          <div class="pagoda-fortune-head">
            <span>🎋 Lá Xăm Gần Nhất: Quẻ ${escapeHtml(latest.fortune.number)} • ${escapeHtml(latest.fortune.rank)}</span>
            ${latest.sameCount >= 2 ? `<span class="pagoda-fortune-lucky-tag">✨ Trùng ${latest.sameCount} chùa</span>` : ""}
          </div>
          <div class="pagoda-fortune-poem">"${escapeHtml(latest.fortune.poem.replace(/\n/g, " / "))}"</div>
          <div class="history-item-meta" style="margin-top:4px;">🏮 Xin tại ${escapeHtml(latest.record.pagodaName)} • ${formatDateTime(latest.record.timestamp)}</div>
        </div>
      `;
      dom.historyLatestFortune.querySelector(".pagoda-fortune-box").addEventListener("click", () => {
        const found = findPagodaById(latest.record.pagodaId);
        if (found) {
          dom.historyModal.classList.add("hidden");
          openFortuneDraw(found, false);
        }
      });
    } else {
      dom.historyLatestFortune.classList.add("hidden");
      dom.historyLatestFortune.innerHTML = "";
    }
  }

  function setupHistoryModalHandlers() {
    const openPassport = () => {
      renderHistoryModal();
      dom.historyModal.classList.remove("hidden");
    };
    dom.btnOpenHistory.addEventListener("click", openPassport);
    if (dom.btnHeroPassport) {
      dom.btnHeroPassport.addEventListener("click", openPassport);
    }
    if (dom.btnHeroInvite) {
      dom.btnHeroInvite.addEventListener("click", () => {
        copyTextToClipboard(window.location.origin, "🔗 Đã copy link web! Gửi cho hội bạn cùng đi chùa Tết 2027 nhé!");
      });
    }
    dom.btnCloseHistory.addEventListener("click", () => {
      dom.historyModal.classList.add("hidden");
    });
    dom.btnDownloadPassport.addEventListener("click", generateAndDownloadPassport);
    dom.btnCopyPassportCaption.addEventListener("click", () => {
      const listStr = state.checkins.length
        ? state.checkins
            .slice(0, 6)
            .map((c, i) => `${i + 1}. ${c.pagodaName} (${Number(c.count) || 1} lần)`)
            .join("\n")
        : "Đang bắt đầu hành trình lễ Phật đầu năm!";
      const caption = `🪷 Hộ Chiếu Đi Chùa Tết Đinh Mùi 2027 của ${state.user ? state.user.username : "mình"}!\nĐã check-in ${state.checkins.length} chùa (${getTotalCheckinCount()} lượt):\n${listStr}\n\nCầu chúc cả nhà năm mới 2027 bình an, vạn sự như ý! ✨\nVào đi chùa cùng nhau tại: ${window.location.origin}\n#DiChuaTet2027 #LePhatDauNam #DongThap`;
      copyTextToClipboard(caption, "📋 Đã copy caption! Dán lên Facebook / Zalo / TikTok ngay!");
    });
  }

  function copyTextToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Link: " + text);
    }
    ta.remove();
  }

  function loadImageObj(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // --- Tạo Thẻ Hộ Chiếu Check-in Chùa Tết 2027 (PNG để đăng MXH) ---
  async function generateAndDownloadPassport() {
    const canvas = dom.passportCanvas;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    // Nền sáng vàng kem rực rỡ Tết 2027
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#fffdf6");
    grad.addColorStop(0.5, "#fff2d6");
    grad.addColorStop(1, "#fde4ec");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Khung viền vàng kim trang trọng
    ctx.strokeStyle = "#d99426";
    ctx.lineWidth = 14;
    drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 36);
    ctx.stroke();

    ctx.strokeStyle = "#f2c977";
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 54, 54, W - 108, H - 108, 26);
    ctx.stroke();

    // Header Ribbon
    ctx.fillStyle = "#c0392b";
    drawRoundedRect(ctx, 210, 88, W - 420, 64, 32);
    ctx.fill();
    ctx.fillStyle = "#fff3c4";
    ctx.font = "bold 30px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🌸 XUÂN ĐINH MÙI • TẾT 2027 🌸", W / 2, 130);

    // Title & Username (gọn sạch, không vẽ ảnh đại diện rườm rà)
    ctx.fillStyle = "#7a1f14";
    ctx.font = "bold 52px 'Playfair Display', Georgia, serif";
    ctx.fillText("Hộ Chiếu Đi Chùa Đầu Năm", W / 2, 224);

    ctx.fillStyle = "#3a2114";
    ctx.font = "bold 40px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`🪷 ${state.user ? state.user.username : "Phật Tử"}`, W / 2, 286);

    // Stats pill
    ctx.fillStyle = "#e7f8ee";
    drawRoundedRect(ctx, 180, 314, W - 360, 56, 28);
    ctx.fill();
    ctx.strokeStyle = "#8cd9ab";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#16753e";
    ctx.font = "bold 27px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`🏆 Đã đi ${state.checkins.length} chùa • ${getTotalCheckinCount()} lượt Check-in`, W / 2, 352);

    // List of Checked-in Pagodas
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(ctx, 88, 396, W - 176, 560, 26);
    ctx.fill();
    ctx.strokeStyle = "#ebd09b";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#8c2618";
    ctx.font = "bold 30px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("📍 Các điểm chùa đã lưu dấu:", 126, 452);

    if (state.checkins.length === 0) {
      ctx.fillStyle = "#785b48";
      ctx.font = "28px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Hãy chọn chùa và nhấn Check-in để lưu dấu đầu xuân!", W / 2, 660);
    } else {
      state.checkins.slice(0, 7).forEach((c, idx) => {
        const y = 512 + idx * 64;
        const cnt = Number(c.count) || 1;
        ctx.fillStyle = "#3a2114";
        ctx.font = "bold 27px 'Be Vietnam Pro', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`🪷 ${c.pagodaName} (${cnt} lần)`, 128, y);
        ctx.fillStyle = "#785b48";
        ctx.font = "22px 'Be Vietnam Pro', sans-serif";
        ctx.fillText(`     ${c.wardName} • ${c.provinceName}`, 128, y + 28);
      });
    }

    // Latest Drawn Fortune Box at the Bottom of Passport PNG!
    const latestFortune = getLatestFortuneEntry();
    ctx.fillStyle = "#fff8e0";
    drawRoundedRect(ctx, 88, 982, W - 176, 276, 26);
    ctx.fill();
    ctx.strokeStyle = "#dfa032";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = "center";
    if (latestFortune) {
      const { fortune, record, sameCount } = latestFortune;
      ctx.fillStyle = "#b32418";
      ctx.font = "bold 30px 'Be Vietnam Pro', sans-serif";
      const matchSuffix = sameCount >= 2 ? `  •  ✨ Ứng nghiệm ${sameCount} chùa!` : "";
      ctx.fillText(`🎋 Lá Xăm Gần Nhất: Quẻ ${fortune.number} (${fortune.rank})${matchSuffix}`, W / 2, 1036);

      const poemLines = fortune.poem.split("\n");
      ctx.fillStyle = "#7a1f14";
      ctx.font = "bold 34px 'Playfair Display', Georgia, serif";
      ctx.fillText(`"${poemLines[0] || ""}`, W / 2, 1100);
      if (poemLines[1]) {
        ctx.fillText(`${poemLines[1]}"`, W / 2, 1146);
      }

      ctx.fillStyle = "#6b4a33";
      ctx.font = "600 22px 'Be Vietnam Pro', sans-serif";
      ctx.fillText(`🏮 Xin tại ${record.pagodaName} • ${fortune.category}`, W / 2, 1212);
    } else {
      ctx.fillStyle = "#8a5112";
      ctx.font = "bold 28px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("🎋 Chưa xin xăm đầu năm", W / 2, 1105);
      ctx.fillStyle = "#785b48";
      ctx.font = "23px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Vào Chánh Điện và nhấn 'Xin Xăm Đầu Năm' để rút quẻ may mắn 2027!", W / 2, 1152);
    }

    // Footer (không gắn URL / localhost lên ảnh)
    ctx.fillStyle = "#8a5112";
    ctx.font = "600 26px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Vạn Sự Như Ý • Gia Đạo Bình An • #DiChuaTet2027 ✨", W / 2, 1328);

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `ho-chieu-di-chua-tet-2027.png`;
    link.href = dataUrl;
    link.click();
    showToast("📸 Đã tải ảnh Thẻ Check-in Tết 2027 (kèm Lá Xăm) về máy!");
  }

  // --- Tạo Ảnh Kỷ Niệm Lễ Phật Cùng Hội Bạn (PNG 1200x1200) ---
  let lastSouvenirDataUrl = "";

  async function openSouvenirPhotoModal() {
    if (!state.activePagoda) return;
    showToast("📸 Đang tạo khung ảnh kỷ niệm Tết 2027...");

    const canvas = document.createElement("canvas");
    const W = 1200;
    const H = 1200;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Nền sáng vàng kem Tết 2027
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#fffdf6");
    bg.addColorStop(0.55, "#fff2d4");
    bg.addColorStop(1, "#fde8ef");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Ảnh Chánh Điện HD toàn cảnh sáng rực rỡ ở nửa trên
    const altarImg = await loadImageObj("/assets/chanh-dien-hd.jpg");
    ctx.save();
    drawRoundedRect(ctx, 44, 44, W - 88, 520, 28);
    ctx.clip();
    if (altarImg) {
      const scale = Math.max((W - 88) / altarImg.width, 520 / altarImg.height);
      const dw = altarImg.width * scale;
      const dh = altarImg.height * scale;
      ctx.drawImage(altarImg, 44 + (W - 88 - dw) / 2, 44 + (520 - dh) * 0.35, dw, dh);
    }
    ctx.restore();

    // Viền vàng quanh ảnh Tượng Phật
    ctx.strokeStyle = "#e0a538";
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 44, 44, W - 88, 520, 28);
    ctx.stroke();

    // Ribbon Tết 2027 góc trên
    ctx.fillStyle = "#c0392b";
    drawRoundedRect(ctx, 320, 62, W - 640, 52, 26);
    ctx.fill();
    ctx.strokeStyle = "#f7cf73";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#fff3c4";
    ctx.font = "bold 26px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🌸 LỄ PHẬT CÙNG HỘI BẠN • TẾT 2027 🌸", W / 2, 97);

    // Tên chùa & địa chỉ
    ctx.fillStyle = "#8c2618";
    ctx.font = "bold 46px 'Playfair Display', Georgia, serif";
    ctx.fillText(state.activePagoda.name, W / 2, 626);

    ctx.fillStyle = "#6b4a33";
    ctx.font = "600 24px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`📍 ${state.activePagoda.address}`, W / 2, 666);

    // Khu vực 7 chỗ ngồi & bạn bè đang lễ Phật cùng nhau
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    drawRoundedRect(ctx, 44, 696, W - 88, 376, 26);
    ctx.fill();
    ctx.strokeStyle = "#ebd09b";
    ctx.lineWidth = 4;
    ctx.stroke();

    const users = Array.from(state.roomUsers.values());
    ctx.fillStyle = "#8a5112";
    ctx.font = "bold 24px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`🪷 Đang cùng nhau lễ Phật (${users.length} người):`, W / 2, 738);

    // Vẽ tối đa 8 người bạn đang có mặt (với avatar + Chibi + tên)
    const displayUsers = users.slice(0, 8);
    const cols = Math.min(displayUsers.length || 1, 4);
    const rows = Math.ceil(displayUsers.length / 4) || 1;
    const cellW = (W - 140) / cols;
    const startY = rows === 1 ? 855 : 810;

    for (let idx = 0; idx < displayUsers.length; idx++) {
      const u = displayUsers[idx];
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const cx = 70 + cellW * col + cellW / 2;
      const cy = startY + row * 140;

      // Vòng tròn avatar / Chibi
      const uImg = await loadImageObj(u.avatar);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fillStyle = u.gender === "male" ? "#e8f3ff" : "#ffeaf1";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = u.seatIndex !== null ? "#24a159" : "#d99426";
      ctx.stroke();
      ctx.clip();
      if (uImg) {
        ctx.drawImage(uImg, cx - 42, cy - 42, 84, 84);
      } else {
        ctx.font = "44px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(u.gender === "male" ? "👦" : "👧", cx, cy + 16);
      }
      ctx.restore();

      ctx.fillStyle = "#3a2114";
      ctx.font = "bold 23px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(u.username.slice(0, 16), cx, cy + 70);
    }

    // Footer lời chúc & thời gian (không gắn URL / localhost lên ảnh)
    ctx.fillStyle = "#7a1f14";
    ctx.font = "bold 26px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Xuân Đinh Mùi 2027 • Chúc Nhau Bình An & May Mắn ✨", W / 2, 1126);

    ctx.fillStyle = "#785b48";
    ctx.font = "21px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`🕒 ${formatDateTime(Date.now())}`, W / 2, 1164);

    lastSouvenirDataUrl = canvas.toDataURL("image/png");
    dom.souvenirPhotoImg.src = lastSouvenirDataUrl;
    dom.photoModal.classList.remove("hidden");
  }

  function setupPhotoModalHandlers() {
    dom.btnClosePhoto.addEventListener("click", () => {
      dom.photoModal.classList.add("hidden");
    });

    dom.btnDownloadSouvenir.addEventListener("click", () => {
      if (!lastSouvenirDataUrl) return;
      const link = document.createElement("a");
      link.download = `le-phat-tet-2027-${state.activePagoda ? state.activePagoda.id : "chua"}.png`;
      link.href = lastSouvenirDataUrl;
      link.click();
      showToast("💾 Đã lưu ảnh kỷ niệm về máy! Đăng lên Facebook / Story ngay nhé!");
    });

    dom.btnShareNative.addEventListener("click", async () => {
      const pagodaName = state.activePagoda ? state.activePagoda.name : "Chùa Đầu Năm";
      const shareUrl = state.activePagoda
        ? `${window.location.origin}/?pagoda=${encodeURIComponent(state.activePagoda.id)}`
        : window.location.origin;
      const text = `🪷 Mình đang đi chùa lễ Phật đầu năm Tết 2027 tại ${pagodaName}! Vào ngồi cạnh mình chụp ảnh kỷ niệm nhé!`;

      if (navigator.share) {
        try {
          await navigator.share({ title: `Đi Chùa Tết 2027 — ${pagodaName}`, text, url: shareUrl });
          return;
        } catch (_) {}
      }
      copyTextToClipboard(`${text}\n${shareUrl}`, "🔗 Đã copy lời mời & link chùa để gửi cho bạn bè!");
    });

    dom.btnCopySouvenirCaption.addEventListener("click", () => {
      const pagodaName = state.activePagoda ? state.activePagoda.name : "Chùa Đầu Năm";
      const names = Array.from(state.roomUsers.values()).map((u) => u.username).join(", ");
      const shareUrl = state.activePagoda
        ? `${window.location.origin}/?pagoda=${encodeURIComponent(state.activePagoda.id)}`
        : window.location.origin;
      const caption = `🌸 Đầu năm Tết Đinh Mùi 2027 cùng hội bạn (${names}) lễ Phật tại ${pagodaName}! 🪷\nCầu chúc năm mới sức khỏe, bình an, vạn sự hanh thông ✨\nRủ bạn bè vào lễ Phật cùng tại: ${shareUrl}\n#DiChuaTet2027 #LePhatCungBanBe #DongThap`;
      copyTextToClipboard(caption, "📋 Đã copy caption! Dán kèm ảnh lên MXH ngay nhé!");
    });

    dom.btnExitCleanMode.addEventListener("click", () => {
      document.body.classList.remove("clean-screenshot-mode");
      dom.btnExitCleanMode.classList.add("hidden");
    });
  }

  function checkDeepLinkPagoda() {
    try {
      const params = new URLSearchParams(window.location.search);
      const pagodaId = params.get("pagoda");
      if (pagodaId) {
        const found = findPagodaById(pagodaId);
        if (found) {
          enterPagoda(found);
          showToast(`🪷 Bạn đã vào thẳng ${found.name} theo lời mời của bạn bè!`);
        }
      }
    } catch (_) {}
  }

  // --- Directory: Province -> Ward -> Pagodas ---
  function getAllPagodasFlattened() {
    const list = [];
    for (const prov of window.PAGODA_DATA) {
      for (const ward of prov.wards) {
        for (const p of ward.pagodas) {
          list.push({
            ...p,
            provinceId: prov.provinceId,
            provinceName: prov.provinceName,
            wardId: ward.wardId,
            wardName: ward.wardName,
          });
        }
      }
    }
    return list;
  }

  function findPagodaById(pagodaId) {
    return getAllPagodasFlattened().find((p) => p.id === pagodaId) || null;
  }

  function populateProvinces() {
    dom.selectProvince.innerHTML = "";
    window.PAGODA_DATA.forEach((prov) => {
      const opt = document.createElement("option");
      opt.value = prov.provinceId;
      opt.textContent = prov.provinceName;
      dom.selectProvince.appendChild(opt);
    });

    if (!window.PAGODA_DATA.some((p) => p.provinceId === state.selectedProvinceId)) {
      state.selectedProvinceId = "dong-thap";
    }
    dom.selectProvince.value = state.selectedProvinceId;
    populateWards();
  }

  function populateWards() {
    const prov = window.PAGODA_DATA.find((p) => p.provinceId === state.selectedProvinceId) || window.PAGODA_DATA[0];
    dom.selectWard.innerHTML = "";

    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = `Tất cả Xã / Phường (${prov.wards.length} khu vực)`;
    dom.selectWard.appendChild(allOpt);

    prov.wards.forEach((ward) => {
      const opt = document.createElement("option");
      opt.value = ward.wardId;
      opt.textContent = `${ward.wardName} (${ward.pagodas.length} chùa)`;
      dom.selectWard.appendChild(opt);
    });

    const validWard = state.selectedWardId === "all" || prov.wards.some((w) => w.wardId === state.selectedWardId);
    if (!validWard) state.selectedWardId = "all";
    dom.selectWard.value = state.selectedWardId;
  }

  function renderPagodaCards() {
    const prov = window.PAGODA_DATA.find((p) => p.provinceId === state.selectedProvinceId) || window.PAGODA_DATA[0];
    const query = state.searchQuery.trim().toLowerCase();

    const items = [];
    prov.wards.forEach((ward) => {
      if (state.selectedWardId !== "all" && ward.wardId !== state.selectedWardId) return;
      ward.pagodas.forEach((p) => {
        const match =
          !query ||
          p.name.toLowerCase().includes(query) ||
          ward.wardName.toLowerCase().includes(query) ||
          p.address.toLowerCase().includes(query);
        if (match) {
          items.push({
            ...p,
            provinceId: prov.provinceId,
            provinceName: prov.provinceName,
            wardId: ward.wardId,
            wardName: ward.wardName,
          });
        }
      });
    });

    dom.pagodaResultSummary.textContent = `Hiển thị ${items.length} điểm chùa tại ${prov.provinceName}`;
    dom.pagodaGrid.innerHTML = "";

    if (items.length === 0) {
      dom.pagodaGrid.innerHTML = `
        <div class="empty-state">
          🔍 Không tìm thấy điểm chùa phù hợp với từ khóa "${escapeHtml(state.searchQuery)}".
        </div>
      `;
      return;
    }

    items.forEach((item) => {
      const checkinRec = getCheckinRecord(item.id);
      const checked = Boolean(checkinRec);
      const checkinCount = checkinRec ? Number(checkinRec.count) || 1 : 0;
      const liveCount = state.pagodaCounts[item.id] || 0;
      const fortuneRec = state.fortunesByPagoda[item.id];
      const drawnFortune = fortuneRec ? getFortuneById(fortuneRec.fortuneId) : null;
      const sameFortuneCount = drawnFortune
        ? Object.values(state.fortunesByPagoda).filter((r) => r.fortuneId === drawnFortune.id).length
        : 0;

      const card = document.createElement("article");
      card.className = "pagoda-card";
      card.innerHTML = `
        <div>
          <div class="pagoda-card-top">
            <h3 class="pagoda-name serif-title">${escapeHtml(item.name)}</h3>
            <div class="pagoda-badges">
              ${liveCount > 0 ? `<span class="badge badge-live">👥 ${liveCount} đang lễ</span>` : ""}
              ${checked ? `<span class="badge badge-checked">✓ Đã Check-in (${checkinCount} lần)</span>` : ""}
            </div>
          </div>
          <div class="pagoda-meta">
            <span>📍 ${escapeHtml(item.wardName)}</span>
            <span>🏛️ ${escapeHtml(item.address)}</span>
            <span>⏳ Thành lập: ${escapeHtml(item.established)}</span>
          </div>
          <p class="pagoda-desc">${escapeHtml(item.description)}</p>
          <div class="pagoda-tags">
            ${(item.tags || []).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}
          </div>
          ${
            drawnFortune
              ? `<div class="pagoda-fortune-box js-open-fortune" title="Nhấn để mở xem lá xăm">
                  <div class="pagoda-fortune-head">
                    <span>🎋 Quẻ ${escapeHtml(drawnFortune.number)} • ${escapeHtml(drawnFortune.rank)}</span>
                    ${sameFortuneCount >= 2 ? `<span class="pagoda-fortune-lucky-tag">✨ Trùng ${sameFortuneCount} chùa</span>` : ""}
                  </div>
                  <div class="pagoda-fortune-poem">"${escapeHtml(drawnFortune.poem.replace(/\n/g, " / "))}"</div>
                </div>`
              : ""
          }
        </div>
        <div class="pagoda-card-actions">
          <button class="btn btn-outline-gold btn-sm js-checkin" type="button">
            ${checked ? "📍 Check-in thêm" : "📍 Check-in"}
          </button>
          <button class="btn btn-gold btn-sm js-enter" type="button">
            🪷 Vào Lễ Phật →
          </button>
        </div>
      `;

      card.querySelector(".js-checkin").addEventListener("click", () => performCheckin(item));
      card.querySelector(".js-enter").addEventListener("click", () => enterPagoda(item));
      const fBox = card.querySelector(".js-open-fortune");
      if (fBox) {
        fBox.addEventListener("click", () => openFortuneDraw(item, false));
      }
      dom.pagodaGrid.appendChild(card);
    });
  }

  function setupDirectoryHandlers() {
    dom.selectProvince.addEventListener("change", () => {
      state.selectedProvinceId = dom.selectProvince.value;
      state.selectedWardId = "all";
      populateWards();
      saveLocationPreference();
      renderPagodaCards();
    });

    dom.selectWard.addEventListener("change", () => {
      state.selectedWardId = dom.selectWard.value;
      saveLocationPreference();
      renderPagodaCards();
    });

    dom.inputSearch.addEventListener("input", () => {
      state.searchQuery = dom.inputSearch.value;
      renderPagodaCards();
    });

    dom.btnGoHome.addEventListener("click", () => {
      if (state.activePagoda) leavePagoda();
    });
  }

  // --- Sanctuary (Rộng rãi + 7 Ghế + Khu Chờ Đông Người + Chibi Bước Chân) ---
  function updateSanctuaryCheckinButton() {
    if (!state.activePagoda) return;
    const rec = getCheckinRecord(state.activePagoda.id);
    if (rec) {
      const cnt = Number(rec.count) || 1;
      dom.btnSanctuaryCheckin.textContent = `✓ Check-in (${cnt} lần)`;
    } else {
      dom.btnSanctuaryCheckin.textContent = "📍 Check-in";
    }
  }

  function enterPagoda(pagodaItem) {
    state.activePagoda = pagodaItem;
    state.roomUsers.clear();
    state.prevPositions.clear();
    state.prevOccupiedCount = 0;

    dom.sanctuaryPagodaName.textContent = pagodaItem.name;
    dom.sanctuaryPagodaAddr.textContent = pagodaItem.address;
    if (dom.stampPagodaName) dom.stampPagodaName.textContent = pagodaItem.name;
    updateSanctuaryCheckinButton();
    updateSanctuaryFortuneBadge();

    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("pagoda", pagodaItem.id);
      window.history.replaceState({}, "", nextUrl.toString());
    } catch (_) {}

    dom.viewDirectory.classList.add("hidden");
    dom.viewSanctuary.classList.remove("hidden");
    document.body.classList.add("in-sanctuary");
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Đặt người mới vào ở khu vực sàn chờ phía sau 7 đệm đỏ (y: 78..92%)
    const myInitial = {
      id: state.user.id,
      username: state.user.username,
      gender: state.user.gender || "female",
      avatar: state.user.avatar,
      x: Math.round((16 + Math.random() * 68) * 10) / 10,
      y: Math.round((80 + Math.random() * 12) * 10) / 10,
      seatIndex: null,
      action: "idle",
      wish: "",
      updatedAt: Date.now(),
    };
    state.roomUsers.set(state.user.id, myInitial);
    renderSeats();
    renderSanctuaryUsers();

    sendRealtime({
      type: "join_pagoda",
      pagodaId: pagodaItem.id,
      user: myInitial,
    });
  }

  function leavePagoda() {
    if (!state.activePagoda) return;
    sendRealtime({
      type: "leave_pagoda",
      pagodaId: state.activePagoda.id,
      userId: state.user ? state.user.id : null,
    });
    state.activePagoda = null;
    state.roomUsers.clear();
    state.prevPositions.clear();
    dom.viewSanctuary.classList.add("hidden");
    dom.viewDirectory.classList.remove("hidden");
    document.body.classList.remove("in-sanctuary");
    document.body.classList.remove("clean-screenshot-mode");
    dom.btnExitCleanMode.classList.add("hidden");
    setDrawerOpen(false);
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete("pagoda");
      window.history.replaceState({}, "", nextUrl.toString());
    } catch (_) {}
    renderPagodaCards();
  }

  function getSeatOccupant(seatIndex) {
    for (const u of state.roomUsers.values()) {
      if (u.seatIndex === seatIndex) return u;
    }
    return null;
  }

  function renderSeats() {
    dom.seatsRow.innerHTML = "";
    const myId = state.user ? state.user.id : null;
    let mySeat = null;
    let occupiedCount = 0;

    for (let i = 0; i < 7; i++) {
      const occupant = getSeatOccupant(i);
      if (occupant) occupiedCount++;
      const isMine = occupant && occupant.id === myId;
      if (isMine) mySeat = i;

      const mat = document.createElement("button");
      mat.type = "button";
      mat.className = "seat-mat " + (isMine ? "mine" : occupant ? "occupied" : "available");
      mat.dataset.seatIndex = String(i);
      mat.setAttribute(
        "aria-label",
        isMine ? `Đệm ${i + 1} (Bạn đang ngồi)` : occupant ? `Đệm ${i + 1} (${occupant.username})` : `Đệm ${i + 1} trống`
      );
      mat.title = isMine ? "Bạn đang lễ" : occupant ? occupant.username : "Nhấn để lên ngồi";

      mat.addEventListener("click", (e) => {
        e.stopPropagation();
        handleSeatClick(i);
      });

      dom.seatsRow.appendChild(mat);
    }

    // Chỉ hiển thị số đếm siêu gọn (ít chữ nhất có thể)
    const emptyCount = 7 - occupiedCount;
    const waitingCount = Math.max(0, state.roomUsers.size - occupiedCount);
    dom.waitingCountPill.textContent = String(waitingCount);

    if (emptyCount === 0) {
      dom.seatQueueBanner.classList.add("full");
      dom.seatStatusText.textContent = `🔒 7/7${waitingCount > 0 ? ` • ⏳ ${waitingCount}` : ""}`;
    } else {
      dom.seatQueueBanner.classList.remove("full");
      dom.seatStatusText.textContent = `🪷 ${occupiedCount}/7${waitingCount > 0 ? ` • ⏳ ${waitingCount}` : ""}`;
      if (state.prevOccupiedCount === 7 && mySeat === null) {
        showToast("🪷 Có đệm trống rồi! Nhấn để tiến lên lễ Phật!");
      }
    }
    state.prevOccupiedCount = occupiedCount;

    if (mySeat !== null) {
      dom.btnAutoSeat.classList.add("hidden");
      dom.btnLeaveSeat.classList.remove("hidden");
    } else {
      dom.btnAutoSeat.classList.remove("hidden");
      dom.btnLeaveSeat.classList.add("hidden");
    }
  }

  function handleSeatClick(seatIndex) {
    if (!state.activePagoda || !state.user) return;
    const occupant = getSeatOccupant(seatIndex);

    if (occupant && occupant.id === state.user.id) {
      return;
    }

    if (occupant && occupant.id !== state.user.id) {
      return;
    }

    const me = state.roomUsers.get(state.user.id);
    if (me) {
      me.seatIndex = seatIndex;
      me.x = SEAT_POSITIONS[seatIndex].x;
      me.y = SEAT_POSITIONS[seatIndex].y;
      me.action = "seated";
      renderSeats();
      renderSanctuaryUsers();
    }

    sendRealtime({
      type: "claim_seat",
      pagodaId: state.activePagoda.id,
      seatIndex,
    });
  }

  function claimFirstAvailableSeat() {
    for (let i = 0; i < 7; i++) {
      if (!getSeatOccupant(i)) {
        handleSeatClick(i);
        return;
      }
    }
    showToast("⏳ Cả 7 ghế lễ Phật hiện đang kín. Mời bạn chờ ở sân dưới, khi có ghế trống hãy tiến lên nhé!");
  }

  function leaveCurrentSeat() {
    if (!state.activePagoda || !state.user) return;
    const me = state.roomUsers.get(state.user.id);
    if (me) {
      me.seatIndex = null;
      me.x = Math.round((16 + Math.random() * 68) * 10) / 10;
      me.y = Math.round((80 + Math.random() * 12) * 10) / 10;
      me.action = "idle";
      renderSeats();
      renderSanctuaryUsers();
    }
    sendRealtime({
      type: "leave_seat",
      pagodaId: state.activePagoda.id,
    });
  }

  function moveSelfTo(xPercent, yPercent) {
    if (!state.activePagoda || !state.user) return;
    const clampedX = Math.max(6, Math.min(94, Math.round(xPercent * 10) / 10));
    const clampedY = Math.max(74, Math.min(94, Math.round(yPercent * 10) / 10));

    const me = state.roomUsers.get(state.user.id);
    if (me) {
      me.x = clampedX;
      me.y = clampedY;
      if (me.seatIndex !== null) {
        me.seatIndex = null;
        renderSeats();
      }
      me.action = "walking";
      renderSanctuaryUsers();
    }

    sendRealtime({
      type: "move",
      pagodaId: state.activePagoda.id,
      x: clampedX,
      y: clampedY,
    });
  }

  function triggerWalkSteps(userId, node, dx) {
    if (dx < -0.5) {
      node.classList.add("facing-left");
    } else if (dx > 0.5) {
      node.classList.remove("facing-left");
    }
    node.classList.add("is-walking");
    if (state.walkTimers.has(userId)) {
      clearTimeout(state.walkTimers.get(userId));
    }
    const timer = setTimeout(() => {
      node.classList.remove("is-walking");
    }, 700);
    state.walkTimers.set(userId, timer);
  }

  function renderSanctuaryUsers() {
    const myId = state.user ? state.user.id : null;
    const existingNodes = new Map();
    dom.avatarsLayer.querySelectorAll(".user-actor").forEach((node) => {
      existingNodes.set(node.dataset.userId, node);
    });

    const activeIds = new Set();

    for (const u of state.roomUsers.values()) {
      activeIds.add(u.id);
      let node = existingNodes.get(u.id);
      const gender = u.gender === "male" ? "male" : "female";

      let posX = u.x;
      let posY = u.y;
      if (typeof u.seatIndex === "number" && u.seatIndex >= 0 && u.seatIndex < 7) {
        const seatEl = dom.seatsRow.querySelector(`[data-seat-index="${u.seatIndex}"]`);
        if (seatEl && dom.hallFloor) {
          const floorRect = dom.hallFloor.getBoundingClientRect();
          const seatRect = seatEl.getBoundingClientRect();
          if (floorRect.width > 0 && floorRect.height > 0) {
            posX = ((seatRect.left + seatRect.width / 2 - floorRect.left) / floorRect.width) * 100;
            posY = ((seatRect.top + seatRect.height * 0.55 - floorRect.top) / floorRect.height) * 100;
          }
        } else {
          posX = SEAT_POSITIONS[u.seatIndex].x;
          posY = SEAT_POSITIONS[u.seatIndex].y;
        }
      }

      if (!node) {
        node = document.createElement("div");
        node.className = "user-actor" + (u.id === myId ? " is-me" : "");
        node.dataset.userId = u.id;
        node.dataset.gender = gender;
        node.innerHTML = `
          <div class="actor-wish-bubble hidden"></div>
          <div class="chibi-stage">
            <div class="chibi-svg-host">${createChibiSVG(gender)}</div>
            <div class="actor-action-badge hidden"></div>
          </div>
          <div class="actor-label-pill">
            <span class="actor-mini-avatar"></span>
            <span class="actor-name"></span>
          </div>
        `;
        dom.avatarsLayer.appendChild(node);
      } else if (node.dataset.gender !== gender) {
        node.dataset.gender = gender;
        node.querySelector(".chibi-svg-host").innerHTML = createChibiSVG(gender);
      }

      // Kiểm tra sự thay đổi tọa độ để bật hoạt ảnh bước chân Chibi!
      const prev = state.prevPositions.get(u.id);
      if (prev) {
        const dx = posX - prev.x;
        const dy = posY - prev.y;
        if (Math.hypot(dx, dy) > 0.8) {
          triggerWalkSteps(u.id, node, dx);
        }
      }
      state.prevPositions.set(u.id, { x: posX, y: posY });

      node.classList.toggle("is-me", u.id === myId);
      node.classList.toggle("is-seated", u.seatIndex !== null);
      node.classList.toggle("bubble-align-left", posX < 28);
      node.classList.toggle("bubble-align-right", posX > 72);
      node.style.left = `${posX}%`;
      node.style.top = `${posY}%`;
      // Phối cảnh xa-gần 3D: trên 7 đệm đỏ nhỏ hơn nhẹ, đứng chờ phía sau gần camera lớn hơn!
      const depthScale = Math.max(0.8, Math.min(1.18, 0.82 + ((posY - 66) / 28) * 0.34));
      node.style.setProperty("--depth-scale", depthScale.toFixed(2));
      node.style.zIndex = String(Math.round(posY) + (u.id === myId ? 1 : 0));

      // Ảnh đại diện nhỏ kèm tên
      const miniAvatar = node.querySelector(".actor-mini-avatar");
      const currentImg = miniAvatar.querySelector("img");
      if (u.avatar) {
        if (!currentImg || currentImg.src !== u.avatar) {
          miniAvatar.innerHTML = "";
          const img = document.createElement("img");
          img.src = u.avatar;
          img.alt = u.username;
          miniAvatar.appendChild(img);
        }
      } else {
        const emoji = gender === "male" ? "👦" : "👧";
        if (miniAvatar.textContent !== emoji) miniAvatar.textContent = emoji;
      }

      const nameEl = node.querySelector(".actor-name");
      nameEl.textContent = u.id === myId ? `${u.username} (Bạn)` : u.username;

      const badgeEl = node.querySelector(".actor-action-badge");
      if (u.action === "incense") {
        badgeEl.textContent = "🕯️";
        badgeEl.classList.remove("hidden");
      } else if (u.action === "bowing") {
        badgeEl.textContent = "🙏";
        badgeEl.classList.remove("hidden");
      } else if (u.seatIndex !== null) {
        badgeEl.textContent = "🪷";
        badgeEl.classList.remove("hidden");
      } else {
        badgeEl.classList.add("hidden");
      }

      const wishEl = node.querySelector(".actor-wish-bubble");
      if (u.wish) {
        wishEl.textContent = u.wish;
        wishEl.classList.remove("hidden");
      } else {
        wishEl.classList.add("hidden");
      }
    }

    for (const [uid, node] of existingNodes.entries()) {
      if (!activeIds.has(uid)) {
        node.remove();
        state.prevPositions.delete(uid);
      }
    }

    dom.sanctuaryOnlineBadge.textContent = `👥 ${state.roomUsers.size} đang tại chùa`;
    dom.presentUsersList.innerHTML = "";
    for (const u of state.roomUsers.values()) {
      const chip = document.createElement("span");
      chip.className = "present-chip" + (u.seatIndex !== null ? " seated" : "");
      const icon = u.gender === "male" ? "👦" : "👧";
      const statusText = u.seatIndex !== null ? ` • Ghế ${u.seatIndex + 1}` : " • Đang chờ phía dưới";
      chip.textContent = `${icon} ${u.username}${u.id === myId ? " (Bạn)" : ""}${statusText}`;
      dom.presentUsersList.appendChild(chip);
    }
  }

  function triggerPrayAnimation(userId, action, wishText) {
    const u = state.roomUsers.get(userId);
    if (!u) return;
    u.action = action;
    if (wishText) u.wish = wishText;
    renderSanctuaryUsers();

    const actorNode = dom.avatarsLayer.querySelector(`[data-user-id="${CSS.escape(userId)}"]`);
    if (actorNode) {
      actorNode.classList.remove("bowing");
      void actorNode.offsetWidth;
      actorNode.classList.add("bowing");
    }

    if (state.wishTimers.has(userId)) {
      clearTimeout(state.wishTimers.get(userId));
    }
    const timer = setTimeout(() => {
      const userObj = state.roomUsers.get(userId);
      if (userObj) {
        userObj.wish = "";
        if (userObj.action === "bowing" || userObj.action === "incense") {
          userObj.action = userObj.seatIndex !== null ? "seated" : "idle";
        }
        renderSanctuaryUsers();
      }
    }, 6500);
    state.wishTimers.set(userId, timer);
  }

  function setDrawerOpen(isOpen) {
    if (!dom.sanctuaryDrawer) return;
    dom.sanctuaryDrawer.classList.toggle("collapsed", !isOpen);
    dom.sanctuaryDrawer.setAttribute("aria-hidden", isOpen ? "false" : "true");
    if (dom.sanctuaryDrawerBackdrop) {
      dom.sanctuaryDrawerBackdrop.classList.toggle("hidden", !isOpen);
    }
    if (dom.btnToggleDrawer) {
      dom.btnToggleDrawer.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }
  }

  function setupSanctuaryHandlers() {
    dom.btnLeavePagoda.addEventListener("click", leavePagoda);
    if (dom.btnQuickBack) {
      dom.btnQuickBack.addEventListener("click", leavePagoda);
    }
    if (dom.btnToggleDrawer) {
      dom.btnToggleDrawer.addEventListener("click", (e) => {
        e.stopPropagation();
        const isClosed = dom.sanctuaryDrawer.classList.contains("collapsed");
        setDrawerOpen(isClosed);
      });
    }
    if (dom.btnCloseDrawerArrow) {
      dom.btnCloseDrawerArrow.addEventListener("click", () => setDrawerOpen(false));
    }
    if (dom.sanctuaryDrawerBackdrop) {
      dom.sanctuaryDrawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
    }

    dom.btnInviteFriend.addEventListener("click", () => {
      if (!state.activePagoda) return;
      const inviteUrl = `${window.location.origin}/?pagoda=${encodeURIComponent(state.activePagoda.id)}`;
      copyTextToClipboard(
        inviteUrl,
        `🔗 Đã copy link vào thẳng ${state.activePagoda.name}! Gửi cho bạn bè vào ngồi cạnh chụp ảnh nhé!`
      );
      setDrawerOpen(false);
    });
    dom.btnTakePhoto.addEventListener("click", () => {
      setDrawerOpen(false);
      openSouvenirPhotoModal();
    });
    dom.btnCleanScreenshot.addEventListener("click", () => {
      setDrawerOpen(false);
      document.body.classList.add("clean-screenshot-mode");
      dom.btnExitCleanMode.classList.remove("hidden");
      showToast("🖼️ Đã ẩn hết nút bấm! Bạn có thể chụp màn hình thật đẹp ngay bây giờ.");
    });
    dom.btnSanctuaryCheckin.addEventListener("click", () => {
      if (state.activePagoda) performCheckin(state.activePagoda);
    });
    dom.btnAutoSeat.addEventListener("click", () => {
      claimFirstAvailableSeat();
      setDrawerOpen(false);
    });
    dom.btnLeaveSeat.addEventListener("click", () => {
      leaveCurrentSeat();
      setDrawerOpen(false);
    });

    dom.hallFloor.addEventListener("click", (e) => {
      if (e.target.closest(".seat-mat")) return;
      const rect = dom.hallFloor.getBoundingClientRect();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      if (yPct < 73) {
        return;
      }
      moveSelfTo(xPct, yPct);
    });

    window.addEventListener("keydown", (e) => {
      if (!state.activePagoda || !state.user) return;
      if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        return;
      }
      const me = state.roomUsers.get(state.user.id);
      if (!me) return;
      const step = 4.5;
      let dx = 0;
      let dy = 0;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") dx = -step;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") dx = step;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") dy = -step;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") dy = step;
      if (dx === 0 && dy === 0) return;

      e.preventDefault();
      const baseY = me.seatIndex !== null ? 68 : me.y;
      moveSelfTo(me.x + dx, baseY + dy);
    });

    dom.btnOfferIncense.addEventListener("click", () => {
      if (!state.activePagoda || !state.user) return;
      const wish = "🕯️ Dâng nén tâm hương cầu bình an";
      setDrawerOpen(false);
      triggerPrayAnimation(state.user.id, "incense", wish);
      sendRealtime({ type: "pray", pagodaId: state.activePagoda.id, action: "incense", wish });
    });

    dom.btnBowBuddha.addEventListener("click", () => {
      if (!state.activePagoda || !state.user) return;
      const wish = "🙏 Nam Mô A Di Đà Phật";
      setDrawerOpen(false);
      triggerPrayAnimation(state.user.id, "bowing", wish);
      sendRealtime({ type: "pray", pagodaId: state.activePagoda.id, action: "bowing", wish });
    });

    dom.wishForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = dom.inputWish.value.trim();
      if (!text || !state.activePagoda || !state.user) return;
      const wish = `🪷 ${text}`;
      dom.inputWish.value = "";
      setDrawerOpen(false);
      triggerPrayAnimation(state.user.id, "bowing", wish);
      sendRealtime({ type: "pray", pagodaId: state.activePagoda.id, action: "bowing", wish });
    });

    window.addEventListener("resize", () => {
      if (state.activePagoda) renderSanctuaryUsers();
    });
  }

  // --- Real-time Sync (WebSocket + BroadcastChannel fallback) ---
  function setWsStatus(status, label) {
    dom.wsStatusPill.className = `ws-status ${status}`;
    dom.wsStatusPill.textContent = label;
  }

  function sendRealtime(payload) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(payload));
    } else if (state.bc && state.user) {
      state.bc.postMessage({ ...payload, senderId: state.user.id, user: state.roomUsers.get(state.user.id) });
    }
  }

  function applyRoomUsers(usersArray) {
    state.roomUsers.clear();
    usersArray.forEach((u) => state.roomUsers.set(u.id, u));
    renderSeats();
    renderSanctuaryUsers();
  }

  function connectRealtime() {
    if (!state.user) return;

    if ("BroadcastChannel" in window && !state.bc) {
      state.bc = new BroadcastChannel("di_chua_dau_nam_sync");
      state.bc.onmessage = (ev) => {
        if (state.wsConnected) return;
        const msg = ev.data;
        if (!msg || msg.senderId === state.user.id) return;
        if (!state.activePagoda || msg.pagodaId !== state.activePagoda.id) return;

        if (msg.type === "join_pagoda" && msg.user) {
          state.roomUsers.set(msg.user.id, msg.user);
          renderSeats();
          renderSanctuaryUsers();
          const me = state.roomUsers.get(state.user.id);
          if (me) {
            state.bc.postMessage({ type: "presence_reply", pagodaId: state.activePagoda.id, senderId: state.user.id, user: me });
          }
        } else if (msg.type === "presence_reply" && msg.user) {
          state.roomUsers.set(msg.user.id, msg.user);
          renderSeats();
          renderSanctuaryUsers();
        } else if (msg.type === "leave_pagoda" && msg.userId) {
          state.roomUsers.delete(msg.userId);
          renderSeats();
          renderSanctuaryUsers();
        } else if (msg.user) {
          state.roomUsers.set(msg.user.id, msg.user);
          renderSeats();
          renderSanctuaryUsers();
        }
      };
    }

    if (window.location.protocol === "file:") {
      setWsStatus("offline", "● Chế độ ngoại tuyến (đồng bộ giữa các tab)");
      return;
    }

    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProtocol}//${window.location.host}/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      state.ws = ws;

      ws.addEventListener("open", () => {
        state.wsConnected = true;
        setWsStatus("connected", "● Trực tuyến • Đồng bộ đa thiết bị");
        ws.send(JSON.stringify({ type: "hello", userId: state.user.id }));

        if (state.activePagoda) {
          const me = state.roomUsers.get(state.user.id) || {
            id: state.user.id,
            username: state.user.username,
            gender: state.user.gender || "female",
            avatar: state.user.avatar,
            x: 50,
            y: 78,
          };
          ws.send(JSON.stringify({ type: "join_pagoda", pagodaId: state.activePagoda.id, user: me }));
        }
      });

      ws.addEventListener("message", (event) => {
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }

        if (msg.type === "pagoda_counts") {
          state.pagodaCounts = msg.counts || {};
          if (!state.activePagoda) renderPagodaCards();
        } else if (msg.type === "room_state" && state.activePagoda && msg.pagodaId === state.activePagoda.id) {
          applyRoomUsers(msg.users || []);
        } else if (msg.type === "user_updated" && msg.user && state.activePagoda) {
          state.roomUsers.set(msg.user.id, msg.user);
          renderSeats();
          renderSanctuaryUsers();
        } else if (msg.type === "user_left" && state.activePagoda) {
          applyRoomUsers(msg.users || []);
        } else if (msg.type === "user_prayed" && msg.user && state.activePagoda) {
          state.roomUsers.set(msg.user.id, msg.user);
          triggerPrayAnimation(msg.user.id, msg.user.action, msg.user.wish);
        } else if (msg.type === "seat_taken") {
          showToast(`⏳ Ghế số ${msg.seatIndex + 1} vừa có "${msg.occupiedBy}" ngồi trước. Mời bạn chọn ghế trống hoặc chờ ở sân dưới!`);
          const me = state.roomUsers.get(state.user.id);
          if (me && me.seatIndex === msg.seatIndex) {
            me.seatIndex = null;
            me.x = 50;
            me.y = 78;
            renderSeats();
            renderSanctuaryUsers();
          }
        }
      });

      ws.addEventListener("close", () => {
        state.wsConnected = false;
        setWsStatus("offline", "● Đang kết nối lại...");
        setTimeout(connectRealtime, 2500);
      });

      ws.addEventListener("error", () => {
        ws.close();
      });
    } catch (_) {
      setWsStatus("offline", "● Chế độ đồng bộ nội bộ");
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --- Bootstrap ---
  function init() {
    loadFromLocalStorage();
    setupOnboardingHandlers();
    setupProfileModalHandlers();
    setupHistoryModalHandlers();
    setupPhotoModalHandlers();
    setupFortuneModalHandlers();
    setupDirectoryHandlers();
    setupSanctuaryHandlers();

    populateProvinces();
    renderPagodaCards();

    if (!state.user) {
      showOnboarding();
    } else {
      renderTopbarUser();
      connectRealtime();
      checkDeepLinkPagoda();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
