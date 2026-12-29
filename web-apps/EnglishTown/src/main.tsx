import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity } from "./Activities";
import { VillageMap } from "./Map";
import { Lesson, Speak } from "./Lesson";
import { places, programs, levels } from "./content";
import {
  award,
  dateKey,
  parsePassport,
  readPassport,
  storageKey,
} from "./passport";
import type { Passport } from "./passport";
import "./style.css";

const sections = [
  ["", "Home", "홈"],
  ["village", "Explore Village", "마을 탐험"],
  ["programs", "English Programs", "영어 프로그램"],
  ["events", "Special Events", "특별 이벤트"],
  ["passport", "My Passport", "내 여권"],
  ["gazette", "Village Gazette", "마을 신문"],
  ["gallery", "Gallery", "갤러리"],
  ["about", "About Us", "마을 소개"],
  ["visit", "Visit & Experience", "체험 신청"],
];
const seasons = ["Spring", "Summer", "Autumn", "Winter"];
const events = [
  [
    "The First Bloom Walk",
    "봄꽃 산책",
    "Follow the first blossoms through the village.",
    "library",
  ],
  [
    "A Midsummer Rehearsal",
    "한여름 리허설",
    "Take a part in a scene at the Royal Theatre.",
    "theatre",
  ],
  [
    "The Harvest Market",
    "가을 수확 장터",
    "Practise shopping at the harvest stalls.",
    "market",
  ],
  [
    "The Lantern Express",
    "겨울 등불 열차",
    "Plan a winter journey from Evergreen Station.",
    "station",
  ],
];
const notices = [
  [
    "A lantern at the library",
    "The librarian has left a reading lantern by the window. Visit the library to discover why it matters.",
    "library",
  ],
  [
    "A new timetable at the station",
    "Millbrook passengers should check their connection at Ashford before buying a ticket.",
    "station",
  ],
  [
    "Market day returns",
    "The orchard stall is testing prices for the new harvest. Bring a £10 practice budget.",
    "market",
  ],
];
const expressions = [
  ["May I come in?", "들어가도 될까요?", "/meɪ aɪ kʌm ɪn/"],
  [
    "Could you point me in the right direction?",
    "어느 쪽으로 가야 할지 알려 주시겠어요?",
    "/kʊd juː pɔɪnt mi ɪn ðə raɪt dəˈrek.ʃən/",
  ],
  ["I’ll give it a go.", "한번 해 볼게요.", "/aɪl ɡɪv ɪt ə ɡəʊ/"],
];
const img = import.meta.env.BASE_URL + "village.webp";
const getRoute = () => location.hash.replace(/^#\/?/, "");
function App() {
  const [route, setRoute] = useState(getRoute);
  const [storageWarning, setStorageWarning] = useState(false);
  const [ko, setKo] = useState(() => {
    try { return localStorage.getItem("evergreen-language") !== "en"; }
    catch { return true; }
  });
  const [night, setNight] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [season, setSeason] = useState(
    Math.floor(((new Date().getMonth() + 10) % 12) / 3),
  );
  const [passport, setPassport] = useState(readPassport);
  const [status, setStatus] = useState("");
  const [menu, setMenu] = useState(false);
  const [name, setName] = useState("");
  const [level, setLevel] = useState<(typeof levels)[number]>("Beginner");
  const [immigration, setImmigration] = useState(false);
  const [filter, setFilter] = useState("all");
  const [visit, setVisit] = useState("");
  const t = (en: string, kr: string) => (ko ? kr : en);
  const today = dateKey();
  const dayIndex = Math.floor(Date.parse(today) / 86400000);
  const phrase = expressions[dayIndex % expressions.length];
  const daily = programs[dayIndex % programs.length].questions[0];
  const notice = notices[Math.floor(dayIndex / 7) % notices.length];
  useEffect(() => {
    const update = () => {
      setRoute(getRoute());
      setMenu(false);
      setStatus("");
      window.scrollTo(0, 0);
      document.getElementById("main")?.focus();
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.documentElement.lang = ko ? "ko" : "en";
    try { localStorage.setItem("evergreen-language", ko ? "ko" : "en"); }
    catch { setStorageWarning(true); }
  }, [ko]);
  useEffect(() => {
    if (!passport) return;
    try { localStorage.setItem(storageKey, JSON.stringify(passport)); }
    catch { setStorageWarning(true); }
  }, [passport]);
  const earn = (id: string) => {
    if (passport) setPassport((previous) => previous && award(previous, id));
  };
  const stamps = passport?.stamps ?? [];
  const visited = places.filter(([key]) => stamps.includes(key)).length;
  const next = places.find(([key]) => !stamps.includes(key));
  const rank = Math.min(4, Math.floor(stamps.length / 3));
  const [page, id] = route.split("/");
  const place = places.find((p) => p[0] === id);
  const program = programs.find((p) => p.id === id);
  const title = (en: string, kr: string, kicker: string) => (
    <header className="page-title">
      <p className="eyebrow">{kicker}</p>
      <h1>{t(en, kr)}</h1>
    </header>
  );
  const map = <VillageMap stamps={stamps} ko={ko} />;
  const programList = (featured = false) => (
    <div className="program-list">
      {(featured
        ? programs.filter((_, i) => [0, 1, 8].includes(i))
        : programs.filter((p) => filter === "all" || p.level === filter)
      ).map((p, i) => (
        <a key={p.id} className="program-link" href={"#/program/" + p.id}>
          <div className={"program-art art-" + (i % 3)} aria-hidden="true">
            {["✉", "♜", "✳"][i % 3]}
          </div>
          <div>
            <p className="eyebrow">
              {p.level} · {p.minutes} min
            </p>
            <h3>{p.title}</h3>
            <p>{t(p.goal, p.ko)}</p>
            <span>
              {stamps.includes(p.id)
                ? t("Stamp earned ✓", "스탬프 획득 ✓")
                : t("Start mission →", "미션 시작 →")}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
  const gate = (content: React.ReactNode) =>
    passport ? (
      content
    ) : (
      <div className="paper">
        <p>
          {t(
            "Collect your passport at the Immigration Office to save stamps and XP.",
            "스탬프와 경험치를 저장하려면 입국 심사대에서 여권을 발급받으세요.",
          )}
        </p>
        <a className="button" href="#/place/immigration">
          {t("Get your passport", "여권 발급")}
        </a>
      </div>
    );
  const exportPassport = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(passport, null, 2)], {
        type: "application/json",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "evergreen-passport.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const gallery = (
    <div className="gallery">
      {places
        .filter((p) => ["cafe", "station", "library"].includes(p[0]))
        .map(([key, en, kr]) => (
          <figure key={key}>
            <a href={"#/place/" + key}>
              <img
                src={import.meta.env.BASE_URL + key + ".webp"}
                alt={t(en, kr)}
                loading="lazy"
              />
            </a>
            <figcaption>{t(en, kr)}</figcaption>
          </figure>
        ))}
    </div>
  );
  return (
    <div
      className={
        "app " +
        (night ? "night " : "") +
        (reduced ? "reduced " : "") +
        "season-" +
        season
      }
    >
      <a
        href="#main"
        className="skip"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="top">
        <a className="brand" href="#/">
          <span className="crest" aria-hidden="true">
            ♧
          </span>
          <span>
            EVERGREEN<small>V I L L A G E</small>
          </span>
        </a>
        <nav
          aria-label={t("Main navigation", "주 메뉴")}
          className={menu ? "opened" : ""}
        >
          {[1, 2, 3, 5, 6, 7, 8].map((i) => (
            <a
              key={i}
              href={"#/" + sections[i][0]}
              aria-current={page === sections[i][0] ? "page" : undefined}
            >
              {sections[i][ko ? 2 : 1]}
            </a>
          ))}
        </nav>
        <div className="header-tools">
          <button
            className="header-icon"
            onClick={() => setNight(!night)}
            aria-label={t("Toggle night mode", "낮과 밤 전환")}
            aria-pressed={night}
          >
            {night ? "☀" : "☾"}
          </button>
          <button
            className="header-icon"
            onClick={() => setKo(!ko)}
            aria-label={t("한국어로 전환", "Switch to English")}
          >
            {ko ? "EN" : "KO"}
          </button>
          <a className="passport-link" href="#/passport">
            ▤ <span>{t("My Passport", "내 여권")}</span>
          </a>
          <button
            className="header-icon menu-toggle"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            ☰
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {storageWarning && <p role="alert" className="container">{t(
          "Browser storage is unavailable. Export your passport before leaving.",
          "브라우저에 저장할 수 없어요. 창을 닫기 전에 여권을 파일로 백업해 주세요.",
        )}</p>}
        {!page ? (
          <>
            <section
              className="hero"
              style={{ backgroundImage: `url("${img}")` }}
            >
              <div className="hero-shade" />
              <div className="motes" aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 17) % 100) + "%",
                      top: ((i * 23) % 95) + "%",
                      animationDelay: i * 0.7 + "s",
                    }}
                  />
                ))}
              </div>
              <div className="hero-inner">
                <p className="eyebrow">EVERGREEN · ENGLISH TOWN</p>
                <h1>{t("A day in", "오늘은 어디에서")}<br/><em>{t("Evergreen", "영어를 쓸까요?")}</em></h1>
                <p className="hero-copy">
                  {t(
                    "Order tea, catch a train and collect stamps as you explore eight village stops.",
                    "카페에서 주문하고 기차표를 사며 여덟 곳의 스탬프를 모아 보세요.",
                  )}
                </p>
                <div className="actions">
                  <a className="button golden" href="#/village">
                    {t("Enter the Village", "마을 입장")} <span>→</span>
                  </a>
                  <a className="button outline" href="#/programs">
                    {t("Explore Programs", "프로그램 둘러보기")}
                  </a>
                </div>
              </div>
              {next && <a className="next-stop" href={"#/place/" + next[0]}>{passport ? t("Next stop", "다음 목적지") : t("Start here", "여권 발급")} · {t(next[1],next[2])} →</a>}
            </section>
            <section className="intro container">
              <div className="ornament">◆</div>
              <p className="eyebrow">
                {t(
                  "THE VILLAGE AWAITS",
                  "에버그린 마을에 오신 것을 환영합니다",
                )}
              </p>
              <h2>
                {t(
                  "Every lane leads to a new story.",
                  "골목마다 새로운 이야기가 시작됩니다.",
                )}
              </h2>
              <p>
                {t(
                  "Order at Maple Café, chase a mystery through the library, or catch the last train. Eight places to explore, one passport to make your own.",
                  "메이플 카페에서 주문하고, 도서관에서 단서를 찾고, 마지막 기차를 타 보세요. 여덟 공간을 탐험하며 나만의 여권을 채워 보세요.",
                )}
              </p>
            </section>
            <section className="container map-section">{map}</section>
            <section className="container section">
              <p className="eyebrow">
                {t("SIGNATURE EXPERIENCES", "시그니처 영어 수업")}
              </p>
              <h2>
                {t("Choose your next adventure.", "다음 모험을 골라 보세요.")}
              </h2>
              {programList(true)}
              <a className="text-link" href="#/programs">
                {t("See all programmes →", "전체 프로그램 보기 →")}
              </a>
            </section>
            <section className="dark-section">
              <div className="container feature">
                <div>
                  <p className="eyebrow">THE EVERGREEN PASSPORT</p>
                  <h2>
                    {t(
                      "A stamp for every story.",
                      "모험마다 하나씩, 여권 스탬프",
                    )}
                  </h2>
                  <p>
                    {t(
                      "Make your first stop at Immigration. Collect a stamp and 50 XP each time you complete a new experience.",
                      "입국 심사대에서 여권을 발급받고 새 체험을 마칠 때마다 스탬프와 50 XP를 받으세요.",
                    )}
                  </p>
                  <a className="button golden" href="#/passport">
                    {t("Open My Passport", "내 여권 열기")} →
                  </a>
                </div>
                <div className="passport-cover" aria-hidden="true">
                  ♧<br />
                  EVERGREEN
                  <br />
                  <small>PASSPORT</small>
                </div>
              </div>
            </section>
            <section className="container section">
              <div className="split">
                <div>
                  <p className="eyebrow">
                    {t("SEASONAL EVENTS", "계절별 이벤트")}
                  </p>
                  <h2>{events[season][ko ? 1 : 0]}</h2>
                  <a className="text-link" href="#/events">
                    {t("Explore events →", "이벤트 보기 →")}
                  </a>
                </div>
                <div>
                  <p className="eyebrow">EVERGREEN GAZETTE</p>
                  <h2>{notice[0]}</h2>
                  <a className="text-link" href="#/gazette">
                    {t("Read the Gazette →", "마을 신문 읽기 →")}
                  </a>
                </div>
              </div>
            </section>
            <section className="container section">
              <h2>{t("Village Gallery", "마을 갤러리")}</h2>
              {gallery}
            </section>
            <section className="container section">
              <h2>{t("Plan your visit", "방문 안내")}</h2>
              <p>
                {t(
                  "Evergreen Village is a fictional, online learning experience.",
                  "에버그린은 가상의 온라인 영어 체험 마을입니다.",
                )}
              </p>
              <a className="button" href="#/visit">
                {t("Visit & Experience", "방문 안내 및 체험 신청")} →
              </a>
            </section>
          </>
        ) : (
          <div className="container interior" key={route}>
            <a className="breadcrumb" href="#/">
              {t("Home", "홈")} ↗
            </a>
            {page === "village" && (
              <>
                {title("Explore the Village", "마을 탐험", "THE VILLAGE MAP")}
                <div className="travel-strip">
                  <strong>{t("Places completed","장소 스탬프")} {visited} / {places.length}</strong>
                  <progress aria-label={t("Places completed","방문 완료")} value={visited} max={places.length}/>
                  {next ? <a href={"#/place/"+next[0]}>{t("Next stop","다음 목적지")} · {t(next[1],next[2])} →</a> : <a href="#/passport">{t("View passport","여권 보기")} →</a>}
                </div>
                {map}
                <div className="place-list">
                  {places.map(([key, en, kr, description, icon]) => (
                    <a href={"#/place/" + key} key={key}>
                      <span aria-hidden="true">{icon}</span>
                      <div>
                        <strong>
                          {t(en, kr)} {stamps.includes(key) && "✓"}
                        </strong>
                        <p>{t(description, en)}</p>
                      </div>
                      →
                    </a>
                  ))}
                </div>
              </>
            )}
            {page === "programs" && (
              <>
                {title(
                  "English Programs",
                  "영어 프로그램",
                  "SIGNATURE EXPERIENCES",
                )}
                <label className="filter">
                  {t("Difficulty", "난이도")}{" "}
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="all">{t("All levels", "모든 수준")}</option>
                    {levels.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </label>
                {programList()}
              </>
            )}
            {page === "program" && program && (
              <>
                {title(
                  program.title,
                  program.ko,
                  program.level + " · " + program.minutes + " min",
                )}
                <p className="lead">{program.goal}</p>
                <p>
                  {t(
                    "Complete all five missions to earn a stamp and 50 XP.",
                    "다섯 미션을 완료하면 스탬프와 50 XP를 받습니다.",
                  )}
                </p>
                <p>
                  {program.questions[0].answer}{" "}
                  <Speak value={program.questions[0].answer} />
                </p>
                <Lesson
                  questions={program.questions}
                  ko={ko}
                  onComplete={() => earn(program.id)}
                />
                {!passport && gate(null)}
              </>
            )}
            {page === "place" && place && (
              <>
                <section className="place-intro">
                  <div>{title(place[1], place[2], t("VILLAGE MISSION","마을 미션"))}
                    <p className="lead" lang="en">{place[3]}</p>
                    <a href="#/village">← {t("Village map","마을 지도")}</a>
                    {stamps.includes(id) && <strong> · ✓ {t("Stamp earned","스탬프 획득")}</strong>}
                  </div>
                  <img className="location-photo" src={import.meta.env.BASE_URL + id + ".webp"} alt={t(place[1], place[2])}/>
                </section>
                {id === "immigration" ? (
                  passport ? (
                    <div className="paper">
                      {passport.name} · {passport.id}{" "}
                      <a href="#/passport">
                        {t("View passport", "여권 보기")} →
                      </a>
                    </div>
                  ) : (
                    <>
                      <form
                        className="paper"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (name.trim()) setImmigration(true);
                        }}
                      >
                        <label>
                          {t("English nickname", "영어 닉네임")}
                          <input
                            required
                            maxLength={40}
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              setImmigration(false);
                            }}
                          />
                        </label>
                        <label>
                          {t("English level", "영어 학습 수준")}
                          <select
                            value={level}
                            onChange={(e) =>
                              setLevel(e.target.value as typeof level)
                            }
                          >
                            {levels.map((l) => (
                              <option key={l}>{l}</option>
                            ))}
                          </select>
                        </label>
                        <button className="button">
                          {t("Begin interview", "입국 심사 시작")}
                        </button>
                      </form>
                      {immigration && (
                        <Lesson
                          ko={ko}
                          questions={[
                            {
                              situation:
                                "“Welcome to Evergreen! What brings you here?”",
                              answer: "I’m here to practise my English.",
                              distractors: [
                                "I left three hours ago.",
                                "Yes, it is on the table.",
                              ],
                              explanation:
                                "“I’m here to” + verb explains the purpose of your visit.",
                            },
                          ]}
                          onComplete={() => {
                            const bytes = crypto.getRandomValues(
                              new Uint8Array(4),
                            );
                            setPassport({
                              name: name.trim(),
                              level,
                              date: today,
                              id:
                                "EV-" +
                                Array.from(bytes, (b) =>
                                  b.toString(16).padStart(2, "0"),
                                )
                                  .join("")
                                  .toUpperCase(),
                              stamps: ["immigration"],
                            });
                          }}
                        />
                      )}
                    </>
                  )
                ) : (
                  <>
                    <Activity id={id} ko={ko} complete={() => earn(id)} />
                    {!passport && gate(null)}
                  </>
                )}
              </>
            )}
            {page === "passport" && (
              <>
                {title("My Passport", "내 여권", "DIGITAL TRAVEL DOCUMENT")}
                {gate(
                  passport && (
                    <div className="paper passport-card">
                      <p className="eyebrow">
                        EVERGREEN VILLAGE · {passport.id}
                      </p>
                      <h2>{passport.name}</h2>
                      <p>
                        {passport.date} · {passport.level}
                      </p>
                      <p>
                        Level {rank + 1} ·{" "}
                        {
                          [
                            "Visitor",
                            "Explorer",
                            "Adventurer",
                            "Villager",
                            "Ambassador",
                          ][rank]
                        }{" "}
                        · {stamps.length * 50} XP
                      </p>
                      <h3>{t("Experience stamps", "체험 스탬프")}</h3>
                      <ul className="stamps">
                        {stamps.map((s) => (
                          <li key={s}>
                            ✓{" "}
                            {places.find((p) => p[0] === s)?.[ko ? 2 : 1] ??
                              programs.find((p) => p.id === s)?.title ??
                              s}
                          </li>
                        ))}
                      </ul>
                      <h3>{t("Achievements", "특별 업적")}</h3>
                      <p>
                        {[
                          t("First Arrival", "첫 입국"),
                          ...(stamps.length >= 5
                            ? [t("Five Adventures", "모험 다섯 개")]
                            : []),
                          ...(places.every((p) => stamps.includes(p[0]))
                            ? [t("Village Explorer", "마을 탐험가")]
                            : []),
                        ].join(" · ")}
                      </p>
                      <div className="actions">
                        <button className="button" onClick={exportPassport}>
                          {t("Export JSON", "JSON 내보내기")}
                        </button>
                        {stamps.length >= 2 && (
                          <button
                            className="quiet"
                            onClick={() => window.print()}
                          >
                            {t("Print certificate", "인증서 인쇄")}
                          </button>
                        )}
                      </div>
                      <div className="certificate">
                        <h2>Certificate of Participation</h2>
                        <p>
                          {passport.name} completed {stamps.length} Evergreen
                          Village experiences.
                        </p>
                        <p>
                          {passport.id} · {today}
                        </p>
                      </div>
                    </div>
                  ),
                )}
                <label className="import">
                  {t("Restore passport from JSON", "JSON 여권 불러오기")}
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      try {
                        if (file.size > 1000000) throw Error();
                        setPassport(parsePassport(await file.text()));
                        setStatus(
                          t("Passport restored.", "여권을 불러왔습니다."),
                        );
                      } catch {
                        setStatus(
                          t(
                            "Invalid passport file. Your current record was kept.",
                            "올바른 여권 파일이 아닙니다. 현재 기록을 유지했습니다.",
                          ),
                        );
                      }
                    }}
                  />
                </label>
                <p role="status">{status}</p>
              </>
            )}
            {page === "events" && (
              <>
                {title("Special Events", "특별 이벤트", "THE VILLAGE CALENDAR")}
                <label>
                  {t("Village season", "마을 계절")}
                  <select
                    value={season}
                    onChange={(e) => setSeason(Number(e.target.value))}
                  >
                    {seasons.map((s, i) => (
                      <option key={s} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="paper">
                  <h3>{events[season][ko ? 1 : 0]}</h3>
                  <p>{events[season][2]}</p>
                  <a href={"#/place/" + events[season][3]}>
                    {t("Join the event", "이벤트 체험")} →
                  </a>
                </div>
                <div className="paper">
                  <h3>{t("Village treasure hunt", "마을 보물찾기")}</h3>
                  <p>
                    {t(
                      "Look near the lower edge of the village map for a tiny golden star.",
                      "마을 지도 아래쪽에서 작은 금빛 별을 찾아보세요.",
                    )}
                  </p>
                  <a href="#/village">
                    {t("Search the map", "지도에서 찾기")} →
                  </a>
                </div>
                <a className="button" href="#/daily">
                  {t("Today’s mission", "오늘의 미션")} →
                </a>
              </>
            )}
            {(page === "daily" || page === "treasure") && (
              <>
                {title(
                  page === "daily" ? "Daily Mission" : "The Hidden Star",
                  page === "daily" ? "오늘의 미션" : "숨은 별",
                  page === "daily" ? today : "VILLAGE TREASURE HUNT",
                )}
                {gate(
                  <Lesson
                    questions={
                      page === "daily"
                        ? [daily]
                        : [
                            {
                              situation:
                                "A sign says “Mind the step.” What does it mean?",
                              answer: "Watch where you put your feet.",
                              distractors: [
                                "Count the number of stairs.",
                                "Try to remember the sign.",
                              ],
                              explanation:
                                "Mind means pay attention to a possible hazard.",
                            },
                          ]
                    }
                    ko={ko}
                    onComplete={() =>
                      earn(page === "daily" ? "daily-" + today : "treasure")
                    }
                  />,
                )}
              </>
            )}
            {page === "gazette" && (
              <>
                {title(
                  "Evergreen Gazette",
                  "마을 신문",
                  "VILLAGE ALMANAC · " + today,
                )}
                <article className="paper">
                  <p className="eyebrow">
                    {t("FICTIONAL WEEKLY EDITION", "가상 주간 소식")}
                  </p>
                  <h2>{notice[0]}</h2>
                  <p>{notice[1]}</p>
                  <a href={"#/place/" + notice[2]}>
                    {t("Visit this location", "해당 장소 방문")} →
                  </a>
                </article>
                <article className="paper">
                  <h3>{t("Expression of the day", "오늘의 영어 표현")}</h3>
                  <p lang="en">
                    {phrase[0]} {phrase[2]} <Speak value={phrase[0]} />
                  </p>
                  <p>{phrase[1]}</p>
                  <blockquote>
                    “There is no lane too small for a new beginning.”{" "}
                    <cite>— Evergreen village motto</cite>
                  </blockquote>
                  <a href="#/daily">
                    {t("Take today’s mission", "오늘의 미션 시작")} →
                  </a>
                </article>
              </>
            )}
            {page === "gallery" && (
              <>
                {title(
                  "Village Gallery",
                  "마을 갤러리",
                  "POSTCARDS FROM EVERGREEN",
                )}
                {gallery}
              </>
            )}
            {page === "about" && (
              <>
                {title(
                  "About Evergreen",
                  "에버그린 소개",
                  "A LITTLE VILLAGE, A WHOLE NEW WORLD",
                )}
                <p className="lead">
                  {t(
                    "Evergreen is a fictional British-inspired village where English is part of daily life. Every interaction follows a written learning scenario.",
                    "에버그린은 영어가 일상의 일부인 가상의 영국풍 마을입니다. 모든 대화는 미리 작성된 학습 시나리오에 따라 진행됩니다.",
                  )}
                </p>
                <a className="button" href="#/village">
                  {t("Explore the village", "마을 탐험")} →
                </a>
              </>
            )}
            {page === "visit" && (
              <>
                {title(
                  "Visit & Experience",
                  "방문 안내 및 체험 신청",
                  "PLAN YOUR VILLAGE EXPERIENCE",
                )}
                <p>
                  {t(
                    "This online village is fictional. The form below creates a demo itinerary in this browser.",
                    "가상의 온라인 마을입니다. 아래 양식은 브라우저에서 체험 일정 예시를 만듭니다.",
                  )}
                </p>
                <form
                  className="paper"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = new FormData(e.currentTarget);
                    setVisit(form.get("date") + " · " + form.get("program"));
                  }}
                >
                  <label>
                    {t("Preferred date", "희망 날짜")}
                    <input name="date" type="date" min={today} required />
                  </label>
                  <label>
                    {t("Programme", "프로그램")}
                    <select name="program">
                      {programs.map((p) => (
                        <option key={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </label>
                  <button className="button">
                    {t("Create demo itinerary", "체험 일정 예시 만들기")}
                  </button>
                  {visit && (
                    <p role="status">
                      {t("Demo itinerary", "체험 일정 예시")} · {visit}
                    </p>
                  )}
                </form>
                <h2>FAQ</h2>
                {[
                  [
                    t("Do I need an account?", "계정이 필요한가요?"),
                    t(
                      "Your passport is saved in this browser. Export it to move to another device.",
                      "여권은 현재 브라우저에 저장됩니다. 다른 기기에서는 JSON을 불러오세요.",
                    ),
                  ],
                  [
                    t("Can I visit in person?", "실제 방문할 수 있나요?"),
                    t(
                      "Evergreen is a fictional online experience.",
                      "에버그린은 가상의 온라인 체험입니다.",
                    ),
                  ],
                ].map(([q, a]) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </>
            )}
            {!sections.some((s) => s[0] === page) &&
              !["daily", "treasure"].includes(page) &&
              !(page === "place" && place) &&
              !(page === "program" && program) &&
              title("This lane ends here", "이 골목은 막다른 길입니다", "404")}
          </div>
        )}
      </main>
      <footer>
        <div className="container footer-inner">
          <a className="brand" href="#/">
            <span className="crest">♧</span>
            <span>
              EVERGREEN<small>V I L L A G E</small>
            </span>
          </a>
          <p>
            {t(
              "A fictional English learning village.",
              "가상의 영어 학습 마을입니다.",
            )}
          </p>
          <label className="check">
            <input
              type="checkbox"
              checked={reduced}
              onChange={(e) => setReduced(e.target.checked)}
            />
            {t("Reduce animation", "애니메이션 줄이기")}
          </label>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
