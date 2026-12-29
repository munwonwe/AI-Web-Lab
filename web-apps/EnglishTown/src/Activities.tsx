import { useState } from "react";
import { cafe, library, market, programs, story } from "./content";
import { Lesson, Speak } from "./Lesson";
const goods = [
  ["Orchard apples", 2, "Crisp and tart"],
  ["Farmhouse cheese", 5, "Aged and nutty"],
  ["Lavender honey", 6, "Floral and sweet"],
] as const;
const trains = [
  ["Ashford", "17:45", "Direct"],
  ["Millbrook", "18:15", "Change at Ashford"],
  ["York", "21:40", "Direct"],
];
export function Activity({
  id,
  ko,
  complete,
}: {
  id: string;
  ko: boolean;
  complete: () => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [ticket, setTicket] = useState("");
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const toggle = (item: string) =>
    setSelected((prev) =>
      prev.includes(item)
        ? prev.filter((value) => value !== item)
        : [...prev, item],
    );
  const total = goods
    .filter(([item]) => selected.includes(item))
    .reduce((sum, [, price]) => sum + price, 0);
  const q =
    id === "cafe"
      ? cafe
      : id === "market"
        ? market
        : id === "library"
          ? library
          : (programs.find(
              (p) =>
                p.id ===
                (
                  {
                    mystery: "missing",
                    station: "train",
                    lab: "invent",
                    theatre: "emotion",
                  } as Record<string, string>
                )[id],
            )?.questions ?? []);
  let ready = true;
  if (id === "cafe")
    ready =
      selected.some((item) => ["Breakfast tea", "Flat white"].includes(item)) &&
      selected.some((item) => ["Lemon tart", "Butter scone"].includes(item));
  if (id === "market") ready = total > 0 && total <= 10;
  if (id === "station") ready = !!ticket;
  if (id === "mystery") ready = selected.length === 3;
  if (id === "lab" || id === "theatre") ready = submitted;
  return (
    <>
      {id === "cafe" && (
        <div className="paper">
          <h3>Maple Café Menu</h3>
          <p>
            {ko
              ? "음료와 디저트를 하나 이상 고르세요."
              : "Choose a drink and a dessert."}
          </p>
          <div className="actions">
            {["Breakfast tea", "Flat white", "Lemon tart", "Butter scone"].map(
              (item, i) => (
                <button
                  key={item}
                  type="button"
                  className="quiet"
                  aria-pressed={selected.includes(item)}
                  onClick={() => toggle(item)}
                >
                  {item} · £{[2, 3, 4, 3][i]}
                </button>
              ),
            )}
          </div>
          <p role="status">{selected.join(" · ")}</p>
        </div>
      )}
      {id === "market" && (
        <div className="paper">
          <h3>Market Basket</h3>
          {goods.map(([item, price, description]) => (
            <p key={item}>
              <button
                className="quiet"
                aria-pressed={selected.includes(item)}
                onClick={() => toggle(item)}
              >
                {item} · £{price}
              </button>{" "}
              {description}
            </p>
          ))}
          <p role="status">
            Budget £10 · Total £{total} ·{" "}
            {total > 10
              ? "Over budget by £" + (total - 10)
              : "Change £" + (10 - total)}
          </p>
        </div>
      )}
      {id === "mystery" && (
        <div className="paper">
          <h3>Case notes</h3>
          <p>
            The village’s invitation vanished from a desk at noon. Who moved it?
          </p>
          {[
            "Ivy: “I heard the window open.”",
            "Hugh: “It rained all afternoon.”",
            "Ada: “I took the atlas from the desk and found a dry letter inside.”",
          ].map((item) => (
            <label className="check" key={item}>
              <input
                type="checkbox"
                checked={selected.includes(item)}
                onChange={() => toggle(item)}
              />
              {item}
            </label>
          ))}
          <p>
            {selected.length}/3 {ko ? "단서 수집" : "clues collected"}
          </p>
        </div>
      )}
      {id === "station" && (
        <div className="paper">
          <h3>Departures</h3>
          <p>Book a ticket to Millbrook for the transfer exercise.</p>
          <table>
            <thead>
              <tr>
                <th>Destination</th>
                <th>Departs</th>
                <th>Route</th>
              </tr>
            </thead>
            <tbody>
              {trains.map(([to, time, route]) => (
                <tr key={to}>
                  <td>
                    <button
                      className="quiet"
                      aria-pressed={selected[0] === to}
                      onClick={() => {
                        setSelected([to]);
                        setTicket("");
                      }}
                    >
                      {to}
                    </button>
                  </td>
                  <td>{time}</td>
                  <td>{route}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            className="button"
            disabled={!selected.length}
            onClick={() => setTicket(selected[0])}
          >
            Buy ticket
          </button>
          {ticket && (
            <p role="status">
              {ticket === "Millbrook"
                ? "Ticket issued. Allow ten extra minutes for the delay."
                : "Ticket selected for " +
                  ticket +
                  ". Choose Millbrook for this journey."}
            </p>
          )}
        </div>
      )}
      {id === "library" && (
        <div className="paper">
          <h3>The Lantern in the Lane</h3>
          <p lang="en">{story}</p>
          <Speak value={story} />
          <dl>
            <dt>
              lantern /ˈlæn.tən/ <Speak value="lantern" />
            </dt>
            <dd>등불 · a portable light</dd>
            <dt>
              ribbon /ˈrɪb.ən/ <Speak value="ribbon" />
            </dt>
            <dd>리본 · a strip of fabric</dd>
          </dl>
          <p>
            <strong>When the lantern went out</strong> is a time clause. The
            past simple verb <em>went</em> places the event in the story’s past.
          </p>
        </div>
      )}
      {(id === "lab" || id === "theatre") && (
        <form
          className="paper"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(text.trim().length >= 12);
          }}
        >
          <h3>
            {id === "lab"
              ? "Build an invention"
              : "Rehearse at the Royal Theatre"}
          </h3>
          <p>
            {id === "lab"
              ? "A sensor detects a signal. A robot follows a program. AI can classify patterns in data."
              : "Director: “The curtain rises in one minute. Are you ready?” Imagine you are nervous but willing to try."}
          </p>
          <label>
            {id === "lab" ? "Choose a village problem" : "Choose a role"}
            <select id="role" onChange={()=>setSubmitted(false)}>
              {(id === "lab"
                ? ["Dry gardens", "Busy crossroads", "Lost parcels"]
                : ["Performer", "Stage manager", "Narrator"]
              ).map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            {id === "lab"
              ? "Explain what it detects, what it does, and who benefits."
              : "Write your reply and a short introduction to the audience."}
            <textarea
              required
              minLength={12}
              placeholder={ko ? "영어로 12자 이상 적어 보세요." : "Write at least 12 characters."}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setSubmitted(false);
              }}
            />
          </label>
          <div className="actions">
            <button className="button" disabled={text.trim().length < 12}>Save rehearsal draft</button>
            {submitted && <Speak value={text} />}
          </div>
          {submitted && (
            <p role="status">
              {id === "lab"
                ? "Check your pitch: “It detects … If …, it … This helps …”"
                : "Read it aloud once slowly, then again with a confident tone."}
            </p>
          )}
        </form>
      )}
      {ready && (id !== "station" || ticket === "Millbrook") && (
        <Lesson questions={q} onComplete={complete} ko={ko} />
      )}
    </>
  );
}
