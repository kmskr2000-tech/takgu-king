// 정찰 기지: 관원이 모이면 새마을 탁구장이 다섯 단계로 자란다. 겉모습과 이야기만 바뀌고 능력치는 그대로다. docs/gym-design.md 끝
export const BASE = [
  { need: 0, name: '동네 탁구장' },
  { need: 4, name: '수상한 탁구장', add: '간판과 창에 불이 켜진다' },
  { need: 9, name: '간이 관측소', add: '옥상에 안테나가 선다' },
  { need: 13, name: '정찰 기지', add: '옥상에 접시가 놓인다' },
  { need: 18, name: '지구 지부', add: '옥상에 관측 돔이 선다' },
  { need: 22, name: '은하 본부', add: '비행접시가 돌아온다' },
];
/** 관원 수로 정해지는 단계 0~5 */
export const levelOf = (mem = 0) => BASE.filter((b) => mem >= b.need).length - 1;
/** 다음 단계. 다 자랐으면 null */
export const nextBase = (mem = 0) => BASE[levelOf(mem) + 1] ?? null;
