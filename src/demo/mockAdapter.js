import { createSeedState } from "./seedData";

const STORAGE_KEY = "tally_demo_db_v1";
const DEMO_FLAG_KEY = "tally_demo_mode";
const DEMO_SIGNED_OUT_KEY = "tally_demo_signed_out";
export const DEMO_TOKEN = "demo-local-jwt-token";

export function isDemoMode() {
  if (typeof window !== "undefined") {
    const search = window.location.search || "";
    if (search.indexOf("mode=live") !== -1) {
      return false;
    }
    if (search.indexOf("mode=demo") !== -1) {
      return true;
    }
    if (localStorage.getItem(DEMO_FLAG_KEY) === "true") {
      return true;
    }
    const host = window.location.hostname || "";
    if (host.endsWith("lushan.tech") || host.endsWith("github.io")) {
      return true;
    }
  }
  return process.env.VUE_APP_DEMO_MODE === "true";
}

export function enableDemoMode() {
  localStorage.setItem(DEMO_FLAG_KEY, "true");
  sessionStorage.removeItem(DEMO_SIGNED_OUT_KEY);
}

export function markDemoSignedOut() {
  sessionStorage.setItem(DEMO_SIGNED_OUT_KEY, "1");
}

export function clearDemoSignedOut() {
  sessionStorage.removeItem(DEMO_SIGNED_OUT_KEY);
}

export function isDemoSignedOut() {
  return sessionStorage.getItem(DEMO_SIGNED_OUT_KEY) === "1";
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.bills)) {
        return parsed;
      }
    }
  } catch (e) {
    // Fall through to seed state
  }
  const seed = createSeedState();
  saveDb(seed);
  return seed;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    // Ignore quota errors in private browsing
  }
}

export function resetDemoData() {
  const seed = createSeedState();
  saveDb(seed);
  return seed;
}

export function ensureDemoSession(store) {
  if (!isDemoMode() || isDemoSignedOut()) {
    return false;
  }
  if (!store.getters.getToken) {
    const db = loadDb();
    store.commit("setToken", DEMO_TOKEN);
    store.commit("setUserInfo", clone(db.currentUser));
    return true;
  }
  if (!store.getters.getUserInfo) {
    const db = loadDb();
    store.commit("setUserInfo", clone(db.currentUser));
  }
  return false;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function pad2(n) {
  return n < 10 ? "0" + n : String(n);
}

function nowDatetime() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function ok(config, data, extra = {}) {
  return Promise.resolve({
    data: Object.assign({ code: 200, message: "操作成功", data }, extra),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: {}
  });
}

function blobOk(config, csvText) {
  return Promise.resolve({
    data: new Blob(["\uFEFF" + csvText], { type: "text/csv;charset=utf-8;" }),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: {}
  });
}

function parseBody(raw) {
  if (!raw) return {};
  if (typeof URLSearchParams !== "undefined" && raw instanceof URLSearchParams) {
    const out = {};
    raw.forEach((v, k) => {
      out[k] = v;
    });
    return out;
  }
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch (e) {
      const out = {};
      raw.split("&").forEach((pair) => {
        const idx = pair.indexOf("=");
        if (idx > -1) {
          out[decodeURIComponent(pair.slice(0, idx))] = decodeURIComponent(pair.slice(idx + 1));
        }
      });
      return out;
    }
  }
  return raw;
}

function buildBillTypeTree(billTypes) {
  const roots = billTypes
    .filter((t) => !t.parentId || t.parentId === 0)
    .sort((a, b) => (a.weight || 0) - (b.weight || 0))
    .map((r) => {
      const children = billTypes
        .filter((c) => c.parentId === r.id)
        .sort((a, b) => (a.weight || 0) - (b.weight || 0))
        .map((c) => clone(c));
      const node = clone(r);
      if (children.length > 0) {
        node.children = children;
      }
      return node;
    });
  return roots;
}

