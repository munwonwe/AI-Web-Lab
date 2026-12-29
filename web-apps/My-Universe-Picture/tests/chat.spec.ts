import { expect, test, type Page } from "@playwright/test";

const prefix = "/My-Universe-Picture/";
const origin = "https://munwonwe.github.io";
const endpoint = "https://attic-ai.munwonwe.workers.dev/chat";
const scriptUrl = "https://challenges.cloudflare.com/turnstile/v0/api.js";

// Intercept both external dependencies in this test browser only.
async function mountChat(
  page: Page,
  options: { deferReady?: boolean; failFirstLoad?: boolean } = {},
) {
  const loading = { requests: 0 };
  await page.route(origin + "/**", async (route) => {
    // Read from the local server outside Playwright's page-bound response store.
    const path = new URL(route.request().url()).pathname;
    const upstream = await fetch("http://127.0.0.1:5181" + path);
    await route.fulfill({
      status: upstream.status,
      headers: Object.fromEntries(upstream.headers),
      body: Buffer.from(await upstream.arrayBuffer()),
    });
  });
  await page.route(
    (url) => url.origin + url.pathname === scriptUrl,
    (route) => {
      loading.requests++;
      if (options.failFirstLoad && loading.requests === 1)
        return route.abort("failed");
      return route.fulfill({
        contentType: "application/javascript",
        body: `
      const script = document.currentScript;
      const params = new URL(script.src).searchParams;
      const callback = params.get("onload");
      let loaded = false;
      let mounts = 0;
      let nextToken = 0;
      let widget;
      window.turnstile = {
        ready() {
          if (script.async || script.defer) throw new Error("Remove async/defer from the Turnstile api.js script tag before using turnstile.ready().");
          throw new Error("Use the explicit onload callback");
        },
        render(host, options) {
          if (!loaded || widget) throw new Error("Widget rendered before onload or rendered twice");
          const button = document.createElement("button");
          button.dataset.mounts = String(++mounts);
          button.type = "button";
          button.textContent = "테스트 인증";
          button.dataset.action = options.action;
          button.dataset.key = options.sitekey;
          button.onclick = () => options.callback("mock-challenge-" + (++nextToken));
          host.append(button);
          const expire = () => options["expired-callback"]();
          const fail = () => options["error-callback"]("110600");
          const timeout = () => options["timeout-callback"]();
          window.addEventListener("mock-expired", expire);
          window.addEventListener("mock-challenge-error", fail);
          window.addEventListener("mock-timeout", timeout);
          widget = {button, expire, fail, timeout};
          return "test-widget";
        },
        reset(id) {
          if (id !== "test-widget") throw new Error("Unexpected widget ID");
          widget.button.dataset.resets = String(Number(widget.button.dataset.resets || 0) + 1);
        },
        remove() {
          widget.button.remove();
          window.removeEventListener("mock-expired", widget.expire);
          window.removeEventListener("mock-challenge-error", widget.fail);
          window.removeEventListener("mock-timeout", widget.timeout);
          widget = undefined;
        },
      };
      function signalLoaded() {
        if (params.get("render") !== "explicit" || !callback || typeof window[callback] !== "function") {
          throw new Error("Missing explicit onload callback");
        }
        loaded = true;
        window[callback]();
      }
      if (${!!options.deferReady}) window.addEventListener("mock-script-ready", signalLoaded, { once: true });
      else setTimeout(signalLoaded, 30);
    `,
      });
    },
  );
  await page.goto(origin + prefix + "#/chat");
  return loading;
}

