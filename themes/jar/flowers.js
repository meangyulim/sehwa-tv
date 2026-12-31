/* What blooms, reddens or bears fruit in every month: [이름, 한 줄, 모양]. shape: petals, size, how pointed, layers, colours from the middle out, heart, how many, clusters, leaves and their colour */
const FLOWERS = [
  ["동백", "눈 속에서 붉게 피는 한겨울의 꽃", { n: 6, r: 44, tip: .10, lay: 2, c: ["#7d0f1c", "#c4202f", "#e2505a"], heart: "stamen", many: 13, group: 1, leaf: ["#16341f", "#3d6b41"], leaves: 60, long: 1.9 }],
  ["매화", "겨울 끝에서 가장 먼저 봄을 알리는 꽃", { n: 5, r: 25, tip: 0, lay: 1, c: ["#f3b9c4", "#fde9ec", "#ffffff"], heart: "threads", many: 46, group: 2, leaves: 0 }],
  ["목련", "잎보다 먼저 피어 봄을 밝히는 꽃", { n: 7, r: 60, tip: .55, lay: 2, c: ["#d9a7b4", "#f7efe6", "#ffffff"], heart: "cone", many: 11, group: 1, leaves: 8, leaf: ["#5d7a45", "#94ac6c"], long: 1.7 }],
  ["벚꽃", "가지마다 구름처럼 피었다가 비처럼 지는 꽃", { n: 5, r: 23, tip: -.22, lay: 1, c: ["#f0a3b7", "#fbd3dc", "#fff1f3"], heart: "threads", many: 74, group: 4, leaves: 10, leaf: ["#7a4a32", "#a9734c"], long: 1.9 }],
  ["모란", "봄이 깊어질 때 탐스럽게 피는 꽃", { n: 9, r: 66, tip: -.10, lay: 4, c: ["#b63a69", "#e887a8", "#fbd5df"], heart: "stamen", many: 8, group: 1, leaves: 46, leaf: ["#24502f", "#6a9a55"], long: 2.1 }],
  ["수국", "장마를 부르는 푸른 꽃", { n: 4, r: 17, tip: .12, lay: 1, c: ["#e8ecff", "#8fa6ea", "#5d74cf"], heart: "dot", many: 9, group: 34, leaves: 40, leaf: ["#234c33", "#5d9156"], long: 1.7 }],
  ["능소화", "담장을 타고 오르며 한여름을 견디는 꽃", { n: 5, r: 38, tip: -.05, lay: 1, c: ["#d2431d", "#f08436", "#fcb469"], heart: "throat", many: 26, group: 3, leaves: 56, leaf: ["#2c5a30", "#74a452"], long: 2.3 }],
  ["배롱나무꽃", "여름 내내 피고 지기를 거듭하는 꽃", { n: 6, r: 17, tip: -.34, lay: 1, c: ["#a01f63", "#dd4b90", "#f38cba"], heart: "threads", many: 13, group: 17, leaves: 46, leaf: ["#2b5733", "#6e9c57"], long: 1.7 }],
  ["코스모스", "가을바람에 가장 먼저 흔들리는 꽃", { n: 8, r: 38, tip: -.16, lay: 1, c: ["#c9447f", "#ee9dbe", "#fce4ec"], heart: "disc", many: 24, group: 1, leaves: 60, leaf: ["#4f7a45", "#86a868"], long: 7, stem: true }],
  ["국화", "서리를 맞고도 향기를 잃지 않는 꽃", { n: 22, r: 44, tip: .25, lay: 5, c: ["#b7791a", "#edb83a", "#fbe08a"], heart: "none", many: 14, group: 1, leaves: 44, leaf: ["#2f5535", "#6f9157"], long: 1.5, stem: true }],
  ["단풍", "나뭇잎이 꽃보다 붉어지는 때", { maple: true, r: 46, c: ["#7e1410", "#d13a1c", "#f5903a"], many: 84, group: 2, leaves: 0 }],
  ["낙상홍", "서리 내린 뒤에 더 붉어지는 열매", { berry: true, r: 11, c: ["#6f0d12", "#cf2622", "#ff8a6c"], many: 64, group: 4, leaves: 0 }],
];
