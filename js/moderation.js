window.UG = window.UG || {};

(function (UG) {
  UG.modPg = function () {
    var q = UG.state.P.queue.filter(function (x) {
      return x.status === "pending";
    });
    var appeals = UG.state.P.appeals.filter(function (x) {
      return x.status === "pending";
    });
    return (
      "<h1>Черга модерації</h1>" +
      (UG.state.P.waves
        ? '<div class="card"><span class="tag warn">Хвиля відгуків</span><p>Багато відгуків за короткий час. Можна тимчасово заморозити вплив на рейтинг.</p>' +
          '<button class="btn" data-act="freezeWave">Заморозити вплив новачків</button>' +
          '<button class="btn ghost" data-act="clearWave">Скинути сигнал</button></div>'
        : "") +
      "<h2>Заявки (" +
      q.length +
      ")</h2>" +
      (q
        .map(function (item) {
          return (
            '<div class="card"><span class="tag">' +
            UG.E(item.type) +
            "</span><p>" +
            UG.E(item.reason) +
            '</p><p class="mut">' +
            UG.E(item.by || item.email || "") +
            "</p>" +
            (item.reviewId != null
              ? "<p>Відгук #" +
                item.reviewId +
                ": " +
                UG.E(
                  (
                    UG.state.R.filter(function (r) {
                      return r.i === item.reviewId;
                    })[0] || {}
                  ).x || ""
                ) +
                "</p>"
              : "") +
            '<button class="btn sm" data-act="modAccept" data-v="' +
            item.id +
            '">Прийняти / опублікувати</button>' +
            '<button class="btn ghost sm" data-act="modReject" data-v="' +
            item.id +
            '">Відхилити</button>' +
            '<button class="btn ghost sm" data-act="modFix" data-v="' +
            item.id +
            '">Попросити виправити</button></div>'
          );
        })
        .join("") || '<p class="mut">Черга порожня.</p>') +
      "<h2>Апеляції</h2>" +
      (appeals
        .map(function (a) {
          return (
            '<div class="card"><p>' +
            UG.E(a.text) +
            '</p><button class="btn sm" data-act="appealOk" data-v="' +
            a.id +
            '">Задовольнити</button>' +
            '<button class="btn ghost sm" data-act="appealNo" data-v="' +
            a.id +
            '">Відхилити остаточно</button></div>'
          );
        })
        .join("") || '<p class="mut">Немає апеляцій.</p>') +
      '<div class="card"><h3>Блокування акаунта</h3><input id="blockEmail" placeholder="email">' +
      '<input id="blockReason" placeholder="причина">' +
      '<button class="btn ghost" data-act="blockUser">Заблокувати</button></div>'
    );
  };

  UG.handleModAct = function (a, d) {
    if (a === "modAccept") {
      var item = UG.state.P.queue.filter(function (x) {
        return x.id === d.v;
      })[0];
      if (!item) return true;
      item.status = "accepted";
      if (item.type === "verify") {
        var pr = UG.state.P.profiles[item.email];
        if (pr) {
          pr.verifyPending = false;
          pr.badge = "verified";
          pr.forceTrusted = true;
          pr.trust = "trusted";
        }
        UG.state.P.acc[item.email] = UG.state.P.acc[item.email] || "student";
        UG.pushNotif(item.email, "Верифікацію схвалено — бейдж «верифікований студент»", "ok");
      }
      if (item.type === "review") {
        var existing = item.reviewId != null
          ? UG.state.R.filter(function (r) {
              return r.i === item.reviewId;
            })[0]
          : null;
        if (existing) {
          existing.status = "published";
          existing.trusted = true;
        } else if (item.payload) {
          var p = item.payload;
          UG.state.R.push({
            i: UG.state.rid++,
            k: p.k,
            o: p.o,
            u: p.u,
            a: p.a,
            r: p.r,
            x: p.x,
            d: UG.nowMonth(),
            by: p.by,
            trusted: true,
            status: "published",
            tags: [],
            useful: 0,
            usefulBy: []
          });
        }
        if (item.by || (item.payload && item.payload.by)) {
          UG.pushNotif(item.by || item.payload.by, "Відгук опубліковано модератором", "ok");
        }
      }
      if (item.type === "report" && item.reviewId != null) {
        /* leave published but mark handled */
      }
      UG.save();
      return true;
    }
    if (a === "modReject") {
      var it = UG.state.P.queue.filter(function (x) {
        return x.id === d.v;
      })[0];
      if (it) {
        it.status = "rejected";
        if (it.reviewId != null) {
          UG.state.R.forEach(function (r) {
            if (r.i === it.reviewId) r.status = "rejected";
          });
        }
        if (it.by) UG.pushNotif(it.by, "Рішення модерації: відхилено. Можна подати апеляцію.", "mod");
      }
      UG.save();
      return true;
    }
    if (a === "modFix") {
      var it2 = UG.state.P.queue.filter(function (x) {
        return x.id === d.v;
      })[0];
      if (it2) {
        it2.status = "fix";
        if (it2.by) UG.pushNotif(it2.by, "Будь ласка, виправте текст відгуку.", "mod");
      }
      UG.save();
      return true;
    }
    if (a === "freezeWave") {
      UG.state.R.forEach(function (r) {
        if (r.trusted === false || r.by === "seed@demo.edu.ua") return;
        var p = UG.state.P.profiles[r.by];
        if (p && p.trust === "novice") r.trusted = false;
      });
      UG.toast("Вплив новачків заморожено");
      UG.save();
      return true;
    }
    if (a === "clearWave") {
      UG.state.P.waves = false;
      UG.save();
      return true;
    }
    if (a === "blockUser") {
      var em = (UG.$("#blockEmail").value || "").trim().toLowerCase();
      var reason = (UG.$("#blockReason").value || "порушення").trim();
      if (!em) return true;
      UG.state.P.blocked[em] = reason;
      UG.pushNotif(em, "Акаунт заблоковано: " + reason + ". Можна апелювати.", "mod");
      UG.save();
      UG.toast("Заблоковано");
      return true;
    }
    if (a === "appealOk" || a === "appealNo") {
      var ap = UG.state.P.appeals.filter(function (x) {
        return x.id === d.v;
      })[0];
      if (ap) {
        ap.status = a === "appealOk" ? "ok" : "no";
        UG.pushNotif(ap.by, "Апеляція: " + ap.status, "mod");
      }
      UG.save();
      return true;
    }
    if (a === "dispute") {
      var rev = UG.state.R.filter(function (x) {
        return x.i === +d.i;
      })[0];
      if (rev) {
        rev.dispute = true;
        UG.state.P.queue.push({
          id: "qdis" + Date.now(),
          type: "dispute",
          reviewId: rev.i,
          reason: "Репутаційний спір",
          by: UG.state.P.sess.e,
          status: "pending"
        });
        UG.save();
        UG.toast("Позначено «розглядається»");
      }
      return true;
    }
    return false;
  };
})(window.UG);
