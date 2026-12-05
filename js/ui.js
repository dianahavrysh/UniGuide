window.UG = window.UG || {};

(function (UG) {
  UG.chips = function (arr, cur, key) {
    return (
      '<div class="ch">' +
      ["Усі"]
        .concat(arr)
        .map(function (x) {
          return (
            '<button class="chip" aria-pressed="' +
            ((cur || "Усі") === x) +
            '" data-set="' +
            key +
            '" data-v="' +
            UG.E(x) +
            '">' +
            UG.E(x) +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  };

  UG.sel = function (k, l, o, c) {
    return (
      '<div class="field"><span class="field-label">' +
      UG.E(l) +
      '</span><select data-cs="' +
      k +
      '" aria-label="' +
      UG.E(l) +
      '">' +
      o
        .map(function (x) {
          return (
            '<option value="' +
            UG.E(x[0]) +
            '"' +
            (String(c) === String(x[0]) ? " selected" : "") +
            ">" +
            UG.E(x[1]) +
            "</option>"
          );
        })
        .join("") +
      "</select></div>"
    );
  };

  UG.setTheme = function (theme) {
    UG.state.P.theme = theme || "";
    if (theme) document.documentElement.setAttribute("data-theme", theme);
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("ug-theme", theme || "");
    UG.save();
  };

  UG.hdr = function () {
    var s = UG.state.P.sess;
    var h = location.hash.slice(1) || "home";
    var l = [];
    if (s) {
      if (s.r === "uni") l = [["dash", "Кабінет"], ["charter", "Хартія"]];
      else if (s.r === "moderator") l = [["mod", "Черга"], ["charter", "Хартія"]];
      else if (s.r === "admin")
        l = [
          ["admin", "Адмін"],
          ["mod", "Модерація"],
          ["charter", "Хартія"]
        ];
      else {
        l = [
          ["home", "Головна"],
          ["tops", "Топи"],
          ["compare", "Порівняння"],
          ["calendar", "Календар"]
        ];
        if (s.r === "student") l.push(["uni-" + s.u, "Мій університет"]);
        l.push(["assist", "Помічник"]);
        l.push(["saved", "Обране"]);
      }
      l.push(["profile", "Профіль"]);
    } else {
      l = [["charter", "Хартія"]];
    }

    var unread = 0;
    if (s) {
      unread = UG.state.P.notifs.filter(function (n) {
        return !n.read && (n.to === "*" || n.to === s.e);
      }).length;
    }

    return (
      '<header class="site-header"><a class="logo" href="#home">Uni<span>Guide</span></a><nav>' +
      l
        .map(function (x) {
          return (
            '<button class="nv" aria-current="' +
            (h === x[0] || (h.indexOf("uni-") === 0 && x[0].indexOf("uni-") === 0)) +
            '" data-go="' +
            x[0] +
            '">' +
            x[1] +
            "</button>"
          );
        })
        .join("") +
      '</nav><div class="us">' +
      (s
        ? '<button class="icon-btn" data-act="toggleNotif" aria-label="Сповіщення">🔔' +
          (unread ? '<span class="badge-dot"></span>' : "") +
          "</button>" +
          '<button class="icon-btn" data-act="toggleTheme" aria-label="Тема">◐</button>' +
          '<span class="mut">' +
          UG.RL[s.r] +
          " · " +
          UG.E(s.alias || s.e) +
          "</span>" +
          '<button class="btn ghost sm" data-act="out">Вийти</button>'
        : '<button class="icon-btn" data-act="toggleTheme" aria-label="Тема">◐</button>' +
          '<button class="btn sm" data-go="auth">Увійти</button>') +
      (s && UG.V.showNotif ? UG.notifPanel(s.e) : "") +
      "</div></header>"
    );
  };

  UG.notifPanel = function (email) {
    var list = UG.state.P.notifs.filter(function (n) {
      return n.to === "*" || n.to === email;
    });
    return (
      '<div class="notif-panel"><h3>Сповіщення</h3>' +
      (list.length
        ? list
            .slice(0, 12)
            .map(function (n) {
              return (
                '<div class="rv"><p>' +
                UG.E(n.text) +
                '</p><p class="mut">' +
                UG.E(n.at.slice(0, 16).replace("T", " ")) +
                "</p></div>"
              );
            })
            .join("")
        : '<p class="mut">Поки немає сповіщень.</p>') +
      '<button class="btn ghost sm" data-act="markNotif">Позначити прочитаними</button></div>'
    );
  };

  UG.onboardingHtml = function () {
    var step = UG.V.onboardStep || 0;
    var steps = [
      {
        t: "Чим корисний UniGuide",
        p: "Ми збираємо перевірені відгуки студентів про університети, предмети, викладачів і гуртожитки — без куплених рейтингів."
      },
      {
        t: "Як працює помічник",
        p: "Помічник відповідає лише на підставі відгуків. Якщо їх менше 10 — чесно відмовляється робити висновок."
      },
      {
        t: "Як залишити оцінку",
        p: "Студенти оцінюють свій заклад зірками за пів хвилини. Коментар необов’язковий."
      }
    ];
    var cur = steps[step];
    return (
      '<div class="onboard"><div class="card"><p class="mut">Крок ' +
      (step + 1) +
      " з 3</p><h2>" +
      cur.t +
      "</h2><p>" +
      cur.p +
      '</p><div class="row"><button class="btn ghost" data-act="skipOnboard">Пропустити</button>' +
      (step < 2
        ? '<button class="btn" data-act="nextOnboard">Далі</button>'
        : '<button class="btn" data-act="skipOnboard">Почати</button>') +
      "</div></div></div>"
    );
  };

  UG.compareTray = function () {
    if (!UG.state.P.sess) return "";
    if (UG.state.P.sess.r === "uni" || UG.state.P.sess.r === "moderator") return "";
    var c = UG.compareState();
    var unis = c.unis || [];
    var extra =
      (c.subjects || []).length +
      (c.teachers || []).length +
      (c.dorms || []).length;
    var total = unis.length + extra;
    if (!total) return "";
    var labelParts = [];
    if (unis.length) {
      labelParts.push(
        unis
          .map(function (id) {
            return UG.un(id).n;
          })
          .join(", ")
      );
    }
    if ((c.subjects || []).length)
      labelParts.push("предметів: " + c.subjects.length);
    if ((c.teachers || []).length)
      labelParts.push("викладачів: " + c.teachers.length);
    if ((c.dorms || []).length) labelParts.push("гуртожитків: " + c.dorms.length);
    var ready =
      unis.length >= 2 ||
      (c.subjects || []).length >= 2 ||
      (c.teachers || []).length >= 2 ||
      (c.dorms || []).length >= 2;
    return (
      '<div class="compare-tray"><span class="mut">Порівняти: ' +
      UG.E(labelParts.join(" · ")) +
      "</span>" +
      (ready
        ? '<button class="btn sm" data-act="openCompare">Відкрити</button>'
        : '<span class="mut">оберіть ще</span>') +
      '<button class="btn ghost sm" data-act="clearCompare">Очистити</button></div>'
    );
  };

  UG.landing = function () {
    return (
      '<section class="hero"><div class="hero-inner"><p class="hero-brand">Uni<span>Guide</span></p>' +
      "<h1>Чесний путівник студентським досвідом</h1>" +
      "<p>Перевірені відгуки про університети, предмети й гуртожитки — щоб обрати заклад за тим, що важливо саме вам.</p>" +
      '<div class="row"><button class="btn big" data-go="auth">Увійти або зареєструватися</button>' +
      '<button class="btn big ghost" data-go="charter">Хартія незалежності</button></div></div></section>' +
      '<section class="section"><h2>Чим корисний UniGuide</h2>' +
      '<div class="g"><div class="card"><h3>Лише живі студенти</h3><p>Вхід через пошту університету з кодом. Боти не проходять.</p></div>' +
      '<div class="card"><h3>Помічник із підставами</h3><p>Кожен висновок має кількість відгуків і дати. Менше 10 — чесна відмова.</p></div>' +
      '<div class="card"><h3>Топи з вашими фільтрами</h3><p>Сортуйте за вартістю, навчанням, гуртожитком і організацією.</p></div></div></section>' +
      '<section class="section"><h2>Як це працює</h2>' +
      '<div class="g"><div class="card"><h3>1. Зареєструйтесь</h3><p>Оберіть роль і підтвердьте пошту університету.</p></div>' +
      '<div class="card"><h3>2. Шукайте</h3><p>Пошук, топи, порівняння або помічник.</p></div>' +
      '<div class="card"><h3>3. Читайте й оцінюйте</h3><p>Студенти оцінюють заклад, предмети й викладачів.</p></div></div></section>' +
      '<section class="section"><h2>Для університетів</h2>' +
      '<p class="mut">Аналітика, новини, предмети, право відповіді. Пілот 6 місяців безкоштовно. Тариф не впливає на рейтинг.</p>' +
      '<button class="btn" data-go="auth">Демо-доступ представника</button></section>'
    );
  };
})(window.UG);
