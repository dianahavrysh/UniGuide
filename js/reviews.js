window.UG = window.UG || {};

(function (UG) {
  var BAD =
    /дурак|ідіот|вбити|паспорт|тел\.?\s*\d|https?:\/\/|переказ|картк/i;

  UG.filterBar = function (sc) {
    return (
      '<div class="filters card">' +
      (sc
        ? UG.sel(
            "rs",
            "Об’єкт",
            [
              ["all", "Усі відгуки"],
              ["u", "Про університет"],
              ["s", "Про предмети"],
              ["t", "Про викладачів"],
              ["d", "Про гуртожитки"]
            ],
            UG.V.rs || "all"
          )
        : "") +
      UG.sel(
        "rm",
        "Мінімальна оцінка",
        [
          [0, "Будь-яка оцінка"],
          [2, "від 2"],
          [3, "від 3"],
          [4, "від 4"],
          [5, "лише 5"]
        ],
        UG.V.rm || 0
      ) +
      UG.sel(
        "ro",
        "Сортування",
        [
          ["new", "Спочатку нові"],
          ["hi", "Спочатку високі"],
          ["lo", "Спочатку низькі"],
          ["useful", "Найкорисніші"]
        ],
        UG.V.ro || "new"
      ) +
      '<div class="field field-check"><span class="field-label" aria-hidden="true">&nbsp;</span>' +
      '<label class="check"><input type="checkbox" data-cs="rt"' +
      (UG.V.rt ? " checked" : "") +
      '> Лише з коментарем</label></div>' +
      '<div class="field"><span class="field-label">Пошук</span><input type="search" id="rw" placeholder="У тексті відгуку" value="' +
      UG.E(UG.V.rw || "") +
      '" data-enter="rwsearch" aria-label="Пошук у тексті відгуку"></div>' +
      "</div>"
    );
  };

  UG.rv = function (x) {
    var t =
      x.k === "u"
        ? "Університет · " + (UG.AN[x.a] || x.a)
        : x.k === "s"
          ? "Предмет: " + UG.E((UG.sb(x.o) || {}).n || x.o)
          : x.k === "d"
            ? "Гуртожиток · " + (UG.DCN[x.a] || x.a)
            : "Викладач: " + UG.E((UG.tr(x.o) || {}).n || x.o);
    var s = UG.state.P.sess;
    var mine = s && x.by === s.e;
    return (
      '<div class="rv"><b>' +
      t +
      "</b> · " +
      UG.st(x.r) +
      ' · <span class="mut">' +
      UG.fd(x.d) +
      (x.trusted === false ? " · новачок (не в рейтингу)" : " · верифікований студент") +
      (x.edited ? " · змінено" : "") +
      (x.dispute ? " · розглядається" : "") +
      (x.status === "queued" ? " · на модерації" : "") +
      "</span>" +
      (x.tags && x.tags.length
        ? "<p>" +
          x.tags
            .map(function (tg) {
              return '<span class="tag">' + UG.E(tg) + "</span>";
            })
            .join("") +
          "</p>"
        : "") +
      (x.x ? "<p>" + UG.E(x.x) + "</p>" : '<p class="mut">Без коментаря</p>') +
      (UG.state.X[x.i]
        ? '<div class="rp"><b>Відповідь університету:</b> ' +
          UG.E(UG.state.X[x.i]) +
          "</div>"
        : "") +
      (function () {
        var roleOk =
          !s || (s.r !== "uni" && s.r !== "moderator" && s.r !== "admin");
        var canSeeUseful = x.k !== "u" && roleOk;
        var voted =
          !!(s && (x.usefulBy || []).indexOf(s.e) > -1);
        var acts = '<div class="row">';
        if (canSeeUseful) {
          if (s && !mine) {
            if (voted) {
              acts +=
                '<button class="btn ghost sm" disabled aria-pressed="true">Корисний (' +
                (x.useful || 0) +
                ")</button>";
            } else {
              acts +=
                '<button class="btn ghost sm" data-act="useful" data-i="' +
                x.i +
                '">Корисний (' +
                (x.useful || 0) +
                ")</button>";
            }
            acts +=
              '<button class="btn ghost sm" data-act="report" data-i="' +
              x.i +
              '">Поскаржитись</button>';
          } else if ((x.useful || 0) > 0) {
            acts +=
              '<span class="mut">Корисний: ' + (x.useful || 0) + "</span>";
          }
        } else if (x.k !== "u" && (x.useful || 0) > 0) {
          acts +=
            '<span class="mut">Корисний: ' + (x.useful || 0) + "</span>";
        }
        if (mine) {
          acts +=
            '<button class="btn ghost sm" data-act="editMine" data-i="' +
            x.i +
            '">Редагувати</button><button class="btn ghost sm" data-act="delMine" data-i="' +
            x.i +
            '">Видалити</button>';
        }
        return acts + "</div>";
      })() +
      "</div>"
    );
  };

  UG.reviewList = function (list, sc) {
    if (sc && sc !== "all")
      list = list.filter(function (x) {
        return x.k === sc;
      });
    var m = +UG.V.rm || 0;
    var o = UG.V.ro || "new";
    var q = (UG.V.rw || "").toLowerCase();
    list = UG.published(list).filter(function (x) {
      return x.r >= m && (!UG.V.rt || x.x) && (!q || (x.x || "").toLowerCase().indexOf(q) > -1);
    });
    list = list.sort(function (a, b) {
      if (o === "hi") return b.r - a.r;
      if (o === "lo") return a.r - b.r;
      if (o === "useful") return (b.useful || 0) - (a.useful || 0);
      return b.d.localeCompare(a.d) || b.i - a.i;
    });
    return list.length
      ? list.map(UG.rv).join("")
      : '<p class="mut">За цими фільтрами відгуків немає.</p>';
  };

  UG.rateBox = function (k, o, u) {
    var s = UG.state.P.sess;
    if (!s || s.r === "uni" || s.r === "moderator" || s.r === "admin") return "";
    if (s.r !== "student")
      return '<p class="mut">Оцінки залишають верифіковані студенти.</p>';
    if (s.u !== u) return '<p class="mut">Оцінювати можна лише свій університет.</p>';
    var key = k + o;
    var draft = UG.state.P.drafts[s.e + ":" + key] || "";
    var aspects =
      k === "u"
        ? UG.ASPECTS
        : k === "d"
          ? UG.DORM_CRITERIA
          : k === "s"
            ? UG.SUBJECT_ASPECTS
            : UG.TEACHER_ASPECTS;
    var labels =
      k === "u" ? UG.AN : k === "d" ? UG.DCN : k === "s" ? UG.SAN : UG.TAN;
    var open = !!(UG.V.rateOpen && UG.V.rateOpen[key]);
    return (
      '<details class="card rate-box"' +
      (open ? " open" : "") +
      ' data-rate-key="' +
      UG.E(key) +
      '"><summary>Залишити оцінку</summary>' +
      '<div class="rate-box-body"><div class="field"><span class="field-label">Тема</span>' +
      '<select id="asp" aria-label="Тема">' +
      aspects
        .map(function (a) {
          return '<option value="' + a + '">' + labels[a] + "</option>";
        })
        .join("") +
      "</select></div>" +
      '<div class="ch">' +
      ["навантаження", "практика", "оцінювання", "комунікація"]
        .map(function (tg) {
          return (
            '<button type="button" class="chip" data-act="tagToggle" data-v="' +
            tg +
            '" aria-pressed="' +
            ((UG.V.tags || []).indexOf(tg) > -1) +
            '">' +
            tg +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="sc">' +
      [1, 2, 3, 4, 5]
        .map(function (n) {
          return (
            '<button data-act="star" data-key="' +
            key +
            '" data-n="' +
            n +
            '" aria-pressed="' +
            ((UG.V.st[key] || 0) === n) +
            '">' +
            n +
            "</button>"
          );
        })
        .join("") +
      '</div><textarea id="cm" placeholder="Коментар до 500 символів (необов’язково)" aria-label="Коментар">' +
      UG.E(draft) +
      "</textarea>" +
      '<div class="row"><button class="btn ghost sm" data-act="saveDraft" data-key="' +
      key +
      '">Зберегти чернетку</button>' +
      '<button class="btn" data-act="sub" data-k="' +
      k +
      '" data-o="' +
      o +
      '" data-u="' +
      u +
      '">Надіслати оцінку</button></div>' +
      '<p class="mut" id="msg"></p></div></details>'
    );
  };

  UG.moderateText = function (text) {
    if (!text) return { ok: true };
    if (BAD.test(text))
      return {
        ok: false,
        reason: "Виявлено заборонений вміст (образи / персональні дані / заклики)."
      };
    return { ok: true };
  };

  UG.submitReview = function (k, o, u, n, as, x, tags) {
    var s = UG.state.P.sess;
    var day = new Date().toISOString().slice(0, 10);
    var todayCount = UG.state.R.filter(function (r) {
      return r.by === s.e && (r.createdDay || r.d) === day;
    }).length;
    if (todayCount >= 5) {
      return { err: "Не більше 5 відгуків на добу." };
    }
    var sem = UG.semesterKey();
    var ex = UG.state.R.filter(function (r) {
      return (
        r.by === s.e &&
        r.k === k &&
        r.o === o &&
        r.a === as &&
        (r.sem || "") === sem
      );
    })[0];

    var mod = UG.moderateText(x);
    var trusted = UG.isTrustedAccount(s.e);
    var status = mod.ok ? "published" : "queued";

    // simple wave detection
    var hourBucket = new Date().toISOString().slice(0, 13);
    var wave = UG.state.R.filter(function (r) {
      return r.u === u && (r.hour || "").indexOf(hourBucket) === 0;
    }).length;
    if (wave > 8) UG.state.P.waves = true;

    var reviewId;
    if (ex) {
      ex.r = n;
      ex.x = x;
      ex.d = UG.nowMonth();
      ex.edited = true;
      ex.tags = tags || [];
      ex.trusted = trusted;
      ex.status = status;
      ex.createdDay = ex.createdDay || day;
      reviewId = ex.i;
    } else {
      reviewId = UG.state.rid++;
      UG.state.R.push({
        i: reviewId,
        k: k,
        o: o,
        u: u,
        a: as,
        r: n,
        x: x,
        d: UG.nowMonth(),
        by: s.e,
        trusted: trusted,
        status: status,
        tags: tags || [],
        useful: 0,
        usefulBy: [],
        sem: sem,
        createdDay: day,
        hour: hourBucket,
        edited: false
      });
    }

    if (!mod.ok) {
      UG.state.P.queue.push({
        id: "qr" + Date.now(),
        type: "review",
        reason: mod.reason,
        payload: { k: k, o: o, u: u, a: as, r: n, x: x, by: s.e },
        reviewId: reviewId,
        by: s.e,
        status: "pending"
      });
      UG.bumpAction(s.e);
      delete UG.state.P.drafts[s.e + ":" + k + o];
      UG.save();
      return {
        err: mod.reason + " Відгук збережено в черзі модерації — виправте текст або зачекайте."
      };
    }

    UG.bumpAction(s.e);
    delete UG.state.P.drafts[s.e + ":" + k + o];
    UG.save();
    return { ok: true };
  };

  UG.handleReviewAct = function (a, d) {
    var s = UG.state.P.sess;
    if (a === "star") {
      UG.V.st[d.key] = +d.n;
      UG.V.rateOpen = UG.V.rateOpen || {};
      UG.V.rateOpen[d.key] = true;
      document.querySelectorAll('[data-key="' + d.key + '"]').forEach(function (b) {
        b.setAttribute("aria-pressed", b.dataset.n === d.n);
      });
      return true;
    }
    if (a === "tagToggle") {
      UG.V.tags = UG.V.tags || [];
      var i = UG.V.tags.indexOf(d.v);
      if (i > -1) UG.V.tags.splice(i, 1);
      else UG.V.tags.push(d.v);
      var openBox = document.querySelector(".rate-box[open]");
      if (openBox && openBox.getAttribute("data-rate-key")) {
        UG.V.rateOpen = UG.V.rateOpen || {};
        UG.V.rateOpen[openBox.getAttribute("data-rate-key")] = true;
      }
      return true;
    }
    if (a === "saveDraft") {
      var key = d.key;
      UG.state.P.drafts[s.e + ":" + key] = (UG.$("#cm").value || "").slice(0, 500);
      UG.save();
      UG.toast("Чернетку збережено");
      return true;
    }
    if (a === "sub") {
      var n = UG.V.st[d.k + d.o];
      if (!n) {
        if (UG.$("#msg")) UG.$("#msg").textContent = "Оберіть оцінку від 1 до 5.";
        return true;
      }
      var as = UG.$("#asp") ? UG.$("#asp").value : "";
      var x = (UG.$("#cm").value || "").trim().slice(0, 500);
      var res = UG.submitReview(d.k, d.o, d.u, n, as, x, UG.V.tags || []);
      if (res.err) {
        if (UG.$("#msg")) UG.$("#msg").textContent = res.err;
        return true;
      }
      UG.V.st[d.k + d.o] = 0;
      UG.V.tags = [];
      UG.toast("Оцінку надіслано");
      return true;
    }
    if (a === "useful") {
      if (!s) {
        UG.toast("Увійдіть, щоб відмітити корисний відгук");
        return true;
      }
      if (s.r === "uni" || s.r === "moderator" || s.r === "admin") return true;
      var rev = UG.state.R.filter(function (x) {
        return x.i === +d.i;
      })[0];
      if (!rev || rev.k === "u") return true;
      if (rev.by === s.e) {
        UG.toast("Не можна голосувати за власний відгук");
        return true;
      }
      rev.usefulBy = rev.usefulBy || [];
      if (rev.usefulBy.indexOf(s.e) > -1) {
        UG.toast("Ви вже відмітили цей відгук");
        return true;
      }
      rev.usefulBy.push(s.e);
      rev.useful = (rev.useful || 0) + 1;
      UG.save();
      return true;
    }
    if (a === "report") {
      var reason = prompt(
        "Причина скарги: образа / персональні дані / фейк / не по темі",
        "не по темі"
      );
      if (!reason) return true;
      UG.state.P.reports.push({
        id: "rp" + Date.now(),
        reviewId: +d.i,
        by: s.e,
        reason: reason,
        status: "pending"
      });
      UG.state.P.queue.push({
        id: "qrep" + Date.now(),
        type: "report",
        reason: reason,
        reviewId: +d.i,
        by: s.e,
        status: "pending"
      });
      UG.pushNotif(s.e, "Скаргу прийнято: " + reason, "mod");
      UG.save();
      UG.toast("Скаргу надіслано");
      return true;
    }
    if (a === "editMine") {
      var item = UG.state.R.filter(function (x) {
        return x.i === +d.i && x.by === s.e;
      })[0];
      if (!item) return true;
      var nx = prompt("Новий текст відгуку", item.x || "");
      if (nx == null) return true;
      var mod = UG.moderateText(nx);
      if (!mod.ok) {
        UG.toast(mod.reason);
        return true;
      }
      item.x = nx.slice(0, 500);
      item.edited = true;
      UG.save();
      return true;
    }
    if (a === "delMine") {
      UG.state.R = UG.state.R.filter(function (x) {
        return !(x.i === +d.i && x.by === s.e);
      });
      UG.save();
      UG.toast("Відгук видалено");
      return true;
    }
    if (a === "rwsearch") {
      UG.V.rw = UG.$("#rw").value;
      return true;
    }
    return false;
  };
})(window.UG);
