// scenes — daftar foto di data/photos.json, mosaik disusun di sini.
// Lightbox: transisi halus, geser untuk pindah foto, tanpa zoom.

(function () {
  "use strict";

  var mosaic = document.querySelector(".mosaic");
  var placeLabel = document.querySelector(".place-label");
  var bwToggle = document.querySelector(".bw-toggle");
  var photos = [];
  var tiles = [];
  /* Rasio asli tiap foto, dicatat saat thumbnail atau
     varian tampil selesai dimuat. Dipakai mengunci kotak
     lightbox sebelum foto tampil. */
  var ratios = [];

  /* Tombol lingkaran separuh: mosaik hitam-putih,
     lightbox tetap warna. */
  bwToggle.addEventListener("click", function () {
    var bw = mosaic.classList.toggle("bw");
    bwToggle.setAttribute("aria-pressed", bw ? "true" : "false");
  });
  var defaultPlace = "";

  /* Lapisan transparan di atas foto menerima klik kanan
     dan sentuh lama agar menu simpan gambar tidak muncul. */
  ["contextmenu", "dragstart"].forEach(function (type) {
    document.addEventListener(type, function (event) {
      if (event.target.closest(".tile, .lb-shield")) {
        event.preventDefault();
      }
    });
  });

  /* Mosaik: grid desktop 6 kolom, motif
     3 baris (12 foto) berulang. Foto besar 2x2 kiri mulai
     baris pertama motif, foto besar 2x2 kanan mulai baris
     kedua, tumpang tindih tanpa baris pemisah. Nomor foto
     besar: ke-1, ke-8, ke-13, ke-20, ke-25, dst. Semua ubin
     potret 2:3. Di HP foto besar selebar penuh, foto kecil
     berpasangan, urutan lurus. Motif terakhir yang belum
     lengkap dibiarkan apa adanya: ubin ekor tetap ukuran
     normal pola, ruang sisa di kanan/bawahnya kosong
     menunggu foto berikutnya. */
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
    /* Ukuran ubin tetap normal di semua keadaan, termasuk
       ekor: foto besar pola selebar penuh di HP, foto kecil
       berpasangan potret. Sisa tak berpasangan dibiarkan
       kosong di sampingnya, tidak dilebarkan. */
    var spans = tiles.map(function (tile, index) {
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
          var spot = motifSpots[index % 12];
          spots[index] = {
            x: spot[0],
            y: spot[1] + Math.floor(index / 12) * 3
          };
        });
      }
      return spots;
    };
    var spots = place();
    mosaic.textContent = "";
    tiles.forEach(function (tile, index) {
      var span = spans[index], spot = spots[index];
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
     tampil di tengah navbar. Di HP tanpa hover-redup dan
     tanpa label place. */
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

  /* Varian WebP dibuat GitHub Actions agar halaman cepat
     tanpa mengunduh foto asli yang besar: ubin kecil mosaik
     thumbnail 480px (thumbs/nama-480.webp), ubin besar
     800px (thumbs/nama.webp), lightbox varian tampil
     1600px (thumbs/nama-1600.webp). Foto luar repo (URL
     http) apa adanya. Bila varian belum jadi, jatuh ke
     varian yang lebih besar, terakhir ke foto asli. */
  var variantSrc = function (src, suffix) {
    var m = /^photos\/([^/]+)\.(jpe?g|png|webp)$/i.exec(src);
    return m ? "thumbs/" + m[1] + suffix + ".webp" : src;
  };
  var thumbSrc = function (src, index) {
    return variantSrc(src, isFeature(index) ? "" : "-480");
  };
  var displaySrc = function (src) { return variantSrc(src, "-1600"); };

  var build = function (list) {
    photos = list.map(function (photo) {
      return {
        src: photo.src || "",
        place: photo.place || "",
        description: photo.description || ""
      };
    });
    defaultPlace = (photos[0] || {}).place || "";
    placeLabel.textContent = defaultPlace;
    tiles = photos.map(function (photo, index) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.setAttribute("aria-label", photo.description
        ? "View large photograph, " + photo.description
        : "View large photograph");
      var img = document.createElement("img");
      img.alt = "";
      img.draggable = false;
      img.loading = index < 4 ? "eager" : "lazy";
      img.decoding = "async";
      img.addEventListener("load", function () {
        if (img.naturalWidth && img.naturalHeight) {
          ratios[index] = img.naturalWidth / img.naturalHeight;
        }
      });
      img.addEventListener("error", function () {
        if (img.src.indexOf("-480.webp") !== -1) {
          img.src = variantSrc(photo.src, "");
        } else if (img.src.indexOf("/thumbs/") !== -1) {
          img.src = photo.src;
        } else {
          tile.hidden = true;
        }
      });
      img.src = thumbSrc(photo.src, index);
      tile.appendChild(img);
      bindTile(tile, index);
      return tile;
    });
    document.getElementById("photo-count").textContent =
      photos.length + (photos.length === 1 ? " photograph" : " photographs");
    layout();
  };

  /* Lightbox: jumlah rapat di atas foto, deskripsi bawah
     kiri, "@unasalee" di dalam foto bawah tengah. */
  var lightbox = document.querySelector(".lightbox");
  var lbImg = lightbox.querySelector(".lb-img");
  var lbShield = lightbox.querySelector(".lb-shield");
  var lbCount = lightbox.querySelector(".lb-count");
  var lbDescription = lightbox.querySelector(".lb-description");
  var current = 0;
  var lastFocus = null;

  /* Nomor urut tampil: hasil muat foto lama yang datang
     terlambat tidak boleh menimpa foto yang sedang dibuka. */
  var showSeq = 0;

  /* Deskripsi panjang membungkus 2 baris: foto desktop
     menyusut secukupnya supaya baris bawah tidak keluar
     layar. HP foto tetap selebar penuh. */
  var lbFigure = lightbox.querySelector(".lb-figure");
  var fitLightbox = function () {
    /* Lebar sebaris hanya untuk deskripsi dua baris;
       dibersihkan dulu supaya ukuran CSS berlaku lagi
       saat layar berubah atau masuk layar penuh. */
    lbImg.style.width = "";
    if (window.innerWidth <= 640 || lightbox.hidden) return;
    /* offsetHeight, bukan rect: transisi scale foto tidak
       ikut terhitung. Lebar dikecilkan mengikuti rasio
       supaya kotak foto menyusut utuh, bukan terpotong. */
    var excess = lbFigure.offsetHeight - window.innerHeight;
    if (excess > 0 && lbImg.offsetHeight > excess) {
      var ratio = lbImg.offsetWidth / lbImg.offsetHeight;
      lbImg.style.width =
        ((lbImg.offsetHeight - excess) * ratio) + "px";
    }
  };

  var preloadNeighbours = function (index) {
    [index - 1, index + 1].forEach(function (n) {
      var i = (n + photos.length) % photos.length;
      var photo = photos[i];
      if (!photo) return;
      var img = new Image();
      img.onload = function () {
        if (img.naturalWidth && img.naturalHeight) {
          ratios[i] = img.naturalWidth / img.naturalHeight;
        }
      };
      img.src = displaySrc(photo.src);
    });
  };

  var show = function (index) {
    current = (index + photos.length) % photos.length;
    var shown = current;
    var photo = photos[current];
    var seq = ++showSeq;
    /* Tampilkan thumbnail yang sudah termuat lebih dulu,
       lalu ganti dengan varian 1600px setelah selesai
       dimuat. Bila varian belum tersedia, gunakan foto asli. */
    var tileImg = tiles[current] &&
      tiles[current].querySelector("img");
    /* Kunci rasio kotak sebelum sumber diganti: thumbnail
       dan varian 1600px tampil di kotak yang sama persis,
       termasuk foto persegi. Bila rasio belum tercatat,
       bawaan potret 2:3 dari CSS yang berlaku. */
    var ratio = ratios[current] ||
      (tileImg && tileImg.naturalWidth && tileImg.naturalHeight
        ? tileImg.naturalWidth / tileImg.naturalHeight
        : 0);
    if (ratio) {
      ratios[current] = ratio;
      lbImg.style.setProperty("--lb-ratio", ratio);
    } else {
      lbImg.style.removeProperty("--lb-ratio");
    }
    lbImg.src = tileImg ? tileImg.src : thumbSrc(photo.src, current);
    var full = new Image();
    full.onload = function () {
      if (full.naturalWidth && full.naturalHeight) {
        ratios[shown] = full.naturalWidth / full.naturalHeight;
      }
      if (seq !== showSeq) return;
      lbImg.style.setProperty("--lb-ratio", ratios[shown]);
      lbImg.src = full.src;
      fitLightbox();
      preloadNeighbours(current);
    };
    full.onerror = function () {
      if (seq !== showSeq) return;
      if (full.src.indexOf("-1600.webp") !== -1) {
        full.src = photo.src;
      } else {
        preloadNeighbours(current);
      }
    };
    full.src = displaySrc(photo.src);
    lbImg.alt = photo.description;
    var lbTotal = document.createElement("span");
    lbTotal.className = "lb-count-total";
    lbTotal.textContent = "/ " + photos.length;
    lbCount.replaceChildren(
      document.createTextNode((current + 1) + " "), lbTotal);
    lbDescription.textContent = photo.description;
    document.title = photo.place
      ? photo.place + " | Unas Aleansa"
      : "Scenes | Unas Aleansa";
    fitLightbox();
  };

  /* Posisi scroll mosaik diingat saat lightbox dibuka dan
     dipulihkan persis saat ditutup: mengunci scroll body
     atau mengembalikan fokus bisa menggeser halaman
     (terutama HP), jadi keduanya tidak boleh menentukan
     posisi akhir. */
  var savedScrollX = 0;
  var savedScrollY = 0;

  var open = function (index) {
    lastFocus = document.activeElement;
    savedScrollX = window.scrollX;
    savedScrollY = window.scrollY;
    show(index);
    document.body.classList.add("lightbox-open");
    lightbox.hidden = false;
    fitLightbox();
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        lightbox.classList.add("open");
      });
    });
    lightbox.querySelector(".lb-close").focus({ preventScroll: true });
  };

  var close = function () {
    document.title = "Scenes | Unas Aleansa";
    if (document.fullscreenElement) document.exitFullscreen();
    lightbox.classList.remove("open");
    document.body.classList.remove("lightbox-open");
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) {
      lastFocus.focus({ preventScroll: true });
    }
    window.scrollTo(savedScrollX, savedScrollY);
  };

  /* Layar penuh lightbox: desktop tombol, HP ketuk dua kali
     foto. Ikon dan label mengikuti keadaan sungguhan
     browser. Browser tanpa layar penuh elemen (mis. Safari
     iPhone) tombolnya disembunyikan. */
  var lbFullscreen = lightbox.querySelector(".lb-fullscreen");
  var toggleFullscreen = function () {
    if (!lightbox.requestFullscreen) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      var request = lightbox.requestFullscreen();
      if (request && request.catch) request.catch(function () {});
    }
  };
  if (!lightbox.requestFullscreen) {
    lbFullscreen.hidden = true;
  } else {
    var syncFullscreen = function () {
      var active = document.fullscreenElement === lightbox;
      lbFullscreen.setAttribute("aria-pressed", active ? "true" : "false");
      lbFullscreen.setAttribute("aria-label",
        active ? "Exit full screen" : "Full screen");
      fitLightbox();
    };
    lbFullscreen.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", syncFullscreen);
  }

  lightbox.querySelector(".lb-close").addEventListener("click", function () {
    close();
  });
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
    if (event.key === "Tab") {
      var focusable = Array.prototype.slice.call(
        lightbox.querySelectorAll("button, a[href]"));
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  /* Geser sentuh/mouse untuk pindah foto. Tanpa zoom.
     HP: ketuk dua kali foto masuk/keluar layar penuh. */
  var swipeX = null;
  var swipeY = null;
  var lastTap = null;

  lbShield.addEventListener("pointerdown", function (event) {
    swipeX = event.clientX;
    swipeY = event.clientY;
  });
  var endPointer = function (event) {
    if (swipeX !== null) {
      var dx = event.clientX - swipeX;
      var dy = event.clientY - swipeY;
      if (Math.abs(dx) > 48) {
        show(current + (dx < 0 ? 1 : -1));
        lastTap = null;
      } else if (window.innerWidth <= 640 &&
          Math.abs(dx) <= 24 && Math.abs(dy) <= 24) {
        var now = Date.now();
        if (lastTap && now - lastTap.time <= 350 &&
            Math.abs(event.clientX - lastTap.x) <= 48 &&
            Math.abs(event.clientY - lastTap.y) <= 48) {
          lastTap = null;
          toggleFullscreen();
        } else {
          lastTap = { time: now, x: event.clientX, y: event.clientY };
        }
      }
    }
    swipeX = null;
    swipeY = null;
  };
  lbShield.addEventListener("pointerup", endPointer);
  lbShield.addEventListener("pointercancel", function () {
    swipeX = null;
    swipeY = null;
  });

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
    fitLightbox();
  });
})();