test("chat at localhost is a responsive preview without production requests", async ({
  page,
}, info) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (request.url() === endpoint || request.url().startsWith(scriptUrl))
      external.push(request.url());
  });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(prefix);
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page.getByRole("navigation",{name:"주 메뉴"}).getByRole("link", { name: "Attic AI", exact:true }).click();
  await expect(page.getByRole("heading", { name: "다락방 AI" })).toBeVisible();
  await expect(page.locator(".chat-send")).toBeDisabled();
  await page.getByRole("textbox", { name: "질문" }).fill("궁금해요");
  await expect(page.getByText("4 / 1000자")).toBeVisible();
  await expect(page.getByRole("button", { name: "운영 채팅 열기" })).toBeEnabled();
  await page.evaluate(()=>{
    window.open = (url) => { document.body.dataset.previewDestination=String(url); return null; };
  });
  await page.getByRole("button", { name: "운영 채팅 열기" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-preview-destination",origin + "/AI-Web-Lab/My-Universe-Picture/#/chat");
  await expect(page.getByRole("textbox",{name:"질문"})).toHaveValue("궁금해요");
  await expect(page.getByText(/질문 전송은/)).toBeVisible();
  await expect(page.getByRole("link", { name: "운영 사이트" })).toHaveAttribute(
    "href", origin + "/AI-Web-Lab/My-Universe-Picture/#/chat",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(external).toEqual([]);
  await page.screenshot({
    path: info.outputPath("attic-ai-mobile.png"),
    fullPage: true,
  });
});

test("waits for the vendor onload signal and shares a single script across navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const loading = await mountChat(page, { deferReady: true });
  await expect.poll(() => loading.requests).toBe(1);
  await page.waitForFunction(
    () => typeof window.turnstile?.render === "function",
  );
  const verify = page.getByRole("button", { name: "테스트 인증" });
  await expect(verify).toHaveCount(0);
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "보안 인증을 불러오는 중입니다." }),
  ).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "주 메뉴" });
  await navigation.getByRole("link", { name: "다락방", exact: true }).click();
  await navigation.getByRole("link", { name: "Attic AI", exact: true }).click();
  await page.evaluate(() =>
    window.dispatchEvent(new Event("mock-script-ready")),
  );
  await expect(verify).toHaveCount(1);
  await expect(verify).toHaveAttribute("data-mounts", "1");
  await navigation.getByRole("link", { name: "다락방", exact: true }).click();
  await expect(verify).toHaveCount(0);
  await navigation.getByRole("link", { name: "Attic AI", exact: true }).click();
  await expect(verify).toHaveAttribute("data-mounts", "2");
  expect(loading.requests).toBe(1);
  expect(errors).toEqual([]);
});

test("retries a failed script without leaving a duplicate script tag", async ({
  page,
}) => {
  const loading = await mountChat(page, { failFirstLoad: true });
  await expect(page.getByRole("alert")).toContainText("SCRIPT_LOAD_FAILED");
  await page.getByRole("button", { name: "인증 다시 시도" }).click();
  await expect(page.getByRole("button", { name: "테스트 인증" })).toBeVisible();
  expect(loading.requests).toBe(2);
  await expect(page.locator('script[src^="' + scriptUrl + '"]')).toHaveCount(1);
});

test("a delayed expiry callback cannot send an old token or discard the draft", async ({ page }) => {
  const sent: string[] = [];
  await page.route(endpoint, async route => {
    sent.push(route.request().postDataJSON().turnstileToken);
    await route.fulfill({
      headers: { "access-control-allow-origin": origin },
      json: { answer: "확인했습니다." },
    });
  });
  const now = Date.now();
  await page.clock.setFixedTime(now);
  await mountChat(page);
  const verify = page.getByRole("button", { name: "테스트 인증" });
  const send = page.locator(".chat-send");
  const input = page.locator("#chat-question");
  await input.fill("인증 대기 질문");
  await send.click();
  await verify.click();
  await expect(page.locator(".chat-feedback")).toBeEmpty();
  await page.clock.setFixedTime(now + 301_000);
  await send.click();
  await expect(verify).toHaveAttribute("data-resets", "1");
  await expect(input).toHaveValue("인증 대기 질문");
  expect(sent).toEqual([]);
  await verify.click();
  await send.click();
  await expect(input).toHaveValue("");
  expect(sent).toEqual(["mock-challenge-2"]);
});

