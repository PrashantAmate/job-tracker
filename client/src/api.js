async function request(url, method, body) {
  const token = sessionStorage.getItem('token');
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.error || 'Cannot reach the server'), { status: res.status });
  }
  return data;
}

export const api = (path = '', method = 'GET', body) =>
  request(`/api/applications${path}`, method, body);

export async function signIn(mode, credentials) {
  const { token } = await request(`/api/auth/${mode}`, 'POST', credentials);
  sessionStorage.setItem('token', token);
}

export const signOut = () => sessionStorage.removeItem('token');
