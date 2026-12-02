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

export const featureGroups: { title: string; features: Feature[] }[] = [
  {
    title: "看数、算账",
    features: [
      {
        id: "reports",
        title: "企业全景驾驶舱",
        description: "按周或月查看全店六项指标，点进一家店，追到餐段、菜品和顾客评价。",
        visuals: [
          image(
            "weekly-report-preview.webp",
            "经营建议",
            "查看经营建议简述，点击单条建议查看依据和行动",
            {
              reportRoute: "#/alpha/priorities"
            }
          ),
          image("report-quadrant.webp", "门店经营", "查看单店六项指标、餐段和菜品结构", {
            reportRoute: "#/alpha/store/0"
          }),
          image("report-attribution.webp", "顾客声音", "云形词云按独立评价数展示，可查看词语依据", {
            reportRoute: "#/alpha/reviews/all"
          })
        ]
      },
      {
        id: "operating-data",
        title: "营业额、单量、客单价，随口问",
        description:
          "每天的营业额、菜品销量、店内订单和外卖单都存着。想比哪几天、哪家店，不用导表，问一句就行。",
        visuals: [
          example(
            "中午少卖了，是单少了还是客人点得便宜了？",
            "东城店这周中午卖得不好，是单子少了，还是客人点得便宜了？",
            "这周中午收了 16,320 元，上周同期是 18,360 元。少收的 2,040 元都在店内。店内订单从 240 单降到 210 单，每单还是 68 元。外卖两周都是 2,040 元。午市套餐从 62 份降到 45 份，可以先查这少卖的 17 份。"
          )
        ]
      },
      {
        id: "dish-catalog",
        title: "套餐里到底卖了什么",
        description:
          "公司的菜品规格、套餐搭配、档口归属都在这里。复盘时能看清套餐里哪道子菜真卖出去了，又算在哪个档口。",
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
          "按菜品和规格核对用量。哪家店的配方跟总部不一样，也能看到。后厨备料照着来，不会凭手感。",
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
    title: "门店的日常",
    features: [
      {
        id: "inspections",
        title: "门店巡检",
        description:
          "总部定检查标准，店里填状态、打分、写两句、拍照片。也可以让 AI 照着现场照片填表，再提醒您复查哪几项。",
        visuals: [
          image(
            "inspection-sheet.webp",
            "店里填一条检查题",
            "巡检填报页的冷藏柜食材标签检查题和现场评价"
          ),
          image(
            "inspection-template.webp",
            "总部定检查标准",
            "巡检模板编辑器中的冷藏柜食材标签检查题"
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
          "每天的收货单和检疫照片整理成一本台账。按门店和日期就能下载 PDF，检查的时候直接给。",
        visuals: [
          image(
            "ledger-real-sample.webp",
            "台账长什么样",
            "脱敏收货台账，预览展示食品名称、规格、数量和金额，完整大图共 11 列",
            { preview: "ledger-table-preview.webp" }
          ),
          image(
            "ledger-download.webp",
            "按门店和日期找台账",
            "台账 PDF 下载中心的门店日期筛选和查询结果"
          )
        ]
      },
      {
        id: "reviews",
        title: "顾客评价，自动回",
        description:
          "门店加进名单后，新评价会自动回。照着这条评价里说的菜、服务和场景回，不是套模板。",
        visuals: [
          example(
            `${reviewStore} · 新评价进来，AI 先回`,
            reviewExamples[0].review,
            reviewExamples[0].reply
          )
        ]
      }
    ]
  },
  {
    title: "总部的事",
    features: [
      {
        id: "documents",
        title: "制度和 SOP，一问就到",
        description:
          "用平常说话的方式问制度、SOP 和文档，回答后面附原文出处，能点回去看。会员和供应商资料也能按权限查。",
        visuals: [
          example(
            "回答后面，能点回原文",
            "晚上闭店，领班要核对什么？",
            "核对冷藏柜标签、留交接记录并签字。原文在《门店闭店与交接 SOP》里：「晚班领班检查冷藏备料的品名、日期与保质期限，并在交接表签字。」"
          )
        ]
      },
      {
        id: "directory",
        title: "门店、部门、员工",
        description: "总部统一维护门店和部门。员工挂在哪个店、哪个部门，一处登记，到处都对得上。",
        visuals: [
          image("directory-list.webp", "谁在哪个店", "员工档案里的员工、部门和所属门店列表"),
          image("directory-edit.webp", "登记归属", "员工档案界面选择所属门店和部门")
        ]
      },
      {
        id: "permissions",
        title: "谁能看哪些资料",
        description: "按资料类别、门店范围和保密程度分权限。店长只看自己店，区域经理看自己那几片。",
        visuals: [
          image("permissions-grant.webp", "给账号开范围", "示例账号的业务授权类别和门店范围"),
          image("permissions-category.webp", "资料怎么分类", "权限管理中的资料类别及所需密级")
        ]
      }
    ]
  },
  {
    title: "怎么接上",
    features: [
      {
        id: "automation",
        title: "让它每天自己干",
        description:
          "指定一台电脑，每天收营业数据、回复指定门店的评价，每周按门店分组生成企业全景驾驶舱。任务跑没跑成，在这里能看到。",
        visuals: [
          image("workflows-config.webp", "每天定时收数据", "企业自动任务的每日入库配置"),
          image(
            "workflows-options.webp",
            "评价回复和驾驶舱都能定时",
            "评价处理的门店和渠道配置，以及企业全景驾驶舱（自然周）的门店组和邮件交付配置"
          ),
          image("workflows-status.webp", "跑没跑成，看这里", "任务运行状态与执行电脑")
        ]
      },
      {
        id: "integrations",
        title: "用您自己的 AI 助手",
        description:
          "从平时用的 AI 助手发起安装，到企业智脑网页确认一次登录，之后按您的权限查资料、办事情。",
        visuals: [image("agent-login.webp", "确认登录的那一步", "企业智脑第一方设备授权确认页面")]
      }
    ]
  }
];
