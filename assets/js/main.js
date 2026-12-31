// scenes — daftar foto di data/photos.json, mosaik disusun di sini.
// Lightbox: transisi halus, zoom klik dua kali / cubit / roda mouse.

(function () {
  "use strict";

  var mosaic = document.querySelector(".mosaic");
  var placeLabel = document.querySelector(".place-label");
  var photos = [];
  var tiles = [];
  var defaultPlace = "";

  /* Band mosaik: foto "feature": true boleh di posisi mana
     pun, tidak harus urutan tertentu. Band dimulai dari foto
     feature itu, 6 foto sesudahnya jadi ubin kecil (grid
     desktop 5 kolom x 2 baris = 10 sel, feature makan 4).
     Foto sebelum feature pertama, atau kelebihan sesudah 6,
     tampil baris biasa. Dua feature berdekatan berbagi satu
     band (4+4 sel + 2 kecil) supaya tidak ada ruang kosong
     besar. Feature bergantian kiri/kanan per band; HP
     feature selebar penuh, kecil berpasangan. */
  var layoutQueued = false;
  var layout = function () {
    if (!tiles.length) return;
    mosaic.textContent = "";
    var isFeature = function (tile) {
      return tile.classList.contains("feature");
    };
    var addBand = function (bandTiles, side) {
      var band = document.createElement("div");
      band.className = "band";
      var featureCount = 0;
      bandTiles.forEach(function (tile) {
        tile.classList.remove("feature-left", "feature-right");
        if (isFeature(tile)) {
          /* Feature pertama ikut giliran band, feature kedua
             (berdekatan) di sisi seberangnya. */
          var right = (side + featureCount) % 2 === 1;
          tile.classList.add(right ? "feature-right" : "feature-left");
          featureCount++;
        }
        band.appendChild(tile);
      });
      mosaic.appendChild(band);
    };
    var i = 0, bandIndex = 0;
    while (i < tiles.length) {
      if (!isFeature(tiles[i])) {
        var plain = [];
        while (i < tiles.length && !isFeature(tiles[i])) {
          plain.push(tiles[i++]);
        }
        addBand(plain, 0);
        continue;
      }
      var bandTiles = [], cells = 0;
      while (i < tiles.length) {
        var cost = isFeature(tiles[i]) ? 4 : 1;
        if (cells + cost > 10) break;
        cells += cost;
        bandTiles.push(tiles[i++]);
        if (cells === 10) break;
      }
      addBand(bandTiles, bandIndex++);
    }
  };
  var queueLayout = function () {
    if (layoutQueued) return;
    layoutQueued = true;
    requestAnimationFrame(function () {
      layoutQueued = false;
      layout();
    });
  };

  /* Hover desktop saja: foto lain meredup, place foto aktif
     tampil di tengah navbar. Di HP label mengikuti foto di
     tengah layar saat scroll, tanpa hover-redup. */
  var clearHover = function () {
    mosaic.classList.remove("has-hover");
    tiles.forEach(function (tile) {
      tile.classList.remove("in-hover");
    });
    placeLabel.textContent = defaultPlace;
  };
  var bindTile = function (tile, index) {
    var activate = function () {
      if (window.innerWidth <= 640) return;
      mosaic.classList.add("has-hover");
      tiles.forEach(function (other) {
        other.classList.toggle("in-hover", other === tile);
      });
      placeLabel.textContent = photos[index].place;
    };
    tile.addEventListener("mouseenter", activate);
    tile.addEventListener("focus", activate);
    tile.addEventListener("mouseleave", clearHover);
    tile.addEventListener("blur", clearHover);
    tile.addEventListener("click", function () { open(index); });
  };

  var build = function (list) {
    photos = list;
    var firstFeature = photos.filter(function (photo) {
      return photo.feature;
    })[0];
    defaultPlace = (firstFeature || photos[0] || {}).place || "";
    placeLabel.textContent = defaultPlace;
    tiles = photos.map(function (photo, index) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile" + (photo.feature ? " feature" : "");
      tile.setAttribute("aria-label",
        "View large photograph, " + photo.description);
      var img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.description;
      img.loading = photo.feature || index < 4 ? "eager" : "lazy";
      tile.appendChild(img);
      bindTile(tile, index);
      return tile;
    });
    document.getElementById("photo-count").textContent =
      photos.length + (photos.length === 1 ? " photograph" : " photographs");
    layout();
    /* HP: label place mengikuti foto di tengah layar. */
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (window.innerWidth > 640) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            placeLabel.textContent =
              photos[tiles.indexOf(entry.target)].place;
          }
        });
      }, { rootMargin: "-45% 0px -45% 0px" });
      tiles.forEach(function (tile) { observer.observe(tile); });
    }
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
    lbImg.src = photo.src;
    lbImg.alt = photo.description;
    lbCount.textContent = (current + 1) + " / " + photos.length;
    lbDescription.textContent = photo.description;
    document.title = photo.place + " | Unas Aleansa";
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
