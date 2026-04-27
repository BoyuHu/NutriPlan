import { ChatMessage, Meal, ShoppingItem, UserProfile, WeeklyPlan } from "../types";

type IngredientCategory = ShoppingItem["category"];

const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

const pantry = {
  "抗炎饮食": ["姜黄粉", "黑胡椒", "橄榄油", "蓝莓", "核桃"],
  "增肌饮食": ["希腊酸奶", "鸡蛋", "低脂牛奶", "鹰嘴豆", "藜麦"],
  "术后康复": ["山药", "小米", "南瓜", "鲈鱼", "豆腐"],
  "日常养生": ["红枣", "枸杞", "燕麦", "菌菇", "芝麻"],
  "提升精力": ["香蕉", "糙米", "菠菜", "牛肉", "甜椒"],
};

const cityHints: Record<string, string[]> = {
  成都: ["莴笋", "豌豆尖", "仔姜", "鲫鱼"],
  上海: ["青菜", "河虾", "茭白", "鸡毛菜"],
  北京: ["小白菜", "山药", "牛肉", "口蘑"],
  广州: ["菜心", "鲈鱼", "冬瓜", "鲜虾"],
  深圳: ["芥蓝", "鲜虾", "番茄", "海鱼"],
  杭州: ["芦笋", "河虾", "笋", "小青菜"],
  昆明: ["菌菇", "豌豆尖", "土豆", "鸡肉"],
};

const proteinMap: Record<string, string[]> = {
  红肉: ["牛肉", "瘦猪里脊", "羊肉片"],
  白肉: ["鸡胸肉", "鸡腿肉", "火鸡肉"],
  海鲜鱼类: ["鲈鱼", "鳕鱼", "虾仁", "三文鱼"],
  蛋类: ["鸡蛋", "鹌鹑蛋"],
  豆制品: ["北豆腐", "豆腐干", "毛豆", "腐竹"],
  奶制品: ["希腊酸奶", "低脂牛奶", "奶酪"],
};

const stapleMap: Record<string, string[]> = {
  米饭: ["糙米饭", "杂粮饭", "胚芽米饭"],
  面食: ["荞麦面", "全麦意面", "手擀面"],
  粗粮杂粮: ["燕麦", "藜麦", "小米", "玉米"],
  薯类玉米: ["红薯", "土豆", "山药", "玉米"],
  低碳水: ["花菜米", "魔芋面", "生菜杯"],
};

const veggieMap: Record<string, string[]> = {
  绿叶菜: ["菠菜", "小白菜", "油麦菜", "生菜"],
  根茎类: ["胡萝卜", "莲藕", "山药", "南瓜"],
  瓜果类: ["番茄", "黄瓜", "冬瓜", "彩椒"],
  菌菇类: ["口蘑", "香菇", "金针菇", "蟹味菇"],
  十字花科: ["西兰花", "菜花", "羽衣甘蓝", "紫甘蓝"],
};

const recipeVerbs = {
  蒸煮: ["蒸熟后淋少量酱汁", "煮到刚熟，保留清甜"],
  "炖汤/一锅出": ["小火炖到汤色清亮", "一锅慢煮，最后放绿叶菜"],
  炖汤: ["小火炖到汤色清亮", "一锅慢煮，最后放绿叶菜"],
  爆炒: ["大火快炒，减少油量", "先炒蛋白质，再下蔬菜"],
  煎炸: ["少油煎至表面金黄", "用不粘锅薄油煎熟"],
  烘烤: ["烤到边缘微焦", "刷少量橄榄油后烘烤"],
  凉拌: ["焯水后拌入芝麻酱汁", "冷却后拌入橄榄油和醋"],
};

function listFromProfile(profile: UserProfile, map: Record<string, string[]>, fallback: string[]) {
  const values = profile.goals.length ? profile.goals : ["日常养生"];
  void values;
  return Object.keys(map)
    .filter((key) => JSON.stringify(profile).includes(key))
    .flatMap((key) => map[key])
    .concat(fallback);
}

