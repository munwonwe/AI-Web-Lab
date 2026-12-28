import { expect, test } from "@playwright/test";

const base = "/My-Universe-Picture/";

test("shares the public screens and supports administrator draft, publish and delete", async ({
  page,
}) => {
  await page.setViewportSize({ width: 380, height: 800 });
  await page.goto(base + "#/board/welcome");
  await expect(
    page.getByRole("heading", { name: "다락방을 열었습니다" }),
  ).toBeVisible();
  await page.goto(base + "#/board/gallery");
  await expect(
    page.getByRole("heading", { name: "사진 갤러리" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "관리자" }).click();
  await page.getByLabel("관리자 아이디").fill("browser-owner");
  await page.getByLabel("비밀번호").fill("browser test fixture only");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  const editor = page
    .getByRole("heading", { name: "게시글 관리" })
    .locator("..");
  await editor.getByLabel("글 제목").fill("브라우저 통합 기록");
  await editor
    .getByRole("combobox", { name: "카테고리", exact: true })
    .selectOption({ index: 1 });
  await editor.getByLabel("본문 (Markdown)").fill("본문 테스트");
  await editor.getByRole("button", { name: "게시글 저장" }).click();
  await expect(
    editor.getByRole("button", { name: "브라우저 통합 기록 · 초안" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page.getByRole("link", { name: "게시판", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "브라우저 통합 기록" }),
  ).toHaveCount(0);

  await page.getByRole("link", { name: "관리자" }).click();
  await editor
    .getByRole("button", { name: "브라우저 통합 기록 · 초안" })
    .click();
  await editor
    .getByRole("combobox", { name: "공개 상태" })
    .selectOption("public");
  await editor.getByRole("button", { name: "게시글 저장" }).click();
  await expect(
    editor.getByRole("button", { name: "브라우저 통합 기록 · 공개" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page.getByRole("link", { name: "게시판", exact: true }).click();
  await page.getByRole("link", { name: "브라우저 통합 기록" }).click();
  await expect(
    page.getByRole("heading", { name: "브라우저 통합 기록" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "관리자" }).click();
  await editor
    .getByRole("button", { name: "브라우저 통합 기록 · 공개" })
    .click();
  page.once("dialog", (dialog) => dialog.accept());
  await editor.getByRole("button", { name: "게시글 삭제" }).click();
  await expect(
    editor.getByRole("button", { name: "브라우저 통합 기록 · 공개" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "로그아웃", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "로그인", exact: true }),
  ).toBeVisible();
  expect((await page.request.get(base + "api/admin/posts")).status()).toBe(401);
});
