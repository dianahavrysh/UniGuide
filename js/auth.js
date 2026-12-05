window.UG = window.UG || {};

(function (UG) {
  UG.authPg = function () {
    var r = UG.V.ar || "applicant";
    var d = {
      applicant: "Читаєте новини й відгуки, шукаєте університет із помічником.",
      student: "Додатково оцінюєте свій університет, предмети й викладачів.",
      uni: "Керуєте сторінкою, новинами, предметами й відповідаєте на відгуки.",
      moderator: "Черга модерації, скарги, апеляції. Демо: mod@uniguide.ua",
      admin: "Тарифи, Хартія, витрати AI. Демо: admin@uniguide.ua"
    };
    var roles = ["applicant", "student", "uni", "moderator", "admin"];
    var h =
      "<h1>Вхід і реєстрація</h1><p class=\"mut\">Лише за поштою університету (або службовою для модерації). Так ми відсікаємо ботів.</p><div class=\"ch\">" +
      roles
        .map(function (k) {
          return (
            '<button class="chip" aria-pressed="' +
            (r === k) +
            '" data-act="role" data-v="' +
            k +
            '">' +
            UG.RL[k] +
            "</button>"
          );
        })
        .join("") +
      "</div><p>" +
      d[r] +
      "</p>";

    if (r === "student") {
      h +=
        '<p class="mut">Немає університетської пошти? <button class="btn ghost sm" data-go="verify-doc">Підтвердити навчання документом</button></p>';
    }

    if (UG.V.as !== 2) {
      h +=
        '<div class="card"><label for="em">Пошта</label><input id="em" type="email" placeholder="name@alfa.edu.ua" value="' +
        UG.E(UG.V.ae || "") +
        '" data-enter="code"><button class="btn" data-act="code">Отримати код</button>' +
        '<p class="mut">Демо-домени: alfa.edu.ua, beta.edu.ua, gamma.edu.ua, delta.edu.ua · mod@uniguide.ua · admin@uniguide.ua</p>' +
        '<p class="err">' +
        UG.E(UG.V.er || "") +
        "</p></div>";
    } else {
      h +=
        '<div class="card"><h3>Введіть код із листа</h3><div class="mail">Демо-лист для ' +
        UG.E(UG.V.ae) +
        ": ваш код <b>" +
        UG.V.code +
        '</b><br><span class="mut">Код діє 10 хвилин. У прототипі листа немає — код показано тут.</span></div>' +
        '<label for="cd">Код із 6 цифр</label><input id="cd" type="text" inputmode="numeric" maxlength="6" data-enter="verify">' +
        '<button class="btn" data-act="verify">Підтвердити</button>' +
        '<button class="btn ghost" data-act="back">Змінити пошту</button>' +
        '<p class="err">' +
        UG.E(UG.V.er || "") +
        "</p></div>";
    }
    return h;
  };

  UG.verifyDocPg = function () {
    return (
      '<button class="btn ghost sm" data-go="auth">← Назад</button><h1>Підтвердити навчання документом</h1>' +
      '<div class="card"><p>Завантажте фото студентського квитка із замаскованими ПІБ і номером. Файл у демо не зберігається — лише статус перевірки.</p>' +
      '<label for="doc">Файл (демо)</label><input id="doc" type="file" accept="image/*">' +
      '<button class="btn" data-act="submitDoc">Надіслати на перевірку</button>' +
      '<p class="mut">Після схвалення модератором отримаєте бейдж «верифікований студент».</p></div>'
    );
  };

  UG.profilePg = function () {
    var s = UG.state.P.sess;
    if (!s) return UG.authPg();
    var p = UG.state.P.profiles[s.e] || {};
    var mine = UG.state.R.filter(function (x) {
      return x.by === s.e;
    });
    return (
      "<h1>Профіль і налаштування</h1>" +
      (p.badge === "verified"
        ? '<p><span class="tag ok">верифікований студент</span></p>'
        : p.verifyPending
          ? '<p><span class="tag warn">верифікація на перевірці</span></p>'
          : "") +
      '<div class="card"><label for="alias">Псевдонім</label><input id="alias" type="text" value="' +
      UG.E(p.alias || "") +
      '" placeholder="як вас бачать у відгуках">' +
      '<div class="filters">' +
      UG.sel("lang", "Мова", [["uk", "Українська"], ["en", "English (demo)"]], UG.state.P.lang || "uk") +
      UG.sel(
        "themeSel",
        "Тема",
        [
          ["", "Системна"],
          ["light", "Світла"],
          ["dark", "Темна"]
        ],
        UG.state.P.theme || ""
      ) +
      "</div>" +
      '<h3>Сповіщення</h3>' +
      '<div class="checks">' +
      '<label class="check"><input type="checkbox" data-cs="prefMail"' +
      (p.prefMail !== false ? " checked" : "") +
      "> Листи (не частіше 1/день)</label>" +
      '<label class="check"><input type="checkbox" data-cs="prefPush"' +
      (p.prefPush ? " checked" : "") +
      "> Push (демо)</label></div>" +
      '<button class="btn" data-act="saveProfile">Зберегти</button></div>' +
      '<div class="card"><h3>Підписка Plus</h3>' +
      (UG.hasPlus(s.e)
        ? '<p>Plus активний' +
          (UG.state.P.plus[s.e + "_grace"]
            ? " (пільговий період ще " +
              Math.max(
                0,
                Math.ceil((UG.state.P.plus[s.e + "_grace"] - Date.now()) / 86400000)
              ) +
              " дн.)"
            : "") +
          '.</p><button class="btn ghost" data-act="cancelPlus">Скасувати</button>'
        : '<p>79 грн/міс або 690 грн/рік — необмежений помічник, порівняння за пріоритетами, підбірки.</p>' +
          '<button class="btn accent" data-act="buyPlus" data-v="month">Plus на місяць</button>' +
          '<button class="btn ghost" data-act="buyPlus" data-v="year">Plus на рік</button>' +
          '<button class="btn ghost" data-act="failPlus">Симулювати збій оплати</button>') +
      "</div>" +
      "<h2>Мої відгуки</h2>" +
      (mine.length
        ? mine
            .map(function (x) {
              return (
                '<div class="card"><b>' +
                UG.E(x.k + " / " + (x.a || x.o)) +
                "</b> · " +
                UG.st(x.r) +
                (x.edited ? ' <span class="tag">змінено</span>' : "") +
                "<p>" +
                UG.E(x.x || "Без коментаря") +
                '</p><button class="btn ghost sm" data-act="editMine" data-i="' +
                x.i +
                '">Редагувати</button> ' +
                '<button class="btn ghost sm" data-act="delMine" data-i="' +
                x.i +
                '">Видалити</button></div>'
              );
            })
            .join("")
        : '<p class="mut">Ще немає оцінок.</p>') +
      '<div class="card"><h3>Апеляція</h3><p class="mut">Оскаржити рішення модерації (UC-J3).</p>' +
      '<textarea id="appealText" placeholder="Поясніть причину апеляції"></textarea>' +
      '<button class="btn ghost" data-act="fileAppeal">Подати апеляцію</button></div>' +
      '<div class="card"><h3>Дані та сесії</h3>' +
      '<button class="btn ghost" data-act="exportData">Експорт JSON</button>' +
      '<button class="btn ghost" data-act="outAll">Вийти з усіх пристроїв</button>' +
      '<button class="btn ghost" data-act="deleteAcc" data-v="anon">Видалити акаунт (знеособити відгуки)</button>' +
      '<button class="btn ghost" data-act="deleteAcc" data-v="drop">Видалити акаунт і відгуки</button></div>' +
      (s.r === "student"
        ? '<div class="card"><h3>Запросити одногрупників</h3><p class="mut">Посилання (демо): ' +
          UG.E(location.href.split("#")[0] + "#auth?invite=" + encodeURIComponent(s.e)) +
          '</p><button class="btn ghost sm" data-act="copyInvite">Копіювати</button></div>'
        : "")
    );
  };

  UG.handleAuthAct = function (a, d) {
    var V = UG.V;
    var P = UG.state.P;
    if (a === "role") {
      V.ar = d.v;
      V.as = 1;
      V.er = "";
      return true;
    }
    if (a === "code") {
      var e = (UG.$("#em").value || "").trim().toLowerCase();
      var dm = e.split("@")[1];
      var r = V.ar || "applicant";
      V.ae = e;
      var day = new Date().toISOString().slice(0, 10);
      if (P.deviceCodes.day !== day) {
        P.deviceCodes = { count: 0, day: day };
      }
      if (P.deviceCodes.count >= 8) {
        V.er = "Ліміт запитів коду з цього пристрою на сьогодні.";
        return true;
      }
      var lock = P.codeLocks[e];
      if (lock && lock.until > Date.now()) {
        V.er =
          "Забагато спроб. Новий код можна отримати через " +
          Math.ceil((lock.until - Date.now()) / 60000) +
          " хв.";
        return true;
      }
      if (!/^[^@\s]+@[^@\s]+$/.test(e)) {
        V.er = "Введіть адресу пошти повністю, наприклад name@alfa.edu.ua.";
      } else if (!UG.DOM[dm] && !(r === "moderator" && e === "mod@uniguide.ua") && !(r === "admin" && e === "admin@uniguide.ua")) {
        V.er =
          "Домен «" +
          dm +
          "» невідомий. Напишіть нам, щоб додати заклад (демо: використайте alfa.edu.ua).";
      } else if (P.acc[e] && P.acc[e] !== r) {
        V.er = "Ця пошта вже зареєстрована як «" + UG.RL[P.acc[e]] + "». Оберіть цю роль.";
      } else if (P.blocked[e]) {
        V.er = "Акаунт заблоковано: " + P.blocked[e];
      } else {
        V.er = "";
        V.code = String(Math.floor(100000 + Math.random() * 900000));
        V.as = 2;
        V.tr = 0;
        V.codeAt = Date.now();
        P.deviceCodes.count++;
      }
      return true;
    }
    if (a === "verify") {
      if (Date.now() - (V.codeAt || 0) > 10 * 60 * 1000) {
        V.as = 1;
        V.er = "Код прострочено (10 хв). Отримайте новий.";
        return true;
      }
      if ((UG.$("#cd").value || "").trim() === V.code) {
        var email = V.ae;
        var role = V.ar || "applicant";
        P.acc[email] = role;
        if (!P.profiles[email]) {
          P.profiles[email] = {
            createdAt: Date.now(),
            actions: 0,
            trust: "novice",
            alias: "",
            prefMail: true,
            prefPush: false
          };
        }
        var uid = UG.DOM[email.split("@")[1]];
        if (role === "moderator") uid = null;
        if (role === "admin") uid = null;
        P.sess = {
          r: role,
          e: email,
          u: uid && uid !== "MOD" ? uid : null,
          alias: P.profiles[email].alias
        };
        UG.compareState();
        V.as = 1;
        V.er = "";
        UG.save();
        V.lh = "";
        if (!P.onboardingDone[email]) {
          V.onboardStep = 0;
          V.showOnboard = true;
        }
        location.hash = role === "uni" ? "dash" : role === "moderator" ? "mod" : role === "admin" ? "admin" : "home";
      } else {
        V.tr = (V.tr || 0) + 1;
        if (V.tr >= 3) {
          P.codeLocks[V.ae] = { until: Date.now() + 15 * 60 * 1000 };
          V.as = 1;
          V.tr = 0;
          V.er = "Забагато спроб. Блокування на 15 хв — отримайте новий код пізніше.";
        } else V.er = "Невірний код. Залишилось спроб: " + (3 - V.tr);
      }
      return true;
    }
    if (a === "back") {
      V.as = 1;
      V.er = "";
      return true;
    }
    if (a === "out") {
      UG.state.P.sess = null;
      UG.save();
      V.as = 1;
      V.ans = "";
      V.ua = "";
      V.lh = "";
      V.showNotif = false;
      location.hash = "";
      return true;
    }
    if (a === "outAll") {
      UG.state.P.sess = null;
      UG.toast("Сесії завершено (демо).");
      UG.save();
      location.hash = "";
      return true;
    }
    if (a === "submitDoc") {
      if (!UG.state.P.sess) {
        var fake = "docstudent+" + Date.now() + "@pending.local";
        UG.state.P.profiles[fake] = {
          createdAt: Date.now(),
          actions: 0,
          trust: "novice",
          verifyPending: true,
          alias: "Кандидат"
        };
        UG.state.P.queue.push({
          id: "qdoc" + Date.now(),
          type: "verify",
          email: fake,
          reason: "Фото студентського (демо, файл не збережено)",
          status: "pending"
        });
        UG.toast("Заявку надіслано модератору. Увійдіть як mod@uniguide.ua");
        UG.save();
        location.hash = "auth";
        return true;
      }
      var se = UG.state.P.sess.e;
      UG.state.P.profiles[se].verifyPending = true;
      UG.state.P.queue.push({
        id: "qdoc" + Date.now(),
        type: "verify",
        email: se,
        reason: "Фото студентського (демо)",
        status: "pending"
      });
      UG.toast("Надіслано на перевірку");
      UG.save();
      return true;
    }
    if (a === "saveProfile") {
      var pr = UG.state.P.profiles[UG.state.P.sess.e];
      pr.alias = (UG.$("#alias").value || "").slice(0, 40);
      UG.state.P.sess.alias = pr.alias;
      if (UG.V.lang) UG.state.P.lang = UG.V.lang;
      if (typeof UG.V.themeSel !== "undefined") UG.setTheme(UG.V.themeSel);
      pr.prefMail = !!UG.V.prefMail;
      pr.prefPush = !!UG.V.prefPush;
      UG.save();
      UG.toast("Збережено");
      return true;
    }
    if (a === "exportData") {
      var email2 = UG.state.P.sess.e;
      var blob = new Blob(
        [
          JSON.stringify(
            {
              profile: UG.state.P.profiles[email2],
              reviews: UG.state.R.filter(function (x) {
                return x.by === email2;
              }),
              saved: UG.state.P.saved[email2] || {},
              plus: !!UG.state.P.plus[email2]
            },
            null,
            2
          )
        ],
        { type: "application/json" }
      );
      var ael = document.createElement("a");
      ael.href = URL.createObjectURL(blob);
      ael.download = "uniguide-export.json";
      ael.click();
      return true;
    }
    if (a === "deleteAcc") {
      var em = UG.state.P.sess.e;
      if (d.v === "drop") {
        UG.state.R = UG.state.R.filter(function (x) {
          return x.by !== em;
        });
      } else {
        UG.state.R.forEach(function (x) {
          if (x.by === em) x.by = "анонім";
        });
      }
      delete UG.state.P.acc[em];
      delete UG.state.P.profiles[em];
      delete UG.state.P.plus[em];
      UG.state.P.sess = null;
      UG.save();
      location.hash = "";
      UG.toast("Акаунт видалено");
      return true;
    }
    if (a === "copyInvite") {
      var link = location.href.split("#")[0] + "#auth?invite=" + encodeURIComponent(UG.state.P.sess.e);
      if (navigator.clipboard) navigator.clipboard.writeText(link);
      UG.toast("Посилання скопійовано");
      return true;
    }
    if (a === "fileAppeal") {
      var text = (UG.$("#appealText") && UG.$("#appealText").value || "").trim();
      if (!text) {
        UG.toast("Опишіть причину");
        return true;
      }
      UG.state.P.appeals.push({
        id: "ap" + Date.now(),
        by: UG.state.P.sess.e,
        text: text.slice(0, 400),
        status: "pending"
      });
      UG.save();
      UG.toast("Апеляцію надіслано другому модератору");
      return true;
    }
    return false;
  };
})(window.UG);
