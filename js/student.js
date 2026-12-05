window.UG = window.UG || {};

(function (UG) {
  /* Student-specific pages: myReviewsPg in catalog; invite in auth profile */
  UG.toggleSave = function (kind, id) {
    var s = UG.state.P.sess;
    if (!s) {
      UG.toast("Увійдіть, щоб зберегти");
      return;
    }
    if (!UG.state.P.saved[s.e])
      UG.state.P.saved[s.e] = { unis: [], subjects: [], teachers: [], dorms: [], viewed: [] };
    var arr = UG.state.P.saved[s.e][kind] || (UG.state.P.saved[s.e][kind] = []);
    var i = arr.indexOf(id);
    if (i > -1) arr.splice(i, 1);
    else arr.push(id);
    UG.save();
  };

  UG.toggleSub = function (uniId) {
    var s = UG.state.P.sess;
    if (!UG.state.P.subs[s.e]) UG.state.P.subs[s.e] = { unis: [], topics: [] };
    var arr = UG.state.P.subs[s.e].unis;
    if (arr.length >= 5 && arr.indexOf(uniId) === -1) {
      UG.toast("Максимум 5 підписок");
      return;
    }
    var i = arr.indexOf(uniId);
    if (i > -1) arr.splice(i, 1);
    else arr.push(uniId);
    UG.save();
    UG.toast(i > -1 ? "Підписку скасовано" : "Підписано на новини");
  };

  UG.toggleTopicSub = function (topic) {
    var s = UG.state.P.sess;
    if (!s) {
      UG.toast("Увійдіть, щоб підписатися");
      return;
    }
    if (!UG.state.P.subs[s.e]) UG.state.P.subs[s.e] = { unis: [], topics: [] };
    var arr = UG.state.P.subs[s.e].topics;
    var i = arr.indexOf(topic);
    if (i > -1) arr.splice(i, 1);
    else arr.push(topic);
    UG.save();
    UG.toast(i > -1 ? "Тему прибрано" : "Підписано на тему «" + topic + "»");
  };

  UG.hasPlus = function (email) {
    if (UG.enforcePlusGrace) UG.enforcePlusGrace(email);
    return !!UG.state.P.plus[email];
  };
})(window.UG);
