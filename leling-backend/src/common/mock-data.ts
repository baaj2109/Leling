import {
  Collection,
  DimensionInfo,
  MemberTierInfo,
  Recommendation,
  RecommendationStatusInfo,
  Service,
  User,
  WalletTransaction,
} from './types';

export const mockDimensions: DimensionInfo[] = [
  {
    id: 'food',
    label: { 'zh-Hant': '食', 'zh-Hans': '食', en: 'Food' },
    subtitle: { 'zh-Hant': '餐飲營養', 'zh-Hans': '餐饮营养', en: 'Meals & nutrition' },
    iconSystemName: 'fork.knife',
    emoji: '🍱',
    tintHex: '#E07A5F',
    order: 0,
  },
  {
    id: 'housing',
    label: { 'zh-Hant': '住', 'zh-Hans': '住', en: 'Home' },
    subtitle: { 'zh-Hant': '居家照護', 'zh-Hans': '居家照护', en: 'Home care' },
    iconSystemName: 'house.fill',
    emoji: '🏠',
    tintHex: '#81B29A',
    order: 1,
  },
  {
    id: 'transport',
    label: { 'zh-Hant': '行', 'zh-Hans': '行', en: 'Transport' },
    subtitle: { 'zh-Hant': '出行陪同', 'zh-Hans': '出行陪同', en: 'Transport & escort' },
    iconSystemName: 'figure.walk.motion',
    emoji: '🚗',
    tintHex: '#3D405B',
    order: 2,
  },
  {
    id: 'travel',
    label: { 'zh-Hant': '遊', 'zh-Hans': '游', en: 'Travel' },
    subtitle: { 'zh-Hant': '慢遊康養', 'zh-Hans': '慢游康养', en: 'Slow travel & wellness' },
    iconSystemName: 'airplane',
    emoji: '✈️',
    tintHex: '#0077B6',
    order: 3,
  },
  {
    id: 'entertainment',
    label: { 'zh-Hant': '娛樂', 'zh-Hans': '娱乐', en: 'Leisure' },
    subtitle: { 'zh-Hant': '興趣社交', 'zh-Hans': '兴趣社交', en: 'Hobbies & friends' },
    iconSystemName: 'music.mic',
    emoji: '🎼',
    tintHex: '#F4A261',
    order: 4,
  },
  {
    id: 'health',
    label: { 'zh-Hant': '健康', 'zh-Hans': '健康', en: 'Health' },
    subtitle: { 'zh-Hant': '醫療保健', 'zh-Hans': '医疗保健', en: 'Medical & wellness' },
    iconSystemName: 'heart.fill',
    emoji: '❤️',
    tintHex: '#D62828',
    order: 5,
  },
  {
    id: 'endoflife',
    label: { 'zh-Hant': '終', 'zh-Hans': '终', en: 'Legacy' },
    subtitle: { 'zh-Hant': '後事規劃', 'zh-Hans': '后事规划', en: 'End-of-life planning' },
    iconSystemName: 'leaf.fill',
    emoji: '🍃',
    tintHex: '#6A4C93',
    order: 6,
  },
];

export const mockMemberTiers: MemberTierInfo[] = [
  { id: 'basic', label: { 'zh-Hant': '基礎卡', 'zh-Hans': '基础卡', en: 'Basic' }, order: 0 },
  { id: 'silver', label: { 'zh-Hant': '銀卡', 'zh-Hans': '银卡', en: 'Silver' }, order: 1 },
  { id: 'gold', label: { 'zh-Hant': '金卡', 'zh-Hans': '金卡', en: 'Gold' }, order: 2 },
];

export const mockRecommendationStatuses: RecommendationStatusInfo[] = [
  {
    id: 'pending_confirmation',
    label: { 'zh-Hant': '待您確認', 'zh-Hans': '待您确认', en: 'Awaiting confirmation' },
  },
  {
    id: 'confirmed',
    label: { 'zh-Hant': '已確認', 'zh-Hans': '已确认', en: 'Confirmed' },
  },
  {
    id: 'completed',
    label: { 'zh-Hant': '已完成', 'zh-Hans': '已完成', en: 'Completed' },
  },
];

