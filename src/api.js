const prefix = '/api/v1';
let token = null;
let refreshRequest;

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, authorized = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authorized && token) headers.Authorization = `Bearer ${token}`;
  if (path === '/auth/refresh' || path === '/auth/logout') headers['X-ZonaLibros'] = 'web';
  const response = await fetch(prefix + path, {
    method, headers, credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new ApiError(response.status, problem.detail || problem.message || `La API respondió ${response.status}.`);
  }
  return response.status === 204 ? null : response.json();
}

function acceptSession(session) {
  token = session.accessToken;
  return { ...session.user, role: session.user.role.toLowerCase() };
}

export const auth = {
  async login(body) { return acceptSession(await request('/auth/login', { method: 'POST', body })); },
  async register(body) { return acceptSession(await request('/auth/register', { method: 'POST', body })); },
  restore() {
    refreshRequest ??= request('/auth/refresh', { method: 'POST' }).then(acceptSession).finally(() => { refreshRequest = null; });
    return refreshRequest;
  },
  async logout() {
    if (refreshRequest) await refreshRequest.catch(() => {});
    await request('/auth/logout', { method: 'POST' });
    token = null;
  }
};

export const publicApi = request;

export async function privateApi(path, options = {}) {
  try {
    return await request(path, { ...options, authorized: true });
  } catch (error) {
    if (error.status !== 401) throw error;
    try {
      await auth.restore();
    } catch (refreshError) {
      if (refreshError.status === 401) {
        token = null;
        window.dispatchEvent(new Event('zonalibros:logout'));
      }
      throw refreshError;
    }
    return request(path, { ...options, authorized: true });
  }
}
