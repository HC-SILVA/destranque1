const assert = require("node:assert/strict");
const { randomInt, randomUUID } = require("node:crypto");
const { after, before, test } = require("node:test");
const { spawn } = require("node:child_process");

const port = 4100;
const baseUrl = `http://127.0.0.1:${port}`;
let server;

function cpfValido() {
  const base = String(randomInt(100000000, 1000000000));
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

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { "content-type": "application/json", ...(options.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  return { response, body };
}

before(async () => {
  server = spawn(process.execPath, ["dist/index.js"], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port), JWT_SECRET: process.env.JWT_SECRET || "integration-test-secret" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
      throw new Error(`Verificação do backend retornou HTTP ${response.status}`);
    } catch {
      if (server.exitCode !== null) {
        throw new Error(`Servidor encerrou antes dos testes (código ${server.exitCode})`);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  server.kill();
  throw new Error("Servidor não iniciou para os testes");
});

after(() => server?.kill());

test("permite consultas públicas e rejeita ações protegidas sem autenticação", async () => {
  let result = await request("/posts");
  assert.equal(result.response.status, 200);
  assert.ok(Array.isArray(result.body));

  result = await request("/courses");
  assert.equal(result.response.status, 200);
  assert.ok(Array.isArray(result.body));

  result = await request("/comments");
  assert.equal(result.response.status, 200);
  assert.ok(Array.isArray(result.body));

  result = await request("/posts", { method: "POST", body: JSON.stringify({ title: "Teste", content: "Teste" }) });
  assert.equal(result.response.status, 401);

  result = await request("/courses/1/enrollment");
  assert.equal(result.response.status, 401);

  result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "email-invalido", password: "Senha123" })
  });
  assert.equal(result.response.status, 400);

  result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Teste", email: "teste@example.com", password: "fraca", cpf: "123" })
  });
  assert.equal(result.response.status, 400);
});

test("rejeita token inválido em recursos protegidos", async () => {
  const result = await request("/courses/1/enrollment", {
    headers: { authorization: "Bearer token-invalido" }
  });
  assert.equal(result.response.status, 401);
});