test("sends only the current question with a new challenge and stores, copies and deletes answers", async ({
  page,
  context,
}, info) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin,
  });
  const sent: unknown[] = [];
  let finish: () => void = () => {};
  const inFlight = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route(endpoint, async (route) => {
    sent.push(route.request().postDataJSON());
    if (sent.length === 1) await inFlight;
    await route.fulfill({
      headers: { "access-control-allow-origin": origin },
      json: {
        answer:
          "**답변입니다.**\n\n```text\n샘플 코드\n```\n\n<aside>숨긴 HTML</aside>\n\n[차단 링크](data:text/plain,example)",
      },
    });
  });
  await mountChat(page);
  const verify = page.getByRole("button", { name: "테스트 인증" });
  const send = page.locator(".chat-send");
  const input = page.getByRole("textbox", { name: "질문" });
  await expect(verify).toHaveAttribute("data-action", "attic_chat");
  await expect(verify).toHaveAttribute("data-key", /^0x4/);
  await input.fill("첫 질문");
  await expect(send).toHaveText("보안 인증 확인");
  await send.click();
  await expect(page.getByText(/아래 보안 인증을 완료하면/)).toBeVisible();
  expect(sent).toHaveLength(0);
  await verify.click();
  await expect(send).toHaveText("전송");
  await send.click();
  await expect(page.getByText("답변을 만드는 중")).toBeVisible();
  await expect(send).toBeDisabled();
  await input.press("Enter");
  expect(sent).toHaveLength(1);
  finish();
  await expect(page.locator("pre code")).toHaveText("샘플 코드\n");
  await expect(page.getByText("숨긴 HTML")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "차단 링크" })).toHaveCount(0);
  await expect(verify).toHaveAttribute("data-resets", "1");
  await page.getByRole("button", { name: "답변 복사" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "답변을 복사했습니다." }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "샘플 코드",
  );

  await input.fill("다음 질문");
  await expect(send).toHaveText("보안 인증 확인");
  await verify.click();
  await input.press("Enter");
  await expect(
    page.getByRole("article", { name: "Attic AI 답변" }),
  ).toHaveCount(2);
  expect(sent).toEqual([
    { message: "첫 질문", turnstileToken: "mock-challenge-1" },
    { message: "다음 질문", turnstileToken: "mock-challenge-2" },
  ]);
  await page.reload();
  await expect(
    page.getByRole("article", { name: "Attic AI 답변" }),
  ).toHaveCount(2);
  await page.screenshot({
    path: info.outputPath("attic-ai-desktop.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "새 대화", exact: true }).click();
  await expect(
    page.getByRole("article", { name: "Attic AI 답변" }),
  ).toHaveCount(0);
  await page
    .getByRole("combobox", { name: "저장된 대화" })
    .selectOption({ label: "첫 질문" });
  await expect(
    page.getByRole("article", { name: "Attic AI 답변" }),
  ).toHaveCount(2);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "기록 삭제" }).click();
  await page.reload();
  await expect(
    page.getByRole("article", { name: "Attic AI 답변" }),
  ).toHaveCount(0);
});

test("explicit context and response style are sent within the existing API contract",async({page})=>{
  const sent:{message:string;turnstileToken:string}[]=[];
  await page.route(endpoint,async route=>{
    sent.push(route.request().postDataJSON());
    await route.fulfill({headers:{"access-control-allow-origin":origin},json:{answer:"테스트 응답: 온도 센서의 동작 원리"}});
  });
  await mountChat(page);
  const input=page.getByRole("textbox",{name:"질문"});
  const verify=page.getByRole("button",{name:"테스트 인증"});
  const send=page.locator(".chat-send");
  await input.fill("온도 센서가 무엇인가요?");
  await verify.click();
  await send.click();
  await expect(page.getByRole("article",{name:"Attic AI 답변"})).toHaveCount(1);
  await page.getByText("대화 설정",{exact:true}).click();
  await page.getByLabel("최근 대화도 함께 보내기 (선택)").check();
  await page.getByLabel("답변 방식").selectOption("learning");
  await input.fill("그 원리를 더 알려주세요.");
  await verify.click();
  await send.click();
  await expect(page.getByRole("article",{name:"Attic AI 답변"})).toHaveCount(2);
  expect(sent[0].message).toBe("온도 센서가 무엇인가요?");
  expect(sent[1].message).toContain("온도 센서가 무엇인가요?");
  expect(sent[1].message).toContain("그 원리를 더 알려주세요.");
  expect(sent[1].message).toContain("응답 방식");
  expect(sent[1].message.length).toBeLessThanOrEqual(1000);
  expect(sent[1].turnstileToken).not.toBe(sent[0].turnstileToken);
});

