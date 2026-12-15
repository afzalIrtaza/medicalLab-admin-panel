export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions?: string[];
}

export interface DiagnosticTest {
  _id?: string;
  testId: string;
  name: string;
  cat: string;
  desc: string;
  price?: number;
  soon?: boolean;
  createdAt?: string;
}

export interface BookingItem {
  _id?: string;
  ref: string;
  name: string;
  phone: string;
  email?: string;
  date: string;
  slot: string;
  mode: string;
  bname?: string;
  city?: string;
  addr?: string;
  pay: string;
  note?: string;
  tests: Array<{ testId: string; name: string; price?: number }>;
  total: number;
  status: "Received" | "Confirmed" | "Sample received" | "Report ready";
  userId?: string;
  createdAt: string;
}

export interface PatientUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  isVerified?: boolean;
  role?: string;
  createdAt: string;
  bookings?: string[];
}

export interface PostItem {
  _id?: string;
  postId: string;
  type: "Research" | "Blog" | "News";
  title: string;
  by: string;
  date: string;
  sum: string;
  body: string[];
  test: string | null;
  createdAt?: string;
}

export interface FaqItem {
  _id?: string;
  faqId: string;
  q: string;
  a: string;
  icon: string;
  img?: string;
  order: number;
  createdAt?: string;
}

export type TabType = "overview" | "tests" | "bookings" | "users" | "posts" | "faqs" | "import";
