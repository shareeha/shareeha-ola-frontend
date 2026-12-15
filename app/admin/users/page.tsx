"use client";
import { useEffect, useState, useMemo, useRef } from "react";
import toast from "react-hot-toast";
import {
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Shield,
  Phone,
  Mail,
  Calendar,
  Eye,
  EyeOff,
  X,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  CheckCircle2,
} from "lucide-react";

type Admin = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
};

export default function UsersPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [search, setSearch] = useState("");

  // Add Modal State
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAddPass, setShowAddPass] = useState(false);
  const [formErrors, setFormErrors] = useState({ name: "", phone: "", email: "", password: "" });

  // Edit Modal State
  const [editAdmin, setEditAdmin] = useState<Admin | null>(null);
  const [editForm, setEditForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [editError, setEditError] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [showEditPass, setShowEditPass] = useState(false);
  const [editFormErrors, setEditFormErrors] = useState({ name: "", phone: "", email: "", password: "" });

  // Delete State
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Copied indicator for phone/email
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Focus refs
  const addNameRef = useRef<HTMLInputElement>(null);
  const editNameRef = useRef<HTMLInputElement>(null);

  const arabicRegex = /[\u0600-\u06FF]/;
  const objectIdRegex = /^[a-f0-9]{24}$/i;
  function safeId(id: string) {
    return objectIdRegex.test(id) ? id : "";
  }
  const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  const passwordRegex = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9\u0600-\u06FF]).{8,}$/;

  function validateEmail(val: string) {
    const trimmed = val.trim();
    if (!trimmed) return "البريد الإلكتروني مطلوب";
    if (arabicRegex.test(trimmed)) return "البريد الإلكتروني لا يقبل أحرفاً عربية";
    if (!emailRegex.test(trimmed)) return "صيغة البريد الإلكتروني غير صحيحة (مثال: admin@example.com)";
    return "";
  }

  function validatePassword(val: string, isOptional = false) {
    if (isOptional && !val) return "";
    if (!val) return "كلمة المرور مطلوبة";
    if (arabicRegex.test(val)) return "كلمة المرور لا تقبل أحرفاً عربية";
    if (val.length < 8) return "يجب أن تكون 8 خانات على الأقل";
    if (!/[a-zA-Z]/.test(val)) return "يجب أن تحتوي على حروف إنجليزية";
    if (!/[0-9]/.test(val)) return "يجب أن تحتوي على أرقام";
    if (!/[^a-zA-Z0-9]/.test(val)) return "يجب أن تحتوي على رمز خاص (مثل @, #, $, !)";
    return "";
  }

  function validateName(val: string) {
    const trimmed = val.trim();
    if (!trimmed) return "الاسم مطلوب";
    if (trimmed.length < 3) return "الاسم يجب ألا يقل عن 3 أحرف";
    return "";
  }

  function validatePhone(val: string) {
    const trimmed = val.trim();
    if (!trimmed) return "رقم الهاتف مطلوب";
    if (trimmed.length < 9) return "رقم الهاتف قصير جداً";
    return "";
  }

  // Initial Fetch (Cached & Efficient)
  const fetchAdmins = async () => {
    setInitialLoading(true);
    setFetchError("");
    try {
      const res = await fetch("/api/admin/users", { credentials: "include" });
      if (!res.ok) {
        throw new Error("فشل تحميل بيانات المستخدمين");
      }
      const data = await res.json();
      setAdmins(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "خطأ أثناء الاتصال بالخادم";
      setFetchError(msg);
      toast.error(msg);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  // Keyboard navigation & body lock for modals
  useEffect(() => {
    const isModalOpen = showModal || !!editAdmin || !!confirmDelete;
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          if (!loading && !editLoading && !deleteLoading) {
            setShowModal(false);
            setEditAdmin(null);
            setConfirmDelete(null);
          }
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "unset";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "unset";
    }
  }, [showModal, editAdmin, confirmDelete, loading, editLoading, deleteLoading]);

  // Auto focus input on modal open
  useEffect(() => {
    if (showModal) {
      setTimeout(() => addNameRef.current?.focus(), 100);
    }
  }, [showModal]);

  useEffect(() => {
    if (editAdmin) {
      setTimeout(() => editNameRef.current?.focus(), 100);
    }
  }, [editAdmin]);

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("تم النسخ إلى الحافظة");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // ADD Admin (Optimistic append, no full GET refetch)
  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const nameErr = validateName(form.name);
    const phoneErr = validatePhone(form.phone);
    const emailErr = validateEmail(form.email);
    const passErr = validatePassword(form.password, false);

    setFormErrors({ name: nameErr, phone: phoneErr, email: emailErr, password: passErr });
    if (nameErr || phoneErr || emailErr || passErr) return;

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "فشل إضافة المستخدم");
        return;
      }

      // Optimistic append without refetching GET /api/admin/users
      const newAdmin: Admin = {
        _id: data._id,
        name: data.name || form.name.trim(),
        email: data.email || form.email.trim().toLowerCase(),
        phone: data.phone || form.phone.trim(),
        createdAt: data.createdAt || new Date().toISOString(),
      };

      setAdmins((prev) => [newAdmin, ...prev]);
      setShowModal(false);
      setForm({ name: "", phone: "", email: "", password: "" });
      setFormErrors({ name: "", phone: "", email: "", password: "" });
      toast.success(`تمت إضافة ${newAdmin.name} بنجاح 🎉`);
    } catch {
      setError("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  // EDIT Admin (In-place update, no full GET refetch)
  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editAdmin) return;

    const nameErr = validateName(editForm.name);
    const phoneErr = validatePhone(editForm.phone);
    const emailErr = validateEmail(editForm.email);
    const passErr = validatePassword(editForm.password, true);

    setEditFormErrors({ name: nameErr, phone: phoneErr, email: emailErr, password: passErr });
    if (nameErr || phoneErr || emailErr || passErr) return;

    const id = safeId(editAdmin._id);
    if (!id) return setEditError("معرّف غير صالح");

    setEditError("");
    setEditLoading(true);

    try {
      const payload: Record<string, string> = {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        email: editForm.email.trim().toLowerCase(),
      };
      if (editForm.password) {
        payload.password = editForm.password;
      }

      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "فشل تحديث البيانات");
        return;
      }

      // Smooth in-place update without GET refetch
      setAdmins((prev) =>
        prev.map((a) =>
          a._id === id
            ? {
                ...a,
                name: payload.name,
                phone: payload.phone,
                email: payload.email,
              }
            : a
        )
      );

      setEditAdmin(null);
      toast.success("تم حفظ التعديلات بنجاح ✅");
    } catch {
      setEditError("حدث خطأ أثناء حفظ التعديلات");
    } finally {
      setEditLoading(false);
    }
  }

  // DELETE Admin (Instant Optimistic update with Rollback)
  async function confirmDeleteAction() {
    if (!confirmDelete) return;
    const { id, name } = confirmDelete;
    const safeDeleteId = safeId(id);
    if (!safeDeleteId) {
      toast.error("معرّف غير صالح");
      setConfirmDelete(null);
      return;
    }

    setDeleteLoading(true);

    // Snapshot previous state for rollback
    const previousAdmins = [...admins];

    // Optimistic: Remove immediately from UI
    setAdmins((prev) => prev.filter((a) => a._id !== safeDeleteId));
    setConfirmDelete(null);

    try {
      const res = await fetch(`/api/admin/users/${safeDeleteId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) {
        // Rollback on failure
        setAdmins(previousAdmins);
        toast.error(data.error || "فشل حذف المستخدم");
        return;
      }

      toast.success(`تم حذف "${name}" بنجاح ✅`);
    } catch {
      // Rollback on network failure
      setAdmins(previousAdmins);
      toast.error("تعذر الاتصال بالخادم، تم التراجع عن الحذف");
    } finally {
      setDeleteLoading(false);
    }
  }

  // Filtered admins via search
  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter(
      (a) =>
        a.name?.toLowerCase().includes(q) ||
        a.email?.toLowerCase().includes(q) ||
        a.phone?.includes(q)
    );
  }, [admins, search]);

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">إدارة المستخدمين والمشرفين</h1>
            <span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {admins.length} مشرف
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            إدارة صلاحيات الوصول وحسابات المشرفين على لوحة التحكم
          </p>
        </div>

        <button
          onClick={() => {
            setShowModal(true);
            setError("");
            setForm({ name: "", phone: "", email: "", password: "" });
            setFormErrors({ name: "", phone: "", email: "", password: "" });
          }}
          className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all whitespace-nowrap"
        >
          <UserPlus size={18} />
          <span>إضافة مشرف جديد</span>
        </button>
      </div>

      {/* Control Card (Search & Stats) */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو البريد أو الهاتف..."
            className="w-full pr-10 pl-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              مسح
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500 self-end sm:self-auto">
          {search ? (
            <span>
              عرض <strong className="text-gray-800">{filteredAdmins.length}</strong> من أصل{" "}
              <strong className="text-gray-800">{admins.length}</strong>
            </span>
          ) : (
            <span>إجمالي المشرفين: <strong className="text-gray-800">{admins.length}</strong></span>
          )}
        </div>
      </div>

      {/* Error State */}
      {fetchError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-2" />
          <p className="text-red-700 font-semibold mb-3">{fetchError}</p>
          <button
            onClick={fetchAdmins}
            className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition"
          >
            <RefreshCw size={16} />
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Users Table */}
      {!fetchError && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right min-w-[700px]">
              <thead className="bg-gray-50/80 text-gray-500 text-xs font-semibold uppercase border-b border-gray-100">
                <tr>
                  <th className="px-5 py-3.5 w-12 text-center">#</th>
                  <th className="px-5 py-3.5">المشرف</th>
                  <th className="px-5 py-3.5">البريد الإلكتروني</th>
                  <th className="px-5 py-3.5">رقم الهاتف</th>
                  <th className="px-5 py-3.5">الصلاحية</th>
                  <th className="px-5 py-3.5">تاريخ الانضمام</th>
                  <th className="px-5 py-3.5 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {/* Skeleton Loader during Initial Load */}
                {initialLoading ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="px-5 py-4 text-center">
                        <div className="w-4 h-4 bg-gray-200 rounded mx-auto" />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gray-200" />
                          <div className="space-y-1.5">
                            <div className="w-24 h-4 bg-gray-200 rounded" />
                            <div className="w-16 h-3 bg-gray-100 rounded" />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4"><div className="w-36 h-4 bg-gray-200 rounded" /></td>
                      <td className="px-5 py-4"><div className="w-24 h-4 bg-gray-200 rounded" /></td>
                      <td className="px-5 py-4"><div className="w-16 h-5 bg-gray-200 rounded-full" /></td>
                      <td className="px-5 py-4"><div className="w-20 h-4 bg-gray-200 rounded" /></td>
                      <td className="px-5 py-4"><div className="w-16 h-8 bg-gray-200 rounded-lg mx-auto" /></td>
                    </tr>
                  ))
                ) : filteredAdmins.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <div className="max-w-xs mx-auto text-gray-400">
                        <Shield className="w-12 h-12 mx-auto mb-2 opacity-30" />
                        <p className="font-semibold text-gray-600 mb-1">
                          {search ? "لا توجد نتائج مطابقة لبحثك" : "لا يوجد مستخدمون حالياً"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {search ? "جرّب البحث بكلمة أو بريد آخر" : "ابدأ بإضافة أول مشرف على لوحة التحكم"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAdmins.map((admin, idx) => {
                    const initials = admin.name
                      ? admin.name.trim().split(" ").slice(0, 2).map((n) => n[0]).join("")
                      : "U";
                    return (
                      <tr key={admin._id} className="hover:bg-purple-50/30 transition-colors">
                        <td className="px-5 py-4 text-center text-xs font-mono text-gray-400">
                          {idx + 1}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                              {initials}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800 text-sm leading-tight">{admin.name}</p>
                              <p className="text-xs text-gray-400 mt-0.5">مشرف معتمد</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 group">
                            <Mail size={14} className="text-gray-400 shrink-0" />
                            <span className="text-gray-700 text-sm font-mono" dir="ltr">{admin.email}</span>
                            <button
                              onClick={() => handleCopy(admin.email, `email-${admin._id}`)}
                              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-purple-600 transition"
                              title="نسخ البريد"
                            >
                              {copiedKey === `email-${admin._id}` ? <Check size={13} className="text-green-600" /> : <Copy size={13} />}
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 group">
                            <Phone size={14} className="text-gray-400 shrink-0" />
                            <span className="text-gray-700 text-sm font-mono" dir="ltr">{admin.phone || "—"}</span>
                            {admin.phone && (
                              <button
                                onClick={() => handleCopy(admin.phone, `phone-${admin._id}`)}
                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-purple-600 transition"
                                title="نسخ الهاتف"
                              >
                                {copiedKey === `phone-${admin._id}` ? <Check size={13} className="text-green-600" /> : <Copy size={13} />}
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-medium px-2.5 py-1 rounded-full border border-emerald-100">
                            <Shield size={12} />
                            أدمن كامل
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={13} className="text-gray-400 shrink-0" />
                            <span>{new Date(admin.createdAt).toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" })}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                setEditAdmin(admin);
                                setEditForm({
                                  name: admin.name,
                                  phone: admin.phone || "",
                                  email: admin.email,
                                  password: "",
                                });
                                setEditError("");
                                setEditFormErrors({ name: "", phone: "", email: "", password: "" });
                              }}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-purple-600 hover:bg-purple-50 transition"
                              title="تعديل"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => setConfirmDelete({ id: admin._id, name: admin.name })}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
                              title="حذف"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── ADD MODAL ─── */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !loading) setShowModal(false);
          }}
        >
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl overflow-y-auto max-h-[90vh] border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-xl">
                  <UserPlus size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800">إضافة مشرف جديد</h2>
                  <p className="text-xs text-gray-400">سيمتلك صلاحيات الدخول والإدارة</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                disabled={loading}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200/80 rounded-xl p-3 mb-4 text-xs text-amber-800">
              <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <p>تنبيه: سيتم منح هذا الحساب صلاحيات الأدمن الكاملة على كافة إعدادات المتجر والطلبات.</p>
            </div>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">الاسم الكامل *</label>
                <input
                  ref={addNameRef}
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (formErrors.name) setFormErrors((p) => ({ ...p, name: validateName(e.target.value) }));
                  }}
                  placeholder="مثال: أحمد عبد الله"
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                    formErrors.name ? "border-red-400 bg-red-50/20" : "border-gray-200"
                  }`}
                  required
                />
                {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">رقم الهاتف *</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: validatePhone(e.target.value) }));
                  }}
                  placeholder="05XXXXXXXX"
                  dir="ltr"
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                    formErrors.phone ? "border-red-400 bg-red-50/20" : "border-gray-200"
                  }`}
                  required
                />
                {formErrors.phone && <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">البريد الإلكتروني *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (formErrors.email) setFormErrors((p) => ({ ...p, email: validateEmail(e.target.value) }));
                  }}
                  placeholder="admin@example.com"
                  dir="ltr"
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                    formErrors.email ? "border-red-400 bg-red-50/20" : "border-gray-200"
                  }`}
                  required
                />
                {formErrors.email && <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">كلمة المرور *</label>
                <div className="relative">
                  <input
                    type={showAddPass ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => {
                      setForm({ ...form, password: e.target.value });
                      if (formErrors.password) setFormErrors((p) => ({ ...p, password: validatePassword(e.target.value, false) }));
                    }}
                    placeholder="••••••••"
                    dir="ltr"
                    className={`w-full border rounded-xl px-3.5 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                      formErrors.password ? "border-red-400 bg-red-50/20" : "border-gray-200"
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPass(!showAddPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showAddPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {formErrors.password ? (
                  <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>
                ) : (
                  <p className="text-[11px] text-gray-400 mt-1">
                    يجب ألا تقل عن 8 خانات وتحتوي على أرقام وحروف إنجليزية ورموز (@#$!).
                  </p>
                )}
                {form.password && !formErrors.password && passwordRegex.test(form.password) && (
                  <p className="text-emerald-600 text-xs mt-1 flex items-center gap-1">
                    <CheckCircle2 size={13} /> كلمة مرور قوية ومطابقة
                  </p>
                )}
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
                  {error}
                </div>
              )}

              <div className="flex gap-2.5 pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50"
                >
                  {loading ? "جاري الإضافة..." : "إضافة المشرف"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                  className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 py-2.5 rounded-xl text-sm font-medium transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── EDIT MODAL ─── */}
      {editAdmin && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !editLoading) setEditAdmin(null);
          }}
        >
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl overflow-y-auto max-h-[90vh] border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-xl">
                  <Pencil size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800">تعديل بيانات المشرف</h2>
                  <p className="text-xs text-gray-400">{editAdmin.name}</p>
                </div>
              </div>
              <button
                onClick={() => setEditAdmin(null)}
                disabled={editLoading}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">الاسم الكامل *</label>
                <input
                  ref={editNameRef}
                  type="text"
                  value={editForm.name}
                  onChange={(e) => {
                    setEditForm({ ...editForm, name: e.target.value });
                    if (editFormErrors.name) setEditFormErrors((p) => ({ ...p, name: validateName(e.target.value) }));
                  }}
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                    editFormErrors.name ? "border-red-400 bg-red-50/20" : "border-gray-200"
                  }`}
                  required
                />
                {editFormErrors.name && <p className="text-red-500 text-xs mt-1">{editFormErrors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">رقم الهاتف *</label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => {
                    setEditForm({ ...editForm, phone: e.target.value });
                    if (editFormErrors.phone) setEditFormErrors((p) => ({ ...p, phone: validatePhone(e.target.value) }));
                  }}
                  dir="ltr"
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                    editFormErrors.phone ? "border-red-400 bg-red-50/20" : "border-gray-200"
                  }`}
                  required
                />
                {editFormErrors.phone && <p className="text-red-500 text-xs mt-1">{editFormErrors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">البريد الإلكتروني *</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => {
                    setEditForm({ ...editForm, email: e.target.value });
                    if (editFormErrors.email) setEditFormErrors((p) => ({ ...p, email: validateEmail(e.target.value) }));
                  }}
                  dir="ltr"
                  className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                    editFormErrors.email ? "border-red-400 bg-red-50/20" : "border-gray-200"
                  }`}
                  required
                />
                {editFormErrors.email && <p className="text-red-500 text-xs mt-1">{editFormErrors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  تغيير كلمة المرور <span className="text-gray-400 font-normal">(اتركها فارغة إن لم ترغب في التغيير)</span>
                </label>
                <div className="relative">
                  <input
                    type={showEditPass ? "text" : "password"}
                    value={editForm.password}
                    onChange={(e) => {
                      setEditForm({ ...editForm, password: e.target.value });
                      if (editFormErrors.password) setEditFormErrors((p) => ({ ...p, password: validatePassword(e.target.value, true) }));
                    }}
                    placeholder="اتركها فارغة للإبقاء على الحالية"
                    dir="ltr"
                    className={`w-full border rounded-xl px-3.5 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition ${
                      editFormErrors.password ? "border-red-400 bg-red-50/20" : "border-gray-200"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPass(!showEditPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showEditPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {editFormErrors.password && <p className="text-red-500 text-xs mt-1">{editFormErrors.password}</p>}
              </div>

              {editError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
                  {editError}
                </div>
              )}

              <div className="flex gap-2.5 pt-3">
                <button
                  type="submit"
                  disabled={editLoading}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50"
                >
                  {editLoading ? "جاري الحفظ..." : "حفظ التعديلات"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditAdmin(null)}
                  disabled={editLoading}
                  className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 py-2.5 rounded-xl text-sm font-medium transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── CONFIRM DELETE MODAL ─── */}
      {confirmDelete && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteLoading) setConfirmDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 size={24} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">تأكيد حذف المشرف</h2>
            <p className="text-xs text-gray-500 mb-3">
              هل أنت متأكد من حذف حساب المشرف التالي؟
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 mb-4">
              <p className="text-sm font-bold text-red-600">« {confirmDelete.name} »</p>
            </div>
            <p className="text-[11px] text-gray-400 mb-5">
              لن يتمكن هذا المستخدم من تسجيل الدخول إلى لوحة التحكم مجدداً بعد الحذف.
            </p>
            <div className="flex gap-2.5 justify-center">
              <button
                onClick={confirmDeleteAction}
                disabled={deleteLoading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-2.5 rounded-xl shadow-sm transition disabled:opacity-50"
              >
                {deleteLoading ? "جاري الحذف..." : "نعم، احذف المشرف"}
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleteLoading}
                className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium py-2.5 rounded-xl transition"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}