test("mobile tap, keyboard composition and network recovery use a fresh verification",async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();
  try {
    const sent:{message:string;turnstileToken:string}[]=[];
    await page.route(endpoint,async route=>{
      sent.push(route.request().postDataJSON());
      if(sent.length===1)return route.abort("failed");
      await route.fulfill({headers:{"access-control-allow-origin":origin},json:{answer:"복구 테스트 응답"}});
    });
    await mountChat(page);
    const input=page.getByRole("textbox",{name:"질문"});
    const send=page.locator(".chat-send");
    const verify=page.getByRole("button",{name:"테스트 인증"});
    await expect(send).toBeDisabled();
    await input.fill("모바일 질문");
    await input.press("Shift+Enter");
    await expect(input).toHaveValue("모바일 질문\n");
    await input.dispatchEvent("keydown",{key:"Enter",isComposing:true,keyCode:229});
    expect(sent).toHaveLength(0);
    await send.tap();
    await expect(page.getByText(/아래 보안 인증을 완료하면/)).toBeVisible();
    expect(sent).toHaveLength(0);
    await verify.tap();
    await send.tap();
    await expect(page.getByRole("alert")).toContainText("서버에 연결할 수 없습니다");
    await expect(input).toHaveValue("모바일 질문\n");
    await verify.tap();
    await expect(send).toHaveText("다시 전송");
    await send.tap();
    await expect(page.getByRole("article",{name:"Attic AI 답변"})).toContainText("복구 테스트 응답");
    expect(sent).toEqual([
      {message:"모바일 질문",turnstileToken:"mock-challenge-1"},
      {message:"모바일 질문",turnstileToken:"mock-challenge-2"},
    ]);
    await expect(send).toBeDisabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  } finally { await context.close(); }
});

test("handles expired verification and each API failure without losing the question", async ({
  page,
}) => {
  const responses = [400, 403, 429, 502, 0, 200];
  const tokens: string[] = [];
  await page.route(endpoint, async (route) => {
    const status = responses.shift();
    tokens.push(route.request().postDataJSON().turnstileToken);
    if (!status) return route.abort("failed");
    await route.fulfill({
      status,
      headers: { "access-control-allow-origin": origin },
      json: {},
    });
  });
  await mountChat(page);
  const verify = page.getByRole("button", { name: "테스트 인증" });
  const send = page.locator(".chat-send");
  const input = page.getByRole("textbox", { name: "질문" });
  await input.fill("다시 보낼 질문");
  await expect(verify).toBeVisible();
  await page.evaluate(() =>
    window.dispatchEvent(new Event("mock-challenge-error")),
  );
  await expect(page.getByRole("alert")).toContainText("오류 코드: 110600");
  await page.getByRole("button", { name: "인증 다시 시도" }).click();
  await verify.click();
  await page.evaluate(() => window.dispatchEvent(new Event("mock-expired")));
  await expect(send).toHaveText("인증 다시 시작");
  await expect(page.getByRole("alert")).toContainText("인증이 만료");
  await page.getByRole("button", { name: "인증 다시 시도" }).click();
  await verify.click();
  await page.evaluate(() => window.dispatchEvent(new Event("mock-timeout")));
  await expect(send).toHaveText("인증 다시 시작");
  await expect(page.getByRole("alert")).toContainText("인증 시간이 초과");
  await page.getByRole("button", { name: "인증 다시 시도" }).click();
  for (const message of [
    "질문을 처리할 수 없습니다",
    "보안 인증이 거부",
    "요청이 너무 많습니다",
    "AI 서버가 답변하지 못했습니다",
    "서버에 연결할 수 없습니다",
    "응답 형식이 올바르지 않습니다",
  ]) {
    await verify.click();
    await send.click();
    await expect(page.getByRole("alert")).toContainText(message);
    await expect(input).toHaveValue("다시 보낼 질문");
    await expect(send).toHaveText("보안 인증 확인");
  }
  expect(new Set(tokens).size).toBe(6);
  expect(tokens).not.toContain("mock-challenge-1");
});
