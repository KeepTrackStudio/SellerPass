import { escapeRegExp, sanitizeProductName } from "./sanitize";
import type { RowWarning } from "./types";

/**
 * 키 없이도 돌아가는 내장 규칙 기반 정제 엔진.
 * 해외몰 상품명에서 자주 나오는 중국어·영문 판매 문구를 한국어 마켓 표현으로 바꾼다.
 * (번역기가 아니므로 사전에 있는 단어만 바꾸고, 모르는 단어는 원문을 남긴다.)
 */
type Entry = { pattern: string; ko: string; latin: boolean };

const RAW_DICTIONARY: [string, string][] = [
  // 판매 과장 문구 → 삭제
  ["爆款", ""],
  ["热卖", ""],
  ["热销", ""],
  ["新款", ""],
  ["新品", ""],
  ["包邮", ""],
  ["正品", ""],
  ["原装", ""],
  ["特价", ""],
  ["限时", ""],
  ["秒杀", ""],
  ["清仓", ""],
  ["促销", ""],
  ["best seller", ""],
  ["bestseller", ""],
  ["hot sale", ""],
  ["free shipping", ""],
  ["genuine", ""],
  ["original", ""],
  ["high quality", ""],
  ["new arrival", ""],
  ["limited time", ""],
  ["on sale", ""],

  // 전자/가전
  ["无线蓝牙耳机", "무선 블루투스 이어폰"],
  ["蓝牙耳机", "블루투스 이어폰"],
  ["无线耳机", "무선 이어폰"],
  ["蓝牙音箱", "블루투스 스피커"],
  ["蓝牙", "블루투스"],
  ["无线", "무선"],
  ["耳机", "이어폰"],
  ["耳机", "이어폰"],
  ["降噪", "노이즈캔슬링"],
  ["充电宝", "보조배터리"],
  ["充电器", "충전기"],
  ["充电", "충전"],
  ["数据线", "케이블"],
  ["手机壳", "휴대폰 케이스"],
  ["屏幕保护膜", "액정보호필름"],
  ["摄像头", "카메라"],
  ["音响", "스피커"],
  ["音箱", "스피커"],
  ["键盘", "키보드"],
  ["鼠标", "마우스"],
  ["风扇", "선풍기"],
  ["加湿器", "가습기"],
  ["夜灯", "무드등"],
  ["台灯", "스탠드 조명"],
  ["电动", "전동"],
  ["智能", "스마트"],
  ["迷你", "미니"],

  // 소재/특성
  ["不锈钢", "스테인리스"],
  ["硅胶", "실리콘"],
  ["陶瓷", "세라믹"],
  ["玻璃", "유리"],
  ["塑料", "플라스틱"],
  ["真皮", "천연가죽"],
  ["纯棉", "순면"],
  ["法兰绒", "플란넬"],
  ["珊瑚绒", "벨벳"],
  ["防水", "방수"],
  ["防滑", "미끄럼방지"],
  ["加厚", "두꺼운"],
  ["大容量", "대용량"],
  ["多功能", "다기능"],
  ["便携", "휴대용"],
  ["折叠", "접이식"],
  ["可折叠", "접이식"],
  ["家用", "가정용"],
  ["车载", "차량용"],
  ["户外", "아웃도어"],
  ["运动", "스포츠"],
  ["儿童", "아동"],
  ["婴儿", "유아"],
  ["学生", "학생"],
  ["女士", "여성"],
  ["男士", "남성"],

  // 생활/주방
  ["保温杯", "보온병"],
  ["水杯", "컵"],
  ["餐具", "식기"],
  ["切菜", "채소 슬라이서"],
  ["菜刀", "주방칼"],
  ["锅", "냄비"],
  ["厨房", "주방"],
  ["收纳", "수납"],
  ["置物架", "선반"],
  ["衣架", "옷걸이"],
  ["毛巾", "타월"],
  ["睡衣", "파자마"],
  ["家居服", "홈웨어"],
  ["拖鞋", "슬리퍼"],
  ["袜子", "양말"],
  ["帽子", "모자"],
  ["背包", "백팩"],
  ["雨伞", "우산"],
  ["洗衣", "세탁"],
  ["清洁", "청소"],
  ["拖把", "걸레"],

  // 뷰티
  ["洗面奶", "클렌징폼"],
  ["面膜", "마스크팩"],
  ["精华", "에센스"],
  ["防晒", "선크림"],
  ["口红", "립스틱"],
  ["香水", "향수"],
  ["化妆", "메이크업"],
  ["敏感肌", "민감성 피부"],

  // 색상/규격
  ["白色", "화이트"],
  ["黑色", "블랙"],
  ["红色", "레드"],
  ["蓝色", "블루"],
  ["粉色", "핑크"],
  ["绿色", "그린"],
  ["灰色", "그레이"],
  ["米色", "베이지"],
  ["尺寸", "사이즈"],
  ["均码", "프리사이즈"],
  ["套装", "세트"],
  ["规格", "옵션"],
  ["容量", "용량"],

  // 국가
  ["日本", "일본"],
  ["韩国", "한국"],
  ["美国", "미국"],
  ["德国", "독일"],

  // 영문 커머스 단어
  ["wireless", "무선"],
  ["bluetooth", "블루투스"],
  ["earbuds", "이어폰"],
  ["earphones", "이어폰"],
  ["headphones", "헤드폰"],
  ["headphone", "헤드폰"],
  ["noise cancelling", "노이즈캔슬링"],
  ["noise canceling", "노이즈캔슬링"],
  ["noise reduction", "노이즈캔슬링"],
  ["waterproof", "방수"],
  ["water resistant", "생활방수"],
  ["portable", "휴대용"],
  ["rechargeable", "충전식"],
  ["bladeless", "날개없는"],
  ["neck fan", "넥선풍기"],
  ["fan", "선풍기"],
  ["tumbler", "보온병"],
  ["thermos", "보온병"],
  ["bottle", "보틀"],
  ["stainless steel", "스테인리스"],
  ["silicone", "실리콘"],
  ["ceramic", "세라믹"],
  ["glass", "유리"],
  ["kitchen", "주방"],
  ["slicer", "슬라이서"],
  ["chopper", "채소 다지기"],
  ["storage", "수납"],
  ["desk", "데스크"],
  ["foldable", "접이식"],
  ["folding", "접이식"],
  ["oversized", "오버핏"],
  ["hoodie", "후드티"],
  ["sweatshirt", "맨투맨"],
  ["fleece", "플리스"],
  ["lined", "안감"],
  ["women's", "여성"],
  ["womens", "여성"],
  ["men's", "남성"],
  ["mens", "남성"],
  ["kids", "아동"],
  ["baby", "유아"],
  ["pajamas", "파자마"],
  ["pajama", "파자마"],
  ["slippers", "슬리퍼"],
  ["socks", "양말"],
  ["backpack", "백팩"],
  ["umbrella", "우산"],
  ["cable", "케이블"],
  ["charger", "충전기"],
  ["power bank", "보조배터리"],
  ["lamp", "조명"],
  ["light", "조명"],
  ["set", "세트"],
  ["pack", "세트"],
  ["pcs", "개입"],
  ["piece", "개입"],
  ["white", "화이트"],
  ["black", "블랙"],
  ["red", "레드"],
  ["blue", "블루"],
  ["pink", "핑크"],
  ["green", "그린"],
  ["grey", "그레이"],
  ["gray", "그레이"],
  ["beige", "베이지"],
  ["size", "사이즈"],
  ["gen", "세대"],
  ["generation", "세대"],

  // 도매·발주용 문구 → 삭제
  ["工厂直销", ""],
  ["厂家直销", ""],
  ["一件代发", ""],
  ["支持混批", ""],
  ["现货速发", ""],
  ["量大从优", ""],
  ["一件起批", ""],
  ["支持定制", ""],
  ["免费拿样", ""],
  ["品质保证", ""],
  ["跨境专供", ""],
  ["混批", ""],
  ["代发", ""],
  ["速发", ""],
  ["现货", ""],

  // 추가 생활·잡화 단어
  ["进口", "수입"],
  ["挂脖风扇", "목걸이 선풍기"],
  ["挂脖", "목걸이형"],
  ["静音", "저소음"],
  ["神器", "만능"],
  ["氨基酸", "아미노산"],
  ["保湿", "보습"],
  ["清洁", "세정"],
  ["毛孔", "모공"],
  ["泡沫", "거품"],
  ["洁面", "클렌징"],
  ["男女通用", "남녀공용"],
  ["保温瓶", "보온병"],
  ["衣物", "의류"],
  ["玩具", "장난감"],
  ["整理箱", "정리함"],
  ["收纳箱", "수납함"],
  ["带盖", "뚜껑형"],
  ["卡通", "캐릭터"],
  ["恐龙", "공룡"],
  ["亲子装", "패밀리룩"],
  ["保暖", "보온"],
  ["居家", "실내"],
  ["外穿", "외출용"],
  ["可爱", "귀여운"],
  ["舒适", "편안한"],
  ["柔软", "부드러운"],
  ["透气", "통기성"],
  ["亲肤", "피부친화"],
  ["不起球", "보풀없는"],
  ["不掉色", "색빠짐없는"],
  ["不缩水", "수축없는"],
  ["秋冬", "가을겨울"],
  ["冬季", "겨울"],
  ["夏季", "여름"],
  ["春季", "봄"],
  ["秋季", "가을"],
  ["蔬菜切片器", "채소 슬라이서"],
  ["切片器", "슬라이서"],
  ["男童女童", "남아 여아"],
  ["宝宝", "아기"],
  ["春夏", "봄여름"],
  ["高速", "고속"],
  ["箱", "박스"],
  ["整理", "정리"],
  ["大号", "대형"],
  ["小号", "소형"],
  ["中号", "중형"],
  ["冰丝", "아이스실크"],
  ["速干", "속건"],
  ["防晒衣", "자외선차단 의류"],
  ["墨镜", "선글라스"],
  ["围巾", "머플러"],
  ["手套", "장갑"],
  ["地毯", "러그"],
  ["窗帘", "커튼"],
  ["枕头", "베개"],
  ["床单", "시트"],
  ["被子", "이불"],
  ["灯", "조명"],
];

