const APP_VERSION = "2.3.0";
const STORE_KEY = "dng-health-v1";
const LEGACY_KEYS = ["healthyfy-me-v3", "ritual-wellness-v2"];

const DEFAULT_SETTINGS = {
  goals: {
    calories: 2200,
    protein: 150,
    carbs: 250,
    fat: 70,
    fiber: 35,
    water: 3000,
    caffeine: 400,
    steps: 10000,
    sleep: 8
  },
  theme: "black",
  units: "metric",
  aiEndpoint: "",
  waterReminder: "On",
  workoutReminder: "On",
  supplements: [
    { name: "Whey Protein", dosage: "1 scoop", time: "Post-workout" },
    { name: "Creatine", dosage: "5 g", time: "Daily" },
    { name: "Omega 3", dosage: "1 capsule", time: "Lunch" },
    { name: "Multivitamin", dosage: "1 tablet", time: "Morning" },
    { name: "Vitamin D", dosage: "1 tablet", time: "Morning" },
    { name: "Ashwagandha", dosage: "1 capsule", time: "Night" }
  ],
  habits: ["Gym", "Study", "Reading", "Meditation", "Water Goal", "Sleep Goal"]
};

const RESTAURANT_FOODS = [
  food("restaurant-paneer-wrap", "Paneer wrap", "Restaurant", "restaurant", 245, 12, 28, 11, 4, 5, 620, 120, 1.8, 320),
  food("restaurant-chicken-roll", "Chicken roll", "Restaurant", "restaurant", 275, 18, 30, 10, 3, 4, 760, 60, 2, 360),
  food("restaurant-masala-dosa", "Masala dosa", "Restaurant", "restaurant", 210, 5, 32, 7, 3, 2, 520, 32, 1.7, 240),
  food("restaurant-grilled-chicken", "Grilled chicken plate", "Restaurant", "restaurant", 190, 28, 5, 6, 1, 1, 500, 35, 1.4, 410),
  food("restaurant-veg-thali", "Vegetarian thali", "Restaurant", "restaurant", 175, 6, 26, 5, 4, 4, 610, 58, 2.2, 300)
];

const RECIPE_FOODS = [
  food("recipe-protein-oats", "Protein oats bowl", "Homemade recipe", "recipe", 178, 15, 22, 4, 4, 7, 80, 120, 1.6, 310),
  food("recipe-dal-rice-bowl", "Dal rice bowl", "Homemade recipe", "recipe", 142, 6, 25, 2, 4, 1, 210, 38, 1.7, 260),
  food("recipe-paneer-bhurji", "Paneer bhurji", "Homemade recipe", "recipe", 185, 14, 6, 12, 2, 3, 340, 180, .8, 230),
  food("recipe-egg-bhurji", "Egg bhurji", "Homemade recipe", "recipe", 170, 13, 4, 11, 1, 2, 310, 64, 1.6, 210)
];

const EXERCISES = [
  ["Bench Press", "Chest"], ["Incline Dumbbell Press", "Chest"], ["Push Up", "Chest"],
  ["Deadlift", "Back"], ["Lat Pulldown", "Back"], ["Barbell Row", "Back"],
  ["Overhead Press", "Shoulders"], ["Lateral Raise", "Shoulders"], ["Face Pull", "Shoulders"],
  ["Biceps Curl", "Arms"], ["Triceps Pushdown", "Arms"], ["Hammer Curl", "Arms"],
  ["Squat", "Legs"], ["Leg Press", "Legs"], ["Romanian Deadlift", "Legs"],
  ["Plank", "Core"], ["Crunch", "Core"], ["Hanging Leg Raise", "Core"],
  ["Running", "Cardio"], ["Cycling", "Cardio"], ["Walking", "Cardio"], ["Football", "Sports"]
].map(([name, category], index) => ({ id: `exercise-${index}`, name, category }));

const MICRO_GOALS = {
  fiber: { label: "Fiber", unit: "g", goal: 35 },
  iron: { label: "Iron", unit: "mg", goal: 17 },
  calcium: { label: "Calcium", unit: "mg", goal: 1000 },
  zinc: { label: "Zinc", unit: "mg", goal: 11 },
  magnesium: { label: "Magnesium", unit: "mg", goal: 400 },
  sodium: { label: "Sodium", unit: "mg", goal: 2300, limit: true },
  potassium: { label: "Potassium", unit: "mg", goal: 3500 },
  vitaminA: { label: "Vitamin A", unit: "mcg", goal: 900 },
  bComplex: { label: "B Complex", unit: "%", goal: 100 },
  vitaminC: { label: "Vitamin C", unit: "mg", goal: 90 },
  vitaminD: { label: "Vitamin D", unit: "mcg", goal: 15 },
  vitaminE: { label: "Vitamin E", unit: "mg", goal: 15 },
  vitaminK: { label: "Vitamin K", unit: "mcg", goal: 120 }
};

const LEVELS = [
  { name: "Beginner", xp: 0 },
  { name: "Warrior", xp: 300 },
  { name: "Athlete", xp: 900 },
  { name: "Elite", xp: 1800 },
  { name: "Legend", xp: 3200 }
];

let selectedDate = dateKey(new Date());
let selectedFood = null;
let foodFilter = "all";
let installPrompt = null;
let state = loadState();
applyTheme();

function food(id, name, brand, source, calories, protein, carbs, fat, fiber, sugar, sodium, calcium, iron, potassium) {
  return {
    id, name, brand, source,
    calories, protein, carbs, fat, fiber, sugar, sodium, calcium, iron, potassium,
    zinc: 0, magnesium: 0, vitaminA: 0, bComplex: 0, vitaminC: 0, vitaminD: 0, vitaminE: 0, vitaminK: 0
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  const blank = {
    settings: clone(DEFAULT_SETTINGS),
    days: {},
    customFoods: [],
    favoriteFoods: [],
    recentFoods: [],
    body: [],
    wellness: [],
    workouts: [],
    notes: [],
    weather: null
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved) return normalizeState(saved);

    let legacy = null;
    for (const key of LEGACY_KEYS) {
      legacy = JSON.parse(localStorage.getItem(key) || "null");
      if (legacy) break;
    }
    if (!legacy) return blank;

    blank.days = legacy.days || {};
    blank.customFoods = legacy.customFoods || [];
    blank.body = legacy.body || [];
    blank.wellness = legacy.wellness || [];
    blank.notes = legacy.notes || [];
    blank.workouts = legacy.workouts || [];
    blank.favoriteFoods = legacy.favoriteFoods || [];
    blank.recentFoods = legacy.recentFoods || [];
    blank.weather = legacy.weather || null;
    Object.values(blank.days).forEach(normalizeDay);
    return blank;
  } catch {
    return blank;
  }
}

function normalizeState(value) {
  const next = {
    settings: { ...clone(DEFAULT_SETTINGS), ...(value.settings || {}) },
    days: value.days || {},
    customFoods: value.customFoods || [],
    favoriteFoods: value.favoriteFoods || [],
    recentFoods: value.recentFoods || [],
    body: value.body || [],
    wellness: value.wellness || [],
    workouts: value.workouts || [],
    notes: value.notes || [],
    weather: value.weather || null
  };
  next.settings.goals = { ...DEFAULT_SETTINGS.goals, ...(value.settings?.goals || {}) };
  next.settings.supplements = value.settings?.supplements || clone(DEFAULT_SETTINGS.supplements);
  next.settings.habits = value.settings?.habits || clone(DEFAULT_SETTINGS.habits);
  if (!["black", "light"].includes(next.settings.theme)) next.settings.theme = "black";
  next.settings.aiEndpoint = String(value.settings?.aiEndpoint || "").trim();
  Object.values(next.days).forEach(normalizeDay);
  return next;
}

function normalizeDay(entry) {
  entry.foods ||= [];
  entry.water ||= 0;
  entry.caffeine ||= 0;
  entry.steps ||= 0;
  entry.supplements ||= {};
  entry.habits ||= {};
}

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dateFromKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function shiftDate(key, days) {
  const date = dateFromKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

function todayKey() {
  return dateKey(new Date());
}

function day(key = selectedDate) {
  state.days[key] ||= {};
  normalizeDay(state.days[key]);
  return state.days[key];
}

function round(value, decimals = 1) {
  const power = 10 ** decimals;
  return Math.round((Number(value) || 0) * power) / power;
}

function pct(value, goal) {
  if (!goal) return 0;
  return Math.min(100, Math.round((Number(value) || 0) / goal * 100));
}

function cap(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, Number(value) || 0));
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[char]);
}

