window.UG = window.UG || {};

(function (UG) {
  /* News rendering lives in catalog.newsHtml; calendar events in catalog.calendarPg */
  UG.addNews = function (draft) {
    var s = UG.state.P.sess;
    var h = (UG.$("#nh").value || "").trim();
    if (!h) return;
    UG.state.N.push({
      u: s.u,
      t: UG.V.nt2 || "Вступ",
      h: h.slice(0, 120),
      body: ((UG.$("#nb") && UG.$("#nb").value) || "").slice(0, 400),
      d: UG.nowMonth(),
      pinned: false,
      draft: !!draft
    });
    UG.save();
  };
})(window.UG);
