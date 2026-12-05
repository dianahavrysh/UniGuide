window.UG = window.UG || {};

(function (UG) {
  UG.comparePg = function () {
    var mode = UG.V.compareMode || "unis";
    var modes = [
      ["unis", "Університети"],
      ["subjects", "Предмети"],
      ["teachers", "Викладачі"],
      ["dorms", "Гуртожитки"]
    ];
    var h =
      "<h1>Порівняння</h1><div class=\"row\" style=\"justify-content:space-between;align-items:center\"><div class=\"ch\" style=\"margin:0\">" +
      modes
        .map(function (m) {
          return (
            '<button class="chip" aria-pressed="' +
            (mode === m[0]) +
            '" data-set="compareMode" data-v="' +
            m[0] +
            '">' +
            m[1] +
            "</button>"
          );
        })
        .join("") +
      '</div><button class="btn ghost sm" data-act="clearCompare">Очистити</button></div>';

    if (mode === "unis") h += UG.compareUnis();
    else if (mode === "subjects") h += UG.compareEntities("subjects", "s");
    else if (mode === "teachers") h += UG.compareEntities("teachers", "t");
    else h += UG.compareDorms();

    h +=
      '<div class="card"><h3>Поділитися</h3><p class="mut">Посилання (після входу): ' +
      UG.E(UG.compareShareUrl()) +
      '</p><button class="btn ghost sm" data-act="shareCompare">Копіювати</button>' +
      '<label for="parentNote">Реакція батьків (демо сімейного рішення)</label>' +
      '<input id="parentNote" type="text" placeholder="обговоримо" value="' +
      UG.E(UG.state.P.parentNotes.compare || "") +
      '">' +
      '<button class="btn ghost sm" data-act="saveParentNote">Зберегти реакцію</button>' +
      (UG.state.P.parentNotes.compare
        ? '<p class="mut">Збережено: ' + UG.E(UG.state.P.parentNotes.compare) + "</p>"
        : "") +
      "</div>";
    return h;
  };

  UG.pickCompareMode = function () {
    var c = UG.compareState();
    var order = ["unis", "subjects", "teachers", "dorms"];
    var cur = UG.V.compareMode || "unis";
    if ((c[cur] || []).length >= 2) return cur;
    for (var i = 0; i < order.length; i++) {
      if ((c[order[i]] || []).length >= 2) return order[i];
    }
    for (var j = 0; j < order.length; j++) {
      if ((c[order[j]] || []).length > 0) return order[j];
    }
    return "unis";
  };

  UG.entityReviews = function (k, id, aspect) {
    return UG.trustedReviews(UG.state.R).filter(function (x) {
      return x.k === k && x.o === id && (!aspect || x.a === aspect);
    });
  };

  UG.compareTableWrap = function (table, note) {
    return (
      '<div class="card table-wrap">' +
      table +
      "</div>" +
      (note ? '<p class="mut">' + note + "</p>" : "")
    );
  };

  UG.compareUnis = function () {
    var ids = UG.compareState().unis || [];
    if (ids.length < 2)
      return (
        '<p class="mut">Оберіть від 2 до 4 університетів кнопкою «Порівняти» на картках або сторінках.</p>' +
        UG.U.map(UG.ucard).join("")
      );

    var rows = [
      {
        n: "Вартість",
        aspect: "cost",
        vals: ids.map(function (id) {
          return UG.un(id).p;
        }),
        better: "min",
        fmt: function (v) {
          return v.toLocaleString("uk-UA") + " грн";
        }
      },
      {
        n: "Загальна оцінка",
        aspect: "gen",
        vals: ids.map(function (id) {
          return UG.avg(UG.ur(id));
        }),
        better: "max",
        fmt: UG.f1
      },
      {
        n: "Навчання",
        aspect: "teach",
        vals: ids.map(function (id) {
          return UG.avg(UG.ur(id, "teach"));
        }),
        better: "max",
        fmt: UG.f1
      },
      {
        n: "Гуртожиток",
        aspect: "dorm",
        vals: ids.map(function (id) {
          return UG.avg(UG.ur(id, "dorm"));
        }),
        better: "max",
        fmt: UG.f1
      },
      {
        n: "Організація",
        aspect: "admin",
        vals: ids.map(function (id) {
          return UG.avg(UG.ur(id, "admin"));
        }),
        better: "max",
        fmt: UG.f1
      },
      {
        n: "Кількість відгуків",
        aspect: "gen",
        vals: ids.map(function (id) {
          return UG.ur(id).length;
        }),
        better: "max",
        fmt: String
      },
      {
        n: "Останній відгук",
        aspect: "gen",
        vals: ids.map(function (id) {
          return UG.last(UG.ur(id));
        }),
        better: "max",
        fmt: UG.fd
      },
      {
        n: "Гуртожиток є",
        aspect: "dorm",
        vals: ids.map(function (id) {
          return UG.un(id).dorm ? 1 : 0;
        }),
        better: "max",
        fmt: function (v) {
          return v ? "так" : "ні";
        }
      }
    ];

    var prios = UG.V.prios || { cost: 1, teach: 1, dorm: 1, admin: 1 };
    var weighted = ids.map(function (id) {
      var u = UG.un(id);
      if (!UG.ok(id)) return null;
      var costScore = Math.max(1, Math.min(5, 5 - (u.p - 25000) / 5000));
      return (
        (prios.cost * costScore +
          prios.teach * UG.avg(UG.ur(id, "teach")) +
          prios.dorm * UG.avg(UG.ur(id, "dorm")) +
          prios.admin * UG.avg(UG.ur(id, "admin"))) /
        (prios.cost + prios.teach + prios.dorm + prios.admin)
      );
    });

    var table =
      '<table class="compare-table"><thead><tr><th>Критерій</th>' +
      ids
        .map(function (id) {
          return (
            "<th>" +
            UG.E(UG.un(id).n) +
            (!UG.ok(id) ? '<br><span class="tag warn">мало відгуків</span>' : "") +
            "</th>"
          );
        })
        .join("") +
      "</tr></thead><tbody>" +
      rows
        .map(function (row) {
          var best =
            row.better === "max"
              ? Math.max.apply(
                  null,
                  row.vals.filter(function (v) {
                    return typeof v === "number";
                  })
                )
              : Math.min.apply(
                  null,
                  row.vals.filter(function (v) {
                    return typeof v === "number";
                  })
                );
          return (
            "<tr><td>" +
            row.n +
            "</td>" +
            row.vals
              .map(function (v, i) {
                var isBest =
                  typeof v === "number" && v === best && UG.ok(ids[i]);
                return (
                  '<td class="' +
                  (isBest ? "best" : "") +
                  '" data-act="evidence" data-u="' +
                  ids[i] +
                  '" data-aspect="' +
                  (row.aspect || "gen") +
                  '">' +
                  row.fmt(v) +
                  "</td>"
                );
              })
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      "<tr><td><b>Зважений бал (мої пріоритети)</b></td>" +
      weighted
        .map(function (v) {
          return (
            "<td>" +
            (v == null
              ? '<span class="mut">висновок не робимо</span>'
              : UG.f1(v)) +
            "</td>"
          );
        })
        .join("") +
      "</tr></tbody></table>";

    return (
      '<div class="card"><h3>Мої пріоритети</h3>' +
      ["cost", "teach", "dorm", "admin"]
        .map(function (k) {
          var val = prios[k] != null ? prios[k] : 1;
          return (
            '<div class="slider-row"><span class="slider-label">' +
            (UG.AN[k] || k) +
            '</span><input type="range" min="0" max="5" step="1" value="' +
            val +
            '" data-cs="prio_' +
            k +
            '" aria-label="' +
            (UG.AN[k] || k) +
            '"><span class="slider-val">' +
            val +
            "</span></div>"
          );
        })
        .join("") +
      (!(UG.state.P.sess && UG.hasPlus(UG.state.P.sess.e))
        ? '<p class="mut">Повзунки пріоритетів у Plus зручніші без ліміту помічника — <button class="btn ghost sm" data-go="profile">Plus</button></p>'
        : "") +
      "</div>" +
      UG.compareTableWrap(
        table,
        "Найкраще значення підсвічено. Клацніть клітинку — відкриються відгуки-підстави за цим критерієм."
      )
    );
  };

  UG.compareEntities = function (bag, k) {
    var ids = UG.compareState()[bag] || [];
    if (ids.length < 2)
      return (
        '<div class="card"><p class="mut">Додайте 2+ елементи кнопкою «Порівняти» у списку або на їхніх сторінках.</p></div>'
      );

    var aspects = k === "s" ? UG.SUBJECT_ASPECTS : UG.TEACHER_ASPECTS;
    var labels = k === "s" ? UG.SAN : UG.TAN;
    var title = k === "s" ? "предметів" : "викладачів";

    var rows = [
      {
        n: "Загальна оцінка",
        aspect: null,
        vals: ids.map(function (id) {
          return UG.avg(UG.entityReviews(k, id));
        })
      }
    ].concat(
      aspects.map(function (a) {
        return {
          n: labels[a],
          aspect: a,
          vals: ids.map(function (id) {
            return UG.avg(UG.entityReviews(k, id, a));
          })
        };
      })
    );
    rows.push({
      n: "Кількість оцінок",
      aspect: null,
      vals: ids.map(function (id) {
        return UG.entityReviews(k, id).length;
      }),
      fmt: String,
      better: "max"
    });

    var table =
      '<table class="compare-table"><thead><tr><th>Критерій</th>' +
      ids
        .map(function (id) {
          var o = k === "s" ? UG.sb(id) : UG.tr(id);
          var n = UG.entityReviews(k, id).length;
          return (
            "<th>" +
            UG.E((o && o.n) || id) +
            (n < 5 ? '<br><span class="tag warn">&lt;5 відгуків</span>' : "") +
            "</th>"
          );
        })
        .join("") +
      "</tr></thead><tbody>" +
      rows
        .map(function (row) {
          var nums = row.vals.filter(function (v) {
            return typeof v === "number" && !isNaN(v);
          });
          var best = nums.length ? Math.max.apply(null, nums) : null;
          return (
            "<tr><td>" +
            row.n +
            "</td>" +
            row.vals
              .map(function (v) {
                var isBest =
                  best != null && typeof v === "number" && v === best && nums.length > 1;
                var text =
                  row.fmt
                    ? row.fmt(v)
                    : typeof v === "number"
                      ? UG.f1(v)
                      : "—";
                return '<td class="' + (isBest ? "best" : "") + '">' + text + "</td>";
              })
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table>";

    return UG.compareTableWrap(
      table,
      "Порівняння " + title + " за критеріями оцінок. Найкраще значення підсвічено."
    );
  };

  UG.compareDorms = function () {
    var ids = UG.compareState().dorms || [];
    if (ids.length < 2)
      return (
        '<div class="card"><p class="mut">Додайте гуртожитки до порівняння зі сторінок гуртожитків або зі списку «Обране».</p></div>'
      );

    var rows = UG.DORM_CRITERIA.map(function (c) {
      return {
        n: UG.DCN[c],
        vals: ids.map(function (id) {
          return UG.avg(
            UG.trustedReviews(UG.state.R).filter(function (x) {
              return x.k === "d" && x.o === id && x.a === c;
            })
          );
        })
      };
    });
    rows.unshift({
      n: "Загальна оцінка",
      vals: ids.map(function (id) {
        return UG.avg(
          UG.trustedReviews(UG.state.R).filter(function (x) {
            return x.k === "d" && x.o === id;
          })
        );
      })
    });
    rows.push({
      n: "Кількість оцінок",
      vals: ids.map(function (id) {
        return UG.trustedReviews(UG.state.R).filter(function (x) {
          return x.k === "d" && x.o === id;
        }).length;
      }),
      fmt: String
    });

    var table =
      '<table class="compare-table"><thead><tr><th>Критерій</th>' +
      ids
        .map(function (id) {
          var d = UG.dorm(id);
          return "<th>" + UG.E((d && d.n) || id) + "</th>";
        })
        .join("") +
      "</tr></thead><tbody>" +
      rows
        .map(function (row) {
          var nums = row.vals.filter(function (v) {
            return typeof v === "number" && !isNaN(v);
          });
          var best = nums.length ? Math.max.apply(null, nums) : null;
          return (
            "<tr><td>" +
            row.n +
            "</td>" +
            row.vals
              .map(function (v) {
                var isBest =
                  best != null && typeof v === "number" && v === best && nums.length > 1;
                var text = row.fmt
                  ? row.fmt(v)
                  : typeof v === "number"
                    ? UG.f1(v)
                    : "—";
                return '<td class="' + (isBest ? "best" : "") + '">' + text + "</td>";
              })
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table>";

    return UG.compareTableWrap(
      table,
      "Порівняння гуртожитків за критеріями. Найкраще значення підсвічено."
    );
  };
})(window.UG);
