window.UG = window.UG || {};

(function (UG) {
  UG.KW = [
    ["практик", "Практика"],
    ["гуртожит|інтернет|кухн", "Гуртожиток"],
    ["контракт|стипенд|дорог", "Гроші"],
    ["деканат|довідк", "Деканат"],
    ["навантаж|теорі", "Навантаження"],
    ["розчарув|організ", "Організація"]
  ];

  UG.themeClusters = function (l) {
    var items = UG.KW.map(function (t) {
      var m = l.filter(function (x) {
        return x.x && new RegExp(t[0], "i").test(x.x);
      });
      return { n: t[1], c: m.length, d: UG.last(m), quotes: m.slice(0, 2) };
    })
      .filter(function (x) {
        return x.c >= 3;
      })
      .sort(function (a, b) {
        return b.c - a.c;
      })
      .slice(0, 5);
    if (!items.length) return "";
    return (
      "<h3>Теми у відгуках</h3>" +
      items
        .map(function (x) {
          return (
            "<p><b>" +
            x.n +
            "</b> — " +
            x.c +
            " згадок, останні " +
            UG.fd(x.d) +
            (x.quotes[0]
              ? '<br><span class="mut">«' + UG.E(x.quotes[0].x) + '»</span>'
              : "") +
            "</p>"
          );
        })
        .join("")
    );
  };

  UG.plusBox = function () {
    return (
      '<div class="card lock"><h3>UniGuide Plus — 79 грн/міс</h3><p>Необмежені запити до помічника та порівняння за пріоритетами.</p>' +
      '<button class="btn accent" data-act="buyPlus" data-v="month">Увімкнути Plus (демо)</button></div>'
    );
  };

  UG.ask = function (q) {
    var t = q.toLowerCase();
    var w = [];
    var c = null;
    if (/ціна|дешев|вартість|бюджет|гроші|коштує/.test(t)) w.push("cost");
    if (/викладач|навчан|якість|практик/.test(t)) w.push("teach");
    if (/гуртожит|житл/.test(t)) w.push("dorm");
    if (/деканат|організ|документ|довідк/.test(t)) w.push("admin");
    if (!w.length) w = ["gen"];
    UG.U.forEach(function (u) {
      if (t.indexOf(u.c.toLowerCase()) > -1) c = u.c;
    });
    var pool = UG.U.filter(function (u) {
      return !c || u.c === c;
    });
    var no = pool.filter(function (u) {
      return !UG.ok(u.id);
    });
    var yes = pool.filter(function (u) {
      return UG.ok(u.id);
    });
    var sc = function (u) {
      return (
        w.reduce(function (s, a) {
          return (
            s +
            (a === "cost"
              ? (UG.avg(UG.ur(u.id, "cost")) +
                  Math.max(1, Math.min(5, 5 - (u.p - 25000) / 5000))) /
                2
              : UG.avg(UG.ur(u.id, a)))
          );
        }, 0) / w.length
      );
    };
    yes.sort(function (a, b) {
      return sc(b) - sc(a);
    });

    if (!UG.V.clarify && w.length > 1) {
      UG.V.clarify = { q: q, w: w };
      return (
        '<div class="card"><h3>Уточнення</h3><p>Що важливіше?</p><div class="ch">' +
        w
          .map(function (a) {
            return (
              '<button class="chip" data-act="clarifyPick" data-v="' +
              a +
              '">' +
              UG.AN[a] +
              "</button>"
            );
          })
          .join("") +
        "</div></div>"
      );
    }
    if (UG.V.clarify && UG.V.clarifyPick) {
      w = [UG.V.clarifyPick];
      UG.V.clarify = null;
      UG.V.clarifyPick = null;
    }

    var h =
      '<p class="mut">Враховано: ' +
      w
        .map(function (a) {
          return UG.AN[a].toLowerCase();
        })
        .join(", ") +
      (c ? "; місто: " + c : "") +
      '. <button class="btn ghost sm" data-act="howCalc">Як це розраховано</button></p>';
    h +=
      yes
        .slice(0, 3)
        .map(function (u, i) {
          return (
            '<div class="card"><h3>' +
            (i + 1) +
            '. <a href="#uni-' +
            u.id +
            '">' +
            UG.E(u.n) +
            "</a> · " +
            UG.f1(sc(u)) +
            " з 5</h3>" +
            w
              .map(function (a) {
                var l = UG.ur(u.id, a);
                return (
                  '<p class="mut">' +
                  UG.AN[a] +
                  ": " +
                  UG.f1(UG.avg(l)) +
                  " · " +
                  l.length +
                  " відгуків · останній " +
                  UG.fd(UG.last(l)) +
                  (a === "cost"
                    ? " · " + u.p.toLocaleString("uk-UA") + " грн/рік"
                    : "") +
                  "</p>"
                );
              })
              .join("") +
            '<button class="btn ghost sm" data-act="flagAssist">Це неточно</button></div>'
          );
        })
        .join("") ||
      "<p>За цим запитом немає університетів із достатньою кількістю відгуків.</p>";
    return (
      h +
      no
        .map(function (u) {
          return (
            '<p class="mut">Не оцінюю «' +
            UG.E(u.n) +
            "»: лише " +
            UG.ur(u.id).length +
            " відгуків із 10 потрібних.</p>"
          );
        })
        .join("") +
      '<p class="mut">Це зведення відгуків, а не оцінка якості закладів.</p>'
    );
  };

  UG.assist = function () {
    var s = UG.state.P.sess;
    var u = UG.state.P.uses[s.e] || 0;
    var pl = UG.hasPlus(s.e);
    var h =
      "<h1>Помічник</h1><p>Опишіть, що важливо: вартість, викладання, гуртожиток, організація, місто.</p>" +
      '<div class="ch">' +
      [
        "Дешевий університет із добрим гуртожитком",
        "Найкраще викладання",
        "Де зручний деканат у Києві",
        "Який вибірковий курс легший, але корисний?"
      ]
        .map(function (x) {
          return (
            '<button class="chip" data-act="ask" data-v="' +
            UG.E(x) +
            '">' +
            UG.E(x) +
            "</button>"
          );
        })
        .join("") +
      '</div><div class="row"><input type="text" id="aq" placeholder="Наприклад: недорого й сильні викладачі" data-enter="ask2" aria-label="Запит">' +
      '<button class="btn" data-act="ask2">Запитати</button></div>' +
      '<p class="mut">' +
      (pl
        ? "Plus активний: запити без обмежень."
        : "Безкоштовно залишилось запитів: " + Math.max(0, 3 - u) + " з 3.") +
      "</p>";
    if (UG.V.lim) h += UG.plusBox();
    if (UG.V.how)
      h +=
        '<div class="card"><h3>Як це розраховано</h3><p>Середнє з відгуків із статусом «довірений» за обраними темами. Заклади з &lt;10 відгуків не ранжуємо. Тариф університету не впливає.</p></div>';
    return h + (UG.V.ans ? '<div id="ans">' + UG.V.ans + "</div>" : "");
  };

  UG.handleAssistAct = function (a, d) {
    var s = UG.state.P.sess;
    if (a === "ask" || a === "ask2") {
      var q = a === "ask" ? d.v : (UG.$("#aq").value || "").trim();
      var c = UG.state.P.uses[s.e] || 0;
      if (!q) return true;
      if (/вибірковий|легший/.test(q.toLowerCase()) && s.r === "student") {
        if (!UG.hasPlus(s.e) && c >= 3) {
          UG.V.lim = 1;
          UG.V.ans = "";
          return true;
        }
        UG.V.lim = 0;
        UG.state.P.uses[s.e] = c + 1;
        var electives = UG.state.SB.filter(function (x) {
          return x.u === s.u && x.type === "elective" && !x.archived;
        });
        UG.V.ans =
          "<h2>" +
          UG.E(q) +
          "</h2>" +
          electives
            .map(function (x) {
              var L = UG.trustedReviews(UG.state.R).filter(function (r) {
                return r.k === "s" && r.o === x.id;
              });
              return (
                '<div class="card"><h3><a href="#subj-' +
                x.id +
                '">' +
                UG.E(x.n) +
                "</a></h3><p>" +
                UG.st(UG.avg(L)) +
                " · " +
                L.length +
                " відгуків</p></div>"
              );
            })
            .join("") || '<p class="mut">Немає вибіркових із даними.</p>';
        UG.save();
        return true;
      }
      if (!UG.hasPlus(s.e) && c >= 3) {
        UG.V.lim = 1;
        UG.V.ans = "";
        return true;
      }
      UG.V.lim = 0;
      UG.V.clarify = null;
      UG.state.P.uses[s.e] = c + 1;
      UG.V.ans = "<h2>" + UG.E(q) + "</h2>" + UG.ask(q);
      UG.save();
      return true;
    }
    if (a === "clarifyPick") {
      UG.V.clarifyPick = d.v;
      var qq = UG.V.clarify && UG.V.clarify.q;
      UG.V.ans = "<h2>" + UG.E(qq) + "</h2>" + UG.ask(qq);
      return true;
    }
    if (a === "howCalc") {
      UG.V.how = !UG.V.how;
      return true;
    }
    if (a === "flagAssist") {
      UG.state.P.queue.push({
        id: "qa" + Date.now(),
        type: "assist",
        reason: "Користувач позначив висновок як неточний",
        by: s.e,
        status: "pending"
      });
      UG.toast("Дякуємо — запис у журналі відмов");
      UG.save();
      return true;
    }
    return false;
  };
})(window.UG);
