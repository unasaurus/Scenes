// scenes — daftar foto di data/photos.json, mosaik disusun di sini.
// Lightbox: transisi halus, geser untuk pindah foto, tanpa zoom.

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
     label place tidak tampil. */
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

  /* Varian WebP buatan GitHub Actions pola Edo supaya cepat
     tanpa mengunduh foto asli ber-MB: ubin kecil mosaik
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
      img.loading = index < 4 ? "eager" : "lazy";
      img.decoding = "async";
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
    /* Tautan langsung per foto: #nama-file membuka
       lightbox foto itu begitu halaman dimuat. */
    var fromHash = hashIndex();
    if (fromHash !== -1) open(fromHash, false);
  };

  /* Lightbox: jumlah di atas foto, deskripsi bawah kiri,
     "@unasalee" tengah (di dalam foto pada HP), ikon
     pesawat salin tautan kanan. Tiap foto punya tautan
     langsung #nama-file. */
  var lightbox = document.querySelector(".lightbox");
  var lbStage = lightbox.querySelector(".lb-stage");
  var lbMeta = lightbox.querySelector(".lb-meta");
  var lbImg = lightbox.querySelector(".lb-img");
  var lbCount = lightbox.querySelector(".lb-count");
  var lbDescription = lightbox.querySelector(".lb-description");
  var lbInstagram = lightbox.querySelector(".lb-instagram");
  var lbCopy = lightbox.querySelector(".lb-copy");
  var current = 0;
  var lastFocus = null;
  /* true bila entri riwayat lightbox dibuat klik ubin,
     jadi menutup cukup history.back() dan tombol Back
     browser ikut menutup lightbox. */
  var pushedHash = false;

  var slugOf = function (photo) {
    var name = (photo.src || "").split("/").pop() || "";
    return name.replace(/\.[^.]*$/, "").toLowerCase();
  };
  var hashIndex = function () {
    var slug = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    if (!slug) return -1;
    for (var i = 0; i < photos.length; i++) {
      if (slugOf(photos[i]) === slug) return i;
    }
    return -1;
  };

  /* "@unasalee" satu simpul: desktop di baris bawah
     tengah, HP di dalam foto bawah tengah. */
  var mobileQuery = window.matchMedia("(max-width: 640px)");
  var placeInstagram = function () {
    if (mobileQuery.matches) {
      lbStage.appendChild(lbInstagram);
    } else {
      lbMeta.insertBefore(lbInstagram, lbCopy);
    }
  };
  placeInstagram();
  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", placeInstagram);
  }

  /* Nomor urut tampil: hasil muat foto lama yang datang
     terlambat tidak boleh menimpa foto yang sedang dibuka. */
  var showSeq = 0;

  /* Deskripsi panjang membungkus 2 baris: foto desktop
     menyusut secukupnya supaya baris bawah tidak keluar
     layar. HP foto tetap selebar penuh. */
  var lbFigure = lightbox.querySelector(".lb-figure");
  var fitLightbox = function () {
    lbImg.style.maxHeight = "";
    if (window.innerWidth <= 640 || lightbox.hidden) return;
    /* offsetHeight, bukan rect: transisi scale foto tidak
       ikut terhitung. */
    var excess = lbFigure.offsetHeight - window.innerHeight;
    if (excess > 0) {
      lbImg.style.maxHeight = (lbImg.offsetHeight - excess) + "px";
    }
  };

  var preloadNeighbours = function (index) {
    [index - 1, index + 1].forEach(function (n) {
      var photo = photos[(n + photos.length) % photos.length];
      if (photo) new Image().src = displaySrc(photo.src);
    });
  };

  var show = function (index) {
    current = (index + photos.length) % photos.length;
    var photo = photos[current];
    var seq = ++showSeq;
    /* Pratinjau seketika dari thumbnail ubin yang sudah
       termuat di mosaik, lalu ganti varian 1600px begitu
       selesai dimuat. Varian belum jadi: foto asli. */
    var tileImg = tiles[current] &&
      tiles[current].querySelector("img");
    lbImg.src = tileImg ? tileImg.src : thumbSrc(photo.src, current);
    var full = new Image();
    full.onload = function () {
      if (seq !== showSeq) return;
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
    history.replaceState(null, "", "#" + slugOf(photo));
    document.title = photo.place
      ? photo.place + " | Unas Aleansa"
      : "Scenes | Unas Aleansa";
    fitLightbox();
  };

  var open = function (index, push) {
    lastFocus = document.activeElement;
    pushedHash = push !== false;
    if (pushedHash) {
      history.pushState(null, "", "#" + slugOf(photos[index]));
    }
    show(index);
    lightbox.hidden = false;
    fitLightbox();
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        lightbox.classList.add("open");
      });
    });
    lightbox.querySelector(".lb-close").focus();
  };

  var close = function (fromHistory) {
    if (pushedHash && !fromHistory) {
      history.back();
      return;
    }
    pushedHash = false;
    history.replaceState(null, "",
      location.pathname + location.search);
    document.title = "Scenes | Unas Aleansa";
    lightbox.classList.remove("open");
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  /* Back/Forward dan hash yang diubah tangan: samakan
     lightbox dengan alamat. */
  var syncFromHash = function () {
    if (!photos.length) return;
    var index = hashIndex();
    if (index === -1) {
      if (!lightbox.hidden) close(true);
    } else if (lightbox.hidden) {
      open(index, false);
    } else if (index !== current) {
      show(index);
    }
  };
  window.addEventListener("popstate", syncFromHash);
  window.addEventListener("hashchange", syncFromHash);

  /* Ikon pesawat menyalin tautan foto yang sedang
     dibuka; sesudah tersalin berubah centang sebentar. */
  var copyTimer = null;
  lbCopy.addEventListener("click", function () {
    var done = function () {
      lbCopy.classList.add("copied");
      lbCopy.setAttribute("aria-label", "Copied");
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        lbCopy.classList.remove("copied");
        lbCopy.setAttribute("aria-label", "Copy link");
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(done, done);
    } else {
      var field = document.createElement("textarea");
      field.value = location.href;
      document.body.appendChild(field);
      field.select();
      try { document.execCommand("copy"); } catch (e) { /* abaikan */ }
      field.remove();
      done();
    }
  });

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

  /* Geser sentuh/mouse untuk pindah foto. Tanpa zoom:
     klik dua kali, roda mouse, dan cubit tidak mengubah foto. */
  var swipeX = null;

  lbImg.addEventListener("pointerdown", function (event) {
    swipeX = event.clientX;
  });
  var endPointer = function (event) {
    if (swipeX !== null) {
      var dx = event.clientX - swipeX;
      if (Math.abs(dx) > 48) show(current + (dx < 0 ? 1 : -1));
    }
    swipeX = null;
  };
  lbImg.addEventListener("pointerup", endPointer);
  lbImg.addEventListener("pointercancel", function () { swipeX = null; });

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
