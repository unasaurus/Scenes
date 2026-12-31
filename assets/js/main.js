// Lensa Amatir — hover album dan lightbox foto besar di tengah.

(function () {
  "use strict";

  var mosaic = document.querySelector(".mosaic");
  var chip = document.querySelector(".album-chip");
  var tiles = Array.prototype.slice.call(mosaic.querySelectorAll(".tile"));

  /* Hover: album lain meredup, chip nama album kiri bawah. */
  var clearHover = function () {
    mosaic.classList.remove("has-hover");
    tiles.forEach(function (tile) {
      tile.classList.remove("in-hover");
    });
    chip.classList.remove("show");
  };

  tiles.forEach(function (tile) {
    var activate = function () {
      var album = tile.getAttribute("data-album");
      mosaic.classList.add("has-hover");
      tiles.forEach(function (other) {
        other.classList.toggle(
          "in-hover",
          other.getAttribute("data-album") === album
        );
      });
      chip.textContent = tile.dataset.name + " · 4 foto";
      chip.classList.add("show");
    };
    tile.addEventListener("mouseenter", activate);
    tile.addEventListener("focus", activate);
    tile.addEventListener("mouseleave", clearHover);
    tile.addEventListener("blur", clearHover);
  });

  /* Lightbox: klik foto, besar di tengah, nama tempat saja. */
  var lightbox = document.querySelector(".lightbox");
  var lbImg = lightbox.querySelector(".lb-img");
  var lbPlace = lightbox.querySelector(".lb-place");
  var current = 0;
  var lastFocus = null;

  var show = function (index) {
    current = (index + tiles.length) % tiles.length;
    var tile = tiles[current];
    var img = tile.querySelector("img");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbPlace.textContent = tile.dataset.place;
  };

  var open = function (index) {
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lb-close").focus();
  };

  var close = function () {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  tiles.forEach(function (tile, index) {
    tile.addEventListener("click", function () {
      open(index);
    });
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

  /* Geser sentuh di HP. */
  var touchX = null;
  lightbox.addEventListener("touchstart", function (event) {
    touchX = event.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener("touchend", function (event) {
    if (touchX === null) return;
    var dx = event.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 48) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });
})();
