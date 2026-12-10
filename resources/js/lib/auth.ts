import { usePage } from '@inertiajs/react';

export function useCan() {
  const user = usePage().props.auth.user;
  return (permission?: string) => !permission || !!user && (user.permissions.includes('*') || user.permissions.includes(permission));
}
