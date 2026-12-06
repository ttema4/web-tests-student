export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });
  if (!response.ok()) {
    throw new Error(`Ошибка входа: ${response.status()}`);
  }

  const auth = await response.json();
  if (!auth.token || !auth.user?.id) {
    throw new Error('Ответ авторизации не содержит token или user.id');
  }
  return auth;
}

export async function applyAuthToLocalStorage(page, auth, baseURL) {
  await page.addInitScript(({ token, user, origin }) => {
    if (location.origin !== origin) return;
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
  }, { ...auth, origin: new URL(baseURL).origin });
}