function buildPermissionTree(permissions) {
  const roots = permissions
    .filter((p) => !p.parentId || p.parentId === 0)
    .sort((a, b) => (a.weight || 0) - (b.weight || 0))
    .map((r) => {
      const children = permissions
        .filter((c) => c.parentId === r.id)
        .sort((a, b) => (a.weight || 0) - (b.weight || 0))
        .map((c) => clone(c));
      const node = clone(r);
      if (children.length > 0) node.children = children;
      return node;
    });
  return roots;
}

function resolveBillTypeVO(db, billTypeId, flow) {
  const type = db.billTypes.find((t) => t.id === billTypeId);
  if (!type) {
    if (flow === "TRANSFER") {
      return { id: 800, parentId: 0, billTypeName: "账户转账", billTypeFullName: "账户转账", icon: "bank-transfer" };
    }
    return { id: null, parentId: 0, billTypeName: "未分类", billTypeFullName: "未分类", icon: "help" };
  }
  if (type.parentId && type.parentId !== 0) {
    const parent = db.billTypes.find((t) => t.id === type.parentId);
    return {
      id: type.id,
      parentId: type.parentId,
      billTypeName: type.billTypeName,
      billTypeFullName: parent ? `${parent.billTypeName} - ${type.billTypeName}` : type.billTypeName,
      icon: type.icon || (parent && parent.icon) || "help"
    };
  }
  return {
    id: type.id,
    parentId: 0,
    billTypeName: type.billTypeName,
    billTypeFullName: type.billTypeName,
    icon: type.icon || "help"
  };
}

function applyBillBalanceEffect(db, bill, sign) {
  const amt = Number(bill.amount) || 0;
  if (bill.flow === "OUT" && bill.outAccountId) {
    const acc = db.accounts.find((a) => a.id === bill.outAccountId);
    if (acc) acc.amount = round2(acc.amount - sign * amt);
  } else if (bill.flow === "IN" && bill.inAccountId) {
    const acc = db.accounts.find((a) => a.id === bill.inAccountId);
    if (acc) acc.amount = round2(acc.amount + sign * amt);
  } else if (bill.flow === "TRANSFER") {
    const outAcc = db.accounts.find((a) => a.id === bill.outAccountId);
    const inAcc = db.accounts.find((a) => a.id === bill.inAccountId);
    if (outAcc) outAcc.amount = round2(outAcc.amount - sign * amt);
    if (inAcc) inAcc.amount = round2(inAcc.amount + sign * amt);
  }
}

function computeAccountStats(accounts) {
  let assets = 0;
  let liabilities = 0;
  accounts.forEach((a) => {
    const val = Number(a.amount) || 0;
    if (val >= 0) assets += val;
    else liabilities += Math.abs(val);
  });
  return {
    assets: round2(assets),
    liabilities: round2(liabilities),
    netAssets: round2(assets - liabilities)
  };
}

