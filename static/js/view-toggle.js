(function () {
  function applyView(root, view) {
    root.querySelectorAll(".archive-view").forEach(function (el) {
      el.hidden = el.dataset.view !== view;
    });
    root.querySelectorAll(".view-toggle-btn").forEach(function (btn) {
      var active = btn.dataset.view === view;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-view-toggle]").forEach(function (toggle) {
    var root = toggle.closest("[data-archive]") || document;
    var key = toggle.dataset.storageKey;
    var saved = null;
    try {
      saved = key ? window.localStorage.getItem(key) : null;
    } catch (e) {
      saved = null;
    }
    var view = saved || toggle.dataset.defaultView || "card";

    applyView(root, view);

    toggle.querySelectorAll(".view-toggle-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = btn.dataset.view;
        applyView(root, v);
        if (key) {
          try {
            window.localStorage.setItem(key, v);
          } catch (e) {
            /* ignore */
          }
        }
      });
    });
  });
})();
