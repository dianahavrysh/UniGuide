window.UG = window.UG || {};

(function (UG) {
  UG.charterPg = function () {
    return (
      "<h1>Хартія незалежності</h1>" +
      '<div class="card"><p>Платні функції університетів <b>не впливають</b> на рейтинг, порядок у Топах і висновки помічника.</p>' +
      "<p>Університет <b>не може видаляти</b> відгуки й <b>не купує</b> висновки. Він може відповісти.</p>" +
      "<p>Реклама (коли з’явиться) буде позначена і <b>не стоїть</b> у стрічці відгуків.</p>" +
      "<p>Жоден клієнт не дає понад <b>20% доходу</b> платформи.</p></div>" +
      '<p class="mut">Публічний документ прототипу UniGuide · UC-K1</p>'
    );
  };

  UG.adminPg = function () {
    var share = UG.state.P.revenueShare;
    var rows = Object.keys(share)
      .map(function (k) {
        var pct = Math.round(share[k] * 100);
        var warn = share[k] >= 0.18;
        return (
          '<div class="bar"><span>' +
          UG.E(UG.un(k).n) +
          '</span><i><u style="width:' +
          pct +
          '%;background:' +
          (warn ? "var(--neg)" : "var(--brand)") +
          '"></u></i><span>' +
          pct +
          "%" +
          (warn ? " ⚠" : "") +
          "</span></div>"
        );
      })
      .join("");
    return (
      "<h1>Адмін-панель</h1>" +
      '<div class="card"><h3>Концентрація доходу</h3>' +
      rows +
      '<p class="mut">Попередження з 18%, блок нових договорів понад 20% (демо).</p></div>' +
      '<div class="card"><h3>Витрати AI</h3><p>Частка витрат: ' +
      Math.round(UG.state.P.aiSpend * 100) +
      '% доходу. ' +
      (UG.state.P.aiSpend > 0.2
        ? '<span class="err">Перевищено 20% — сповіщення</span>'
        : "У нормі.") +
      '</p><button class="btn ghost sm" data-act="simAiSpend">Симулювати перевищення</button></div>' +
      '<div class="card"><h3>Звіт про прозорість (річний, демо)</h3>' +
      "<p>Видалено відгуків за порушення: " +
      UG.state.P.queue.filter(function (q) {
        return q.status === "rejected";
      }).length +
      "</p>" +
      "<p>Скарги: " +
      UG.state.P.reports.length +
      " · Апеляції: " +
      UG.state.P.appeals.length +
      "</p>" +
      '<button class="btn ghost" data-act="printReport">Друкувати / PDF</button></div>'
    );
  };
})(window.UG);
