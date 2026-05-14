/* =====================================================
   Camus — A Light in the Absurd
   Vanilla JS. No deps.
   ===================================================== */

(() => {
  "use strict";

  /* ----- helpers ----- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =====================================================
     Custom cursor
     ===================================================== */
  const cursor = $("#cursor");
  if (cursor && !window.matchMedia("(pointer: coarse)").matches) {
    let x = innerWidth / 2, y = innerHeight / 2;
    let rx = x, ry = y;
    on(window, "mousemove", e => { x = e.clientX; y = e.clientY; });

    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      cursor.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    };
    tick();

    const linkSel = "a, button, .book, .quote-card, .boulder, .sun-disc, .cat, [data-hover]";
    on(document, "mouseover", e => {
      if (e.target.closest(linkSel)) cursor.classList.add("is-link");
    });
    on(document, "mouseout", e => {
      if (e.target.closest && e.target.closest(linkSel)) cursor.classList.remove("is-link");
    });
    on(document, "mousedown", () => cursor.classList.add("is-press"));
    on(document, "mouseup",   () => cursor.classList.remove("is-press"));
  }

  /* =====================================================
     Scroll progress + reveal-on-scroll
     ===================================================== */
  const progress = $("#progress");
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  };
  on(window, "scroll", onScroll, { passive: true });
  onScroll();

  // mark common things for reveal
  $$(".section-head, .card, .quote-card, .facts li, .closing, .signature, .boulder-stage, .shelf").forEach(el => {
    el.classList.add("reveal-up");
  });
  $$(".timeline li").forEach(el => el.classList.add("reveal-up"));

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  $$(".reveal-up").forEach(el => io.observe(el));

  /* =====================================================
     Theme toggle (sun ↔ night)
     ===================================================== */
  const themeBtn = $("#themeToggle");
  const setTheme = (mode) => {
    document.body.classList.toggle("night", mode === "night");
    try { localStorage.setItem("camus-theme", mode); } catch {}
  };
  // restore
  try {
    const saved = localStorage.getItem("camus-theme");
    if (saved) setTheme(saved);
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("night");
  } catch {}
  on(themeBtn, "click", () => {
    const isNight = document.body.classList.contains("night");
    setTheme(isNight ? "day" : "night");
    toast(isNight ? "Le soleil se l\u00e8ve." : "La nuit alg\u00e9rienne tombe.");
  });

  /* =====================================================
     The boulder of Sisyphus
     ===================================================== */
  const stage = $("#boulder");
  const boulder = $("#boulderBtn");
  const pushCount = $("#pushCount");
  const pushMsg = $("#pushMsg");

  const sisyphusMessages = [
    "push it.",
    "again.",
    "the rock cares nothing for you.",
    "and yet.",
    "imagine yourself happy.",
    "the summit is a rumor.",
    "your hands learn the stone.",
    "the gods have stopped watching.",
    "this is the work.",
    "you are still here.",
    "good. push.",
    "il faut imaginer Sisyphe heureux."
  ];
  let pushes = 0, rolling = false;

  const pushBoulder = () => {
    if (rolling || !stage) return;
    rolling = true;
    pushes++;
    pushCount.textContent = pushes;
    pushMsg.textContent = sisyphusMessages[Math.min(pushes - 1, sisyphusMessages.length - 1)];

    // climb a step
    const stepLeft = Math.min(12 + pushes * 38, stage.clientWidth - 90);
    const stepBottom = Math.min(8 + pushes * 14, 130);
    boulder.style.left = stepLeft + "px";
    boulder.style.bottom = stepBottom + "px";
    boulder.classList.add("rolling");

    // if reached "summit"
    if (pushes >= 10) {
      setTimeout(() => {
        // tumble back
        stage.classList.add("rolled-back");
        boulder.style.left = "12px";
        boulder.style.bottom = "8px";
        boulder.classList.remove("rolling");
        pushMsg.textContent = "the rock falls. begin again.";
        toast("Il faut imaginer Sisyphe heureux.");
        setTimeout(() => { stage.classList.remove("rolled-back"); pushes = 0; pushCount.textContent = 0; rolling = false; }, 1400);
      }, 800);
    } else {
      setTimeout(() => { boulder.classList.remove("rolling"); rolling = false; }, 800);
    }
  };
  on(boulder, "click", pushBoulder);

  /* =====================================================
     Books — toggle on click (mobile / kb)
     ===================================================== */
  $$(".book").forEach(b => {
    on(b, "click", () => {
      $$(".book").forEach(x => { if (x !== b) x.classList.remove("is-open"); });
      b.classList.toggle("is-open");
    });
  });

  /* =====================================================
     Quote cards — flip on click / focus
     ===================================================== */
  $$(".quote-card").forEach(c => {
    on(c, "click", () => c.classList.toggle("flipped"));
    on(c, "keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.classList.toggle("flipped"); }
    });
  });

  /* =====================================================
     Sun: double-click eclipse
     ===================================================== */
  const sun = $(".sun-disc");
  on(sun, "dblclick", () => {
    sun.classList.add("eclipsed");
    toast("\u00c9clipse \u2014 the absurd, briefly visible.");
    setTimeout(() => sun.classList.remove("eclipsed"), 6000);
  });

  /* =====================================================
     Toast
     ===================================================== */
  let toastEl;
  function toast(msg, ms = 2600) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove("show"), ms);
  }

  /* =====================================================
     Petals / sparks (used by easter eggs)
     ===================================================== */
  function rainPetals(count = 40, glyph = "\u2740", colors) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.textContent = glyph;
      p.style.left = Math.random() * 100 + "vw";
      p.style.top = "-40px";
      p.style.setProperty("--x", "0px");
      p.style.setProperty("--drift", (Math.random() * 200 - 100) + "px");
      p.style.color = (colors && colors[i % colors.length]) || "#e8c47a";
      p.style.animationDuration = (6 + Math.random() * 6) + "s";
      p.style.animationDelay = Math.random() * 2 + "s";
      p.style.fontSize = (12 + Math.random() * 18) + "px";
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 14000);
    }
  }

  /* =====================================================
     Secret panel
     ===================================================== */
  const secret = $("#secret");
  const secretClose = $("#secretClose");
  function openSecret({ eyebrow, title, body, meta }) {
    if (eyebrow) $("#secretEyebrow").textContent = eyebrow;
    if (title)   $("#secretTitle").textContent = title;
    if (body)    $("#secretBody").innerHTML = body;
    if (meta)    $("#secretMeta").textContent = meta;
    secret.classList.add("open");
    secret.setAttribute("aria-hidden", "false");
  }
  function closeSecret() {
    secret.classList.remove("open");
    secret.setAttribute("aria-hidden", "true");
  }
  on(secretClose, "click", closeSecret);
  on(secret, "click", e => { if (e.target === secret) closeSecret(); });

  /* =====================================================
     Help panel
     ===================================================== */
  const help = $("#help");
  function toggleHelp(force) {
    const willOpen = force === true ? true : force === false ? false : !help.classList.contains("open");
    help.classList.toggle("open", willOpen);
    help.setAttribute("aria-hidden", willOpen ? "false" : "true");
  }

  /* =====================================================
     Hidden cat — appears after a while of scrolling
     ===================================================== */
  const cat = $("#cat");
  let catShown = false;
  const maybeShowCat = () => {
    if (catShown) return;
    if (window.scrollY > window.innerHeight * 1.5) {
      catShown = true;
      setTimeout(() => cat.classList.add("visible"), 600);
    }
  };
  on(window, "scroll", maybeShowCat, { passive: true });
  on(cat, "click", () => {
    rainPetals(24, "\u2728", ["#e8c47a", "#fff7e3", "#c97b4a"]);
    openSecret({
      eyebrow: "the cat that wasn't there",
      title: "On Cats and Resistance",
      body: "Camus loved cats. Sartre had a cat named <i>Nothing</i>. Camus never named his &mdash; <q>a cat is already a name,</q> he wrote in a notebook. <br><br>This one is yours. She'll sit with you while you read.",
      meta: "\u2014 a footnote that didn't fit"
    });
  });

  /* =====================================================
     Keyboard: typed codes + konami + ? + esc
     ===================================================== */
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let kIdx = 0;
  let typed = "";

  on(window, "keydown", e => {
    // close everything on escape
    if (e.key === "Escape") {
      closeSecret();
      toggleHelp(false);
      $$(".quote-card.flipped").forEach(c => c.classList.remove("flipped"));
      $$(".book.is-open").forEach(b => b.classList.remove("is-open"));
      return;
    }

    // help panel: ?
    if (e.key === "?" || (e.shiftKey && e.key === "/")) {
      toggleHelp();
      return;
    }

    // konami
    const expected = KONAMI[kIdx];
    if (e.key.toLowerCase() === expected.toLowerCase() || e.key === expected) {
      kIdx++;
      if (kIdx === KONAMI.length) {
        kIdx = 0;
        konamiUnlock();
      }
    } else {
      kIdx = (e.key === KONAMI[0]) ? 1 : 0;
    }

    // typed words (a small ring buffer)
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-32);
      checkTyped();
    }
  });

  /* ---- typed code handlers ---- */
  function checkTyped() {
    if (typed.endsWith("tipasa")) {
      typed = "";
      rainPetals(60, "\u2740", ["#e8c47a","#c97b4a","#7a8c5f","#fff7e3"]);
      openSecret({
        eyebrow: "tipasa",
        title: "An Invincible Summer",
        body: "Tipasa is a Roman ruin on the Algerian coast where Camus walked as a young man. He returned in 1952 and wrote: <br><br><i>\u00ab In the depth of winter, I finally learned that within me there lay an invincible summer. \u00bb</i><br><br>The line is engraved on his grave in Lourmarin.",
        meta: "\u2014 Retour \u00e0 Tipasa, 1952"
      });
    }
    if (typed.endsWith("sisyphus") || typed.endsWith("sisyphe")) {
      typed = "";
      // auto-push the boulder
      let n = 0;
      const auto = setInterval(() => {
        pushBoulder();
        if (++n >= 12) clearInterval(auto);
      }, 900);
      stage && stage.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("The gods watch you push.");
    }
    if (typed.endsWith("meursault")) {
      typed = "";
      document.body.classList.add("night");
      try { localStorage.setItem("camus-theme", "night"); } catch {}
      rainPetals(24, "\u00b7", ["#fff7e3"]);
      openSecret({
        eyebrow: "Meursault",
        title: "It was the sun.",
        body: "On the beach, blinded by light reflecting off a knife, Meursault pulls the trigger. He blames the sun. The court does not accept the defense.<br><br>Camus said the novel is about <q>a man who, without any heroic pretensions, agrees to die for the truth.</q>",
        meta: "\u2014 L'\u00c9tranger, 1942"
      });
    }
    if (typed.endsWith("plague") || typed.endsWith("peste")) {
      typed = "";
      rainPetals(40, "\u2022", ["#8a3a3a","#0b0b0d"]);
      openSecret({
        eyebrow: "Oran, sealed",
        title: "What we learn in time of plague",
        body: "<i>\u00ab There are more things to admire in men than to despise. \u00bb</i><br><br>That is the last sentence Dr. Rieux writes in his chronicle of the plague. Camus chose those words very deliberately. He had spent the war believing them.",
        meta: "\u2014 La Peste, 1947"
      });
    }
    if (typed.endsWith("nobel")) {
      typed = "";
      rainPetals(50, "\u2605", ["#e8c47a","#c9933b","#fff7e3"]);
      openSecret({
        eyebrow: "Stockholm, December 1957",
        title: "The Nobel speech",
        body: "He was 44 \u2014 the second-youngest laureate ever. He told the room he felt unworthy and would have voted for Malraux. The next morning he wrote to Louis Germain, the teacher who had pushed him toward a scholarship at age 10: <br><br><i>\u00ab Sans vous, sans cette main affectueuse que vous avez tendue au petit enfant pauvre que j'\u00e9tais, sans votre enseignement, et votre exemple, rien de tout cela ne serait arriv\u00e9. \u00bb</i>",
        meta: "\u2014 letter to Louis Germain, 19 November 1957"
      });
    }
    if (typed.endsWith("ticket")) {
      typed = "";
      openSecret({
        eyebrow: "an unused ticket",
        title: "Paris \u2014 Lourmarin, 4 January 1960",
        body: "In his coat pocket they found a return ticket he had decided, at the last hour, not to use. He took the car instead. <br><br>The ticket survives. The sentence he was writing does not.",
        meta: "\u2014 Fonds Camus, Aix-en-Provence"
      });
    }
  }

  /* ---- konami ---- */
  function konamiUnlock() {
    document.documentElement.style.setProperty("--sun", "#ff6b35");
    document.documentElement.style.setProperty("--sun-deep", "#d63031");
    rainPetals(80, "\u2600", ["#ff6b35","#fdcb6e","#e84393"]);
    toast("The sun has changed. Mersault would approve.");
    // restore after a while
    setTimeout(() => {
      document.documentElement.style.removeProperty("--sun");
      document.documentElement.style.removeProperty("--sun-deep");
    }, 20000);
  }

  /* =====================================================
     Smooth nav highlight (current section)
     ===================================================== */
  const navLinks = $$(".nav-links a");
  const sections = navLinks.map(a => $(a.getAttribute("href")));
  const navIo = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        const id = "#" + en.target.id;
        navLinks.forEach(a => a.style.opacity = a.getAttribute("href") === id ? "1" : "");
      }
    });
  }, { rootMargin: "-40% 0px -50% 0px" });
  sections.forEach(s => s && navIo.observe(s));

  /* =====================================================
     Title parallax (very subtle)
     ===================================================== */
  const sunDisc = $(".sun-disc");
  on(window, "scroll", () => {
    const y = window.scrollY;
    if (sunDisc) sunDisc.style.transform = `translateY(${y * 0.18}px)`;
  }, { passive: true });

  /* =====================================================
     Console message (developers always look)
     ===================================================== */
  try {
    const css = "color:#e8c47a;font-family:Georgia,serif;font-size:14px;font-style:italic;";
    console.log("%cIl faut imaginer Sisyphe heureux.", css);
    console.log("%cYou found the console. There are seven typed codes hidden on this page.", "color:#888;font-size:11px");
    console.log("%cTry: tipasa \u00b7 sisyphus \u00b7 meursault \u00b7 plague \u00b7 nobel \u00b7 ticket", "color:#888;font-size:11px");
  } catch {}

  /* =====================================================
     First-load: open hint nudge
     ===================================================== */
  setTimeout(() => {
    const hint = $("#hint");
    if (hint) hint.style.opacity = "0.5";
  }, 4000);

})();