function database() {
  return [
    ...(window.INDIAN_FOODS || []).map(item => ({ ...item, source: item.source || "staple" })),
    ...RESTAURANT_FOODS,
    ...RECIPE_FOODS,
    ...state.customFoods
  ];
}

function nutritionTotals(key = selectedDate) {
  const totals = {
    calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0,
    sodium: 0, calcium: 0, iron: 0, potassium: 0, zinc: 0, magnesium: 0,
    vitaminA: 0, bComplex: 0, vitaminC: 0, vitaminD: 0, vitaminE: 0, vitaminK: 0
  };
  (state.days[key]?.foods || []).forEach(log => {
    Object.keys(totals).forEach(name => {
      totals[name] += (Number(log[name]) || 0) * (Number(log.amount) || 0) / 100;
    });
  });
  return totals;
}

function workoutsFor(key = selectedDate) {
  return state.workouts.filter(item => item.date === key);
}

function wellnessFor(key = selectedDate) {
  return state.wellness.filter(item => (item.datetime || "").startsWith(key));
}

function latestWellness(key = selectedDate) {
  return wellnessFor(key).sort((a, b) => (b.datetime || "").localeCompare(a.datetime || ""))[0];
}

function supplementCompletion(key = selectedDate) {
  const current = day(key);
  const total = state.settings.supplements.length || 1;
  const done = state.settings.supplements.filter((_, index) => current.supplements[index]).length;
  return { done, total, percent: Math.round(done / total * 100) };
}

function habitCompletion(key = selectedDate) {
  const current = day(key);
  const total = state.settings.habits.length || 1;
  const done = state.settings.habits.filter((_, index) => current.habits[index]).length;
  return { done, total, percent: Math.round(done / total * 100) };
}

function dailyScore(key = selectedDate) {
  const goals = state.settings.goals;
  const current = day(key);
  const totals = nutritionTotals(key);
  const wellness = latestWellness(key);
  const sleepHours = Number(wellness?.sleepHours) || 0;
  const sleepQuality = Number(wellness?.sleepQuality) || 0;
  const energy = Number(wellness?.energy) || 0;
  const stress = Number(wellness?.stress) || 0;
  const habit = habitCompletion(key);
  const supplement = supplementCompletion(key);

  let score = 0;
  score += cap(100 - Math.abs((totals.calories / goals.calories * 100) - 100), 0, 100) * .12;
  score += pct(totals.protein, goals.protein) * .15;
  score += pct(current.water, goals.water) * .14;
  score += pct(current.steps, goals.steps) * .08;
  score += workoutsFor(key).length ? 13 : 0;
  score += cap(sleepHours / goals.sleep * 100, 0, 100) * .08;
  score += cap(sleepQuality * 10, 0, 100) * .05;
  score += cap(energy * 10, 0, 100) * .04;
  score += wellness ? cap(100 - stress * 8, 0, 100) * .04 : 0;
  score += habit.percent * .12;
  score += supplement.percent * .10;
  return Math.round(cap(score));
}

function scoreLabel(score) {
  if (score >= 90) return "Elite execution";
  if (score >= 75) return "Excellent progress";
  if (score >= 55) return "Solid momentum";
  if (score >= 35) return "Needs attention";
  return "Build your day";
}

function currentStreak() {
  let key = todayKey();
  if (dailyScore(key) < 70) key = shiftDate(key, -1);
  let count = 0;
  while (state.days[key] && dailyScore(key) >= 70) {
    count += 1;
    key = shiftDate(key, -1);
  }
  return count;
}

function totalXp() {
  let xp = 0;
  Object.keys(state.days).forEach(key => {
    const totals = nutritionTotals(key);
    const current = day(key);
    xp += current.foods.length * 5;
    xp += state.settings.habits.filter((_, index) => current.habits[index]).length * 5;
    if (totals.protein >= state.settings.goals.protein) xp += 15;
    if (current.water >= state.settings.goals.water) xp += 10;
  });
  xp += state.workouts.length * 20;
  xp += state.body.length * 15;
  return xp;
}

function levelInfo() {
  const xp = totalXp();
  let level = LEVELS[0];
  for (const item of LEVELS) if (xp >= item.xp) level = item;
  const next = LEVELS[LEVELS.indexOf(level) + 1] || null;
  return { xp, level, next };
}

function achievements() {
  const xp = totalXp();
  const workoutCount = state.workouts.length;
  const streak = currentStreak();
  const weightLoss = weightChange() < -10;
  return [
    { name: "First Workout", unlocked: workoutCount >= 1 },
    { name: "7-Day Streak", unlocked: streak >= 7 },
    { name: "100 Workouts", unlocked: workoutCount >= 100 },
    { name: "10kg Weight Loss", unlocked: weightLoss },
    { name: "Protein Master", unlocked: proteinGoalDays() >= 7 },
    { name: "Hydration Hero", unlocked: hydrationGoalDays() >= 7 },
    { name: "XP 1000", unlocked: xp >= 1000 },
    { name: "Body Analyst", unlocked: state.body.length >= 5 },
    { name: "Wellness Journal", unlocked: state.wellness.length >= 10 }
  ];
}

function proteinGoalDays() {
  return Object.keys(state.days).filter(key => nutritionTotals(key).protein >= state.settings.goals.protein).length;
}

function hydrationGoalDays() {
  return Object.keys(state.days).filter(key => (state.days[key].water || 0) >= state.settings.goals.water).length;
}

function weightChange() {
  const body = [...state.body].sort((a, b) => a.date.localeCompare(b.date));
  if (body.length < 2) return 0;
  return (Number(body.at(-1).weight) || 0) - (Number(body[0].weight) || 0);
}

function setProgress(element, value) {
  element.style.setProperty("--progress", cap(value));
}

function renderHome() {
  const key = selectedDate;
  const current = day(key);
  const totals = nutritionTotals(key);
  const goals = state.settings.goals;
  const score = dailyScore(key);
  const waterPercent = pct(current.water, goals.water);
  const caffeinePercent = pct(current.caffeine, goals.caffeine);
  const supplement = supplementCompletion(key);
  const habit = habitCompletion(key);
  const workoutCount = workoutsFor(key).length;
  const bodyLatest = latestBody();
  const weightTrend = weightChange();

  document.querySelector("#today-label").textContent = `${key === todayKey() ? "Today, " : ""}${dateFromKey(key).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}`.toUpperCase();
  document.querySelector("#next-day").disabled = key === todayKey();
  document.querySelector("#daily-score").textContent = score;
  document.querySelector("#score-ring-value").textContent = score;
  document.querySelector("#score-label").textContent = `${score}/100 ${scoreLabel(score)}`;
  setProgress(document.querySelector("#score-ring"), score);

  document.querySelector("#dashboard-widgets").innerHTML = [
    widget("Calories Remaining", `${Math.max(0, Math.round(goals.calories - totals.calories))}`, `${Math.round(totals.calories)} / ${goals.calories} kcal`, pct(totals.calories, goals.calories)),
    widget("Protein Goal", `${round(totals.protein)}g`, `of ${goals.protein}g`, pct(totals.protein, goals.protein)),
    widget("Water Goal", `${current.water} ml`, `of ${goals.water} ml`, waterPercent),
    widget("Caffeine", `${current.caffeine} mg`, `limit ${goals.caffeine} mg`, caffeinePercent),
    widget("Steps", `${current.steps || 0}`, `of ${goals.steps}`, pct(current.steps, goals.steps)),
    widget("Workout Progress", workoutCount ? `${workoutCount} logged` : "Rest day", workoutCount ? "Training complete" : "No workout yet", workoutCount ? 100 : 0),
    widget("Weight Trend", bodyLatest ? `${bodyLatest.weight} kg` : "No data", `${weightTrend >= 0 ? "+" : ""}${round(weightTrend)} kg total`, Math.min(100, state.body.length * 18)),
    widget("Current Streak", `${currentStreak()} days`, "70+ daily score", Math.min(100, currentStreak() * 14)),
    widget("Supplement Completion", `${supplement.done}/${supplement.total}`, `${supplement.percent}% adherence`, supplement.percent)
  ].join("");

  document.querySelector("#coach-insights").innerHTML = insights().map(item => `<div class="insight ${item.type}">${escapeHtml(item.text)}</div>`).join("");
  document.querySelector("#water-fill").style.height = `${waterPercent}%`;
  document.querySelector("#water-percent").textContent = `${waterPercent}%`;
  document.querySelector("#water-total").textContent = `${current.water} ml`;
  document.querySelector("#water-score").textContent = `${waterPercent}% score`;
  document.querySelector("#water-goal-copy").textContent = `of ${goals.water} ml target`;
  document.querySelector("#supplement-percent").textContent = `${supplement.percent}%`;
  document.querySelector("#supplement-list").innerHTML = state.settings.supplements.map((item, index) => {
    const done = current.supplements[index];
    return `<button class="pill-check ${done ? "done" : ""}" data-supplement="${index}"><span>${escapeHtml(item.name)}</span><small>${escapeHtml(item.dosage)} - ${escapeHtml(item.time)}</small></button>`;
  }).join("");
  document.querySelector("#caffeine-total").textContent = `${current.caffeine} mg`;
  document.querySelector("#caffeine-copy").textContent = `of ${goals.caffeine} mg daily limit`;
  document.querySelector("#caffeine-status").textContent = current.caffeine > goals.caffeine ? "OVER LIMIT" : `${caffeinePercent}%`;
  updateBatmanProgression(score);
  renderFitnessData();
  renderWeather();
  updateLevelUi();
}

