const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'; // it is use to allow communicate frontend to the backend from .env
const TOKEN_STORAGE_KEY = 'sakura_auth_token';


export function getAuthToken() { // it is used in localstorage
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

// Save in localStorage
export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage errors
  }
}

// Remove from localStorage
export function clearAuthToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
async function request(method, endpoint, body) { // it the main to handle the reqest to send to backend
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
  };

  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method: method,
    headers: headers,
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, options); // used to fetch
  } catch {
    const networkError = new Error(
      'Unable to connect to the server. Please make sure the backend is running on port 5000.'
    );
    networkError.isNetworkError = true;
    throw networkError;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) { // used to handle the error
    const message =
      (data && data.message) || `Request failed with status ${response.status}`;
    const httpError = new Error(message);
    httpError.status = response.status;
    httpError.data = data;
    throw httpError;
  }

  return data;
}

export function apiGet(endpoint) { // used to get information
  return request('GET', endpoint);
}

export function apiPost(endpoint, body) { // send new info 
  return request('POST', endpoint, body);
}

export function apiPut(endpoint, body) { // update the info
  return request('PUT', endpoint, body);
}

export function apiDelete(endpoint) { // delete the info
  return request('DELETE', endpoint);
}

export default API_BASE_URL;
