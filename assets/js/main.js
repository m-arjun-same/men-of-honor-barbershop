(function(){
  "use strict";
  gsap.registerPlugin(ScrollTrigger);

  /* Lenis smooth scroll driven by GSAP ticker (own-code equivalent of the reference engine) */
  var lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);

  /* Anchor links through Lenis */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener("click", function(e){
      var id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        closeMenu();
        lenis.scrollTo(id, { offset: 0, duration: 1.4 });
      }
    });
  });

  /* ---------- Loader: % counter + centre hole expands (reference: hole 15.6vw) ---------- */
  var loader = document.getElementById("loader");
  var count = document.getElementById("loaderCount");
  var progress = { v: 0 };
  function finishLoader(){
    loader.classList.add("done");
    document.getElementById("hero").classList.add("is-visible");
    playHeroIntro();
    setTimeout(function(){ loader.remove(); }, 900);
  }
  gsap.to(progress, {
    v: 100, duration: 1.6, ease: "power2.inOut",
    onUpdate: function(){
      var p = Math.round(progress.v);
      count.textContent = p + "%";
      loader.style.setProperty("--hole", 1 + (progress.v / 100) * 14);
    },
    onComplete: finishLoader
  });
  setTimeout(function(){ if (document.body.contains(loader) && !loader.classList.contains("done")) finishLoader(); }, 3500); /* failsafe */

  /* ---------- Line-mask reveals: --i index gives the reference's 80ms stagger ---------- */
  document.querySelectorAll(".reveal-lines").forEach(function(block){
    block.querySelectorAll(".line > em > span").forEach(function(s, i){
      s.style.setProperty("--i", i);
    });
  });
  /* ---------- v4 HERO intro (YES template): portrait in, lines mask up, pieces settle ---------- */
  function playHeroIntro(){
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(".hero-strip", { yPercent: -100 }, { yPercent: 0, duration: 1, ease: "power4.inOut" }, 0)
      .fromTo(".hero-book", { xPercent: 100 }, { xPercent: 0, duration: 1, ease: "power4.inOut" }, 0)
      .fromTo(".hero-man-wrap", { x: -70, opacity: 0 }, { x: 0, opacity: 1, duration: 1.3 }, 0.15)
      .fromTo(".hb-in", { yPercent: 112 }, { yPercent: 0, duration: 1.15, stagger: 0.13, ease: "power4.out" }, 0.35)
      .fromTo(".stamp", { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.9, ease: "back.out(1.6)" }, 0.9)
      .fromTo(".hero-sub", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 1.0)
      .fromTo(".hero-card", { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 1.05)
      .fromTo(".hero-video", { clipPath: "inset(0 0 100% 0)", opacity: 0 }, { clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 0.9 }, 1.15)
      .fromTo(".hero-find", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 1.2);
    /* scroll parallax: portrait drifts down slow, headline lifts away */
    gsap.to(".hero-man-wrap", { yPercent: 7, ease: "none",
      scrollTrigger: { trigger: ".yes-hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-big", { yPercent: -16, ease: "none",
      scrollTrigger: { trigger: ".yes-hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* Hero card slider (template Back / Next) */
  (function(){
    var slides = document.querySelectorAll(".hc-slide");
    if (!slides.length) return;
    var cur = 0, timer;
    function go(n){
      gsap.to(slides[cur], { opacity: 0, y: -12, duration: 0.35, ease: "power2.in", onComplete: function(){
        slides[cur].classList.remove("active"); gsap.set(slides[cur], { clearProps: "all" });
        cur = (n + slides.length) % slides.length;
        slides[cur].classList.add("active");
        gsap.fromTo(slides[cur], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" });
      }});
      restart();
    }
    function restart(){ clearInterval(timer); timer = setInterval(function(){ go(cur + 1); }, 5200); }
    document.getElementById("hcNext").addEventListener("click", function(){ go(cur + 1); });
    document.getElementById("hcPrev").addEventListener("click", function(){ go(cur - 1); });
    restart();
  })();

  /* Hero film play/pause + pause off-screen */
  (function(){
    var v = document.getElementById("heroVideo"), btn = document.getElementById("hvBtn");
    if (!v) return;
    btn.addEventListener("click", function(){
      if (v.paused) { v.play(); btn.innerHTML = "&#10073;&#10073;"; }
      else { v.pause(); btn.innerHTML = "&#9654;"; }
    });
    new IntersectionObserver(function(e){ e.forEach(function(en){
      if (en.isIntersecting) { if (v.dataset.userPaused !== "1") v.play().catch(function(){}); }
      else v.pause();
    }); }, { threshold: 0.2 }).observe(v);
    v.addEventListener("pause", function(){ if (!document.hidden) v.dataset.userPaused = v.paused && btn.innerHTML.indexOf("9654") > -1 ? "1" : ""; });
  })();
  document.querySelectorAll(".reveal-lines:not(.hero-title)").forEach(function(block){
    ScrollTrigger.create({
      trigger: block, start: "top 82%", once: true,
      onEnter: function(){ block.classList.add("is-visible"); }
    });
  });

  /* ---------- Header / menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var menu = document.getElementById("menu");
  var menuOpen = false;
  function closeMenu(){
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    menuBtn.classList.remove("open");
    lenis.start();
  }
  menuBtn.addEventListener("click", function(){
    menuOpen = !menuOpen;
    menu.classList.toggle("open", menuOpen);
    menu.setAttribute("aria-hidden", String(!menuOpen));
    menuBtn.classList.toggle("open", menuOpen);
    if (menuOpen) lenis.stop(); else lenis.start();
  });

  /* Hero progress bar (reference video-progress slot, bottom-left) */
  gsap.to("#heroProgress", { width: "100%", duration: 14, ease: "none", repeat: -1 });

  /* Scroll cue fades out on scroll (reference: .8s ease-out-quart) */
  var cue = document.getElementById("scrollCue");
  ScrollTrigger.create({
    start: 80, onUpdate: function(self){ cue.classList.toggle("hidden", self.scroll() > 80); }
  });

  /* ---------- Continuous parallax (reference Parallax: natural / inverse) ---------- */
  document.querySelectorAll("[data-parallax]").forEach(function(img){
    var amt = parseFloat(img.getAttribute("data-parallax")) || 10;
    gsap.fromTo(img, { yPercent: -amt / 2, scale: 1.18 }, {
      yPercent: amt / 2, scale: 1.02, ease: "none",
      scrollTrigger: { trigger: img.closest("section, figure, div"), start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  /* ---------- Pinned stepper: 100lvh steps, clip reveal, bullets activate ---------- */
  var steps = gsap.utils.toArray(".step");
  var bullets = document.querySelectorAll("#bullets li");
  steps.forEach(function(step, i){
    gsap.set(step, { autoAlpha: i === 0 ? 1 : 0, clipPath: i === 0 ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)" });
  });
  var stepperTl = gsap.timeline({
    scrollTrigger: {
      trigger: ".stepper", start: "top top",
      end: "+=" + (steps.length * 100) + "%",
      pin: true, scrub: 0.6,
      onUpdate: function(self){
        var idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
        bullets.forEach(function(b, i){ b.classList.toggle("active", i === idx); });
      }
    }
  });
  steps.forEach(function(step, i){
    if (i === 0) { stepperTl.to({}, { duration: 1 }); return; }
    stepperTl.to(steps[i - 1], { autoAlpha: 0, duration: 0.35, ease: "power1.out" }, "s" + i)
             .fromTo(step, { autoAlpha: 0, clipPath: "inset(100% 0 0 0)" },
                             { autoAlpha: 1, clipPath: "inset(0% 0 0 0)", duration: 1, ease: "power2.inOut" }, "s" + i)
             .fromTo(step.querySelector(".step-text"), { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, "s" + i + "+=0.45")
             .to({}, { duration: 0.7 });
  });


  /* ---------- MOTION PASS (GSAP ScrollTrigger skill: scrub for scroll-linked,
     toggleActions/batch for discrete reveals, refresh after load) ---------- */

  /* Every photo: clip-path curtain reveal as it enters, staggered in batches */
  gsap.set("figure img", { clipPath: "inset(0 0 0 0)" });
  document.querySelectorAll("figure").forEach(function(f){
    gsap.fromTo(f, { clipPath: "inset(100% 0 0 0)" }, {
      clipPath: "inset(0% 0 0 0)", duration: 1.15, ease: "power4.inOut",
      scrollTrigger: { trigger: f, start: "top 88%", once: true }
    });
  });

  /* Hero leaves like Vero: content rises + fades, photo keeps drifting */
  gsap.to(".hero-content", {
    yPercent: -14, opacity: 0.15, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });

  /* Section titles: gentle scrub scale as they cross centre */
  document.querySelectorAll(".large-title h2, .gallery-title").forEach(function(t){
    gsap.fromTo(t, { scale: 0.92, y: 40 }, {
      scale: 1, y: 0, ease: "none",
      scrollTrigger: { trigger: t, start: "top 95%", end: "top 45%", scrub: 0.6 }
    });
  });

  /* Stepper headline: words light up one by one across the pin (Vero greying/whitening) */
  var headSpans = document.querySelectorAll(".stepper-head .line > em > span");
  gsap.set(headSpans, { opacity: 0.22, y: 0, transform: "none" });
  document.querySelector(".stepper-head .reveal-lines").classList.add("is-visible");
  gsap.to(headSpans, {
    opacity: 1, stagger: 0.5, ease: "none",
    scrollTrigger: { trigger: ".stepper", start: "top top", end: "+=200%", scrub: true }
  });

  /* Quote: photo curtain + author rises after the lines */
  gsap.fromTo(".quote-author", { y: 30, opacity: 0 }, {
    y: 0, opacity: 1, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: ".quote", start: "top 60%", once: true }
  });

  /* Wordmark row: true infinite marquee */
  gsap.to(".wordmark-row", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });

  /* Final coin: spins in like Vero's medallion */
  gsap.fromTo(".coin", { rotateY: -160, scale: 0.6, opacity: 0 }, {
    rotateY: 0, scale: 1, opacity: 1, duration: 1.2, ease: "power3.out",
    scrollTrigger: { trigger: ".final", start: "top 65%", once: true }
  });

  /* Footer wordmark: slow horizontal drift on scrub */
  gsap.fromTo(".footer-brand", { xPercent: -3 }, {
    xPercent: 0, ease: "none",
    scrollTrigger: { trigger: ".footer", start: "top bottom", end: "top 30%", scrub: true }
  });

  /* Header: slides away scrolling down, returns scrolling up (Vero header keyframes) */
  var header = document.getElementById("header");
  ScrollTrigger.create({
    start: 120,
    onUpdate: function(self){
      gsap.to(header, { yPercent: self.direction === 1 ? -110 : 0, duration: 0.5, ease: "power3.out", overwrite: "auto" });
    }
  });

  /* Menu links stagger in when the menu opens */
  var menuTl = gsap.timeline({ paused: true })
    .fromTo(".menu-links li", { y: 56, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 0.7, ease: "power3.out" })
    .fromTo(".menu-contact", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, "-=0.4");
  menuBtn.addEventListener("click", function(){ if (menuOpen) menuTl.restart(); });

  /* Refresh after every asset settles (skill best practice) */
  window.addEventListener("load", function(){ ScrollTrigger.refresh(); });

  /* ---------- v3 MOTION: scrub word reveals (words grey -> full while scrolling) ---------- */
  document.querySelectorAll(".scrub-words").forEach(function(block){
    if (block.closest(".stepper")) return; /* stepper headline has its own pinned scrub below */
    var words = block.querySelectorAll(".line > em > span");
    gsap.fromTo(words, { opacity: 0.14 }, {
      opacity: 1, stagger: 0.12, ease: "none",
      scrollTrigger: { trigger: block, start: "top 85%", end: "bottom 45%", scrub: true }
    });
  });

  /* Manifesto-style scrub for the essence title */
  document.querySelectorAll(".large-title h2 .line > em > span, .gallery-title .line > em > span").forEach(function(s){
    gsap.fromTo(s, { opacity: 0.15 }, {
      opacity: 1, ease: "none",
      scrollTrigger: { trigger: s, start: "top 92%", end: "top 55%", scrub: true }
    });
  });

  /* ---------- v3 MOTION: clip-path image reveals on enter ---------- */
  document.querySelectorAll(".diptych figure, .collage figure, .grid figure, .quote-photo, .edito-portrait").forEach(function(fig, i){
    gsap.fromTo(fig, { clipPath: "inset(14% 7% 14% 7%)", scale: 0.985 }, {
      clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.25, ease: "power3.out", delay: (i % 4) * 0.08,
      scrollTrigger: { trigger: fig, start: "top 88%", once: true }
    });
  });

  /* ---------- v3 MOTION: portrait + hero scale scrub, section fades for text blocks ---------- */
  gsap.fromTo(".edito-portrait img", { scale: 1.18 }, {
    scale: 1, ease: "none",
    scrollTrigger: { trigger: ".edito-portrait", start: "top bottom", end: "bottom top", scrub: true }
  });
  gsap.utils.toArray(".services li, .final-lines, .footer-nav a, .stepper-sub").forEach(function(el, i){
    gsap.fromTo(el, { y: 34, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: (i % 4) * 0.07,
      scrollTrigger: { trigger: el, start: "top 92%", once: true }
    });
  });

  /* Footer giant wordmark rises in */
  gsap.fromTo(".footer-brand", { yPercent: 34, opacity: 0.25 }, {
    yPercent: 0, opacity: 1, ease: "none",
    scrollTrigger: { trigger: ".footer", start: "top bottom", end: "top 35%", scrub: true }
  });

  /* Stepper headline words whiten with progress (Vero: greying/whitening words) */
  var headWords = document.querySelectorAll(".stepper-head .line > em > span");
  gsap.fromTo(headWords, { opacity: 0.25 }, {
    opacity: 1, stagger: 0.5, ease: "none",
    scrollTrigger: { trigger: ".stepper", start: "top top", end: "+=300%", scrub: true }
  });

  /* ---------- Footer email capture -> mailto to the shop ---------- */
  document.getElementById("captureForm").addEventListener("submit", function(e){
    e.preventDefault();
    var email = document.getElementById("captureEmail").value.trim();
    if (!email) return;
    window.location.href = "mailto:menofhonor1llc@gmail.com?subject=" +
      encodeURIComponent("Stay in touch — Men of Honor") +
      "&body=" + encodeURIComponent("Please keep me updated: " + email);
  });
})();

  /* ---------- v5: brush 3D hover + scroll-in, masters bg parallax ---------- */
  (function(){
    var wrap = document.getElementById("brushWrap");
    if (wrap) {
      var img = wrap.querySelector(".brush-img");
      gsap.fromTo(wrap, { x: -140, rotate: -5, opacity: 0 }, { x: 0, rotate: 0, opacity: 1, duration: 1.4, ease: "power3.out",
        scrollTrigger: { trigger: ".gentlemen", start: "top 75%" } });
      gsap.to(img, { y: -14, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      if (window.matchMedia("(pointer:fine)").matches) {
        var qx = gsap.quickTo(img, "rotationY", { duration: 0.7, ease: "power3.out" }),
            qy = gsap.quickTo(img, "rotationX", { duration: 0.7, ease: "power3.out" });
        gsap.set(img, { transformPerspective: 900 });
        wrap.addEventListener("mousemove", function(e){
          var r = wrap.getBoundingClientRect();
          qx(((e.clientX - r.left) / r.width - 0.5) * 26);
          qy(-((e.clientY - r.top) / r.height - 0.5) * 18);
        });
        wrap.addEventListener("mouseleave", function(){ qx(0); qy(0); });
      }
      gsap.to(wrap, { yPercent: 6, ease: "none",
        scrollTrigger: { trigger: ".gentlemen", start: "top bottom", end: "bottom top", scrub: true } });
    }
    var mbg = document.querySelector(".masters-bg");
    if (mbg) gsap.fromTo(mbg, { yPercent: -8 }, { yPercent: 0, ease: "none",
      scrollTrigger: { trigger: ".masters", start: "top bottom", end: "bottom top", scrub: true } });
    var seal = document.querySelector(".seal");
    if (seal) gsap.fromTo(seal, { scale: 0.5, opacity: 0, rotate: -14 }, { scale: 1, opacity: 1, rotate: 0, duration: 1.1, ease: "back.out(1.5)",
      scrollTrigger: { trigger: ".gentlemen", start: "top 72%" } });
  })();
