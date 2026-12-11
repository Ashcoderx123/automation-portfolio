(function () {
  function escapeHtml(value) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlight(source) {
    var pattern = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?\b/g;
    var html = "";
    var last = 0;
    var match;
    while ((match = pattern.exec(source))) {
      html += escapeHtml(source.slice(last, match.index));
      if (match[1]) {
        html += '<span class="' + (match[2] ? "tok-key" : "tok-str") + '">' + escapeHtml(match[1]) + "</span>";
        if (match[2]) html += escapeHtml(match[2]);
      } else if (match[3]) {
        html += '<span class="tok-lit">' + match[3] + "</span>";
      } else {
        html += '<span class="tok-num">' + match[0] + "</span>";
      }
      last = pattern.lastIndex;
    }
    html += escapeHtml(source.slice(last));
    return html;
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  }

  document.querySelectorAll("[data-sample]").forEach(function (panel) {
    var code = panel.querySelector("code");
    var pre = panel.querySelector("pre");
    var toggle = panel.querySelector("[data-toggle]");
    var copy = panel.querySelector("[data-copy]");
    if (!code || !pre || !toggle || !copy) return;

    var raw = code.textContent.replace(/^\n/, "").replace(/\s+$/, "");
    code.innerHTML = highlight(raw);

    toggle.addEventListener("click", function () {
      var open = pre.classList.toggle("is-open");
      pre.classList.toggle("is-clipped", !open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Collapse" : "Expand";
    });

    copy.addEventListener("click", function () {
      var finish = function () {
        copy.textContent = "Copied";
        window.setTimeout(function () {
          copy.textContent = "Copy";
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(raw).then(finish).catch(function () {
          fallbackCopy(raw);
          finish();
        });
      } else {
        fallbackCopy(raw);
        finish();
      }
    });
  });

  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
})();
