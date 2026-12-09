// js/seat-map.js — خريطة قاعة مسرح جامعة برج العرب التكنولوجية
// شكل بصري قريب من الصور: شاشة سوداء، منصة أمامية، بوديوم، كراسي تركواز، ممران جانبيان، بابان خلفيان.
// API ثابت: window.THCSeatMap.render(eventData) + window.THCSelectedSeat

(function () {
  "use strict";

  window.THCSelectedSeat = "";

  var ROW_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var zoom = 1;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function toArray(v) {
    return Array.isArray(v) ? v : [];
  }

  function getContainer() {
    var c = document.getElementById("seat-map");
    if (c) return c;

    var host = document.getElementById("register-form") || document.querySelector("main");
    if (!host) return null;

    c = el("div");
    c.id = "seat-map";

    var btn = document.getElementById("submit-btn");
    if (btn && btn.parentNode) btn.parentNode.insertBefore(c, btn);
    else host.appendChild(c);

    return c;
  }

  function updateHint(container) {
    var hint = container.querySelector(".seatmap-hint");
    if (!hint) return;

    if (window.THCSelectedSeat) {
      hint.classList.add("is-picked");
      hint.textContent = "مقعدك المختار: صف " + window.THCSelectedSeat.charAt(0) +
        " — كرسي " + window.THCSelectedSeat.slice(1);
    } else {
      hint.classList.remove("is-picked");
      hint.textContent = "اختار مقعد من اللون التركواز";
    }
  }

  function onSeatClick(e) {
    var btn = e.currentTarget;
    var container = btn.closest(".seatmap");
    if (!container) return;

    var old = container.querySelector(".seat.is-selected");
    if (old && old !== btn) old.classList.remove("is-selected");

    if (btn.classList.contains("is-selected")) {
      btn.classList.remove("is-selected");
      window.THCSelectedSeat = "";
    } else {
      btn.classList.add("is-selected");
      window.THCSelectedSeat = btn.dataset.seat || "";
    }

    updateHint(container);
  }

  function applyZoom(container) {
    container.style.setProperty("--seat-size", (32 * zoom).toFixed(1) + "px");
    container.style.setProperty("--seat-font", (10.5 * zoom).toFixed(1) + "px");
  }

  function makeLegend() {
    var legend = el("div", "seatmap-legend");
    [
      ["is-free", "متاح"],
      ["is-selected", "مقعدك"],
      ["is-taken", "محجوز"],
      ["is-vip", "مسؤولين"],
      ["is-disabled", "غير متاح"]
    ].forEach(function (it) {
      var w = el("span", "legend-item");
      w.appendChild(el("span", "legend-dot " + it[0]));
      w.appendChild(document.createTextNode(it[1]));
      legend.appendChild(w);
    });
    return legend;
  }

  function bindPreview() {
    if (!document.getElementById("ae-rows")) return;

    function g(id) {
      return document.getElementById(id);
    }

    function run() {
      if (!window.THCSeatMap) return;
      window.THCSeatMap.render({
        seatRows: Number(g("ae-rows") && g("ae-rows").value) || 16,
        seatPerRow: Number(g("ae-perrow") && g("ae-perrow").value) || 20,
        vipRows: Number(g("ae-vip") && g("ae-vip").value) || 2,
        takenSeats: [],
        disabledSeats: []
      });
    }

    ["ae-rows", "ae-perrow", "ae-vip"].forEach(function (id) {
      var input = g(id);
      if (input) input.addEventListener("input", run);
    });

    run();
  }

  window.THCSeatMap = {
    render: function (eventData) {
      var container = getContainer();
      if (!container || !eventData) return;

      container.innerHTML = "";
      container.classList.add("seatmap");
      window.THCSelectedSeat = "";

      // افتراضي كبير: 16 صف × 20 كرسي
      var rows = Math.min(26, Math.max(1, Number(eventData.seatRows) || 16));
      var cols = Math.max(1, Number(eventData.seatPerRow) || 20);
      var vipRows = Math.max(0, Number(eventData.vipRows) || 2);

      var taken = toArray(eventData.takenSeats);
      var disabled = toArray(eventData.disabledSeats);

      applyZoom(container);

      // المقدمة: شاشة + منصة + بوديوم
      var front = el("div", "hall-front");

      var screen = el("div", "hall-screen");
      screen.appendChild(el("span", "screen-title", "شاشة العرض"));
      screen.appendChild(el("span", "screen-line"));
      front.appendChild(screen);

      var platform = el("div", "hall-platform");
      platform.appendChild(el("span", "platform-label", "منصة المحاضرة"));
      platform.appendChild(el("span", "podium", "Podium"));
      front.appendChild(platform);

      container.appendChild(front);

      var note = el("p", "seatmap-note",
        "أول صفين مخصصين لرئيس الجامعة والضيوف — اختر مقعدك من الصفوف المتاحة");
      container.appendChild(note);

      // القاعة
      var hall = el("div", "seatmap-hall");

      var leftAisle = el("div", "side-aisle side-aisle-left");
      leftAisle.appendChild(el("span", "", "ممر جانبي"));

      var rightAisle = el("div", "side-aisle side-aisle-right");
      rightAisle.appendChild(el("span", "", "ممر جانبي"));

      var grid = el("div", "seatmap-grid");

      for (var r = 0; r < rows; r++) {
        var letter = ROW_LETTERS[r] || ("R" + (r + 1));
        var isVip = r < vipRows;

        var row = el("div", "seat-row" + (isVip ? " vip-row" : ""));
        row.style.setProperty("--row-index", r);

        row.appendChild(el("span", "row-label", letter));

        for (var c = 1; c <= cols; c++) {
          var id = letter + c;
          var seat = el("button", "seat", String(c));

          seat.type = "button";
          seat.dataset.seat = id;
          seat.setAttribute("aria-label", "مقعد " + id);

          // انحناءة بسيطة جدًا للصفوف عشان القاعة تبان واقعية بدون مبالغة
          var center = (cols + 1) / 2;
          var ratio = Math.abs(c - center) / center;
          var lift = ratio * ratio * 4;
          seat.style.setProperty("--lift", "-" + lift.toFixed(1) + "px");

          if (isVip) {
            seat.classList.add("is-vip");
            seat.disabled = true;
            seat.title = "مخصص لرئيس الجامعة والضيوف";
          } else if (disabled.indexOf(id) !== -1) {
            seat.classList.add("is-disabled");
            seat.disabled = true;
            seat.title = "غير متاح";
          } else if (taken.indexOf(id) !== -1) {
            seat.classList.add("is-taken");
            seat.disabled = true;
            seat.title = "محجوز";
          } else {
            seat.classList.add("is-free");
            seat.title = "متاح — " + id;
            seat.addEventListener("click", onSeatClick);
          }

          row.appendChild(seat);
        }

        row.appendChild(el("span", "row-label", letter));
        grid.appendChild(row);
      }

      hall.appendChild(leftAisle);
      hall.appendChild(grid);
      hall.appendChild(rightAisle);

      var back = el("div", "hall-back");
      back.appendChild(el("span", "door", "باب خلفي يمين"));
      back.appendChild(el("span", "back-label", "آخر القاعة"));
      back.appendChild(el("span", "door", "باب خلفي شمال"));

      container.appendChild(hall);
      container.appendChild(back);

      // زووم
      var tools = el("div", "seatmap-tools");

      var zoomOut = el("button", "zoom-btn", "−");
      zoomOut.type = "button";
      zoomOut.setAttribute("aria-label", "تصغير الخريطة");
      zoomOut.addEventListener("click", function () {
        zoom = Math.max(0.65, zoom - 0.12);
        applyZoom(container);
      });

      var zoomIn = el("button", "zoom-btn", "+");
      zoomIn.type = "button";
      zoomIn.setAttribute("aria-label", "تكبير الخريطة");
      zoomIn.addEventListener("click", function () {
        zoom = Math.min(1.55, zoom + 0.12);
        applyZoom(container);
      });

      tools.appendChild(zoomOut);
      tools.appendChild(el("span", "zoom-label", "حجم المقاعد"));
      tools.appendChild(zoomIn);
      container.appendChild(tools);

      container.appendChild(makeLegend());
      container.appendChild(el("p", "seatmap-hint", "اختار مقعد من اللون التركواز"));
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindPreview);
  } else {
    bindPreview();
  }
})();