test("executa autenticação, cadastro e CRUD completo de posts e comentários", async () => {
  const email = `teste.${randomUUID()}@example.com`;
  const password = "Teste1234!";
  const cpf = cpfValido();
  const formattedCpf = cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");

  let result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Inválido", email, password: "123", cpf: "11111111111" })
  });
  assert.equal(result.response.status, 400);

  result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Usuário de teste", email: email.toUpperCase(), password, cpf: formattedCpf })
  });
  assert.equal(result.response.status, 201);
  const userId = result.body.user.id;

  result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Duplicado", email, password, cpf: cpfValido() })
  });
  assert.equal(result.response.status, 400);

  result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "CPF duplicado", email: `cpf.${randomUUID()}@example.com`, password, cpf })
  });
  assert.equal(result.response.status, 400);

  result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "SenhaErrada123" })
  });
  assert.equal(result.response.status, 401);

  result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "inexistente@example.com", password })
  });
  assert.equal(result.response.status, 404);

  result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.toLowerCase(), password })
  });
  assert.equal(result.response.status, 200);
  const headers = { authorization: `Bearer ${result.body.token}` };

  const secondEmail = `outro.${randomUUID()}@example.com`;
  result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Outro usuário", email: secondEmail, password, cpf: cpfValido() })
  });
  assert.equal(result.response.status, 201);
  const secondUserId = result.body.user.id;
  result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: secondEmail, password })
  });
  assert.equal(result.response.status, 200);
  const secondHeaders = { authorization: `Bearer ${result.body.token}` };

  result = await request("/users/me", { headers });
  assert.equal(result.response.status, 200);
  assert.equal(result.body.email, email);

  result = await request("/posts?page=1", { headers });
  assert.equal(result.response.status, 200);
  assert.ok(Array.isArray(result.body));

  result = await request("/posts", {
    method: "POST",
    headers,
    body: JSON.stringify({ title: "", content: "Conteúdo inválido" })
  });
  assert.equal(result.response.status, 400);

  result = await request("/posts", {
    method: "POST",
    headers,
    body: JSON.stringify({ title: "Post de teste", content: "Conteúdo de teste" })
  });
  assert.equal(result.response.status, 201);
  const postId = result.body.id;

  result = await request(`/posts/${postId}`, { headers });
  assert.equal(result.response.status, 200);
  assert.equal(result.body.title, "Post de teste");
  result = await request("/posts?page=1", { headers });
  assert.equal(result.response.status, 200);
  assert.ok(result.body.some((post) => post.id === postId));
  assert.equal(result.body.find((post) => post.id === postId).author.cpf, undefined);

  result = await request("/posts?page=1");
  assert.equal(result.response.status, 200);
  const publicPost = result.body.find((post) => post.id === postId);
  assert.ok(publicPost);
  assert.equal(publicPost.author.name, "Usuário de teste");
  assert.equal(publicPost.author.cpf, undefined);
  assert.equal(publicPost.author.password, undefined);
  result = await request(`/posts/${postId}`);
  assert.equal(result.response.status, 200);
  assert.equal(result.body.author.name, "Usuário de teste");
  assert.equal(result.body.author.cpf, undefined);
  assert.equal(result.body.author.password, undefined);

  result = await request(`/posts/${postId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ title: "", content: "Conteúdo inválido" })
  });
  assert.equal(result.response.status, 400);
  result = await request(`/posts/${postId}`, {
    method: "PUT",
    headers: secondHeaders,
    body: JSON.stringify({ title: "Não autorizado", content: "Não autorizado" })
  });
  assert.equal(result.response.status, 403);
  result = await request(`/posts/${postId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ title: "Post editado", content: "Conteúdo editado" })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.body.title, "Post editado");
  result = await request(`/posts/${postId}`, { method: "DELETE", headers: secondHeaders });
  assert.equal(result.response.status, 403);

  result = await request("/comments", {
    method: "POST",
    headers,
    body: JSON.stringify({ postId, content: "Comentário de teste" })
  });
  assert.equal(result.response.status, 201);
  const commentId = result.body.id;

  result = await request(`/comments?postId=${postId}`, { headers });
  assert.equal(result.response.status, 200);
  assert.ok(result.body.some((comment) => comment.id === commentId));
  result = await request(`/comments?postId=${postId}`);
  assert.equal(result.response.status, 200);
  const publicComment = result.body.find((comment) => comment.id === commentId);
  assert.ok(publicComment);
  assert.equal(publicComment.user.name, "Usuário de teste");
  assert.equal(publicComment.user.cpf, undefined);
  assert.equal(publicComment.user.password, undefined);
  result = await request(`/comments/${commentId}`);
  assert.equal(result.response.status, 200);
  assert.equal(result.body.user.name, "Usuário de teste");
  assert.equal(result.body.user.cpf, undefined);
  assert.equal(result.body.user.password, undefined);
  result = await request(`/comments/${commentId}`, { headers });
  assert.equal(result.response.status, 200);
  assert.equal(result.body.content, "Comentário de teste");

  result = await request("/comments", {
    method: "POST",
    headers,
    body: JSON.stringify({ postId: 999999, content: "Post inexistente" })
  });
  assert.equal(result.response.status, 404);
  result = await request("/comments", {
    method: "POST",
    headers,
    body: JSON.stringify({ postId, content: " " })
  });
  assert.equal(result.response.status, 400);

  result = await request(`/comments/${commentId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ content: "Comentário editado" })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.body.content, "Comentário editado");
  result = await request(`/comments/${commentId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ content: " " })
  });
  assert.equal(result.response.status, 400);
  result = await request(`/comments/${commentId}`, {
    method: "PUT",
    headers: secondHeaders,
    body: JSON.stringify({ content: "Edição não autorizada" })
  });
  assert.equal(result.response.status, 403);
  result = await request(`/comments/${commentId}`, { method: "DELETE", headers: secondHeaders });
  assert.equal(result.response.status, 403);

  result = await request(`/comments/${commentId}`, { method: "DELETE", headers });
  assert.equal(result.response.status, 200);
  result = await request(`/comments/${commentId}`, { headers });
  assert.equal(result.response.status, 404);
  result = await request(`/posts/${postId}`, { method: "DELETE", headers });
  assert.equal(result.response.status, 200);
  result = await request(`/posts/${postId}`, { headers });
  assert.equal(result.response.status, 404);

  result = await request(`/users/${userId}`, { method: "DELETE", headers });
  assert.equal(result.response.status, 200);
  result = await request(`/users/${secondUserId}`, { method: "DELETE", headers: secondHeaders });
  assert.equal(result.response.status, 200);
});
