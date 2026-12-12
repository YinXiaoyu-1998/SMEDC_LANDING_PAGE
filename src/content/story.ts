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
