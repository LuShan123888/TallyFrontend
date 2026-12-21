// Local seed data generator for TallyFrontend Zero-Backend Demo Mode.
// Dates are generated relative to the visitor's current month so charts,
// budgets, and bill lists always look fresh and realistic on first load.

function pad2(n) {
  return n < 10 ? "0" + n : String(n);
}

function formatDate(year, month, day) {
  const maxDay = new Date(year, month, 0).getDate();
  const clamped = Math.min(Math.max(1, day), maxDay);
  return `${year}-${pad2(month)}-${pad2(clamped)}`;
}

function shiftMonth(baseDate, offsetMonths) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + offsetMonths, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1, ym: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}` };
}

export function createSeedState() {
  const now = new Date();
  const m0 = shiftMonth(now, 0);
  const m1 = shiftMonth(now, -1);
  const m2 = shiftMonth(now, -2);
  const todayDay = now.getDate();

  const billTypes = [
    // OUT roots & children
    { id: 100, parentId: 0, weight: 1, billTypeName: "餐饮美食", icon: "food-fork-drink", flow: "OUT", version: 1 },
    { id: 101, parentId: 100, weight: 1, billTypeName: "日常三餐", icon: "rice", flow: "OUT", version: 1 },
    { id: 102, parentId: 100, weight: 2, billTypeName: "咖啡茶饮", icon: "coffee", flow: "OUT", version: 1 },
    { id: 103, parentId: 100, weight: 3, billTypeName: "朋友聚餐", icon: "food-turkey", flow: "OUT", version: 1 },

    { id: 200, parentId: 0, weight: 2, billTypeName: "交通出行", icon: "train-variant", flow: "OUT", version: 1 },
    { id: 201, parentId: 200, weight: 1, billTypeName: "地铁公交", icon: "bus", flow: "OUT", version: 1 },
    { id: 202, parentId: 200, weight: 2, billTypeName: "打车出行", icon: "taxi", flow: "OUT", version: 1 },

    { id: 300, parentId: 0, weight: 3, billTypeName: "居家生活", icon: "home-outline", flow: "OUT", version: 1 },
    { id: 301, parentId: 300, weight: 1, billTypeName: "房租水电", icon: "lightning-bolt", flow: "OUT", version: 1 },
    { id: 302, parentId: 300, weight: 2, billTypeName: "日用百货", icon: "cart-outline", flow: "OUT", version: 1 },

    { id: 400, parentId: 0, weight: 4, billTypeName: "数码购物", icon: "laptop", flow: "OUT", version: 1 },
    { id: 401, parentId: 400, weight: 1, billTypeName: "电子配件", icon: "headphones", flow: "OUT", version: 1 },
    { id: 402, parentId: 400, weight: 2, billTypeName: "服饰鞋包", icon: "hanger", flow: "OUT", version: 1 },

    { id: 500, parentId: 0, weight: 5, billTypeName: "休闲学习", icon: "book-open-variant", flow: "OUT", version: 1 },
    { id: 501, parentId: 500, weight: 1, billTypeName: "电影演出", icon: "movie", flow: "OUT", version: 1 },
    { id: 502, parentId: 500, weight: 2, billTypeName: "书籍课程", icon: "school", flow: "OUT", version: 1 },

    // IN roots & children
    { id: 600, parentId: 0, weight: 1, billTypeName: "工资薪金", icon: "cash-100", flow: "IN", version: 1 },
    { id: 601, parentId: 600, weight: 1, billTypeName: "月度薪资", icon: "bank-transfer-in", flow: "IN", version: 1 },
    { id: 602, parentId: 600, weight: 2, billTypeName: "项目奖金", icon: "gift", flow: "IN", version: 1 },

    { id: 700, parentId: 0, weight: 2, billTypeName: "副业理财", icon: "chart-areaspline", flow: "IN", version: 1 },
    { id: 701, parentId: 700, weight: 1, billTypeName: "理财收益", icon: "finance", flow: "IN", version: 1 },
    { id: 702, parentId: 700, weight: 2, billTypeName: "技术专栏", icon: "notebook", flow: "IN", version: 1 },

    // TRANSFER root
    { id: 800, parentId: 0, weight: 1, billTypeName: "账户转账", icon: "bank-transfer", flow: "TRANSFER", version: 1 }
  ];

  const accounts = [
    { id: 1, userId: 1, accountName: "招商银行储蓄卡", description: "工资卡 · 日常主账户", type: "CAPITAL", icon: "bank", amount: 28650.4 },
    { id: 2, userId: 1, accountName: "微信零钱", description: "日常餐饮与小额支付", type: "CAPITAL", icon: "wechat", amount: 2480.8 },
    { id: 3, userId: 1, accountName: "支付宝余额宝", description: "活期零钱理财", type: "FINANCIAL", icon: "piggy-bank", amount: 18500.0 },
    { id: 4, userId: 1, accountName: "招商银行信用卡", description: "账单日每月 15 日", type: "CREDIT", icon: "credit-card", amount: -2140.5 },
    { id: 5, userId: 1, accountName: "交通一卡通", description: "地铁公交充值卡", type: "RECHARGE", icon: "bus", amount: 168.0 }
  ];

  const bills = [
    // Current month (m0)
    { id: 1001, userId: 1, flow: "IN", amount: 18500.0, description: "本月工资入账", billDate: formatDate(m0.year, m0.month, Math.min(todayDay, 10)), billTypeId: 601, inAccountId: 1, outAccountId: null },
    { id: 1002, userId: 1, flow: "OUT", amount: 3200.0, description: "本月房租与物业", billDate: formatDate(m0.year, m0.month, Math.min(todayDay, 5)), billTypeId: 301, inAccountId: null, outAccountId: 1 },
    { id: 1003, userId: 1, flow: "OUT", amount: 38.5, description: "公司食堂午饭", billDate: formatDate(m0.year, m0.month, todayDay), billTypeId: 101, inAccountId: null, outAccountId: 2 },
    { id: 1004, userId: 1, flow: "OUT", amount: 28.0, description: "拿铁咖啡", billDate: formatDate(m0.year, m0.month, todayDay), billTypeId: 102, inAccountId: null, outAccountId: 2 },
    { id: 1005, userId: 1, flow: "OUT", amount: 12.0, description: "地铁通勤往返", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 1)), billTypeId: 201, inAccountId: null, outAccountId: 5 },
    { id: 1006, userId: 1, flow: "OUT", amount: 268.0, description: "周末和朋友吃火锅", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 2)), billTypeId: 103, inAccountId: null, outAccountId: 4 },
    { id: 1007, userId: 1, flow: "OUT", amount: 149.0, description: "超市采购日用品与水果", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 3)), billTypeId: 302, inAccountId: null, outAccountId: 2 },
    { id: 1008, userId: 1, flow: "OUT", amount: 499.0, description: "机械键盘键帽套装", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 4)), billTypeId: 401, inAccountId: null, outAccountId: 4 },
    { id: 1009, userId: 1, flow: "OUT", amount: 78.0, description: "周末看 IMAX 电影", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 5)), billTypeId: 501, inAccountId: null, outAccountId: 2 },
    { id: 1010, userId: 1, flow: "IN", amount: 420.5, description: "余额宝与货基月度收益", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 6)), billTypeId: 701, inAccountId: 3, outAccountId: null },
    { id: 1011, userId: 1, flow: "TRANSFER", amount: 2000.0, description: "工资卡转入余额宝", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 7)), billTypeId: 800, inAccountId: 3, outAccountId: 1 },
    { id: 1012, userId: 1, flow: "OUT", amount: 64.0, description: "加班打车回家", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 8)), billTypeId: 202, inAccountId: null, outAccountId: 2 },
    { id: 1013, userId: 1, flow: "OUT", amount: 128.0, description: "购买技术架构电子书", billDate: formatDate(m0.year, m0.month, Math.max(1, todayDay - 9)), billTypeId: 502, inAccountId: null, outAccountId: 4 },

    // Previous month (m1)
    { id: 1014, userId: 1, flow: "IN", amount: 18500.0, description: "上月工资入账", billDate: formatDate(m1.year, m1.month, 10), billTypeId: 601, inAccountId: 1, outAccountId: null },
    { id: 1015, userId: 1, flow: "IN", amount: 3000.0, description: "季度绩效奖金", billDate: formatDate(m1.year, m1.month, 15), billTypeId: 602, inAccountId: 1, outAccountId: null },
    { id: 1016, userId: 1, flow: "OUT", amount: 3200.0, description: "房租水电", billDate: formatDate(m1.year, m1.month, 5), billTypeId: 301, inAccountId: null, outAccountId: 1 },
    { id: 1017, userId: 1, flow: "OUT", amount: 1420.0, description: "日常餐饮汇总", billDate: formatDate(m1.year, m1.month, 18), billTypeId: 101, inAccountId: null, outAccountId: 2 },
    { id: 1018, userId: 1, flow: "OUT", amount: 890.0, description: "换季外套与运动鞋", billDate: formatDate(m1.year, m1.month, 22), billTypeId: 402, inAccountId: null, outAccountId: 4 },
    { id: 1019, userId: 1, flow: "OUT", amount: 260.0, description: "通勤交通费用", billDate: formatDate(m1.year, m1.month, 25), billTypeId: 201, inAccountId: null, outAccountId: 5 },

    // Two months ago (m2)
    { id: 1020, userId: 1, flow: "IN", amount: 18500.0, description: "工资入账", billDate: formatDate(m2.year, m2.month, 10), billTypeId: 601, inAccountId: 1, outAccountId: null },
    { id: 1021, userId: 1, flow: "IN", amount: 680.0, description: "开源技术文章打赏", billDate: formatDate(m2.year, m2.month, 19), billTypeId: 702, inAccountId: 2, outAccountId: null },
    { id: 1022, userId: 1, flow: "OUT", amount: 3200.0, description: "房租水电", billDate: formatDate(m2.year, m2.month, 5), billTypeId: 301, inAccountId: null, outAccountId: 1 },
    { id: 1023, userId: 1, flow: "OUT", amount: 1580.0, description: "日常餐饮与聚会", billDate: formatDate(m2.year, m2.month, 16), billTypeId: 101, inAccountId: null, outAccountId: 2 },
    { id: 1024, userId: 1, flow: "OUT", amount: 699.0, description: "降噪耳机", billDate: formatDate(m2.year, m2.month, 21), billTypeId: 401, inAccountId: null, outAccountId: 4 }
  ];

  const budgets = [
    { id: 1, userId: 1, amount: 8000, dateString: m0.ym },
    { id: 2, userId: 1, amount: 8000, dateString: m1.ym },
    { id: 3, userId: 1, amount: 8000, dateString: m2.ym }
  ];

  const roles = [
    { id: 1, roleName: "管理员", description: "系统全部权限（Demo）", permissionIdSet: [1, 2, 3, 4], createTime: "2026-01-01 09:00:00" },
    { id: 2, roleName: "普通用户", description: "个人记账与统计权限", permissionIdSet: [1, 2], createTime: "2026-01-01 09:00:00" }
  ];

  const permissions = [
    { id: 1, parentId: 0, weight: 1, permissionName: "账本管理", url: "/bill/**", requestMethod: "*", description: "个人账单读写权限", version: 1 },
    { id: 2, parentId: 0, weight: 2, permissionName: "账户管理", url: "/account/**", requestMethod: "*", description: "个人账户读写权限", version: 1 },
    { id: 3, parentId: 0, weight: 3, permissionName: "系统用户管理", url: "/user/**", requestMethod: "*", description: "后台用户与角色管理", version: 1 },
    { id: 4, parentId: 0, weight: 4, permissionName: "监控中心", url: "/monitor/**", requestMethod: "GET", description: "系统与实例监控指标", version: 1 }
  ];

  const users = [
    {
      id: 1,
      username: "DemoUser",
      email: "demo@tally.lushan.tech",
      phoneNumber: "13800138000",
      avatarPath: null,
      status: "NORMAL",
      roleIdSet: [1, 2],
      roleVOList: roles,
      createTime: "2026-01-01 10:00:00"
    },
    {
      id: 2,
      username: "Alice",
      email: "alice@example.com",
      phoneNumber: "13900139001",
      avatarPath: null,
      status: "NORMAL",
      roleIdSet: [2],
      roleVOList: [roles[1]],
      createTime: "2026-03-12 14:20:00"
    }
  ];

  const feedbacks = [
    {
      id: 1,
      userId: 1,
      username: "DemoUser",
      type: "SUGGESTION",
      status: "FINISHED",
      content: "希望支持无后端纯前端 Demo 模式，打开网站即可预览完整记账流程。",
      reply: "已上线！当前站点已启用本地 Demo 预览模式，所有增删改查实时保存在浏览器本地。",
      createTime: formatDate(m0.year, m0.month, Math.max(1, todayDay - 2)) + " 14:30:00"
    },
    {
      id: 2,
      userId: 2,
      username: "Alice",
      type: "PROBLEM",
      status: "PROCESSING",
      content: "统计页支持按月/年切换并点击分类下钻查看二级明细，体验很顺滑。",
      reply: "感谢反馈，持续优化图表交互细节中。",
      createTime: formatDate(m0.year, m0.month, Math.max(1, todayDay - 5)) + " 19:12:00"
    }
  ];

  return {
    version: 1,
    nextId: 2000,
    currentUser: users[0],
    accounts,
    billTypes,
    bills,
    budgets,
    users,
    roles,
    permissions,
    feedbacks
  };
}
