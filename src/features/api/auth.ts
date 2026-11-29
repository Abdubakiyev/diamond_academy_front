import apiClient from './client';
import { tokenStore } from '../../lib/token';
import type { AuthResponse, MeUser, RegisterDto } from '../types/auth';

/** Kirish yoki ro'yxatdan o'tish (backend bitta endpoint). Tokenlar va rol saqlanadi. */
export const register = async (data: RegisterDto): Promise<AuthResponse> => {
  const res = await apiClient.post<AuthResponse>('/auth/register', data);
  tokenStore.set(res.data.accessToken, res.data.refreshToken);
  // rol javobning user ichida yoki tepa darajasida kelishi mumkin
  tokenStore.setUser({ ...res.data.user, role: res.data.user?.role ?? res.data.role });
  return res.data;
};

/** Profil har yangilanganda rol ham qayta yoziladi (eski sessiyalar ham to'g'rilanadi) */
export const getProfile = async (): Promise<MeUser> => {
  const res = await apiClient.get<MeUser>('/user/me');
  tokenStore.setUser(res.data);
  return res.data;
};

export const setAuthToken = (token: string | null) => {
  if (token) tokenStore.set(token);
  else tokenStore.clear();
};

export default apiClient;
