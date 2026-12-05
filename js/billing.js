window.UG = window.UG || {};

(function (UG) {
  UG.enforcePlusGrace = function (email) {
    if (!email) return;
    var until = UG.state.P.plus[email + "_grace"];
    if (!until) return;
    if (Date.now() > until) {
      delete UG.state.P.plus[email];
      delete UG.state.P.plus[email + "_grace"];
      UG.pushNotif(email, "Пільговий період Plus закінчився — оновіть оплату", "billing");
      UG.save();
    }
  };

  UG.handleBillingAct = function (a, d) {
    var s = UG.state.P.sess;
    if (a === "buyPlus") {
      UG.state.P.plus[s.e] = d.v || "month";
      delete UG.state.P.plus[s.e + "_grace"];
      UG.V.lim = 0;
      UG.pushNotif(s.e, "Plus активовано (демо-оплата)", "ok");
      UG.save();
      UG.toast("Plus активний");
      return true;
    }
    if (a === "failPlus") {
      UG.state.P.plus[s.e] = "grace";
      UG.state.P.plus[s.e + "_grace"] = Date.now() + 3 * 24 * 60 * 60 * 1000;
      UG.toast("Оплата не пройшла — пільговий період 3 дні");
      UG.save();
      return true;
    }
    if (a === "cancelPlus") {
      delete UG.state.P.plus[s.e];
      delete UG.state.P.plus[s.e + "_grace"];
      UG.save();
      UG.toast("Підписку скасовано");
      return true;
    }
    if (a === "plus") {
      UG.state.P.plus[s.e] = 1;
      UG.V.lim = 0;
      UG.save();
      return true;
    }
    if (a === "plan") {
      UG.state.P.plan[s.u] = d.v;
      if (d.v === "start" || d.v === "pro") UG.state.P.extended[s.u] = true;
      UG.save();
      UG.toast("Тариф оновлено (демо)");
      return true;
    }
    return false;
  };
})(window.UG);
