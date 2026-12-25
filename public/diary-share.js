(function() {
  var legacy = new URLSearchParams(window.location.search).get("token");
  var token = new URLSearchParams(window.location.hash.slice(1)).get("token") || legacy;
  var content = document.getElementById("content-area");
  var title = document.getElementById("title");
  var revision = 0, expiry, recheck, controller, previous;
  var api = document.querySelector('meta[name="diary-api"]').content + "/functions/v1/view-diary-share";
  var site = document.querySelector('meta[name="diary-site"]').content;

  function clear(message) {
    revision++;
    if (controller) controller.abort();
    clearTimeout(expiry);
    clearTimeout(recheck);
    previous = null;
    content.textContent = message;
    content.setAttribute("aria-busy", "false");
    title.textContent = "Shared Diary";
    document.title = "CalorieCue — Shared Diary";
  }

  if (!token || !/^(?:[A-Za-z0-9]{12}|[a-f0-9]{32})$/.test(token)) {
    clear("This link is incomplete. Ask the owner for a new one.");
    return;
  }
  if (legacy) history.replaceState(null, "", location.pathname + "#token=" + token);

  if (site !== location.origin) {
    clear("This diary link belongs to a different site. Ask the owner for a new one.");
    return;
  }

  async function refresh() {
    clearTimeout(recheck);
    if (document.hidden) return;
    var check = ++revision;
    if (controller) controller.abort();
    controller = new AbortController();
    content.setAttribute("aria-busy", "true");
    var slow = setTimeout(function() {
      var node = document.getElementById("slow-msg");
      if (node) node.style.display = "block";
    }, 3000);
    var timeout = setTimeout(function() {
      if (check === revision) controller.abort();
    }, 15000);
    try {
      var result = await fetch(api, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        credentials: "omit", redirect: "error", cache: "no-store", referrerPolicy: "no-referrer",
        signal: controller.signal, body: JSON.stringify({ token: token })
      });
      if (check !== revision) return;
      if (result.status === 404) {
        clear("This diary link has expired or been revoked.");
        return;
      }
      if (!result.ok) throw new Error("Unable to load diary");
      var data = await result.json();
      if (check !== revision) return;
      var end = Date.parse(data.expires_at);
      if (!(end > Date.now())) {
        clear("This diary link has expired or been revoked.");
        return;
      }
      clearTimeout(expiry);
      function checkExpiry() {
        var remaining = end - Date.now();
        if (remaining <= 0) clear("This diary link has expired.");
        else expiry = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
      }
      checkExpiry();
      // A revoked link must disappear from an open tab too. Avoid rebuilding
      // unchanged cards so the reader keeps their focus and expanded days.
      var serialized = JSON.stringify(data);
      if (serialized !== previous) renderData(data);
      previous = serialized;
      recheck = setTimeout(refresh, 60000);
      content.setAttribute("aria-busy", "false");
    } catch {
      if (check !== revision) return;
      clear("Couldn’t load this diary. Check your connection. ");
      var retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Retry";
      retry.onclick = function() { retry.disabled = true; refresh(); };
      content.appendChild(retry);
    } finally {
      clearTimeout(slow);
      clearTimeout(timeout);
    }
  }

  // Clear personal details from the back-forward cache and revalidate after
  // returning to the page. Stored copies and screenshots cannot be recalled.
  window.addEventListener("pagehide", function() { clear(""); });
  window.addEventListener("pageshow", function(event) { if (event.persisted) refresh(); });
  document.addEventListener("visibilitychange", function() {
    if (document.hidden) clear("");
    else refresh();
  });
  window.addEventListener("focus", function() {
    if (previous && content.getAttribute("aria-busy") !== "true") refresh();
  });
  window.addEventListener("hashchange", function() { clear(""); location.reload(); });
  refresh();

  function esc(t) {
    if (!t) return "";
    var d = document.createElement("div");
    d.appendChild(document.createTextNode(t));
    return d.innerHTML;
  }

  function formatDateShort(ds) {
    var d = new Date(ds + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  }

  function mealLabel(t) {
    return { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack", snacks: "Snacks" }[t] || "Other";
  }

  function foodName(e) {
    if (e.foods && e.foods.name) return e.foods.name;
    if (e.user_foods && e.user_foods.name) return e.user_foods.name;
    if (e.recipes && e.recipes.name) return e.recipes.name;
    return "Food entry";
  }

  function renderData(data) {
    var ds = data.daily_summaries || [];
    var entries = data.entries || [];
    var quickAdds = data.quick_add_entries || [];
    var daysRange = data.days_range;
    if (![7, 30].includes(daysRange) || ![entries, quickAdds, ds].every(function(rows) {
      return Array.isArray(rows) && rows.every(function(row) { return /^\d{4}-\d{2}-\d{2}$/.test(row.date); });
    })) throw new Error("Invalid data");

    if (ds.length > daysRange || !ds.every(function(day) {
      return [day.calories, day.protein, day.carbs, day.fat].every(Number.isFinite);
    })) throw new Error("Invalid summary");
    document.getElementById("title").textContent = "Food Diary \u2014 Last " + daysRange + " Days";
    document.title = "CalorieCue \u2014 Last " + daysRange + " Days";

    // Summary banner
    var totalCals = 0, totalP = 0, totalC = 0, totalF = 0;
    for (var i = 0; i < ds.length; i++) {
      totalCals += ds[i].calories; totalP += ds[i].protein;
      totalC += ds[i].carbs; totalF += ds[i].fat;
    }
    var days = ds.length;
    var avgCals = days ? Math.round(totalCals / days) : 0;
    var avgP = days ? Math.round(totalP / days) : 0;
    var avgC = days ? Math.round(totalC / days) : 0;
    var avgF = days ? Math.round(totalF / days) : 0;

    var html = '<div class="summary-banner">' +
      '<div class="summary-label">' + daysRange + '-Day Summary</div>' +
      '<div class="summary-hero">' +
      '<div class="summary-stat"><span class="summary-big green">' + totalCals + '</span><span class="summary-sub">total cal</span></div>' +
      '<div class="summary-divider"></div>' +
      '<div class="summary-stat"><span class="summary-big">' + avgCals + '</span><span class="summary-sub">daily avg</span></div>' +
      '</div>' +
      '<div class="summary-macros">' +
      '<div class="summary-macro"><span class="summary-macro-label">Protein</span><span class="summary-macro-val">' + totalP + 'g</span><span class="summary-macro-avg">~' + avgP + 'g/day</span></div>' +
      '<div class="summary-macro"><span class="summary-macro-label">Carbs</span><span class="summary-macro-val">' + totalC + 'g</span><span class="summary-macro-avg">~' + avgC + 'g/day</span></div>' +
      '<div class="summary-macro"><span class="summary-macro-label">Fat</span><span class="summary-macro-val">' + totalF + 'g</span><span class="summary-macro-avg">~' + avgF + 'g/day</span></div>' +
      '</div></div>';

    // Group entries by date
    var byDate = {};
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!byDate[e.date]) byDate[e.date] = [];
      byDate[e.date].push(e);
    }
    var qByDate = {};
    for (var i = 0; i < quickAdds.length; i++) {
      var q = quickAdds[i];
      if (!qByDate[q.date]) qByDate[q.date] = [];
      qByDate[q.date].push(q);
    }
    var summaryMap = {};
    for (var i = 0; i < ds.length; i++) summaryMap[ds[i].date] = ds[i];

    var allDatesSet = {};
    for (var k in byDate) allDatesSet[k] = true;
    for (var k in qByDate) allDatesSet[k] = true;
    var allDates = Object.keys(allDatesSet).sort(function(a, b) { return b.localeCompare(a); });

    if (allDates.length === 0) {
      document.getElementById("content-area").innerHTML =
        '<p class="empty">No diary entries found for this period.</p>';
      return;
    }

    // Pill bar
    var pillDates = allDates.slice().reverse();
    var pills = "";
    for (var i = 0; i < pillDates.length; i++) {
      var pd = new Date(pillDates[i] + "T00:00:00");
      var day = pd.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 3);
      var num = pd.getDate();
      pills += '<button type="button" class="pill" aria-label="' + esc(formatDateShort(pillDates[i])) + '" data-date="' + pillDates[i] + '"><span class="pill-day">' + day + '</span><span class="pill-num">' + num + '</span></button>';
    }
    var fitCls = allDates.length <= 7 ? " fit" : "";
    html += '<div class="pill-bar' + fitCls + '" id="pill-bar">' + pills + '</div>';

    // Day cards
    var mealOrder = ["breakfast", "lunch", "dinner", "snack"];
    for (var di = 0; di < allDates.length; di++) {
      var date = allDates[di];
      var sm = summaryMap[date];
      var dayEntries = byDate[date] || [];
      var dayQA = qByDate[date] || [];

      // Group by meal
      var mealGroups = Object.create(null);
      for (var ei = 0; ei < dayEntries.length; ei++) {
        var mt = dayEntries[ei].meal_type;
        if (!mealGroups[mt]) mealGroups[mt] = [];
        mealGroups[mt].push(dayEntries[ei]);
      }
      var sortedMeals = Object.keys(mealGroups).sort(function(a, b) {
        var ai = mealOrder.indexOf(a); if (ai < 0) ai = 99;
        var bi = mealOrder.indexOf(b); if (bi < 0) bi = 99;
        return ai - bi;
      });

      var mealsHtml = "";
      for (var mi = 0; mi < sortedMeals.length; mi++) {
        var mt = sortedMeals[mi];
        var items = mealGroups[mt];
        var itemsHtml = "";
        for (var ii = 0; ii < items.length; ii++) {
          var item = items[ii];
          var cals = Math.round(item.logged_calories || 0);
          var brand = (item.foods && item.foods.brand) ? ' <span class="brand">' + esc(item.foods.brand) + '</span>' : '';
          var srv = (item.servings && item.servings !== 1) ? ' <span class="servings">\u00d7' + Number(item.servings) + '</span>' : '';
          itemsHtml += '<div class="item"><span class="item-name">' + esc(foodName(item)) + brand + srv + '</span><span class="item-cals">' + cals + ' cal</span></div>';
        }
        mealsHtml += '<div class="meal"><h3>' + esc(mealLabel(mt)) + '</h3>' + itemsHtml + '</div>';
      }

      // Quick adds
      if (dayQA.length > 0) {
        var qaHtml = "";
        for (var qi = 0; qi < dayQA.length; qi++) {
          var qe = dayQA[qi];
          var qCals = Math.round(qe.calories || 0);
          var qText = qe.description ? esc(qe.description) : "Quick add";
          qaHtml += '<div class="item"><span class="item-name">' + qText + '</span><span class="item-cals">' + qCals + ' cal</span></div>';
        }
        mealsHtml += '<div class="meal"><h3>Quick Adds</h3>' + qaHtml + '</div>';
      }

      var c = sm ? sm.calories : 0;
      var p = sm ? sm.protein : 0;
      var cb = sm ? sm.carbs : 0;
      var f = sm ? sm.fat : 0;

      var openAttr = di === 0 ? " open" : "";
      html += '<details class="card" id="day-' + date + '"' + openAttr + '>' +
        '<summary class="card-header"><h2>' + formatDateShort(date) + '</h2>' +
        '<div class="day-totals"><span class="total-cals">' + c + ' cal</span>' +
        '<span class="macro"><span class="macro-label">P</span> <span class="macro-val">' + p + 'g</span></span>' +
        '<span class="macro"><span class="macro-label">C</span> <span class="macro-val">' + cb + 'g</span></span>' +
        '<span class="macro"><span class="macro-label">F</span> <span class="macro-val">' + f + 'g</span></span>' +
        '</div></summary><div class="card-body">' + mealsHtml + '</div></details>';
    }

    document.getElementById("content-area").innerHTML = html;

    // Wire up pill bar interactivity
    var pillEls = document.querySelectorAll(".pill");
    var activePill = null;
    var first = document.querySelector('.pill[data-date="' + allDates[0] + '"]');
    if (first) { first.className = "pill active"; first.setAttribute("aria-current", "date"); activePill = first; }
    var bar = document.getElementById("pill-bar");
    if (bar && first) bar.scrollLeft = bar.scrollWidth;

    function selectPill(pill) {
      if (activePill) { activePill.className = "pill"; activePill.removeAttribute("aria-current"); }
      pill.className = "pill active";
      pill.setAttribute("aria-current", "date");
      activePill = pill;
      pill.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }

    for (var i = 0; i < pillEls.length; i++) {
      pillEls[i].addEventListener("click", function() {
        var date = this.getAttribute("data-date");
        var card = document.getElementById("day-" + date);
        if (!card) return;
        selectPill(this);
        card.setAttribute("open", "");
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    var cardEls = document.querySelectorAll("details.card");
    for (var j = 0; j < cardEls.length; j++) {
      cardEls[j].addEventListener("toggle", function() {
        if (!this.hasAttribute("open")) return;
        var date = this.id.replace("day-", "");
        var pill = document.querySelector('.pill[data-date="' + date + '"]');
        if (pill) selectPill(pill);
      });
    }
  }
})();
