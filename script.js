"use strict";

const API_BASE_URL = "https://api.aladhan.com/v1/timingsByCity";
const CITY_STORAGE_KEY = "mawaqeet-selected-city";
const REFERENCE_TIME_ZONE = "Africa/Cairo";
const LEGACY_CITIES = ["Cairo", "Alexandria", "Giza", "Mansoura", "Asyut", "Aswan"];
const PRAYERS = [
  { key: "Fajr", name: "الفجر", icon: "dawn" },
  { key: "Sunrise", name: "الشروق", icon: "sunrise" },
  { key: "Dhuhr", name: "الظهر", icon: "sun" },
  { key: "Asr", name: "العصر", icon: "afternoon" },
  { key: "Maghrib", name: "المغرب", icon: "sunset" },
  { key: "Isha", name: "العشاء", icon: "night" }
];
const ACTUAL_PRAYERS = PRAYERS.filter((prayer) => prayer.key !== "Sunrise");
const CITY_NAMES = {
  Cairo: "القاهرة",
  Alexandria: "الإسكندرية",
  Giza: "الجيزة",
  Mansoura: "المنصورة",
  Asyut: "أسيوط",
  Aswan: "أسوان"
};
// Governorate seats and principal urban centers. Names are sent to Aladhan as city queries.
const EGYPT_GOVERNORATES = [
  {id:"C",ar:"القاهرة",en:"Cairo",cities:[["Cairo","القاهرة"]]},
  {id:"GZ",ar:"الجيزة",en:"Giza",cities:[["Giza","الجيزة"],["6th of October City","مدينة السادس من أكتوبر"]]},
  {id:"ALX",ar:"الإسكندرية",en:"Alexandria",cities:[["Alexandria","الإسكندرية"]]},
  {id:"KB",ar:"القليوبية",en:"Qalyubia",cities:[["Banha","بنها"],["Shubra El Kheima","شبرا الخيمة"],["Qalyub","قليوب"]]},
  {id:"SHR",ar:"الشرقية",en:"Sharqia",cities:[["Zagazig","الزقازيق"],["10th of Ramadan City","مدينة العاشر من رمضان"]]},
  {id:"DK",ar:"الدقهلية",en:"Dakahlia",cities:[["Mansoura","المنصورة"],["Mit Ghamr","ميت غمر"]]},
  {id:"BH",ar:"البحيرة",en:"Beheira",cities:[["Damanhur","دمنهور"],["Kafr El Dawwar","كفر الدوار"]]},
  {id:"GH",ar:"الغربية",en:"Gharbia",cities:[["Tanta","طنطا"],["Mahalla al-Kubra","المحلة الكبرى"]]},
  {id:"MNF",ar:"المنوفية",en:"Monufia",cities:[["Shibin El Kom","شبين الكوم"],["Menouf","منوف"]]},
  {id:"KFS",ar:"كفر الشيخ",en:"Kafr El Sheikh",cities:[["Kafr El Sheikh","كفر الشيخ"],["Desouk","دسوق"]]},
  {id:"DT",ar:"دمياط",en:"Damietta",cities:[["Damietta","دمياط"],["New Damietta","دمياط الجديدة"]]},
  {id:"PTS",ar:"بورسعيد",en:"Port Said",cities:[["Port Said","بورسعيد"]]},
  {id:"IS",ar:"الإسماعيلية",en:"Ismailia",cities:[["Ismailia","الإسماعيلية"]]},
  {id:"SUZ",ar:"السويس",en:"Suez",cities:[["Suez","السويس"]]},
  {id:"NS",ar:"شمال سيناء",en:"North Sinai",cities:[["Arish","العريش"]]},
  {id:"SS",ar:"جنوب سيناء",en:"South Sinai",cities:[["El Tor","الطور"],["Sharm El Sheikh","شرم الشيخ"]]},
  {id:"FY",ar:"الفيوم",en:"Fayoum",cities:[["Faiyum","الفيوم"]]},
  {id:"BS",ar:"بني سويف",en:"Beni Suef",cities:[["Beni Suef","بني سويف"]]},
  {id:"MN",ar:"المنيا",en:"Minya",cities:[["Minya","المنيا"]]},
  {id:"ASY",ar:"أسيوط",en:"Assiut",cities:[["Asyut","أسيوط"]]},
  {id:"SHG",ar:"سوهاج",en:"Sohag",cities:[["Sohag","سوهاج"]]},
  {id:"QN",ar:"قنا",en:"Qena",cities:[["Qena","قنا"]]},
  {id:"LX",ar:"الأقصر",en:"Luxor",cities:[["Luxor","الأقصر"]]},
  {id:"ASN",ar:"أسوان",en:"Aswan",cities:[["Aswan","أسوان"]]},
  {id:"RS",ar:"البحر الأحمر",en:"Red Sea",cities:[["Hurghada","الغردقة"],["Marsa Alam","مرسى علم"]]},
  {id:"WAD",ar:"الوادي الجديد",en:"New Valley",cities:[["Kharga","الخارجة"],["Dakhla","الداخلة"]]},
  {id:"MT",ar:"مطروح",en:"Matrouh",cities:[["Mersa Matruh","مرسى مطروح"],["Siwa","سيوة"]]}
];
const CITIES = [...new Set([...LEGACY_CITIES, ...EGYPT_GOVERNORATES.flatMap((governorate) => governorate.cities.map(([city]) => city))])];
const NUMBER_FORMAT = new Intl.NumberFormat("ar-EG", { useGrouping: false, maximumFractionDigits: 0 });
const CAIRO_CLOCK = new Intl.DateTimeFormat("en-GB", {
  timeZone: REFERENCE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});
const CAIRO_TODAY_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: REFERENCE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

const elements = {
  citySelect: document.querySelector("#city-select"),
  dateSelect: document.querySelector("#date-select"),
  dateMessage: document.querySelector("#date-message"),
  todayLabel: document.querySelector("#today-label"),
  headerCity: document.querySelector("#header-city"),
  heroCity: document.querySelector("#hero-city"),
  gregorianDate: document.querySelector("#gregorian-date"),
  hijriDate: document.querySelector("#hijri-date"),
  loadingStatus: document.querySelector("#loading-status"),
  loadingMessage: document.querySelector("#loading-message"),
  errorCard: document.querySelector("#error-card"),
  errorTitle: document.querySelector("#error-title"),
  errorMessage: document.querySelector("#error-message"),
  retryButton: document.querySelector("#retry-button"),
  scheduleSkeleton: document.querySelector("#schedule-skeleton"),
  scheduleGrid: document.querySelector("#schedule-grid"),
  scheduleCaption: document.querySelector("#schedule-caption"),
  nextPrayerName: document.querySelector("#next-prayer-name"),
  nextPrayerHint: document.querySelector("#next-prayer-hint"),
  nextPrayerTime: document.querySelector("#next-prayer-time"),
  countdown: document.querySelector("#countdown"),
  countdownLabel: document.querySelector("#countdown-label"),
  countdownNote: document.querySelector("#countdown-note"),
  countHours: document.querySelector("#count-hours"),
  countMinutes: document.querySelector("#count-minutes"),
  countSeconds: document.querySelector("#count-seconds")
};

