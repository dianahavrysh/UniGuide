window.UG = window.UG || {};

(function (UG) {
  UG.K = {
    gen: function (u) {
      return UG.avg(UG.ur(u.id));
    },
    teach: function (u) {
      return UG.avg(UG.ur(u.id, "teach"));
    },
    teachers: function (u) {
      return UG.avg(
        UG.trustedReviews(UG.state.R).filter(function (x) {
          return x.k === "t" && x.u === u.id;
        })
      );
    },
    dorm: function (u) {
      if (!u.dorm) return null;
      return UG.avg(UG.ur(u.id, "dorm"));
    },
    admin: function (u) {
      return UG.avg(UG.ur(u.id, "admin"));
    },
    cost: function (u) {
      return -u.p;
    }
  };

  UG.ucard = function (u) {
    var few = !UG.ok(u.id);
    var saved =
      UG.state.P.sess &&
      UG.state.P.saved[UG.state.P.sess.e] &&
      (UG.state.P.saved[UG.state.P.sess.e].unis || []).indexOf(u.id) > -1;
    var inCmp = (UG.compareState().unis || []).indexOf(u.id) > -1;
    return (
      '<div class="uc"><button class="uc" style="box-shadow:none;margin:0;border:0;padding:0" data-go="uni-' +
      u.id +
      '"><h3>' +
      UG.E(u.n) +
      ' <span class="mut">· ' +
      UG.E(u.c) +
      " · " +
      u.p.toLocaleString("uk-UA") +
      " грн/рік</span>" +
      (UG.state.P.extended[u.id] ? ' <span class="tag">розширений профіль</span>' : "") +
      "</h3><div class=\"mx\"><span>Загальна <b>" +
      UG.f1(UG.K.gen(u)) +
      "</b></span><span>Навчання <b>" +
      UG.f1(UG.K.teach(u)) +
      "</b></span><span>Викладачі <b>" +
      UG.f1(UG.K.teachers(u)) +
      "</b></span><span>Гуртожиток <b>" +
      (u.dorm ? UG.f1(UG.K.dorm(u)) : "немає") +
      "</b></span><span>Організація <b>" +
      UG.f1(UG.K.admin(u)) +
      "</b></span>" +
      (few
        ? '<span class="mut">мало відгуків (' + UG.ur(u.id).length + " з 10)</span>"
        : "") +
      '</div></button><div class="row" style="margin-top:8px">' +
      '<button class="btn ghost sm" data-act="toggleSave" data-k="unis" data-v="' +
      u.id +
      '">' +
      (saved ? "В обраному" : "Зберегти") +
      "</button>" +
      '<button class="btn ghost sm" data-act="toggleCompare" data-v="' +
      u.id +
      '">' +
      (inCmp ? "У порівнянні" : "Порівняти") +
      "</button></div></div>"
    );
  };

  UG.newsHtml = function (l, grp) {
    l = l.slice().sort(function (a, b) {
      return b.d.localeCompare(a.d);
    });
    if (!l.length) return '<p class="mut">Новин за цією темою поки немає.</p>';
    var one = function (n) {
      return (
        '<div class="card">' +
        (n.pinned ? '<span class="tag">закріплено</span>' : "") +
        '<span class="tag">' +
        UG.E(n.t) +
        '</span><span class="mut">' +
        (grp ? "" : UG.un(n.u).n + " · ") +
        UG.fd(n.d) +
        "</span><h3>" +
        UG.E(n.h) +
        "</h3>" +
        (n.body ? "<p>" + UG.E(n.body) + "</p>" : "") +
        "</div>"
      );
    };
    if (!grp) return l.map(one).join("");
    return UG.TP.map(function (t) {
      var m = l.filter(function (n) {
        return n.t === t;
      });
      return m.length ? "<h3>" + t + "</h3>" + m.map(one).join("") : "";
    }).join("");
  };

  UG.home = function () {
    var s = UG.state.P.sess;
    if (s.r === "student") {
      var u = UG.un(s.u);
      return (
        "<h1>Новини: " +
        UG.E(u.n) +
        '</h1><p class="mut">Тут лише новини вашого університету.</p>' +
        '<button class="btn" data-go="uni-' +
        u.id +
        '">Мій університет</button>' +
        '<button class="btn ghost" data-go="tops">Топи</button>' +
        '<button class="btn ghost" data-go="my-reviews">Мій внесок</button>' +
        UG.chips(UG.TP, UG.V.nt, "nt") +
        UG.newsHtml(
          UG.state.N.filter(function (n) {
            return (
              n.u === u.id &&
              !n.draft &&
              (!UG.V.nt || UG.V.nt === "Усі" || n.t === UG.V.nt)
            );
          }),
          UG.V.nt === "Усі" || !UG.V.nt
        )
      );
    }

    var viewed = (UG.state.P.saved[s.e] && UG.state.P.saved[s.e].viewed) || [];
    var subs = UG.state.P.subs[s.e] || { unis: [], topics: [] };
    var feed = UG.state.N.filter(function (n) {
      if (n.draft) return false;
      if (subs.unis && subs.unis.length && subs.unis.indexOf(n.u) === -1) return false;
      if (subs.topics && subs.topics.length && subs.topics.indexOf(n.t) === -1) return false;
      return true;
    });

    return (
      "<h1>Знайдіть університет за досвідом студентів</h1>" +
      '<button class="btn big" data-go="search">Шукати університет</button>' +
      '<button class="btn big ghost" data-go="assist">Шукати з помічником</button>' +
      (viewed.length
        ? "<h2>Ви дивилися</h2>" +
          viewed
            .slice(0, 4)
            .map(function (id) {
              return UG.ucard(UG.un(id));
            })
            .join("")
        : "") +
      "<h2>Новини університетів</h2>" +
      '<p class="mut">Підписки на заклади: ' +
      ((subs.unis || []).map(function (id) {
        return UG.un(id).n;
      }).join(", ") || "усі") +
      "</p>" +
      '<div class="card"><h3>Теми підписки</h3><div class="ch">' +
      UG.TP.map(function (t) {
        var on = (subs.topics || []).indexOf(t) > -1;
        return (
          '<button class="chip" aria-pressed="' +
          on +
          '" data-act="toggleTopicSub" data-v="' +
          UG.E(t) +
          '">' +
          UG.E(t) +
          (on ? " ✓" : "") +
          "</button>"
        );
      }).join("") +
      "</div><p class=\"mut\">Обрані теми фільтрують стрічку разом із підписками на ЗВО.</p></div>" +
      UG.newsHtml(feed, false)
    );
  };

  UG.tops = function () {
    var so = UG.V.so || "gen";
    var mx = +UG.V.mx || 45000;
    var ci = UG.V.ci || "Усі";
    var sp = UG.V.sp || "Усі";
    var l = UG.U.filter(function (u) {
      if (u.p > mx) return false;
      if (ci !== "Усі" && u.c !== ci) return false;
      if (sp !== "Усі" && u.specs.indexOf(sp) === -1) return false;
      if ((UG.V.dormOnly || so === "dorm") && !u.dorm) return false;
      return true;
    }).sort(function (a, b) {
      return UG.ok(b.id) - UG.ok(a.id) || UG.K[so](b) - UG.K[so](a);
    });
    return (
      "<h1>Топи університетів</h1><div class=\"filters card\">" +
      UG.sel(
        "so",
        "Сортування",
        [
          ["gen", "Загальна оцінка"],
          ["teach", "Оцінка навчання"],
          ["teachers", "Оцінка викладачів"],
          ["dorm", "Оцінка гуртожитків"],
          ["admin", "Організація"],
          ["cost", "Вартість: дешевші"]
        ],
        so
      ) +
      UG.sel(
        "ci",
        "Місто",
        [["Усі", "Усі міста"]].concat(
          UG.U.map(function (u) {
            return [u.c, u.c];
          })
        ),
        ci
      ) +
      UG.sel(
        "sp",
        "Спеціальність",
        [["Усі", "Усі спеціальності"]].concat(
          UG.SPECIALTIES.map(function (x) {
            return [x, x];
          })
        ),
        sp
      ) +
      '<div class="field field-range"><span class="field-label">Вартість до ' +
      mx.toLocaleString("uk-UA") +
      ' грн</span><input type="range" min="25000" max="45000" step="1000" value="' +
      mx +
      '" data-cs="mx"></div>' +
      '<label class="check"><input type="checkbox" data-cs="dormOnly"' +
      (UG.V.dormOnly ? " checked" : "") +
      "> Є гуртожиток</label></div>" +
      (l.length ? l.map(UG.ucard).join("") : '<p class="mut">За цими фільтрами університетів немає.</p>') +
      '<p class="mut">Заклади з менш ніж 10 відгуків — в кінці. Тариф не впливає на порядок. Фільтри зберігаються між сесіями.</p>'
    );
  };

  UG.searchPg = function () {
    var q = (UG.V.q || "").toLowerCase();
    var l = UG.U.filter(function (u) {
      if (!q) return true;
      return (u.n + u.c + u.d + u.specs.join(" ")).toLowerCase().indexOf(q) > -1;
    });
    var suggestions = q
      ? UG.U.filter(function (u) {
          return u.n.toLowerCase().indexOf(q) > -1 || u.c.toLowerCase().indexOf(q) > -1;
        }).slice(0, 5)
      : [];
    return (
      "<h1>Пошук університету</h1><div class=\"row\"><div class=\"search-wrap\"><input type=\"search\" id=\"q\" placeholder=\"Назва, місто, спеціальність\" value=\"" +
      UG.E(UG.V.q || "") +
      '" data-enter="search" data-act-input="suggest" aria-label="Пошук" autocomplete="off">' +
      (suggestions.length
        ? '<div class="suggest">' +
          suggestions
            .map(function (u) {
              return (
                '<button type="button" data-go="uni-' +
                u.id +
                '">' +
                UG.E(u.n) +
                " · " +
                UG.E(u.c) +
                "</button>"
              );
            })
            .join("") +
          "</div>"
        : "") +
      '</div><button class="btn" data-act="search">Знайти</button></div>' +
      '<div style="margin-top:12px">' +
      (l.length ? l.map(UG.ucard).join("") : '<p class="mut">Нічого не знайдено. Спробуйте помічник.</p><button class="btn ghost" data-go="assist">До помічника</button>') +
      "</div>"
    );
  };

  UG.trackView = function (id) {
    var s = UG.state.P.sess;
    if (!s || s.r === "uni") return;
    if (!UG.state.P.saved[s.e]) UG.state.P.saved[s.e] = { unis: [], subjects: [], teachers: [], dorms: [], viewed: [] };
    var v = UG.state.P.saved[s.e].viewed;
    v = [id].concat(
      v.filter(function (x) {
        return x !== id;
      })
    );
    UG.state.P.saved[s.e].viewed = v.slice(0, 8);
    UG.save();
  };

  UG.uniPg = function (id) {
    var u = UG.un(id);
    if (!u) return "<p>Університет не знайдено.</p>";
    UG.trackView(id);
    var s = UG.state.P.sess;
    var tabs = [
      ["ov", "Огляд"],
      ["nw", "Новини"],
      ["rv", "Відгуки"],
      ["dm", "Гуртожитки"]
    ];
    if (s.r !== "applicant") tabs.push(["sb", "Предмети й викладачі"]);
    var t = UG.V.ut || "ov";
    var L = UG.state.R.filter(function (x) {
      return x.u === id;
    });
    var b = "";
    var themes = UG.themeClusters(L);

    if (t === "ov") {
      b =
        '<div class="card"><p>' +
        UG.E(UG.state.P.desc[id] || u.d) +
        '</p><p class="mut">' +
        UG.E(u.c) +
        " · " +
        u.p.toLocaleString("uk-UA") +
        " грн/рік · " +
        UG.ur(id).length +
        " відгуків" +
        (UG.ok(id) ? "" : " (потрібно 10 для висновків)") +
        (UG.state.P.extended[id] ? " · розширений профіль" : "") +
        "</p>" +
        UG.ASPECTS.filter(function (a) {
          return a !== "dorm" || u.dorm;
        })
          .map(function (a) {
            var l = UG.ur(id, a);
            return (
              '<div class="bar"><span>' +
              UG.AN[a] +
              '</span><i><u style="width:' +
              UG.avg(l) * 20 +
              '%"></u></i><span>' +
              UG.f1(UG.avg(l)) +
              " · " +
              l.length +
              " · " +
              UG.fd(UG.last(l)) +
              "</span></div>"
            );
          })
          .join("") +
        (u.dorm
          ? ""
          : '<p class="mut">Гуртожитку в каталозі немає.</p>') +
        "</div>" +
        (themes
          ? "<h2>Повторювані теми</h2><div class=\"card\">" + themes + "</div>"
          : "") +
        UG.rateBox("u", id, id) +
        '<div class="row"><button class="btn ghost" data-act="toggleCompare" data-v="' +
        id +
        '">Додати до порівняння</button>' +
        '<button class="btn ghost" data-act="toggleSave" data-k="unis" data-v="' +
        id +
        '">Зберегти</button>' +
        '<button class="btn ghost" data-act="toggleSub" data-v="' +
        id +
        '">Підписатися на новини</button></div>';
    }
    if (t === "nw") {
      b =
        UG.chips(UG.TP, UG.V.nt, "nt") +
        UG.newsHtml(
          UG.state.N.filter(function (n) {
            return (
              n.u === id &&
              !n.draft &&
              (!UG.V.nt || UG.V.nt === "Усі" || n.t === UG.V.nt)
            );
          }),
          !UG.V.nt || UG.V.nt === "Усі"
        );
    }
    if (t === "rv") {
      var ev = UG.V.evidence;
      var list = L;
      var evidenceBanner = "";
      if (ev && ev.u === id && ev.a) {
        list = L.filter(function (x) {
          return x.k === "u" && (!ev.a || ev.a === "gen" || x.a === ev.a);
        });
        evidenceBanner =
          '<div class="card"><span class="tag">підстави оцінки</span><p>Відгуки за критерієм «' +
          UG.E(UG.AN[ev.a] || ev.a) +
          '». <button class="btn ghost sm" data-act="clearEvidence">Показати всі</button></p></div>';
        UG.V.rs = "u";
      }
      b =
        evidenceBanner +
        UG.filterBar(true) +
        '<div class="card">' +
        UG.reviewList(list, UG.V.rs) +
        "</div>" +
        UG.rateBox("u", id, id);
    }
    if (t === "dm") {
      var dorms = UG.state.D.filter(function (x) {
        return x.u === id;
      });
      b = dorms.length
        ? dorms
            .map(function (d) {
              var stale = UG.dormNeedsReviews(d);
              return (
                '<button class="uc" data-go="dorm-' +
                d.id +
                '"><h3>' +
                UG.E(d.n) +
                "</h3><p class=\"mut\">" +
                UG.E(d.addr) +
                " · " +
                d.price +
                " грн/міс · оновлено " +
                UG.fd(d.updated) +
                "</p>" +
                (stale
                  ? '<span class="tag warn">Потребує нових відгуків</span>'
                  : "") +
                "</button>"
              );
            })
            .join("")
        : '<p class="mut">У закладу немає гуртожитків у каталозі.</p>';
    }
    if (t === "sb") {
      var q = (UG.V.sq || "").toLowerCase();
      var subjects = UG.state.SB.filter(function (x) {
        if (x.u !== id || x.archived) return false;
        if (UG.V.sbType === "required" && x.type !== "required") return false;
        if (UG.V.sbType === "elective" && x.type !== "elective") return false;
        if (UG.V.sbCourse !== "all" && String(x.course) !== String(UG.V.sbCourse))
          return false;
        if (
          UG.V.sbSemester !== "all" &&
          String(x.semester) !== String(UG.V.sbSemester)
        )
          return false;
        return (x.n + UG.tr(x.t).n).toLowerCase().indexOf(q) > -1;
      });
      var cmp = UG.compareState();
      b =
        '<div class="filters card"><div class="field field-grow"><span class="field-label">Пошук</span><input type="text" id="sq" placeholder="Предмет або викладач" value="' +
        UG.E(UG.V.sq || "") +
        '" data-enter="usq"></div><button class="btn" data-act="usq">Знайти</button>' +
        UG.sel(
          "sbType",
          "Тип",
          [
            ["all", "Усі"],
            ["required", "Обов’язкові"],
            ["elective", "Вибіркові"]
          ],
          UG.V.sbType || "all"
        ) +
        UG.sel(
          "sbCourse",
          "Курс",
          [
            ["all", "Усі курси"],
            ["1", "1"],
            ["2", "2"],
            ["3", "3"],
            ["4", "4"]
          ],
          UG.V.sbCourse || "all"
        ) +
        UG.sel(
          "sbSemester",
          "Семестр",
          [
            ["all", "Усі семестри"],
            ["1", "1"],
            ["2", "2"]
          ],
          UG.V.sbSemester || "all"
        ) +
        "</div><h2>Предмети</h2>" +
        (subjects
          .map(function (x) {
            var inS = (cmp.subjects || []).indexOf(x.id) > -1;
            return (
              '<div class="list-row"><button class="uc list-main" data-go="subj-' +
              x.id +
              '"><h3>' +
              UG.E(x.n) +
              '</h3><span class="mut">' +
              (x.type === "elective" ? "вибірковий" : "обов’язковий") +
              " · курс " +
              x.course +
              " · сем. " +
              x.semester +
              " · " +
              UG.E(UG.tr(x.t).n) +
              (x.teachers && x.teachers.length > 1
                ? " +" + (x.teachers.length - 1)
                : "") +
              " · </span>" +
              UG.st(
                UG.avg(
                  UG.trustedReviews(UG.state.R).filter(function (r) {
                    return r.k === "s" && r.o === x.id;
                  })
                )
              ) +
              '</button><button class="btn ghost sm list-cmp" data-act="toggleCompareItem" data-k="subjects" data-v="' +
              x.id +
              '">' +
              (inS ? "У порівнянні" : "Порівняти") +
              "</button></div>"
            );
          })
          .join("") || '<p class="mut">Предметів за запитом немає.</p>') +
        "<h2>Викладачі</h2>" +
        UG.state.T.filter(function (x) {
          return x.u === id && x.n.toLowerCase().indexOf(q) > -1;
        })
          .map(function (x) {
            var inT = (cmp.teachers || []).indexOf(x.id) > -1;
            return (
              '<div class="list-row"><button class="uc list-main" data-go="teach-' +
              x.id +
              '"><h3>' +
              UG.E(x.n) +
              "</h3>" +
              UG.st(
                UG.avg(
                  UG.trustedReviews(UG.state.R).filter(function (r) {
                    return r.k === "t" && r.o === x.id;
                  })
                )
              ) +
              '</button><button class="btn ghost sm list-cmp" data-act="toggleCompareItem" data-k="teachers" data-v="' +
              x.id +
              '">' +
              (inT ? "У порівнянні" : "Порівняти") +
              "</button></div>"
            );
          })
          .join("");
    }

    return (
      "<h1>" +
      UG.E(u.n) +
      '</h1><div class="ch">' +
      tabs
        .map(function (x) {
          return (
            '<button class="chip" aria-pressed="' +
            (t === x[0]) +
            '" data-set="ut" data-v="' +
            x[0] +
            '">' +
            x[1] +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      b
    );
  };

  UG.dormPg = function (id) {
    var d = UG.dorm(id);
    if (!d) return "<p>Не знайдено.</p>";
    var L = UG.state.R.filter(function (x) {
      return x.k === "d" && x.o === id;
    });
    var stale = UG.dormNeedsReviews(d);
    return (
      '<button class="btn ghost sm" data-go="uni-' +
      d.u +
      '">← ' +
      UG.E(UG.un(d.u).n) +
      "</button><h1>" +
      UG.E(d.n) +
      "</h1>" +
      (stale ? '<p><span class="tag warn">Потребує нових відгуків</span></p>' : "") +
      '<div class="card"><p>' +
      UG.E(d.cond) +
      '</p><p class="mut">' +
      UG.E(d.addr) +
      " · " +
      d.price +
      " грн/міс · оновлено " +
      UG.fd(d.updated) +
      "</p>" +
      UG.DORM_CRITERIA.map(function (c) {
        var l = UG.trustedReviews(L).filter(function (x) {
          return x.a === c;
        });
        return (
          '<div class="bar"><span>' +
          UG.DCN[c] +
          '</span><i><u style="width:' +
          UG.avg(l) * 20 +
          '%"></u></i><span>' +
          UG.f1(UG.avg(l)) +
          " · " +
          l.length +
          "</span></div>"
        );
      }).join("") +
      "</div>" +
      UG.rateBox("d", id, d.u) +
      UG.filterBar(false) +
      '<div class="card">' +
      UG.reviewList(L) +
      "</div>" +
      '<button class="btn ghost sm" data-act="toggleCompareItem" data-k="dorms" data-v="' +
      id +
      '">Порівняти гуртожиток</button> ' +
      '<button class="btn ghost sm" data-act="toggleSave" data-k="dorms" data-v="' +
      id +
      '">Зберегти</button>'
    );
  };

  UG.ent = function (k, id) {
    var o = k === "s" ? UG.sb(id) : UG.tr(id);
    if (!o) return "<p>Не знайдено.</p>";
    var L = UG.state.R.filter(function (x) {
      return x.k === k && x.o === id;
    });
    var extra =
      k === "s"
        ? ' · Викладач: <a href="#teach-' +
          o.t +
          '">' +
          UG.E(UG.tr(o.t).n) +
          "</a>" +
          (o.teachers && o.teachers.length > 1
            ? " · також: " +
              o.teachers
                .slice(1)
                .map(function (tid) {
                  return '<a href="#teach-' + tid + '">' + UG.E(UG.tr(tid).n) + "</a>";
                })
                .join(", ")
            : "")
        : "";
    var aspects = k === "s" ? UG.SUBJECT_ASPECTS : UG.TEACHER_ASPECTS;
    var labels = k === "s" ? UG.SAN : UG.TAN;
    var trusted = UG.trustedReviews(L);
    return (
      '<button class="btn ghost sm" data-go="uni-' +
      o.u +
      '">← ' +
      UG.E(UG.un(o.u).n) +
      "</button><h1>" +
      (k === "s" ? "Предмет: " : "Викладач: ") +
      UG.E(o.n) +
      "</h1><p>" +
      UG.st(UG.avg(trusted)) +
      " · " +
      trusted.length +
      " оцінок" +
      extra +
      "</p>" +
      '<div class="card">' +
      aspects
        .map(function (a) {
          var l = trusted.filter(function (x) {
            return x.a === a;
          });
          return (
            '<div class="bar"><span>' +
            labels[a] +
            '</span><i><u style="width:' +
            UG.avg(l) * 20 +
            '%"></u></i><span>' +
            UG.f1(UG.avg(l)) +
            " · " +
            l.length +
            "</span></div>"
          );
        })
        .join("") +
      "</div>" +
      (UG.themeClusters(L) ? '<div class="card">' + UG.themeClusters(L) + "</div>" : "") +
      UG.rateBox(k, id, o.u) +
      UG.filterBar(false) +
      '<div class="card">' +
      UG.reviewList(L) +
      "</div>" +
      '<button class="btn ghost sm" data-act="toggleCompareItem" data-k="' +
      (k === "s" ? "subjects" : "teachers") +
      '" data-v="' +
      id +
      '">Порівняти</button> ' +
      '<button class="btn ghost sm" data-act="toggleSave" data-k="' +
      (k === "s" ? "subjects" : "teachers") +
      '" data-v="' +
      id +
      '">Зберегти</button>'
    );
  };

  UG.savedPg = function () {
    var s = UG.state.P.sess;
    var bag = UG.state.P.saved[s.e] || {};
    return (
      "<h1>Обране</h1>" +
      "<h2>Університети</h2>" +
      ((bag.unis || [])
        .map(function (id) {
          return UG.ucard(UG.un(id));
        })
        .join("") || '<p class="mut">Порожньо.</p>') +
      "<h2>Предмети</h2>" +
      ((bag.subjects || [])
        .map(function (id) {
          var x = UG.sb(id);
          if (!x) return "";
          var inS = (UG.compareState().subjects || []).indexOf(id) > -1;
          return (
            '<div class="list-row"><button class="uc list-main" data-go="subj-' +
            id +
            '">' +
            UG.E(x.n) +
            '</button><button class="btn ghost sm list-cmp" data-act="toggleCompareItem" data-k="subjects" data-v="' +
            id +
            '">' +
            (inS ? "У порівнянні" : "Порівняти") +
            "</button></div>"
          );
        })
        .join("") || '<p class="mut">Порожньо.</p>') +
      "<h2>Викладачі</h2>" +
      ((bag.teachers || [])
        .map(function (id) {
          var x = UG.tr(id);
          if (!x) return "";
          var inT = (UG.compareState().teachers || []).indexOf(id) > -1;
          return (
            '<div class="list-row"><button class="uc list-main" data-go="teach-' +
            id +
            '">' +
            UG.E(x.n) +
            '</button><button class="btn ghost sm list-cmp" data-act="toggleCompareItem" data-k="teachers" data-v="' +
            id +
            '">' +
            (inT ? "У порівнянні" : "Порівняти") +
            "</button></div>"
          );
        })
        .join("") || '<p class="mut">Порожньо.</p>') +
      "<h2>Гуртожитки</h2>" +
      ((bag.dorms || [])
        .map(function (id) {
          var x = UG.dorm(id);
          if (!x) return "";
          var inD = (UG.compareState().dorms || []).indexOf(id) > -1;
          return (
            '<div class="list-row"><button class="uc list-main" data-go="dorm-' +
            id +
            '">' +
            UG.E(x.n) +
            '</button><button class="btn ghost sm list-cmp" data-act="toggleCompareItem" data-k="dorms" data-v="' +
            id +
            '">' +
            (inD ? "У порівнянні" : "Порівняти") +
            "</button></div>"
          );
        })
        .join("") || '<p class="mut">Порожньо.</p>') +
      (UG.hasPlus(s.e)
        ? '<div class="card"><h3>Іменовані підбірки Plus</h3><p class="mut">Демо: «Мій топ Києва», «Бюджет Львів».</p></div>'
        : "")
    );
  };

  UG.calendarPg = function () {
    var s = UG.state.P.sess;
    var mine = (s && UG.state.P.myEvents[s.e]) || [];
    var list = UG.state.EV.slice().sort(function (a, b) {
      return a.date.localeCompare(b.date);
    });
    return (
      "<h1>Календар вступної кампанії</h1>" +
      (mine.length
        ? "<h2>Мій календар</h2>" +
          mine
            .map(function (id) {
              var e = UG.state.EV.filter(function (x) {
                return x.id === id;
              })[0];
              if (!e) return "";
              return (
                '<div class="card"><span class="tag ok">у моєму</span><h3>' +
                UG.E(e.title) +
                '</h3><p class="mut">' +
                UG.E(UG.un(e.u).n) +
                " · " +
                e.date +
                '</p><button class="btn ghost sm" data-act="removeMyEvent" data-v="' +
                e.id +
                '">Прибрати</button></div>'
              );
            })
            .join("")
        : '<p class="mut">Мій календар порожній — додайте події нижче.</p>') +
      "<h2>Усі події</h2>" +
      list
        .map(function (e) {
          var saved = mine.indexOf(e.id) > -1;
          return (
            '<div class="card"><span class="tag">' +
            UG.E(e.type) +
            "</span><h3>" +
            UG.E(e.title) +
            '</h3><p class="mut">' +
            UG.E(UG.un(e.u).n) +
            " · " +
            e.date +
            "</p>" +
            (saved
              ? '<span class="tag ok">додано</span>'
              : '<button class="btn ghost sm" data-act="addMyEvent" data-v="' +
                e.id +
                '">Додати до свого</button>') +
            "</div>"
          );
        })
        .join("")
    );
  };

  UG.myReviewsPg = function () {
    var s = UG.state.P.sess;
    var mine = UG.state.R.filter(function (x) {
      return x.by === s.e;
    });
    return (
      "<h1>Мій внесок</h1><p><span class=\"tag ok\">верифікований студент</span> · відгуків: " +
      mine.length +
      "</p>" +
      (mine
        .map(function (x) {
          return (
            '<div class="card">' +
            UG.st(x.r) +
            " · " +
            UG.E(x.k) +
            " · " +
            UG.fd(x.d) +
            "<p>" +
            UG.E(x.x || "Без коментаря") +
            "</p></div>"
          );
        })
        .join("") || '<p class="mut">Ще немає.</p>')
    );
  };
})(window.UG);
