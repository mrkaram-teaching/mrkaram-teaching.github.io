/* مستر كرم - صانع البهجة | سكربت الموقع */
(function () {
  "use strict";

  var WA_NUMBER = "201142229391";

  /* ---------- روابط واتساب ---------- */
  function buildWhatsApp() {
    var links = document.querySelectorAll("[data-wa-text]");
    for (var i = 0; i < links.length; i++) {
      var txt = links[i].getAttribute("data-wa-text") || "السلام عليكم مستر كرم";
      links[i].setAttribute("href", "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(txt));
      links[i].setAttribute("target", "_blank");
      links[i].setAttribute("rel", "noopener");
    }
  }

  /* ---------- السنة ---------- */
  function setYear() {
    var y = document.getElementById("year");
    if (y) { y.textContent = String(new Date().getFullYear()); }
  }

  /* ---------- قراءة ملفات البيانات ---------- */
  function loadJSON(path) {
    return fetch(path + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function arDate(iso) {
    try {
      var d = iso ? new Date(iso) : new Date();
      return d.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return ""; }
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[<>&"]/g, function (c) {
      return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c];
    });
  }

  /* ---------- عرض اليوم في قسم الحفلات ---------- */
  function renderFeatured(data) {
    if (!data || !data.featured) { return; }
    var f = data.featured;
    var t = document.getElementById("feat-title");
    var x = document.getElementById("feat-text");
    var b = document.getElementById("feat-badge");
    var d = document.getElementById("feat-date");
    if (t && f.title) { t.textContent = f.title; }
    if (x && f.text) { x.textContent = f.text; }
    if (b && f.badge) { b.textContent = f.badge; }
    if (d) { d.textContent = ""; }
  }

  /* ---------- الفيديوهات ---------- */
  function renderVideos(data) {
    var grid = document.getElementById("video-grid");
    if (!grid) { return; }
    if (!data || !data.videos || !data.videos.length) {
      grid.innerHTML = '<p class="loading-note">الفيديوهات موجودة على القناة، اضغط زر يوتيوب فوق.</p>';
      return;
    }
    var html = "";
    var list = data.videos.slice(0, 6);
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      if (!v || !v.id) { continue; }
      var title = esc(String(v.title || "فيديو جديد"));
      var when = v.published ? arDate(v.published) : "";
      html += '<a class="video-card" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">' +
        '<span class="video-thumb">' +
        '<img loading="lazy" src="https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg" alt="' + title + '">' +
        '<span class="play"></span>' +
        "</span>" +
        '<span class="video-body"><h4>' + title + "</h4><span>" + when + "</span></span>" +
        "</a>";
    }
    grid.innerHTML = html || '<p class="loading-note">الفيديوهات موجودة على القناة، اضغط زر يوتيوب فوق.</p>';
  }

  /* ---------- كلمة اليوم ---------- */
  function renderWord(data) {
    if (!data || !data.word) { return; }
    var w = data.word;
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el && val) { el.textContent = val; }
    };
    set("w-en", w.en);
    set("w-ar", w.ar);
    set("w-pron", w.pron ? "نطقها: " + w.pron : "");
    set("w-sent", w.sentence);
    set("w-emoji", w.emoji);
    set("w-date", arDate(data.updated));
    if (data.home_tip) { set("home-tip", data.home_tip); }
  }

  /* ---------- بيانات التواصل ---------- */
  function renderContact(data) {
    if (!data) { return; }
    var h = document.getElementById("hours");
    var t = document.getElementById("contact-tip");
    if (h && data.hours) { h.textContent = data.hours; }
    if (t && data.tip) { t.textContent = data.tip; }
  }

  /* ---------- معارض الصور (من data/gallery.json) ----------
     كل صورة: { "src": "assets/img/parties/01.jpg", "alt": "وصف", "caption": "تعليق" }
     لو مفيش صور، بنعرض خانات فاضية أنيقة مستنية الصور. */
  var EMPTY_TEXT = {
    parties: { title: "معرض صور الحفلات", sub: "قريبًا: صور من أيام الحفلات والأنشطة" },
    activities: { title: "معرض صور الأنشطة", sub: "قريبًا: لقطات من الحصص والمسابقات" }
  };

  function renderGallery(key, items) {
    var box = document.querySelector('[data-gallery="' + key + '"]');
    if (!box) { return; }
    items = (items || []).filter(function (it) { return it && it.src; });
    var html = "";
    box.classList.remove("g-n1", "g-n2", "g-n3");
    if (items.length) {
      box.classList.add("g-n" + Math.min(items.length, 3));
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        html += '<figure class="g-item">' +
          '<img loading="lazy" src="' + esc(it.src) + '" alt="' + esc(it.alt || it.caption || "صورة من الحفلات") + '">' +
          (it.caption ? '<figcaption class="g-cap">' + esc(it.caption) + "</figcaption>" : "") +
          "</figure>";
      }
    } else {
      var t = EMPTY_TEXT[key] || EMPTY_TEXT.parties;
      html = '<div class="g-empty-band">' +
        '<span class="g-ico">📷</span>' +
        '<span><b>' + esc(t.title) + '</b><small>' + esc(t.sub) + '</small></span>' +
        "</div>";
    }
    box.innerHTML = html;
  }

  function renderGalleries(data) {
    data = data || {};
    renderGallery("parties", data.parties);
    renderGallery("activities", data.activities);
  }

  /* ---------- أنيميشن الظهور ---------- */
  function revealOnScroll() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < items.length; i++) { items[i].classList.add("in"); }
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    for (var j = 0; j < items.length; j++) { io.observe(items[j]); }
  }

  /* ---------- تفعيل القائمة ---------- */
  function activeNav() {
    var links = document.querySelectorAll("nav.menu a");
    if (!links.length) { return; }
    var secs = [];
    for (var i = 0; i < links.length; i++) {
      var el = document.getElementById(links[i].getAttribute("href").replace("#", ""));
      if (el) { secs.push({ link: links[i], el: el }); }
    }
    function update() {
      var y = (window.pageYOffset || document.documentElement.scrollTop) + 140;
      var best = null;
      for (var k = 0; k < secs.length; k++) {
        if (secs[k].el.offsetTop <= y) { best = secs[k]; }
      }
      for (var m = 0; m < secs.length; m++) { secs[m].link.classList.remove("active"); }
      if (best) { best.link.classList.add("active"); }
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- تشغيل ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    buildWhatsApp();
    setYear();
    revealOnScroll();
    activeNav();
    loadJSON("data/parties.json").then(renderFeatured);
    loadJSON("data/videos.json").then(renderVideos);
    loadJSON("data/learn.json").then(renderWord);
    loadJSON("data/contact.json").then(renderContact);
    loadJSON("data/gallery.json").then(renderGalleries);
  });
})();
