// scenes — daftar foto di data/photos.json, mosaik disusun di sini.
// Lightbox: transisi halus, zoom klik dua kali / cubit / roda mouse.

(function () {
  "use strict";

  var mosaic = document.querySelector(".mosaic");
  var placeLabel = document.querySelector(".place-label");
  var photos = [];
  var tiles = [];
  var defaultPlace = "";

  /* Mosaik pola gambar unyaa: grid desktop 6 kolom, motif
     3 baris (12 foto) berulang. Foto besar 2x2 kiri mulai
     baris pertama motif, foto besar 2x2 kanan mulai baris
     kedua, tumpang tindih tanpa baris pemisah. Nomor foto
     besar: ke-1, ke-8, ke-13, ke-20, ke-25, dst. Semua ubin
     potret 2:3. Di HP foto besar selebar penuh, foto kecil
     berpasangan, urutan lurus. Motif terakhir yang belum
     lengkap dirapatkan: ubin di kiri/atas lubang dilebarkan
     atau dipajangkan sampai tidak ada lubang kosong. */
  var isFeature = function (index) {
    var m = index % 12;
    return m === 0 || m === 7;
  };
  /* Posisi tiap foto dalam motif desktop: [kolom, baris]. */
  var motifSpots = [
    [0, 0], [2, 0], [3, 0], [4, 0], [5, 0], [2, 1],
    [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2]
  ];
  var layoutQueued = false;
  var layout = function () {
    if (!tiles.length) return;
    var mobile = window.innerWidth <= 640;
    var cols = mobile ? 2 : 6;
    var tailStart = Math.floor((tiles.length - 1) / 12) * 12;
    var tailCount = tiles.length - tailStart;
    /* Sisa 2-3 foto: bagi rata selebar grid, jangan satu ubin
       raksasa di samping foto besar. */
    var tailWidths = !mobile && tailCount === 2 ? [3, 3] :
      !mobile && tailCount === 3 ? [2, 2, 2] : null;
    var lastFeature = tailCount > 7 ? tailStart + 7 : tailStart;
    var spans = tiles.map(function (tile, index) {
      /* HP: foto kecil terakhir yang tidak berpasangan tampil
         selebar penuh potret, bukan strip landscape. */
      if (mobile && index === tiles.length - 1 &&
          !isFeature(index) && (index - lastFeature) % 2 === 1) {
        return { c: 2, r: 2 };
      }
      if (tailWidths && index >= tailStart) {
        return { c: tailWidths[index - tailStart], r: 2 };
      }
      return isFeature(index) ? { c: 2, r: 2 } : { c: 1, r: 1 };
    });
    var place = function () {
      var spots = new Array(spans.length);
      if (mobile) {
        var x = 0, y = 0;
        spans.forEach(function (span, index) {
          if (span.c > 1 && x > 0) { x = 0; y++; }
          spots[index] = { x: x, y: y };
          x += span.c;
          if (x >= cols) { x = 0; y += span.r; }
        });
      } else {
        spans.forEach(function (span, index) {
          if (tailWidths && index >= tailStart) {
            var x = 0;
            for (var i = tailStart; i < index; i++) x += spans[i].c;
            spots[index] = { x: x, y: tailStart / 12 * 3 };
            return;
          }
          var spot = motifSpots[index % 12];
          spots[index] = {
            x: spot[0],
            y: spot[1] + Math.floor(index / 12) * 3
          };
        });
      }
      var grid = [], overlap = false;
      spots.forEach(function (spot, index) {
        var span = spans[index];
        for (var dy = 0; dy < span.r; dy++) {
          grid[spot.y + dy] = grid[spot.y + dy] || [];
          for (var dx = 0; dx < span.c; dx++) {
            if (grid[spot.y + dy][spot.x + dx] !== undefined) {
              overlap = true;
            }
            grid[spot.y + dy][spot.x + dx] = index;
          }
        }
      });
      return { grid: grid, spots: spots, overlap: overlap };
    };
    /* Isi lubang motif terakhir: lebarkan ubin di kiri lubang
       atau pajangkan ubin di atasnya, asal tidak menabrak ubin
       lain. Ubin kecil didahulukan; foto besar hanya dilebarkan
       bila tidak ada pilihan lain. */
    for (var guard = 0; guard < 100; guard++) {
      var placed = place();
      var hole = null;
      for (var hy = 0; hy < placed.grid.length && !hole; hy++) {
        for (var hx = 0; hx < cols; hx++) {
          if (!placed.grid[hy] || placed.grid[hy][hx] === undefined) {
            hole = { x: hx, y: hy }; break;
          }
        }
      }
      if (!hole) break;
      var left = hole.x > 0 && placed.grid[hole.y] ?
        placed.grid[hole.y][hole.x - 1] : undefined;
      var above = hole.y > 0 && placed.grid[hole.y - 1] ?
        placed.grid[hole.y - 1][hole.x] : undefined;
      /* Hanya ubin motif terakhir yang boleh berubah ukuran;
         motif lengkap sebelumnya tidak disentuh. */
      var tries = [];
      [[left, "c"], [above, "r"]].forEach(function (t) {
        if (t[0] !== undefined && t[0] >= tailStart &&
            !isFeature(t[0])) tries.push(t);
      });
      [[left, "c"], [above, "r"]].forEach(function (t) {
        if (t[0] !== undefined && t[0] >= tailStart &&
            isFeature(t[0])) tries.push(t);
      });
      var filled = false;
      for (var t = 0; t < tries.length && !filled; t++) {
        var index = tries[t][0], dir = tries[t][1];
        spans[index][dir]++;
        var next = place();
        if (!next.overlap && next.grid[hole.y] &&
            next.grid[hole.y][hole.x] === index) {
          filled = true;
        } else {
          spans[index][dir]--;
        }
      }
      if (!filled) break;
    }
    var final = place();
    mosaic.textContent = "";
    tiles.forEach(function (tile, index) {
      var span = spans[index], spot = final.spots[index];
      tile.style.gridColumn = (spot.x + 1) + " / span " + span.c;
      tile.style.gridRow = (spot.y + 1) + " / span " + span.r;
      /* Satu sel = potret 2:3, jadi rasio ubin mengikuti
         jumlah kolom/baris yang dimakannya. */
      tile.style.aspectRatio = span.c + " / " + (span.r * 1.5);
      mosaic.appendChild(tile);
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
    defaultPlace = (photos[0] || {}).place || "";
    placeLabel.textContent = defaultPlace;
    tiles = photos.map(function (photo, index) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile" + (isFeature(index) ? " feature" : "");
      tile.setAttribute("aria-label",
        "View large photograph, " + photo.description);
      var img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.description;
      img.loading = isFeature(index) || index < 4 ? "eager" : "lazy";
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
