// Lensa Amatir — home hover labels and album page behaviour.

(function () {
  "use strict";

  var pad = function (n) {
    return String(n).padStart(2, "0");
  };

  /* Home: hovering an album fades the others and shows its label
     in the centre of the header. */
  var mosaic = document.querySelector(".mosaic");
  if (mosaic) {
    var label = document.querySelector(".head-label");
    var tiles = Array.prototype.slice.call(mosaic.querySelectorAll(".tile"));

    var clearHover = function () {
      mosaic.classList.remove("has-hover");
      tiles.forEach(function (tile) {
        tile.classList.remove("in-hover");
      });
      if (label) label.classList.remove("show");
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
        if (label) {
          label.querySelector(".num").textContent = tile.dataset.num;
          label.querySelector(".name").textContent = tile.dataset.name;
          label.querySelector(".count").textContent =
            tile.dataset.count + " photographs";
          label.classList.add("show");
        }
      };
      tile.addEventListener("mouseenter", activate);
      tile.addEventListener("focus", activate);
      tile.addEventListener("mouseleave", clearHover);
      tile.addEventListener("blur", clearHover);
    });
  }

  /* Album page: counter and hash follow the scroll, the number grid
     and the Overview contact sheet jump to a photograph. */
  var figures = Array.prototype.slice.call(
    document.querySelectorAll(".album-photos figure")
  );
  if (!figures.length) return;

  var counters = document.querySelectorAll(".counter .current");
  var indexButtons = Array.prototype.slice.call(
    document.querySelectorAll(".photo-index button")
  );
  var overview = document.querySelector(".overview");

  var setCurrent = function (index) {
    counters.forEach(function (counter) {
      counter.textContent = pad(index + 1);
    });
    indexButtons.forEach(function (button, i) {
      button.classList.toggle("active", i === index);
    });
    var hash = "#photo-" + (index + 1);
    if (window.location.hash !== hash) {
      history.replaceState(null, "", hash);
    }
  };

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setCurrent(figures.indexOf(entry.target));
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  figures.forEach(function (figure) {
    observer.observe(figure);
  });

  var jumpTo = function (index) {
    figures[index].scrollIntoView({ behavior: "smooth", block: "start" });
    setCurrent(index);
  };

  indexButtons.forEach(function (button, i) {
    button.addEventListener("click", function () {
      jumpTo(i);
    });
  });

  if (overview) {
    var openButtons = document.querySelectorAll(".overview-btn");
    var closeButton = overview.querySelector(".overview-close");

    var openOverview = function () {
      overview.hidden = false;
      document.body.style.overflow = "hidden";
      closeButton.focus();
    };
    var closeOverview = function () {
      overview.hidden = true;
      document.body.style.overflow = "";
    };

    openButtons.forEach(function (button) {
      button.addEventListener("click", openOverview);
    });
    closeButton.addEventListener("click", closeOverview);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !overview.hidden) closeOverview();
    });
    overview
      .querySelectorAll(".overview-grid button")
      .forEach(function (button, i) {
        button.addEventListener("click", function () {
          closeOverview();
          jumpTo(i);
        });
      });
  }

  /* Arriving with #photo-n in the URL starts on that photograph. */
  var match = window.location.hash.match(/^#photo-(\d+)$/);
  if (match) {
    var start = Math.min(parseInt(match[1], 10) - 1, figures.length - 1);
    if (start > 0) {
      requestAnimationFrame(function () {
        figures[start].scrollIntoView({ block: "start" });
        setCurrent(start);
      });
    }
  }
})();
