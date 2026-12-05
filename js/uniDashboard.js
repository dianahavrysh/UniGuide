window.UG = window.UG || {};

(function (UG) {
  UG.lock = function (t) {
    return (
      '<div class="card lock"><h3>' +
      t +
      '</h3><p>Доступно в тарифі «Професійний».</p>' +
      '<button class="btn" data-set="dt" data-v="tr">Дивитися тарифи</button></div>'
    );
  };

  UG.uask = function (q) {
    var id = UG.state.P.sess.u;
    var L = UG.state.R.filter(function (x) {
      return x.u === id;
    });
    var h = "";
    if (/критик/i.test(q)) {
      var l = L.filter(function (x) {
        return x.r <= 2 && x.x;
      });
      var th = UG.KW.map(function (t) {
        var m = l.filter(function (x) {
          return new RegExp(t[0], "i").test(x.x);
        });
        return { n: t[1], c: m.length, d: UG.last(m) };
      })
        .filter(function (x) {
          return x.c;
        })
        .sort(function (a, b) {
          return b.c - a.c;
        });
      h =
        l.length < 3
          ? "<p>Недостатньо критичних відгуків із текстом для висновку (їх " +
            l.length +
            ", потрібно 3).</p>"
          : "<p>На підставі " +
            l.length +
            " відгуків з оцінкою 1–2:</p>" +
            th
              .map(function (x) {
                return (
                  "<p>" +
                  x.n +
                  ": " +
                  x.c +
                  ", останній " +
                  UG.fd(x.d) +
                  "</p>"
                );
              })
              .join("");
    } else if (/динам/i.test(q)) {
      var ms = Array.from(
        new Set(
          L.map(function (x) {
            return x.d;
          })
        )
      ).sort();
      var a = L.filter(function (x) {
        return ms.slice(-3).indexOf(x.d) > -1;
      });
      var b = L.filter(function (x) {
        return ms.slice(-6, -3).indexOf(x.d) > -1;
      });
      h =
        a.length < 5 || b.length < 5
          ? "<p>Мало відгуків для порівняння періодів.</p>"
          : "<p>Останні 3 міс.: " +
            UG.f1(UG.avg(a)) +
            " (" +
            a.length +
            "), попередні: " +
            UG.f1(UG.avg(b)) +
            " (" +
            b.length +
            ").</p>";
    } else {
      h =
        "<p>Порівняння з середнім по платформі (без назв конкурентів):</p>" +
        UG.ASPECTS.map(function (a) {
          var o = UG.state.R.filter(function (x) {
            return x.k === "u" && x.o !== id && x.a === a && x.trusted !== false;
          });
          return (
            "<p>" +
            UG.AN[a] +
            ": ваш " +
            UG.f1(UG.avg(UG.ur(id, a))) +
            " проти " +
            UG.f1(UG.avg(o)) +
            "</p>"
          );
        }).join("");
    }
    UG.V.ua = h + '<p class="mut">Це зведення відгуків, а не оцінка якості.</p>';
  };

  UG.dash = function () {
    var s = UG.state.P.sess;
    var id = s.u;
    var u = UG.un(id);
    var pro = UG.state.P.plan[id] === "pro";
    var t = UG.V.dt || "ov";
    var period = UG.V.period || "all";
    var Lall = UG.state.R.filter(function (x) {
      return x.u === id;
    });
    var L = UG.filterByPeriod(Lall, period);
    var tabs = [
      ["ov", "Огляд"],
      ["ct", "Контент"],
      ["dm", "Гуртожитки"],
      ["rv", "Відгуки"],
      ["as", "Помічник"],
      ["al", "Оповіщення"],
      ["tm", "Команда"],
      ["tr", "Тариф"]
    ];
    var b = "";

    if (UG.state.P.pilot[id]) {
      b +=
        '<div class="card"><span class="tag ok">пілот 6 місяців</span><p>Безкоштовний пілот активний. За 30 днів до кінця надійде звіт і пропозиція пакета.</p></div>';
    }

    if (t === "ov") {
      var ms = Array.from(
        new Set(
          L.map(function (x) {
            return x.d;
          })
        )
      )
        .sort()
        .slice(-6);
      var mc = ms.map(function (m) {
        return L.filter(function (x) {
          return x.d === m;
        }).length;
      });
      var mm = Math.max.apply(null, mc.concat(1));
      b +=
        '<div class="filters card">' +
        UG.sel(
          "period",
          "Період",
          [
            ["all", "Увесь час"],
            ["3", "3 місяці"],
            ["6", "6 місяців"]
          ],
          period
        ) +
        '<button class="btn ghost sm" data-act="exportCsv">Експорт CSV</button></div>' +
        '<div class="g"><div class="card"><h3>Середня оцінка</h3><p style="font-size:32px;font-weight:800">' +
        UG.f1(
          UG.avg(
            UG.trustedReviews(L).filter(function (x) {
              return x.k === "u";
            })
          )
        ) +
        '</p></div><div class="card"><h3>Усього відгуків</h3><p style="font-size:32px;font-weight:800">' +
        L.length +
        '</p></div><div class="card"><h3>Без відповіді</h3><p style="font-size:32px;font-weight:800">' +
        L.filter(function (x) {
          return x.x && !UG.state.X[x.i];
        }).length +
        "</p></div></div><h2>Оцінки за темами</h2><div class=\"card\">" +
        UG.ASPECTS.map(function (a) {
          var l = UG.trustedReviews(L).filter(function (x) {
            return x.k === "u" && x.a === a;
          });
          return (
            '<div class="bar"><span>' +
            UG.AN[a] +
            '</span><i><u style="width:' +
            UG.avg(l) * 20 +
            '%"></u></i><span>' +
            UG.f1(UG.avg(l)) +
            " · " +
            l.length +
            "</span></div>"
          );
        }).join("") +
        '</div><h2>Нових відгуків за місяць</h2><div class="card chart-card"><div class="mb">' +
        ms
          .map(function (m, i) {
            return (
              '<div class="mb-col"><div class="mb-plot"><u style="height:' +
              (mc[i] / mm) * 80 +
              'px"></u></div><span class="mb-n">' +
              mc[i] +
              '</span><span class="mb-l">' +
              UG.fd(m).slice(0, 2) +
              "</span></div>"
            );
          })
          .join("") +
        "</div></div><h2>AI-аналітика тем</h2>" +
        (pro
          ? '<div class="card">' +
            (UG.themeClusters(
              L.filter(function (x) {
                return x.r <= 2;
              })
            ) ||
              UG.KW.map(function (t) {
                var m = L.filter(function (x) {
                  return x.x && new RegExp(t[0], "i").test(x.x);
                });
                return m.length
                  ? "<p>" + t[1] + ": " + m.length + " згадок</p>"
                  : "";
              }).join("") ||
              "<p>Мало текстових відгуків.</p>") +
            '<p class="mut">Оповіщення: ' +
            (UG.ASPECTS.filter(function (a) {
              var la = UG.trustedReviews(L).filter(function (x) {
                return x.k === "u" && x.a === a;
              });
              return la.length && UG.avg(la) < 3;
            })
              .map(function (a) {
                return "«" + UG.AN[a] + "» нижче 3,0";
              })
              .join("; ") || "немає") +
            '</p><button class="btn ghost sm" data-act="quarterReport">Квартальний звіт</button></div>'
          : UG.lock("Аналітика тем, оповіщення, квартальні звіти"));
    }

    if (t === "ct") {
      b +=
        "<h2>Розширений профіль</h2><div class=\"card\">" +
        (UG.state.P.extended[id] || UG.state.P.plan[id] !== "free"
          ? '<span class="tag">розширений профіль</span>'
          : "") +
        '<textarea id="ds" aria-label="Опис">' +
        UG.E(UG.state.P.desc[id] || u.d) +
        '</textarea><label for="prog">Програми / вступ</label><textarea id="prog" placeholder="Програми, контакти, умови вступу">' +
        UG.E((UG.state.P.desc[id + "_ext"] || "")) +
        '</textarea><button class="btn" data-act="desc">Зберегти</button>' +
        '<button class="btn ghost" data-act="toggleExtended">Позначка розширеного профілю</button></div>' +
        "<h2>Новини</h2><div class=\"card\"><div class=\"filters\">" +
        UG.sel(
          "nt2",
          "Тема",
          UG.TP.map(function (x) {
            return [x, x];
          }),
          "Вступ"
        ) +
        '<div class="field field-grow"><span class="field-label">Заголовок</span><input type="text" id="nh" placeholder="Заголовок" aria-label="Заголовок"></div>' +
        '<button class="btn" data-act="addn">Опублікувати</button>' +
        '<button class="btn ghost" data-act="addnDraft">Чернетка</button></div>' +
        '<input type="text" id="nb" placeholder="Текст новини (опційно)">' +
        "</div>" +
        "<h2>Подія календаря</h2><div class=\"card\"><div class=\"row\">" +
        '<input type="text" id="evTitle" placeholder="Назва">' +
        '<input type="date" id="evDate">' +
        '<button class="btn" data-act="addEv">Додати</button></div></div>' +
        "<h2>Викладачі</h2><div class=\"card\"><div class=\"row\"><input type=\"text\" id=\"tn\" placeholder=\"Ім’я викладача\"><button class=\"btn\" data-act=\"addt\">Додати</button></div>" +
        '<p class="mut">' +
        UG.state.T.filter(function (x) {
          return x.u === id;
        })
          .map(function (x) {
            return UG.E(x.n);
          })
          .join(", ") +
        "</p></div>" +
        "<h2>Предмети</h2><div class=\"card\"><div class=\"filters\"><div class=\"field field-grow\"><span class=\"field-label\">Назва</span><input type=\"text\" id=\"sn\" placeholder=\"Назва\"></div>" +
        '<div class="field"><span class="field-label">Викладач</span><select id="st2">' +
        UG.state.T.filter(function (x) {
          return x.u === id;
        })
          .map(function (x) {
            return '<option value="' + x.id + '">' + UG.E(x.n) + "</option>";
          })
          .join("") +
        "</select></div>" +
        UG.sel(
          "sbNewType",
          "Тип",
          [
            ["required", "обов’язковий"],
            ["elective", "вибірковий"]
          ],
          "required"
        ) +
        '<button class="btn" data-act="adds">Додати</button></div>' +
        '<p class="mut">' +
        UG.state.SB.filter(function (x) {
          return x.u === id && !x.archived;
        })
          .map(function (x) {
            return UG.E(x.n) + " (" + UG.E(UG.tr(x.t).n) + ")";
          })
          .join("; ") +
        '</p><button class="btn ghost sm" data-act="importCsvDemo">Імпорт CSV (демо)</button></div>' +
        '<button class="btn ghost" data-go="uni-' +
        id +
        '">Переглянути сторінку</button>';
    }

    if (t === "dm") {
      b +=
        "<h2>Гуртожитки</h2>" +
        UG.state.D.filter(function (x) {
          return x.u === id;
        })
          .map(function (d) {
            return (
              '<div class="card"><h3>' +
              UG.E(d.n) +
              '</h3><p class="mut">' +
              UG.E(d.addr) +
              " · " +
              d.price +
              " грн · " +
              UG.fd(d.updated) +
              (UG.dormNeedsReviews(d)
                ? ' · <span class="tag warn">потребує нових відгуків</span>'
                : "") +
              '</p><button class="btn ghost sm" data-act="editDorm" data-v="' +
              d.id +
              '">Редагувати</button> ' +
              '<button class="btn ghost sm" data-act="delDorm" data-v="' +
              d.id +
              '">Видалити</button></div>'
            );
          })
          .join("") +
        '<div class="card"><h3>Додати гуртожиток</h3><input id="dn" placeholder="Назва"><input id="da" placeholder="Адреса"><input id="dp" type="number" placeholder="Ціна">' +
        '<button class="btn" data-act="addDorm">Зберегти</button></div>';
    }

    if (t === "rv") {
      var templates = [
        "Дякуємо за відгук — передали відповідальним.",
        "Шкода чути про досвід. Напишіть у деканат — допоможемо.",
        "Ми розглянемо ситуацію і відповімо протягом 5 днів."
      ];
      var overdue = Lall.filter(function (x) {
        return x.x && !UG.state.X[x.i] && UG.daysSinceReview(x) >= 5;
      }).length;
      b +=
        '<p class="mut">Відгуки видаляти не можна (Хартія). Можна відповісти. ' +
        (UG.state.P.waves ? '<span class="tag warn">виявлено хвилю відгуків</span> ' : "") +
        (overdue
          ? '<span class="tag warn">без відповіді понад 5 днів: ' + overdue + "</span>"
          : '<span class="tag">ціль: відповідь протягом 5 днів</span>') +
        "</p>" +
        UG.filterBar(true) +
        '<div class="card">' +
        Lall.filter(function (x) {
          return (
            (!UG.V.rs || UG.V.rs === "all" || x.k === UG.V.rs) &&
            x.r >= (+UG.V.rm || 0) &&
            (!UG.V.rt || x.x)
          );
        })
          .sort(function (a, c) {
            return c.d.localeCompare(a.d);
          })
          .map(function (x) {
            var needsReply = x.x && !UG.state.X[x.i];
            var late = needsReply && UG.daysSinceReview(x) >= 5;
            return (
              UG.rv(x) +
              (needsReply
                ? (late
                    ? '<p><span class="tag warn">прострочено: відповісти протягом 5 днів</span></p>'
                    : '<p><span class="tag">відповісти протягом 5 днів</span></p>') +
                  '<div class="ch">' +
                  templates
                    .map(function (tp) {
                      return (
                        '<button class="chip" data-act="useTpl" data-i="' +
                        x.i +
                        '" data-v="' +
                        UG.E(tp) +
                        '">' +
                        UG.E(tp.slice(0, 28)) +
                        "…</button>"
                      );
                    })
                    .join("") +
                  '</div><textarea id="rp' +
                  x.i +
                  '" placeholder="Ваша відповідь"></textarea>' +
                  '<button class="btn ghost sm" data-act="reply" data-i="' +
                  x.i +
                  '">Відповісти</button>' +
                  '<button class="btn ghost sm" data-act="dispute" data-i="' +
                  x.i +
                  '">Спір / наклеп</button>'
                : "")
            );
          })
          .join("") +
        "</div>";
    }

    if (t === "as") {
      b += pro
        ? '<p>Помічник-аналітик працює лише з відгуками вашого університету.</p><div class="ch">' +
          ["Що критикують найчастіше?", "Динаміка оцінок", "Порівняння з іншими"]
            .map(function (x) {
              return (
                '<button class="chip" data-act="uask" data-v="' +
                x +
                '">' +
                x +
                "</button>"
              );
            })
            .join("") +
          "</div>" +
          (UG.V.ua ? '<div class="card">' + UG.V.ua + "</div>" : "")
        : UG.lock("Помічник-аналітик");
    }

    if (t === "al") {
      b += pro
        ? '<div class="card"><h3>Правила оповіщень</h3><div class="checks">' +
          '<label class="check"><input type="checkbox" data-cs="alDorm"' +
          (UG.state.P.alerts[id] && UG.state.P.alerts[id].dorm ? " checked" : "") +
          "> Оцінка гуртожитку &lt; 3,0</label>" +
          '<label class="check"><input type="checkbox" data-cs="alSpike"' +
          (UG.state.P.alerts[id] && UG.state.P.alerts[id].spike ? " checked" : "") +
          "> Сплеск негативних відгуків</label></div>" +
          '<button class="btn" data-act="saveAlerts">Зберегти</button></div>'
        : UG.lock("Оповіщення");
    }

    if (t === "tm") {
      var team = UG.state.P.team[id] || [];
      b +=
        '<div class="card"><h3>Команда представників</h3>' +
        (team
          .map(function (m) {
            return "<p>" + UG.E(m.e) + " · " + UG.E(m.role) + "</p>";
          })
          .join("") || '<p class="mut">Поки лише ви.</p>') +
        '<div class="filters"><div class="field field-grow"><span class="field-label">Email колеги</span><input id="te" placeholder="email колеги"></div>' +
        UG.sel(
          "trole",
          "Роль",
          [
            ["editor", "редактор"],
            ["analyst", "аналітик"]
          ],
          "editor"
        ) +
        '<button class="btn" data-act="inviteTeam">Запросити</button></div></div>';
    }

    if (t === "tr") {
      b +=
        '<div class="g">' +
        [
          ["start", "Старт", "2 500 грн/міс · 30 000 грн/рік", "Розширений профіль, право відповіді, базова статистика"],
          ["pro", "Професійний", "6 000 грн/міс · 72 000 грн/рік", "Усе зі «Старт» + аналітика тем, помічник, оповіщення, звіти"]
        ]
          .map(function (x) {
            return (
              '<div class="card"><h3>' +
              x[1] +
              (UG.state.P.plan[id] === x[0] ? " · активний" : "") +
              "</h3><p><b>" +
              x[2] +
              "</b></p><p>" +
              x[3] +
              '</p><button class="btn" data-act="plan" data-v="' +
              x[0] +
              '"' +
              (UG.state.P.plan[id] === x[0] ? " disabled" : "") +
              ">Обрати (демо)</button></div>"
            );
          })
          .join("") +
        '</div><p class="mut">Тариф не впливає на рейтинг і висновки. Оплата карткою / рахунок — імітація.</p>';
    }

    return (
      "<h1>" +
      UG.E(u.n) +
      ': кабінет</h1><div class="ch">' +
      tabs
        .map(function (x) {
          return (
            '<button class="chip" aria-pressed="' +
            (t === x[0]) +
            '" data-set="dt" data-v="' +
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
})(window.UG);
