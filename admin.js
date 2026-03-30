const DEFAULT_PROMO_SLIDES = [
  {
    id: "visual-league",
    title: "시각 내전",
    meta: "행사 기간 : 4월 8일(수)~4월 10일(금)",
    image: "assets/event-banner-poster.jpeg",
    link: "",
    background: "#b9c0cd",
    dark: false
  },
  {
    id: "circle-leader-recruitment",
    title: "써클장 모집",
    meta: "기간 : 페이지 확인",
    image: "",
    link: "https://forms.gle/rQKQXmLhevxFGWRbA",
    background: "#b8b8b8",
    dark: true
  }
];

const DEFAULT_STUDENT_EVENTS = [
  {
    id: "circle-recruitment",
    title: "써클 모집 기간 · 19:00",
    start: "2026-03-24",
    end: "2026-03-24",
    type: "student-event"
  },
  {
    id: "visual-war",
    title: "시각디자인학과 내전",
    start: "2026-04-08",
    end: "2026-04-10",
    type: "student-event"
  }
];

function cloneData(data) {
  return JSON.parse(JSON.stringify(data));
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

const state = {
  promoSlides: cloneData(DEFAULT_PROMO_SLIDES),
  studentEvents: cloneData(DEFAULT_STUDENT_EVENTS),
  promoEditorIndex: 0,
  session: null
};

const refs = {
  promoList: document.querySelector("#promo-slide-list"),
  eventList: document.querySelector("#student-event-list"),
  status: document.querySelector("#admin-status"),
  addPromo: document.querySelector("#add-promo-slide"),
  addEvent: document.querySelector("#add-student-event"),
  save: document.querySelector("#save-admin-data"),
  reset: document.querySelector("#reset-admin-data"),
  promoPrev: document.querySelector("#promo-prev"),
  promoNext: document.querySelector("#promo-next"),
  promoPosition: document.querySelector("#promo-position"),
  editorGrid: document.querySelector("#admin-editor-grid"),
  actionBoard: document.querySelector("#admin-action-board"),
  loginModal: document.querySelector("#admin-login-modal"),
  loginForm: document.querySelector("#admin-login-form"),
  email: document.querySelector("#admin-email"),
  password: document.querySelector("#admin-password"),
  authStatus: document.querySelector("#admin-auth-status"),
  sessionPanel: document.querySelector("#admin-session-panel"),
  sessionEmail: document.querySelector("#admin-session-email"),
  signOut: document.querySelector("#admin-signout")
};

function setStatus(message) {
  if (refs.status) {
    refs.status.textContent = message;
  }
}

function setAuthStatus(message) {
  if (refs.authStatus) {
    refs.authStatus.textContent = message;
  }
}

function setEditorVisibility(visible) {
  if (refs.editorGrid) refs.editorGrid.hidden = false;
  if (refs.actionBoard) refs.actionBoard.hidden = false;
  if (refs.loginModal) {
    refs.loginModal.classList.toggle("active", !visible);
    refs.loginModal.setAttribute("aria-hidden", visible ? "true" : "false");
  }
  document.body.classList.toggle("admin-locked", !visible);
}

function ensurePromoShape(slide, index) {
  return {
    id: slide.id || makeId("promo"),
    title: slide.title || "",
    meta: slide.meta || "",
    image: slide.image || "",
    link: slide.link || "",
    background: slide.background || "#b8b8b8",
    dark: Boolean(slide.dark)
  };
}

function ensureEventShape(event) {
  return {
    id: event.id || makeId("student-event"),
    title: event.title || "",
    start: event.start || "2026-03-30",
    end: event.end || event.start || "2026-03-30",
    type: "student-event"
  };
}

function updatePromoControls() {
  const count = state.promoSlides.length;
  const safeCount = count || 1;
  const current = count ? state.promoEditorIndex + 1 : 0;
  if (refs.promoPosition) {
    refs.promoPosition.textContent = `${current} / ${safeCount}`;
  }
  if (refs.promoPrev) refs.promoPrev.disabled = count <= 1;
  if (refs.promoNext) refs.promoNext.disabled = count <= 1;
}

function renderPromoSlides() {
  if (!refs.promoList) return;
  refs.promoList.innerHTML = "";

  if (!state.promoSlides.length) {
    refs.promoList.innerHTML = '<p class="admin-list-empty">등록된 배너가 없습니다. 배너 추가로 새 항목을 만들어 주세요.</p>';
    updatePromoControls();
    return;
  }

  state.promoEditorIndex = Math.max(0, Math.min(state.promoEditorIndex, state.promoSlides.length - 1));
  const slide = state.promoSlides[state.promoEditorIndex];
  const index = state.promoEditorIndex;

  const item = document.createElement("article");
  item.className = "admin-item admin-item-promo";
  item.innerHTML = `
    <div class="admin-item-header">
      <strong>배너 ${index + 1}</strong>
      <button class="inline-link admin-danger" type="button" data-remove-promo="${index}">삭제</button>
    </div>
    <div class="admin-form-grid">
      <label class="admin-field">
        <span>행사명</span>
        <input type="text" value="${slide.title}" data-promo-field="title" data-index="${index}" />
      </label>
      <label class="admin-field">
        <span>기간/설명</span>
        <input type="text" value="${slide.meta}" data-promo-field="meta" data-index="${index}" />
      </label>
      <label class="admin-field admin-field-wide">
        <span>포스터 이미지 경로 또는 URL</span>
        <input type="text" value="${slide.image}" data-promo-field="image" data-index="${index}" placeholder="예: assets/event-banner-poster.jpeg 또는 이미지 URL" />
      </label>
      <label class="admin-field admin-field-wide">
        <span>클릭 링크</span>
        <input type="text" value="${slide.link}" data-promo-field="link" data-index="${index}" placeholder="비우면 클릭 링크 없음" />
      </label>
      <label class="admin-field">
        <span>배경 색상</span>
        <input type="text" value="${slide.background}" data-promo-field="background" data-index="${index}" placeholder="#b8b8b8" />
      </label>
      <label class="admin-toggle">
        <input type="checkbox" ${slide.dark ? "checked" : ""} data-promo-field="dark" data-index="${index}" />
        <span>어두운 텍스트 스타일 사용</span>
      </label>
    </div>
  `;
  refs.promoList.appendChild(item);
  updatePromoControls();
}

function renderStudentEvents() {
  if (!refs.eventList) return;
  refs.eventList.innerHTML = "";

  state.studentEvents.forEach((event, index) => {
    const item = document.createElement("article");
    item.className = "admin-item";
    item.innerHTML = `
      <div class="admin-item-header">
        <strong>학생회 일정 ${index + 1}</strong>
        <button class="inline-link admin-danger" type="button" data-remove-event="${index}">삭제</button>
      </div>
      <div class="admin-form-grid admin-form-grid-events">
        <label class="admin-field admin-field-wide">
          <span>일정명</span>
          <input type="text" value="${event.title}" data-event-field="title" data-index="${index}" />
        </label>
        <label class="admin-field">
          <span>시작일</span>
          <input type="date" value="${event.start}" data-event-field="start" data-index="${index}" />
        </label>
        <label class="admin-field">
          <span>종료일</span>
          <input type="date" value="${event.end}" data-event-field="end" data-index="${index}" />
        </label>
      </div>
    `;
    refs.eventList.appendChild(item);
  });
}

function renderAll() {
  renderPromoSlides();
  renderStudentEvents();
}

async function loadRemoteState() {
  if (!window.kmuSupabaseApi) {
    setStatus("Supabase 연결을 찾을 수 없습니다.");
    return;
  }

  setStatus("Supabase 데이터를 불러오는 중입니다...");
  const [promoSlides, studentEvents] = await Promise.all([
    window.kmuSupabaseApi.fetchPromoSlides(DEFAULT_PROMO_SLIDES),
    window.kmuSupabaseApi.fetchStudentEvents(DEFAULT_STUDENT_EVENTS)
  ]);

  state.promoSlides = promoSlides.map(ensurePromoShape);
  state.studentEvents = studentEvents.map(ensureEventShape);
  state.promoEditorIndex = 0;
  renderAll();
  setStatus("Supabase 데이터를 불러왔습니다.");
}

async function saveAll() {
  if (!state.session || !window.kmuSupabaseApi) {
    setStatus("로그인 후 저장할 수 있습니다.");
    return;
  }

  const promoPayload = state.promoSlides
    .map(ensurePromoShape)
    .filter((slide) => slide.title.trim());
  const eventPayload = state.studentEvents
    .map(ensureEventShape)
    .filter((event) => event.title.trim() && event.start && event.end);

  try {
    setStatus("Supabase에 저장 중입니다...");
    const [savedSlides, savedEvents] = await Promise.all([
      window.kmuSupabaseApi.replacePromoSlides(promoPayload),
      window.kmuSupabaseApi.replaceStudentEvents(eventPayload)
    ]);
    state.promoSlides = savedSlides.map(ensurePromoShape);
    state.studentEvents = savedEvents.map(ensureEventShape);
    renderAll();
    setStatus("저장되었습니다.");
  } catch (error) {
    console.error(error);
    setStatus(`저장 실패: ${error.message || "Supabase 설정을 확인해 주세요."}`);
  }
}

async function handleAuthSession(session) {
  state.session = session;
  const loggedIn = Boolean(session);
  if (refs.loginForm) refs.loginForm.hidden = loggedIn;
  if (refs.sessionPanel) refs.sessionPanel.hidden = !loggedIn;
  if (refs.sessionEmail) refs.sessionEmail.textContent = session?.user?.email || "-";
  setEditorVisibility(loggedIn);

  if (loggedIn) {
    setAuthStatus("로그인되었습니다. 저장하면 메인 사이트에 바로 반영됩니다.");
    setStatus("편집 가능한 상태입니다.");
  } else {
    setAuthStatus("");
    setStatus("읽기 전용으로 표시 중입니다. 로그인 후 저장할 수 있습니다.");
  }
}

function bindInteractions() {
  refs.loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!window.kmuSupabaseApi) {
      setAuthStatus("Supabase 연결을 찾을 수 없습니다.");
      return;
    }

    try {
      setAuthStatus("로그인 중입니다...");
      const { error } = await window.kmuSupabaseApi.signIn(refs.email.value.trim(), refs.password.value);
      if (error) throw error;
      refs.password.value = "";
    } catch (error) {
      console.error(error);
      setAuthStatus(`로그인 실패: ${error.message || "계정을 확인해 주세요."}`);
    }
  });

  refs.signOut?.addEventListener("click", async () => {
    if (!window.kmuSupabaseApi) return;
    await window.kmuSupabaseApi.signOut();
    setAuthStatus("로그아웃되었습니다.");
  });

  refs.addPromo?.addEventListener("click", () => {
    state.promoSlides.push(ensurePromoShape({
      id: makeId("promo"),
      title: "새 행사",
      meta: "기간을 입력하세요",
      image: "",
      link: "",
      background: "#b8b8b8",
      dark: true
    }));
    state.promoEditorIndex = state.promoSlides.length - 1;
    renderPromoSlides();
    setStatus("새 행사 배너를 추가했습니다. 저장해 주세요.");
  });

  refs.addEvent?.addEventListener("click", () => {
    state.studentEvents.push(ensureEventShape({
      id: makeId("student-event"),
      title: "새 학생회 행사",
      start: "2026-03-30",
      end: "2026-03-30"
    }));
    renderStudentEvents();
    setStatus("새 학생회 일정을 추가했습니다. 저장해 주세요.");
  });

  refs.save?.addEventListener("click", saveAll);

  refs.promoPrev?.addEventListener("click", () => {
    if (state.promoSlides.length <= 1) return;
    state.promoEditorIndex = (state.promoEditorIndex - 1 + state.promoSlides.length) % state.promoSlides.length;
    renderPromoSlides();
  });

  refs.promoNext?.addEventListener("click", () => {
    if (state.promoSlides.length <= 1) return;
    state.promoEditorIndex = (state.promoEditorIndex + 1) % state.promoSlides.length;
    renderPromoSlides();
  });

  refs.reset?.addEventListener("click", () => {
    state.promoSlides = cloneData(DEFAULT_PROMO_SLIDES);
    state.studentEvents = cloneData(DEFAULT_STUDENT_EVENTS);
    state.promoEditorIndex = 0;
    renderAll();
    setStatus("기본값으로 되돌렸습니다. 저장하면 Supabase에 반영됩니다.");
  });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.dataset.promoField) {
      const index = Number(target.dataset.index);
      const field = target.dataset.promoField;
      if (!state.promoSlides[index]) return;
      state.promoSlides[index][field] = target.type === "checkbox" ? target.checked : target.value;
      setStatus("변경사항이 있습니다. 저장해 주세요.");
    }

    if (target.dataset.eventField) {
      const index = Number(target.dataset.index);
      const field = target.dataset.eventField;
      if (!state.studentEvents[index]) return;
      state.studentEvents[index][field] = target.value;
      setStatus("변경사항이 있습니다. 저장해 주세요.");
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const promoRemove = target.closest("[data-remove-promo]");
    if (promoRemove) {
      const index = Number(promoRemove.getAttribute("data-remove-promo"));
      state.promoSlides.splice(index, 1);
      state.promoEditorIndex = Math.max(0, Math.min(state.promoEditorIndex, state.promoSlides.length - 1));
      renderPromoSlides();
      setStatus("행사 배너를 삭제했습니다. 저장해 주세요.");
      return;
    }

    const eventRemove = target.closest("[data-remove-event]");
    if (eventRemove) {
      const index = Number(eventRemove.getAttribute("data-remove-event"));
      state.studentEvents.splice(index, 1);
      renderStudentEvents();
      setStatus("학생회 일정을 삭제했습니다. 저장해 주세요.");
    }
  });
}

async function initializeAdminPage() {
  bindInteractions();
  setEditorVisibility(false);

  if (!window.kmuSupabaseApi) {
    setAuthStatus("");
    setStatus("Supabase 연결을 찾을 수 없습니다.");
    return;
  }

  try {
    await loadRemoteState();
  } catch (error) {
    console.error(error);
  }

  window.kmuSupabaseApi.onAuthStateChange((_event, session) => {
    handleAuthSession(session);
  });

  try {
    const session = await window.kmuSupabaseApi.getSession();
    await handleAuthSession(session);
  } catch (error) {
    console.error(error);
    setAuthStatus(`세션 확인 실패: ${error.message || "Supabase 연결을 확인해 주세요."}`);
  }
}

initializeAdminPage();
