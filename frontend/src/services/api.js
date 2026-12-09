const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export const TOKEN_KEYS = {
  PATIENT: 'qy7a_patient_token',
  PATIENT_USER: 'qy7a_patient_user',
  ADMIN: 'qy7a_admin_token',
  ADMIN_USER: 'qy7a_admin_user'
};

export function getStoredToken(role = 'PATIENT') {
  try {
    return localStorage.getItem(role === 'ADMIN' ? TOKEN_KEYS.ADMIN : TOKEN_KEYS.PATIENT) || '';
  } catch {
    return '';
  }
}

export function getStoredUser(role = 'PATIENT') {
  try {
    const raw = localStorage.getItem(role === 'ADMIN' ? TOKEN_KEYS.ADMIN_USER : TOKEN_KEYS.PATIENT_USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(role, token, user) {
  try {
    const tokenKey = role === 'ADMIN' ? TOKEN_KEYS.ADMIN : TOKEN_KEYS.PATIENT;
    const userKey = role === 'ADMIN' ? TOKEN_KEYS.ADMIN_USER : TOKEN_KEYS.PATIENT_USER;
    if (token && user) {
      localStorage.setItem(tokenKey, token);
      localStorage.setItem(userKey, JSON.stringify(user));
    } else {
      localStorage.removeItem(tokenKey);
      localStorage.removeItem(userKey);
    }
    window.dispatchEvent(new Event('qy7a-auth-change'));
  } catch (err) {
    console.error(err);
  }
}

export async function apiRequest(path, { method = 'GET', body, token, role = 'PATIENT' } = {}) {
  const authToken = token !== undefined ? token : getStoredToken(role);
  const headers = {
    'Content-Type': 'application/json',
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
  };

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });

    const json = await response.json().catch(() => ({}));
    return {
      ok: response.ok && json.success !== false,
      status: response.status,
      data: json.data ?? null,
      meta: json.meta ?? null,
      message: json.message || (response.ok ? 'Thành công' : 'Yêu cầu thất bại'),
      errors: json.errors || null,
      networkError: false
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      message: 'Không thể kết nối máy chủ Backend API',
      networkError: true
    };
  }
}

export async function apiUploadFile(path, formData, { role = 'ADMIN', token } = {}) {
  const authToken = token !== undefined ? token : getStoredToken(role);
  const headers = {
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
  };

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers,
      body: formData
    });

    const json = await response.json().catch(() => ({}));
    return {
      ok: response.ok && json.success !== false,
      status: response.status,
      data: json.data ?? null,
      message: json.message || (response.ok ? 'Tải lên thành công' : 'Tải lên thất bại'),
      networkError: false
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      message: 'Không thể kết nối máy chủ Backend API',
      networkError: true
    };
  }
}

export const STATUS_LABELS = {
  PENDING: 'Chờ duyệt',
  CONFIRMED: 'Đã xác nhận',
  CHECKED_IN: 'Đã check-in',
  IN_PROGRESS: 'Đang khám',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy'
};

export const DUTY_LABELS = {
  ON_DUTY: 'Đang trực khám',
  CONSULTING: 'Đang hội chẩn',
  SURGERY: 'Ca phẫu thuật',
  EMERGENCY_247: 'Trực cấp cứu 24/7',
  OFF_DUTY: 'Nghỉ trực'
};