const state = {
  city: readSelectedCity(),
  governorate: "C",
  selectedDate: getCairoDateString(),
  followsToday: true,
  data: null,
  nextDayData: null,
  nextDayRequestKey: "",
  nextDayErrorKey: "",
  activeController: null,
  requestNumber: 0,
  countdownInterval: null,
  highlightedPrayer: "",
  auxiliaryError: false
};

function readSelectedCity() {
  try {
    const savedCity = window.localStorage.getItem(CITY_STORAGE_KEY);
    return CITIES.includes(savedCity) ? savedCity : "Cairo";
  } catch (error) {
    return "Cairo";
  }
}

function governorateForCity(city) {
  return EGYPT_GOVERNORATES.find((governorate) => governorate.cities.some(([name]) => name === city)) || EGYPT_GOVERNORATES.find((governorate) => governorate.en === city) || EGYPT_GOVERNORATES[0];
}

function saveSelectedCity(city) {
  try {
    window.localStorage.setItem(CITY_STORAGE_KEY, city);
  } catch (error) {
    // Storage can be unavailable in private browsing; the page still works without it.
  }
}

function getCairoDateString(date = new Date()) {
  return CAIRO_TODAY_FORMAT.format(date);
}

function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function toApiDate(value) {
  if (!isValidDateString(value)) throw new Error("التاريخ المختار غير صالح.");
  const [year, month, day] = value.split("-");
  return `${day}-${month}-${year}`;
}

function addDays(dateString, amount) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + amount));
  return [date.getUTCFullYear(), String(date.getUTCMonth() + 1).padStart(2, "0"), String(date.getUTCDate()).padStart(2, "0")].join("-");
}

function parseApiTime(value) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute, totalMinutes: hour * 60 + minute };
}

function convertToArabicTime(value) {
  const parsed = parseApiTime(value);
  if (!parsed) return "—";
  const hour12 = parsed.hour % 12 || 12;
  const hourText = NUMBER_FORMAT.format(hour12);
  const minuteText = NUMBER_FORMAT.format(parsed.minute).padStart(2, "٠");
  return { display: `${hourText}:${minuteText}`, meridian: parsed.hour >= 12 ? "م" : "ص" };
}

function normalizeApiData(payload) {
  const data = payload?.data;
  const timings = data?.timings;
  const gregorianDate = data?.date?.gregorian?.date;
  const hijriDate = data?.date?.hijri?.date;
  if (!data || !timings || typeof gregorianDate !== "string" || typeof hijriDate !== "string") {
    throw new Error("استجابة المواقيت غير مكتملة.");
  }

  const parsedTimes = {};
  for (const prayer of PRAYERS) {
    const rawTime = timings[prayer.key];
    const parsed = parseApiTime(rawTime);
    if (!parsed) throw new Error("تعذّر قراءة أحد أوقات الصلاة من الاستجابة.");
    parsedTimes[prayer.key] = { raw: rawTime, ...parsed };
  }

  return {
    timings,
    parsedTimes,
    gregorian: data.date.gregorian,
    hijri: data.date.hijri,
    gregorianDate,
    hijriDate
  };
}

async function requestPrayerData(city, dateString, signal) {
  const apiDate = toApiDate(dateString);
  const query = new URLSearchParams({ city, country: "Egypt", method: "5" });
  const url = `${API_BASE_URL}/${apiDate}?${query.toString()}`;
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new Error("تعذّر قراءة ردّ خدمة المواقيت.");
  }

  if (!response.ok) throw new Error(`تعذّر الاتصال بخدمة المواقيت (${response.status}).`);
  if (!payload || payload.code !== 200) {
    throw new Error(payload?.data || payload?.status || "لم تصل بيانات صالحة للمواقيت.");
  }
  return normalizeApiData(payload);
}

function handleLoading(isLoading, message = "جارٍ جلب مواقيت الصلاة…") {
  elements.loadingStatus.hidden = !isLoading;
  elements.loadingMessage.textContent = message;
  elements.scheduleGrid.setAttribute("aria-busy", String(isLoading));
  elements.scheduleSkeleton.hidden = Boolean(state.data) || !isLoading;
  elements.scheduleGrid.hidden = !state.data;
}

function showError(message, title = "تعذّر تحميل المواقيت") {
  elements.errorTitle.textContent = title;
  elements.errorMessage.textContent = message;
  elements.errorCard.hidden = false;
}

function clearError() {
  elements.errorCard.hidden = true;
  elements.errorMessage.textContent = "";
}

async function fetchPrayerTimes({ city = state.city, date = state.selectedDate, loading = true } = {}) {
  if (!CITIES.includes(city) || !isValidDateString(date)) {
    showError("اختاري مدينة وتاريخًا صحيحين لعرض المواقيت.");
    return;
  }

  const requestNumber = ++state.requestNumber;
  if (state.activeController) state.activeController.abort();
  const controller = new AbortController();
  state.activeController = controller;
  state.auxiliaryError = false;
  clearError();
  if (loading) handleLoading(true, "جارٍ جلب مواقيت الصلاة…");

  try {
    const data = await requestPrayerData(city, date, controller.signal);
    if (requestNumber !== state.requestNumber) return;
    state.data = data;
    state.nextDayData = null;
    state.nextDayRequestKey = "";
    state.nextDayErrorKey = "";
    state.highlightedPrayer = "";
    renderDates(data);
    renderPrayerTimes();
    renderNextPrayer();
    if (loading) handleLoading(false);
    startCountdown();
  } catch (error) {
    if (error.name === "AbortError" || requestNumber !== state.requestNumber) return;
    if (loading) handleLoading(false);
    showError("تعذّر جلب المواقيت. تحققي من اتصالك بالإنترنت ثم حاولي مرة أخرى.");
    if (!state.data) {
      elements.scheduleGrid.hidden = true;
      elements.scheduleSkeleton.hidden = true;
      elements.nextPrayerHint.textContent = "يمكنك إعادة المحاولة في أي وقت";
    }
    stopCountdown();
  }
}