export const mockServices: Service[] = [
  {
    id: 'svc-food-001',
    dimension: 'food',
    name: {
      'zh-Hant': '每週營養餐配送',
      'zh-Hans': '每周营养餐配送',
      en: 'Weekly Nutritious Meal Delivery',
    },
    description: {
      'zh-Hant': '營養師設計、低鹽低糖、每週配送 5 餐到府。',
      'zh-Hans': '营养师设计、低盐低糖、每周配送 5 餐到府。',
      en: 'Dietitian-designed, low-sodium and low-sugar; 5 meals per week.',
    },
    provider: {
      'zh-Hant': '本地中央廚房',
      'zh-Hans': '本地中央厨房',
      en: 'Partner Central Kitchen',
    },
    price: 1280,
    iconSystemName: 'fork.knife',
    tags: ['輕鬆', '營養師設計', '宅配到府'],
    themeColorHex: '#E07A5F',
  },
  {
    id: 'svc-food-002',
    dimension: 'food',
    name: {
      'zh-Hant': '社區長者食堂代訂',
      'zh-Hans': '社区长者食堂代订',
      en: 'Senior Community Cafeteria Booking',
    },
    description: {
      'zh-Hant': '由規劃師代為預約社區長者食堂，憑券取餐。',
      'zh-Hans': '由规划师代为预约社区长者食堂，凭券取餐。',
      en: 'Planner books the senior cafeteria; pick up with voucher.',
    },
    provider: {
      'zh-Hant': '認證社區食堂',
      'zh-Hans': '认证社区食堂',
      en: 'Certified Community Cafeteria',
    },
    price: 60,
    iconSystemName: 'cup.and.saucer.fill',
    tags: ['平價', '步行可達'],
    themeColorHex: '#E07A5F',
  },
  {
    id: 'svc-housing-001',
    dimension: 'housing',
    name: {
      'zh-Hant': '居家適老化改造評估',
      'zh-Hans': '居家适老化改造评估',
      en: 'Aging-in-Place Home Assessment',
    },
    description: {
      'zh-Hant': '專業團隊上門評估，提供防滑、扶手、照明等改造建議。',
      'zh-Hans': '专业团队上门评估，提供防滑、扶手、照明等改造建议。',
      en: 'On-site assessment with recommendations for grab bars, lighting, anti-slip.',
    },
    provider: {
      'zh-Hant': '適老化改造合作廠商',
      'zh-Hans': '适老化改造合作厂商',
      en: 'Aging-in-Place Partner',
    },
    price: 800,
    iconSystemName: 'house.fill',
    tags: ['上門服務', '專業團隊', '健保補助可用'],
    themeColorHex: '#81B29A',
  },
  {
    id: 'svc-housing-002',
    dimension: 'housing',
    name: {
      'zh-Hant': '家電清洗與深度保潔',
      'zh-Hans': '家电清洗与深度保洁',
      en: 'Appliance & Deep Cleaning',
    },
    description: {
      'zh-Hant': '冷氣、熱水器、油煙機清潔與全屋深度保潔。',
      'zh-Hans': '空调、热水器、油烟机清洁与全屋深度保洁。',
      en: 'AC, water heater, range hood cleaning plus deep clean.',
    },
    provider: {
      'zh-Hant': '本地家政服務',
      'zh-Hans': '本地家政服务',
      en: 'Local Housekeeping',
    },
    price: 580,
    iconSystemName: 'sparkles',
    tags: ['到府', '當週可預約'],
    themeColorHex: '#81B29A',
  },
  {
    id: 'svc-transport-001',
    dimension: 'transport',
    name: {
      'zh-Hant': '陪同就醫',
      'zh-Hans': '陪同就医',
      en: 'Medical Companion',
    },
    description: {
      'zh-Hant': '專人陪同掛號、看診、取藥，含交通安排。',
      'zh-Hans': '专人陪同挂号、看诊、取药，含交通安排。',
      en: 'Escort for registration, consultation, and pharmacy, transport included.',
    },
    provider: {
      'zh-Hant': '認證陪診團隊',
      'zh-Hans': '认证陪诊团队',
      en: 'Certified Companion Team',
    },
    price: 480,
    iconSystemName: 'figure.2.arms.open',
    tags: ['規劃師同行', '含交通'],
    themeColorHex: '#3D405B',
  },
  {
    id: 'svc-transport-002',
    dimension: 'transport',
    name: {
      'zh-Hant': '無障礙用車預約',
      'zh-Hans': '无障碍用车预约',
      en: 'Wheelchair-Accessible Ride',
    },
    description: {
      'zh-Hant': '可載輪椅的專車，含上下車協助。',
      'zh-Hans': '可载轮椅的专车，含上下车协助。',
      en: 'Wheelchair-accessible vehicle with boarding assistance.',
    },
    provider: {
      'zh-Hant': '無障礙車隊',
      'zh-Hans': '无障碍车队',
      en: 'Accessibility Fleet',
    },
    price: 320,
    iconSystemName: 'car.fill',
    tags: ['適合輪椅', '上下車協助'],
    themeColorHex: '#3D405B',
  },
  {
    id: 'svc-travel-001',
    dimension: 'travel',
    name: {
      'zh-Hant': '慢遊旅居 5 日團',
      'zh-Hans': '慢游旅居 5 日团',
      en: '5-Day Slow Travel Tour',
    },
    description: {
      'zh-Hant': '專為長者設計慢節奏行程，含醫療隨團。',
      'zh-Hans': '专为长者设计慢节奏行程，含医疗随团。',
      en: 'Slow-paced itinerary with on-tour medical staff.',
    },
    provider: {
      'zh-Hant': '銀髮旅遊合作社',
      'zh-Hans': '银发旅游合作社',
      en: 'Senior Travel Co.',
    },
    price: 12800,
    iconSystemName: 'airplane',
    tags: ['慢節奏', '醫療隨團', '小團出發'],
    themeColorHex: '#0077B6',
  },
  {
    id: 'svc-travel-002',
    dimension: 'travel',
    name: {
      'zh-Hant': '溫泉康養之旅',
      'zh-Hans': '温泉康养之旅',
      en: 'Hot Spring Wellness Trip',
    },
    description: {
      'zh-Hant': '兩天一夜溫泉康養與健康講座。',
      'zh-Hans': '两天一夜温泉康养与健康讲座。',
      en: '2D1N hot spring wellness with health seminar.',
    },
    provider: {
      'zh-Hant': '康養合作酒店',
      'zh-Hans': '康养合作酒店',
      en: 'Wellness Partner Hotel',
    },
    price: 4800,
    iconSystemName: 'drop.fill',
    tags: ['溫泉', '健康講座', '兩天一夜'],
    themeColorHex: '#0077B6',
  },
  {
    id: 'svc-entertainment-001',
    dimension: 'entertainment',
    name: {
      'zh-Hant': '線上書法課程',
      'zh-Hans': '线上书法课程',
      en: 'Online Calligraphy Class',
    },
    description: {
      'zh-Hant': '每週兩堂直播課，名師親授。',
      'zh-Hans': '每周两堂直播课，名师亲授。',
      en: 'Two live sessions per week with master instructor.',
    },
    provider: {
      'zh-Hant': '長青學苑',
      'zh-Hans': '长青学苑',
      en: 'Evergreen Academy',
    },
    price: 680,
    iconSystemName: 'pencil.and.scribble',
    tags: ['線上直播', '名師親授'],
    themeColorHex: '#F4A261',
  },
  {
    id: 'svc-entertainment-002',
    dimension: 'entertainment',
    name: {
      'zh-Hant': '老友聚會策劃',
      'zh-Hans': '老友聚会策划',
      en: 'Reunion Planning',
    },
    description: {
      'zh-Hant': '從場地、餐飲到接送一條龍規劃。',
      'zh-Hans': '从场地、餐饮到接送一条龙规划。',
      en: 'End-to-end planning: venue, catering, transport.',
    },
    provider: {
      'zh-Hant': '本地文娛商家',
      'zh-Hans': '本地文娱商家',
      en: 'Local Event Partners',
    },
    price: 1500,
    iconSystemName: 'person.3.fill',
    tags: ['一條龍', '適合多人'],
    themeColorHex: '#F4A261',
  },
  {
    id: 'svc-health-001',
    dimension: 'health',
    name: {
      'zh-Hant': '線上問診',
      'zh-Hans': '线上问诊',
      en: 'Online Doctor Consultation',
    },
    description: {
      'zh-Hant': '24 小時線上家醫科問診，含電子處方。',
      'zh-Hans': '24 小时线上家医科问诊，含电子处方。',
      en: '24/7 online family physician with e-prescription.',
    },
    provider: {
      'zh-Hant': '合作醫療平台',
      'zh-Hans': '合作医疗平台',
      en: 'Partner Telehealth',
    },
    price: 200,
    iconSystemName: 'stethoscope',
    tags: ['24 小時', '電子處方', '快速回覆'],
    themeColorHex: '#D62828',
  },
  {
    id: 'svc-health-002',
    dimension: 'health',
    name: {
      'zh-Hant': '三高監測解讀',
      'zh-Hans': '三高监测解读',
      en: 'Chronic Metrics Review',
    },
    description: {
      'zh-Hant': '由註冊護理師解讀血壓、血糖、血脂數據並給出生活建議。',
      'zh-Hans': '由注册护理师解读血压、血糖、血脂数据并给出生活建议。',
      en: 'Registered nurse reviews BP/glucose/lipid data with lifestyle advice.',
    },
    provider: {
      'zh-Hant': '社區衛生服務中心',
      'zh-Hans': '社区卫生服务中心',
      en: 'Community Health Center',
    },
    price: 380,
    iconSystemName: 'heart.text.square.fill',
    tags: ['註冊護理師', '生活建議'],
    themeColorHex: '#D62828',
  },
  {
    id: 'svc-endoflife-001',
    dimension: 'endoflife',
    name: {
      'zh-Hant': '遺囑諮詢與起草',
      'zh-Hans': '遗嘱咨询与起草',
      en: 'Will Consultation & Drafting',
    },
    description: {
      'zh-Hant': '專業律師一對一諮詢，協助起草具法律效力的遺囑。',
      'zh-Hans': '专业律师一对一咨询，协助起草具法律效力的遗嘱。',
      en: 'One-on-one consultation with legal will drafting.',
    },
    provider: {
      'zh-Hant': '合作律師事務所',
      'zh-Hans': '合作律师事务所',
      en: 'Partner Law Firm',
    },
    price: 2800,
    iconSystemName: 'doc.text.fill',
    tags: ['專業律師', '一對一'],
    themeColorHex: '#6A4C93',
  },
  {
    id: 'svc-endoflife-002',
    dimension: 'endoflife',
    name: {
      'zh-Hant': '生前契約諮詢',
      'zh-Hans': '生前契约咨询',
      en: 'Pre-Need Funeral Planning',
    },
    description: {
      'zh-Hant': '由認證殯葬機構協助規劃身後事流程。',
      'zh-Hans': '由认证殡葬机构协助规划身后事流程。',
      en: 'Certified funeral provider helps plan end-of-life arrangements.',
    },
    provider: {
      'zh-Hant': '認證殯葬機構',
      'zh-Hans': '认证殡葬机构',
      en: 'Certified Funeral Provider',
    },
    price: 5800,
    iconSystemName: 'leaf.fill',
    tags: ['認證機構', '生前規劃'],
    themeColorHex: '#6A4C93',
  },
];

