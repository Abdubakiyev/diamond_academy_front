const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const ROLE_KEY = 'user_role';
const USER_KEY = 'user'; // Header shu kalitdan {name, role} o'qiydi
// Eski kodda ishlatilgan kalitlar (o'qish uchun, yo'qotmaslik maqsadida)
const LEGACY_ACCESS_KEY = 'accessToken';
const LEGACY_REFRESH_KEY = 'refreshToken';
/** Bosh sahifa va Header shu hodisani eshitib, tugmalarni darhol yangilaydi */
const USER_CHANGE_EVENT = 'user-change';

const isBrowser = () => typeof window !== 'undefined';

const read = (key: string): string | null => {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string | null) => {
  if (!isBrowser()) return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* private rejim yoki to'lgan storage */
  }
};

const notify = () => {
  if (isBrowser()) window.dispatchEvent(new Event(USER_CHANGE_EVENT));
};

export interface StoredUser {
  id?: string;
  name?: string;
  phone?: string;
  role?: string;
}

export const tokenStore = {
  getAccess: () => read(ACCESS_KEY) ?? read(LEGACY_ACCESS_KEY),
  getRefresh: () => read(REFRESH_KEY) ?? read(LEGACY_REFRESH_KEY),
  getRole: () => read(ROLE_KEY),

  set(access: string, refresh?: string | null) {
    write(ACCESS_KEY, access);
    write(LEGACY_ACCESS_KEY, null);
    if (refresh) {
      write(REFRESH_KEY, refresh);
      write(LEGACY_REFRESH_KEY, null);
    }
    notify();
  },

  /** Foydalanuvchi va uning rolini saqlaydi (ro'yxatdan o'tish / profil yangilanganda) */
  setUser(user: StoredUser | null | undefined) {
    if (!user) return;
    write(ROLE_KEY, user.role ? user.role.toUpperCase() : null);
    write(
      USER_KEY,
      JSON.stringify({ id: user.id, name: user.name, phone: user.phone, role: user.role?.toUpperCase() }),
    );
    notify();
  },

  clear() {
    [ACCESS_KEY, REFRESH_KEY, LEGACY_ACCESS_KEY, LEGACY_REFRESH_KEY, ROLE_KEY, USER_KEY, 'user_id', 'access_verified'].forEach(
      (k) => write(k, null),
    );
    notify();
  },
};