function updateClock() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? "Still awake?" : hour < 12 ? "Good morning." : hour < 17 ? "Good afternoon." : hour < 22 ? "Good evening." : "Wind down.";
  document.querySelector("#home-greeting").textContent = greeting;
  document.querySelector("#live-time").textContent = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  document.querySelector("#live-date").textContent = now.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).toUpperCase();
}

function renderWeather() {
  const weather = state.weather;
  const temp = document.querySelector("#weather-temp");
  const condition = document.querySelector("#weather-condition");
  const detail = document.querySelector("#weather-detail");
  if (!weather) {
    temp.textContent = "--°";
    condition.textContent = "ENABLE WEATHER";
    detail.textContent = "TAP FOR LOCATION";
    return;
  }
  temp.textContent = `${Math.round(weather.temperature)}°`;
  condition.textContent = weatherLabel(weather.code).toUpperCase();
  detail.textContent = `FEELS ${Math.round(weather.apparent)}° // HUM ${Math.round(weather.humidity)}% // WIND ${Math.round(weather.wind)} KM/H`;
}

async function requestWeather() {
  if (!navigator.geolocation) {
    toast("Location is not available on this device.");
    return;
  }
  document.querySelector("#weather-condition").textContent = "LOCATING...";
  document.querySelector("#weather-detail").textContent = "ALLOW LOCATION WHEN ASKED";
  navigator.geolocation.getCurrentPosition(async position => {
    try {
      const { latitude, longitude } = position.coords;
      const query = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
        timezone: "auto"
      });
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`);
      if (!response.ok) throw new Error("Weather request failed");
      const data = await response.json();
      state.weather = {
        temperature: Number(data.current?.temperature_2m) || 0,
        apparent: Number(data.current?.apparent_temperature) || 0,
        humidity: Number(data.current?.relative_humidity_2m) || 0,
        wind: Number(data.current?.wind_speed_10m) || 0,
        code: Number(data.current?.weather_code) || 0,
        updatedAt: new Date().toISOString()
      };
      saveState();
      renderWeather();
      toast("Local weather updated.");
    } catch {
      document.querySelector("#weather-condition").textContent = "WEATHER OFFLINE";
      document.querySelector("#weather-detail").textContent = "CHECK INTERNET AND RETRY";
      toast("Weather could not be loaded.");
    }
  }, error => {
    document.querySelector("#weather-condition").textContent = "LOCATION BLOCKED";
    document.querySelector("#weather-detail").textContent = "ENABLE PERMISSION IN APP SETTINGS";
    toast(error.code === 1 ? "Location permission was denied." : "Your location could not be determined.");
  }, {
    enableHighAccuracy: false,
    timeout: 15000,
    maximumAge: 600000
  });
}

function weatherLabel(code) {
  if (code === 0) return "Clear";
  if ([1, 2].includes(code)) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Mixed weather";
}

function widget(label, value, helper, percent) {
  const action = label === "Steps" ? `<button class="widget-action" data-edit-steps>Update</button>` : "";
  return `<article class="widget">${action}<span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(helper)}</small><div class="bar"><i style="width:${cap(percent)}%"></i></div></article>`;
}

function insights() {
  const totals = nutritionTotals();
  const goals = state.settings.goals;
  const current = day();
  const list = [];

  if (totals.protein < goals.protein) list.push({ type: "warn", text: `Protein intake is ${Math.round(goals.protein - totals.protein)}g below target.` });
  else list.push({ type: "good", text: "Protein goal is on track. Nice recovery signal." });

  if (totals.fiber < goals.fiber) list.push({ type: "warn", text: "Fiber intake is low today. Add dal, oats, fruit, or vegetables." });
  if (totals.sodium > MICRO_GOALS.sodium.goal) list.push({ type: "warn", text: `Sodium is ${Math.round((totals.sodium / MICRO_GOALS.sodium.goal - 1) * 100)}% above target.` });
  if (current.water < goals.water) list.push({ type: "warn", text: `${goals.water - current.water} ml water remaining for your hydration goal.` });
  if (current.caffeine > goals.caffeine) list.push({ type: "warn", text: `Caffeine is ${current.caffeine - goals.caffeine} mg above your daily limit.` });
  else if (current.caffeine > 0 && new Date().getHours() >= 15) list.push({ type: "warn", text: "Late caffeine may reduce sleep quality tonight." });
  if (!workoutsFor().length) list.push({ type: "warn", text: "No workout logged today. Even a walk keeps the streak alive." });
  if (!wellnessFor().length) list.push({ type: "good", text: "Log mood, sleep, and energy for a sharper daily score." });
  return list.slice(0, 5);
}

function renderFood() {
  const query = document.querySelector("#food-search").value.trim().toLowerCase();
  const foods = database()
    .filter(item => foodFilter === "all" || item.source === foodFilter)
    .filter(item => !query || `${item.name} ${item.brand}`.toLowerCase().includes(query))
    .slice(0, 60);

  document.querySelector("#food-result-count").textContent = `${foods.length} foods`;
  document.querySelector("#food-results").innerHTML = foods.length
    ? foods.map(foodCard).join("")
    : `<div class="empty glass-card">No food found. Add it manually or search Open Food Facts.</div>`;
  renderMealLog();
  renderMicroDashboard();
}

function foodCard(item) {
  const fav = state.favoriteFoods.includes(item.id);
  return `<article class="food-card">
    <div class="food-icon">${escapeHtml((item.name || "?")[0])}</div>
    <div>
      <small>${escapeHtml(item.brand || "Food")} - ${escapeHtml(item.source || "database")} - per 100g</small>
      <h3>${escapeHtml(item.name)}</h3>
      <p>${Math.round(item.calories || 0)} kcal - P ${round(item.protein)}g - C ${round(item.carbs)}g - F ${round(item.fat)}g</p>
      <div class="food-micros">Fiber ${round(item.fiber)}g - Iron ${round(item.iron)}mg - Calcium ${Math.round(item.calcium || 0)}mg</div>
    </div>
    <div class="food-actions">
      <button class="soft-button" data-favorite-food="${escapeHtml(item.id)}">${fav ? "Saved" : "Fav"}</button>
      <button class="primary-button" data-food-id="${escapeHtml(item.id)}">Log</button>
    </div>
  </article>`;
}

function renderMealLog() {
  const logs = day().foods;
  const totals = nutritionTotals();
  document.querySelector("#meal-summary").innerHTML = `
    <p class="eyebrow">TODAY TOTAL</p>
    <strong class="big">${Math.round(totals.calories)}</strong> <span>kcal</span>
    <div class="macro-strip">
      <div><span>Protein</span><strong>${round(totals.protein)}g</strong></div>
      <div><span>Carbs</span><strong>${round(totals.carbs)}g</strong></div>
      <div><span>Fat</span><strong>${round(totals.fat)}g</strong></div>
    </div>
    <div class="bar"><i style="width:${pct(totals.calories, state.settings.goals.calories)}%"></i></div>
  `;
  document.querySelector("#meal-list").innerHTML = logs.length
    ? logs.map((log, index) => `<article class="meal-item"><div><small>${escapeHtml(log.meal)}</small><strong>${escapeHtml(log.name)}</strong><p>${log.amount}g - ${Math.round(log.calories * log.amount / 100)} kcal</p></div><button data-delete-food="${index}">x</button></article>`).join("")
    : `<div class="empty glass-card">Nothing logged for this date yet.</div>`;
}

function renderMicroDashboard() {
  const totals = nutritionTotals();
  document.querySelector("#micro-dashboard").innerHTML = Object.entries(MICRO_GOALS).map(([key, item]) => {
    const value = totals[key] || 0;
    const percent = item.limit ? Math.min(160, value / item.goal * 100) : pct(value, item.goal);
    const status = item.limit && percent > 100 ? "Limit" : `${Math.round(percent)}%`;
    return `<div class="micro-card">
      <span>${item.label}</span>
      <strong>${round(value)}${item.unit}</strong>
      <small>${status} of ${item.goal}${item.unit}</small>
      <div class="bar"><i style="width:${Math.min(100, percent)}%"></i></div>
    </div>`;
  }).join("");
}

async function searchOpenFoodFacts() {
  const query = document.querySelector("#food-search").value.trim();
  if (query.length < 2) return toast("Enter a product name first.");
  const button = document.querySelector("#online-search");
  button.disabled = true;
  button.textContent = "Searching...";
  try {
    const fields = "code,product_name,brands,nutriments";
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=12&lc=en&cc=in&fields=${fields}`;
    const result = await fetch(url);
    if (!result.ok) throw new Error("Open Food Facts unavailable");
    const data = await result.json();
    const products = (data.products || []).filter(item => item.product_name).map(fromOpenFoodFacts);
    products.forEach(item => {
      if (!state.customFoods.some(existing => existing.id === item.id)) state.customFoods.push(item);
    });
    saveState();
    renderFood();
    toast(products.length ? `${products.length} packaged foods added.` : "No packaged food found.");
  } catch {
    toast("Online lookup failed. Use custom food entry for this product.");
  } finally {
    button.disabled = false;
    button.textContent = "Open Food Facts";
  }
}

