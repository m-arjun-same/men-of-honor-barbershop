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
    heroLines();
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
  function heroLines(){
    document.querySelector(".hero-title").classList.add("is-visible");
  }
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
    gsap.fromTo(img, { yPercent: -amt / 2 }, {
      yPercent: amt / 2, ease: "none",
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
