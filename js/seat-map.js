// js/seat-map.js — خريطة مقاعد المسرح: صفوف مرقمة، أول صفين VIP، والمشغول مقفول
(function () {
  window.THCSelectedSeat = "";

  // حقول إعداد المقاعد في صفحة إضافة فعالية
  var form = document.getElementById("add-event-form");
  if (form && !document.getElementById("ae-seat-rows")) {
    var grid = form.querySelector(".form-grid");
    if (grid) {
      var box = document.createElement("div");
      box.className = "field seat-config";
      box.innerHTML =
        '<label>خريطة المقاعد (شكل المسرح)</label>' +
        '<div class="seat-config-grid">' +
        '<label>عدد الصفوف<input id="ae-seat-rows" name="seatRows" type="number" min="3" max="20" value="6"></label>' +
        '<label>مقاعد في الصف<input id="ae-seat-per-row" name="seatPerRow" type="number" min="4" max="20" value="10"></label>' +
        '<label>صفوف VIP في الأول<input id="ae-vip-rows" name="vipRows" type="number" min="0" max="5" value="2"></label>' +
        '</div><p class="muted">أول صفوف VIP محجوزة لكبار الزوار ومش متاحة لحجز الطلاب.</p>';
      grid.appendChild(box);
    }
  }

  function rowLabel(i) { return String.fromCharCode(65 + i); }

  window.THCSeatMap = {
    render: function (eventData) {
      var host = document.getElementById("seat-map-host");
      if (!host) {
        var regForm = document.getElementById("register-form");
        if (!regForm) return;
        host = document.createElement("section");
        host.id = "seat-map-host";
        host.className = "seat-map-box";
        var notes = document.getElementById("notes");
        var anchor = notes ? notes.closest(".field") : null;
        if (anchor) regForm.insertBefore(host, anchor);
        else regForm.appendChild(host);
      }
      var rows = Number(eventData.seatRows) || 6;
      var perRow = Number(eventData.seatPerRow) || 10;
      var vipRows = Number(eventData.vipRows == null ? 2 : eventData.vipRows);
      var taken = Array.isArray(eventData.takenSeats) ? eventData.takenSeats : [];
      window.THCSelectedSeat = "";
      var html = '<h3 class="seat-map-title">اختار مقعدك</h3>' +
        '<div class="seat-stage">المسرح / المنصة</div>' +
        '<div class="seat-legend">' +
        '<span><i class="seat-dot free"></i>متاح</span>' +
        '<span><i class="seat-dot taken"></i>مشغول</span>' +
        '<span><i class="seat-dot vip"></i>VIP محجوز</span>' +
        '<span><i class="seat-dot selected"></i>اختيارك</span></div>' +
        '<div class="seat-rows">';
      for (var r = 0; r < rows; r++) {
        html += '<div class="seat-row"><span class="seat-row-label">' + rowLabel(r) + '</span>';
        for (var c = 1; c <= perRow; c++) {
          if (c === Math.floor(perRow / 2) + 1) html += '<span class="seat-aisle"></span>';
          var id = rowLabel(r) + c;
          var cls = r < vipRows ? "vip" : (taken.indexOf(id) >= 0 ? "taken" : "free");
          var disabled = cls === "free" ? "" : " disabled";
          html += '<button type="button" class="seat ' + cls + '" data-seat="' + id + '"' + disabled +
            ' aria-label="مقعد ' + id + '">' + c + '</button>';
        }
        html += '</div>';
      }
      html += '</div><p id="seat-choice" class="form-msg" role="status">لسه ما اخترتش مقعد</p>';
      host.innerHTML = html;
      host.querySelectorAll(".seat.free").forEach(function (btn) {
        btn.addEventListener("click", function () {
          host.querySelectorAll(".seat.selected").forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          window.THCSelectedSeat = btn.getAttribute("data-seat");
          document.getElementById("seat-choice").textContent = "مقعدك المختار: " + window.THCSelectedSeat;
        }); var wanted = new URLSearchParams(location.search).get("seat"); if (wanted) { var pre = host.querySelector(".seat.free[data-seat=\"" + wanted + "\"]"); if (pre) pre.click(); }
      }); var wanted = new URLSearchParams(location.search).get("seat"); if (wanted) { var pre = host.querySelector(".seat.free[data-seat=\"" + wanted + "\"]"); if (pre) pre.click(); }
    }
  };
})();