function computeBillStatData(db, dateQueryString) {
  const q = dateQueryString || new Date().toISOString().slice(0, 7);
  const isMonth = q.length >= 7;
  const matched = db.bills.filter((b) => (b.billDate || "").startsWith(q));

  let totalExp = 0;
  let totalInc = 0;
  matched.forEach((b) => {
    const amt = Number(b.amount) || 0;
    if (b.flow === "OUT") totalExp += amt;
    else if (b.flow === "IN") totalInc += amt;
  });
  totalExp = round2(totalExp);
  totalInc = round2(totalInc);
  const totalAmount = round2(totalInc - totalExp);

  const buckets = [];
  if (isMonth) {
    const [y, m] = q.split("-").map(Number);
    const days = new Date(y, m, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${pad2(m)}-${pad2(d)}`;
      buckets.push({ key, label: `${pad2(m)}-${pad2(d)}`, expenditure: 0, income: 0, amount: 0 });
    }
  } else {
    const y = Number(q);
    for (let m = 1; m <= 12; m++) {
      const key = `${y}-${pad2(m)}`;
      buckets.push({ key, label: `${pad2(m)}月`, expenditure: 0, income: 0, amount: 0 });
    }
  }

  matched.forEach((b) => {
    const amt = Number(b.amount) || 0;
    const key = isMonth ? b.billDate : (b.billDate || "").slice(0, 7);
    const bucket = buckets.find((bk) => bk.key === key);
    if (!bucket) return;
    if (b.flow === "OUT") bucket.expenditure = round2(bucket.expenditure + amt);
    else if (b.flow === "IN") bucket.income = round2(bucket.income + amt);
    bucket.amount = round2(bucket.income - bucket.expenditure);
  });

  const denom = isMonth ? buckets.length : 12;
  const billSummaryData = {
    expenditure: totalExp,
    income: totalInc,
    amount: totalAmount,
    averageExpenditure: round2(totalExp / denom),
    averageIncome: round2(totalInc / denom),
    averageAmount: round2(totalAmount / denom)
  };

  const billTableByDate = {
    datetimeStringList: buckets.map((b) => b.label),
    expenditureList: buckets.map((b) => b.expenditure),
    incomeList: buckets.map((b) => b.income),
    amountList: buckets.map((b) => b.amount)
  };

  const billGroupByDateList = buckets
    .map((b) => ({
      groupName: b.key,
      expenditure: b.expenditure,
      income: b.income,
      amount: b.amount
    }))
    .reverse();

  function buildFlowGroups(flow, total) {
    const flowBills = matched.filter((b) => b.flow === flow);
    const rootMap = {};
    flowBills.forEach((b) => {
      const amt = Number(b.amount) || 0;
      const t = db.billTypes.find((x) => x.id === b.billTypeId);
      const parent = t && t.parentId && t.parentId !== 0
        ? db.billTypes.find((x) => x.id === t.parentId)
        : t;
      const rootId = parent ? parent.id : 0;
      const rootName = parent ? parent.billTypeName : "未分类";
      const rootIcon = (parent && parent.icon) || "help";

      if (!rootMap[rootId]) {
        rootMap[rootId] = { billTypeName: rootName, icon: rootIcon, sum: 0, count: 0, percentage: 0, childMap: {} };
      }
      const r = rootMap[rootId];
      r.sum = round2(r.sum + amt);
      r.count += 1;

      const childId = t ? t.id : 0;
      const childName = t ? t.billTypeName : "未分类";
      const childIcon = (t && t.icon) || rootIcon;
      if (!r.childMap[childId]) {
        r.childMap[childId] = { billTypeName: childName, icon: childIcon, sum: 0, count: 0, percentage: 0 };
      }
      r.childMap[childId].sum = round2(r.childMap[childId].sum + amt);
      r.childMap[childId].count += 1;
    });

    return Object.values(rootMap)
      .sort((a, b) => b.sum - a.sum)
      .map((r) => {
        const children = Object.values(r.childMap)
          .sort((a, b) => b.sum - a.sum)
          .map((c) => ({
            billTypeName: c.billTypeName,
            icon: c.icon,
            sum: c.sum,
            count: c.count,
            percentage: r.sum > 0 ? round2((c.sum * 100) / r.sum) : 0
          }));
        return {
          billTypeName: r.billTypeName,
          icon: r.icon,
          sum: r.sum,
          count: r.count,
          percentage: total > 0 ? round2((r.sum * 100) / total) : 0,
          children
        };
      });
  }

  const currentNet = computeAccountStats(db.accounts).netAssets;
  const netAssetList = [];
  let running = currentNet;
  for (let i = buckets.length - 1; i >= 0; i--) {
    netAssetList.unshift(round2(running));
    running = round2(running - buckets[i].amount);
  }

  return {
    billSummaryData,
    billGroupByDateList,
    billTableByDate,
    billGroupByBillType: {
      expenditure: buildFlowGroups("OUT", totalExp),
      income: buildFlowGroups("IN", totalInc)
    },
    netAssetTrendMap: {
      datetimeStringList: buckets.map((b) => b.label),
      netAssetList
    }
  };
}

function buildMonitorSeries(points, labelPrefix) {
  const datetime = [];
  const cpu = [];
  const internetRX = [];
  const internetTX = [];
  const BPSRead = [];
  const BPSWrite = [];
  for (let i = 0; i < points; i++) {
    datetime.push(`${labelPrefix}${pad2(i)}`);
    cpu.push(round2(12 + Math.sin(i * 0.7) * 6 + (i % 4) * 1.4));
    internetRX.push(round2(180 + Math.cos(i * 0.5) * 45 + (i % 5) * 12));
    internetTX.push(round2(110 + Math.sin(i * 0.6) * 35 + (i % 3) * 10));
    BPSRead.push(round2(240 + (i % 6) * 28));
    BPSWrite.push(round2(160 + (i % 5) * 22));
  }
  return { datetime, cpu, internetRX, internetTX, BPSRead, BPSWrite };
}

export function demoMockAdapter(config) {
  const db = loadDb();
  const method = (config.method || "get").toLowerCase();
  let rawUrl = config.url || "";
  if (config.baseURL && rawUrl.startsWith(config.baseURL)) {
    rawUrl = rawUrl.slice(config.baseURL.length);
  }
  rawUrl = rawUrl.replace(/^https?:\/\/[^/]+/, "");
  const [path, queryStr = ""] = rawUrl.split("?");
  const body = parseBody(config.data);

  // ---------- Auth & User ----------
  if (method === "post" && path === "/user/signIn") {
    clearDemoSignedOut();
    return ok(config, {
      token: DEMO_TOKEN,
      lastSignInDateTime: nowDatetime()
    });
  }
  if (method === "get" && path === "/user/sendVerificationCode") {
    return ok(config, "123456");
  }
  if (method === "post" && path === "/user/signUp") {
    return ok(config, "注册成功（Demo 模式）");
  }
  if (method === "put" && path === "/user/changePassword") {
    return ok(config, "密码修改成功（Demo 模式）");
  }
  if (method === "get" && path === "/user/getUserInfo") {
    return ok(config, clone(db.currentUser));
  }
  if (method === "put" && path === "/user/updateUserInfo") {
    Object.assign(db.currentUser, body);
    const idx = db.users.findIndex((u) => u.id === db.currentUser.id);
    if (idx >= 0) Object.assign(db.users[idx], body);
    saveDb(db);
    return ok(config, clone(db.currentUser));
  }
  if (method === "delete" && path === "/user/cancelUser") {
    markDemoSignedOut();
    return ok(config, true);
  }

  // ---------- Bills ----------
  if (method === "post" && path === "/bill/listUserBill") {
    const qMonth = body.dateQueryString || "";
    const kw = (body.description || "").trim().toLowerCase();
    const filtered = db.bills
      .filter((b) => !qMonth || (b.billDate || "").startsWith(qMonth))
      .map((b) => Object.assign(clone(b), { billTypeVO: resolveBillTypeVO(db, b.billTypeId, b.flow) }))
      .filter((b) => {
        if (!kw) return true;
        const desc = (b.description || "").toLowerCase();
        const typeName = (b.billTypeVO.billTypeFullName || "").toLowerCase();
        return desc.includes(kw) || typeName.includes(kw);
      })
      .sort((a, b) => (b.billDate || "").localeCompare(a.billDate || "") || b.id - a.id);

    const groupMap = {};
    let totalExp = 0;
    let totalInc = 0;
    filtered.forEach((b) => {
      const d = b.billDate || "未知日期";
      if (!groupMap[d]) {
        groupMap[d] = { groupName: d, amount: 0, list: [] };
      }
      groupMap[d].list.push(b);
      const amt = Number(b.amount) || 0;
      if (b.flow === "OUT") {
        groupMap[d].amount = round2(groupMap[d].amount - amt);
        totalExp += amt;
      } else if (b.flow === "IN") {
        groupMap[d].amount = round2(groupMap[d].amount + amt);
        totalInc += amt;
      }
    });

    const billList = Object.values(groupMap).sort((a, b) => b.groupName.localeCompare(a.groupName));
    return ok(config, {
      billList,
      billSummaryData: {
        expenditure: round2(totalExp),
        income: round2(totalInc),
        amount: round2(totalInc - totalExp)
      }
    });
  }

  if (method === "post" && path === "/bill/saveBill") {
    const bill = {
      id: ++db.nextId,
      userId: db.currentUser.id,
      flow: body.flow || "OUT",
      amount: round2(body.amount),
      description: body.description || "",
      billDate: body.billDate || new Date().toISOString().slice(0, 10),
      billTypeId: body.flow === "TRANSFER" ? 800 : Number(body.billTypeId) || 101,
      inAccountId: body.inAccountId ? Number(body.inAccountId) : null,
      outAccountId: body.outAccountId ? Number(body.outAccountId) : null
    };
    db.bills.unshift(bill);
    applyBillBalanceEffect(db, bill, 1);
    saveDb(db);
    return ok(config, clone(bill));
  }

  if (method === "put" && path === "/bill/updateBill") {
    const idx = db.bills.findIndex((b) => b.id === body.id);
    if (idx >= 0) {
      applyBillBalanceEffect(db, db.bills[idx], -1);
      const updated = Object.assign({}, db.bills[idx], {
        flow: body.flow || db.bills[idx].flow,
        amount: round2(body.amount),
        description: body.description || "",
        billDate: body.billDate || db.bills[idx].billDate,
        billTypeId: body.flow === "TRANSFER" ? 800 : Number(body.billTypeId) || db.bills[idx].billTypeId,
        inAccountId: body.inAccountId ? Number(body.inAccountId) : null,
        outAccountId: body.outAccountId ? Number(body.outAccountId) : null
      });
      db.bills.splice(idx, 1, updated);
      applyBillBalanceEffect(db, updated, 1);
      saveDb(db);
    }
    return ok(config, true);
  }

  if (method === "delete" && path.startsWith("/bill/removeBill/")) {
    const id = Number(path.split("/").pop());
    const idx = db.bills.findIndex((b) => b.id === id);
    if (idx >= 0) {
      applyBillBalanceEffect(db, db.bills[idx], -1);
      db.bills.splice(idx, 1);
      saveDb(db);
    }
    return ok(config, true);
  }

  if (method === "post" && path === "/bill/listRecentBillDescription") {
    const list = db.bills
      .filter((b) => (!body.flow || b.flow === body.flow) && b.description)
      .filter((b) => !body.billTypeId || b.billTypeId === body.billTypeId)
      .map((b) => b.description);
    const unique = Array.from(new Set(list)).slice(0, 6);
    if (unique.length === 0) {
      unique.push("公司食堂午饭", "拿铁咖啡", "地铁通勤", "日用品采购");
    }
    return ok(config, unique);
  }

  if (method === "post" && path === "/bill/getBillStatData") {
    return ok(config, computeBillStatData(db, body.dateQueryString));
  }

  // ---------- Budgets ----------
  if (method === "post" && path === "/budget/listUserBudget") {
    const list = db.budgets.filter((b) => !body.dateString || b.dateString === body.dateString);
    return ok(config, clone(list));
  }
  if (method === "post" && path === "/budget/saveBudget") {
    const item = {
      id: ++db.nextId,
      userId: db.currentUser.id,
      amount: round2(body.amount),
      dateString: body.dateString
    };
    db.budgets.push(item);
    saveDb(db);
    return ok(config, clone(item));
  }
  if (method === "put" && path === "/budget/updateBudget") {
    const item = db.budgets.find((b) => b.id === body.id);
    if (item) {
      item.amount = round2(body.amount);
      saveDb(db);
    }
    return ok(config, true);
  }

  // ---------- Accounts ----------
  if (method === "get" && path === "/account/listUserAccount") {
    const order = ["CAPITAL", "CREDIT", "RECHARGE", "FINANCIAL", "RECEIVABLE", "PAYABLE"];
    const accountInfoList = order
      .map((type) => {
        const list = db.accounts.filter((a) => a.type === type).map((a) => clone(a));
        const amount = round2(list.reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0));
        return { type, amount, list };
      })
      .filter((g) => g.list.length > 0);
    return ok(config, {
      accountInfoList,
      accountStat: computeAccountStats(db.accounts)
    });
  }
  if (method === "get" && path === "/account/listUserAllAccount") {
    return ok(config, clone(db.accounts));
  }
  if (method === "post" && path === "/account/saveAccount") {
    const acc = {
      id: ++db.nextId,
      userId: db.currentUser.id,
      accountName: body.accountName || "新账户",
      description: body.description || "",
      type: body.type || "CAPITAL",
      icon: body.icon || "wallet",
      amount: round2(body.amount)
    };
    db.accounts.push(acc);
    saveDb(db);
    return ok(config, clone(acc));
  }
  if (method === "put" && path === "/account/updateAccount") {
    const idx = db.accounts.findIndex((a) => a.id === body.id);
    if (idx >= 0) {
      db.accounts.splice(idx, 1, Object.assign({}, db.accounts[idx], body, { amount: round2(body.amount) }));
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "delete" && path.startsWith("/account/removeAccount/")) {
    const id = Number(path.split("/").pop());
    db.accounts = db.accounts.filter((a) => a.id !== id);
    saveDb(db);
    return ok(config, true);
  }

  // ---------- Bill Types (User & Default) ----------
  if (method === "get" && (path === "/billType/listUserBillTypeTree" || path === "/billType/listDefaultBillTypeTree")) {
    return ok(config, buildBillTypeTree(db.billTypes));
  }
  if (method === "post" && (path === "/billType/listBillType" || path === "/billType/listDefaultBillType")) {
    const list = db.billTypes.filter((t) => {
      if (body.parentId !== undefined && body.parentId !== null && t.parentId !== body.parentId) return false;
      if (body.flow && t.flow !== body.flow) return false;
      return true;
    });
    return ok(config, clone(list));
  }
  if (method === "post" && (path === "/billType/saveBillType" || path === "/billType/saveDefaultBillType")) {
    const bt = {
      id: ++db.nextId,
      parentId: Number(body.parentId) || 0,
      weight: Number(body.weight) || db.billTypes.length + 1,
      billTypeName: body.billTypeName || "新类别",
      icon: body.icon || "help",
      flow: body.flow || "OUT",
      version: 1
    };
    db.billTypes.push(bt);
    saveDb(db);
    return ok(config, clone(bt));
  }
  if (method === "put" && (path === "/billType/updateBillType" || path === "/billType/updateDefaultBillType")) {
    const idx = db.billTypes.findIndex((t) => t.id === body.id);
    if (idx >= 0) {
      db.billTypes.splice(idx, 1, Object.assign({}, db.billTypes[idx], body));
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "delete" && (path.startsWith("/billType/removeBillType/") || path.startsWith("/billType/removeDefaultBillType/"))) {
    const id = Number(path.split("/").pop());
    db.billTypes = db.billTypes.filter((t) => t.id !== id && t.parentId !== id);
    saveDb(db);
    return ok(config, true);
  }
  if (method === "put" && (path === "/billType/orderBillType" || path === "/billType/orderDefaultBillType")) {
    if (Array.isArray(body)) {
      body.forEach((item) => {
        const t = db.billTypes.find((x) => x.id === item.id);
        if (t) t.weight = item.weight;
      });
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "put" && path.startsWith("/billType/allocateDefaultBillType/")) {
    return ok(config, true);
  }

  // ---------- Feedback ----------
  if (method === "post" && path === "/feedback/saveFeedback") {
    const fb = {
      id: ++db.nextId,
      userId: db.currentUser.id,
      username: db.currentUser.username,
      type: body.type || "SUGGESTION",
      status: "CREATED",
      content: body.content || "",
      reply: "",
      createTime: nowDatetime()
    };
    db.feedbacks.unshift(fb);
    saveDb(db);
    return ok(config, clone(fb));
  }
  if (method === "post" && path.startsWith("/feedback/pageFeedback/")) {
    if (queryStr.includes("export=excel")) {
      const csv = ["ID,用户,类型,状态,内容,回复"].concat(
        db.feedbacks.map((f) => `${f.id},${f.username},${f.type},${f.status},"${f.content}","${f.reply || ""}"`)
      ).join("\n");
      return blobOk(config, csv);
    }
    const list = db.feedbacks.filter((f) => {
      if (body.type && f.type !== body.type) return false;
      if (body.status && f.status !== body.status) return false;
      return true;
    });
    return ok(config, clone(list), { count: list.length });
  }
  if (method === "put" && path === "/feedback/updateFeedback") {
    const idx = db.feedbacks.findIndex((f) => f.id === body.id);
    if (idx >= 0) {
      db.feedbacks.splice(idx, 1, Object.assign({}, db.feedbacks[idx], body));
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "delete" && path.startsWith("/feedback/removeFeedback/")) {
    const id = Number(path.split("/").pop());
    db.feedbacks = db.feedbacks.filter((f) => f.id !== id);
    saveDb(db);
    return ok(config, true);
  }

  // ---------- Admin: Users, Roles, Permissions ----------
  if (method === "post" && path === "/user/listUser") {
    return ok(config, clone(db.users));
  }
  if (method === "post" && path.startsWith("/user/pageUser/")) {
    if (queryStr.includes("export=excel")) {
      const csv = ["ID,用户名,邮箱,手机号,状态"].concat(
        db.users.map((u) => `${u.id},${u.username},${u.email || ""},${u.phoneNumber || ""},${u.status}`)
      ).join("\n");
      return blobOk(config, csv);
    }
    const list = db.users.filter((u) => {
      if (body.username && !u.username.includes(body.username)) return false;
      if (body.status && u.status !== body.status) return false;
      return true;
    });
    return ok(config, clone(list), { count: list.length });
  }
  if (method === "post" && path === "/user/saveUser") {
    const roleIds = body.roleIdSet || [2];
    const u = {
      id: ++db.nextId,
      username: body.username || "NewUser",
      email: body.email || "",
      phoneNumber: body.phoneNumber || "",
      avatarPath: null,
      status: body.status || "NORMAL",
      roleIdSet: roleIds,
      roleVOList: db.roles.filter((r) => roleIds.includes(r.id)),
      createTime: nowDatetime()
    };
    db.users.push(u);
    saveDb(db);
    return ok(config, clone(u));
  }
  if (method === "put" && path === "/user/updateUser") {
    const idx = db.users.findIndex((u) => u.id === body.id);
    if (idx >= 0) {
      const roleIds = body.roleIdSet || db.users[idx].roleIdSet;
      db.users.splice(idx, 1, Object.assign({}, db.users[idx], body, {
        roleIdSet: roleIds,
        roleVOList: db.roles.filter((r) => roleIds.includes(r.id))
      }));
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "delete" && path.startsWith("/user/removeUser/")) {
    const id = Number(path.split("/").pop());
    db.users = db.users.filter((u) => u.id !== id);
    saveDb(db);
    return ok(config, true);
  }

  if (method === "get" && path === "/role/listAllRole") {
    return ok(config, clone(db.roles));
  }
  if (method === "post" && path.startsWith("/role/pageRole/")) {
    if (queryStr.includes("export=excel")) {
      const csv = ["ID,角色名,描述"].concat(db.roles.map((r) => `${r.id},${r.roleName},"${r.description}"`)).join("\n");
      return blobOk(config, csv);
    }
    return ok(config, clone(db.roles), { count: db.roles.length });
  }
  if (method === "post" && path === "/role/saveRole") {
    const r = Object.assign({ id: ++db.nextId, createTime: nowDatetime() }, body);
    db.roles.push(r);
    saveDb(db);
    return ok(config, clone(r));
  }
  if (method === "put" && path === "/role/updateRole") {
    const idx = db.roles.findIndex((r) => r.id === body.id);
    if (idx >= 0) {
      db.roles.splice(idx, 1, Object.assign({}, db.roles[idx], body));
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "delete" && path.startsWith("/role/removeRole/")) {
    const id = Number(path.split("/").pop());
    db.roles = db.roles.filter((r) => r.id !== id);
    saveDb(db);
    return ok(config, true);
  }

  if (method === "get" && path === "/permission/listAllPermission") {
    return ok(config, clone(db.permissions));
  }
  if (method === "get" && path === "/permission/listAllPermissionTree") {
    return ok(config, buildPermissionTree(db.permissions));
  }
  if (method === "post" && path === "/permission/savePermission") {
    const p = Object.assign({ id: ++db.nextId, parentId: 0, weight: db.permissions.length + 1, version: 1 }, body);
    db.permissions.push(p);
    saveDb(db);
    return ok(config, clone(p));
  }
  if (method === "put" && path === "/permission/updatePermission") {
    const idx = db.permissions.findIndex((p) => p.id === body.id);
    if (idx >= 0) {
      db.permissions.splice(idx, 1, Object.assign({}, db.permissions[idx], body));
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "put" && path === "/permission/orderPermission") {
    if (Array.isArray(body)) {
      body.forEach((item) => {
        const p = db.permissions.find((x) => x.id === item.id);
        if (p) p.weight = item.weight;
      });
      saveDb(db);
    }
    return ok(config, true);
  }
  if (method === "delete" && path.startsWith("/permission/removePermission/")) {
    const id = Number(path.split("/").pop());
    db.permissions = db.permissions.filter((p) => p.id !== id);
    saveDb(db);
    return ok(config, true);
  }

  // ---------- Admin Monitor ----------
  if (method === "get" && path === "/monitor/getInstanceAttribute") {
    return ok(config, {
      instanceId: "demo-static-preview",
      instanceName: "Tally Demo Browser Sandbox",
      regionId: "browser-localStorage",
      cpu: 2,
      memory: 4096,
      status: "Running",
      osName: "Static GitHub Pages (Zero Backend)",
      publicIpAddress: "127.0.0.1 (Demo)"
    });
  }
  if (method === "get" && path === "/monitor/getInstanceMonitorDataNow") {
    return ok(config, {
      cpu: round2(14 + Math.random() * 8),
      internetRX: round2(210 + Math.random() * 40),
      internetTX: round2(130 + Math.random() * 30),
      BPSRead: round2(260 + Math.random() * 50),
      BPSWrite: round2(170 + Math.random() * 40)
    });
  }
  if (method === "get" && path === "/monitor/getInstanceMonitorDataHour") {
    return ok(config, buildMonitorSeries(12, "T-"));
  }
  if (method === "get" && path === "/monitor/getInstanceMonitorDataDay") {
    return ok(config, buildMonitorSeries(24, "H"));
  }
  if (method === "get" && path === "/user/getUserMonitorData") {
    return ok(config, {
      total: db.users.length,
      day: 1,
      datetime: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      week: [1, 1, 2, 2, 2, 2, db.users.length]
    });
  }
  if (method === "get" && path === "/bill/getBillMonitorData") {
    return ok(config, {
      total: db.bills.length,
      day: 3,
      datetime: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      week: [3, 5, 4, 6, 3, 4, Math.max(2, db.bills.length % 7)]
    });
  }
  if (method === "get" && path === "/userRecord/getUserAccessMonitorData") {
    return ok(config, {
      total: 128,
      day: 16,
      datetime: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      week: [14, 18, 21, 16, 24, 19, 16]
    });
  }

  return ok(config, null);
}
