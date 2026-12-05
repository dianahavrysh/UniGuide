window.UG = window.UG || {};

(function (UG) {
  function render() {
    var h = location.hash.slice(1) || "home";
    if (h.indexOf("?") > -1) h = h.split("?")[0];
    if (h.indexOf("compare=") === 0) {
      UG.applyCompareShare(h.slice(8));
      if (location.hash !== "#compare") {
        location.replace("#compare");
        return;
      }
      h = "compare";
    }
    var s = UG.state.P.sess;
    var m;
    var b;

    if (h !== UG.V.lh) {
      UG.V.lh = h;
      if (h.indexOf("uni-") === 0) {
        if (!(UG.V.evidence && UG.V.evidence.u && h === "uni-" + UG.V.evidence.u)) {
          UG.V.ut = "ov";
        }
      }
      if (!(UG.V.evidence && h.indexOf("uni-") === 0)) UG.V.rs = "all";
      UG.V.sq = "";
      UG.V.how = false;
    }

    if (!s) {
      if (h === "auth") b = UG.authPg();
      else if (h === "charter") b = UG.charterPg();
      else if (h === "verify-doc") b = UG.verifyDocPg();
      else b = UG.landing();
    } else if (h === "auth") {
      b = s.r === "uni" ? UG.dash() : UG.home();
    } else if (h === "home") {
      b = s.r === "uni" ? UG.dash() : s.r === "moderator" ? UG.modPg() : s.r === "admin" ? UG.adminPg() : UG.home();
    } else if (h === "dash") b = s.r === "uni" ? UG.dash() : UG.home();
    else if (h === "tops") b = UG.tops();
    else if (h === "search") b = UG.searchPg();
    else if (h === "assist") b = s.r === "uni" ? UG.dash() : UG.assist();
    else if (h === "compare") b = UG.comparePg();
    else if (h === "profile") b = UG.profilePg();
    else if (h === "charter") b = UG.charterPg();
    else if (h === "mod") b = UG.modPg();
    else if (h === "admin") b = UG.adminPg();
    else if (h === "saved") b = UG.savedPg();
    else if (h === "calendar") b = UG.calendarPg();
    else if (h === "my-reviews") b = UG.myReviewsPg();
    else if (h === "verify-doc") b = UG.verifyDocPg();
    else if ((m = h.match(/^uni-(\w+)$/))) b = UG.uniPg(m[1]);
    else if ((m = h.match(/^subj-(\w+)$/))) b = UG.ent("s", m[1]);
    else if ((m = h.match(/^teach-(\w+)$/))) b = UG.ent("t", m[1]);
    else if ((m = h.match(/^dorm-(\w+)$/))) b = UG.dormPg(m[1]);
    else b = s.r === "uni" ? UG.dash() : UG.home();

    UG.$("#hd").innerHTML = UG.hdr();
    UG.$("#app").innerHTML = b;
    document.querySelectorAll("#tray, .compare-tray").forEach(function (el) {
      el.remove();
    });
    var tray = UG.compareTray();
    if (tray) {
      var div = document.createElement("div");
      div.id = "tray";
      div.innerHTML = tray;
      document.body.appendChild(div);
    }
    if (UG.V.showOnboard && s && !UG.state.P.onboardingDone[s.e]) {
      var ob = document.createElement("div");
      ob.id = "onboard-root";
      ob.innerHTML = UG.onboardingHtml();
      document.body.appendChild(ob.firstChild);
    } else {
      var old = document.querySelector(".onboard");
      if (old) old.remove();
    }
  }

  function go(h) {
    if ("#" + h === location.hash || (!h && !location.hash)) render();
    else location.hash = h;
  }

  function act(a, d) {
    if (UG.handleAuthAct(a, d)) {
      render();
      return;
    }
    if (UG.handleReviewAct(a, d)) {
      render();
      return;
    }
    if (UG.handleAssistAct(a, d)) {
      render();
      return;
    }
    if (UG.handleBillingAct(a, d)) {
      render();
      return;
    }
    if (UG.handleModAct(a, d)) {
      render();
      return;
    }

    var s = UG.state.P.sess;
    var P = UG.state.P;

    if (a === "search") {
      UG.V.q = UG.$("#q").value;
      render();
    } else if (a === "usq") {
      UG.V.sq = UG.$("#sq").value;
      render();
    } else if (a === "toggleTheme") {
      var cur = document.documentElement.getAttribute("data-theme");
      if (cur === "dark") UG.setTheme("light");
      else if (cur === "light") UG.setTheme("");
      else UG.setTheme("dark");
      render();
    } else if (a === "toggleNotif") {
      UG.V.showNotif = !UG.V.showNotif;
      render();
    } else if (a === "markNotif") {
      P.notifs.forEach(function (n) {
        if (n.to === "*" || n.to === s.e) n.read = true;
      });
      UG.save();
      render();
    } else if (a === "toggleCompare") {
      var arr = UG.compareState().unis;
      var i = arr.indexOf(d.v);
      if (i > -1) arr.splice(i, 1);
      else {
        if (arr.length >= 4) {
          UG.toast("Максимум 4 заклади — замініть один");
          return;
        }
        arr.push(d.v);
        UG.V.compareMode = "unis";
      }
      UG.save();
      render();
    } else if (a === "toggleCompareItem") {
      var cmp = UG.compareState();
      var bag = cmp[d.k] || (cmp[d.k] = []);
      var j = bag.indexOf(d.v);
      if (j > -1) bag.splice(j, 1);
      else {
        if (bag.length >= 4) {
          UG.toast("Максимум 4 елементи — замініть один");
          return;
        }
        bag.push(d.v);
        UG.V.compareMode = d.k;
      }
      UG.save();
      UG.toast("Оновлено порівняння");
      render();
    } else if (a === "openCompare") {
      UG.V.compareMode = UG.pickCompareMode();
      go("compare");
    } else if (a === "clearCompare") {
      UG.clearCompareState();
      UG.save();
      UG.toast("Порівняння очищено");
      render();
    } else if (a === "toggleSave") {
      UG.toggleSave(d.k, d.v);
      render();
    } else if (a === "toggleSub") {
      UG.toggleSub(d.v);
      render();
    } else if (a === "toggleTopicSub") {
      UG.toggleTopicSub(d.v);
      render();
    } else if (a === "shareCompare") {
      var url = UG.compareShareUrl();
      if (navigator.clipboard) navigator.clipboard.writeText(url);
      UG.toast("Посилання скопійовано");
    } else if (a === "saveParentNote") {
      P.parentNotes.compare = (UG.$("#parentNote").value || "").slice(0, 120);
      UG.save();
      UG.toast("Реакцію збережено");
      render();
    } else if (a === "evidence") {
      UG.V.evidence = { u: d.u, a: d.aspect || "gen" };
      UG.V.ut = "rv";
      UG.V.rs = "u";
      go("uni-" + d.u);
    } else if (a === "clearEvidence") {
      UG.V.evidence = null;
      UG.V.rs = "all";
      render();
    } else if (a === "desc") {
      P.desc[s.u] = UG.$("#ds").value.slice(0, 400);
      P.desc[s.u + "_ext"] = (UG.$("#prog") && UG.$("#prog").value || "").slice(0, 400);
      UG.save();
      UG.toast("Збережено");
      render();
    } else if (a === "toggleExtended") {
      P.extended[s.u] = !P.extended[s.u];
      UG.save();
      render();
    } else if (a === "addn") {
      UG.addNews(false);
      render();
    } else if (a === "addnDraft") {
      UG.addNews(true);
      UG.toast("Чернетку збережено");
      render();
    } else if (a === "addt") {
      var name = (UG.$("#tn").value || "").trim();
      if (!name) return;
      UG.state.T.push({ id: "t" + (UG.state.T.length + 1 + (Date.now() % 1000)), u: s.u, n: name.slice(0, 60) });
      UG.save();
      render();
    } else if (a === "adds") {
      var sn = (UG.$("#sn").value || "").trim();
      var tid = UG.$("#st2").value;
      if (!sn || !tid) return;
      UG.state.SB.push({
        id: "s" + (UG.state.SB.length + 1 + (Date.now() % 1000)),
        u: s.u,
        n: sn.slice(0, 60),
        t: tid,
        teachers: [tid],
        course: 1,
        semester: 1,
        type: UG.V.sbNewType || "required",
        archived: false
      });
      UG.save();
      render();
    } else if (a === "addDorm") {
      UG.state.D.push({
        id: "d" + Date.now(),
        u: s.u,
        n: (UG.$("#dn").value || "Гуртожиток").slice(0, 80),
        addr: (UG.$("#da").value || "").slice(0, 80),
        price: +UG.$("#dp").value || 1000,
        cond: "Новий запис",
        updated: UG.nowMonth()
      });
      UG.save();
      render();
    } else if (a === "editDorm") {
      var ed = UG.dorm(d.v);
      if (!ed || ed.u !== s.u) return;
      var nn = prompt("Назва", ed.n);
      if (nn == null) return;
      var na = prompt("Адреса", ed.addr);
      if (na == null) return;
      var np = prompt("Ціна грн/міс", String(ed.price));
      if (np == null) return;
      ed.n = nn.slice(0, 80);
      ed.addr = na.slice(0, 80);
      ed.price = +np || ed.price;
      ed.updated = UG.nowMonth();
      UG.save();
      UG.toast("Гуртожиток оновлено");
      render();
    } else if (a === "delDorm") {
      if (!confirm("Видалити гуртожиток із каталогу?")) return;
      UG.state.D = UG.state.D.filter(function (x) {
        return !(x.id === d.v && x.u === s.u);
      });
      UG.save();
      UG.toast("Видалено");
      render();
    } else if (a === "addEv") {
      var title = (UG.$("#evTitle").value || "").trim();
      var date = UG.$("#evDate").value;
      if (!title || !date) return;
      UG.state.EV.push({ id: "e" + Date.now(), u: s.u, title: title, date: date, type: "admission" });
      UG.save();
      render();
    } else if (a === "reply") {
      var r = (UG.$("#rp" + d.i).value || "").trim();
      if (!r) return;
      UG.state.X[d.i] = r.slice(0, 400);
      var rev = UG.state.R.filter(function (x) {
        return x.i === +d.i;
      })[0];
      if (rev && rev.by) UG.pushNotif(rev.by, "Університет відповів на ваш відгук", "reply");
      UG.save();
      render();
    } else if (a === "useTpl") {
      var ta = UG.$("#rp" + d.i);
      if (ta) ta.value = d.v;
    } else if (a === "uask") {
      UG.uask(d.v);
      render();
    } else if (a === "exportCsv") {
      var id = s.u;
      var period = UG.V.period || "all";
      var rows = [["id", "type", "aspect", "rating", "date", "text"]].concat(
        UG.filterByPeriod(
          UG.state.R.filter(function (x) {
            return x.u === id;
          }),
          period
        ).map(function (x) {
          return [x.i, x.k, x.a, x.r, x.d, (x.x || "").replace(/"/g, "'")];
        })
      );
      var csv = rows
        .map(function (r) {
          return r.join(",");
        })
        .join("\n");
      var blob = new Blob([csv], { type: "text/csv" });
      var ael = document.createElement("a");
      ael.href = URL.createObjectURL(blob);
      ael.download = "uniguide-" + id + ".csv";
      ael.click();
    } else if (a === "quarterReport") {
      var w = window.open("", "_blank");
      w.document.write(
        "<h1>Квартальний звіт — " +
          UG.E(UG.un(s.u).n) +
          "</h1><p>Середня: " +
          UG.f1(UG.avg(UG.ur(s.u))) +
          "</p><p>Відгуків: " +
          UG.state.R.filter(function (x) {
            return x.u === s.u;
          }).length +
          "</p><p>Друк → Зберегти як PDF</p>"
      );
      w.document.close();
    } else if (a === "saveAlerts") {
      P.alerts[s.u] = { dorm: !!UG.V.alDorm, spike: !!UG.V.alSpike };
      UG.save();
      UG.toast("Правила збережено");
      render();
    } else if (a === "inviteTeam") {
      if (!P.team[s.u]) P.team[s.u] = [];
      P.team[s.u].push({
        e: (UG.$("#te").value || "").trim(),
        role: UG.V.trole || "editor"
      });
      UG.save();
      render();
    } else if (a === "importCsvDemo") {
      UG.state.SB.push({
        id: "s_imp_" + Date.now(),
        u: s.u,
        n: "Імпортований предмет",
        t: UG.state.T.filter(function (x) {
          return x.u === s.u;
        })[0].id,
        teachers: [
          UG.state.T.filter(function (x) {
            return x.u === s.u;
          })[0].id
        ],
        course: 2,
        semester: 1,
        type: "elective",
        archived: false
      });
      UG.toast("Імпортовано 1 предмет (демо CSV)");
      UG.save();
      render();
    } else if (a === "addMyEvent") {
      if (!P.myEvents[s.e]) P.myEvents[s.e] = [];
      if (P.myEvents[s.e].indexOf(d.v) === -1) P.myEvents[s.e].push(d.v);
      UG.pushNotif(s.e, "Подію додано до вашого календаря", "cal");
      UG.save();
      UG.toast("Додано до мого календаря");
      render();
    } else if (a === "removeMyEvent") {
      P.myEvents[s.e] = (P.myEvents[s.e] || []).filter(function (id) {
        return id !== d.v;
      });
      UG.save();
      render();
    } else if (a === "simAiSpend") {
      P.aiSpend = 0.22;
      UG.toast("AI витрати > 20%");
      UG.save();
      render();
    } else if (a === "printReport") {
      window.print();
    } else if (a === "nextOnboard") {
      UG.V.onboardStep = (UG.V.onboardStep || 0) + 1;
      render();
    } else if (a === "skipOnboard") {
      P.onboardingDone[s.e] = true;
      UG.V.showOnboard = false;
      UG.save();
      render();
    }
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go],[data-act],[data-set]");
    if (!b) return;
    if (b.closest(".notif-panel") && !b.dataset.act) return;
    var d = b.dataset;
    if (d.go) go(d.go);
    else if (d.set) {
      UG.V[d.set] = d.v;
      render();
    } else act(d.act, d);
  });

  document.addEventListener("toggle", function (e) {
    var el = e.target;
    if (!el.classList || !el.classList.contains("rate-box")) return;
    var key = el.getAttribute("data-rate-key");
    if (!key) return;
    UG.V.rateOpen = UG.V.rateOpen || {};
    UG.V.rateOpen[key] = el.open;
  }, true);

  document.addEventListener("change", function (e) {
    var t = e.target;
    var k = t.dataset.cs;
    if (!k) return;
    if (k.indexOf("prio_") === 0) {
      UG.V.prios = UG.V.prios || { cost: 1, teach: 1, dorm: 1, admin: 1 };
      UG.V.prios[k.slice(5)] = +t.value;
      var valEl = t.parentElement && t.parentElement.querySelector(".slider-val");
      if (valEl) valEl.textContent = t.value;
      render();
      return;
    }
    if (k === "themeSel") {
      UG.V.themeSel = t.value;
      return;
    }
    if (k === "lang") {
      UG.V.lang = t.value;
      return;
    }
    UG.V[k === "nt2" ? "nt2" : k] = t.type === "checkbox" ? t.checked : t.value;
    if (k === "prefMail" || k === "prefPush") return;
    if (k === "alDorm" || k === "alSpike") return;
    if (["so", "ci", "sp", "mx", "dormOnly"].indexOf(k) > -1) UG.persistFilters();
    if (k !== "nt2" && k !== "sbNewType" && k !== "trole") render();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.dataset.enter) act(e.target.dataset.enter, {});
  });

  document.addEventListener("input", function (e) {
    if (e.target.id === "q") {
      UG.V.q = e.target.value;
      // light suggest refresh only on search page
      if ((location.hash.slice(1) || "") === "search") {
        var pos = e.target.selectionStart;
        render();
        var q = UG.$("#q");
        if (q) {
          q.focus();
          q.setSelectionRange(pos, pos);
        }
      }
    }
    if (e.target.id === "rw") {
      UG.V.rw = e.target.value;
      var rwPos = e.target.selectionStart;
      render();
      var rw = UG.$("#rw");
      if (rw) {
        rw.focus();
        if (typeof rwPos === "number") rw.setSelectionRange(rwPos, rwPos);
      }
    }
  });

  window.addEventListener("hashchange", render);

  UG.loadState();
  if (UG.state.P.sess && UG.enforcePlusGrace) UG.enforcePlusGrace(UG.state.P.sess.e);
  Object.keys(UG.state.P.plus || {}).forEach(function (k) {
    if (k.indexOf("_grace") > -1) UG.enforcePlusGrace(k.replace(/_grace$/, ""));
  });
  render();
})(window.UG);
