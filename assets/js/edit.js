/* Men of Honor — in-page image editor.
   Active ONLY when the page is opened with ?edit=1 (the /edit/ link redirects here).
   Normal visitors never see any of this. Each image gets its own
   "Change this image" button at that image's exact spot on the page;
   every spot has its own image file, so changing one changes only that spot. */
(function () {
  if (!/[?&]edit=1(&|$)/.test(location.search)) return;

  var REPO = "m-arjun-same/men-of-honor-barbershop";
  var IMG_DIR = "assets/img/";
  var TOKEN_KEY = "moh_anim_gh_token";
  var changes = {}; /* file -> base64 (no data: prefix) */

  function start() {
    document.body.classList.add("edit-mode");
    /* Stop the scroll animations so every section and step stands still and visible */
    try {
      if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
      if (window.gsap) { window.gsap.killTweensOf("*"); window.gsap.set("main *, .hero-stage *", { clearProps: "transform,opacity,visibility,clipPath" }); }
    } catch (e) {}
    var loader = document.getElementById("loader");
    if (loader) loader.remove();

    /* One button under each image, at that image's exact location */
    var labels = {
      "hero-man.webp": "Hero portrait"
    };
    document.querySelectorAll("main img").forEach(function (img, i) {
      var file = (img.getAttribute("src") || "").split("/").pop();
      if (!file) return;
      var parent = img.parentElement;
      if (parent && getComputedStyle(parent).position === "static") parent.style.position = "relative";
      var btn = document.createElement("label");
      btn.className = "edit-btn" + (file === "interior-barbers-bg.jpg" ? " edit-bg-btn" : "");
      btn.innerHTML = "&#9998; Change this image<input type=\"file\" accept=\"image/*\">";
      btn.title = (labels[file] || img.alt || file) + " — " + file;
      var input = btn.querySelector("input");
      input.addEventListener("change", function () {
        var f = input.files && input.files[0];
        if (!f) return;
        prepareImage(f, file, function (b64, dataUrl) {
          changes[file] = b64;
          img.src = dataUrl;
          btn.classList.add("changed");
          btn.firstChild.textContent = "✓ Ready to publish ";
          refreshBar();
        });
      });
      parent.appendChild(btn);
    });

    /* Bottom bar: access key + publish */
    var bar = document.createElement("div");
    bar.className = "edit-bar";
    bar.innerHTML =
      "<strong>Edit mode</strong>" +
      "<input type=\"password\" id=\"editToken\" placeholder=\"GitHub access key (saved only in this browser)\" autocomplete=\"off\">" +
      "<button id=\"editSaveKey\" type=\"button\">Save Key</button>" +
      "<button id=\"editPublish\" type=\"button\" disabled>Publish Updates</button>" +
      "<a class=\"exit\" href=\"./\">Exit edit</a>" +
      "<span class=\"status\" id=\"editStatus\">Pick a new photo under any image — each button changes only that one spot. Key: github.com → Settings → Fine-grained token → Only men-of-honor-barbershop → Contents: Read and write.</span>";
    document.body.appendChild(bar);

    var tokenInput = bar.querySelector("#editToken");
    var status = bar.querySelector("#editStatus");
    tokenInput.value = localStorage.getItem(TOKEN_KEY) || "";
    bar.querySelector("#editSaveKey").addEventListener("click", function () {
      var t = tokenInput.value.trim();
      if (!t) { status.textContent = "Paste a key first."; status.className = "status err"; return; }
      localStorage.setItem(TOKEN_KEY, t);
      status.textContent = "Key saved in this browser."; status.className = "status ok";
    });
    bar.querySelector("#editPublish").addEventListener("click", function () { publish(this, status); });

    function refreshBar() {
      var n = Object.keys(changes).length;
      bar.querySelector("#editPublish").disabled = n === 0;
      status.textContent = n + " image" + (n > 1 ? "s" : "") + " ready — press Publish Updates. The live site updates in about a minute.";
      status.className = "status";
    }
    window.__editRefresh = refreshBar;

    function gh(path, opts) {
      var t = (localStorage.getItem(TOKEN_KEY) || "").trim();
      if (!t) return Promise.reject(new Error("No access key saved — paste your key in the bar below first."));
      opts = opts || {};
      opts.headers = { "Authorization": "Bearer " + t, "Accept": "application/vnd.github+json", "Content-Type": "application/json" };
      return fetch("https://api.github.com/repos/" + REPO + path, opts).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw new Error(j.message || ("GitHub error " + r.status));
          return j;
        });
      });
    }

    function publish(btn, st) {
      var files = Object.keys(changes);
      if (!files.length) return;
      btn.disabled = true;
      var i = 0;
      (function next() {
        if (i >= files.length) {
          changes = {};
          document.querySelectorAll(".edit-btn.changed").forEach(function (el) { el.classList.remove("changed"); });
          st.textContent = "Published! The live page updates in about a minute — then refresh it.";
          st.className = "status ok";
          return;
        }
        var file = files[i++];
        st.textContent = "Publishing " + file + " (" + i + " of " + files.length + ")…";
        st.className = "status";
        gh("/contents/" + IMG_DIR + file).then(function (cur) {
          return gh("/contents/" + IMG_DIR + file, {
            method: "PUT",
            body: JSON.stringify({ message: "Update " + file + " from page editor", content: changes[file], sha: cur.sha })
          });
        }).then(next).catch(function (e) {
          st.textContent = "Could not publish " + file + ": " + e.message;
          st.className = "status err";
          btn.disabled = false;
        });
      })();
    }
  }

  /* Resize + compress in the browser; keep WebP for the transparent hero portrait */
  function prepareImage(file, targetFile, done) {
    var url = URL.createObjectURL(file);
    var im = new Image();
    im.onload = function () {
      var max = 1600, w = im.naturalWidth, h = im.naturalHeight;
      var scale = Math.min(1, max / Math.max(w, h));
      var c = document.createElement("canvas");
      c.width = Math.round(w * scale); c.height = Math.round(h * scale);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      var isWebp = /\.webp$/i.test(targetFile);
      var dataUrl = isWebp ? c.toDataURL("image/webp", 0.9) : c.toDataURL("image/jpeg", 0.85);
      done(dataUrl.split(",")[1], dataUrl);
    };
    im.src = url;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 60); });
  else setTimeout(start, 60);
})();
