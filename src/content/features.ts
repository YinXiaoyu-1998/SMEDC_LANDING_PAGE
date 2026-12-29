import { reviewExamples, reviewStore } from "./story";
import type { dimensions } from "./feature-image-dimensions";

export const reportSample = {
  url: "/samples/weekly-report.html",
  period: "2026 年 7 月 20–26 日 · 模拟数据"
};

export type FeatureImage = {
  kind: "image";
  file: keyof typeof dimensions;
  caption: string;
  alt: string;
  preview?: keyof typeof dimensions;
  reportRoute?: string;
};

export type AgentExample = {
  kind: "agent";
  caption: string;
  question: string;
  answer: string;
};

type Feature = {
  id: string;
  title: string;
  description: string;
  visuals: (FeatureImage | AgentExample)[];
};

const image = (
  file: FeatureImage["file"],
  caption: string,
  alt: string,
  options?: Pick<FeatureImage, "preview" | "reportRoute">
): FeatureImage => ({
  kind: "image",
  file,
  caption,
  alt,
  ...options
});

const example = (caption: string, question: string, answer: string): AgentExample => ({
  kind: "agent",
  caption,
  question,
  answer
});

export const reportViews = [
  image(
    "cockpit-home.webp",
    "先看全店经营走势",
    "企业全景驾驶舱总览中的六项指标、收入趋势、门店收入与经营象限",
    { reportRoute: "#/alpha/home" }
  ),
  image("cockpit-store.webp", "点进一家店看餐段和菜品", "单店营业指标、菜品排行和餐段分布", {
    reportRoute: "#/alpha/store/0"
  }),
  image(
    "cockpit-advice.webp",
    "午餐少卖了，先查什么",
    "经营建议对照两期午餐收入，列出下一步核查事项",
    { reportRoute: "#/alpha/advice/0" }
  )
];

