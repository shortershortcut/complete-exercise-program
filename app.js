"use strict";
/* Complete Exercise Program — static site.
   Program data: window.PROGRAM (data.js). Animations: window.CLIPS (clips-*.js),
   base64 MP4 data URIs keyed by "<sessionKey>/<movementIndex>".
   Progress is stored ONLY in this browser's localStorage. */
(function () {
  var PROGRAM = window.PROGRAM;
  var CLIPS = window.CLIPS || {};
  var STORAGE_KEY = "completeExerciseProgram.v1";

  /* ---------- localStorage progress: completions, preferredSets, soundOn ---------- */
  function loadState() {
    var fallback = { completions: {}, preferredSets: {}, soundOn: true };
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        completions: parsed.completions || {},
        preferredSets: parsed.preferredSets || {},
        soundOn: parsed.soundOn !== false
      };
    } catch (e) {
      return fallback;
    }
  }
  var state = loadState();
  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode etc. */ }
  }

  function sessionByKey(key) {
    for (var i = 0; i < PROGRAM.sessions.length; i++) {
      if (PROGRAM.sessions[i].key === key) return PROGRAM.sessions[i];
    }
    return null;
  }
  function preferredSetsFor(session) {
    var saved = state.preferredSets[session.key];
    var value = (typeof saved === "number") ? saved : session.default_sets;
    return Math.max(session.min_sets, Math.min(session.max_sets, value));
  }

  /* ---------- sound (WebAudio beeps) ---------- */
  var audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  function beep(freq, durationMs, delayMs) {
    if (!state.soundOn) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var start = ctx.currentTime + (delayMs || 0) / 1000;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.35, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationMs / 1000 + 0.05);
  }
  var sounds = {
    countdown: function () { beep(660, 140, 0); },
    phase: function () { beep(880, 320, 0); },
    rest: function () { beep(520, 320, 0); },
    halfway: function () { beep(990, 160, 0); beep(990, 160, 220); },
    finish: function () { beep(660, 220, 0); beep(880, 220, 240); beep(1100, 420, 480); }
  };

  /* ---------- DOM helpers ---------- */
  function el(id) { return document.getElementById(id); }
  function esc(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function fmtDuration(totalSec) {
    var m = Math.floor(totalSec / 60), s = totalSec % 60;
    if (m === 0) return s + "s";
    return m + "m" + (s ? " " + s + "s" : "");
  }

  /* ---------- home view ---------- */
  function timingText(session) {
    var parts = [session.movements.length + " movements · gerakan"];
    if (session.rest_sec > 0) parts.push(session.work_sec + "s work / " + session.rest_sec + "s rest");
    else parts.push(session.work_sec + "s each, no rest · tanpa istirahat");
    if (session.kind === "cooldown") {
      parts.push("change-side stretches split per side + 5s change-side delay · ganti sisi");
    }
    if (session.max_sets > 1) parts.push(session.min_sets + "–" + session.max_sets + " sets");
    if (session.rest_between_sets_sec > 0 && session.max_sets > 1) {
      parts.push(fmtDuration(session.rest_between_sets_sec) + " between sets");
    }
    return parts.join(" · ");
  }

  function renderProgressSummary() {
    var total = 0, daysDone = 0, totalDays = 0;
    PROGRAM.sessions.forEach(function (s) {
      var c = state.completions[s.key];
      if (c && c.count > 0) total += c.count;
      if (s.kind === "main") {
        totalDays += 1;
        if (c && c.count > 0) daysDone += 1;
      }
    });
    el("progress-summary").textContent = total === 0
      ? "🏋️ No completed sessions yet — your progress will be saved in this browser. · Belum ada sesi selesai."
      : "🏋️ " + total + " session" + (total === 1 ? "" : "s") + " completed · " +
        daysDone + " of " + totalDays + " days done at least once. Keep going! · Terus semangat!";
  }

  function renderHome() {
    el("playlist-link").href = PROGRAM.source_playlist_url;
    el("playlist-link").textContent = PROGRAM.source_playlist;
    el("playlist-link-footer").href = PROGRAM.source_playlist_url;
    renderProgressSummary();
    updateSoundToggle();

    var grid = el("session-grid");
    grid.innerHTML = "";
    PROGRAM.sessions.forEach(function (session) {
      var card = document.createElement("article");
      card.className = "session-card";
      var done = state.completions[session.key];
      var html = "";
      html += "<h2>" + esc(session.label) + " <span class=\"id\">· " + esc(session.label_id) + "</span></h2>";
      html += "<p class=\"focus\">" + esc(session.focus_en) + " · " + esc(session.focus_id) + "</p>";
      html += "<p class=\"meta\">" + esc(timingText(session)) + "</p>";
      if (done && done.count > 0) {
        html += "<span class=\"done-badge\">✓ Done " + done.count + "×" +
          (done.last ? " · last " + esc(done.last.slice(0, 10)) : "") + "</span>";
      }
      html += "<details class=\"movements\"><summary>See movements · Lihat gerakan</summary><ol>";
      session.movements.forEach(function (m) {
        var durationText = m.side_duration_sec
          ? m.side_duration_sec + "s each side · tiap sisi (+" + m.change_side_delay_sec + "s change side)"
          : m.duration_sec + "s";
        html += "<li><strong>" + esc(m.name_en) + "</strong> · " + esc(m.name_id) +
          " (" + durationText + ")<span class=\"ins\">" + esc(m.instruction_en) + "</span></li>";
      });
      html += "</ol></details>";
      html += "<p class=\"source-link\">Source video: <a href=\"" + esc(session.source_url) +
        "\" target=\"_blank\" rel=\"noopener\">" + esc(session.source_title) + "</a> (Coach Salim)</p>";
      html += "<div class=\"card-actions\">";
      if (session.max_sets > session.min_sets) {
        html += "<label class=\"sets-label\">Sets <select data-sets=\"" + esc(session.key) + "\">";
        for (var n = session.min_sets; n <= session.max_sets; n++) {
          html += "<option value=\"" + n + "\"" + (n === preferredSetsFor(session) ? " selected" : "") + ">" + n + "</option>";
        }
        html += "</select></label>";
      }
      html += "<button type=\"button\" class=\"primary\" data-start=\"" + esc(session.key) + "\">▶ Start</button>";
      if (session.kind === "main") {
        html += "<button type=\"button\" data-full=\"" + esc(session.key) + "\">Full session</button>";
      }
      html += "</div>";
      card.innerHTML = html;
      grid.appendChild(card);
    });

    grid.querySelectorAll("[data-sets]").forEach(function (select) {
      select.addEventListener("change", function () {
        state.preferredSets[select.getAttribute("data-sets")] = parseInt(select.value, 10);
        saveState();
      });
    });
    grid.querySelectorAll("[data-start]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        startWorkout([sessionByKey(btn.getAttribute("data-start"))]);
      });
    });
    grid.querySelectorAll("[data-full]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        startWorkout([sessionByKey("warmup"), sessionByKey(btn.getAttribute("data-full")), sessionByKey("cooldown")]);
      });
    });
  }

  function updateSoundToggle() {
    var btn = el("sound-toggle");
    btn.textContent = state.soundOn ? "🔊 Sound on" : "🔇 Sound off";
    btn.setAttribute("aria-pressed", state.soundOn ? "true" : "false");
  }
  el("sound-toggle").addEventListener("click", function () {
    state.soundOn = !state.soundOn;
    saveState();
    updateSoundToggle();
    if (state.soundOn) sounds.countdown();
  });

  /* ---------- workout engine ---------- */
  var queue = [];        // segments
  var planSessions = []; // sessions in this workout, for completion recording
  var segIndex = 0;
  var timerId = null;
  var segmentEndsAt = 0;
  var remainingMs = 0;
  var paused = false;
  var lastShownSecond = null;
  var halfwayFired = false;

  function buildQueue(sessions) {
    var segments = [];
    segments.push({ type: "getready", duration: 3, session: sessions[0], setIndex: 0, setsTotal: preferredSetsFor(sessions[0]),
      movementIndex: 0, movement: sessions[0].movements[0] });
    sessions.forEach(function (session, sessionPos) {
      var setsTotal = preferredSetsFor(session);
      for (var set = 0; set < setsTotal; set++) {
        session.movements.forEach(function (movement, i) {
          if (movement.side_duration_sec && movement.change_side_delay_sec) {
            // Cooldown change-side model: side 1, 5s change-side delay, side 2.
            segments.push({ type: "work", duration: movement.side_duration_sec, side: 1,
              session: session, setIndex: set, setsTotal: setsTotal, movementIndex: i, movement: movement });
            segments.push({ type: "changeside", duration: movement.change_side_delay_sec,
              session: session, setIndex: set, setsTotal: setsTotal, movementIndex: i,
              movement: movement, label: "Change side · Ganti sisi" });
            segments.push({ type: "work", duration: movement.side_duration_sec, side: 2,
              session: session, setIndex: set, setsTotal: setsTotal, movementIndex: i, movement: movement });
          } else {
            segments.push({ type: "work", duration: movement.duration_sec || session.work_sec,
              session: session, setIndex: set, setsTotal: setsTotal, movementIndex: i, movement: movement });
          }
          var isLastMovement = i === session.movements.length - 1;
          var isLastSet = set === setsTotal - 1;
          if (!isLastMovement && session.rest_sec > 0) {
            segments.push({ type: "rest", duration: session.rest_sec, session: session,
              setIndex: set, setsTotal: setsTotal, movementIndex: i + 1,
              movement: session.movements[i + 1], label: "Rest · Istirahat" });
          } else if (isLastMovement && !isLastSet && session.rest_between_sets_sec > 0) {
            segments.push({ type: "rest", duration: session.rest_between_sets_sec, session: session,
              setIndex: set + 1, setsTotal: setsTotal, movementIndex: 0,
              movement: session.movements[0], label: "Rest between sets · Istirahat antar set" });
          }
        });
      }
      var nextSession = sessions[sessionPos + 1];
      if (nextSession) {
        segments.push({ type: "rest", duration: 10, session: nextSession,
          setIndex: 0, setsTotal: preferredSetsFor(nextSession), movementIndex: 0,
          movement: nextSession.movements[0],
          label: "Next: " + nextSession.label + " · Berikutnya: " + nextSession.label_id });
      }
    });
    return segments;
  }

  function clipFor(segment) {
    return CLIPS[segment.session.key + "/" + segment.movementIndex] || "";
  }

  function showView(name) {
    el("home-view").hidden = name !== "home";
    el("workout-view").hidden = name !== "workout";
    el("finish-view").hidden = name !== "finish";
    window.scrollTo(0, 0);
  }

  function startWorkout(sessions) {
    ensureAudio();
    planSessions = sessions;
    queue = buildQueue(sessions);
    segIndex = 0;
    paused = false;
    el("btn-pause").textContent = "⏸ Pause";
    showView("workout");
    startSegment(0);
  }

  function startSegment(index) {
    segIndex = index;
    var segment = queue[segIndex];
    if (!segment) { finishWorkout(); return; }
    halfwayFired = false;
    lastShownSecond = null;
    remainingMs = segment.duration * 1000;
    segmentEndsAt = Date.now() + remainingMs;
    renderSegment(segment);
    if (segment.type === "work") sounds.phase();
    else if (segment.type === "changeside") sounds.halfway();
    else if (segment.type === "rest") sounds.rest();
    window.clearInterval(timerId);
    timerId = window.setInterval(tick, 150);
    tick();
  }

  function renderSegment(segment) {
    var phase = el("phase-label");
    if (segment.type === "getready") { phase.textContent = "Get ready · Siap-siap"; phase.className = "phase-label"; }
    else if (segment.type === "work") { phase.textContent = "Go! · Mulai!"; phase.className = "phase-label"; }
    else if (segment.type === "changeside") { phase.textContent = "Change side · Ganti sisi"; phase.className = "phase-label rest"; }
    else { phase.textContent = segment.label || "Rest · Istirahat"; phase.className = "phase-label rest"; }

    el("session-label").textContent = segment.session.label + " · " + segment.session.label_id +
      " — movement " + (segment.movementIndex + 1) + " of " + segment.session.movements.length +
      (segment.side ? " — side " + segment.side + " / 2 · sisi " + segment.side : "");
    el("set-label").textContent = segment.setsTotal > 1
      ? "Set " + (segment.setIndex + 1) + " / " + segment.setsTotal : "1 set";

    var video = el("movement-video");
    var src = clipFor(segment);
    if (video.getAttribute("data-clip") !== segment.session.key + "/" + segment.movementIndex) {
      video.setAttribute("data-clip", segment.session.key + "/" + segment.movementIndex);
      video.src = src;
    }
    var playPromise = video.play();
    if (playPromise && playPromise.catch) playPromise.catch(function () { /* autoplay is muted; ignore */ });

    el("cue-banner").textContent = "Change side · Ganti sisi";
    el("cue-banner").hidden = segment.type !== "changeside";
    el("movement-name").textContent = segment.movement.name_en;
    el("movement-name-id").textContent = segment.movement.name_id;
    el("movement-instruction").textContent = segment.type === "work" ? segment.movement.instruction_en
      : (segment.type === "changeside" ? "Switch to the other side. · Ganti ke sisi lain." : "");

    var next = queue[segIndex + 1];
    if (segment.type === "changeside") {
      el("next-preview").textContent = "Next · Berikutnya: " + segment.movement.name_en +
        " — other side · sisi lain (" + segment.movement.side_duration_sec + "s)";
    } else if (segment.type === "rest" || segment.type === "getready") {
      el("next-preview").textContent = "Next · Berikutnya: " + segment.movement.name_en + " · " + segment.movement.name_id;
    } else if (next && next.type === "changeside") {
      el("next-preview").textContent = "Then change side (" + next.duration + "s) · Lalu ganti sisi, then the other side";
    } else if (next && next.type === "work") {
      el("next-preview").textContent = "Next · Berikutnya: " + next.movement.name_en + " · " + next.movement.name_id;
    } else if (next && next.type === "rest") {
      el("next-preview").textContent = "Then rest · Lalu istirahat, then " + next.movement.name_en;
    } else {
      el("next-preview").textContent = "Last movement — almost there! · Gerakan terakhir!";
    }
    el("timer").textContent = segment.duration;
    el("progress-bar").style.width = "0%";
  }

  function tick() {
    if (paused) return;
    var segment = queue[segIndex];
    if (!segment) return;
    remainingMs = segmentEndsAt - Date.now();
    if (remainingMs <= 0) { startSegment(segIndex + 1); return; }
    var shown = Math.ceil(remainingMs / 1000);
    if (shown !== lastShownSecond) {
      lastShownSecond = shown;
      el("timer").textContent = shown;
      if (shown <= 3 && segment.type !== "getready") sounds.countdown();
      if (segment.type === "getready") sounds.countdown();
    }
    var elapsed = segment.duration - remainingMs / 1000;
    el("progress-bar").style.width = Math.min(100, (elapsed / segment.duration) * 100) + "%";
    // Halfway cue only for movements without a change-side delay segment
    // (warm-up); cooldown change-side movements cue during the delay phase.
    if (segment.type === "work" && segment.movement.change_sides &&
        !segment.movement.change_side_delay_sec && !halfwayFired &&
        elapsed >= segment.duration / 2) {
      halfwayFired = true;
      el("cue-banner").textContent = "Change sides / direction · Ganti sisi / arah";
      el("cue-banner").hidden = false;
      sounds.halfway();
    }
  }

  function finishWorkout() {
    window.clearInterval(timerId);
    var now = new Date().toISOString();
    planSessions.forEach(function (session) {
      var entry = state.completions[session.key] || { count: 0, last: null };
      entry.count += 1;
      entry.last = now;
      state.completions[session.key] = entry;
    });
    saveState();
    sounds.finish();
    el("finish-summary").textContent = "You completed " +
      planSessions.map(function (s) { return s.label; }).join(" → ") +
      ". Progress saved in this browser. · Progres tersimpan di browser ini. Great work!";
    renderHome();
    showView("finish");
  }

  el("btn-pause").addEventListener("click", function () {
    if (!queue.length) return;
    if (paused) {
      paused = false;
      segmentEndsAt = Date.now() + remainingMs;
      el("btn-pause").textContent = "⏸ Pause";
      el("movement-video").play();
    } else {
      paused = true;
      remainingMs = Math.max(0, segmentEndsAt - Date.now());
      el("btn-pause").textContent = "▶ Resume";
      el("movement-video").pause();
    }
  });
  el("btn-skip").addEventListener("click", function () {
    paused = false; el("btn-pause").textContent = "⏸ Pause";
    startSegment(segIndex + 1);
  });
  el("btn-back").addEventListener("click", function () {
    paused = false; el("btn-pause").textContent = "⏸ Pause";
    startSegment(Math.max(0, segIndex - 1));
  });
  el("btn-restart").addEventListener("click", function () {
    if (planSessions.length) startWorkout(planSessions);
  });
  el("btn-end").addEventListener("click", function () {
    window.clearInterval(timerId);
    queue = [];
    renderHome();
    showView("home");
  });
  el("btn-home").addEventListener("click", function () {
    renderHome();
    showView("home");
  });

  renderHome();
  showView("home");
})();