function splitFreeText(text = "") {
  return text
    .split(/[，,、\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function removeBlocked(items: string[], profile: UserProfile, feedback = "") {
  const blocked = [...splitFreeText(profile.taboos), ...splitFreeText(profile.dislikes)]
    .filter((word) => word.length > 1);
  const explicit = splitFreeText(profile.likes);
  const filtered = items.filter((item) => !blocked.some((word) => item.includes(word) || word.includes(item)));
  let pool = [...explicit, ...filtered].filter(Boolean);

  if (profile.budget === "节省") {
    pool = pool.filter((item) => !/三文鱼|鳕鱼|河虾|鲜虾|奶酪|蓝莓/.test(item));
  }

  if (/清淡|感冒|胃|轻|恢复/.test(feedback + profile.notes)) {
    return pool.filter((item) => !["羊肉片", "牛肉", "煎炸"].includes(item));
  }

  return pool;
}

function pick(items: string[], index: number) {
  return items[index % Math.max(items.length, 1)] || "豆腐";
}

function categoryFor(item: string): IngredientCategory {
  if (/鸡|牛|鱼|虾|蛋|豆腐|酸奶|奶|肉|毛豆|腐竹/.test(item)) return "蛋白质";
  if (/米|面|麦|藜|薯|玉米|山药|魔芋/.test(item)) return "主食";
  if (/粉|油|胡椒|姜黄|枸杞|红枣|核桃|芝麻|酱|醋/.test(item)) return "调理补充";
  if (/菜|菇|瓜|椒|笋|藕|番茄|菠菜|莴笋|芦笋|南瓜|胡萝卜/.test(item)) return "蔬菜类";
  return "其他";
}

function makeMeal(
  label: "breakfast" | "lunch" | "dinner",
  protein: string,
  staple: string,
  veggie: string,
  cooking: string,
  fastMode: boolean,
  mealPrepMode: boolean,
  index: number,
): Meal {
  const mealNames = {
    breakfast: [`${staple}${protein}能量碗`, `${protein}${veggie}暖早餐`, `${staple}配${protein}`],
    lunch: [`${protein}${veggie}平衡便当`, `${protein}配${staple}与${veggie}`, `${veggie}${protein}一锅餐`],
    dinner: [`${protein}${veggie}舒缓晚餐`, `${veggie}${protein}清润汤饭`, `${protein}小份${staple}`],
  };
  const emoji = label === "breakfast" ? "🍳" : label === "lunch" ? "🍱" : "🥣";
  const verbOptions = recipeVerbs[cooking as keyof typeof recipeVerbs] || recipeVerbs["蒸煮"];
  const mainVerb = pick(verbOptions, index);
  const prepTime = fastMode ? "12-18分钟" : mealPrepMode ? "18分钟 + 可复用备餐" : label === "dinner" ? "25分钟" : "20-30分钟";

  return {
    name: pick(mealNames[label], index),
    ingredients: [protein, staple, veggie, "姜黄/黑胡椒少许"].join("、"),
    instructions: [
      mealPrepMode ? `把${staple}和部分${protein}一次做出两餐量，留一份作次日便当。` : `提前把${staple}准备到七分熟，节省当天烹饪时间。`,
      `${protein}简单调味，${mainVerb}。`,
      `${veggie}最后加入，保持颜色和口感。`,
      "出锅前补一点优质油脂，口味保持清爽。",
    ],
    prepTime,
    emoji,
  };
}

function buildShoppingList(meals: WeeklyPlan["meals"], profile: UserProfile): WeeklyPlan["shoppingList"] {
  const seen = new Set<string>();
  const items: ShoppingItem[] = [];

  meals.forEach((day) => {
    [day.breakfast, day.lunch, day.dinner].forEach((meal) => {
      meal.ingredients.split("、").forEach((raw) => {
        const name = raw.replace(/少许|一把|适量/g, "").trim();
        if (!name || seen.has(name)) return;
        seen.add(name);
        items.push({ id: `item-${items.length + 1}`, name, category: categoryFor(name), bought: false });
      });
    });
  });

  const goalPantry = profile.goals.flatMap((goal) => pantry[goal as keyof typeof pantry] || []);
  goalPantry.forEach((name) => {
    if (!seen.has(name)) {
      seen.add(name);
      items.push({ id: `item-${items.length + 1}`, name, category: categoryFor(name), bought: false });
    }
  });

  const firstTripLimit = profile.fridgeSpace === "空间有限" ? 12 : 18;
  const secondTripLimit = profile.shoppingFreq === "每天购买" ? 8 : 14;

  return {
    firstTrip: items.filter((item) => item.category !== "蔬菜类").slice(0, firstTripLimit),
    secondTrip: items.filter((item) => item.category === "蔬菜类").slice(0, secondTripLimit),
  };
}

export async function generateWeeklyPlan(
  profile: UserProfile,
  feedback = "",
  feedbackHistory: string[] = [],
): Promise<WeeklyPlan> {
  await new Promise((resolve) => window.setTimeout(resolve, 650));

  const cityFoods = Object.entries(cityHints).find(([city]) => profile.city?.includes(city))?.[1] || [];
  const proteins = removeBlocked(listFromProfile(profile, proteinMap, ["鸡蛋", "北豆腐", "鸡胸肉"]), profile, feedback);
  const staples = removeBlocked(listFromProfile(profile, stapleMap, ["糙米饭", "燕麦", "红薯"]), profile, feedback);
  const veggies = removeBlocked([...cityFoods, ...listFromProfile(profile, veggieMap, ["菠菜", "番茄", "口蘑"])], profile, feedback);
  const cooking = profile.cooking.length ? profile.cooking : ["蒸煮"];
  const fastMode = /10分钟|快手|忙|简单/.test(profile.cookingTime + feedback);
  const mealPrepMode = /备餐|带饭|上班/.test(`${profile.planMode}${profile.eatScenario}${feedback}`);

  const meals = days.map((day, index) => {
    const breakfastProtein = pick(proteins, index + 2);
    const lunchProtein = pick(proteins, index);
    const dinnerProtein = pick(proteins, index + 1);
    return {
      day,
      breakfast: makeMeal("breakfast", breakfastProtein, pick(staples, index), pick(veggies, index + 1), pick(cooking, index), fastMode, mealPrepMode, index),
      lunch: makeMeal("lunch", lunchProtein, pick(staples, index + 1), pick(veggies, index + 2), pick(cooking, index + 1), fastMode, mealPrepMode, index),
      dinner: makeMeal("dinner", dinnerProtein, pick(staples, index + 2), pick(veggies, index + 3), pick(cooking, index + 2), fastMode, mealPrepMode, index),
    };
  });

  const titlePrefix = feedback ? "已微调的" : "七日";
  const dietGoal = profile.goals.length ? profile.goals.join(" + ") : "日常养生";
  const modeLabel = profile.planMode ? `${profile.planMode} · ` : "";
  const allIngredients = new Set(
    meals.flatMap((day) => [day.breakfast, day.lunch, day.dinner].flatMap((meal) => meal.ingredients.split("、"))),
  );

  return {
    title: `${titlePrefix}${modeLabel}${dietGoal}元气周计划`,
    dietGoal,
    diversityCount: allIngredients.size,
    city: profile.city || "本地适配",
    meals,
    shoppingList: buildShoppingList(meals, profile),
    feedbackHistory,
  };
}

export async function chatStep(history: ChatMessage[]): Promise<string> {
  const last = history.at(-1)?.content || "";
  if (!last.trim()) return "先告诉我你最近最想改善的一件事，比如精力、增肌、控炎或恢复。";
  return "我记下了。现在可以生成一版周计划，也可以继续补充忌口、城市和烹饪时间。";
}
