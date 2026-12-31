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
    if (d) { d.textContent = "آخر تحديث: " + arDate(data.updated); }
  }

  /* ---------- الفيديوهات ---------- */
  function renderVideos(data) {
    var grid = document.getElementById("video-grid");
    if (!grid || !data || !data.videos || !data.videos.length) {
      if (grid) {
        grid.innerHTML = '<p style="color:#5B4F73">الفيديوهات موجودة على القناة، اضغط زر يوتيوب تحت.</p>';
      }
      return;
    }
    var html = "";
    var list = data.videos.slice(0, 6);
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      if (!v || !v.id) { continue; }
      var title = String(v.title || "فيديو جديد").replace(/[<>&]/g, "");
      var when = v.published ? arDate(v.published) : "";
      html += '<a class="video-card" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">' +
        '<span class="video-thumb">' +
        '<img loading="lazy" src="https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg" alt="' + title + '">' +
        '<span class="play">▶</span>' +
        "</span>" +
        '<span class="video-body"><h4>' + title + "</h4><span>" + when + "</span></span>" +
        "</a>";
    }
    grid.innerHTML = html || '<p style="color:#5B4F73">الفيديوهات موجودة على القناة، اضغط زر يوتيوب تحت.</p>';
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
    if (data.home_tip) { set("home-tip", "💡 " + data.home_tip); }
  }

  /* ---------- بيانات التواصل ---------- */
  function renderContact(data) {
    if (!data) { return; }
    var h = document.getElementById("hours");
    var t = document.getElementById("contact-tip");
    if (h && data.hours) { h.textContent = data.hours; }
    if (t && data.tip) { t.textContent = data.tip; }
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
    var sections = [];
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute("href").replace("#", "");
      var el = document.getElementById(id);
      if (el) { sections.push({ link: links[i], el: el }); }
    }
    if (!("IntersectionObserver" in window)) { return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          sections.forEach(function (s) { s.link.classList.remove("active"); });
          for (var k = 0; k < sections.length; k++) {
            if (sections[k].el === en.target) { sections[k].link.classList.add("active"); }
          }
        }
      });
    }, { threshold: 0.25 });
    sections.forEach(function (s) { io.observe(s.el); });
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
  });
})();
