window.UG = window.UG || {};

(function (UG) {
  UG.ASPECTS = ["gen", "teach", "dorm", "cost", "admin"];
  UG.AN = {
    gen: "Загальне",
    teach: "Навчання",
    dorm: "Гуртожиток",
    cost: "Вартість",
    admin: "Організація"
  };
  UG.TP = ["Вступ", "Навчання", "Гуртожиток", "Події"];
  UG.RL = {
    applicant: "Абітурієнт",
    student: "Студент",
    uni: "Університет",
    moderator: "Модератор",
    admin: "Адміністратор"
  };
  UG.DOM = {
    "alfa.edu.ua": "A",
    "beta.edu.ua": "B",
    "gamma.edu.ua": "C",
    "delta.edu.ua": "D",
    "uniguide.ua": "MOD"
  };
  UG.SPECIALTIES = ["ІТ", "Економіка", "Право", "Медицина", "Інженерія"];
  UG.DORM_CRITERIA = ["clean", "net", "kitchen", "safety", "distance"];
  UG.DCN = {
    clean: "Чистота",
    net: "Інтернет",
    kitchen: "Кухня",
    safety: "Безпека",
    distance: "Відстань"
  };
  UG.TEACHER_ASPECTS = [
    "explain",
    "grade",
    "load",
    "comm",
    "materials",
    "fairness",
    "support"
  ];
  UG.TAN = {
    explain: "Пояснення",
    grade: "Оцінювання",
    load: "Навантаження",
    comm: "Комунікація",
    materials: "Матеріали",
    fairness: "Справедливість",
    support: "Підтримка"
  };
  UG.SUBJECT_ASPECTS = [
    "interest",
    "practice",
    "load",
    "clarity",
    "usefulness",
    "materials",
    "assessment"
  ];
  UG.SAN = {
    interest: "Цікавість",
    practice: "Практика",
    load: "Навантаження",
    clarity: "Зрозумілість",
    usefulness: "Корисність",
    materials: "Матеріали",
    assessment: "Оцінювання"
  };

  UG.U = [
    {
      id: "A",
      n: "Університет Альфа",
      c: "Київ",
      p: 42000,
      d: "Технічний університет із сильною практикою та проєктами з індустрією.",
      specs: ["ІТ", "Інженерія"],
      dorm: true,
      form: "денна"
    },
    {
      id: "B",
      n: "Університет Бета",
      c: "Львів",
      p: 28000,
      d: "Класичний університет із новим кампусом і доступною вартістю.",
      specs: ["Економіка", "Право", "ІТ"],
      dorm: true,
      form: "денна"
    },
    {
      id: "C",
      n: "Університет Гамма",
      c: "Одеса",
      p: 35000,
      d: "Сучасний університет із програмами обміну та електронним деканатом.",
      specs: ["ІТ", "Медицина"],
      dorm: true,
      form: "денна/заочна"
    },
    {
      id: "D",
      n: "Університет Дельта",
      c: "Харків",
      p: 31000,
      d: "Невеликий заклад, на платформі нещодавно.",
      specs: ["Економіка", "Інженерія"],
      dorm: false,
      form: "денна"
    }
  ];

  UG.TX = {
    gen: ["Загалом розчарувала організація.", "Загалом задоволений вибором."],
    teach: ["Забагато теорії, мало практики.", "Багато практики й актуальні курси."],
    dorm: ["Старий гуртожиток, проблеми з інтернетом.", "Гуртожиток чистий, кімнати на двох."],
    cost: ["Контракт дорогий, стипендій мало.", "Прийнятна вартість, оплата частинами."],
    admin: ["Довідки з деканату чекав тиждень.", "Деканат швидко допомагає."]
  };
  UG.TT = [
    "Пояснює зрозуміло, багато прикладів.",
    "Дуже велике навантаження.",
    "Справедливе оцінювання.",
    "Лекції нудні, але іспит чесний."
  ];
  UG.TN = [
    "Ірина Коваль",
    "Олег Мороз",
    "Наталія Бондар",
    "Андрій Шевчук",
    "Марія Гнатюк",
    "Віктор Лисенко",
    "Олена Сидоренко",
    "Дмитро Петрук"
  ];
  UG.SN = [
    "Алгоритми",
    "Бази даних",
    "Вища математика",
    "Англійська для ІТ",
    "Вебтехнології",
    "Економіка",
    "Операційні системи",
    "Статистика"
  ];
  UG.PR = {
    A: [4, 4.5, 2.3, 3, 4],
    B: [3.5, 3, 4.5, 4.5, 2.5],
    C: [3.5, 3.5, 3, 3, 4],
    D: [3, 3, 3, 3, 3]
  };

  UG.pad = function (n) {
    return ("0" + n).slice(-2);
  };

  UG.createSeed = function () {
    var seed = 7;
    var rnd = function () {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    var R = [];
    var T = [];
    var SB = [];
    var N = [];
    var D = [];
    var EV = [];
    var rid = 0;
    var dt = function () {
      var m = 10 + Math.floor(rnd() * 14);
      return m > 12 ? "2026-" + UG.pad(m - 12) : "2025-" + UG.pad(m);
    };
    var add = function (k, o, u, a, r, x, extra) {
      var item = {
        i: rid++,
        k: k,
        o: o,
        u: u,
        a: a || "",
        r: r,
        x: x || "",
        d: dt(),
        tags: [],
        useful: 0,
        by: "seed@demo.edu.ua",
        trusted: true,
        status: "published",
        edited: false
      };
      if (extra) Object.assign(item, extra);
      R.push(item);
    };

    UG.U.forEach(function (u, ui) {
      UG.ASPECTS.forEach(function (a, j) {
        if (a === "dorm" && !u.dorm) return;
        var count = u.id === "D" ? (j < 1 ? 2 : 1) : 3;
        for (var n = 0; n < count; n++) {
          var r = Math.max(
            1,
            Math.min(5, Math.round(UG.PR[u.id][j] + (rnd() - 0.5) * 2.2))
          );
          add(
            "u",
            u.id,
            u.id,
            a,
            r,
            rnd() < 0.75 ? UG.TX[a][r >= 3 ? 1 : 0] : ""
          );
        }
      });

      for (var j = 0; j < 2; j++) {
        var q = ui * 2 + j;
        var t = "t" + (q + 1);
        var s = "s" + (q + 1);
        T.push({ id: t, u: u.id, n: UG.TN[q] });
        SB.push({
          id: s,
          u: u.id,
          n: UG.SN[q],
          t: t,
          teachers: [t],
          course: (q % 4) + 1,
          semester: (q % 2) + 1,
          type: q % 2 ? "elective" : "required",
          archived: false
        });
        if (j === 1) {
          var prev = SB[SB.length - 2];
          if (prev && prev.u === u.id) {
            prev.teachers = [prev.t, t];
          }
        }
        for (var n = 0; n < UG.TEACHER_ASPECTS.length; n++) {
          add(
            "t",
            t,
            u.id,
            UG.TEACHER_ASPECTS[n],
            2 + Math.floor(rnd() * 4),
            rnd() < 0.55 ? UG.TT[Math.floor(rnd() * 4)] : ""
          );
        }
        for (var sn = 0; sn < UG.SUBJECT_ASPECTS.length; sn++) {
          add(
            "s",
            s,
            u.id,
            UG.SUBJECT_ASPECTS[sn],
            2 + Math.floor(rnd() * 4),
            rnd() < 0.5 ? UG.TT[Math.floor(rnd() * 4)] : ""
          );
        }
      }

      if (u.dorm) {
        var did = "d" + u.id;
        D.push({
          id: did,
          u: u.id,
          n: "Гуртожиток №1 — " + u.c,
          addr: "вул. Студентська, " + (10 + ui),
          price: 900 + ui * 150,
          cond: "Кімнати на 2–3 особи, кухня на блок.",
          updated: u.id === "A" ? "2024-08" : "2026-09"
        });
        UG.DORM_CRITERIA.forEach(function (c, ci) {
          var base = u.id === "A" ? 2.5 : 4;
          add(
            "d",
            did,
            u.id,
            c,
            Math.max(1, Math.min(5, Math.round(base + (rnd() - 0.4) * 2))),
            ci === 1 && u.id === "A" ? "Слабкий інтернет увечері." : "",
            u.id === "A"
              ? { lived: "2024-02", d: "2024-08" }
              : { lived: "2025-09" }
          );
        });
      }
    });

    [
      ["A", "Вступ", "Відкрито подання заяв на ІТ-спеціальності", "2026-11"],
      ["A", "Події", "День відкритих дверей 12 грудня", "2026-11"],
      ["A", "Гуртожиток", "Нові правила заселення першокурсників", "2026-10"],
      ["B", "Гуртожиток", "Завершено ремонт другого корпусу гуртожитків", "2026-10"],
      ["B", "Навчання", "Нові вибіркові курси на весняний семестр", "2026-11"],
      ["C", "Навчання", "Запуск програми обміну з університетами ЄС", "2026-10"],
      ["C", "Вступ", "Оновлено правила прийому на контракт", "2026-09"],
      ["D", "Події", "Онлайн-зустріч з абітурієнтами", "2026-11"]
    ].forEach(function (x) {
      N.push({ u: x[0], t: x[1], h: x[2], body: "", d: x[3], pinned: false, draft: false });
    });

    EV.push(
      { id: "e1", u: "A", title: "Подання заяв", date: "2026-07-01", type: "admission" },
      { id: "e2", u: "A", title: "День відкритих дверей", date: "2026-12-12", type: "open" },
      { id: "e3", u: "B", title: "Творчий конкурс", date: "2026-06-15", type: "exam" },
      { id: "e4", u: "C", title: "Онлайн-консультація", date: "2026-05-20", type: "open" }
    );

    return { R: R, T: T, SB: SB, N: N, D: D, EV: EV, X: {}, rid: rid };
  };
})(window.UG);