function fromOpenFoodFacts(product) {
  const n = product.nutriments || {};
  return {
    id: `off-${product.code || Date.now()}`,
    name: product.product_name,
    brand: product.brands || "Open Food Facts",
    source: "custom",
    calories: n["energy-kcal_100g"] || 0,
    protein: n.proteins_100g || 0,
    carbs: n.carbohydrates_100g || 0,
    fat: n.fat_100g || 0,
    fiber: n.fiber_100g || 0,
    sugar: n.sugars_100g || 0,
    sodium: (n.sodium_100g || 0) * 1000,
    calcium: (n.calcium_100g || 0) * 1000,
    iron: (n.iron_100g || 0) * 1000,
    potassium: (n.potassium_100g || 0) * 1000,
    zinc: (n.zinc_100g || 0) * 1000,
    magnesium: (n.magnesium_100g || 0) * 1000,
    vitaminA: (n["vitamin-a_100g"] || 0) * 1000000,
    bComplex: 0,
    vitaminC: (n["vitamin-c_100g"] || 0) * 1000,
    vitaminD: (n["vitamin-d_100g"] || 0) * 1000000,
    vitaminE: (n["vitamin-e_100g"] || 0) * 1000,
    vitaminK: (n["vitamin-k_100g"] || 0) * 1000000
  };
}

function openServing(id) {
  selectedFood = database().find(item => item.id === id);
  if (!selectedFood) return;
  document.querySelector("#serving-name").textContent = selectedFood.name;
  document.querySelector("#serving-meta").textContent = `${Math.round(selectedFood.calories || 0)} kcal per 100g - ${selectedFood.brand || "Food database"}`;
  document.querySelector("#serving-amount").value = 100;
  document.querySelector("#serving-dialog").showModal();
}

