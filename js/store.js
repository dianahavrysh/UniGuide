window.UG = window.UG || {};

(function (UG) {
  var KEY = "ug3";

  function defaultP() {
    return {
      acc: {},
      profiles: {},
      sess: null,
      plus: {},
      uses: {},
      plan: { A: "start", B: "start", C: "start", D: "start" },
      pilot: { A: true, B: false, C: false, D: true },
      desc: {},
      extended: { A: true, B: false, C: false, D: false },
      saved: {},
      subs: {},
      compare: { unis: [], subjects: [], teachers: [], dorms: [] },
      compareByUser: {},
      drafts: {},
      reports: [],
      queue: [],
      appeals: [],
      notifs: [],
      blocked: {},
      team: {},
      alerts: {},
      parentNotes: {},
      aiSpend: 0.12,
      revenueShare: { A: 0.14, B: 0.08, C: 0.11, D: 0.05 },
      onboardingDone: {},
      theme: localStorage.getItem("ug-theme") || "",
      lang: "uk",
      codeLocks: {},
      deviceCodes: { count: 0, day: "" },
      waves: false,
      filters: { so: "gen", mx: 45000, ci: "Усі", sp: "Усі", dormOnly: false },
      myEvents: {}
    };
  }

  UG.loadState = function () {
    var seed = UG.createSeed();
    var P = defaultP();
    try {
      var sv = JSON.parse(localStorage.getItem(KEY) || "null");
      if (sv) {
        seed.R = sv.R || seed.R;
        seed.T = sv.T || seed.T;
        seed.SB = sv.SB || seed.SB;
        seed.N = sv.N || seed.N;
        seed.D = sv.D || seed.D;
        seed.EV = sv.EV || seed.EV;
        seed.X = sv.X || {};
        seed.rid = sv.rid || seed.rid;
        P = Object.assign(P, sv.P || {});
      } else {
        var old = JSON.parse(localStorage.getItem("ug2") || "null");
        if (old) {
          seed.R = old.R || seed.R;
          seed.T = old.T || seed.T;
          seed.SB = old.SB || seed.SB;
          seed.N = old.N || seed.N;
          seed.X = old.X || {};
          seed.rid = old.rid || seed.rid;
          if (old.P) {
            P.acc = old.P.acc || {};
            P.sess = old.P.sess || null;
            P.plus = old.P.plus || {};
            P.uses = old.P.uses || {};
            P.plan = Object.assign(P.plan, old.P.plan || {});
            P.desc = old.P.desc || {};
          }
        }
      }
    } catch (e) {}
    UG.state = {
      R: seed.R,
      T: seed.T,
      SB: seed.SB,
      N: seed.N,
      D: seed.D,
      EV: seed.EV,
      X: seed.X,
      rid: seed.rid,
      P: P
    };
    UG.V = {
      st: {},
      ar: "applicant",
      as: 1,
      ae: "",
      er: "",
      code: "",
      tr: 0,
      codeAt: 0,
      nt: "Усі",
      so: "gen",
      mx: 45000,
      ci: "Усі",
      sp: "Усі",
      dormOnly: false,
      q: "",
      ut: "ov",
      rs: "all",
      rm: 0,
      ro: "new",
      rt: false,
      sq: "",
      dt: "ov",
      ans: "",
      ua: "",
      lim: 0,
      lh: "",
      showNotif: false,
      onboardStep: 0,
      clarify: null,
      evidence: null,
      period: "all",
      sbType: "all",
      sbCourse: "all",
      sbSemester: "all",
      compareMode: "unis",
      rateOpen: {},
      prios: { cost: 1, teach: 1, dorm: 1, admin: 1 }
    };
    if (P.filters) {
      UG.V.so = P.filters.so || UG.V.so;
      UG.V.mx = P.filters.mx != null ? P.filters.mx : UG.V.mx;
      UG.V.ci = P.filters.ci || UG.V.ci;
      UG.V.sp = P.filters.sp || UG.V.sp;
      UG.V.dormOnly = !!P.filters.dormOnly;
    }
    if (P.theme) document.documentElement.setAttribute("data-theme", P.theme);
    if (!P.myEvents) P.myEvents = {};
    if (!P.compareByUser) P.compareByUser = {};
    if (P.sess && P.sess.e) UG.compareState();
    return UG.state;
  };

  UG.save = function () {
    try {
      var s = UG.state;
      localStorage.setItem(
        KEY,
        JSON.stringify({
          R: s.R,
          T: s.T,
          SB: s.SB,
          N: s.N,
          D: s.D,
          EV: s.EV,
          X: s.X,
          rid: s.rid,
          P: s.P
        })
      );
    } catch (e) {}
  };

  UG.resetDemo = function () {
    localStorage.removeItem(KEY);
    UG.loadState();
  };

  UG.$ = function (s) {
    return document.querySelector(s);
  };

  UG.E = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };

  UG.avg = function (a) {
    return a.length ? a.reduce(function (s, x) { return s + x.r; }, 0) / a.length : 0;
  };

  UG.f1 = function (n) {
    return n ? Number(n).toFixed(1) : "—";
  };

  UG.fd = function (d) {
    if (!d) return "—";
    if (d.length >= 7) return d.slice(5, 7) + "." + d.slice(0, 4);
    return d;
  };

  UG.nowMonth = function () {
    var d = new Date();
    return d.getFullYear() + "-" + UG.pad(d.getMonth() + 1);
  };

  UG.semesterKey = function () {
    var d = new Date();
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    return m >= 9 || m <= 1 ? y + "-fall" : y + "-spring";
  };

  UG.un = function (id) {
    return UG.U.filter(function (u) { return u.id === id; })[0];
  };

  UG.tr = function (id) {
    return UG.state.T.filter(function (t) { return t.id === id; })[0];
  };

  UG.sb = function (id) {
    return UG.state.SB.filter(function (s) { return s.id === id; })[0];
  };

  UG.dorm = function (id) {
    return UG.state.D.filter(function (d) { return d.id === id; })[0];
  };

  UG.published = function (list) {
    return list.filter(function (x) {
      return !x.status || x.status === "published";
    });
  };

  UG.trustedReviews = function (list) {
    return UG.published(list).filter(function (x) {
      return x.trusted !== false;
    });
  };

  UG.ur = function (u, a) {
    return UG.trustedReviews(UG.state.R).filter(function (x) {
      return x.k === "u" && x.o === u && (!a || x.a === a);
    });
  };

  UG.ok = function (u) {
    return UG.ur(u).length >= 10;
  };

  UG.last = function (l) {
    return l.map(function (x) { return x.d; }).sort().pop() || "";
  };

  UG.monthsBetween = function (ym) {
    if (!ym || String(ym).length < 7) return 999;
    var parts = String(ym).slice(0, 7).split("-");
    var now = new Date();
    return (now.getFullYear() - +parts[0]) * 12 + (now.getMonth() + 1 - +parts[1]);
  };

  UG.inPeriod = function (d, period) {
    if (!period || period === "all") return true;
    return UG.monthsBetween(d) <= +period;
  };

  UG.filterByPeriod = function (list, period) {
    return list.filter(function (x) {
      return UG.inPeriod(x.d, period || "all");
    });
  };

  UG.dormNeedsReviews = function (d) {
    if (!d) return false;
    var L = UG.state.R.filter(function (x) {
      return x.k === "d" && x.o === d.id && (!x.status || x.status === "published");
    });
    var last = UG.last(L) || d.updated || "";
    return UG.monthsBetween(last) > 12;
  };

  UG.daysSinceReview = function (x) {
    if (x && x.createdDay) {
      return (Date.now() - new Date(x.createdDay).getTime()) / 86400000;
    }
    if (x && x.d) return UG.monthsBetween(x.d) * 30;
    return 0;
  };

  UG.persistFilters = function () {
    UG.state.P.filters = {
      so: UG.V.so || "gen",
      mx: +UG.V.mx || 45000,
      ci: UG.V.ci || "Усі",
      sp: UG.V.sp || "Усі",
      dormOnly: !!UG.V.dormOnly
    };
    UG.save();
  };

  UG.emptyCompare = function () {
    return { unis: [], subjects: [], teachers: [], dorms: [] };
  };

  UG.compareState = function () {
    var P = UG.state.P;
    if (!P.compareByUser) P.compareByUser = {};
    var s = P.sess;
    if (!s || !s.e) {
      if (!P.compare) P.compare = UG.emptyCompare();
      return P.compare;
    }
    if (!P.compareByUser[s.e]) {
      P.compareByUser[s.e] = UG.emptyCompare();
    }
    P.compare = P.compareByUser[s.e];
    return P.compareByUser[s.e];
  };

  UG.clearCompareState = function () {
    var empty = UG.emptyCompare();
    var s = UG.state.P.sess;
    if (s && s.e) {
      if (!UG.state.P.compareByUser) UG.state.P.compareByUser = {};
      UG.state.P.compareByUser[s.e] = UG.emptyCompare();
    }
    UG.state.P.compare = empty;
  };

  UG.compareShareUrl = function () {
    var c = UG.compareState();
    var mode = UG.V.compareMode || "unis";
    var bag =
      mode === "subjects"
        ? c.subjects
        : mode === "teachers"
          ? c.teachers
          : mode === "dorms"
            ? c.dorms
            : c.unis;
    return (
      location.href.split("#")[0] +
      "#compare=" +
      encodeURIComponent(mode + ":" + (bag || []).join(","))
    );
  };

  UG.applyCompareShare = function (raw) {
    try {
      var decoded = decodeURIComponent(raw || "");
      var parts = decoded.split(":");
      var mode = parts[0] || "unis";
      var ids = (parts[1] || "")
        .split(",")
        .map(function (x) {
          return x.trim();
        })
        .filter(Boolean);
      if (["unis", "subjects", "teachers", "dorms"].indexOf(mode) === -1) return;
      UG.V.compareMode = mode;
      if (ids.length) UG.compareState()[mode] = ids.slice(0, 4);
      UG.save();
    } catch (e) {}
  };

  UG.st = function (n) {
    return '<span class="st">' + UG.f1(n) + " ★</span>";
  };

  UG.isTrustedAccount = function (email) {
    var p = UG.state.P.profiles[email];
    if (!p) return false;
    if (p.forceTrusted) return true;
    var age = Date.now() - (p.createdAt || 0);
    var days = age / (1000 * 60 * 60 * 24);
    return days >= 14 && (p.actions || 0) >= 2;
  };

  UG.bumpAction = function (email) {
    var p = UG.state.P.profiles[email];
    if (!p) return;
    p.actions = (p.actions || 0) + 1;
    if (UG.isTrustedAccount(email)) p.trust = "trusted";
    else p.trust = "novice";
  };

  UG.pushNotif = function (email, text, type) {
    UG.state.P.notifs.unshift({
      id: "n" + Date.now() + Math.random().toString(16).slice(2, 6),
      to: email || "*",
      text: text,
      type: type || "info",
      read: false,
      at: new Date().toISOString()
    });
    if (UG.state.P.notifs.length > 80) UG.state.P.notifs.length = 80;
  };

  UG.toast = function (msg) {
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 2600);
  };
})(window.UG);