export const mockCollections: Collection[] = [
  {
    id: 'col-slow-travel-2026',
    title: {
      'zh-Hant': '慢遊溫泉特集',
      'zh-Hans': '慢游温泉特集',
      en: 'Slow Travel & Hot Springs',
    },
    subtitle: {
      'zh-Hant': '本季精選旅居與康養行程',
      'zh-Hans': '本季精选旅居与康养行程',
      en: 'Curated this season',
    },
    serviceIds: ['svc-travel-001', 'svc-travel-002'],
    iconSystemName: 'sun.max.fill',
    heroColorHex: '#0077B6',
    order: 0,
  },
  {
    id: 'col-weekly-care-2026',
    title: {
      'zh-Hant': '本週居家關懷',
      'zh-Hans': '本周居家关怀',
      en: 'This Week at Home',
    },
    subtitle: {
      'zh-Hant': '飲食、就醫、清潔一次安排',
      'zh-Hans': '饮食、就医、清洁一次安排',
      en: 'Meals, escort, cleaning at once',
    },
    serviceIds: ['svc-food-001', 'svc-transport-001', 'svc-housing-002'],
    iconSystemName: 'house.fill',
    heroColorHex: '#E07A5F',
    order: 1,
  },
  {
    id: 'col-hobbies-spring',
    title: {
      'zh-Hant': '春日興趣社交',
      'zh-Hans': '春日兴趣社交',
      en: 'Spring Hobbies',
    },
    subtitle: {
      'zh-Hant': '線上課程與老友聚會',
      'zh-Hans': '线上课程与老友聚会',
      en: 'Online classes & reunions',
    },
    serviceIds: ['svc-entertainment-001', 'svc-entertainment-002'],
    iconSystemName: 'music.note',
    heroColorHex: '#F4A261',
    order: 2,
  },
];

