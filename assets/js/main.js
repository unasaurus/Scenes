// Lensa Amatir — hover satu foto dan lightbox foto besar di tengah.
// Lightbox: transisi halus, zoom klik dua kali / cubit / roda mouse.

(function () {
  "use strict";

  var mosaic = document.querySelector(".mosaic");
  var label = document.querySelector(".place-label");
  var tiles = Array.prototype.slice.call(mosaic.querySelectorAll(".tile"));

  /* Hover: foto lain meredup, label tempat di atas tengah. */
  var clearHover = function () {
    mosaic.classList.remove("has-hover");
    tiles.forEach(function (tile) {
      tile.classList.remove("in-hover");
    });
    label.classList.remove("show");
  };

  tiles.forEach(function (tile) {
    var activate = function () {
      mosaic.classList.add("has-hover");
      tiles.forEach(function (other) {
        other.classList.toggle("in-hover", other === tile);
      });
      label.textContent = tile.dataset.place;
      label.classList.add("show");
    };
    tile.addEventListener("mouseenter", activate);
    tile.addEventListener("focus", activate);
    tile.addEventListener("mouseleave", clearHover);
    tile.addEventListener("blur", clearHover);
  });

  /* Lightbox: jumlah di atas foto, deskripsi bawah kiri,
     info kamera bawah kanan hanya bila datanya ada (data-camera). */
  var lightbox = document.querySelector(".lightbox");
  var lbImg = lightbox.querySelector(".lb-img");
  var lbCount = lightbox.querySelector(".lb-count");
  var lbDescription = lightbox.querySelector(".lb-description");
  var lbCamera = lightbox.querySelector(".lb-camera");
  var current = 0;
  var lastFocus = null;

  /* Zoom: skala + geser, dibatasi supaya foto tidak hilang. */
  var zoom = { scale: 1, x: 0, y: 0 };
  var applyZoom = function () {
    lbImg.style.transform =
      "translate(" + zoom.x + "px, " + zoom.y + "px) scale(" + zoom.scale + ")";
    lbImg.classList.toggle("zoomed", zoom.scale > 1);
  };
  var resetZoom = function () {
    zoom = { scale: 1, x: 0, y: 0 };
    lbImg.style.transform = "";
    lbImg.classList.remove("zoomed");
  };
  var clampPan = function () {
    var maxX = (lbImg.clientWidth * (zoom.scale - 1)) / 2;
    var maxY = (lbImg.clientHeight * (zoom.scale - 1)) / 2;
    zoom.x = Math.max(-maxX, Math.min(maxX, zoom.x));
    zoom.y = Math.max(-maxY, Math.min(maxY, zoom.y));
  };
  var setZoom = function (scale, cx, cy) {
    var next = Math.max(1, Math.min(4, scale));
    if (next === 1) { resetZoom(); return; }
    var rect = lbImg.getBoundingClientRect();
    var px = cx - (rect.left + rect.width / 2);
    var py = cy - (rect.top + rect.height / 2);
    zoom.x -= px * (next / zoom.scale - 1);
    zoom.y -= py * (next / zoom.scale - 1);
    zoom.scale = next;
    clampPan();
    applyZoom();
  };

  var show = function (index) {
    current = (index + tiles.length) % tiles.length;
    var tile = tiles[current];
    var img = tile.querySelector("img");
    resetZoom();
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCount.textContent = (current + 1) + " / " + tiles.length;
    lbDescription.textContent = tile.dataset.description;
    if (tile.dataset.camera) {
      lbCamera.textContent = tile.dataset.camera;
      lbCamera.hidden = false;
    } else {
      lbCamera.textContent = "";
      lbCamera.hidden = true;
    }
  };

  var open = function (index) {
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        lightbox.classList.add("open");
      });
    });
    lightbox.querySelector(".lb-close").focus();
  };

  var close = function () {
    lightbox.classList.remove("open");
    lightbox.hidden = true;
    resetZoom();
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  tiles.forEach(function (tile, index) {
    tile.addEventListener("click", function () { open(index); });
  });

  lightbox.querySelector(".lb-close").addEventListener("click", close);
  lightbox.querySelector(".lb-prev").addEventListener("click", function () {
    show(current - 1);
  });
  lightbox.querySelector(".lb-next").addEventListener("click", function () {
    show(current + 1);
  });
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) close();
  });

  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  /* Zoom: klik dua kali, roda mouse, cubit, geser saat zoom.
     Geser antar foto hanya saat tidak zoom. */
  lbImg.addEventListener("dblclick", function (event) {
    event.preventDefault();
    if (zoom.scale > 1) resetZoom();
    else setZoom(2.5, event.clientX, event.clientY);
  });
  lbImg.addEventListener("wheel", function (event) {
    event.preventDefault();
    lbImg.classList.add("no-transition");
    setZoom(zoom.scale * (event.deltaY < 0 ? 1.15 : 0.87),
      event.clientX, event.clientY);
    lbImg.classList.remove("no-transition");
  }, { passive: false });

  var pointers = {};
  var pinchDist = null;
  var dragStart = null;
  var swipeX = null;

  lbImg.addEventListener("pointerdown", function (event) {
    pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
    var ids = Object.keys(pointers);
    if (ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      dragStart = null;
      swipeX = null;
    } else if (zoom.scale > 1) {
      dragStart = { x: event.clientX - zoom.x, y: event.clientY - zoom.y };
      lbImg.classList.add("no-transition");
      lbImg.setPointerCapture(event.pointerId);
    } else {
      swipeX = event.clientX;
    }
  });
  lbImg.addEventListener("pointermove", function (event) {
    if (!pointers[event.pointerId]) return;
    pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
    var ids = Object.keys(pointers);
    if (ids.length === 2 && pinchDist) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      var dist = Math.hypot(a.x - b.x, a.y - b.y);
      lbImg.classList.add("no-transition");
      setZoom(zoom.scale * (dist / pinchDist),
        (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinchDist = dist;
    } else if (dragStart) {
      zoom.x = event.clientX - dragStart.x;
      zoom.y = event.clientY - dragStart.y;
      clampPan();
      applyZoom();
    }
  });
  var endPointer = function (event) {
    var wasSwipe = swipeX !== null && zoom.scale === 1 &&
      Object.keys(pointers).length === 1;
    if (wasSwipe) {
      var dx = event.clientX - swipeX;
      if (Math.abs(dx) > 48) show(current + (dx < 0 ? 1 : -1));
    }
    delete pointers[event.pointerId];
    if (Object.keys(pointers).length < 2) pinchDist = null;
    dragStart = null;
    swipeX = null;
    lbImg.classList.remove("no-transition");
  };
  lbImg.addEventListener("pointerup", endPointer);
  lbImg.addEventListener("pointercancel", endPointer);
})();
