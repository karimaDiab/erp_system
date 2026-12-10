export interface AuthUser {
  id: number;
  name: string;
  email: string;
  initials: string;
  job_title: string | null;
  roles: string[];
  /** Permission names, or ['*'] for administrators. */
  permissions: string[];
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
  from: number | null;
  to: number | null;
  prev_page_url: string | null;
  next_page_url: string | null;
}

declare module '@inertiajs/core' {
  export interface InertiaConfig {
    sharedPageProps: {
      auth: { user: AuthUser | null };
      locale: 'en' | 'ar';
      translations: Record<string, string>;
      flash: { success: string | null; error: string | null };
    };
  }
}
