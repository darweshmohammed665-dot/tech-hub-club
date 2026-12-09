// js/seat-map.js — Interactive auditorium viewer for Tech Hub Club
// شكل كأنك واقف في آخر القاعة وبتبص على المسرح، مع سحب/تكبير/تصغير واختيار مقعد.
// API ثابت: window.THCSeatMap.render(eventData) + window.THCSelectedSeat

(function () {
  "use strict";

  window.THCSelectedSeat = "";

  var ROW_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var view = { scale: 1, x: 0, y: 0 };
  var dragState = null;
  var wasDragging = false;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function toArray(v) {
    return Array.isArray(v) ? v : [];
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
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

  function applyView(pan) {
    if (!pan) return;
    pan.style.transform =
      "translate3d(" + view.x + "px," + view.y + "px,0) scale(" + view.scale + ")";
  }

  function resetView(container) {
    view = { scale: 1, x: 0, y: 0 };
    applyView(container.querySelector(".seatmap-pan"));
  }

  function zoomAt(container, delta, clientX, clientY) {
    var pan = container.querySelector(".seatmap-pan");
    var viewport = container.querySelector(".seatmap-viewport");
    if (!pan || !viewport) return;

    var oldScale = view.scale;
    var nextScale = clamp(oldScale + delta, 0.62, 1.9);
    var rect = viewport.getBoundingClientRect();

    var cx = clientX == null ? rect.left + rect.width / 2 : clientX;
    var cy = clientY == null ? rect.top + rect.height / 2 : clientY;

    var ox = cx - rect.left - rect.width / 2;
    var oy = cy - rect.top - rect.height / 2;

    view.x = ox - ((ox - view.x) / oldScale) * nextScale;
    view.y = oy - ((oy - view.y) / oldScale) * nextScale;
    view.scale = nextScale;

    applyView(pan);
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
      hint.textContent = "اسحب القاعة بإيدك، كبّر، واختار مقعد من اللون التركواز";
    }
  }

  function onSeatClick(e) {
    if (wasDragging) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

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

  function bindPanAndZoom(container) {
    var viewport = container.querySelector(".seatmap-viewport");
    var pan = container.querySelector(".seatmap-pan");
    if (!viewport || !pan) return;

    viewport.addEventListener("wheel", function (e) {
      e.preventDefault();
      zoomAt(container, e.deltaY < 0 ? 0.1 : -0.1, e.clientX, e.clientY);
    }, { passive: false });

    viewport.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".seat") && !e.target.closest(".seat").disabled) {
        // لو ضغط عادي على كرسي، سيبه يختار. لو اتحرك، يتحول لسحب.
      }

      viewport.setPointerCapture(e.pointerId);
      dragState = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        x: view.x,
        y: view.y,
        moved: false
      };
      viewport.classList.add("is-dragging");
    });

    viewport.addEventListener("pointermove", function (e) {
      if (!dragState || dragState.id !== e.pointerId) return;

      var dx = e.clientX - dragState.sx;
      var dy = e.clientY - dragState.sy;

      if (Math.abs(dx) + Math.abs(dy) > 6) {
        dragState.moved = true;
        wasDragging = true;
      }

      if (dragState.moved) {
        view.x = dragState.x + dx;
        view.y = dragState.y + dy;
        applyView(pan);
      }
    });

    function endDrag(e) {
      if (!dragState || dragState.id !== e.pointerId) return;

      viewport.classList.remove("is-dragging");
      dragState = null;

      setTimeout(function () {
        wasDragging = false;
      }, 80);
    }

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
  }

  function makeLegend() {
    var legend = el("div", "seatmap-legend");
    [
      ["is-free", "متاح"],
      ["is-best", "أفضل رؤية"],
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

  function isBestSeat(r, c, rows, cols, vipRows) {
    var firstStudentRow = vipRows;
    var sweetStart = firstStudentRow + 2;
    var sweetEnd = Math.min(rows - 1, firstStudentRow + 6);
    var center = (cols + 1) / 2;
    var distanceFromCenter = Math.abs(c - center);
    return r >= sweetStart && r <= sweetEnd && distanceFromCenter <= Math.max(3, cols * 0.18);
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
      container.className = "seatmap";
      window.THCSelectedSeat = "";
      view = { scale: 1, x: 0, y: 0 };

      var rows = Math.min(26, Math.max(1, Number(eventData.seatRows) || 16));
      var cols = Math.max(1, Number(eventData.seatPerRow) || 20);
      var vipRows = Math.max(0, Number(eventData.vipRows) || 2);

      var taken = toArray(eventData.takenSeats);
      var disabled = toArray(eventData.disabledSeats);

      var header = el("div", "seatmap-header");
      var titleBox = el("div", "seatmap-titlebox");
      titleBox.appendChild(el("h3", "seatmap-title", "اختار مقعدك من القاعة"));
      titleBox.appendChild(el("p", "seatmap-subtitle", "اسحب بإيدك، كبّر، وقارن الرؤية قبل ما تحجز"));
      header.appendChild(titleBox);

      var controls = el("div", "seatmap-view-controls");

      var zoomOut = el("button", "view-btn", "−");
      zoomOut.type = "button";
      zoomOut.title = "تصغير";
      zoomOut.addEventListener("click", function () { zoomAt(container, -0.12); });

      var reset = el("button", "view-btn view-reset", "توسيط");
      reset.type = "button";
      reset.title = "رجوع للوضع الأساسي";
      reset.addEventListener("click", function () { resetView(container); });

      var zoomIn = el("button", "view-btn", "+");
      zoomIn.type = "button";
      zoomIn.title = "تكبير";
      zoomIn.addEventListener("click", function () { zoomAt(container, 0.12); });

      controls.appendChild(zoomOut);
      controls.appendChild(reset);
      controls.appendChild(zoomIn);
      header.appendChild(controls);
      container.appendChild(header);

      var viewport = el("div", "seatmap-viewport");
      var pan = el("div", "seatmap-pan");

      var front = el("div", "hall-front");

      var screen = el("div", "hall-screen");
      screen.appendChild(el("span", "screen-title", eventData.title || "شاشة العرض"));
      screen.appendChild(el("span", "screen-reflection"));
      front.appendChild(screen);

      var platform = el("div", "hall-platform");
      platform.appendChild(el("span", "platform-label", "منصة المحاضرة"));
      platform.appendChild(el("span", "podium", "Podium"));
      front.appendChild(platform);

      pan.appendChild(front);

      var note = el("p", "seatmap-note", "المقاعد المنوّرة في المنتصف هي أفضل رؤية عادةً");
      pan.appendChild(note);

      var hall = el("div", "seatmap-hall");

      var leftAisle = el("div", "side-aisle side-aisle-left");
      leftAisle.appendChild(el("span", "", "ممر"));

      var rightAisle = el("div", "side-aisle side-aisle-right");
      rightAisle.appendChild(el("span", "", "ممر"));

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

          var center = (cols + 1) / 2;
          var ratio = Math.abs(c - center) / center;
          var lift = ratio * ratio * 3.6;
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
            if (isBestSeat(r, c, rows, cols, vipRows)) {
              seat.classList.add("is-best");
              seat.title = "أفضل رؤية — " + id;
            } else {
              seat.title = "متاح — " + id;
            }
            seat.addEventListener("click", onSeatClick);
          }

          row.appendChild(seat);
          if (c === Math.floor(cols * 0.3) || c === Math.floor(cols * 0.7)) { row.appendChild(el('span', 'seat-aisle')); }
        }

        row.appendChild(el("span", "row-label", letter));
        grid.appendChild(row);
      }

      hall.appendChild(leftAisle);
      hall.appendChild(grid);
      hall.appendChild(rightAisle);
      pan.appendChild(hall);

      var back = el("div", "hall-back");
      back.appendChild(el("span", "door", "باب خلفي يمين"));
      back.appendChild(el("span", "back-label", "أنت هنا بتبص على المسرح"));
      back.appendChild(el("span", "door", "باب خلفي شمال"));
      pan.appendChild(back);

      viewport.appendChild(pan);
      container.appendChild(viewport);

      container.appendChild(makeLegend());
      container.appendChild(el("p", "seatmap-hint", "اسحب القاعة بإيدك، كبّر، واختار مقعد من اللون التركواز"));

      applyView(pan);
      bindPanAndZoom(container);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindPreview);
  } else {
    bindPreview();
  }
})();