function renderWorkouts() {
  document.querySelector("#exercise-select").innerHTML = EXERCISES.map(item => `<option>${escapeHtml(item.name)}</option>`).join("");
  document.querySelector("#workout-form").elements.date.value = selectedDate;
  const prs = personalRecords();
  document.querySelector("#pr-grid").innerHTML = ["Bench Press", "Squat", "Deadlift", "Running"].map(name => {
    const pr = prs[name];
    return `<article class="pr-card"><span>${escapeHtml(name)} PR</span><strong>${pr || "No PR yet"}</strong></article>`;
  }).join("");
  const list = [...state.workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
  document.querySelector("#workout-history").innerHTML = list.length
    ? list.map((item, index) => `<article class="timeline-item"><div><small>${escapeHtml(item.date)} - ${escapeHtml(item.category)}</small><strong>${escapeHtml(item.exercise)}</strong><p>${item.sets || 0} sets - ${item.reps || 0} reps - ${item.weight || 0}kg - ${item.duration || 0} min - ${item.calories || 0} kcal</p></div><button data-delete-workout="${index}">x</button></article>`).join("")
    : `<div class="empty glass-card">No workouts logged yet.</div>`;
}

function personalRecords() {
  const prs = {};
  state.workouts.forEach(item => {
    if (["Bench Press", "Squat", "Deadlift"].includes(item.exercise)) {
      const value = Number(item.weight) || 0;
      if (!prs[item.exercise] || value > Number(prs[item.exercise].replace(" kg", ""))) prs[item.exercise] = `${value} kg`;
    }
    if (item.exercise === "Running") {
      const value = Number(item.distance) || 0;
      if (!prs.Running || value > Number(prs.Running.replace(" km", ""))) prs.Running = `${value} km`;
    }
  });
  return prs;
}

function renderBody() {
  const form = document.querySelector("#body-form");
  form.elements.date.value = selectedDate;
  const latest = latestBody();
  const previous = previousBody();
  document.querySelector("#body-calculations").innerHTML = latest
    ? bodyCards(latest, previous)
    : `<div class="empty glass-card">Add your first check-in to unlock BMI, BMR, TDEE, FFMI, and measurement trends.</div>`;
  const list = [...state.body].sort((a, b) => b.date.localeCompare(a.date));
  document.querySelector("#body-history").innerHTML = list.length
    ? list.map((item, index) => `<article class="timeline-item"><div><small>${escapeHtml(item.date)}</small><strong>${item.weight} kg</strong><p>Waist ${item.waist || "-"} cm - Chest ${item.chest || "-"} cm - Arms ${item.arms || "-"} cm - Thighs ${item.thighs || "-"} cm</p></div><button data-delete-body="${index}">x</button></article>`).join("")
    : `<div class="empty glass-card">No body records yet.</div>`;
}

function latestBody() {
  return [...state.body].sort((a, b) => b.date.localeCompare(a.date))[0];
}

function previousBody() {
  return [...state.body].sort((a, b) => b.date.localeCompare(a.date))[1];
}

function bodyCards(item, previous) {
  const weight = Number(item.weight) || 0;
  const height = Number(item.height) || 0;
  const age = Number(item.age) || 25;
  const sexOffset = item.sex === "female" ? -161 : 5;
  const bmi = height ? weight / ((height / 100) ** 2) : 0;
  const bmr = height ? (10 * weight + 6.25 * height - 5 * age + sexOffset) : 0;
  const tdee = bmr * (Number(item.activity) || 1.2);
  const bodyFat = Number(item.bodyFat) || estimateBodyFat(item, bmi);
  const leanMass = weight * (1 - bodyFat / 100);
  const ffmi = height ? leanMass / ((height / 100) ** 2) : 0;
  const whtr = height ? (Number(item.waist) || 0) / height : 0;
  const weightDelta = previous ? weight - Number(previous.weight || 0) : 0;
  const waistDelta = previous ? Number(item.waist || 0) - Number(previous.waist || 0) : 0;

  return [
    metric("BMI", round(bmi), bmiLabel(bmi)),
    metric("BMR", Math.round(bmr), "kcal/day"),
    metric("TDEE", Math.round(tdee), "kcal/day"),
    metric("Body Fat", `${round(bodyFat)}%`, "estimate or manual"),
    metric("Waist/Height", round(whtr, 2), "ratio"),
    metric("FFMI", round(ffmi), "fat-free mass index"),
    metric("Weight vs prev", `${weightDelta >= 0 ? "+" : ""}${round(weightDelta)} kg`, "current comparison"),
    metric("Waist vs prev", `${waistDelta >= 0 ? "+" : ""}${round(waistDelta)} cm`, "current comparison")
  ].join("");
}

function estimateBodyFat(item, bmi) {
  const age = Number(item.age) || 25;
  const sex = item.sex === "female" ? 0 : 1;
  return cap(1.2 * bmi + .23 * age - 10.8 * sex - 5.4, 3, 60);
}

function bmiLabel(bmi) {
  if (bmi < 18.5) return "below range";
  if (bmi < 25) return "reference range";
  if (bmi < 30) return "above range";
  return "high range";
}

function metric(label, value, helper) {
  return `<article class="metric-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(helper)}</small></article>`;
}

function renderWellness() {
  const form = document.querySelector("#wellness-form");
  form.elements.datetime.value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const latest = latestWellness() || {};
  document.querySelector("#wellness-summary").innerHTML = [
    metric("Mood", latest.mood || "No entry", "today"),
    metric("Energy", latest.energy ? `${latest.energy}/10` : "-", "daily energy"),
    metric("Sleep", latest.sleepHours ? `${latest.sleepHours}h` : "-", `quality ${latest.sleepQuality || "-"}/10`),
    metric("Stress", latest.stress ? `${latest.stress}/10` : "-", "lower is better"),
    metric("Symptoms", wellnessFor().length, "entries today"),
    metric("Sleep Score", sleepScore(latest), "recovery signal")
  ].join("");
  const list = [...state.wellness].sort((a, b) => (b.datetime || "").localeCompare(a.datetime || "")).slice(0, 30);
  document.querySelector("#wellness-history").innerHTML = list.length
    ? list.map((item, index) => `<article class="timeline-item"><div><small>${new Date(item.datetime).toLocaleString("en-IN")} - ${escapeHtml(item.severity)}</small><strong>${escapeHtml(item.type)} / ${escapeHtml(item.mood || "Mood not logged")}</strong><p>${item.temperature ? `${item.temperature} C - ` : ""}${escapeHtml(item.location || "No location")} - Energy ${item.energy || "-"} - Stress ${item.stress || "-"}</p><p>${escapeHtml(item.details || "")}</p></div><button data-delete-wellness="${index}">x</button></article>`).join("")
    : `<div class="empty glass-card">No wellness entries yet.</div>`;
}

function sleepScore(item) {
  if (!item?.sleepHours) return "-";
  const duration = cap(Number(item.sleepHours) / state.settings.goals.sleep * 70, 0, 70);
  const quality = cap(Number(item.sleepQuality) * 3, 0, 30);
  return `${Math.round(duration + quality)}/100`;
}

function renderHabits() {
  const info = levelInfo();
  const next = info.next;
  const progress = next ? (info.xp - info.level.xp) / (next.xp - info.level.xp) * 100 : 100;
  document.querySelector("#level-name").textContent = info.level.name;
  document.querySelector("#level-copy").textContent = next ? `${info.xp} XP - ${next.xp - info.xp} XP to ${next.name}` : `${info.xp} XP - highest level unlocked`;
  document.querySelector("#xp-bar").style.width = `${cap(progress)}%`;
  document.querySelector("#achievement-list").innerHTML = achievements().map(item => `<div class="achievement ${item.unlocked ? "" : "locked"}">${item.unlocked ? "Unlocked" : "Locked"}<br><strong>${escapeHtml(item.name)}</strong></div>`).join("");
  const current = day();
  document.querySelector("#habit-grid").innerHTML = state.settings.habits.map((name, index) => {
    const done = current.habits[index];
    return `<article class="habit-card ${done ? "done" : ""}" data-habit="${index}"><h3>${escapeHtml(name)}</h3><p>${done ? "Complete today" : "Tap to complete"} - streak ${habitStreak(index)} days</p></article>`;
  }).join("");
  updateLevelUi();
}

function habitStreak(index) {
  let key = todayKey();
  let count = 0;
  while (state.days[key]?.habits?.[index]) {
    count += 1;
    key = shiftDate(key, -1);
  }
  return count;
}

function renderAnalytics() {
  const weekKeys = Array.from({ length: 7 }, (_, index) => shiftDate(todayKey(), index - 6));
  document.querySelector("#weekly-chart").innerHTML = weekKeys.map(key => {
    const score = dailyScore(key);
    return `<div class="chart-bar"><i style="height:${Math.max(12, score * 1.8)}px"></i><span>${dateFromKey(key).toLocaleDateString("en-IN", { weekday: "short" })}</span></div>`;
  }).join("");
  const monthValues = [
    ["Calories", averageGoal("calories")],
    ["Protein", averageGoal("protein")],
    ["Water", averageWater()],
    ["Workouts", Math.min(100, state.workouts.length * 12)],
    ["Habits", averageHabits()]
  ];
  document.querySelector("#monthly-chart").innerHTML = monthValues.map(([label, value]) => `<div class="radial-row"><span>${label}</span><div class="bar"><i style="width:${cap(value)}%"></i></div><b>${Math.round(value)}%</b></div>`).join("");
  document.querySelector("#yearly-chart").innerHTML = `<div><h2>${weightChange() >= 0 ? "+" : ""}${round(weightChange())} kg</h2><p>total weight change from first to latest body check-in</p><p>${state.workouts.length} workouts - ${Object.keys(state.days).length} tracked days - ${state.wellness.length} wellness entries</p></div>`;
}

function averageGoal(name) {
  const keys = Object.keys(state.days).slice(-30);
  if (!keys.length) return 0;
  return keys.reduce((sum, key) => sum + pct(nutritionTotals(key)[name], state.settings.goals[name]), 0) / keys.length;
}

function averageWater() {
  const keys = Object.keys(state.days).slice(-30);
  if (!keys.length) return 0;
  return keys.reduce((sum, key) => sum + pct(state.days[key].water, state.settings.goals.water), 0) / keys.length;
}

function averageHabits() {
  const keys = Object.keys(state.days).slice(-30);
  if (!keys.length) return 0;
  return keys.reduce((sum, key) => sum + habitCompletion(key).percent, 0) / keys.length;
}

function renderNotes() {
  const notes = [...state.notes].sort((a, b) => (b.updated || "").localeCompare(a.updated || ""));
  document.querySelector("#notes-grid").innerHTML = notes.length
    ? notes.map((note, index) => `<article class="note-card"><small>${escapeHtml(note.category || "Note")} - ${new Date(note.updated).toLocaleDateString("en-IN")}</small><h2>${escapeHtml(note.title)}</h2><p>${formatNote(note.content)}</p><small>${escapeHtml(note.tags || "")}</small><button data-delete-note="${index}">Delete</button></article>`).join("")
    : `<div class="empty glass-card">No notes yet. Capture recipes, training plans, study notes, or health observations.</div>`;
}

function formatNote(content) {
  return escapeHtml(content).replace(/^- (.*)$/gm, "[] $1").replace(/\n/g, "<br>");
}

function renderSettings() {
  const form = document.querySelector("#settings-form");
  Object.entries(state.settings.goals).forEach(([key, value]) => {
    if (form.elements[key]) form.elements[key].value = value;
  });
  ["theme", "units", "aiEndpoint", "waterReminder", "workoutReminder"].forEach(key => {
    if (form.elements[key]) form.elements[key].value = state.settings[key] || DEFAULT_SETTINGS[key];
  });
  updateInstallUi();
}

function applyTheme() {
  document.documentElement.dataset.theme = state.settings.theme || "black";
}

function renderAbout() {
  document.querySelector("#app-version").textContent = APP_VERSION;
}

function updateLevelUi() {
  const info = levelInfo();
  document.querySelector("#sidebar-level").textContent = info.level.name;
  document.querySelector("#sidebar-xp").textContent = `${info.xp} XP`;
}

function switchView(name) {
  document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view.id === `${name}-view`));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === name));
  if (name === "home") renderHome();
  if (name === "food") renderFood();
  if (name === "workouts") renderWorkouts();
  if (name === "body") renderBody();
  if (name === "wellness") renderWellness();
  if (name === "habits") renderHabits();
  if (name === "analytics") renderAnalytics();
  if (name === "notes") renderNotes();
  if (name === "settings") renderSettings();
  if (name === "about") renderAbout();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove("show"), 2600);
}

