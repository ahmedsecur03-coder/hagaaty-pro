import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'إنشاء حساب جديد',
  robots: { index: false, follow: true },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
