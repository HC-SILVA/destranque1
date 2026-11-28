import { randomInt, randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

function cpfValido(): string {
  const base = String(randomInt(100_000_000, 1_000_000_000));
  const digits = base.split("").map(Number);
  let sum = digits.reduce((total, digit, index) => total + digit * (10 - index), 0);
  let first = (sum * 10) % 11;
  if (first === 10) first = 0;
  digits.push(first);
  sum = digits.reduce((total, digit, index) => total + digit * (11 - index), 0);
  let second = (sum * 10) % 11;
  if (second === 10) second = 0;
  return `${base}${first}${second}`;
}

async function submitAndAcceptAlert(
  page: Page,
  submit: () => Promise<void>,
  expectedMessage: string,
): Promise<void> {
  const dialogPromise = page.waitForEvent("dialog");
  const submitPromise = submit();
  const dialog = await dialogPromise;
  const message = dialog.message();
  const type = dialog.type();
  await dialog.accept();
  await submitPromise;
  expect(type).toBe("alert");
  expect(message).toContain(expectedMessage);
}

async function cleanupTestData(
  page: Page,
  email: string,
  password: string,
  token: string | null,
  userId: number | null,
  postId: number | null,
  commentId: number | null,
): Promise<void> {
  if (page.isClosed()) return;
  await page.goto("/");
  const result = await page.evaluate(async (data) => {
    let authToken = data.token;
    let resolvedUserId = data.userId;
    let loginStatus = 200;

    if (!authToken || resolvedUserId === null) {
      const login = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, password: data.password }),
      });
      loginStatus = login.status;
      if (login.status === 404) return { loginStatus, deleteStatuses: [] };
      if (!login.ok) return { loginStatus, deleteStatuses: [] };
      const body = await login.json();
      authToken = body.token;
      resolvedUserId = body.user.id;
    }

    const deleteStatuses: number[] = [];
    for (const [path, id] of [
      ["/api/comments", data.commentId],
      ["/api/posts", data.postId],
      ["/api/users", resolvedUserId],
    ] as const) {
      if (id === null) continue;
      const response = await fetch(`${path}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      deleteStatuses.push(response.status);
    }
    return { loginStatus, deleteStatuses };
  }, { email, password, token, userId, postId, commentId });

  expect([200, 404]).toContain(result.loginStatus);
  for (const status of result.deleteStatuses) {
    expect([200, 204, 404]).toContain(status);
  }
}

test("visitante registra-se, autentica e conclui CRUD de avaliações e comentários", async ({ page }) => {
  test.setTimeout(120_000);

  const runId = randomUUID();
  const email = `browser-e2e-${runId}@example.com`;
  const password = "E2eBrowser2026!";
  const cpf = cpfValido();
  const reviewTitle = `Avaliação E2E ${runId}`;
  const editedReviewTitle = `${reviewTitle} editada`;
  const commentContent = `Comentário E2E ${runId}`;
  const editedCommentContent = `${commentContent} editado`;
  let token: string | null = null;
  let userId: number | null = null;
  let postId: number | null = null;
  let commentId: number | null = null;

  try {
    await page.goto("/courses");
    await expect(page.getByRole("heading", { name: "Explore cursos" })).toBeVisible();
    await expect(page.getByText("Fundamentos do Desenvolvimento Web", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Ver curso" }).first().click();
    await expect(page.getByRole("heading", { name: "Fundamentos do Desenvolvimento Web" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Entre para se matricular" })).toBeVisible();

    await page.goto("/posts");
    await expect(page.getByRole("heading", { name: "Avaliações da plataforma" })).toBeVisible();
    await expect(page.getByText("Avaliação de demonstração", { exact: true })).toBeVisible();
    await page.goto("/comments");
    await expect(page.getByRole("heading", { name: "Respostas às avaliações" })).toBeVisible();

    await page.goto("/register");
    await page.getByLabel("Nome").fill("Usuário de teste E2E");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("textbox", { name: "Senha", exact: true }).fill(password);
    await page.getByRole("textbox", { name: "Confirmar senha", exact: true }).fill(password);
    await page.getByLabel("CPF").fill(cpf);
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Registrar" }).click(),
      "Cadastro realizado com sucesso!",
    );
    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/register");
    await page.getByLabel("Nome").fill("Cadastro duplicado");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("textbox", { name: "Senha", exact: true }).fill(password);
    await page.getByRole("textbox", { name: "Confirmar senha", exact: true }).fill(password);
    await page.getByLabel("CPF").fill(cpfValido());
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Registrar" }).click(),
      "Email já cadastrado",
    );

    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("textbox", { name: "Senha", exact: true }).fill("SenhaErrada2026!");
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Entrar" }).click(),
      "Senha incorreta",
    );

    await page.getByRole("textbox", { name: "Senha", exact: true }).fill(password);
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Entrar" }).click(),
      "Login realizado com sucesso!",
    );
    await expect(page).toHaveURL(/\/posts$/);
    token = await page.evaluate(() => localStorage.getItem("token"));
    const storedUserId = await page.evaluate(() => localStorage.getItem("userId"));
    userId = storedUserId ? Number(storedUserId) : null;

    await page.goto("/posts/new");
    await page.getByLabel("Título da avaliação").fill(reviewTitle);
    await page.getByLabel("Conteúdo da avaliação").fill("Avaliação criada pelo teste automatizado de navegador.");
    const postResponsePromise = page.waitForResponse(
      (response) => response.url().endsWith("/api/posts") && response.request().method() === "POST",
    );
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Publicar avaliação" }).click(),
      "Avaliação criada com sucesso!",
    );
    const postResponse = await postResponsePromise;
    expect(postResponse.status()).toBe(201);
    postId = (await postResponse.json()).id;
    await expect(page.getByText(reviewTitle, { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Editar", exact: true }).click();
    await expect(page).toHaveURL(/\/posts\/\d+\/edit$/);
    await page.locator("form input").first().fill(editedReviewTitle);
    await page.locator("form textarea").first().fill("Conteúdo atualizado pelo teste automatizado de navegador.");
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Salvar alterações" }).click(),
      "Avaliação atualizada!",
    );
    await expect(page.getByText(editedReviewTitle, { exact: true })).toBeVisible();

    const newCommentLink = page.locator('a[href^="/comments/new/"]').first();
    await expect(newCommentLink).toHaveAttribute("href", /\/comments\/new\/\d+$/);
    await newCommentLink.click();
    await page.locator('textarea[placeholder="Escreva seu comentário..."]').fill(commentContent);
    const commentResponsePromise = page.waitForResponse(
      (response) => response.url().endsWith("/api/comments") && response.request().method() === "POST",
    );
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Enviar" }).click(),
      "Comentário criado!",
    );
    const commentResponse = await commentResponsePromise;
    expect(commentResponse.status()).toBe(201);
    commentId = (await commentResponse.json()).id;
    await expect(page.getByText(commentContent, { exact: true })).toBeVisible();

    const commentCardBeforeEdit = page.getByText(commentContent, { exact: true }).locator("xpath=../..");
    await commentCardBeforeEdit.getByRole("link", { name: "Editar", exact: true }).click();
    await expect(page).toHaveURL(/\/comments\/\d+\/edit$/);
    await page.locator("form textarea").fill(editedCommentContent);
    await submitAndAcceptAlert(
      page,
      () => page.getByRole("button", { name: "Salvar alterações" }).click(),
      "Comentário atualizado!",
    );
    await page.goto("/comments");
    await expect(page.getByText(editedCommentContent, { exact: true })).toBeVisible();

    const commentCard = page.getByText(editedCommentContent, { exact: true }).locator("xpath=../..");
    const commentDialogs: string[] = [];
    const acceptCommentDialogs = async (dialog: import("@playwright/test").Dialog) => {
      commentDialogs.push(`${dialog.type()}:${dialog.message()}`);
      await dialog.accept();
    };
    page.on("dialog", acceptCommentDialogs);
    const deleteCommentResponse = page.waitForResponse(
      (response) => response.url().endsWith(`/api/comments/${commentId}`) && response.request().method() === "DELETE",
    );
    await commentCard.getByRole("button", { name: "Excluir" }).click();
    await expect.poll(() => commentDialogs.length).toBe(2);
    page.off("dialog", acceptCommentDialogs);
    expect(commentDialogs[0]).toContain("confirm:Deseja realmente excluir este comentário?");
    expect(commentDialogs[1]).toContain("alert:Comentário excluído!");
    expect((await deleteCommentResponse).status()).toBe(200);
    await expect(page.getByText(editedCommentContent, { exact: true })).toHaveCount(0);

    await page.goto("/posts");
    const reviewCard = page.getByText(editedReviewTitle, { exact: true }).locator("xpath=../..");
    const reviewDialogs: string[] = [];
    const acceptReviewDialogs = async (dialog: import("@playwright/test").Dialog) => {
      reviewDialogs.push(`${dialog.type()}:${dialog.message()}`);
      await dialog.accept();
    };
    page.on("dialog", acceptReviewDialogs);
    const deletePostResponse = page.waitForResponse(
      (response) => response.url().endsWith(`/api/posts/${postId}`) && response.request().method() === "DELETE",
    );
    await reviewCard.getByRole("button", { name: "Excluir" }).click();
    await expect.poll(() => reviewDialogs.length).toBe(2);
    page.off("dialog", acceptReviewDialogs);
    expect(reviewDialogs[0]).toContain("confirm:Deseja realmente excluir este post?");
    expect(reviewDialogs[1]).toContain("alert:Post excluído com sucesso!");
    expect((await deletePostResponse).status()).toBe(200);
    await expect(page.getByText(editedReviewTitle, { exact: true })).toHaveCount(0);

    await page.goto("/profile");
    const deleteAccountDialog = page.waitForEvent("dialog");
    const deleteAccountClick = page.getByRole("button", { name: "Excluir minha conta" }).click();
    const accountDialog = await deleteAccountDialog;
    expect(accountDialog.type()).toBe("confirm");
    expect(accountDialog.message()).toBe("Deseja excluir sua conta?");
    await accountDialog.accept();
    await deleteAccountClick;
    await expect(page).toHaveURL(/\/login$/);
  } finally {
    await cleanupTestData(page, email, password, token, userId, postId, commentId);
  }
});