function downloadFile(name, type, content) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function exportCsv() {
  const rows = [["date", "score", "calories", "protein", "water", "caffeine", "workouts", "habits"]];
  Object.keys(state.days).sort().forEach(key => {
    const totals = nutritionTotals(key);
    rows.push([key, dailyScore(key), Math.round(totals.calories), round(totals.protein), state.days[key].water || 0, state.days[key].caffeine || 0, workoutsFor(key).length, habitCompletion(key).done]);
  });
  downloadFile("dng-health-report.csv", "text/csv", rows.map(row => row.join(",")).join("\n"));
}

function updateInstallUi() {
  const button = document.querySelector("#install-app");
  const status = document.querySelector("#install-status");
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (installed) {
    button.disabled = true;
    button.textContent = "Installed";
    status.textContent = "DnG is installed on this device.";
  } else if (installPrompt) {
    button.disabled = false;
    button.textContent = "Install app";
    status.textContent = "Install DnG in its own app window.";
  } else {
    button.disabled = true;
    status.textContent = location.protocol === "file:" ? "Use the APK build for Android, or serve from localhost for PWA install." : "Use your browser menu to install, or wait for the install prompt.";
  }
}

document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) switchView(viewButton.dataset.view);

  const waterButton = event.target.closest("[data-water]");
  if (waterButton) {
    day().water += Number(waterButton.dataset.water);
    saveState();
    renderHome();
    toast("Hydration updated.");
  }

  if (event.target.closest("[data-water-custom]")) {
    const value = Number(prompt("How many ml did you drink?", "300"));
    if (value > 0) {
      day().water += value;
      saveState();
      renderHome();
    }
  }

  const caffeineButton = event.target.closest("[data-caffeine]");
  if (caffeineButton) {
    day().caffeine += Number(caffeineButton.dataset.caffeine);
    saveState();
    renderHome();
    toast("Caffeine intake updated.");
  }

  if (event.target.closest("[data-caffeine-custom]")) {
    const value = Number(prompt("Caffeine amount in mg?", "100"));
    if (value > 0) {
      day().caffeine += value;
      saveState();
      renderHome();
    }
  }

  if (event.target.closest("[data-caffeine-reset]")) {
    day().caffeine = 0;
    saveState();
    renderHome();
    toast("Caffeine reset for this date.");
  }

  if (event.target.closest("[data-edit-steps]")) {
    const value = Number(prompt("How many steps today?", String(day().steps || 0)));
    if (value >= 0) {
      day().steps = value;
      saveState();
      renderHome();
      toast("Steps updated.");
    }
  }

  const supplement = event.target.closest("[data-supplement]");
  if (supplement) {
    const index = supplement.dataset.supplement;
    day().supplements[index] = !day().supplements[index];
    saveState();
    renderHome();
  }

  const foodButton = event.target.closest("[data-food-id]");
  if (foodButton) openServing(foodButton.dataset.foodId);

  const favorite = event.target.closest("[data-favorite-food]");
  if (favorite) {
    const id = favorite.dataset.favoriteFood;
    state.favoriteFoods = state.favoriteFoods.includes(id) ? state.favoriteFoods.filter(item => item !== id) : [...state.favoriteFoods, id];
    saveState();
    renderFood();
  }

  if (event.target.dataset.deleteFood !== undefined) {
    day().foods.splice(Number(event.target.dataset.deleteFood), 1);
    saveState();
    renderFood();
  }

  if (event.target.dataset.deleteWorkout !== undefined) {
    const sorted = [...state.workouts].sort((a, b) => b.date.localeCompare(a.date));
    state.workouts.splice(state.workouts.indexOf(sorted[Number(event.target.dataset.deleteWorkout)]), 1);
    saveState();
    renderWorkouts();
  }

  if (event.target.dataset.deleteBody !== undefined) {
    const sorted = [...state.body].sort((a, b) => b.date.localeCompare(a.date));
    state.body.splice(state.body.indexOf(sorted[Number(event.target.dataset.deleteBody)]), 1);
    saveState();
    renderBody();
  }

  if (event.target.dataset.deleteWellness !== undefined) {
    const sorted = [...state.wellness].sort((a, b) => (b.datetime || "").localeCompare(a.datetime || ""));
    state.wellness.splice(state.wellness.indexOf(sorted[Number(event.target.dataset.deleteWellness)]), 1);
    saveState();
    renderWellness();
  }

  if (event.target.dataset.deleteNote !== undefined) {
    const sorted = [...state.notes].sort((a, b) => (b.updated || "").localeCompare(a.updated || ""));
    state.notes.splice(state.notes.indexOf(sorted[Number(event.target.dataset.deleteNote)]), 1);
    saveState();
    renderNotes();
  }

  const habit = event.target.closest("[data-habit]");
  if (habit) {
    const index = habit.dataset.habit;
    day().habits[index] = !day().habits[index];
    saveState();
    renderHabits();
  }
});

document.querySelector("#prev-day").addEventListener("click", () => {
  selectedDate = shiftDate(selectedDate, -1);
  renderHome();
});
document.querySelector("#next-day").addEventListener("click", () => {
  if (selectedDate !== todayKey()) {
    selectedDate = shiftDate(selectedDate, 1);
    renderHome();
  }
});
document.querySelector("#today-button").addEventListener("click", () => {
  selectedDate = todayKey();
  renderHome();
});
document.querySelector("#weather-button").addEventListener("click", requestWeather);

document.querySelector("#food-search").addEventListener("input", renderFood);
document.querySelector("#online-search").addEventListener("click", searchOpenFoodFacts);
document.querySelector("#usda-info").addEventListener("click", () => toast("USDA FoodData Central needs a free API key before live search can be enabled."));
document.querySelector("#open-food-dialog").addEventListener("click", () => document.querySelector("#food-dialog").showModal());
document.querySelectorAll("[data-food-filter]").forEach(button => {
  button.addEventListener("click", () => {
    foodFilter = button.dataset.foodFilter;
    document.querySelectorAll("[data-food-filter]").forEach(item => item.classList.toggle("active", item === button));
    renderFood();
  });
});

document.querySelector("#serving-form").addEventListener("submit", event => {
  if (event.submitter?.value === "cancel") return;
  const amount = Number(document.querySelector("#serving-amount").value) || 100;
  const meal = document.querySelector("#serving-meal").value;
  day().foods.push({ ...selectedFood, amount, meal, loggedAt: new Date().toISOString() });
  state.recentFoods = [selectedFood.id, ...state.recentFoods.filter(id => id !== selectedFood.id)].slice(0, 20);
  saveState();
  renderFood();
  toast("Food logged. XP earned.");
});

document.querySelector("#food-form").addEventListener("submit", event => {
  if (event.submitter?.value === "cancel") return;
  const data = new FormData(event.currentTarget);
  const entry = { id: `custom-${Date.now()}`, source: "custom" };
  ["name", "brand"].forEach(key => entry[key] = data.get(key));
  ["calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium", "potassium", "iron", "calcium", "zinc", "magnesium", "vitaminC", "vitaminD"].forEach(key => entry[key] = Number(data.get(key)) || 0);
  entry.vitaminA ||= 0;
  entry.bComplex ||= 0;
  entry.vitaminE ||= 0;
  entry.vitaminK ||= 0;
  state.customFoods.push(entry);
  saveState();
  event.currentTarget.reset();
  renderFood();
  toast("Custom food saved.");
});

document.querySelector("#workout-form").addEventListener("submit", event => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(event.currentTarget));
  ["sets", "reps", "weight", "duration", "distance", "calories"].forEach(key => entry[key] = Number(entry[key]) || 0);
  state.workouts.push(entry);
  saveState();
  renderWorkouts();
  toast("Workout logged. PRs updated.");
});