function formatArabicGregorianDate(rawDate) {
  const parsed = parseApiDate(rawDate);
  if (!parsed) return rawDate;
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
  return new Intl.DateTimeFormat("ar-EG", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(date);
}

function parseApiDate(value) {
  if (typeof value !== "string") return null;
  const numeric = value.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (numeric) return { day: Number(numeric[1]), month: Number(numeric[2]), year: Number(numeric[3]) };
  const english = new Date(`${value} UTC`);
  if (!Number.isNaN(english.getTime())) {
    return { day: english.getUTCDate(), month: english.getUTCMonth() + 1, year: english.getUTCFullYear() };
  }
  return null;
}

function formatHijriDate(dateData, rawDate) {
  const parsed = parseApiDate(rawDate);
  if (!parsed) {
    try {
      return new Intl.DateTimeFormat("ar-EG-u-ca-islamic", { timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric" }).format(new Date()) + " هـ";
    } catch (error) {
      return "التاريخ الهجري غير متاح";
    }
  }
  const monthName = dateData?.month?.ar || dateData?.month?.en || "";
  if (!monthName) {
    try {
      return new Intl.DateTimeFormat("ar-EG-u-ca-islamic", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))) + " هـ";
    } catch (error) {
      return `${NUMBER_FORMAT.format(parsed.day)} ${rawDate} هـ`;
    }
  }
  const day = NUMBER_FORMAT.format(parsed.day);
  const year = NUMBER_FORMAT.format(parsed.year);
  return `${day} ${monthName} ${year} هـ`;
}

function renderHijriFallback() {
  try {
    elements.hijriDate.textContent = new Intl.DateTimeFormat("ar-EG-u-ca-islamic", {
      timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric"
    }).format(new Date()) + " هـ";
  } catch (error) {
    elements.hijriDate.textContent = "التاريخ الهجري غير متاح";
  }
}

function renderDates(data) {
  const cityName = getArabicCityName(state.city);
  elements.headerCity.textContent = cityName;
  elements.heroCity.textContent = cityName;
  elements.gregorianDate.textContent = formatArabicGregorianDate(data.gregorianDate);
  elements.hijriDate.textContent = formatHijriDate(data.hijri, data.hijriDate);
  elements.scheduleCaption.textContent = state.selectedDate === getCairoDateString()
    ? "المواعيد بالتوقيت المحلي"
    : "مواعيد التاريخ المختار · توقيت القاهرة";
}

function getArabicCityName(city) {
  const known = EGYPT_GOVERNORATES.flatMap((governorate) => governorate.cities).find(([name]) => name === city);
  return known?.[1] || CITY_NAMES[city] || city;
}

function prayerIcon(type) {
  const icons = {
    dawn: '<path d="M3 17h18M5.5 13a6.5 6.5 0 0 1 13 0M12 3v3m-7.5.5 2.1 2.1m12.9-2.1-2.1 2.1"/><path d="M8 17a4 4 0 0 1 8 0"/>',
    sunrise: '<path d="M3 17h18M5.5 13a6.5 6.5 0 0 1 13 0M12 3v3m-7.5.5 2.1 2.1m12.9-2.1-2.1 2.1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    afternoon: '<path d="M4 17h16M7 14a5 5 0 0 1 10 0M12 3v3m-7.1.1 2 2m12.2-2-2 2"/><path d="M7 20h10"/>',
    sunset: '<path d="M3 17h18M5.5 13a6.5 6.5 0 0 1 13 0M12 3v3m-7.5.5 2.1 2.1m12.9-2.1-2.1 2.1"/><path d="M8 7 6.5 5.5m9 1.5L17 5.5"/>',
    night: '<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8.5 8.5 0 1 0 9.7 9.7Z"/><path d="m17 4 .5 1.5L19 6l-1.5.5L17 8l-.5-1.5L15 6l1.5-.5L17 4Z"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[type] || icons.sun}</svg>`;
}

function renderPrayerTimes() {
  if (!state.data) return;
  elements.scheduleGrid.innerHTML = PRAYERS.map((prayer) => {
    const apiTime = state.data.timings[prayer.key];
    const formatted = convertToArabicTime(apiTime);
    const status = prayer.key === "Sunrise" ? "<span class=\"prayer-status sunrise-status\">ليست صلاة</span>" : "";
    const parsed = state.data.parsedTimes[prayer.key];
    const machineTime = `${String(parsed.hour).padStart(2, "0")}:${String(parsed.minute).padStart(2, "0")}`;
    return `<article class="prayer-card" data-prayer="${prayer.key}">
      ${status}
      <span class="prayer-icon">${prayerIcon(prayer.icon)}</span>
      <span class="prayer-name">${prayer.name}</span>
      <time class="prayer-time" datetime="${machineTime}">${formatted.display} <small class="prayer-meridian">${formatted.meridian}</small></time>
    </article>`;
  }).join("");
  elements.scheduleGrid.hidden = false;
  elements.scheduleSkeleton.hidden = true;
}

function escapeAttribute(value) {
  return String(value).replace(/[&"<>']/g, (character) => ({ "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;", "'": "&#39;" })[character]);
}

function cairoWallClockToDate(dateString, hour, minute) {
  const [year, month, day] = dateString.split("-").map(Number);
  const intendedUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let guess = intendedUtc;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = Object.fromEntries(CAIRO_CLOCK.formatToParts(new Date(guess)).map((part) => [part.type, part.value]));
    const observedUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
    const adjustment = intendedUtc - observedUtc;
    if (adjustment === 0) break;
    guess += adjustment;
  }
  return new Date(guess);
}

function getNextPrayer(now = new Date()) {
  if (!state.data) return null;
  const today = getCairoDateString(now);
  if (state.selectedDate !== today) {
    const firstPrayer = ACTUAL_PRAYERS[0];
    return {
      ...firstPrayer,
      date: state.selectedDate,
      timeData: state.data.parsedTimes[firstPrayer.key],
      target: null,
      selectedDateOnly: true
    };
  }

  for (const prayer of ACTUAL_PRAYERS) {
    const timeData = state.data.parsedTimes[prayer.key];
    const target = cairoWallClockToDate(today, timeData.hour, timeData.minute);
    if (target.getTime() > now.getTime()) return { ...prayer, date: today, timeData, target, selectedDateOnly: false };
  }

  const nextDate = addDays(today, 1);
  requestNextDayIfNeeded(nextDate);
  if (!state.nextDayData) {
    return {
      key: "Fajr",
      name: "الفجر",
      icon: "dawn",
      date: nextDate,
      timeData: null,
      target: null,
      tomorrow: true,
      selectedDateOnly: false
    };
  }
  const timeData = state.nextDayData.parsedTimes.Fajr;
  return { key: "Fajr", name: "الفجر", icon: "dawn", date: nextDate, timeData, target: cairoWallClockToDate(nextDate, timeData.hour, timeData.minute), tomorrow: true, selectedDateOnly: false };
}

function requestNextDayIfNeeded(dateString) {
  const requestKey = `${state.city}:${dateString}`;
  if (state.nextDayRequestKey === requestKey) return;
  state.nextDayRequestKey = requestKey;
  state.nextDayErrorKey = "";
  state.auxiliaryError = false;

  requestPrayerData(state.city, dateString)
    .then((data) => {
      if (state.city !== requestKey.split(":")[0] || state.selectedDate !== getCairoDateString()) return;
      state.nextDayData = data;
      state.auxiliaryError = false;
      clearError();
      renderNextPrayer();
    })
    .catch(() => {
      state.nextDayErrorKey = requestKey;
      state.auxiliaryError = true;
      showError("تعذّر تحديث موعد فجر الغد. أعيدي المحاولة للحصول على موعده الصحيح.", "تعذّر تحديث مواقيت الغد");
      renderNextPrayer();
    });
}

function formatCountdownPart(value) {
  return NUMBER_FORMAT.format(value).padStart(2, "٠");
}

function setCountdownValues(hours, minutes, seconds) {
  elements.countHours.textContent = formatCountdownPart(hours);
  elements.countMinutes.textContent = formatCountdownPart(minutes);
  elements.countSeconds.textContent = formatCountdownPart(seconds);
}

function markNextPrayer(prayerKey) {
  if (state.highlightedPrayer === prayerKey) return;
  state.highlightedPrayer = prayerKey;
  const isLiveToday = state.selectedDate === getCairoDateString();
  for (const card of elements.scheduleGrid.querySelectorAll(".prayer-card")) {
    const key = card.dataset.prayer;
    card.classList.toggle("is-next", Boolean(prayerKey) && key === prayerKey && !state.nextPrayerTomorrow);
    card.classList.toggle("is-passed", isLiveToday && Boolean(prayerKey) && ACTUAL_PRAYERS.some((prayer) => prayer.key === key) && !isPrayerStillUpcoming(key));
    const oldStatus = card.querySelector(".prayer-status:not(.sunrise-status)");
    if (oldStatus) oldStatus.remove();
    if (key === prayerKey && !state.nextPrayerTomorrow && key !== "Sunrise") {
      const status = document.createElement("span");
      status.className = "prayer-status";
      status.textContent = "القادمة";
      card.prepend(status);
    }
  }
}

function isPrayerStillUpcoming(key) {
  if (!state.data || state.selectedDate !== getCairoDateString()) return false;
  const timeData = state.data.parsedTimes[key];
  if (!timeData) return false;
  const target = cairoWallClockToDate(state.selectedDate, timeData.hour, timeData.minute);
  return target.getTime() > Date.now();
}

function renderNextPrayer(now = new Date()) {
  if (!state.data) return;
  const next = getNextPrayer(now);
  if (!next) return;
  state.nextPrayerTomorrow = Boolean(next.tomorrow);
  elements.countdown.hidden = Boolean(next.selectedDateOnly || (next.tomorrow && !next.timeData));
  elements.nextPrayerName.textContent = next.name;
  if (next.timeData) {
    const formatted = convertToArabicTime(next.timeData.raw);
    elements.nextPrayerTime.textContent = `${formatted.display} ${formatted.meridian}`;
    elements.nextPrayerTime.dateTime = `${next.date}T${String(next.timeData.hour).padStart(2, "0")}:${String(next.timeData.minute).padStart(2, "0")}`;
  } else {
    elements.nextPrayerTime.textContent = "جارٍ التحديث";
    elements.nextPrayerTime.removeAttribute("datetime");
  }

  const cityName = getArabicCityName(state.city);
  if (next.selectedDateOnly) {
    elements.nextPrayerHint.textContent = "أول صلاة في التاريخ المختار";
    elements.countdownLabel.textContent = "العدّ التنازلي متاح لليوم فقط";
    elements.countdownNote.textContent = "اختاري تاريخ اليوم لعرض الصلاة القادمة مباشرةً.";
  } else if (next.tomorrow && !next.timeData) {
    elements.nextPrayerHint.textContent = "نحدّث موعد الفجر في " + cityName;
    elements.countdownLabel.textContent = "حتى فجر الغد";
    elements.countdownNote.textContent = state.auxiliaryError ? "تعذّر جلب الموعد؛ استخدمي زر إعادة المحاولة." : "لحظة واحدة، نتحقق من موعد الغد…";
    setCountdownValues(0, 0, 0);
  } else if (next.tomorrow) {
    elements.nextPrayerHint.textContent = "فجر الغد في " + cityName;
    elements.countdownLabel.textContent = "الوقت المتبقي حتى الفجر";
    elements.countdownNote.textContent = "المواقيت محسوبة على توقيت القاهرة.";
    updateCountdown(next.target, now);
  } else {
    elements.nextPrayerHint.textContent = "في " + cityName;
    elements.countdownLabel.textContent = "الوقت المتبقي";
    elements.countdownNote.textContent = "نسأل الله لك يومًا مطمئنًا";
    updateCountdown(next.target, now);
  }
  markNextPrayer(next.selectedDateOnly ? "" : next.key);
}

function updateCountdown(target, now = new Date()) {
  if (!target) {
    setCountdownValues(0, 0, 0);
    return;
  }
  const remainingSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  setCountdownValues(hours, minutes, seconds);
}

function tickCountdown() {
  if (!state.data) return;
  const cairoToday = getCairoDateString();
  if (state.followsToday && state.selectedDate !== cairoToday) {
    state.selectedDate = cairoToday;
    elements.dateSelect.value = cairoToday;
    updateTodayLabel();
    state.nextDayData = null;
    state.nextDayRequestKey = "";
    state.nextDayErrorKey = "";
    fetchPrayerTimes({ city: state.city, date: cairoToday });
    return;
  }
  renderNextPrayer(new Date());
}

function stopCountdown() {
  if (state.countdownInterval !== null) {
    window.clearInterval(state.countdownInterval);
    state.countdownInterval = null;
  }
}

function startCountdown() {
  stopCountdown();
  tickCountdown();
  if (state.selectedDate === getCairoDateString()) {
    state.countdownInterval = window.setInterval(tickCountdown, 1000);
  }
}

function updateTodayLabel() {
  const now = new Date();
  elements.todayLabel.textContent = new Intl.DateTimeFormat("ar-EG", {
    timeZone: REFERENCE_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long"
  }).format(now);
}

function handleCityChange() {
  const city = elements.citySelect.value;
  if (!CITIES.includes(city)) return;
  state.city = city;
  state.governorate = governorateForCity(city).id;
  elements.governorateSelect.value = state.governorate;
  try { localStorage.setItem("mawaqeet-governorate", state.governorate); } catch (error) {}
  state.nextDayData = null;
  state.nextDayRequestKey = "";
  state.nextDayErrorKey = "";
  state.highlightedPrayer = "";
  saveSelectedCity(city);
  fetchPrayerTimes({ city, date: state.selectedDate });
}

function renderLocationSelectors() {
  elements.governorateSelect.innerHTML = EGYPT_GOVERNORATES.map((governorate) => `<option value="${governorate.id}">${governorate.ar}</option>`).join("");
  const governorate = EGYPT_GOVERNORATES.find((item) => item.id === state.governorate) || EGYPT_GOVERNORATES[0];
  state.governorate = governorate.id;
  elements.governorateSelect.value = governorate.id;
  const cities = [...governorate.cities];
  for (const legacy of LEGACY_CITIES) {
    if (governorateForCity(legacy).id === governorate.id && !cities.some(([name]) => name === legacy)) cities.push([legacy, CITY_NAMES[legacy]]);
  }
  elements.citySelect.innerHTML = cities.map(([name, arabic]) => `<option value="${name}">${arabic} · ${name}</option>`).join("");
  if (!cities.some(([name]) => name === state.city)) state.city = cities[0][0];
  elements.citySelect.value = state.city;
}

function handleGovernorateChange() {
  state.governorate = elements.governorateSelect.value;
  const governorate = EGYPT_GOVERNORATES.find((item) => item.id === state.governorate);
  if (!governorate) return;
  state.city = governorate.cities[0][0];
  renderLocationSelectors();
  try { localStorage.setItem("mawaqeet-governorate", state.governorate); } catch (error) {}
  saveSelectedCity(state.city);
  fetchPrayerTimes({ city: state.city, date: state.selectedDate });
}

function handleDateChange() {
  const date = elements.dateSelect.value;
  if (!isValidDateString(date)) {
    elements.dateSelect.setAttribute("aria-invalid", "true");
    elements.dateMessage.textContent = "اختاري تاريخًا صحيحًا من التقويم.";
    return;
  }
  elements.dateSelect.removeAttribute("aria-invalid");
  elements.dateMessage.textContent = "";
  state.selectedDate = date;
  state.followsToday = date === getCairoDateString();
  state.nextDayData = null;
  state.nextDayRequestKey = "";
  state.nextDayErrorKey = "";
  state.highlightedPrayer = "";
  stopCountdown();
  fetchPrayerTimes({ city: state.city, date });
}

function retryRequest() {
  if (state.auxiliaryError && state.nextDayErrorKey) {
    state.nextDayRequestKey = "";
    state.nextDayErrorKey = "";
    state.auxiliaryError = false;
    clearError();
    requestNextDayIfNeeded(addDays(getCairoDateString(), 1));
    return;
  }
  fetchPrayerTimes({ city: state.city, date: state.selectedDate });
}

function initializeApp() {
  elements.governorateSelect = document.querySelector("#governorate-select");
  const storedGovernorate = (() => { try { return localStorage.getItem("mawaqeet-governorate"); } catch (error) { return null; } })();
  state.governorate = EGYPT_GOVERNORATES.some((item) => item.id === storedGovernorate) ? storedGovernorate : governorateForCity(state.city).id;
  renderLocationSelectors();
  elements.dateSelect.value = state.selectedDate;
  renderHijriFallback();
  updateTodayLabel();
  elements.citySelect.addEventListener("change", handleCityChange);
  elements.governorateSelect.addEventListener("change", handleGovernorateChange);
  document.querySelector("#city-search").addEventListener("input", (event) => {
    const query = event.target.value.trim().toLocaleLowerCase();
    const governorate = EGYPT_GOVERNORATES.find((item) => item.id === state.governorate);
    const choices = governorate.cities.filter(([en, ar]) => `${en} ${ar}`.toLocaleLowerCase().includes(query));
    const legacy = LEGACY_CITIES.filter((city) => governorateForCity(city).id === governorate.id && !choices.some(([name]) => name === city)).map((city) => [city, CITY_NAMES[city]]);
    const filtered = [...choices, ...legacy];
    elements.citySelect.innerHTML = filtered.map(([en, ar]) => `<option value="${en}">${ar} · ${en}</option>`).join("");
    if (filtered.length) elements.citySelect.value = filtered.some(([en]) => en === state.city) ? state.city : filtered[0][0];
  });
  elements.dateSelect.addEventListener("change", handleDateChange);
  elements.retryButton.addEventListener("click", retryRequest);
  initializeTheme();
  initializeDailyTools();
  initializeQuranReader();
  initializeLearningLibrary();
  fetchPrayerTimes({ city: state.city, date: state.selectedDate });
}

function initializeLearningLibrary() {
  const guides = [
    ["الفجر", "فرضها ركعتان. تُجهر القراءة في الصلاة الجماعية، ويقرأ المنفرد سرًّا أو جهرًا. يبدأ وقتها بطلوع الفجر الصادق وينتهي بطلوع الشمس.", "متفق عليه: فضل ركعتي الفجر؛ وصحيح مسلم 656 في وقت الصلاة."],
    ["الظهر والعصر", "الظهر أربع ركعات جهرية؟ لا؛ القراءة فيهما سرية في الأصل. العصر أربع ركعات سرية. تفاصيل الجهر للمسبوق والمنفرد لها أحكام فقهية.", "صفة الصلاة: صحيح البخاري 759 وصحيح مسلم 451."],
    ["المغرب والعشاء", "المغرب ثلاث ركعات، يجهر الإمام في الأوليين ويسر في الثالثة. العشاء أربع، يجهر في الأوليين ويسر في الباقي. صلاة الجماعة لها أحكامها المعروفة.", "صفة القراءة: صحيح البخاري 759؛ عدد الفرض ثابت في السنة العملية."],
    ["الجمعة", "ركعتان بعد الخطبتين، وتجب على من استكمل شروطها الشرعية. لها أحكام حضور واستماع وسفر تختلف تفاصيلها؛ اسألي جهة إفتاء عن الحالة الخاصة.", "القرآن: سورة الجمعة 9-10؛ صحيح مسلم 856 في فضل الجمعة."],
    ["السنن الرواتب", "من أشهر الرواتب 12 ركعة: أربع قبل الظهر وركعتان بعدها، ركعتان بعد المغرب، ركعتان بعد العشاء، وركعتان قبل الفجر. توجد روايات أخرى في عدد الرواتب.", "صحيح مسلم 728: حديث أم حبيبة في اثنتي عشرة ركعة."],
    ["الشفع والوتر", "الوتر سنة مؤكدة عند جمهور الفقهاء وواجب عند الحنفية. وقته بعد العشاء إلى الفجر، وأقله ركعة عند جماهير، ويجوز ثلاثًا فأكثر. كيفية الوصل والفصل فيها سعة وخلاف معتبر.", "صحيح مسلم 751: اجعلوا آخر صلاتكم بالليل وترًا."],
    ["قيام الليل والتراويح", "قيام الليل نافلة بعد العشاء إلى الفجر. التهجد يطلق غالبًا على القيام بعد نوم. التراويح قيام رمضان، وعدد الركعات فيه خلاف سائغ، ولا يُنكر في المسائل الاجتهادية.", "صحيح البخاري 2009 في قيام رمضان؛ صحيح مسلم 738 في صلاة الليل مثنى مثنى."],
    ["الضحى والإشراق", "صلاة الضحى نافلة بعد ارتفاع الشمس إلى قبيل الزوال، وأقلها ركعتان. الإشراق اسم شائع لصلاة الضحى في أول وقتها؛ لا تُجعل عبادة مستقلة بدليل غير ثابت.", "صحيح مسلم 720: ركعتا الضحى من وصية النبي لأبي هريرة."],
    ["تحية المسجد وبعد الوضوء", "تحية المسجد ركعتان قبل الجلوس عند دخول المسجد، مع استثناءات وقت النهي والخطيب ونحوها. وصلاة ركعتين بعد الوضوء مستحبة عند ورود سببها.", "صحيح البخاري 444 لتحية المسجد؛ صحيح البخاري 1149 في بلال."],
    ["الاستخارة والتوبة", "الاستخارة ركعتان من غير الفريضة ثم دعاء الاستخارة عند التردد في أمر مباح. صلاة التوبة ركعتان مع صدق التوبة؛ التوبة النصوح أصلها واجب فورًا ولا تتوقف على الصلاة.", "صحيح البخاري 1166 لدعاء الاستخارة؛ أبو داود 1521 لصلاة التوبة، حسنه عدد من أهل الحديث."],
    ["العيدان والكسوف والاستسقاء", "صلاة العيد ركعتان وتكبيرات زوائد على صفات متعددة عند المذاهب. الكسوف ركعتان في كل ركعة قيامان وركوعان. الاستسقاء صلاة ودعاء وخطبة عند القحط. تفاصيل الهيئات يرجع فيها للمذهب المتبع.", "صحيح البخاري 1041 للكسوف؛ صحيح البخاري 1010 للاستسقاء؛ صحيح مسلم 885 للعيد."],
    ["السفر والمرض والفوائت", "للمسافر أحكام قصر الرباعية، والجمع عند تحقق أسبابه وفق المذاهب. المريض يصلي قائمًا، فإن عجز فقاعدًا، ثم على جنبه. قضاء الفائتة واجب عند التذكر مع اختلاف تفاصيل الترتيب والعذر.", "صحيح البخاري 1117 لصلاة المريض؛ صحيح البخاري 597 لقضاء الفائتة؛ القرآن 4:101 للقصر."],
    ["سجود السهو", "يشرع لجبر سهو الصلاة، وتفصيل كونه قبل السلام أو بعده يختلف بحسب سبب السهو والمذهب. لا تختاري كيفية واحدة لكل الحالات.", "صحيح البخاري 1224 وصحيح مسلم 570 في سجود السهو."],
    ["صلاة الخوف", "لها صفات متعددة ثابتة بحسب حال المواجهة والخطر، ويصلي الناس على الصفة الممكنة مع حفظ الصلاة. تطبيقها مرتبط بأحوال خاصة وتفصيل فقهي.", "القرآن: سورة النساء 102؛ صحيح مسلم 841."],
    ["صلاة الحاجة", "تُذكر لها روايات اختلف أهل الحديث في ثبوتها، لذلك لا تعرض هنا كصلاة مخصوصة ثابتة. الدعاء وطلب الحاجة من الله مشروعان عمومًا.", "تنبيه منهجي: لا يُجزم بثبوت حديث صلاة الحاجة؛ راجعي أحكام المحدثين قبل تخصيص عبادة."],
    ["الطواف", "ركعتا الطواف سنة عند جمهور الفقهاء بعد الطواف حيث تيسر، ويُقرأ في الأولى بالكافرون وفي الثانية بالإخلاص على ما ورد.", "صحيح مسلم 1218 يصف صلاة النبي ركعتين بعد الطواف."],
    ["صلاة الجنازة", "فرض كفاية. أربع تكبيرات بلا ركوع ولا سجود: الفاتحة بعد الأولى، الصلاة الإبراهيمية بعد الثانية، الدعاء للميت بعد الثالثة، ثم التكبيرة الرابعة والسلام. اختلاف موضع الإمام والدعاء للطفل وتدارك المسبوق مسائل فقهية.", "صحيح مسلم 963 في الدعاء للميت؛ صحيح البخاري 1333 في الأربع تكبيرات."]
  ];
  document.querySelector("#expanded-prayer-guides").innerHTML = guides.map(([title,body,source]) => `<article class="guide-card"><h3>${title}</h3><p>${body}</p><p><b>الصفة والحكم:</b> المذكور ملخص عام؛ قد تختلف بعض التفاصيل بين الحنفية والمالكية والشافعية والحنابلة.</p><small>${source}</small></article>`).join("");
  const purification = [
    ["الوضوء: الفروض", "النية عند جمهور الفقهاء، غسل الوجه، غسل اليدين إلى المرفقين، مسح الرأس، وغسل الرجلين إلى الكعبين. الترتيب والموالاة فرضان عند الشافعية والحنابلة، ولهما تفصيل عند المالكية والحنفية. أصلها المائدة: 6."],
    ["الوضوء: الصفة المسنونة", "ابدئي بالتسمية وغسل الكفين، ثم المضمضة والاستنشاق، فالوجه، فالذراعين مع المرفقين، فمسح الرأس والأذنين، فالقدمين مع الكعبين. الغسل مرة يجزئ، والثلاث واردة؛ لا إسراف. التسمية وحكمها فيه خلاف."],
    ["نواقض الوضوء", "من أشهرها الخارج من السبيلين، وزوال العقل بنوم مستغرق أو إغماء. لمس المرأة ومس الفرج وأكل لحم الإبل مسائل تختلف فيها المذاهب؛ لا نعمم حكمًا واحدًا على الجميع."],
    ["الغسل", "يجب بالجنابة، وانقطاع الحيض والنفاس. الحد الأدنى تعميم البدن بالماء مع النية عند من يشترطها. والكمال: غسل اليدين، إزالة الأذى، وضوء الصلاة، ثم إفاضة الماء على الرأس وسائر البدن. تفاصيل المضمضة والترتيب تختلف فقهيًا."],
    ["التيمم", "يرخص عند فقد الماء أو تعذر استعماله لضرر معتبر. ينوي، ويمسح وجهه وكفيه بصعيد طاهر وفق الصفة المعتمدة في مذهبه. ما يجزئ من جنس الصعيد وعدد الضربات وتفاصيل النواقض محل خلاف؛ يُسأل أهل العلم للحالة الخاصة."]
  ];
  document.querySelector("#purification-guides").innerHTML = purification.map(([title,body])=>`<article class="guide-card"><h3>${title}</h3><p>${body}</p><a href="https://www.dar-alifta.org/ar/fatwa" target="_blank" rel="noreferrer">المصدر الإفتائي: دار الإفتاء المصرية</a></article>`).join("");
  const recitations = [
    ["التكبير", "اللَّهُ أَكْبَرُ", "الله أعظم من كل شيء.", "صفة الصلاة، صحيح البخاري 789."],
    ["الركوع", "سُبْحَانَ رَبِّيَ الْعَظِيمِ", "تنزيه الله العظيم.", "صحيح مسلم 772."],
    ["الرفع من الركوع", "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ؛ رَبَّنَا وَلَكَ الْحَمْدُ", "استجاب الله لمن حمده، ولك الحمد ربنا.", "صحيح البخاري 795."],
    ["السجود", "سُبْحَانَ رَبِّيَ الْأَعْلَى", "تنزيه الله الأعلى.", "صحيح مسلم 772."],
    ["بين السجدتين", "رَبِّ اغْفِرْ لِي", "رب اغفر لي.", "أبو داود 874، صححه الألباني."],
    ["التشهد", "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ", "ألفاظ التحية والعبادة لله والسلام على النبي والصالحين والشهادتان.", "صحيح البخاري 831."],
    ["الصلاة الإبراهيمية", "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ", "دعاء بالصلاة والبركة على النبي وآله.", "صحيح البخاري 3370."]
  ];
  const library = document.querySelector("#recitation-library");
  const renderRecitations = (query="") => { library.innerHTML=recitations.filter(row=>row.join(" ").includes(query)).map(([title,text,meaning,source])=>`<article class="guide-card"><h3>${title}</h3><p class="arabic-quote" dir="rtl">${text}</p><p>${meaning}</p><small>${source}</small></article>`).join(""); };
  renderRecitations(); document.querySelector("#recitation-search").addEventListener("input",event=>renderRecitations(event.target.value.trim()));
  const adhkar = [
    ["آية الكرسي", "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...", "مرة بعد كل صلاة مكتوبة", "القرآن: البقرة 255؛ صحيح البخاري تعليقًا 2311 في قراءتها عند النوم."],
    ["التسبيح بعد الصلاة", "سُبْحَانَ اللَّهِ", "33 مرة", "صحيح مسلم 595؛ يسبح ويحمد ويكبر ثلاثًا وثلاثين."],
    ["التحميد بعد الصلاة", "الْحَمْدُ لِلَّهِ", "33 مرة", "صحيح مسلم 595."],
    ["التكبير بعد الصلاة", "اللَّهُ أَكْبَرُ", "33 مرة، وتتم المئة بالتهليل الوارد", "صحيح مسلم 595."],
    ["سيد الاستغفار", "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ...", "مرة صباحًا ومساءً في الحديث", "صحيح البخاري 6306. النص الكامل في المصدر."],
    ["دعاء الكرب", "لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ...", "دون عدد مخصوص", "صحيح البخاري 6346؛ لا نحدد تكرارًا غير وارد."]
  ];
  const key="mawaqeet-adhkar-progress-v1";let progress={};try{progress=JSON.parse(localStorage.getItem(key)||"{}");}catch(error){}
  const list=document.querySelector("#adhkar-library");
  list.innerHTML=adhkar.map(([title,text,count,source],i)=>`<article class="guide-card"><h3>${title}</h3><p class="arabic-quote" dir="rtl">${text}</p><p>${count}</p><small>${source}</small><div class="guide-counter"><button type="button" data-adhkar="${i}">+ ذكر</button><b id="adhkar-count-${i}">${NUMBER_FORMAT.format(progress[i]||0)}</b></div></article>`).join("");
  list.addEventListener("click",event=>{const index=event.target.dataset.adhkar;if(index===undefined)return;progress[index]=(progress[index]||0)+1;try{localStorage.setItem(key,JSON.stringify(progress));}catch(error){}document.querySelector(`#adhkar-count-${index}`).textContent=NUMBER_FORMAT.format(progress[index]);});
}

async function initializeQuranReader() {
  const root = document.querySelector(".quran-reader");
  const select = document.querySelector("#surah-select");
  const text = document.querySelector("#surah-text");
  const status = document.querySelector("#reader-status");
  const saved = (() => { try { return JSON.parse(localStorage.getItem("mawaqeet-quran-v1") || "{}"); } catch (error) { return {}; } })();
  let surahs = [];
  const api = "https://api.alquran.cloud/v1";
  try {
    status.textContent = "جارٍ تحميل فهرس السور…";
    const response = await fetch(`${api}/surah`);
    const payload = await response.json();
    if (!response.ok || payload.code !== 200 || !Array.isArray(payload.data) || payload.data.length !== 114) throw new Error("تعذّر التحقق من فهرس السور.");
    surahs = payload.data;
    select.innerHTML = surahs.map((surah) => `<option value="${surah.number}">${surah.number}. ${surah.name}</option>`).join("");
    select.value = String(saved.surah || 1);
    await loadSurah(Number(select.value), saved.ayah || 1);
  } catch (error) { status.textContent = "تعذّر تحميل القرآن من المصدر. تحققي من الاتصال ثم أعيدي تحميل الصفحة."; }

  async function loadSurah(number, focusAyah = 1) {
    status.textContent = "جارٍ تحميل السورة…";
    text.replaceChildren();
    try {
      const response = await fetch(`${api}/surah/${number}/quran-uthmani`);
      const payload = await response.json();
      if (!response.ok || payload.code !== 200 || !Array.isArray(payload.data?.ayahs) || payload.data.ayahs.length !== payload.data.numberOfAyahs) throw new Error("استجابة نص السورة غير مكتملة.");
      const surah = payload.data;
      select.value = String(number);
      const fragment = document.createDocumentFragment();
      for (const ayah of surah.ayahs) {
        if (typeof ayah.text !== "string" || !Number.isInteger(ayah.numberInSurah)) throw new Error("تعذّر التحقق من نص الآيات.");
        const span = document.createElement("span"); span.className="ayah-item"; span.id=`ayah-${ayah.numberInSurah}`;
        span.append(document.createTextNode(ayah.text + " "));
        const badge=document.createElement("span"); badge.className="ayah-number"; badge.textContent=NUMBER_FORMAT.format(ayah.numberInSurah); span.append(badge,document.createTextNode(" "));
        fragment.append(span);
      }
      text.append(fragment); status.textContent=`سورة ${surah.name} · ${NUMBER_FORMAT.format(surah.numberOfAyahs)} آية · ${surah.revelationType === "Meccan" ? "مكية" : "مدنية"}`;
      if (saved.font) text.style.fontSize=`${Math.min(40,Math.max(18,saved.font))}px`;
      requestAnimationFrame(()=>document.querySelector(`#ayah-${Math.min(focusAyah,surah.numberOfAyahs)}`)?.scrollIntoView({block:"start"}));
      saved.surah=number; saved.ayah=focusAyah; try{localStorage.setItem("mawaqeet-quran-v1",JSON.stringify(saved));}catch(error){}
    } catch(error) { status.textContent="تعذّر التحقق من نص السورة. لم نعرض محتوى غير مكتمل."; text.replaceChildren(); }
  }
  select.addEventListener("change",()=>loadSurah(Number(select.value),1));
  document.querySelector("#surah-prev").addEventListener("click",()=>loadSurah(Math.max(1,Number(select.value)-1),1));
  document.querySelector("#surah-next").addEventListener("click",()=>loadSurah(Math.min(114,Number(select.value)+1),1));
  document.querySelector("#font-up").addEventListener("click",()=>{const size=Math.min(40,(parseFloat(getComputedStyle(text).fontSize)||25)+2);text.style.fontSize=`${size}px`;saved.font=size;try{localStorage.setItem("mawaqeet-quran-v1",JSON.stringify(saved));}catch(error){}});
  document.querySelector("#font-down").addEventListener("click",()=>{const size=Math.max(18,(parseFloat(getComputedStyle(text).fontSize)||25)-2);text.style.fontSize=`${size}px`;saved.font=size;try{localStorage.setItem("mawaqeet-quran-v1",JSON.stringify(saved));}catch(error){}});
  document.querySelector("#reader-theme").addEventListener("change",event=>{root.dataset.readingTheme=event.target.value;try{localStorage.setItem("mawaqeet-reader-theme",event.target.value);}catch(error){}});
  try{root.dataset.readingTheme=localStorage.getItem("mawaqeet-reader-theme")||"light";}catch(error){}
  document.querySelector("#bookmark-verse").addEventListener("click",()=>{const key="mawaqeet-quran-v1";saved.ayah=1;saved.surah=Number(select.value);try{localStorage.setItem(key,JSON.stringify(saved));status.textContent="حُفظ موضع السورة للمتابعة لاحقًا.";}catch(error){status.textContent="تعذّر حفظ موضع القراءة في هذا المتصفح.";}});
  document.querySelector("#reader-fullscreen").addEventListener("click",async()=>{try{if(!document.fullscreenElement)await root.requestFullscreen();else await document.exitFullscreen();}catch(error){status.textContent="وضع ملء الشاشة غير متاح في هذا المتصفح.";}});
}

function initializeTheme() {
  const key = "mawaqeet-theme";
  const apply = (theme) => { document.documentElement.dataset.theme = theme; document.querySelector("#theme-toggle").setAttribute("aria-label", theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"); };
  let saved = "light";
  try { saved = localStorage.getItem(key) === "dark" ? "dark" : "light"; } catch (error) { /* Theme remains available for this visit. */ }
  apply(saved);
  document.querySelector("#theme-toggle").addEventListener("click", () => { saved = saved === "dark" ? "light" : "dark"; apply(saved); try { localStorage.setItem(key,saved); } catch (error) {} });
}

function initializeDailyTools() {
  const storeKey = "mawaqeet-activity-v1";
  const today = getCairoDateString();
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storeKey) || "{}"); } catch (error) { saved = {}; }
  if (saved.day !== today) saved = { day: today, count: 0, total: 0, prayers: {}, quranRead: 0, quranGoal: 1, dhikr: "سبحان الله" };
  const save = () => { try { localStorage.setItem(storeKey, JSON.stringify(saved)); } catch (error) { /* Keep interactions usable when storage is blocked. */ } };
  const render = () => {
    document.querySelector("#tasbih-count").textContent = NUMBER_FORMAT.format(saved.count);
    document.querySelector("#tasbih-total").textContent = NUMBER_FORMAT.format(saved.total);
    document.querySelector("#dhikr-select").value = saved.dhikr;
    document.querySelector("#dhikr-name").textContent = saved.dhikr;
    const obligatory = [ ["Fajr","الفجر",2], ["Dhuhr","الظهر",4], ["Asr","العصر",4], ["Maghrib","المغرب",3], ["Isha","العشاء",4] ];
    const list = document.querySelector("#prayer-checklist");
    list.innerHTML = obligatory.map(([key,name,rakats]) => `<label class="prayer-check"><input type="checkbox" data-fard="${key}" ${saved.prayers[key] ? "checked" : ""}> ${name} · ${rakats} ركعات</label>`).join("");
    const complete = obligatory.filter(([key]) => saved.prayers[key]).reduce((sum,[, ,rakats]) => sum+rakats,0);
    document.querySelector("#prayer-progress").textContent = `${NUMBER_FORMAT.format(complete)} من ١٧ ركعة مفروضة`;
    const goal = Math.max(1, Number(saved.quranGoal) || 1), read = Math.max(0, Number(saved.quranRead) || 0);
    document.querySelector("#quran-goal").value = String(goal);
    document.querySelector("#quran-read").value = String(read);
    const progress = document.querySelector("#quran-progress"); progress.max = goal; progress.value = Math.min(read,goal);
    document.querySelector("#quran-summary").textContent = read >= goal ? "اكتمل هدفك اليوم، تقبّل الله منك." : `المتبقي لهدفك: ${NUMBER_FORMAT.format(Math.max(0,goal-read))} صفحة.`;
  };
  document.querySelector("#tasbih-add").addEventListener("click", () => { saved.count += 1; saved.total += 1; save(); render(); if (navigator.vibrate) navigator.vibrate(12); });
  document.querySelector("#tasbih-reset").addEventListener("click", () => { if (window.confirm("تصفير عدّاد الجلسة؟ سيبقى مجموع اليوم محفوظًا.")) { saved.count=0; save(); render(); } });
  document.querySelector("#dhikr-select").addEventListener("change", (event) => { saved.dhikr=event.target.value; save(); render(); });
  document.querySelector("#prayer-checklist").addEventListener("change", (event) => { if (event.target.matches("[data-fard]")) { saved.prayers[event.target.dataset.fard]=event.target.checked; save(); render(); } });
  document.querySelector("#quran-goal").addEventListener("change", (event) => { saved.quranGoal=Number(event.target.value); save(); render(); });
  document.querySelector("#quran-read").addEventListener("input", (event) => { saved.quranRead=Math.max(0,Number(event.target.value)||0); save(); render(); });
  render();
}

initializeApp();
