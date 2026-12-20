/* ==========================================================================
   الخباط — منطق التطبيق التفاعلي (عربي / فرنسي)
   ========================================================================== */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const D = window.KH_DATA || { anatomy: {}, timeline: [], biomarkers: [], quiz: [] };
  const T = window.KH_T || ((k) => k);
  const LANG = window.KH_LANG || "ar";
  const fmtNum = (n, digits = 1) => Number(n).toFixed(digits).replace(".", LANG === "fr" ? "," : ".");

  /* ---------------- أدوات مساعدة ---------------- */
  const store = {
    get(k, fb) {
      try { const v = localStorage.getItem(k); return v === null ? fb : JSON.parse(v); }
      catch (e) { return fb; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  let toastTimer = null;
  function toast(msg, ms = 3200) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    el.classList.add("toast-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = "none"; el.classList.remove("toast-show"); }, ms);
  }

  /* ---------------- المظهر والخط ---------------- */
  const root = document.documentElement;
  const fsKey = "khbat.fs", themeKey = "khbat.theme", contrastKey = "khbat.contrast";

  function applyFont(px) {
    const v = Math.min(22, Math.max(14, px));
    root.style.setProperty("--fs", v + "px");
    store.set(fsKey, v);
  }
  applyFont(store.get(fsKey, 17));
  $("#fontUp").addEventListener("click", () => applyFont(parseFloat(getComputedStyle(root).getPropertyValue("--fs")) + 1));
  $("#fontDown").addEventListener("click", () => applyFont(parseFloat(getComputedStyle(root).getPropertyValue("--fs")) - 1));

  const savedTheme = store.get(themeKey, null);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
  setTheme(initialTheme);
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    const btn = $("#btnTheme");
    btn.setAttribute("aria-pressed", String(t === "dark"));
    btn.setAttribute("aria-label", t === "dark" ? T("themeLight") : T("themeDark"));
    store.set(themeKey, t);
  }
  $("#btnTheme").addEventListener("click", () => setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"));

  const savedContrast = store.get(contrastKey, "normal");
  setContrast(savedContrast);
  function setContrast(c) {
    if (c === "high") root.setAttribute("data-contrast", "high");
    else root.removeAttribute("data-contrast");
    $("#btnContrast").setAttribute("aria-pressed", String(c === "high"));
    store.set(contrastKey, c);
  }
  $("#btnContrast").addEventListener("click", () => setContrast(root.getAttribute("data-contrast") === "high" ? "normal" : "high"));

  /* ---------------- القائمة والتنقل ---------------- */
  const nav = $("#mainNav"), menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  });
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("open") && !e.target.closest(".topbar")) {
      nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------------- تبديل اللغة مع الحفاظ على القسم ---------------- */
  $$('a[hreflang="ar"], a[hreflang="fr"]').forEach(a => {
    a.addEventListener("click", () => {
      if (!location.hash) return;
      const base = (a.getAttribute("href") || "").split("#")[0];
      a.setAttribute("href", base + location.hash);
    });
  });

  /* ---------------- شريط التقدّم ---------------- */
  const bar = $("#readbar");
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- تتبّع القسم النشط ---------------- */
  const navLinks = $$("#mainNav a").filter(a => (a.getAttribute("href") || "").charAt(0) === "#");
  const linkMap = new Map(navLinks.map(a => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const a = linkMap.get(en.target.id);
        if (!a) return;
        navLinks.forEach(l => l.classList.remove("active"));
        a.classList.add("active");
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    $$("main section[id]").forEach(s => io.observe(s));
  }

  /* ---------------- التشريح التفاعلي ---------------- */
  const anatInfo = $("#anatomyInfo");
  const hotspots = $$(".hotspot");
  function showAnatomy(key, el) {
    const d = D.anatomy[key];
    if (!d) return;
    hotspots.forEach(h => h.setAttribute("aria-pressed", String(h === el)));
    anatInfo.innerHTML = "<h4>" + d.title + "</h4><p>" + d.text + "</p>";
  }
  hotspots.forEach(h => {
    const key = h.getAttribute("data-key");
    h.setAttribute("aria-pressed", "false");
    h.addEventListener("click", () => showAnatomy(key, h));
    h.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showAnatomy(key, h); }
    });
  });

  /* ---------------- الخط الزمني ---------------- */
  const tl = $("#timeline");
  if (tl && D.timeline.length) {
    tl.innerHTML = D.timeline.map((it, i) => {
      const era = it.era === "islamic" ? " era-islamic" : it.era === "modern" ? " era-modern" : "";
      return '<div class="tl-item' + era + '" role="button" tabindex="0" aria-expanded="false">' +
        '<div class="year">' + it.year + '</div>' +
        '<div class="body"><span class="tag">' + it.tag + '</span><h4>' + it.title + '</h4><p>' + it.text + '</p></div>' +
        '</div>';
    }).join("");
    $$(".tl-item", tl).forEach(item => {
      const toggle = () => {
        const open = item.classList.toggle("open");
        item.setAttribute("aria-expanded", String(open));
      };
      item.addEventListener("click", toggle);
      item.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
    });
  }

  /* ---------------- المؤشرات الحيوية ---------------- */
  const bioBody = $("#bioBody");
  const statusMap = {
    routine: { label: T("bioStatusRoutine"), cls: "green" },
    adjunct: { label: T("bioStatusAdjunct"), cls: "blue" },
    research: { label: T("bioStatusResearch"), cls: "gold" }
  };
  function renderBio(filter) {
    if (!bioBody) return;
    const rows = D.biomarkers.filter(b => !filter || filter === "all" || b.status === filter);
    bioBody.innerHTML = rows.map(b => {
      const s = statusMap[b.status] || { label: b.status, cls: "" };
      return "<tr><td><strong>" + b.name + "</strong></td><td>" + b.sample + "</td><td>" + b.role +
        '</td><td><span class="pill ' + s.cls + '">' + s.label + "</span></td><td>" + b.note + "</td></tr>";
    }).join("") || '<tr><td colspan="5" class="muted">' + T("bioEmpty") + "</td></tr>";
  }
  renderBio("all");
  $$("[data-bio]").forEach(btn => {
    btn.addEventListener("click", () => {
      $$("[data-bio]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      renderBio(btn.getAttribute("data-bio"));
    });
  });

  /* ---------------- تقييم الأعراض ---------------- */
  const triageForm = $("#triageForm");
  if (triageForm) {
    triageForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const out = $("#triageOut");
      const checked = $$("#triageChecks input:checked");
      const red = [], amber = [], green = [];
      checked.forEach(c => {
        const label = c.closest("label").textContent.trim().replace(/\s+/g, " ");
        if (c.dataset.flag === "red") red.push(label);
        else if (c.dataset.flag === "amber") amber.push(label);
        else green.push(label);
      });

      if (!checked.length) {
        out.className = "triage-out show";
        out.innerHTML = T("triageNone");
        return;
      }

      const sep = T("itemsSep");
      if (red.length) {
        out.className = "triage-out show urgent";
        out.innerHTML = T("triageRed", { items: red.join(sep) });
        out.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      if (amber.length) {
        out.className = "triage-out show caution";
        out.innerHTML = T("triageAmber", { items: amber.join(sep) });
        out.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      out.className = "triage-out show calm";
      out.innerHTML = T("triageGreen", { items: green.join(sep) });
      out.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    triageForm.addEventListener("reset", () => {
      const out = $("#triageOut");
      out.className = "triage-out";
      out.innerHTML = "";
    });
  }

  /* ---------------- مقياس القطر ---------------- */
  const diaRange = $("#diaRange"), diaSex = $("#diaSex"), diaValue = $("#diaValue"),
        diaGauge = $("#diaGauge"), diaVerdict = $("#diaVerdict");

  function updateDiameter() {
    const v = parseFloat(diaRange.value);
    const female = diaSex.value === "f";
    const repair = female ? 5.0 : 5.5;
    diaValue.textContent = fmtNum(v);
    diaGauge.style.width = Math.min(100, Math.max(0, ((v - 1.5) / 6.5) * 100)) + "%";

    let cls = "ok", title = "", body = "", extra = "";
    if (v < 3.0) {
      title = T("diaNormalTitle");
      body = T("diaNormalBody");
      extra = T("diaNormalExtra");
    } else if (v < 4.0) {
      cls = "warn";
      title = T("diaSmallTitle");
      body = T("diaSmallBody");
      extra = T("diaSmallExtra");
    } else if (v < 5.0) {
      cls = "warn";
      title = T("diaMediumTitle");
      body = T("diaMediumBody");
      extra = T("diaMediumExtra");
    } else if (v < repair) {
      cls = "bad";
      title = T("diaLargeTitle", { max: fmtNum(repair) });
      body = T("diaLargeBody");
      extra = T("diaLargeExtra");
    } else {
      cls = "bad";
      title = T("diaRepairTitle", { thr: fmtNum(repair), sex: female ? T("diaFemale") : T("diaMale") });
      body = T("diaRepairBody");
      extra = T("diaRepairExtra");
    }
    diaVerdict.className = "verdict " + cls;
    diaVerdict.innerHTML = "<b>" + title + "</b><span>" + body + "</span>" +
      (extra ? '<div class="src" style="margin-top:.5rem">' + extra + "</div>" : "");
  }
  if (diaRange) {
    diaRange.addEventListener("input", updateDiameter);
    diaSex.addEventListener("change", updateDiameter);
    updateDiameter();
  }

  /* ---------------- حاسبة النمو ---------------- */
  const gCalc = $("#gCalc");
  if (gCalc) {
    gCalc.addEventListener("click", () => {
      const out = $("#gOut");
      const d1 = parseFloat($("#gD1").value), d2 = parseFloat($("#gD2").value);
      const t1 = $("#gDate1").value, t2 = $("#gDate2").value;
      out.style.display = "block";
      if (!isFinite(d1) || !isFinite(d2) || !t1 || !t2) {
        out.className = "verdict warn";
        out.innerHTML = "<b>" + T("gMissingTitle") + "</b><span>" + T("gMissingBody") + "</span>";
        return;
      }
      const dt1 = new Date(t1), dt2 = new Date(t2);
      const years = (dt2 - dt1) / (365.25 * 24 * 3600 * 1000);
      if (years <= 0) {
        out.className = "verdict bad";
        out.innerHTML = "<b>" + T("gBadDatesTitle") + "</b><span>" + T("gBadDatesBody") + "</span>";
        return;
      }
      if (years < 0.08) {
        out.className = "verdict warn";
        out.innerHTML = "<b>" + T("gShortTitle") + "</b><span>" + T("gShortBody") + "</span>";
        return;
      }
      const rate = ((d2 - d1) * 10) / years;
      const r = fmtNum(rate);
      if (rate < 0) {
        out.className = "verdict warn";
        out.innerHTML = "<b>" + T("gNegativeTitle") + "</b><span>" + T("gNegativeBody") + "</span>";
      } else if (rate > 10) {
        out.className = "verdict bad";
        out.innerHTML = "<b>" + T("gFastTitle", { rate: r }) + "</b><span>" + T("gFastBody") + "</span>";
      } else if (rate > 5) {
        out.className = "verdict warn";
        out.innerHTML = "<b>" + T("gMidTitle", { rate: r }) + "</b><span>" + T("gMidBody") + "</span>";
      } else {
        out.className = "verdict ok";
        out.innerHTML = "<b>" + T("gSlowTitle", { rate: r }) + "</b><span>" + T("gSlowBody") + "</span>";
      }
    });
  }

  /* ---------------- مؤشر عوامل الخطر ---------------- */
  const riskForm = $("#riskForm");
  if (riskForm) {
    const updateRisk = () => {
      const out = $("#riskOut");
      const checked = $$("#riskForm input:checked");
      const score = checked.reduce((s, c) => s + parseInt(c.dataset.risk || "0", 10), 0);
      if (!checked.length) {
        out.className = "verdict";
        out.innerHTML = T("riskNone");
        return;
      }
      let cls, title, body;
      if (score <= 2) {
        cls = "ok"; title = T("riskLowTitle"); body = T("riskLowBody");
      } else if (score <= 5) {
        cls = "warn"; title = T("riskMidTitle"); body = T("riskMidBody");
      } else {
        cls = "bad"; title = T("riskHighTitle"); body = T("riskHighBody");
      }
      out.className = "verdict " + cls;
      out.innerHTML = "<b>" + title + " (" + T("riskScore", { score: score }) + ")</b><span>" + body + "</span>";
    };
    riskForm.addEventListener("change", updateRisk);
    updateRisk();
  }

  /* ---------------- التبويبات ---------------- */
  const tabs = $$(".tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => {
        t.setAttribute("aria-selected", "false");
        const p = document.getElementById(t.getAttribute("aria-controls"));
        if (p) p.hidden = true;
      });
      tab.setAttribute("aria-selected", "true");
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) panel.hidden = false;
    });
  });

  /* ---------------- الأكورديون ---------------- */
  $$(".acc-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      const panel = btn.nextElementSibling;
      if (panel) panel.classList.toggle("open", !open);
    });
  });

  /* ---------------- تمرين التنفّس ---------------- */
  const circle = $("#breathCircle"), phaseEl = $("#breathPhase"),
        cyclesEl = $("#breathCycles"), startBtn = $("#breathStart"), resetBtn = $("#breathReset");

  if (circle) {
    const phases = [
      { key: "inhale", label: T("breathInhale"), secs: 4 },
      { key: "hold", label: T("breathHold"), secs: 4 },
      { key: "exhale", label: T("breathExhale"), secs: 6 }
    ];
    let idx = 0, remaining = 0, cycles = 0, timer = null, running = false;

    function paint() {
      const p = phases[idx];
      circle.classList.remove("inhale", "hold", "exhale");
      circle.classList.add(p.key);
      phaseEl.textContent = p.label + " " + remaining;
    }
    function step() {
      remaining -= 1;
      if (remaining <= 0) {
        if (phases[idx].key === "exhale") {
          cycles += 1;
          cyclesEl.textContent = cycles;
        }
        idx = (idx + 1) % phases.length;
        remaining = phases[idx].secs;
      }
      paint();
    }
    function start() {
      if (running) { stop(); return; }
      running = true;
      startBtn.textContent = T("breathStop");
      idx = 0; remaining = phases[0].secs;
      paint();
      timer = setInterval(step, 1000);
    }
    function stop() {
      running = false;
      clearInterval(timer);
      startBtn.textContent = T("breathStart");
      circle.classList.remove("inhale", "hold", "exhale");
      phaseEl.textContent = T("breathPressStart");
    }
    function reset() {
      stop();
      cycles = 0;
      cyclesEl.textContent = "0";
      remaining = phases[0].secs;
    }
    startBtn.addEventListener("click", start);
    resetBtn.addEventListener("click", reset);
  }

  /* ---------------- يوميات الأعراض ---------------- */
  const diaryKey = "khbat.diary.v1";
  const diaryForm = $("#diaryForm"), diaryList = $("#diaryList");

  function loadDiary() {
    const arr = store.get(diaryKey, []);
    return Array.isArray(arr) ? arr : [];
  }
  function saveDiary(arr) { store.set(diaryKey, arr); }

  function renderDiary() {
    if (!diaryList) return;
    const arr = loadDiary().slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    if (!arr.length) {
      diaryList.innerHTML = '<div class="empty">' + T("diaryEmpty") + "</div>";
      return;
    }
    diaryList.innerHTML = arr.map(item => {
      const sev = Math.max(0, Math.min(10, item.sev));
      const cls = sev >= 7 ? "high" : sev >= 4 ? "mid" : "";
      return '<div class="diary-item">' +
        '<div class="when"><b>' + (item.date || "—") + "</b>" + (item.time || "") + "</div>" +
        '<div class="what"><span class="sev ' + cls + '">' + sev + "</span> " +
        (item.pos || "") + " · " + (item.trig || "") +
        (item.note ? "<br><small>" + escapeHtml(item.note) + "</small>" : "") + "</div>" +
        '<button class="icon-btn" type="button" data-del="' + item.id + '" aria-label="' + T("diaryDelete") + '">✕</button>' +
        "</div>";
    }).join("");
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  if (diaryForm) {
    const dDate = $("#dDate"), dTime = $("#dTime");
    const today = new Date();
    dDate.value = today.toISOString().slice(0, 10);
    dTime.value = String(today.getHours()).padStart(2, "0") + ":" + String(today.getMinutes()).padStart(2, "0");

    diaryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const arr = loadDiary();
      arr.push({
        id: "d" + Date.now(),
        ts: Date.now(),
        date: dDate.value,
        time: dTime.value,
        sev: parseInt($("#dSev").value, 10) || 0,
        pos: $("#dPos").value,
        trig: $("#dTrig").value,
        note: $("#dNote").value.trim()
      });
      saveDiary(arr);
      renderDiary();
      $("#dNote").value = "";
      toast(T("diarySaved"));
    });

    diaryList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del]");
      if (!btn) return;
      const id = btn.getAttribute("data-del");
      saveDiary(loadDiary().filter(x => x.id !== id));
      renderDiary();
    });

    $("#dClear").addEventListener("click", () => {
      if (!loadDiary().length) return;
      if (confirm(T("diaryClearConfirm"))) {
        store.del(diaryKey);
        renderDiary();
        toast(T("diaryCleared"));
      }
    });

    $("#dExport").addEventListener("click", () => {
      const arr = loadDiary().slice().sort((a, b) => (a.ts || 0) - (b.ts || 0));
      if (!arr.length) { toast(T("diaryExportEmpty")); return; }
      const rows = [T("diaryHeaders")];
      arr.forEach(x => rows.push([x.date, x.time, x.sev, x.pos, x.trig, x.note || ""]));
      const csv = "\ufeff" + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "khbat-diary-" + LANG + ".csv";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
      toast(T("diaryExported"));
    });

    renderDiary();
  }

  /* ---------------- بطاقة الطوارئ ---------------- */
  const erKey = "khbat.er.v1";
  const erFields = $$("[data-er]");
  if (erFields.length) {
    const saved = store.get(erKey, {});
    erFields.forEach(f => {
      const k = f.getAttribute("data-er");
      if (saved[k]) f.textContent = saved[k];
    });
    $("#erSave").addEventListener("click", () => {
      const obj = {};
      erFields.forEach(f => { obj[f.getAttribute("data-er")] = f.textContent.trim(); });
      store.set(erKey, obj);
      toast(T("erSaved"));
    });
    $("#erPrint").addEventListener("click", () => {
      const area = $("#printArea");
      const card = $("#erCard");
      if (!area || !card) return;
      area.innerHTML = card.outerHTML;
      document.body.classList.add("print-er");
      setTimeout(() => {
        window.print();
        setTimeout(() => {
          document.body.classList.remove("print-er");
          area.innerHTML = "";
        }, 600);
      }, 80);
    });
  }

  /* ---------------- الاختبار ---------------- */
  const quizWrap = $("#quizWrap");
  if (quizWrap) {
    function renderQuiz() {
      quizWrap.innerHTML = D.quiz.map((q, qi) => {
        const opts = q.opts.map((o, oi) =>
          '<label class="quiz-opt" data-q="' + qi + '" data-o="' + oi + '">' +
          '<input type="radio" name="q' + qi + '" value="' + oi + '">' +
          "<span>" + o + "</span></label>").join("");
        return '<div class="quiz-q" id="qq' + qi + '"><h4>' + (qi + 1) + ". " + q.q + "</h4>" +
          opts + '<div class="quiz-exp" id="qe' + qi + '"></div></div>';
      }).join("");
    }
    renderQuiz();

    $("#quizForm").addEventListener("submit", (e) => {
      e.preventDefault();
      let score = 0;
      D.quiz.forEach((q, qi) => {
        const sel = quizWrap.querySelector('input[name="q' + qi + '"]:checked');
        const exp = $("#qe" + qi);
        const opts = $$('.quiz-opt[data-q="' + qi + '"]', quizWrap);
        opts.forEach(o => o.classList.remove("correct", "wrong"));
        opts.forEach(o => {
          const oi = parseInt(o.getAttribute("data-o"), 10);
          if (oi === q.a) o.classList.add("correct");
          if (sel && parseInt(sel.value, 10) === oi && oi !== q.a) o.classList.add("wrong");
        });
        exp.classList.add("show");
        exp.innerHTML = "<b>" + T("quizCorrect") + q.opts[q.a] + "</b><br>" + q.exp;
        if (sel && parseInt(sel.value, 10) === q.a) score++;
      });
      const box = $("#quizScore");
      box.classList.add("show");
      const total = D.quiz.length;
      const pct = Math.round((score / total) * 100);
      const msg = pct >= 80 ? T("quizExcellent") : pct >= 50 ? T("quizGood") : T("quizLow");
      box.innerHTML = T("quizScore", { score: score, total: total, pct: pct, msg: msg });
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    $("#quizReset").addEventListener("click", () => {
      renderQuiz();
      const box = $("#quizScore");
      box.classList.remove("show");
      box.textContent = "";
      $("#quiz").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ---------------- تثبيت التطبيق ومشاركته ---------------- */
  let deferredPrompt = null;
  const installBtns = $$("[data-install]");
  const shareBtns = $$("[data-share]");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtns.forEach(b => b.classList.add("can-install"));
  });

  function isStandalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
  }

  async function doInstall() {
    if (isStandalone()) { toast(T("installedAlready")); return; }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (e) {}
      deferredPrompt = null;
      installBtns.forEach(b => b.classList.remove("can-install"));
      return;
    }
    const ua = navigator.userAgent || "";
    const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    toast(iOS ? T("installIos") : T("installHint"), 6500);
  }

  installBtns.forEach(b => b.addEventListener("click", doInstall));
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installBtns.forEach(b => b.classList.remove("can-install"));
    toast(T("installDone"));
  });

  async function copyLink() {
    const url = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  async function doShare() {
    const data = { title: T("shareTitle"), text: T("shareText"), url: location.href };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      const ok = await copyLink();
      toast(ok ? T("shareCopied") : T("shareFailed"), ok ? 3600 : 5200);
    } catch (e) {
      toast(T("shareFailed"), 5200);
    }
  }

  shareBtns.forEach(b => b.addEventListener("click", doShare));

  /* ---------------- إخفاء زر الطوارئ العائم عند ظهور أزرار الإجراءات في البطل ---------------- */
  const fab = $(".fab");
  if (fab && "IntersectionObserver" in window) {
    const avoid = $$(".hero-actions, .quick-actions");
    if (avoid.length) {
      const seen = new Map(avoid.map(el => [el, true]));
      fab.classList.add("is-hidden");
      const fabObs = new IntersectionObserver((entries) => {
        entries.forEach(en => seen.set(en.target, en.isIntersecting));
        const hide = Array.from(seen.values()).some(Boolean);
        fab.classList.toggle("is-hidden", hide);
        if (hide) fab.setAttribute("aria-hidden", "true");
        else fab.removeAttribute("aria-hidden");
      }, { threshold: 0 });
      avoid.forEach(el => fabObs.observe(el));
    }
  }

  /* ---------------- السنة ---------------- */
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------------- Service Worker ---------------- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  /* ---------------- تحسينات صغيرة ---------------- */
  // إغلاق القائمة بمفتاح Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });
})();
