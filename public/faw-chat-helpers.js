
/* =====================================================================
   Faizan AI Works - chatbot helpers v3
   Fix: Multiline contact details + clickable contact actions
   ===================================================================== */
(function (global) {
  "use strict";

  var AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g;

  function detectLang(text) {
    var a = (String(text).match(AR) || []).length;
    var l = (String(text).match(/[A-Za-z]/g) || []).length;
    return a >= 2 && a >= l * 0.3 ? "ur" : "en";
  }

  /* ---------------- 1. API ---------------- */
  function ask(endpoint, history, opts) {
    opts = opts || {};
    var ctrl = new AbortController();
    var timedOut = false;

    var timer = setTimeout(function () {
      timedOut = true;
      ctrl.abort();
    }, opts.timeoutMs || 30000);

    if (opts.signal) {
      opts.signal.addEventListener("abort", function () {
        ctrl.abort();
      });
    }

    return fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-10) }),
      signal: ctrl.signal
    }).then(function (r) {
      return r.json().catch(function () {
        return {};
      }).then(function (d) {
        if (!r.ok || !d || typeof d.reply !== "string" || !d.reply.trim()) {
          var e = new Error((d && d.error) || "Request failed");
          e.status = r.status;
          e.fromApi = !!(d && d.error);
          throw e;
        }

        return {
          reply: d.reply,
          lang: d.lang === "ur" || d.lang === "en"
            ? d.lang
            : detectLang(d.reply)
        };
      });
    }, function () {
      var e = new Error(timedOut ? "timeout" : "network");
      e.status = 0;
      throw e;
    }).finally(function () {
      clearTimeout(timer);
    });
  }

  /* ---------------- 2. Safe rendering ---------------- */
  function stripMd(s) {
    return String(s)
      .replace(/```[a-z]*\n?/gi, "")
      .replace(/^\s{0,3}#{1,6}\s*/gm, "")
      .replace(/^\s*[*+•]\s+/gm, "- ")
      .replace(/(\*\*|__)(.*?)\1/g, "$2")
      .replace(/[*_`~]+/g, "");
  }

  var TOKEN = /(https?:\/\/[A-Za-z0-9\-._~:\/?#\[\]@!$&'()*+,;=%]+)|([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})|(\+\d[\d \-]{7,}\d)/g;

  function link(href, label) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("dir", "ltr");
    return a;
  }

  function render(el, text, lang) {
    lang = lang === "ur" || lang === "en" ? lang : detectLang(text);

    el.textContent = "";
    el.classList.add("faw-msg");
    el.setAttribute("lang", lang);
    el.setAttribute("dir", lang === "ur" ? "rtl" : "ltr");

    function contactAnchor(href, label) {
      var a = link(href, label);
      a.className = "faw-contact-link";
      return a;
    }

    function cleanValue(value) {
      return String(value || "").trim().replace(/[.,;]+$/, "");
    }

    function appendContact(label, value) {
      var isUrdu = lang === "ur";

      if (label === "whatsapp") {
        el.appendChild(document.createTextNode(isUrdu ? "واٹس ایپ: " : "WhatsApp: "));
        el.appendChild(contactAnchor(value, isUrdu ? "چیٹ کریں" : "Chat Now"));
        return;
      }

      if (label === "phone") {
        var phone = value.replace(/[^\d+]/g, "");
        el.appendChild(document.createTextNode(isUrdu ? "فون: " : "Phone: "));
        el.appendChild(contactAnchor("tel:" + phone, value));
        return;
      }

      if (label === "email") {
        el.appendChild(document.createTextNode(isUrdu ? "ای میل: " : "Email: "));
        el.appendChild(contactAnchor("mailto:" + value, isUrdu ? "ای میل بھیجیں" : "Send Email"));
        return;
      }

      if (label === "form") {
        el.appendChild(document.createTextNode(isUrdu ? "پروجیکٹ فارم: " : "Project Form: "));
        el.appendChild(contactAnchor(value, isUrdu ? "فارم کھولیں" : "Open Form"));
      }
    }

    var lines = stripMd(text).split(/\r?\n/);

    for (var i = 0; i < lines.length; i++) {
      if (i) el.appendChild(document.createElement("br"));

      var line = lines[i].trim();

      var match = line.match(/^(WhatsApp|واٹس ?ایپ)\s*:\s*(.*)$/i);
      var type = null;
      var value = "";

      if (match) {
        type = "whatsapp";
        value = cleanValue(match[2]);
      } else {
        match = line.match(/^(Phone|فون)\s*:\s*(.*)$/i);
        if (match) {
          type = "phone";
          value = cleanValue(match[2]);
        } else {
          match = line.match(/^(Email|ای ?میل)\s*:\s*(.*)$/i);
          if (match) {
            type = "email";
            value = cleanValue(match[2]);
          } else {
            match = line.match(/^(Project form|پروجیکٹ فارم)\s*:\s*(.*)$/i);
            if (match) {
              type = "form";
              value = cleanValue(match[2]);
            }
          }
        }
      }

      if (type) {
        // If the contact value is on the next line, read that line too.
        if (!value && i + 1 < lines.length) {
          var next = lines[i + 1].trim();

          if (next && !/^(WhatsApp|واٹس ?ایپ|Phone|فون|Email|ای ?میل|Project form|پروجیکٹ فارم)\s*:/i.test(next)) {
            value = cleanValue(next);
            i++;
          }
        }

        var valid = false;

        if (type === "whatsapp") {
          valid = /^https:\/\/wa\.me\/[^\s]+$/i.test(value);
        } else if (type === "phone") {
          valid = /^\+\d[\d \-]{7,}\d$/.test(value);
        } else if (type === "email") {
          valid = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(value);
        } else if (type === "form") {
          valid = /^https?:\/\/[^\s]+$/i.test(value);
        }

        if (valid) {
          appendContact(type, value);
          continue;
        }

        // If the value was not valid, retain the original text safely.
        el.appendChild(document.createTextNode(line));
        if (value && i > 0) {
          // No HTML is inserted; invalid contact text remains plain text.
        }
        continue;
      }

      // Normal URLs, emails and phone numbers
      var last = 0;
      var m;
      TOKEN.lastIndex = 0;

      while ((m = TOKEN.exec(line)) !== null) {
        var tok = m[0];
        var tail = "";

        if (m[1]) {
          var t = tok.match(/[.,;:!?)'\]]+$/);
          if (t) {
            tail = t[0];
            tok = tok.slice(0, -tail.length);
          }
        }

        if (m.index > last) {
          el.appendChild(document.createTextNode(line.slice(last, m.index)));
        }

        if (m[1]) {
          var wa = tok.match(/^https:\/\/wa\.me\/(\d+)/i);
          var label = wa
            ? "wa.me/" + wa[1]
            : tok.replace(/^https?:\/\//, "").replace(/\/$/, "");

          if (label.length > 46) label = label.slice(0, 45) + "…";

          el.appendChild(link(tok, label));
        } else if (m[2]) {
          el.appendChild(link("mailto:" + tok, tok));
        } else {
          el.appendChild(link("tel:+" + tok.replace(/\D/g, ""), tok));
        }

        if (tail) el.appendChild(document.createTextNode(tail));
        last = m.index + m[0].length;
      }

      if (last < line.length) {
        el.appendChild(document.createTextNode(line.slice(last)));
      }
    }

    return el;
  }

  /* ---------------- 3. Text for speech ---------------- */
  function cleanForSpeech(text) {
    var lines = stripMd(text).split("\n").map(function (line) {
      var had = /https?:\/\/|@|\+\d{8,}/.test(line);

      var s = line
        .replace(/https?:\/\/\S+/g, " ")
        .replace(/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g, " ")
        .replace(/\+\d[\d \-]{7,}\d/g, " ")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
        .replace(/^\s*-\s+/, "")
        .replace(/[|<>]/g, " ")
        .replace(/[ \t]+/g, " ")
        .trim();

      if (had && s.length < 40) return "";
      if (/[:：]$/.test(s) && s.split(" ").length <= 5) return "";

      return s;
    }).filter(Boolean);

    return lines.map(function (l) {
      return /[.!?؟۔]$/.test(l) ? l : l + ".";
    }).join(" ").replace(/\.\./g, ".").trim();
  }

  function chunks(text) {
    var parts = text.match(/[^.!?؟۔]+[.!?؟۔]?/g) || [text];
    var out = [];
    var cur = "";

    parts.forEach(function (p) {
      if ((cur + p).length > 170 && cur) {
        out.push(cur.trim());
        cur = p;
      } else {
        cur += p;
      }
    });

    if (cur.trim()) out.push(cur.trim());

    return out.filter(function (c) {
      return /[\p{L}\p{N}]/u.test(c);
    });
  }

  /* ---------------- 4. Text-to-speech ---------------- */
  var synth = global.speechSynthesis || null;
  var token = 0, paused = false, speaking = false, current = null;

  function voicesReady() {
    return new Promise(function (res) {
      if (!synth) return res([]);

      var v = synth.getVoices();
      if (v.length) return res(v);

      var done = false;

      function fin() {
        if (!done) {
          done = true;
          res(synth.getVoices());
        }
      }

      synth.addEventListener("voiceschanged", fin, { once: true });
      setTimeout(fin, 1500);
    });
  }

  function norm(l) {
    return String(l || "").toLowerCase().replace("_", "-");
  }

  function pickVoice(voices, lang) {
    var p = lang === "ur" ? "ur" : "en";

    var same = voices.filter(function (v) {
      var l = norm(v.lang);
      return l === p || l.indexOf(p + "-") === 0;
    });

    if (lang === "ur") {
      same = same.concat(voices.filter(function (v) {
        return /urdu|اردو/i.test(v.name) && same.indexOf(v) < 0;
      }));

      return same.find(function (v) {
        return norm(v.lang) === "ur-pk";
      }) || same[0] || null;
    }

    return same.find(function (v) {
      return norm(v.lang) === "en-pk";
    }) ||
    same.find(function (v) {
      return v.default;
    }) ||
    same.find(function (v) {
      return /^en-(us|gb|in)$/.test(norm(v.lang));
    }) || same[0] || null;
  }

  function finish(my, opts) {
    if (my !== token) return;

    speaking = false;
    paused = false;
    current = null;

    if (opts && opts.onEnd) opts.onEnd();
  }

  function speak(text, lang, opts) {
    opts = opts || {};
    lang = lang === "ur" || lang === "en" ? lang : detectLang(text);

    if (!synth || typeof global.SpeechSynthesisUtterance === "undefined") {
      if (opts.onNoVoice) opts.onNoVoice(lang);
      return Promise.resolve(false);
    }

    stop();

    var my = ++token;
    var parts = chunks(cleanForSpeech(text));

    if (!parts.length) return Promise.resolve(false);

    return voicesReady().then(function (voices) {
      return new Promise(function (r) {
        setTimeout(r, 80, voices);
      });
    }).then(function (voices) {
      if (my !== token) return false;

      var voice = pickVoice(voices, lang);

      if (!voice && lang === "ur") {
        if (opts.onNoVoice) opts.onNoVoice("ur");
        return false;
      }

      speaking = true;
      paused = false;
      current = opts;

      parts.forEach(function (c, i) {
        var u = new SpeechSynthesisUtterance(c);

        u.lang = voice ? voice.lang : "en-US";
        if (voice) u.voice = voice;
        u.rate = lang === "ur" ? 0.95 : 1;

        if (i === 0) {
          u.onstart = function () {
            if (my === token && opts.onStart) opts.onStart();
          };
        }

        if (i === parts.length - 1) {
          u.onend = function () {
            finish(my, opts);
          };
        }

        u.onerror = function (e) {
          if (my !== token || (e && (e.error === "canceled" || e.error === "interrupted"))) return;

          if (opts.onError) opts.onError(e && e.error);
          finish(my, opts);
        };

        synth.speak(u);
      });

      return true;
    });
  }

  function pause() {
    if (synth && speaking) {
      synth.pause();
      paused = true;
    }
  }

  function resume() {
    if (synth && speaking) {
      synth.resume();
      paused = false;
    }
  }

  function stop() {
    var o = current;

    token++;
    speaking = false;
    paused = false;
    current = null;

    if (synth) synth.cancel();
    if (o && o.onEnd) o.onEnd();
  }

  function isSpeaking() {
    return !!synth && speaking;
  }

  function isPaused() {
    return !!synth && paused;
  }

  var unlocked = false;

  function unlock() {
    if (unlocked || !synth || typeof global.SpeechSynthesisUtterance === "undefined") return;

    try {
      var u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      synth.speak(u);
      unlocked = true;
    } catch (e) {}
  }

  /* ---------------- 5. Voice input ---------------- */
  var activeRec = null;

  function listen(uiLang, cb) {
    cb = cb || {};

    var SR = global.SpeechRecognition || global.webkitSpeechRecognition;

    if (!SR) {
      if (cb.onUnsupported) cb.onUnsupported();
      return null;
    }

    if (activeRec) {
      try { activeRec.abort(); } catch (e) {}
    }

    var r = new SR();
    var finalText = "";
    var interimText = "";
    var failed = false;
    var ended = false;

    r.lang = /^ur/i.test(uiLang) ? "ur-PK" : "en-US";
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;

    r.onresult = function (e) {
      var fin = "";
      var all = "";

      for (var i = 0; i < e.results.length; i++) {
        var t = e.results[i][0].transcript;
        all += t;
        if (e.results[i].isFinal) fin += t;
      }

      finalText = fin.trim();
      interimText = all.trim();

      if (cb.onInterim) cb.onInterim(interimText);
    };

    r.onerror = function (e) {
      failed = true;
      if (cb.onError) cb.onError(e.error || "error");
    };

    r.onend = function () {
      if (ended) return;
      ended = true;

      if (activeRec === handle) activeRec = null;

      if (!failed) {
        if (finalText) {
          if (cb.onFinal) cb.onFinal(finalText);
        } else if (interimText && cb.onPartial) {
          cb.onPartial(interimText);
        }
      }

      if (cb.onEnd) cb.onEnd();
    };

    var handle = {
      stop: function () {
        try { r.stop(); } catch (e) {}
      },
      abort: function () {
        failed = true;
        try { r.abort(); } catch (e) {}
      }
    };

    activeRec = handle;

    try {
      r.start();
    } catch (e) {
      failed = true;
      activeRec = null;

      if (cb.onError) cb.onError("start-failed");

      if (!ended) {
        ended = true;
        if (cb.onEnd) cb.onEnd();
      }

      return null;
    }

    return handle;
  }

  /* ---------------- 6. Styles ---------------- */
  var CSS =
    ".faw-msg{overflow-wrap:anywhere;unicode-bidi:isolate}" +
    ".faw-msg[lang=ur]{direction:rtl;text-align:right;line-height:2;font-size:1.05em;" +
    "font-family:'Noto Naskh Arabic','Noto Sans Arabic','Geeza Pro','Segoe UI',Tahoma,Arial,sans-serif}" +
    ".faw-msg[lang=en]{direction:ltr;text-align:left}" +
    ".faw-msg a{color:inherit;text-decoration:underline;text-underline-offset:2px;unicode-bidi:isolate;word-break:break-all}" +
    ".faw-msg a.faw-contact-link{display:inline-block;padding:5px 11px;margin:3px 4px;border:1px solid currentColor;border-radius:8px;text-decoration:none;font-weight:700;word-break:normal}" +
    ".chat .m.u{unicode-bidi:plaintext;overflow-wrap:anywhere}" +
    ".chat .m.u[dir=rtl]{line-height:2}" +
    ".chat header button[hidden]{display:none!important}";

  function injectStyles() {
    if (document.getElementById("faw-chat-css")) return;

    var s = document.createElement("style");
    s.id = "faw-chat-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  global.FAW = {
    ask: ask,
    render: render,
    speak: speak,
    pause: pause,
    resume: resume,
    stop: stop,
    unlock: unlock,
    isSpeaking: isSpeaking,
    isPaused: isPaused,
    listen: listen,
    injectStyles: injectStyles,
    detectLang: detectLang,
    supports: {
      tts: !!synth && typeof global.SpeechSynthesisUtterance !== "undefined",
      stt: !!(global.SpeechRecognition || global.webkitSpeechRecognition)
    }
  };

})(window);
