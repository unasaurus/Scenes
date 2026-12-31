// scenes — daftar foto di data/photos.json, mosaik disusun di sini.
// Lightbox: transisi halus, zoom klik dua kali / cubit / roda mouse.

(function () {
  "use strict";

  var mosaic = document.querySelector(".mosaic");
  var photos = [];
  var tiles = [];

  /* Baris mosaik: foto sebaris berbagi tinggi, lebar mengikuti
     rasio asli tiap foto (diketahui saat gambar termuat). */
  var layoutQueued = false;
  var layout = function () {
    if (!tiles.length) return;
    var style = getComputedStyle(mosaic);
    var width = mosaic.clientWidth -
      parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    var mobile = window.innerWidth <= 640;
    var gap = mobile ? 3 : 6;
    var target = Math.min(360, Math.max(110, width * 0.26));
    var rows = [], row = [], sum = 0;
    if (mobile) {
      /* HP: foto besar pola 1-2. Landscape sendiri selebar penuh,
         potret/persegi berpasangan dua sebelahan. */
      for (var i = 0; i < tiles.length; i++) {
        var arM = parseFloat(tiles[i].dataset.ar) || 1.5;
        var next = tiles[i + 1];
        var arNext = next ? parseFloat(next.dataset.ar) || 1.5 : 0;
        if (arM <= 1.05 && next && arNext <= 1.05) {
          rows.push({ tiles: [tiles[i], next], sum: arM + arNext });
          i++;
        } else {
          rows.push({ tiles: [tiles[i]], sum: arM });
        }
      }
    } else {
      tiles.forEach(function (tile) {
        var ar = parseFloat(tile.dataset.ar) || 1.5;
        row.push(tile);
        sum += ar;
        if ((width - gap * (row.length - 1)) / sum <= target) {
          rows.push({ tiles: row, sum: sum });
          row = [];
          sum = 0;
        }
      });
      if (row.length) rows.push({ tiles: row, sum: sum });
    }

    mosaic.textContent = "";
    rows.forEach(function (r, i) {
      var rowEl = document.createElement("div");
      rowEl.className = "tile-row";
      var height = (width - gap * (r.tiles.length - 1)) / r.sum;
      if (!mobile && i === rows.length - 1 && height > target) {
        rowEl.style.width =
          ((r.sum * target + gap * (r.tiles.length - 1)) / width * 100) + "%";
      }
      r.tiles.forEach(function (tile) { rowEl.appendChild(tile); });
      mosaic.appendChild(rowEl);
    });
  };
  var queueLayout = function () {
    if (layoutQueued) return;
    layoutQueued = true;
    requestAnimationFrame(function () {
      layoutQueued = false;
      layout();
    });
  };

  /* Hover desktop saja: foto lain meredup. Judul/deskripsi
     cukup tampil di lightbox saat foto diklik. */
  var clearHover = function () {
    mosaic.classList.remove("has-hover");
    tiles.forEach(function (tile) {
      tile.classList.remove("in-hover");
    });
  };
  var bindTile = function (tile, index) {
    var activate = function () {
      if (window.innerWidth <= 640) return;
      mosaic.classList.add("has-hover");
      tiles.forEach(function (other) {
        other.classList.toggle("in-hover", other === tile);
      });
    };
    tile.addEventListener("mouseenter", activate);
    tile.addEventListener("focus", activate);
    tile.addEventListener("mouseleave", clearHover);
    tile.addEventListener("blur", clearHover);
    tile.addEventListener("click", function () { open(index); });
  };

  var build = function (list) {
    photos = list;
    tiles = photos.map(function (photo, index) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.setAttribute("aria-label",
        "View large photograph, " + photo.description);
      var img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.description;
      img.loading = index < 4 ? "eager" : "lazy";
      img.addEventListener("load", function () {
        if (img.naturalWidth && img.naturalHeight) {
          tile.dataset.ar = img.naturalWidth / img.naturalHeight;
          tile.style.setProperty("--ar", tile.dataset.ar);
          queueLayout();
        }
      });
      tile.appendChild(img);
      bindTile(tile, index);
      return tile;
    });
    document.getElementById("photo-count").textContent =
      photos.length + (photos.length === 1 ? " photograph" : " photographs");
    layout();
  };

  /* Lightbox: jumlah di atas foto, deskripsi bawah kiri,
     "@unasalee" tautan Instagram di bawah kanan. */
  var lightbox = document.querySelector(".lightbox");
  var lbImg = lightbox.querySelector(".lb-img");
  var lbCount = lightbox.querySelector(".lb-count");
  var lbDescription = lightbox.querySelector(".lb-description");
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
    current = (index + photos.length) % photos.length;
    var photo = photos[current];
    resetZoom();
    /* Foto potret: area tampil lightbox HP dibatasi rasio 2:3,
       fotonya sendiri tampil utuh di dalam area itu. */
    var ar = tiles[current] ? parseFloat(tiles[current].dataset.ar) : 0;
    lightbox.querySelector(".lb-stage")
      .classList.toggle("portrait", !!ar && ar <= 1);
    lbImg.src = photo.src;
    lbImg.alt = photo.description;
    lbCount.textContent = (current + 1) + " / " + photos.length;
    lbDescription.textContent = photo.description;
    document.title = photo.place + " | Unas Aleansa";
  };

  /* Koreksi kelas potret dari ukuran asli foto yang tampil,
     untuk berjaga bila ubinnya belum termuat saat diklik/digeser
     (dataset.ar ubin masih kosong). */
  lbImg.addEventListener("load", function () {
    if (lbImg.naturalWidth && lbImg.naturalHeight) {
      lightbox.querySelector(".lb-stage").classList.toggle(
        "portrait", lbImg.naturalWidth <= lbImg.naturalHeight);
    }
  });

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
    document.title = "Scenes | Unas Aleansa";
    lightbox.classList.remove("open");
    lightbox.hidden = true;
    resetZoom();
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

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

  fetch("data/photos.json", { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(build)
    .catch(function () {
      var status = mosaic.querySelector(".mosaic-status");
      if (status) status.textContent = "Photographs failed to load.";
    });

  var lastWidth = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      queueLayout();
    }
  });
})();