export const featureGroups: { title: string; anchor: string; features: Feature[] }[] = [
  {
    title: "经营与利润",
    anchor: "reports",
    features: [
      {
        id: "reports",
        title: "企业全景驾驶舱",
        description: "按周或月查看全店六项指标，点进一家店，追到餐段、菜品和顾客评价。",
        visuals: reportViews
      },
      {
        id: "operating-data",
        title: "营业额、单量和客单价",
        description: "选好门店和日期，让智能体对比堂食和外卖，分清是订单少了，还是每单花得少了。",
        visuals: [
          example(
            "中午少卖了，是单少了还是客人点得便宜了？",
            "东城店这周中午卖得不好，是单子少了，还是客人点得便宜了？",
            "这周中午收了 16,320 元，上周同期是 18,360 元。少收的 2,040 元都在店内。店内订单从 240 单降到 210 单，每单还是 68 元。外卖两周都是 2,040 元。午市套餐从 62 份降到 45 份，可以先查这少卖的 17 份。"
          )
        ]
      },
      {
        id: "profit-statements",
        title: "门店月度利润表",
        description:
          "各店的利润表格式不同，也可以先整理再汇总。按月份对比收入、食材成本、人工和租金，看看利润变在哪儿。",
        visuals: [
          example(
            "对比两个月的利润表",
            "东湖店上月多卖了两万，净利润也涨了吗？",
            "净利润从 3.2 万元降到 3 万元。食材成本多了 1.4 万元，人工多了 8 千元，两项增幅合计比新增收入多了 2 千元。"
          )
        ]
      },
      {
        id: "menu-analysis",
        title: "菜单毛利与换菜建议",
        description:
          "把每道菜的销量、售价和成本放在一起看。精简菜单时，区分没人点的菜和偶尔点的菜，再核对套餐搭配和替代菜。",
        visuals: [
          example(
            "换菜单前先看毛利",
            "牛肉面比酸汤面少卖了 50 碗，值得留吗？",
            "上月牛肉面卖了 150 碗，每碗毛利 12 元，合计 1,800 元。酸汤面卖了 200 碗，每碗毛利 8 元，合计 1,600 元。建议保留牛肉面。"
          )
        ]
      },
      {
        id: "dish-catalog",
        title: "套餐里到底卖了什么",
        description: "套餐里有几种搭配，客人实际选了哪道菜，销量算在哪个档口，都能逐项核对。",
        visuals: [
          example(
            "这个套餐里，主菜能选哪几样",
            "双人午市套餐，主菜能选哪几样？",
            "主菜二选一：炖羊肉小份，或者烤鸡腿一份。时蔬是固定的，不能换。"
          ),
          example(
            "这家店实际选了哪一样",
            "东城店上周这套餐，客人实际选了啥？",
            "炖羊肉小份 18 份，算热菜档口；烤鸡腿 12 份，算烧烤档口。"
          )
        ]
      },
      {
        id: "cost-cards",
        title: "这道菜一份用多少料",
        description:
          "按菜品和规格核对原料用量，对比门店和总部的配方。结合销量，就能估算后厨要备多少料。",
        visuals: [
          example(
            "这家店的配方跟总部一样吗",
            "东城店的羊肉串，一份用多少肉？",
            "一份用 75 克净羊肉，跟总部标准一样。"
          )
        ]
      }
    ]
  },
  {
    title: "门店日常",
    anchor: "inspections",
    features: [
      {
        id: "workforce",
        title: "排班、打卡与补卡审批",
        description:
          "店长按营业日排班，常用班次可以存成模板。员工在网页或企业微信私聊打卡，漏打可申请补卡。店长处理异常后，按月核对出勤。",
        visuals: [
          example(
            "核对跨夜班次",
            "昨天的晚班跨过零点，今天凌晨的下班卡算哪天？",
            "东湖店的营业日到次日凌晨 3 点结束。凌晨 1 点的下班卡仍算昨天，可以和昨天的晚班一起核对。"
          )
        ]
      },
      {
        id: "labor-efficiency",
        title: "乐才考勤与分时人效",
        description:
          "网页里查看考勤和工时。让有权限的智能体结合订单，按门店、部门或餐段对比每工时营收和单量。也可以接入乐才考勤。含人效的报告只在本地查看。",
        visuals: [
          example(
            "排班前对比用工",
            "东湖店这周生意更好，人效也涨了吗？",
            "营业额从 12,000 元涨到 12,600 元，实际工时从 100 小时增至 120 小时。平均每个工时卖了 105 元，比上周少 15 元。建议先核对午市排班。"
          )
        ]
      },
      {
        id: "inspections",
        title: "门店巡检",
        description:
          "总部定检查标准，门店按项拍照、打分、写整改记录。巡检中途可以保存，下次接着填。",
        visuals: [
          image(
            "inspection-answer.webp",
            "店里填一条检查题",
            "巡检填报页的冷藏柜食材标签检查题和现场评价"
          ),
          example(
            "拍完照，让它照着填",
            "东城店巡检，冷藏柜有两盒食材没贴标签，我们已经补上品名和日期了。帮我填到那一题。",
            "填好了：处理状态选了「已整改」，现场记录写的是「发现两盒食材未贴标签，已补品名和日期」。建议下一班交接时再抽查一次冷藏柜。"
          )
        ]
      },
      {
        id: "ledger",
        title: "收货单和检疫票",
        description:
          "收货单和检疫照片按门店、日期整理成 PDF。维护好保质期目录，同名食材就能自动带出保质期。日常台账还可以发到企微群。",
        visuals: [
          image(
            "ledger-real-sample.webp",
            "台账长什么样",
            "脱敏收货台账，预览展示食品名称、规格、数量和金额，完整大图共 11 列",
            { preview: "ledger-table-preview.webp" }
          ),
          image(
            "ledger-results.webp",
            "选中门店当天的台账",
            "台账文件列表中三家门店的进货日期、可下载状态及预览入口"
          )
        ]
      },
      {
        id: "reviews",
        title: "顾客评价与自动回复",
        description: "统一查看各店评价。只给指定门店拟稿和自动回复，有新稿时可通知对应的企微群。",
        visuals: [
          example(
            `${reviewStore} · 自动回复示例`,
            reviewExamples[0].review,
            reviewExamples[0].reply
          )
        ]
      }
    ]
  },
  {
    title: "总部管理",
    anchor: "documents",
    features: [
      {
        id: "store-profiles",
        title: "门店面积、租金与平面图",
        description:
          "保存门店平面图，分别记录建筑面积和使用面积。租金调整后，仍能查到当时的租金和面积，方便复盘旧账。",
        visuals: [
          example(
            "对比续租前后的成本",
            "东湖店续租后，每月租金涨了多少？",
            "从 9 月起，月租从 28,000 元调到 30,000 元。使用面积仍是 200 平方米，每平方米月租从 140 元涨到 150 元。"
          )
        ]
      },
      {
        id: "documents",
        title: "会员与供应商资料",
        description:
          "按权限查询会员和供应商资料。收货时要核对供货方和联系方式，报出供应商名称就能查。",
        visuals: [
          example(
            "门店收货时核对供货方",
            "有两家供应商都叫青禾，怎么区分？",
            "一家是青禾鲜蔬，另一家是青禾粮油。收货时先看送货单上的全称，再核对对应的联系人。"
          )
        ]
      },
      {
        id: "directory",
        title: "门店、部门、员工",
        description: "总部统一维护门店和部门。员工挂在哪个店、哪个部门，一处登记，到处都对得上。",
        visuals: [
          image(
            "employee-directory.webp",
            "谁在哪个店、哪个部门",
            "员工档案中的门店归属、集团直属人员、部门与在职状态"
          )
        ]
      },
      {
        id: "permissions",
        title: "谁能看哪些资料",
        description:
          "按资料类别、门店范围和保密程度分权限。店长只看自己店，区域经理看负责的几家店。",
        visuals: [
          image(
            "store-access.webp",
            "给店长开放哪些资料",
            "授权条目中勾选指定门店与允许读取的资料类别"
          )
        ]
      }
    ]
  },
  {
    title: "企微与自动任务",
    anchor: "automation",
    features: [
      {
        id: "wecom",
        title: "企业微信通知与文件",
        description:
          "经营周报发给管理层，收货台账发到各店群，评价有新稿再通知负责人。每日数据收齐了没有，也能在企微查看。可以随时核对发送记录。",
        visuals: [
          image(
            "weekly-wecom.webp",
            "把周报发到哪个群",
            "驾驶舱企业微信交付设置中选定群聊和机器人"
          ),
          image(
            "weekly-receipts.webp",
            "核对消息和附件的发送记录",
            "本次投递记录显示报告期消息和 HTML 附件均已确认，收件会话为总部经营会"
          )
        ]
      },
      {
        id: "automation",
        title: "定时收数、处理评价、生成周报",
        description:
          "在指定电脑上设置好时间，每天收集美团数据、处理指定门店的评价，每周按门店分组生成经营周报。随时能查哪些任务完成了。",
        visuals: [
          example(
            "每天核对一次收数结果",
            "昨天 10 家店的营业数据都齐了吗？",
            "9 家已收齐，东湖店还缺外卖订单。先核对这家店的导出记录，再补齐昨天的订单。"
          )
        ]
      },
      {
        id: "integrations",
        title: "接入你常用的智能体",
        description:
          "把安装请求发给你常用的智能体。安装后登录企业智脑，就能在授权范围内查门店数据。",
        visuals: []
      }
    ]
  }
];