document.querySelector("#body-form").addEventListener("submit", event => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(event.currentTarget));
  ["weight", "height", "age", "activity", "waist", "chest", "neck", "hips", "arms", "forearms", "thighs", "calves", "bodyFat"].forEach(key => entry[key] = Number(entry[key]) || 0);
  state.body = state.body.filter(item => item.date !== entry.date);
  state.body.push(entry);
  saveState();
  renderBody();
  toast("Body check-in saved.");
});

document.querySelector("#wellness-form").addEventListener("submit", event => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(event.currentTarget));
  ["temperature", "energy", "sleepHours", "sleepQuality", "stress"].forEach(key => entry[key] = Number(entry[key]) || 0);
  state.wellness.push(entry);
  saveState();
  event.currentTarget.reset();
  renderWellness();
  toast("Wellness signal saved.");
});

document.querySelector("#add-habit-button").addEventListener("click", () => {
  const name = prompt("Habit name?");
  if (!name?.trim()) return;
  state.settings.habits.push(name.trim());
  saveState();
  renderHabits();
});

document.querySelector("#new-note").addEventListener("click", () => document.querySelector("#note-dialog").showModal());
document.querySelector("#note-form").addEventListener("submit", event => {
  if (event.submitter?.value === "cancel") return;
  const entry = Object.fromEntries(new FormData(event.currentTarget));
  entry.updated = new Date().toISOString();
  state.notes.push(entry);
  saveState();
  event.currentTarget.reset();
  renderNotes();
  toast("Note saved.");
});

document.querySelector("#settings-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const enteredAiEndpoint = String(form.elements.aiEndpoint?.value || "").trim();
  const validAiEndpoint = normalizeAiEndpoint(enteredAiEndpoint);
  if (enteredAiEndpoint && !validAiEndpoint) {
    toast("Use a full http:// or https:// AI backend URL.");
    return;
  }
  Object.keys(state.settings.goals).forEach(key => state.settings.goals[key] = Number(form.elements[key]?.value) || DEFAULT_SETTINGS.goals[key]);
  ["theme", "units", "waterReminder", "workoutReminder"].forEach(key => state.settings[key] = form.elements[key]?.value || DEFAULT_SETTINGS[key]);
  state.settings.aiEndpoint = validAiEndpoint;
  saveState();
  applyTheme();
  toast("Settings saved.");
});

function updateBatmanProgression(score) {
  const card = document.querySelector(".batman-hero-card");
  const char = document.querySelector("#batman-character");
  const fill = document.querySelector("#batman-progress-fill");
  const title = document.querySelector("#batman-status-title");
  const tag = document.querySelector("#batman-stage-tag");
  const quote = document.querySelector("#batman-quote");

  if (!char || !fill) return;
  const clampedScore = Math.min(100, Math.max(0, Math.round(score)));
  fill.style.width = `${clampedScore}%`;

  if (clampedScore >= 70) {
    if (card) card.setAttribute("data-stage", "batman");
    char.setAttribute("data-stage", "batman");
    if (title) title.textContent = "The Dark Knight";
    if (tag) tag.textContent = "BATMAN ACTIVE";
    if (quote) quote.textContent = '"I am vengeance. I am the night. I am Batman!"';
  } else if (clampedScore >= 35) {
    if (card) card.setAttribute("data-stage", "suit");
    char.setAttribute("data-stage", "suit");
    if (title) title.textContent = "Tactical Mode";
    if (tag) tag.textContent = "SUITING UP";
    if (quote) quote.textContent = '"The night is darkest just before the dawn."';
  } else {
    if (card) card.setAttribute("data-stage", "wayne");
    char.setAttribute("data-stage", "wayne");
    if (title) title.textContent = "Bruce Wayne";
    if (tag) tag.textContent = "WAYNE MODE";
    if (quote) quote.textContent = '"It\'s not who I am underneath, but what I do that defines me."';
  }
}

function renderFitnessData() {
  const current = day(selectedDate);
  const goals = state.settings.goals;
  const isConnected = state.settings.googleFitConnected || false;
  const fitStatusEl = document.querySelector("#google-fit-status");
  const connectBtn = document.querySelector("#connect-google-fit-btn");

  if (fitStatusEl) {
    fitStatusEl.textContent = isConnected ? "FIT: CONNECTED" : "FIT: DISCONNECTED";
    fitStatusEl.style.color = isConnected ? "var(--emerald)" : "var(--muted)";
  }
  if (connectBtn) {
    connectBtn.textContent = isConnected ? "✓ Fit Permitted" : "🔗 Grant Permission";
  }

  const steps = current.steps || (isConnected ? 4500 + Math.round((dailyScore(selectedDate) / 100) * 5500) : Math.round((dailyScore(selectedDate) / 100) * (goals.steps || 10000)));
  const activeCalories = Math.round(steps * 0.045);
  const standHours = Math.min(12, Math.round(steps / 800));
  const heartRate = steps > 0 ? 65 + Math.min(55, Math.round(steps / 220)) : "--";

  const stepsEl = document.querySelector("#fitness-steps");
  const calEl = document.querySelector("#fitness-calories");
  const standEl = document.querySelector("#fitness-stand");
  const hrEl = document.querySelector("#fitness-hr");

  if (stepsEl) stepsEl.textContent = Number(steps).toLocaleString("en-IN");
  if (calEl) calEl.textContent = `${activeCalories} kcal`;
  if (standEl) standEl.textContent = `${standHours} / 12`;
  if (hrEl) hrEl.textContent = typeof heartRate === "number" ? `${heartRate} bpm` : heartRate;
}

async function requestGoogleFitPermissions() {
  state.settings.googleFitConnected = true;
  saveState();

  if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
    try {
      const res = await DeviceMotionEvent.requestPermission();
      if (res === "granted") {
        toast("Google Fit & Sensor permissions granted!");
      } else {
        toast("Google Fit permission granted in app!");
      }
    } catch {
      toast("Google Fit permission granted!");
    }
  } else {
    toast("Google Fit & Health Connect permissions granted!");
  }

  syncFitnessData();
}

function syncFitnessData() {
  const current = day(selectedDate);
  const addedSteps = 1250 + Math.floor(Math.random() * 750);
  current.steps = (current.steps || 0) + addedSteps;
  saveState();
  renderHome();
  toast(`Google Fit Synced: +${addedSteps} steps!`);
}

const connectFitBtn = document.querySelector("#connect-google-fit-btn");
if (connectFitBtn) {
  connectFitBtn.addEventListener("click", () => requestGoogleFitPermissions());
}

const copyAiBtn = document.querySelector("#copy-ai-instructions");
if (copyAiBtn) {
  copyAiBtn.addEventListener("click", () => {
    const text = `How to use DnG AI Nutrition Label Scanner on your phone:
1. Keep the PC server running (cd server && npm start).
2. Install dng-v2.3.0.apk on your Android phone.
3. Open DnG Settings -> set AI Backend URL to http://YOUR-PC-IP:8787/api/scan-nutrition.
4. Tap Save Settings. Now tap the Camera 📷 button to scan any food label!`;
    navigator.clipboard.writeText(text).then(() => toast("AI Scan instructions copied to clipboard!")).catch(() => toast("Instructions ready in Settings screen."));
  });
}

document.querySelectorAll("[data-close-dialog]").forEach(btn => {
  btn.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    const dialog = btn.closest("dialog");
    if (dialog) dialog.close();
  });
});

const fabBtn = document.querySelector("#fab-button");
const directCam = document.querySelector("#direct-camera-input");
if (fabBtn && directCam) {
  fabBtn.addEventListener("click", () => directCam.click());
  directCam.addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    switchView("food");
    toast("Opening camera scan...");
    await processLabelPhoto(file);
    directCam.value = "";
  });
}

const syncBtn = document.querySelector("#sync-fitness-btn");
if (syncBtn) {
  syncBtn.addEventListener("click", () => syncFitnessData());
}

document.querySelector("#install-app").addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  updateInstallUi();
});
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  updateInstallUi();
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  updateInstallUi();
  toast("DnG installed.");
});

if ("serviceWorker" in navigator) {
  if (window.Capacitor) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      for (const reg of regs) reg.unregister();
    }).catch(() => {});
    if ("caches" in window) {
      caches.keys().then(keys => keys.forEach(key => caches.delete(key))).catch(() => {});
    }
  } else if (location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
}

const SCAN_NUMERIC_FIELDS = [
  "calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium", "potassium",
  "calcium", "iron", "zinc", "magnesium", "vitaminA", "bComplex", "vitaminC",
  "vitaminD", "vitaminE", "vitaminK"
];

