export const reviewStore = "万达店";

// Illustrative reviews and replies for the fictional store in the demo.
export const reviewExamples = [
  {
    rating: 5,
    review: "招牌臊子面和尖椒肉夹馍都好吃。面条很劲道，辣子很香，吃完还想再来。",
    reply: "谢谢您夸！面和馍您吃得顺口，我们就踏实了。下次来提前说一声，辣子给您多放一勺。"
  },
  {
    rating: 2.5,
    review: "常来吃，今天的牛肉泡馍汤太多，加点的牛肉也只有几片，挺失望的。",
    reply:
      "让您这顿吃得失望，实在对不住。汤多、加肉分量少这两条我们记下了，今晚收档就跟后厨核一遍出品。谢谢您常来，也谢谢您把话说得这么清楚。"
  },
  {
    rating: 3.5,
    review: "羊肉串好吃，摆得也干净。其他菜口味一般，凉菜的分量对这个价格来说有点少。",
    reply:
      "谢谢您夸羊肉串，干净是应该的。凉菜分量您觉得少，我们这就核一下每盘的分量；口味上的意见，下次麻烦您具体说是哪道菜，我们照着改。"
  }
] as const;

// Illustrative single-store cases. Staff hours, physical counts and reserves come from the manager.
export const cases = [
  {
    id: "beef",
    label: "牛肉够不够",
    title: "周末的牛肉，今天该补多少？",
    question: "周五到周日就送这一趟货，牛肉还够卖吗？",
    scope: "周四收档盘点 · 只算净牛肉",
    prefix: "建议补",
    value: "15",
    unit: "公斤",
    summary: "照现在这个卖法，收档时大概还剩 12 公斤。周末要备到 27 公斤才够。",
    action: "今晚盘完点就下单，周五开档前到货。27 公斤减掉实际剩下的，就是这次要订的量。",
    hint: "盘完点再下单，按实际剩下的调整订量。",
    sources: [
      {
        title: "这周进了多少",
        source: "盘点单＋收货单",
        detail: "周一盘到 18 公斤，周二、周四两趟各收了 22 公斤和 20 公斤。",
        fact: "手上有 60 公斤"
      },
      {
        title: "卖掉了多少",
        source: "菜品销量＋成本卡",
        detail: "牛肉串 300 份，每份 120 克；炖牛肉 60 份，每份 200 克。",
        fact: "用掉 48 公斤"
      },
      {
        title: "手里还剩多少",
        source: "收货和销量对着算",
        detail: "进的 60 公斤，减掉用掉的 48 公斤。",
        fact: "还剩 12 公斤"
      },
      {
        title: "周末要备多少",
        source: "上周销量＋店长要求",
        detail: "上周五到周日卖同样的量，用掉 24 公斤；店长要求再留 3 公斤机动。",
        fact: "备到 27 公斤"
      }
    ]
  },
  {
    id: "labor",
    label: "人手怎么排",
    title: "生意好了一点，人效怎么还掉了？",
    question: "这周生意好了点，多出来的人手该放在中午还是晚上？",
    scope: "连着两周 · 只比中午和晚上",
    prefix: "每人每小时",
    value: "105",
    unit: "元",
    summary: "一个小时的人工，以前能做 120 元生意，这周只有 105 元，少了 12.5%。",
    action:
      "先看中午多出来的 8 个小时，是花在备菜还是接单上。下周试试晚点到岗、高峰补人，再看一小时能做多少生意、出餐顺不顺。",
    hint: "先核中午多出的工时，再动排班。",
    sources: [
      {
        title: "多卖了多少钱",
        source: "门店营业汇总",
        detail: "上周 12,000 元，这周 12,600 元，多了 600 元。",
        fact: "多了 5%"
      },
      {
        title: "多上了多少工时",
        source: "店长的出勤表",
        detail: "中午 40 小时涨到 48 小时，晚上 60 小时涨到 72 小时。",
        fact: "工时多了 20%"
      },
      {
        title: "中午的单少了",
        source: "餐段营业和订单",
        detail: "150 单掉到 140 单，一单 36 元，收入从 5,400 元降到 5,040 元。",
        fact: "一小时 135 → 105 元"
      },
      {
        title: "多的是晚上",
        source: "餐段营业和订单",
        detail: "165 单涨到 189 单，一单 40 元，收入 6,600 元涨到 7,560 元。",
        fact: "晚上多接 24 单"
      }
    ]
  }
] as const;

export const scenes = [
  ...cases.map((item) => ({ label: item.label, question: item.question })),
  { label: "自动回复", question: "万达店的评价，以后自动回" }
];