const DICTIONARY: Entry[] = RAW_DICTIONARY.map(([pattern, ko]) => ({
  pattern,
  ko,
  latin: /^[a-zA-Z' -]+$/.test(pattern),
})).sort((a, b) => b.pattern.length - a.pattern.length);

function replaceAll(text: string, entry: Entry): { text: string; hits: number } {
  let hits = 0;
  if (entry.latin) {
    const re = new RegExp(`\\b${entry.pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
    const next = text.replace(re, () => {
      hits += 1;
      return entry.ko;
    });
    return { text: next, hits };
  }
  let result = "";
  let cursor = 0;
  const replacement = entry.ko ? ` ${entry.ko} ` : " ";
  let index = text.indexOf(entry.pattern, cursor);
  while (index !== -1) {
    hits += 1;
    result += text.slice(cursor, index) + replacement;
    cursor = index + entry.pattern.length;
    index = text.indexOf(entry.pattern, cursor);
  }
  result += text.slice(cursor);
  return { text: result, hits };
}

export interface RuleOptimizeResult {
  name: string;
  /** 사전으로 바꾼 단어 수 */
  replaced: number;
  warnings: RowWarning[];
}

export function optimizeByRules(
  title: string,
  opts: { limit: number; forbidden: string[] }
): RuleOptimizeResult {
  let text = (title ?? "").toString().normalize("NFKC");
  let replaced = 0;

  for (const entry of DICTIONARY) {
    // 이미 바꾼 결과에 다시 걸리지 않도록 사전 패턴이 남아 있을 때만 치환
    if (!text.includes(entry.pattern) && !(entry.latin && new RegExp(entry.pattern, "i").test(text))) {
      continue;
    }
    const { text: next, hits } = replaceAll(text, entry);
    if (hits > 0) {
      text = next;
      replaced += hits;
    }
  }

  const sanitized = sanitizeProductName(text, opts);
  return { name: sanitized.value, replaced, warnings: sanitized.warnings };
}

/**
 * 영어권 마켓용 제목 정리.
 * 번역 사전을 쓰지 않고, 판매용 수식어만 지운 뒤 금지어·기호·길이를 정리한다.
 * (공급처 제목을 그대로 살리면서 마켓 규칙에 맞게 다듬는 것이 목적이다.)
 */
export function optimizeByRulesEn(
  title: string,
  opts: { limit: number; forbidden: string[] }
): RuleOptimizeResult {
  let text = (title ?? "").toString().normalize("NFKC");
  let replaced = 0;

  // 도매·판매용 수식어는 지운다. (금지어 목록에 없어도 항상 빼는 표현)
  const marketing = [
    "best seller",
    "bestseller",
    "hot sale",
    "free shipping",
    "free delivery",
    "limited time offer",
    "limited time",
    "while stocks last",
    "top rated",
    "new arrival",
    "high quality",
    "premium quality",
    "wholesale price",
    "factory direct",
    "oem",
    "odm",
    "dropshipping",
  ];

  for (const phrase of marketing) {
    const re = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "gi");
    text = text.replace(re, () => {
      replaced += 1;
      return " ";
    });
  }

  const sanitized = sanitizeProductName(text, { ...opts, locale: "en" });
  return { name: sanitized.value, replaced, warnings: sanitized.warnings };
}

/** 화면 언어에 맞는 규칙 엔진 */
export function optimizeByRulesFor(
  title: string,
  opts: { limit: number; forbidden: string[] },
  locale: "ko" | "en"
): RuleOptimizeResult {
  return locale === "en" ? optimizeByRulesEn(title, opts) : optimizeByRules(title, opts);
}