// Default seed user. Password "demo1234" — hashed lazily during seed
// because bcrypt is not available at module-load time on every host.
export const mockUser: User = {
  id: 'user-001',
  email: 'demo@leling.local',
  name: '張秀英',
  age: 68,
  phone: '0912-345-678',
  tier: 'silver',
  walletBalance: 8420,
  yearlyFeeExpiresAt: '2026-12-31',
  familyContact: '張小明（兒子） 0987-654-321',
};

/** Cleartext password used during seed; never store this in production. */
export const mockUserPassword = 'demo1234';

export const mockRecommendation: Recommendation = {
  id: 'rec-2026-w19',
  weekOf: '2026-05-04',
  plannerName: '李規劃師',
  status: 'pending_confirmation',
  createdAt: '2026-05-05T09:30:00Z',
  items: [
    {
      id: 'rec-item-001',
      serviceId: 'svc-food-001',
      plannerNote: {
        'zh-Hant': '張阿姨，這週天氣熱，幫您勾選清淡口味的餐點。',
        'zh-Hans': '张阿姨，这周天气热，帮您勾选清淡口味的餐点。',
        en: 'Hot week ahead — selected lighter meals for you.',
      },
      selected: true,
    },
    {
      id: 'rec-item-002',
      serviceId: 'svc-transport-001',
      plannerNote: {
        'zh-Hant': '週四回診提醒，已安排陪同就醫。',
        'zh-Hans': '周四回诊提醒，已安排陪同就医。',
        en: 'Thursday follow-up — companion arranged.',
      },
      selected: true,
    },
    {
      id: 'rec-item-003',
      serviceId: 'svc-health-002',
      plannerNote: {
        'zh-Hant': '本月血壓數據要請護理師複查。',
        'zh-Hans': '本月血压数据要请护理师复查。',
        en: 'Monthly BP review by nurse.',
      },
      selected: false,
    },
    {
      id: 'rec-item-004',
      serviceId: 'svc-entertainment-001',
      plannerNote: {
        'zh-Hant': '您之前說想學書法，要不要試試線上課？',
        'zh-Hans': '您之前说想学书法，要不要试试线上课？',
        en: 'You mentioned wanting calligraphy — try the online class?',
      },
      selected: false,
    },
  ],
};