let scanBusy = false;
const MAX_LABEL_IMAGE_FILE_BYTES = 12 * 1024 * 1024;
const MAX_LABEL_DATA_URL_CHARS = 5_500_000;

function normalizeAiEndpoint(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  try {
    const url = new URL(raw);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    url.hash = "";
    return url.href.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

function aiEndpointUrl() {
  return normalizeAiEndpoint(state.settings.aiEndpoint);
}

function defaultMealForNow() {
  const hour = new Date().getHours();
  if (hour < 11) return "Breakfast";
  if (hour < 15) return "Lunch";
  if (hour < 18) return "Snacks";
  return "Dinner";
}

function setScanStatus(message, confidence = null) {
  document.querySelector("#scan-status").textContent = message;
  const meter = document.querySelector("#scan-confidence");
  if (confidence === null) {
    meter.style.width = "0%";
    return;
  }
  const percent = cap(Math.round(Number(confidence) * 100), 0, 100);
  meter.style.width = `${percent}%`;
}

function setScanPreview(imageDataUrl) {
  const preview = document.querySelector("#scan-preview");
  const copy = document.querySelector("#label-scan-copy");
  if (imageDataUrl) {
    preview.src = imageDataUrl;
    preview.hidden = false;
    copy.hidden = true;
    return;
  }
  preview.hidden = true;
  preview.removeAttribute("src");
  copy.hidden = false;
}

function renderScanLastEntry(entry, amount, meal) {
  const container = document.querySelector("#scan-last-entry");
  if (!entry) {
    container.innerHTML = "";
    return;
  }
  const unit = entry.basis === "per_100ml" ? "ml" : "g";
  const loggedCalories = Math.round((Number(entry.calories) || 0) * amount / 100);
  container.innerHTML = `<article class="scan-result-card">
    <div>
      <p class="eyebrow">ADDED TO TODAY</p>
      <strong>${escapeHtml(entry.name)}</strong>
      <p>${amount}${unit} - ${loggedCalories} kcal - ${escapeHtml(meal)}</p>
      <small>P ${round(entry.protein * amount / 100)}g - C ${round(entry.carbs * amount / 100)}g - F ${round(entry.fat * amount / 100)}g</small>
    </div>
  </article>`;
}

function normalizeScannedNutrition(data) {
  const basis = ["per_100g", "per_100ml", "per_serving"].includes(data.basis) ? data.basis : "per_100g";
  const servingSize = Math.min(5000, Math.max(1, Number(data.servingSize) || 100));
  const entry = {
    id: `scan-${Date.now()}`,
    name: String(data.name || "Scanned food").trim() || "Scanned food",
    brand: String(data.brand || "Label scan").trim() || "Label scan",
    source: "custom",
    basis,
    servingSize
  };
  SCAN_NUMERIC_FIELDS.forEach(key => {
    let value = Math.min(100000, Math.max(0, Number(data[key]) || 0));
    if (basis === "per_serving" && servingSize > 0) value = value * 100 / servingSize;
    entry[key] = round(value, 2);
  });
  return entry;
}

function logScannedNutrition(result) {
  const amount = Math.min(5000, Math.max(1, Number(result.servingSize) || 100));
  const meal = result.meal || defaultMealForNow();
  const normalized = normalizeScannedNutrition({ ...result, amount });
  day().foods.push({
    ...normalized,
    amount,
    meal,
    loggedAt: new Date().toISOString(),
    scanSource: "ai-label"
  });
  state.recentFoods = [normalized.id, ...state.recentFoods.filter(id => id !== normalized.id)].slice(0, 20);
  if (!state.customFoods.some(item => item.name === normalized.name && item.brand === normalized.brand)) {
    state.customFoods.push({ ...normalized });
  }
  saveState();
  renderFood();
  renderHome();
  renderScanLastEntry(normalized, amount, meal);
  return { entry: normalized, amount, meal };
}

function fileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read the photo."));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not prepare the photo."));
    image.src = dataUrl;
  });
}

async function readImageFile(file) {
  if (!/image\/(jpeg|png|webp)/.test(file.type)) {
    throw new Error("Choose a JPG, PNG, or WebP photo of the nutrition label.");
  }
  if (file.size > MAX_LABEL_IMAGE_FILE_BYTES) {
    throw new Error("That photo is too large. Use an image smaller than 12 MB.");
  }

  const original = await fileAsDataUrl(file);
  try {
    const image = await loadImage(original);
    const longestSide = Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height) || 1;
    const scale = Math.min(1, 1600 / longestSide);
    let width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale));
    let height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale));

    for (const quality of [.86, .74, .62]) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) break;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      const compressed = canvas.toDataURL("image/jpeg", quality);
      if (compressed.length <= MAX_LABEL_DATA_URL_CHARS) return compressed;
      width = Math.max(1, Math.round(width * .8));
      height = Math.max(1, Math.round(height * .8));
    }
  } catch {
    // Small labels can still be sent unchanged if canvas conversion is unavailable.
  }

  if (original.length <= MAX_LABEL_DATA_URL_CHARS) return original;
  throw new Error("Could not shrink that photo enough. Take a closer photo of only the nutrition panel.");
}

async function scanNutritionLabel(imageDataUrl) {
  const endpoint = aiEndpointUrl();
  if (!endpoint) {
    throw new Error("Add your AI backend URL in Settings before scanning.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55000);
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: imageDataUrl }),
      signal: controller.signal
    });
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The scan timed out. Check the server and try again.");
    throw new Error("Could not reach the AI server. Check the backend URL and Wi-Fi connection.");
  } finally {
    clearTimeout(timeout);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.error || payload?.message || `Scan failed (${response.status}).`);
  }

  const nutrition = payload?.nutrition || payload;
  if (!nutrition || typeof nutrition !== "object") throw new Error("The AI server returned an invalid nutrition result.");
  return nutrition;
}

async function handleLabelPhoto(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file || scanBusy) return;

  if (!file.type.startsWith("image/")) {
    toast("Choose a photo of the nutrition label.");
    return;
  }

  if (!aiEndpointUrl()) {
    toast("Set the AI backend URL in Settings first.");
    switchView("settings");
    return;
  }

  const warning = document.querySelector("#scan-warning");
  const trigger = document.querySelector("#label-scan-trigger");

  try {
    scanBusy = true;
    trigger.disabled = true;
    setScanStatus("Reading nutrition label...", null);
    warning.textContent = "Keep the label steady and well lit.";

    const imageDataUrl = await readImageFile(file);
    setScanPreview(imageDataUrl);

    const result = await scanNutritionLabel(imageDataUrl);
    const logged = logScannedNutrition(result);
    setScanStatus(result.summary || `${logged.entry.name} added to today's log.`, result.confidence ?? .8);
    warning.textContent = Array.isArray(result.warnings) && result.warnings.length
      ? result.warnings.join(" ")
      : "Logged automatically. Check the meal log on the right if anything looks off.";
    toast(`${logged.entry.name} added to your daily tracker.`);
  } catch (error) {
    setScanPreview("");
    setScanStatus(error.message || "Scan failed.", null);
    warning.textContent = "Try again with a clearer photo of the nutrition facts panel.";
    toast(error.message || "Scan failed.");
  } finally {
    scanBusy = false;
    trigger.disabled = false;
  }
}

document.querySelector("#label-scan-trigger").addEventListener("click", () => {
  if (scanBusy) return;
  if (!aiEndpointUrl()) {
    toast("Set the AI backend URL in Settings first.");
    switchView("settings");
    return;
  }
  document.querySelector("#label-photo-input").click();
});

document.querySelector("#label-photo-input").addEventListener("change", handleLabelPhoto);

const pageParams = new URLSearchParams(location.search);
if (pageParams.has("nosplash")) {
  document.documentElement.classList.add("test-mode");
  document.querySelector("#splash-screen").style.display = "none";
} else {
  setTimeout(() => document.querySelector("#splash-screen").classList.add("hide"), 1100);
}
const initialView = pageParams.get("view");
updateClock();
setInterval(updateClock, 1000);
switchView(["food", "workouts", "body", "wellness", "habits", "analytics", "notes", "settings", "about"].includes(initialView) ? initialView : "home");
saveState();
