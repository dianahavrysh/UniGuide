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

  UG.isSubjectQuery = function (q) {
    var t = (q || "").toLowerCase();
    if (/університет|заклад|гуртожит|деканат|вартість навчання|викладач/.test(t))
      return false;
    return /вибірковий|вибірков|предмет|курс/.test(t);
  };

  UG.isTeacherQuery = function (q) {
    var t = (q || "").toLowerCase();
    if (/гуртожит|деканат|вартість навчання|вибірковий|предмет/.test(t))
      return false;
    return /викладач/.test(t);
  };

  UG.askElectives = function (q, sess) {
    var t = (q || "").toLowerCase();
    var wantEasy = /легш|навантаж|нескладн/.test(t);
    var wantUseful = /корисн|практик/.test(t) || !wantEasy;
    var pool = UG.state.SB.filter(function (x) {
      if (x.archived || x.type !== "elective") return false;
      if (sess && sess.r === "student" && sess.u) return x.u === sess.u;
      return true;
    });
    var scored = pool
      .map(function (x) {
        var L = UG.trustedReviews(UG.state.R).filter(function (r) {
          return r.k === "s" && r.o === x.id;
        });
        var load = L.filter(function (r) {
          return r.a === "load";
        });
        var use = L.filter(function (r) {
          return r.a === "usefulness";
        });
        var all = L;
        var loadAvg = UG.avg(load.length ? load : all);
        var useAvg = UG.avg(use.length ? use : all);
        var score;
        if (wantEasy && wantUseful) score = (loadAvg + useAvg) / 2;
        else if (wantEasy) score = loadAvg;
        else score = useAvg;
        return {
          x: x,
          L: L,
          loadAvg: loadAvg,
          useAvg: useAvg,
          score: score,
          uni: UG.U.filter(function (u) {
            return u.id === x.u;
          })[0]
        };
      })
      .filter(function (row) {
        return row.L.length > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score || b.L.length - a.L.length;
      });

    var scopeNote =
      sess && sess.r === "student" && sess.u
        ? "вибіркові вашого університету"
        : "вибіркові курси з відгуками";
    var aspects = [];
    if (wantEasy) aspects.push("навантаження (вище = легше за відгуками)");
    if (wantUseful) aspects.push("корисність");
    var h =
      '<p class="mut">Враховано: ' +
      aspects.join(", ") +
      " · " +
      scopeNote +
      '. <button class="btn ghost sm" data-act="howCalc">Як це розраховано</button></p>';
    if (!scored.length) {
      return (
        h +
        '<p class="mut">Немає вибіркових курсів із відгуками' +
        (sess && sess.r === "student"
          ? " для вашого університету. Увійдіть як студент іншого закладу або перегляньте каталог."
          : ".") +
        "</p>"
      );
    }
    h += scored
      .slice(0, 5)
      .map(function (row, i) {
        var uniName = row.uni ? row.uni.n : row.x.u;
        return (
          '<div class="card"><h3>' +
          (i + 1) +
          '. <a href="#subj-' +
          row.x.id +
          '">' +
          UG.E(row.x.n) +
          "</a> · " +
          UG.f1(row.score) +
          " з 5</h3>" +
          '<p class="mut">' +
          UG.E(uniName) +
          " · навантаження " +
          UG.f1(row.loadAvg) +
          " · корисність " +
          UG.f1(row.useAvg) +
          " · " +
          row.L.length +
          " відгуків</p>" +
          '<button class="btn ghost sm" data-act="flagAssist">Це неточно</button></div>'
        );
      })
      .join("");
    return (
      h +
      '<p class="mut">Це зведення відгуків про предмети, а не офіційний рейтинг курсів.</p>'
    );
  };

  UG.askTeachers = function (q, sess) {
    var unis = UG.U.filter(function (u) {
      if (sess && sess.r === "student" && sess.u) return u.id === sess.u;
      return true;
    });
    var rows = unis
      .map(function (u) {
        var teachers = UG.state.T.filter(function (t) {
          return t.u === u.id;
        })
          .map(function (t) {
            var L = UG.trustedReviews(UG.state.R).filter(function (r) {
              return r.k === "t" && r.o === t.id;
            });
            return { t: t, L: L, score: UG.avg(L) };
          })
          .filter(function (row) {
            return row.L.length > 0;
          });
        if (!teachers.length) return null;
        teachers.sort(function (a, b) {
          return b.score - a.score || b.L.length - a.L.length;
        });
        var best = teachers[0];
        var worst = teachers[teachers.length - 1];
        var avg =
          teachers.reduce(function (s, row) {
            return s + row.score;
          }, 0) / teachers.length;
        var reviews = teachers.reduce(function (s, row) {
          return s + row.L.length;
        }, 0);
        return {
          u: u,
          avg: avg,
          best: best,
          worst: worst,
          count: teachers.length,
          reviews: reviews
        };
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return b.avg - a.avg;
      });

    var h =
      '<p class="mut">Враховано: середній бал викладачів університету, найвищий і найнижчий. <button class="btn ghost sm" data-act="howCalc">Як це розраховано</button></p>';
    if (!rows.length) {
      return h + '<p class="mut">Немає викладачів із відгуками.</p>';
    }
    h += rows
      .map(function (row, i) {
        return (
          '<div class="card"><h3>' +
          (i + 1) +
          '. <a href="#uni-' +
          row.u.id +
          '">' +
          UG.E(row.u.n) +
          "</a></h3>" +
          "<p>Середній бал викладачів: <b>" +
          UG.f1(row.avg) +
          "</b> з 5 · " +
          row.count +
          " викладачів · " +
          row.reviews +
          " відгуків</p>" +
          '<p class="mut">Найвищий: <a href="#teach-' +
          row.best.t.id +
          '">' +
          UG.E(row.best.t.n) +
          "</a> · " +
          UG.f1(row.best.score) +
          "</p>" +
          '<p class="mut">Найнижчий: <a href="#teach-' +
          row.worst.t.id +
          '">' +
          UG.E(row.worst.t.n) +
          "</a> · " +
          UG.f1(row.worst.score) +
          "</p>" +
          '<button class="btn ghost sm" data-act="flagAssist">Це неточно</button></div>'
        );
      })
      .join("");
    return (
      h +
      '<p class="mut">Це зведення відгуків про викладачів за університетами.</p>'
    );
  };

  UG.ask = function (q) {
    var t = q.toLowerCase();
    if (UG.isTeacherQuery(t)) return UG.askTeachers(q, UG.state.P.sess);
    if (UG.isSubjectQuery(t)) return UG.askElectives(q, UG.state.P.sess);

    var w = [];
    var c = null;
    if (/ціна|дешев|вартість|бюджет|гроші|коштує/.test(t)) w.push("cost");
    if (/навчан|якість|практик|викладан/.test(t)) w.push("teach");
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
        "Кращі викладачі",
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
        '<div class="card"><h3>Як це розраховано</h3><p>Для університетів — середнє з довірених відгуків за темами; заклади з &lt;10 відгуків не ранжуємо. Для викладачів — середній бал усіх викладачів ЗВО, плюс імена з найвищим і найнижчим рейтингом. Для вибіркових — навантаження та корисність. Тариф університету не впливає.</p></div>';
    return h + (UG.V.ans ? '<div id="ans">' + UG.V.ans + "</div>" : "");
  };

  UG.handleAssistAct = function (a, d) {
    var s = UG.state.P.sess;
    if (a === "ask" || a === "ask2") {
      var q = a === "ask" ? d.v : (UG.$("#aq").value || "").trim();
      var c = UG.state.P.uses[s.e] || 0;
      if (!q) return true;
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