export const mockTransactions: WalletTransaction[] = [
  {
    id: 'tx-001',
    type: 'topup',
    amount: 5000,
    description: {
      'zh-Hant': '兒子代為儲值',
      'zh-Hans': '儿子代为储值',
      en: 'Top-up by family',
    },
    createdAt: '2026-05-01T10:00:00Z',
  },
  {
    id: 'tx-002',
    type: 'spend',
    amount: -1280,
    description: {
      'zh-Hant': '每週營養餐配送 - 4 月最後一週',
      'zh-Hans': '每周营养餐配送 - 4 月最后一周',
      en: 'Weekly meals — last week of April',
    },
    createdAt: '2026-04-28T08:00:00Z',
  },
  {
    id: 'tx-003',
    type: 'spend',
    amount: -480,
    description: {
      'zh-Hant': '陪同就醫 - 心臟內科',
      'zh-Hans': '陪同就医 - 心脏内科',
      en: 'Medical companion — cardiology',
    },
    createdAt: '2026-04-25T14:30:00Z',
  },
  {
    id: 'tx-004',
    type: 'topup',
    amount: 5000,
    description: {
      'zh-Hant': '會員自行儲值',
      'zh-Hans': '会员自行储值',
      en: 'Self top-up',
    },
    createdAt: '2026-04-15T11:20:00Z',
  },
];
