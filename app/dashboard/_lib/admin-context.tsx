"use client";

import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FaCircleCheck, FaTriangleExclamation, FaXmark } from "react-icons/fa6";
import type { AdminUser, DiagnosticTest, BookingItem, PatientUser, PostItem, FaqItem, TabType } from "./types";
import { BACKEND_URL } from "./utils";
import { ROUTES } from "./routes";
import TestFormModal from "../_components/TestFormModal";
import PostFormModal from "../_components/PostFormModal";
import FaqFormModal from "../_components/FaqFormModal";
import BookingDetailsModal from "../_components/BookingDetailsModal";
import DeleteDialog from "../_components/DeleteDialog";

type AdminContextValue = ReturnType<typeof useAdminState>;

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}

/** All admin data, mutations and modal state. Shared by every dashboard route. */
function useAdminState() {
  const router = useRouter();
  const goTo = (tab: TabType) => router.push(ROUTES[tab].href);

  // Auth states
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string>("");
  const [authChecking, setAuthChecking] = useState(true);


  // Shared cross-page state
  const [importTargetType, setImportTargetType] = useState<"tests" | "posts">("tests");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  // Data collections
  const [tests, setTests] = useState<DiagnosticTest[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [users, setUsers] = useState<PatientUser[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  // Loading & notification states
  const [loadingTests, setLoadingTests] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingFaqs, setLoadingFaqs] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);


  // Test Modal state
  const [showTestModal, setShowTestModal] = useState(false);
  const [isEditingTest, setIsEditingTest] = useState(false);
  const [testFormData, setTestFormData] = useState<{
    originalId?: string;
    testId: string;
    name: string;
    cat: string;
    price: string;
    desc: string;
    soon: boolean;
  }>({
    testId: "",
    name: "",
    cat: "PCR & Molecular",
    price: "",
    desc: "",
    soon: false,
  });
  const [submittingTest, setSubmittingTest] = useState(false);

  // Post Modal state
  const [showPostModal, setShowPostModal] = useState(false);
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [postFormData, setPostFormData] = useState<{
    originalId?: string;
    postId: string;
    type: "Research" | "Blog" | "News";
    title: string;
    by: string;
    date: string;
    sum: string;
    body: string;
    test: string;
  }>({
    postId: "",
    type: "Blog",
    title: "",
    by: "",
    // Set to today's date in openCreatePostModal; reading the clock during render breaks prerendering
    date: "",
    sum: "",
    body: "",
    test: "",
  });
  const [submittingPost, setSubmittingPost] = useState(false);

  // FAQ Modal state
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [isEditingFaq, setIsEditingFaq] = useState(false);
  const [faqFormData, setFaqFormData] = useState<{
    originalId?: string;
    faqId: string;
    q: string;
    a: string;
    icon: string;
    img: string;
    order: string;
  }>({
    faqId: "",
    q: "",
    a: "",
    icon: "FaCircleQuestion",
    img: "",
    order: "",
  });
  const [submittingFaq, setSubmittingFaq] = useState(false);

  // Booking detail view modal
  const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(null);

  // Delete confirm modal
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    type: "test" | "user" | "post" | "faq";
    id: string;
    name: string;
  }>({ isOpen: false, type: "test", id: "", name: "" });

  const notify = (type: "success" | "error", text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4000);
  };

  // 1. Authenticate admin on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("adminToken");
    const storedUser = localStorage.getItem("adminUser");

    if (!storedToken) {
      router.replace("/");
      return;
    }

    setToken(storedToken);
    if (storedUser) {
      try {
        setAdmin(JSON.parse(storedUser));
      } catch {
        // ignore parse error
      }
    }

    // Verify token validity with backend
    fetch(`${BACKEND_URL}/api/admin/me`, {
      headers: { Authorization: `Bearer ${storedToken}` },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Session expired.");
        }
        return res.json();
      })
      .then((data) => {
        if (data.success && data.data) {
          setAdmin(data.data);
          localStorage.setItem("adminUser", JSON.stringify(data.data));
        }
      })
      .catch(() => {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        router.replace("/");
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [router]);

  // 2. Fetch Data functions
  const fetchTests = async () => {
    setLoadingTests(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/tests`);
      const data = await res.json();
      if (res.ok && data.success) {
        setTests(data.data || []);
      }
    } catch {
      notify("error", "Failed to fetch diagnostic tests.");
    } finally {
      setLoadingTests(false);
    }
  };

  const fetchBookings = async () => {
    if (!token) return;
    setLoadingBookings(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBookings(data.data || []);
      }
    } catch {
      notify("error", "Failed to fetch patient bookings.");
    } finally {
      setLoadingBookings(false);
    }
  };

  const fetchUsers = async () => {
    if (!token) return;
    setLoadingUsers(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(data.data || []);
      }
    } catch {
      notify("error", "Failed to fetch registered users list.");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchPosts = async () => {
    setLoadingPosts(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/posts`);
      const data = await res.json();
      if (res.ok && data.success) {
        setPosts(data.data || []);
      }
    } catch {
      notify("error", "Failed to fetch posts.");
    } finally {
      setLoadingPosts(false);
    }
  };

  const fetchFaqs = async () => {
    setLoadingFaqs(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/faqs`);
      const data = await res.json();
      if (res.ok && data.success) {
        setFaqs(data.data || []);
      }
    } catch {
      notify("error", "Failed to fetch FAQs.");
    } finally {
      setLoadingFaqs(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTests();
      fetchBookings();
      fetchUsers();
      fetchPosts();
      fetchFaqs();
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    router.replace("/");
  };

  // 3. Test Form Handlers (Create & Edit)
  const openCreateTestModal = () => {
    setIsEditingTest(false);
    setTestFormData({
      testId: "",
      name: "",
      cat: "PCR & Molecular",
      price: "",
      desc: "",
      soon: false,
    });
    setShowTestModal(true);
  };

  const openEditTestModal = (item: DiagnosticTest) => {
    setIsEditingTest(true);
    setTestFormData({
      originalId: item.testId || item._id,
      testId: item.testId || "",
      name: item.name || "",
      cat: item.cat || "",
      price: item.price !== undefined ? String(item.price) : "",
      desc: item.desc || "",
      soon: Boolean(item.soon),
    });
    setShowTestModal(true);
  };

  const handleSaveTest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!testFormData.testId.trim() || !testFormData.name.trim() || !testFormData.cat.trim()) {
      notify("error", "Test ID, Name, and Category are required.");
      return;
    }

    setSubmittingTest(true);
    try {
      if (isEditingTest) {
        const targetId = testFormData.originalId || testFormData.testId;
        const res = await fetch(`${BACKEND_URL}/api/tests/${targetId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: testFormData.name.trim(),
            cat: testFormData.cat.trim(),
            desc: testFormData.desc.trim(),
            price: testFormData.price ? Number(testFormData.price) : undefined,
            soon: testFormData.soon,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to update test.");
        }
        notify("success", `Test "${testFormData.name}" updated successfully.`);
      } else {
        const res = await fetch(`${BACKEND_URL}/api/tests`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            testId: testFormData.testId.trim(),
            name: testFormData.name.trim(),
            cat: testFormData.cat.trim(),
            desc: testFormData.desc.trim(),
            price: testFormData.price ? Number(testFormData.price) : undefined,
            soon: testFormData.soon,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to create new test.");
        }
        notify("success", `New test "${testFormData.name}" created successfully.`);
      }

      setShowTestModal(false);
      fetchTests();
    } catch (err: any) {
      notify("error", err.message || "An error occurred while saving the test.");
    } finally {
      setSubmittingTest(false);
    }
  };

  // 4. Post Form Handlers
  const openCreatePostModal = () => {
    setIsEditingPost(false);
    setPostFormData({
      postId: "",
      type: "Blog",
      title: "",
      by: "",
      date: new Date().toISOString().split("T")[0],
      sum: "",
      body: "",
      test: "",
    });
    setShowPostModal(true);
  };

  const openEditPostModal = (item: PostItem) => {
    setIsEditingPost(true);
    let initialBodyHtml = "";
    if (Array.isArray(item.body)) {
      const hasHtml = item.body.some((p) => /<[a-z][\s\S]*>/i.test(p));
      if (hasHtml) {
        initialBodyHtml = item.body.join("");
      } else {
        initialBodyHtml = item.body.map((p) => `<p>${p}</p>`).join("");
      }
    } else if (typeof item.body === "string") {
      initialBodyHtml = item.body;
    }

    setPostFormData({
      originalId: item.postId,
      postId: item.postId || "",
      type: item.type || "Blog",
      title: item.title || "",
      by: item.by || "",
      date: item.date || "",
      sum: item.sum || "",
      body: initialBodyHtml,
      test: item.test || "",
    });
    setShowPostModal(true);
  };

  const handleSavePost = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!postFormData.postId.trim() || !postFormData.title.trim() || !postFormData.by.trim()) {
      notify("error", "Post ID, Title, and Author are required.");
      return;
    }

    setSubmittingPost(true);
    try {
      const trimmedBody = postFormData.body.trim();
      const bodyArray = trimmedBody ? [trimmedBody] : [];

      if (isEditingPost) {
        const targetId = postFormData.originalId || postFormData.postId;
        const res = await fetch(`${BACKEND_URL}/api/posts/${targetId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            type: postFormData.type,
            title: postFormData.title.trim(),
            by: postFormData.by.trim(),
            date: postFormData.date.trim(),
            sum: postFormData.sum.trim(),
            body: bodyArray,
            test: postFormData.test.trim() || null,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to update post.");
        }
        notify("success", `Post "${postFormData.title}" updated successfully.`);
      } else {
        const res = await fetch(`${BACKEND_URL}/api/posts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            postId: postFormData.postId.trim(),
            type: postFormData.type,
            title: postFormData.title.trim(),
            by: postFormData.by.trim(),
            date: postFormData.date.trim(),
            sum: postFormData.sum.trim(),
            body: bodyArray,
            test: postFormData.test.trim() || null,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to create new post.");
        }
        notify("success", `New post "${postFormData.title}" created successfully.`);
      }

      setShowPostModal(false);
      fetchPosts();
    } catch (err: any) {
      notify("error", err.message || "An error occurred while saving the post.");
    } finally {
      setSubmittingPost(false);
    }
  };

  // 5. FAQ Form Handlers
  const openCreateFaqModal = () => {
    setIsEditingFaq(false);
    setFaqFormData({
      faqId: "",
      q: "",
      a: "",
      icon: "FaCircleQuestion",
      img: "",
      order: String(faqs.length + 1),
    });
    setShowFaqModal(true);
  };

  const openEditFaqModal = (item: FaqItem) => {
    setIsEditingFaq(true);
    setFaqFormData({
      originalId: item.faqId,
      faqId: item.faqId || "",
      q: item.q || "",
      a: item.a || "",
      icon: item.icon || "FaCircleQuestion",
      img: item.img || "",
      order: item.order !== undefined ? String(item.order) : "",
    });
    setShowFaqModal(true);
  };

  const handleSaveFaq = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!faqFormData.faqId.trim() || !faqFormData.q.trim() || !faqFormData.a.trim()) {
      notify("error", "FAQ ID, Question, and Answer are required.");
      return;
    }

    setSubmittingFaq(true);
    try {
      if (isEditingFaq) {
        const targetId = faqFormData.originalId || faqFormData.faqId;
        const res = await fetch(`${BACKEND_URL}/api/faqs/${targetId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            q: faqFormData.q.trim(),
            a: faqFormData.a.trim(),
            icon: faqFormData.icon.trim(),
            img: faqFormData.img.trim() || undefined,
            order: faqFormData.order ? Number(faqFormData.order) : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to update FAQ.");
        }
        notify("success", "FAQ updated successfully.");
      } else {
        const res = await fetch(`${BACKEND_URL}/api/faqs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            faqId: faqFormData.faqId.trim(),
            q: faqFormData.q.trim(),
            a: faqFormData.a.trim(),
            icon: faqFormData.icon.trim(),
            img: faqFormData.img.trim() || undefined,
            order: faqFormData.order ? Number(faqFormData.order) : 99,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to create new FAQ.");
        }
        notify("success", "New FAQ created successfully.");
      }

      setShowFaqModal(false);
      fetchFaqs();
    } catch (err: any) {
      notify("error", err.message || "An error occurred while saving the FAQ.");
    } finally {
      setSubmittingFaq(false);
    }
  };

  // Delete handler
  const confirmDelete = async () => {
    if (!deleteDialog.isOpen) return;

    try {
      if (deleteDialog.type === "test") {
        const res = await fetch(`${BACKEND_URL}/api/tests/${deleteDialog.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Could not delete test.");
        }
        notify("success", `Test deleted.`);
        fetchTests();
      } else if (deleteDialog.type === "user") {
        const res = await fetch(`${BACKEND_URL}/api/admin/users/${deleteDialog.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Could not delete user.");
        }
        notify("success", `User record deleted.`);
        fetchUsers();
      } else if (deleteDialog.type === "post") {
        const res = await fetch(`${BACKEND_URL}/api/posts/${deleteDialog.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Could not delete post.");
        }
        notify("success", `Post deleted.`);
        fetchPosts();
      } else if (deleteDialog.type === "faq") {
        const res = await fetch(`${BACKEND_URL}/api/faqs/${deleteDialog.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Could not delete FAQ.");
        }
        notify("success", `FAQ deleted.`);
        fetchFaqs();
      }
    } catch (err: any) {
      notify("error", err.message || "Deletion failed.");
    } finally {
      setDeleteDialog({ isOpen: false, type: "test", id: "", name: "" });
    }
  };

  // Update Booking Status
  const handleUpdateBookingStatus = async (ref: string, newStatus: BookingItem["status"]) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/bookings/${ref}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not update status.");
      }

      setBookings((prev) =>
        prev.map((b) => (b.ref === ref ? { ...b, status: newStatus } : b))
      );
      if (selectedBooking && selectedBooking.ref === ref) {
        setSelectedBooking({ ...selectedBooking, status: newStatus });
      }

      notify("success", `Booking ${ref} status updated to "${newStatus}".`);
    } catch (err: any) {
      notify("error", err.message || "Failed to update booking status.");
    }
  };

  // Toggle User Verification
  const handleToggleUserVerification = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/users/${userId}/verification`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isVerified: !currentStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not update verification.");
      }

      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isVerified: !currentStatus } : u))
      );
      notify("success", `User verification updated.`);
    } catch (err: any) {
      notify("error", err.message || "Failed to update verification.");
    }
  };

  const testCategories = useMemo(() => {
    const set = new Set<string>();
    tests.forEach((t) => {
      if (t.cat) set.add(t.cat);
    });
    return Array.from(set);
  }, [tests]);

  const totalRevenue = useMemo(() => {
    return bookings.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
  }, [bookings]);

  const confirmedBookingsCount = useMemo(() => {
    return bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "Sample received" || b.status === "Report ready"
    ).length;
  }, [bookings]);

  const pendingBookings = bookings.filter((b) => b.status === "Received").length;

  const refreshAll = () => {
    fetchTests();
    fetchBookings();
    fetchUsers();
    fetchPosts();
    fetchFaqs();
    notify("success", "Synchronized all data with laboratory server.");
  };


  return {
    admin,
    authChecking,
    bookingStatusFilter,
    bookings,
    confirmDelete,
    confirmedBookingsCount,
    deleteDialog,
    faqFormData,
    faqs,
    fetchBookings,
    fetchFaqs,
    fetchPosts,
    fetchTests,
    fetchUsers,
    goTo,
    handleLogout,
    handleSaveFaq,
    handleSavePost,
    handleSaveTest,
    handleToggleUserVerification,
    handleUpdateBookingStatus,
    importTargetType,
    isEditingFaq,
    isEditingPost,
    isEditingTest,
    loadingBookings,
    loadingFaqs,
    loadingPosts,
    loadingTests,
    loadingUsers,
    notification,
    notify,
    openCreateFaqModal,
    openCreatePostModal,
    openCreateTestModal,
    openEditFaqModal,
    openEditPostModal,
    openEditTestModal,
    pendingBookings,
    postFormData,
    posts,
    refreshAll,
    selectedBooking,
    setAdmin,
    setAuthChecking,
    setBookingStatusFilter,
    setBookings,
    setDeleteDialog,
    setFaqFormData,
    setFaqs,
    setImportTargetType,
    setIsEditingFaq,
    setIsEditingPost,
    setIsEditingTest,
    setLoadingBookings,
    setLoadingFaqs,
    setLoadingPosts,
    setLoadingTests,
    setLoadingUsers,
    setNotification,
    setPostFormData,
    setPosts,
    setSelectedBooking,
    setShowFaqModal,
    setShowPostModal,
    setShowTestModal,
    setSubmittingFaq,
    setSubmittingPost,
    setSubmittingTest,
    setTestFormData,
    setTests,
    setToken,
    setUsers,
    showFaqModal,
    showPostModal,
    showTestModal,
    submittingFaq,
    submittingPost,
    submittingTest,
    testCategories,
    testFormData,
    tests,
    token,
    totalRevenue,
    users,
  };
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const value = useAdminState();
  const { authChecking, notification, setNotification } = value;

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#f7f7f9] flex flex-col items-center justify-center text-[#171717]">
        <div className="h-10 w-10 rounded-full border-4 border-[#e0232f] border-t-transparent animate-spin mb-3" />
        <p className="text-sm font-semibold text-[#71717a]">
          Verifying Admin Access...
        </p>
      </div>
    );
  }

  return (
    <AdminContext.Provider value={value}>
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium transition-all animate-in slide-in-from-top duration-300 ${
            notification.type === "success"
              ? "bg-white border-emerald-200 text-emerald-800"
              : "bg-white border-red-200 text-red-800"
          }`}
        >
          {notification.type === "success" ? (
            <FaCircleCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <FaTriangleExclamation className="h-4 w-4 text-red-600 shrink-0" />
          )}
          <span>{notification.text}</span>
          <button
            onClick={() => setNotification(null)}
            className="ml-2 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <FaXmark className="h-4 w-4" />
          </button>
        </div>
      )}

      {children}

      <TestFormModal />
      <PostFormModal />
      <FaqFormModal />
      <BookingDetailsModal />
      <DeleteDialog />
    </AdminContext.Provider>
  );
}
