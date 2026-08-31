import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, BookOpen, ClipboardList, BarChart3, Bell, LogOut, Shield,
  ChevronRight, Search, X, Plus, Edit2, ToggleLeft, ToggleRight,
  Loader2, AlertCircle, CheckCircle, TrendingUp,
  UserCheck, UserX, Star, DollarSign, RefreshCw, Sun, Moon,
  GraduationCap, Image as ImageIcon, UserCircle2, Key, Trash2, ShieldCheck,
  FileText,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  getAdminStats, getUsers, toggleUserActive, updateUser,
  getAdminCourses, toggleCourseActive, createCourseAdmin, updateCourseAdmin,
  getAdminEnrollments,
  getAdminInstructors, createInstructor, updateInstructor, toggleInstructorActive,
  getRoles, createRole, updateRole, deleteRole,
  getDjangoPermissions, addRolePermission, removeRolePermission,
  assignUserRole,
  getAdminCourseSubmissions, approveCourse, rejectCourse,
  getPendingVerifications, verifyUser, rejectUser, adminCreateUser, adminDeleteUser,
} from '../services/api';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ msg, type, onClose }) => (
  <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }}
    className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-medium
      ${type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500/90 text-white'}`}>
    {type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
    {msg}
    <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X className="w-4 h-4" /></button>
  </motion.div>
);

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon: Icon, color }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-6 hover:border-black/15 dark:hover:border-white/15 transition-all duration-300">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <TrendingUp className="w-4 h-4 text-gray-300 dark:text-white/20" />
    </div>
    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{value ?? '-'}</div>
    <div className="text-sub text-sm">{label}</div>
    {sub && <div className="text-faint text-xs mt-1">{sub}</div>}
  </motion.div>
);

// ─── Modal shell ──────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
    <motion.div initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 20 }}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-lg bg-white dark:bg-[#0d0d18] border border-black/10 dark:border-white/10 rounded-3xl p-8 shadow-2xl dark:shadow-[0_0_80px_rgba(139,92,246,0.2)] max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
        <button onClick={onClose} className="p-2 rounded-xl text-gray-400 dark:text-white/30 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/8 transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>
      {children}
    </motion.div>
  </motion.div>
);

const inputCls = 'w-full bg-gray-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-violet-500 transition-all';
const fileCls = 'w-full text-sub text-sm file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-violet-100 dark:file:bg-violet-600/20 file:text-violet-700 dark:file:text-violet-400 hover:file:bg-violet-200 dark:hover:file:bg-violet-600/30 file:cursor-pointer';

// ─── Course Form Modal ────────────────────────────────────────────────────────
const CourseFormModal = ({ course, onClose, onSave }) => {
  const [form, setForm] = useState({
    title: course?.title || '',
    description: course?.description || '',
    overview: course?.overview || '',
    price: course?.price || '',
    level: course?.level || 'beginner',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(course?.image ? (course.image.startsWith('http') ? course.image : `${BASE_URL}${course.image}`) : null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      const result = course
        ? await updateCourseAdmin(course.id, fd)
        : await createCourseAdmin(fd);

      if (result.ok) { onSave(course ? 'Course updated.' : 'Course created.'); }
      else { setError(Object.values(result.data).flat().join(' ')); }
    } catch { setError('Something went wrong.'); }
    finally { setLoading(false); }
  };

  return (
    <Modal title={course ? 'Edit Course' : 'Create Course'} onClose={onClose}>
      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        {[
          { label: 'Title',       name: 'title', required: true },
          { label: 'Price (USD)', name: 'price', type: 'number', required: true },
        ].map(({ label, name, type = 'text', required }) => (
          <div key={name}>
            <label className="block text-sm text-sub mb-1.5">{label}</label>
            <input type={type} name={name} value={form[name]} onChange={handle} required={required}
              step={name === 'price' ? '0.01' : undefined} className={inputCls} />
          </div>
        ))}
        <div>
          <label className="block text-sm text-sub mb-1.5">Level</label>
          <select name="level" value={form.level} onChange={handle} className={inputCls}>
            {['beginner', 'intermediate', 'advanced'].map((l) => (
              <option key={l} value={l} className="bg-white dark:bg-[#0d0d18] text-gray-900 dark:text-white capitalize">{l.charAt(0).toUpperCase() + l.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Description</label>
          <textarea name="description" value={form.description} onChange={handle} rows={3} required className={inputCls + ' resize-none'} />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Overview</label>
          <textarea name="overview" value={form.overview} onChange={handle} rows={3} className={inputCls + ' resize-none'} />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Course Image</label>
          {imagePreview && (
            <div className="mb-2 rounded-xl overflow-hidden h-32 bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8">
              <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
            </div>
          )}
          <input type="file" accept="image/*" onChange={handleImage} className={fileCls} />
          {course && !imageFile && <p className="text-faint text-xs mt-1">Leave empty to keep the current image.</p>}
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-sub hover:bg-gray-50 dark:hover:bg-white/5 text-sm font-medium transition-all">
            Cancel
          </button>
          <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (course ? 'Save Changes' : 'Create Course')}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Instructor Form Modal ────────────────────────────────────────────────────
const InstructorFormModal = ({ instructor, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: instructor?.name || '',
    role: instructor?.role || '',
    bio: instructor?.bio || '',
    rating: instructor?.rating || '5.0',
    students_count: instructor?.students_count || '0',
    tags: instructor?.tags || '',
    linkedin_url: instructor?.linkedin_url || '',
    twitter_url: instructor?.twitter_url || '',
    email: instructor?.email || '',
    order: instructor?.order ?? '0',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(
    instructor?.photo ? (instructor.photo.startsWith('http') ? instructor.photo : `${BASE_URL}${instructor.photo}`) : null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      if (photoFile) fd.append('photo', photoFile);

      const result = instructor
        ? await updateInstructor(instructor.id, fd)
        : await createInstructor(fd);

      if (result.ok) { onSave(instructor ? 'Instructor updated.' : 'Instructor created.'); }
      else { setError(Object.values(result.data).flat().join(' ')); }
    } catch { setError('Something went wrong.'); }
    finally { setLoading(false); }
  };

  return (
    <Modal title={instructor ? 'Edit Instructor' : 'Add Instructor'} onClose={onClose}>
      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm text-sub mb-1.5">Photo</label>
          <div className="flex items-center gap-4 mb-2">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8 flex-shrink-0 flex items-center justify-center">
              {photoPreview ? (
                <img src={photoPreview} alt="preview" className="w-full h-full object-cover object-center" />
              ) : (
                <UserCircle2 className="w-10 h-10 text-gray-300 dark:text-white/20" />
              )}
            </div>
            <input type="file" accept="image/*" onChange={handlePhoto} className={fileCls} />
          </div>
          {instructor && !photoFile && <p className="text-faint text-xs">Leave empty to keep the current photo.</p>}
        </div>

        {[
          { label: 'Full Name', name: 'name', required: true },
          { label: 'Role / Title', name: 'role', required: true },
        ].map(({ label, name, required }) => (
          <div key={name}>
            <label className="block text-sm text-sub mb-1.5">{label}</label>
            <input type="text" name={name} value={form[name]} onChange={handle} required={required} className={inputCls} />
          </div>
        ))}

        <div>
          <label className="block text-sm text-sub mb-1.5">Bio <span className="text-faint">(optional)</span></label>
          <textarea name="bio" value={form.bio} onChange={handle} rows={3} className={inputCls + ' resize-none'} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-sub mb-1.5">Rating (0–5)</label>
            <input type="number" name="rating" value={form.rating} onChange={handle} min="0" max="5" step="0.1" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm text-sub mb-1.5">Students</label>
            <input type="number" name="students_count" value={form.students_count} onChange={handle} min="0" className={inputCls} />
          </div>
        </div>

        <div>
          <label className="block text-sm text-sub mb-1.5">Tags <span className="text-faint">(comma-separated)</span></label>
          <input type="text" name="tags" value={form.tags} onChange={handle} placeholder="AI, Python, Robotics" className={inputCls} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-sub mb-1.5">LinkedIn URL</label>
            <input type="url" name="linkedin_url" value={form.linkedin_url} onChange={handle} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm text-sub mb-1.5">Twitter URL</label>
            <input type="url" name="twitter_url" value={form.twitter_url} onChange={handle} className={inputCls} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-sub mb-1.5">Contact Email</label>
            <input type="email" name="email" value={form.email} onChange={handle} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm text-sub mb-1.5">Display Order</label>
            <input type="number" name="order" value={form.order} onChange={handle} min="0" className={inputCls} />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-sub hover:bg-gray-50 dark:hover:bg-white/5 text-sm font-medium transition-all">
            Cancel
          </button>
          <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (instructor ? 'Save Changes' : 'Add Instructor')}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Role Form Modal ──────────────────────────────────────────────────────────
const RoleFormModal = ({ role, onClose, onSave }) => {
  const [form, setForm] = useState({ name: role?.name || '', code: role?.code || '', is_admin: role?.is_admin || false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    const result = role ? await updateRole(role.id, form) : await createRole(form);
    setLoading(false);
    if (result.ok) { onSave(role ? 'Role updated.' : 'Role created.'); }
    else { setError(Object.values(result.data).flat().join(' ')); }
  };

  return (
    <Modal title={role ? 'Edit Role' : 'Create Role'} onClose={onClose}>
      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm text-sub mb-1.5">Role Name *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className={inputCls} placeholder="e.g. Instructor" />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Code <span className="text-faint">(optional slug)</span></label>
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={inputCls} placeholder="e.g. instructor" />
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-black/6 dark:border-white/6">
          <input type="checkbox" id="is_admin" checked={form.is_admin} onChange={(e) => setForm({ ...form, is_admin: e.target.checked })}
            className="w-4 h-4 accent-violet-600 cursor-pointer" />
          <label htmlFor="is_admin" className="text-sm text-sub cursor-pointer">Mark as Admin role <span className="text-faint">(only one role can be admin)</span></label>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-sub hover:bg-gray-50 dark:hover:bg-white/5 text-sm font-medium transition-all">Cancel</button>
          <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (role ? 'Save Changes' : 'Create Role')}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Permission Picker Modal ──────────────────────────────────────────────────
const PermissionPickerModal = ({ role, onClose, onUpdated }) => {
  const [allPerms, setAllPerms]     = useState([]);
  const [search,   setSearch]       = useState('');
  const [rolePerms, setRolePerms]   = useState(new Set((role.permissions_detail || []).map((p) => p.id)));
  const [loadingId, setLoadingId]   = useState(null);
  const [fetching, setFetching]     = useState(false);

  useEffect(() => {
    setFetching(true);
    getDjangoPermissions(search).then(setAllPerms).catch(() => {}).finally(() => setFetching(false));
  }, [search]);

  const toggle = async (perm) => {
    setLoadingId(perm.id);
    const has = rolePerms.has(perm.id);
    const result = has ? await removeRolePermission(role.id, perm.id) : await addRolePermission(role.id, perm.id);
    setLoadingId(null);
    if (result.ok) {
      setRolePerms((prev) => {
        const next = new Set(prev);
        has ? next.delete(perm.id) : next.add(perm.id);
        return next;
      });
      onUpdated(result.data.role);
    }
  };

  return (
    <Modal title={`Permissions: ${role.name}`} onClose={onClose}>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search permissions…"
          className={inputCls + ' pl-9'} />
      </div>
      <div className="text-faint text-xs mb-3">{rolePerms.size} permission{rolePerms.size !== 1 ? 's' : ''} assigned</div>
      <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
        {fetching ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-violet-400 animate-spin" /></div>
        ) : allPerms.map((p) => {
          const has  = rolePerms.has(p.id);
          const busy = loadingId === p.id;
          return (
            <button key={p.id} onClick={() => toggle(p)} disabled={busy}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm transition-all ${
                has
                  ? 'bg-violet-100 dark:bg-violet-500/15 border border-violet-300 dark:border-violet-500/30 text-violet-700 dark:text-violet-300'
                  : 'bg-gray-50 dark:bg-white/[0.03] border border-black/6 dark:border-white/6 text-sub hover:border-violet-300 dark:hover:border-violet-500/30'
              }`}>
              <div className="text-left">
                <div className="font-medium leading-snug">{p.name}</div>
                <div className="text-faint text-xs">{p.app_label} · {p.codename}</div>
              </div>
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
                : has ? <CheckCircle className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                : <Plus className="w-3.5 h-3.5 flex-shrink-0 opacity-40" />}
            </button>
          );
        })}
      </div>
      <button onClick={onClose} className="mt-4 w-full py-3 rounded-xl border border-black/10 dark:border-white/10 text-sub hover:bg-gray-50 dark:hover:bg-white/5 text-sm font-medium transition-all">Done</button>
    </Modal>
  );
};

// ─── User Edit Modal ──────────────────────────────────────────────────────────
const UserEditModal = ({ targetUser, onClose, onSaved }) => {
  const [form, setForm] = useState({
    full_name: targetUser.full_name || '',
    phone_number: targetUser.phone_number || '',
    email: targetUser.email || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      const result = await updateUser(targetUser.id, fd);
      if (result.ok) { onSaved(result.data); }
      else { setError(Object.values(result.data).flat().join(' ')); }
    } catch { setError('Something went wrong.'); }
    finally { setLoading(false); }
  };

  return (
    <Modal title={`Edit User: ${targetUser.full_name || targetUser.email}`} onClose={onClose}>
      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm text-sub mb-1.5">Full Name</label>
          <input type="text" name="full_name" value={form.full_name} onChange={handle} className={inputCls} />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Email</label>
          <input type="email" name="email" value={form.email} onChange={handle} required className={inputCls} />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Phone Number</label>
          <input type="text" name="phone_number" value={form.phone_number} onChange={handle} className={inputCls} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-sub hover:bg-gray-50 dark:hover:bg-white/5 text-sm font-medium transition-all">
            Cancel
          </button>
          <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Assign Role Modal ────────────────────────────────────────────────────────
const AssignRoleModal = ({ user: targetUser, roles, onClose, onSaved }) => {
  const [selectedRole, setSelectedRole] = useState(targetUser.role ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    const result = await assignUserRole(targetUser.id, selectedRole === '' ? null : selectedRole);
    setLoading(false);
    if (result.ok) { onSaved(result.data.user); }
    else { setError(result.data?.detail || 'Failed to assign role.'); }
  };

  return (
    <Modal title={`Assign Role: ${targetUser.full_name || targetUser.email}`} onClose={onClose}>
      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm text-sub mb-1.5">Role</label>
          <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}
            className={inputCls}>
            <option value="" className="bg-white dark:bg-[#0d0d18] text-gray-900 dark:text-white">No Role</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id} className="bg-white dark:bg-[#0d0d18] text-gray-900 dark:text-white">{r.name}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-sub hover:bg-gray-50 dark:hover:bg-white/5 text-sm font-medium transition-all">Cancel</button>
          <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Assign Role'}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Admin Create User Modal ──────────────────────────────────────────────────
const AdminCreateUserModal = ({ onClose, onCreated, roles = [] }) => {
  const [form, setForm] = useState({
    email: '', full_name: '', password: '', user_type: 'student', role_id: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    const result = await adminCreateUser(form);
    setLoading(false);
    if (result.ok) { onCreated(result.data); }
    else { setError(result.data?.detail || 'Failed to create user account.'); }
  };

  return (
    <Modal title="Add Student / Teacher Account" onClose={onClose}>
      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-sm">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm text-sub mb-1.5">User Account Type *</label>
          <select value={form.user_type} onChange={(e) => setForm({ ...form, user_type: e.target.value })} className={inputCls}>
            <option value="student">Student (12–22 Years Old Track)</option>
            <option value="tutor">Teacher / Facilitator</option>
            <option value="admin">Administrator</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Full Name *</label>
          <input type="text" required placeholder="e.g. Courage Tsvangirai" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Email Address *</label>
          <input type="email" required placeholder="e.g. courage@bloomi.org" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Password *</label>
          <input type="password" required placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-sm text-sub mb-1.5">Assigned Role</label>
          <select value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })} className={inputCls}>
            <option value="">Default Permission Role</option>
            {roles.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-sub hover:bg-gray-50 dark:hover:bg-white/5 text-sm font-medium transition-all">Cancel</button>
          <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create User'}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
};

const TABS = [
  { id: 'overview',      label: 'Overview',                   icon: BarChart3     },
  { id: 'verifications', label: 'Registration Verifications', icon: UserCheck     },
  { id: 'users',         label: 'Users & Students',           icon: Users         },
  { id: 'courses',       label: 'Courses',                    icon: BookOpen      },
  { id: 'submissions',   label: 'Course Submissions',         icon: FileText      },
  { id: 'instructors',   label: 'Instructors',                icon: GraduationCap },
  { id: 'roles',         label: 'Roles',                      icon: ShieldCheck   },
  { id: 'enrollments',   label: 'Enrollments',                icon: ClipboardList },
];

// ─── Main Admin Component ─────────────────────────────────────────────────────
const Admin = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsFilter, setSubmissionsFilter] = useState('all');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectUserTarget, setRejectUserTarget] = useState(null);
  const [userEditModal, setUserEditModal] = useState(null);
  const [createUserModal, setCreateUserModal] = useState(false);
  const [instructors, setInstructors] = useState([]);
  const [roles, setRoles] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState({});
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [courseModal, setCourseModal] = useState(null);
  const [instructorModal, setInstructorModal] = useState(null);
  const [roleModal, setRoleModal] = useState(null);
  const [permModal, setPermModal] = useState(null);
  const [assignRoleModal, setAssignRoleModal] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user && !user.is_staff && !user.is_superuser) { navigate('/'); }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => { getAdminStats().then(setStats).catch(() => {}); }, [refreshKey]);

  useEffect(() => {
    if (tab === 'verifications') {
      setLoading((l) => ({ ...l, verifications: true }));
      getPendingVerifications().then(setPendingUsers).catch(() => {}).finally(() => setLoading((l) => ({ ...l, verifications: false })));
    }
    if (tab === 'users') {
      setLoading((l) => ({ ...l, users: true }));
      getUsers().then(setUsers).catch(() => {}).finally(() => setLoading((l) => ({ ...l, users: false })));
    }
    if (tab === 'courses') {
      setLoading((l) => ({ ...l, courses: true }));
      getAdminCourses().then(setCourses).catch(() => {}).finally(() => setLoading((l) => ({ ...l, courses: false })));
    }
    if (tab === 'instructors') {
      setLoading((l) => ({ ...l, instructors: true }));
      getAdminInstructors().then(setInstructors).catch(() => {}).finally(() => setLoading((l) => ({ ...l, instructors: false })));
    }
    if (tab === 'enrollments') {
      setLoading((l) => ({ ...l, enrollments: true }));
      getAdminEnrollments().then(setEnrollments).catch(() => {}).finally(() => setLoading((l) => ({ ...l, enrollments: false })));
    }
    if (tab === 'submissions') {
      setLoading((l) => ({ ...l, submissions: true }));
      getAdminCourseSubmissions().then((d) => setSubmissions(Array.isArray(d) ? d : [])).catch(() => {}).finally(() => setLoading((l) => ({ ...l, submissions: false })));
    }
    if (tab === 'roles' || tab === 'users' || tab === 'verifications') {
      setLoading((l) => ({ ...l, roles: true }));
      getRoles().then(setRoles).catch(() => {}).finally(() => setLoading((l) => ({ ...l, roles: false })));
    }
  }, [tab, refreshKey]);

  const handleToggleUser = async (id) => {
    const result = await toggleUserActive(id);
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, is_active: result.is_active } : u));
    showToast(result.message || 'User status updated.');
    setRefreshKey((k) => k + 1);
  };

  const handleToggleCourse = async (id) => {
    const result = await toggleCourseActive(id);
    setCourses((prev) => prev.map((c) => c.id === id ? { ...c, is_active: result.is_active } : c));
    showToast(result.message || 'Course status updated.');
    setRefreshKey((k) => k + 1);
  };

  const handleToggleInstructor = async (id) => {
    const result = await toggleInstructorActive(id);
    setInstructors((prev) => prev.map((i) => i.id === id ? { ...i, is_active: result.is_active } : i));
    showToast(result.message || 'Instructor status updated.');
    setRefreshKey((k) => k + 1);
  };

  const handleCourseSaved = (msg) => {
    setCourseModal(null); showToast(msg); setRefreshKey((k) => k + 1);
    if (tab !== 'courses') setTab('courses');
  };

  const handleInstructorSaved = (msg) => {
    setInstructorModal(null); showToast(msg); setRefreshKey((k) => k + 1);
    if (tab !== 'instructors') setTab('instructors');
  };

  const handleDeleteRole = async (id) => {
    const result = await deleteRole(id);
    if (result.ok) { setRoles((prev) => prev.filter((r) => r.id !== id)); showToast('Role deleted.'); }
    else { showToast(result.data?.detail || 'Cannot delete this role.', 'error'); }
  };

  const handleRoleSaved = (msg) => {
    setRoleModal(null); showToast(msg); setRefreshKey((k) => k + 1);
  };

  const handlePermUpdated = (updatedRole) => {
    setRoles((prev) => prev.map((r) => r.id === updatedRole.id ? updatedRole : r));
  };

  const handleRoleAssigned = (updatedUser) => {
    setUsers((prev) => prev.map((u) => u.id === updatedUser.id ? updatedUser : u));
    setAssignRoleModal(null);
    showToast('Role assigned successfully.');
  };

  const handleVerifyUser = async (id) => {
    const { ok, data } = await verifyUser(id);
    if (ok) {
      setPendingUsers((prev) => prev.filter((u) => u.id !== id));
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, verification_status: 'verified', is_active: true } : u));
      showToast('User registration verified and approved.');
      setRefreshKey((k) => k + 1);
    } else {
      showToast(data?.detail || 'Failed to verify user.', 'error');
    }
  };

  const handleRejectUser = async () => {
    if (!rejectUserTarget) return;
    const { ok, data } = await rejectUser(rejectUserTarget.id, rejectReason);
    if (ok) {
      setPendingUsers((prev) => prev.filter((u) => u.id !== rejectUserTarget.id));
      setUsers((prev) => prev.map((u) => u.id === rejectUserTarget.id ? { ...u, verification_status: 'rejected' } : u));
      showToast('Registration rejected.');
      setRefreshKey((k) => k + 1);
    } else {
      showToast(data?.detail || 'Failed to reject.', 'error');
    }
    setRejectUserTarget(null); setRejectReason('');
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to permanently remove this user account?')) return;
    const { ok, data } = await adminDeleteUser(id);
    if (ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setPendingUsers((prev) => prev.filter((u) => u.id !== id));
      showToast('User account deleted.');
      setRefreshKey((k) => k + 1);
    } else {
      showToast(data?.detail || 'Failed to delete user.', 'error');
    }
  };

  const handleUserCreated = (newUser) => {
    setUsers((prev) => [newUser, ...prev]);
    setCreateUserModal(false);
    showToast('New user account created successfully.');
    setRefreshKey((k) => k + 1);
  };

  const handleApproveCourse = async (id) => {
    const { ok, data } = await approveCourse(id);
    if (ok) {
      setSubmissions((prev) => prev.map((c) => c.id === id ? { ...c, status: 'approved', is_active: true } : c));
      showToast('Course approved and published.');
    } else showToast(data?.error ?? 'Failed to approve.', 'error');
  };

  const handleRejectCourse = async () => {
    if (!rejectTarget) return;
    const { ok, data } = await rejectCourse(rejectTarget.id, rejectReason);
    if (ok) {
      setSubmissions((prev) => prev.map((c) => c.id === rejectTarget.id ? { ...c, status: 'rejected', rejection_reason: rejectReason } : c));
      showToast('Course rejected.');
    } else showToast(data?.error ?? 'Failed to reject.', 'error');
    setRejectTarget(null); setRejectReason('');
  };

  const handleUserSaved = (updatedUser) => {
    setUsers((prev) => prev.map((u) => u.id === updatedUser.id ? updatedUser : u));
    setUserEditModal(null);
    showToast('User details updated.');
  };

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const filterBy = (items, keys) =>
    items.filter((item) => keys.some((k) => String(item[k] ?? '').toLowerCase().includes(search.toLowerCase())));

  if (!user) return null;

  const searchInputCls = 'bg-gray-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:border-violet-500 transition-all';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#050508] flex font-encode">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-black/8 dark:border-white/8 bg-white/80 dark:bg-black/30 backdrop-blur-xl fixed top-0 left-0 h-screen z-40">
        <div className="p-6 border-b border-black/8 dark:border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-700 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-gray-900 dark:text-white font-bold text-sm">Admin Panel</div>
              <div className="text-faint text-xs">Bloomi Management</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                tab === id
                  ? 'bg-violet-100 dark:bg-violet-600/20 text-violet-700 dark:text-violet-300 border border-violet-300 dark:border-violet-500/30'
                  : 'text-sub hover:text-main hover:bg-gray-100 dark:hover:bg-white/5'
              }`}>
              <Icon className="w-4 h-4" />
              <span className="truncate">{label}</span>
              {id === 'verifications' && pendingUsers.length > 0 && (
                <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black">
                  {pendingUsers.length}
                </span>
              )}
              {tab === id && id !== 'verifications' && <ChevronRight className="w-4 h-4 ml-auto" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-black/8 dark:border-white/8 space-y-2">
          <div className="px-4 py-3 rounded-xl bg-gray-100 dark:bg-white/4 border border-black/8 dark:border-white/8">
            <div className="text-gray-800 dark:text-white/80 text-sm font-medium truncate">{user.full_name || user.email}</div>
            <div className="text-faint text-xs">{user.is_superuser ? 'Superuser' : 'Staff'}</div>
          </div>
          <button onClick={toggle} className="w-full px-4 py-2.5 rounded-xl text-sm text-sub hover:text-main hover:bg-gray-100 dark:hover:bg-white/5 transition-all text-left flex items-center gap-2">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {dark ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button onClick={() => navigate('/')} className="w-full px-4 py-2.5 rounded-xl text-sm text-sub hover:text-main hover:bg-gray-100 dark:hover:bg-white/5 transition-all text-left">
            ← Back to Site
          </button>
          <button onClick={handleLogout}
            className="w-full px-4 py-2.5 rounded-xl text-sm text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border border-transparent hover:border-red-200 dark:hover:border-red-500/20 transition-all flex items-center gap-2">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-black/60 backdrop-blur-xl border-b border-black/8 dark:border-white/8 px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-gray-900 dark:text-white font-bold text-lg capitalize">{tab === 'overview' ? 'Dashboard Overview' : tab === 'verifications' ? 'Registration Verifications Queue' : tab}</h1>
            <p className="text-faint text-xs">Bloomi Admin · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setRefreshKey((k) => k + 1)}
              className="p-2 rounded-xl text-sub hover:text-main hover:bg-gray-100 dark:hover:bg-white/8 transition-all" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="flex lg:hidden gap-1">
              {TABS.map(({ id, icon: Icon }) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`p-2 rounded-xl transition-all ${tab === id ? 'bg-violet-100 dark:bg-violet-600/20 text-violet-700 dark:text-violet-300' : 'text-sub hover:text-main hover:bg-gray-100 dark:hover:bg-white/8'}`}>
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="p-6">
          <AnimatePresence mode="wait">

            {/* ── Overview ── */}
            {tab === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <StatCard label="Total Users"          value={stats?.total_users}          sub={`${stats?.active_users ?? '-'} active`}       icon={Users}         color="bg-violet-600" />
                  <StatCard label="Total Courses"        value={stats?.total_courses}        sub={`${stats?.active_courses ?? '-'} active`}      icon={BookOpen}      color="bg-cyan-600" />
                  <StatCard label="Enrollments"          value={stats?.total_enrollments}    sub={`${stats?.active_enrollments ?? '-'} active`}  icon={ClipboardList} color="bg-emerald-600" />
                  <StatCard label="Pending Verifications" value={pendingUsers?.length || 0}   sub="Requires review"                              icon={UserCheck}     color="bg-amber-600" />
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Verify Registrations',   desc: 'Approve or reject student/tutor signups', tab: 'verifications', icon: UserCheck,     color: 'bg-amber-600' },
                    { label: 'Manage Users',           desc: 'Add, edit, or remove accounts',           tab: 'users',         icon: Users,         color: 'bg-violet-700' },
                    { label: 'Course Submissions',     desc: 'Approve or reject submitted courses',     tab: 'submissions',   icon: FileText,      color: 'bg-indigo-600' },
                    { label: 'Manage Courses',         desc: 'Create, edit and toggle courses',         tab: 'courses',       icon: BookOpen,      color: 'bg-sky-700' },
                  ].map(({ label, desc, tab: t, icon: Icon, color }) => (
                    <motion.button key={t} onClick={() => setTab(t)} whileHover={{ y: -4 }}
                      className="text-left p-6 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl hover:border-black/15 dark:hover:border-white/15 transition-all duration-200 group">
                      <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center mb-4`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="text-gray-900 dark:text-white font-semibold mb-1 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">{label}</div>
                      <div className="text-sub text-sm">{desc}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Registration Verifications Queue ── */}
            {tab === 'verifications' && (
              <motion.div key="verifications" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {/* Reject User reason modal */}
                <AnimatePresence>
                  {rejectUserTarget && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setRejectUserTarget(null)}>
                      <motion.div initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md bg-white dark:bg-[#0d0d18] border border-black/10 dark:border-white/10 rounded-3xl p-8 shadow-2xl">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Reject Registration</h2>
                        <p className="text-sm text-sub mb-4">Rejecting registration for: <span className="font-medium text-main">{rejectUserTarget.full_name || rejectUserTarget.email}</span></p>
                        <label className="text-xs font-medium text-sub mb-1.5 block">Rejection Feedback Reason</label>
                        <textarea className={inputCls + ' min-h-[80px] resize-none mb-4 w-full'} placeholder="Explain why the registration was not approved…" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
                        <div className="flex gap-3">
                          <button onClick={() => setRejectUserTarget(null)} className="flex-1 py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-sm font-medium text-sub hover:text-main transition-all">Cancel</button>
                          <button onClick={handleRejectUser} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold">Reject</button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-base font-bold text-gray-900 dark:text-white">Pending Registration Queue</h2>
                    <p className="text-xs text-sub mt-0.5">Review and verify student & teacher credentials for platform access</p>
                  </div>
                  <div className="text-sub text-sm">{pendingUsers.length} pending</div>
                </div>

                {loading.verifications ? (
                  <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : pendingUsers.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-white/[0.02] border border-black/8 dark:border-white/8 rounded-3xl">
                    <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3 opacity-60" />
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">All registrations up to date!</h3>
                    <p className="text-xs text-sub">There are no pending accounts waiting for admin verification.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingUsers.map((u) => (
                      <motion.div key={u.id} layout
                        className="flex flex-wrap items-center justify-between p-5 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl hover:border-black/15 dark:hover:border-white/15 transition-all gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-12 rounded-full bg-violet-700 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                            {(u.full_name || u.email).charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-sm text-gray-900 dark:text-white">{u.full_name || 'No Name Provided'}</span>
                              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30">
                                {u.user_type === 'tutor' ? 'Teacher / Facilitator' : 'Student (12-22)'}
                              </span>
                            </div>
                            <div className="text-xs text-sub">{u.email} · Registered {new Date(u.created_at || Date.now()).toLocaleDateString()}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <motion.button
                            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            onClick={() => handleVerifyUser(u.id)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Verify & Approve</span>
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            onClick={() => { setRejectUserTarget(u); setRejectReason(''); }}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-100 dark:bg-red-500/10 hover:bg-red-200 text-red-600 dark:text-red-400 font-bold text-xs border border-red-200 dark:border-red-500/20"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Users & Students ── */}
            {tab === 'users' && (
              <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…"
                      className={searchInputCls + ' w-72'} />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 hover:text-gray-700 dark:hover:text-white"><X className="w-4 h-4" /></button>}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setCreateUserModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold shadow-md"
                  >
                    <Plus className="w-4 h-4" /> Add Student / Teacher
                  </motion.button>
                </div>
                {loading.users ? (
                  <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : (
                  <div className="space-y-2">
                    {filterBy(users, ['full_name', 'email']).map((u) => (
                      <motion.div key={u.id} layout
                        className="flex items-center justify-between p-4 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl hover:border-black/15 dark:hover:border-white/15 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-violet-700 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-sm font-bold">{(u.full_name || u.email).charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-900 dark:text-white font-medium text-sm">{u.full_name || '-'}</span>
                              <span className="px-2 py-0.2 rounded-full text-[10px] font-extrabold bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                                {u.user_type === 'tutor' ? 'Teacher' : u.user_type === 'admin' ? 'Admin' : 'Student (12-22)'}
                              </span>
                            </div>
                            <div className="text-faint text-xs">{u.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          {u.verification_status === 'pending' && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 text-xs font-medium">Pending Verification</span>
                          )}
                          {u.is_superuser && <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 text-xs font-medium">Superuser</span>}
                          {u.is_staff && !u.is_superuser && <span className="px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 border border-violet-300 dark:border-violet-500/30 text-xs font-medium">Staff</span>}
                          {u.role_name && <span className="px-2.5 py-1 rounded-full bg-cyan-100 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30 text-xs font-medium">{u.role_name}</span>}
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                            u.is_active
                              ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/30'
                              : 'bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/30'
                          }`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                          
                          <motion.button onClick={() => setUserEditModal(u)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            className="p-2 rounded-xl text-sub hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 border border-black/8 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/20 transition-all" title="Edit User">
                            <Edit2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button onClick={() => setAssignRoleModal(u)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            className="p-2 rounded-xl text-sub hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 border border-black/8 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/20 transition-all" title="Assign Role">
                            <Key className="w-4 h-4" />
                          </motion.button>
                          {!u.is_superuser && (
                            <>
                              <motion.button onClick={() => handleToggleUser(u.id)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                className={`p-2 rounded-xl transition-all ${
                                  u.is_active
                                    ? 'text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border border-red-200 dark:border-red-500/20'
                                    : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20'
                                }`}>
                                {u.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                              </motion.button>

                              <motion.button onClick={() => handleDeleteUser(u.id)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 border border-red-200 dark:border-red-500/20 transition-all" title="Remove User">
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {filterBy(users, ['full_name', 'email']).length === 0 && (
                      <div className="text-center py-20 text-faint">No users match your search.</div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Courses ── */}
            {tab === 'courses' && (
              <motion.div key="courses" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses…"
                      className={searchInputCls + ' w-72'} />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 hover:text-gray-700 dark:hover:text-white"><X className="w-4 h-4" /></button>}
                  </div>
                  <motion.button onClick={() => setCourseModal('create')} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold">
                    <Plus className="w-4 h-4" /> New Course
                  </motion.button>
                </div>
                {loading.courses ? (
                  <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : (
                  <div className="space-y-3">
                    {filterBy(courses, ['title', 'description']).map((c) => {
                      const imgSrc = c.image ? (c.image.startsWith('http') ? c.image : `${BASE_URL}${c.image}`) : null;
                      return (
                        <motion.div key={c.id} layout
                          className="flex items-center justify-between p-5 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl hover:border-black/15 dark:hover:border-white/15 transition-all">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-14 h-14 rounded-xl flex-shrink-0 overflow-hidden border border-black/8 dark:border-white/10 bg-violet-50 dark:bg-violet-900/30">
                              {imgSrc ? (
                                <img src={imgSrc} alt={c.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ImageIcon className="w-6 h-6 text-gray-300 dark:text-white/30" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-gray-900 dark:text-white font-medium text-sm truncate">{c.title}</div>
                              <div className="flex items-center gap-3 mt-1 text-xs text-sub">
                                <span className="capitalize">{c.level}</span>
                                <span>·</span>
                                <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{parseFloat(c.price || 0).toFixed(0)}</span>
                                <span>·</span>
                                <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400" />{c.average_rating ?? 'N/A'}</span>
                                <span>·</span>
                                <span>{c.enrollment_count ?? 0} enrolled</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                              c.is_active
                                ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/30'
                                : 'bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/30'
                            }`}>{c.is_active ? 'Active' : 'Inactive'}</span>
                            <motion.button onClick={() => setCourseModal(c)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              className="p-2 rounded-xl text-sub hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 border border-black/8 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/20 transition-all">
                              <Edit2 className="w-4 h-4" />
                            </motion.button>
                            <motion.button onClick={() => handleToggleCourse(c.id)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              className={`p-2 rounded-xl border transition-all ${
                                c.is_active
                                  ? 'text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border-red-200 dark:border-red-500/20'
                                  : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'
                              }`}>
                              {c.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    })}
                    {filterBy(courses, ['title', 'description']).length === 0 && (
                      <div className="text-center py-20 text-faint">
                        {courses.length === 0 ? 'No courses yet. Create one!' : 'No courses match your search.'}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Instructors ── */}
            {tab === 'instructors' && (
              <motion.div key="instructors" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search instructors…"
                      className={searchInputCls + ' w-72'} />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 hover:text-gray-700 dark:hover:text-white"><X className="w-4 h-4" /></button>}
                  </div>
                  <motion.button onClick={() => setInstructorModal('create')} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold">
                    <Plus className="w-4 h-4" /> Add Instructor
                  </motion.button>
                </div>
                {loading.instructors ? (
                  <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : (
                  <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filterBy(instructors, ['name', 'role']).map((inst) => {
                      const photoSrc = inst.photo ? (inst.photo.startsWith('http') ? inst.photo : `${BASE_URL}${inst.photo}`) : null;
                      return (
                        <motion.div key={inst.id} layout
                          className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl overflow-hidden hover:border-black/15 dark:hover:border-white/15 transition-all">
                          {/* Photo */}
                          <div className="relative h-48 bg-violet-50 dark:bg-violet-900/30">
                            {photoSrc ? (
                              <img src={photoSrc} alt={inst.name} className="w-full h-full object-cover object-center" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <UserCircle2 className="w-16 h-16 text-gray-300 dark:text-white/20" />
                              </div>
                            )}
                            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white dark:from-[#050508] to-transparent pointer-events-none" />
                            <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur-sm border border-black/8 dark:border-white/10 text-xs">
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              <span className="text-amber-600 dark:text-amber-400 font-semibold">{parseFloat(inst.rating || 0).toFixed(1)}</span>
                            </div>
                            <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium border ${
                              inst.is_active
                                ? 'bg-emerald-100/90 dark:bg-emerald-500/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40'
                                : 'bg-red-100/90 dark:bg-red-500/30 text-red-700 dark:text-red-300 border-red-300 dark:border-red-500/40'
                            }`}>{inst.is_active ? 'Active' : 'Inactive'}</span>
                          </div>

                          <div className="p-4">
                            <div className="text-gray-900 dark:text-white font-semibold text-sm">{inst.name}</div>
                            <div className="text-sub text-xs mb-2">{inst.role}</div>

                            {inst.tags_list && inst.tags_list.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {inst.tags_list.slice(0, 3).map((t) => (
                                  <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/10 border border-violet-300 dark:border-violet-500/20 text-violet-700 dark:text-violet-400">{t}</span>
                                ))}
                              </div>
                            )}

                            <div className="text-faint text-xs mb-4 flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {(inst.students_count || 0).toLocaleString()} students
                            </div>

                            <div className="flex gap-2">
                              <motion.button onClick={() => setInstructorModal(inst)} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium text-sub hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 border border-black/8 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/20 transition-all">
                                <Edit2 className="w-3.5 h-3.5" /> Edit
                              </motion.button>
                              <motion.button onClick={() => handleToggleInstructor(inst.id)} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                                  inst.is_active
                                    ? 'text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border-red-200 dark:border-red-500/20'
                                    : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'
                                }`}>
                                {inst.is_active ? <><ToggleRight className="w-3.5 h-3.5" /> Deactivate</> : <><ToggleLeft className="w-3.5 h-3.5" /> Activate</>}
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                    {filterBy(instructors, ['name', 'role']).length === 0 && (
                      <div className="col-span-full text-center py-20 text-faint">
                        {instructors.length === 0 ? 'No instructors yet. Add one!' : 'No instructors match your search.'}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Roles ── */}
            {tab === 'roles' && (
              <motion.div key="roles" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                  <div>
                    <h2 className="text-gray-900 dark:text-white font-semibold">Roles & Permissions</h2>
                    <p className="text-faint text-xs mt-0.5">Create roles and attach Django permissions to them</p>
                  </div>
                  <motion.button onClick={() => setRoleModal('create')} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold">
                    <Plus className="w-4 h-4" /> Create Role
                  </motion.button>
                </div>
                {loading.roles ? (
                  <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : roles.length === 0 ? (
                  <div className="text-center py-20 text-faint">No roles yet. Create one to get started.</div>
                ) : (
                  <div className="space-y-4">
                    {roles.map((role) => (
                      <motion.div key={role.id} layout
                        className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-5 hover:border-black/15 dark:hover:border-white/15 transition-all">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-700 flex items-center justify-center">
                              <ShieldCheck className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="text-gray-900 dark:text-white font-semibold">{role.name}</div>
                              <div className="flex items-center gap-2 mt-0.5">
                                {role.code && <span className="text-faint text-xs font-mono">{role.code}</span>}
                                {role.is_admin && <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 text-xs">Admin</span>}
                                <span className="text-faint text-xs">{role.user_count} user{role.user_count !== 1 ? 's' : ''}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <motion.button onClick={() => setPermModal(role)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              className="p-2 rounded-xl text-sub hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 border border-black/8 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/20 transition-all" title="Manage permissions">
                              <Key className="w-4 h-4" />
                            </motion.button>
                            <motion.button onClick={() => setRoleModal(role)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              className="p-2 rounded-xl text-sub hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 border border-black/8 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/20 transition-all">
                              <Edit2 className="w-4 h-4" />
                            </motion.button>
                            <motion.button onClick={() => handleDeleteRole(role.id)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              className="p-2 rounded-xl text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border border-red-200 dark:border-red-500/20 transition-all">
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>

                        {/* Permission badges */}
                        {role.permissions_detail && role.permissions_detail.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {role.permissions_detail.slice(0, 12).map((p) => (
                              <span key={p.id} className="text-xs px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-500/10 border border-violet-300 dark:border-violet-500/20 text-violet-700 dark:text-violet-400 font-mono">
                                {p.codename}
                              </span>
                            ))}
                            {role.permissions_detail.length > 12 && (
                              <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8 text-sub">
                                +{role.permissions_detail.length - 12} more
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-faint text-xs">No permissions assigned. Click the key icon to add some.</p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Course Submissions ── */}
            {tab === 'submissions' && (
              <motion.div key="submissions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {/* Reject reason modal */}
                <AnimatePresence>
                  {rejectTarget && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
                      onClick={() => setRejectTarget(null)}>
                      <motion.div initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md bg-white dark:bg-[#0d0d18] border border-black/10 dark:border-white/10 rounded-3xl p-8 shadow-2xl">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Reject Course</h2>
                        <p className="text-sm text-sub mb-4">Rejecting: <span className="font-medium text-main">"{rejectTarget.title}"</span></p>
                        <label className="text-xs font-medium text-sub mb-1.5 block">Reason (optional)</label>
                        <textarea className={inputCls + ' min-h-[80px] resize-none mb-4 w-full'} placeholder="Tell the instructor why…" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
                        <div className="flex gap-3">
                          <button onClick={() => setRejectTarget(null)} className="flex-1 py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-sm font-medium text-sub hover:text-main transition-all">Cancel</button>
                          <button onClick={handleRejectCourse} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold">Reject</button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Filter bar */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  {['all', 'pending', 'approved', 'rejected', 'draft'].map((s) => (
                    <button key={s} onClick={() => setSubmissionsFilter(s)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${submissionsFilter === s ? 'bg-violet-600 text-white' : 'bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 text-sub hover:text-main'}`}>
                      {s === 'all' ? 'All' : s}
                      {s !== 'all' && (
                        <span className="ml-1.5 text-xs opacity-70">({submissions.filter((c) => c.status === s).length})</span>
                      )}
                    </button>
                  ))}
                  <div className="ml-auto text-sub text-sm">{submissions.filter((c) => submissionsFilter === 'all' || c.status === submissionsFilter).length} courses</div>
                </div>

                {loading.submissions ? (
                  <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : (
                  <div className="space-y-3">
                    {submissions
                      .filter((c) => submissionsFilter === 'all' || c.status === submissionsFilter)
                      .map((course) => (
                        <motion.div key={course.id} layout
                          className="flex flex-wrap items-center gap-3 p-5 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl hover:border-black/12 dark:hover:border-white/12 transition-all">
                          {course.image && (
                            <img src={course.image.startsWith('http') ? course.image : `${BASE_URL}${course.image}`} alt={course.title}
                              className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-gray-900 dark:text-white font-semibold text-sm">{course.title}</span>
                              <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize ${
                                course.status === 'approved' ? 'bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400' :
                                course.status === 'pending'  ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400' :
                                course.status === 'rejected' ? 'bg-rose-100 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400' :
                                                              'bg-gray-100 dark:bg-white/8 text-gray-600 dark:text-gray-400'
                              }`}>{course.status}</span>
                              <span className="text-xs text-faint capitalize">{course.level}</span>
                              <span className="text-xs font-semibold text-main">${course.price}</span>
                            </div>
                            <p className="text-xs text-sub line-clamp-1">{course.description}</p>
                            <p className="text-xs text-faint mt-0.5">
                              By {course.submitted_by_detail?.full_name ?? course.submitted_by_detail?.email ?? 'Unknown'} · {new Date(course.created_at).toLocaleDateString()}
                            </p>
                            {course.rejection_reason && (
                              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">Reason: {course.rejection_reason}</p>
                            )}
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            {course.status !== 'approved' && (
                              <button onClick={() => handleApproveCourse(course.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 transition-colors">
                                <CheckCircle className="w-3.5 h-3.5" /> Approve
                              </button>
                            )}
                            {course.status !== 'rejected' && (
                              <button onClick={() => { setRejectTarget(course); setRejectReason(''); }}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-xs font-semibold hover:bg-red-200 dark:hover:bg-red-500/20 transition-colors">
                                <X className="w-3.5 h-3.5" /> Reject
                              </button>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    {submissions.filter((c) => submissionsFilter === 'all' || c.status === submissionsFilter).length === 0 && (
                      <div className="text-center py-20 text-faint">No course submissions found.</div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {tab === 'enrollments' && (
              <motion.div key="enrollments" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by student or course…"
                      className={searchInputCls + ' w-80'} />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30 hover:text-gray-700 dark:hover:text-white"><X className="w-4 h-4" /></button>}
                  </div>
                  <div className="text-sub text-sm">{enrollments.length} total</div>
                </div>
                {loading.enrollments ? (
                  <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : (
                  <div className="space-y-2">
                    {enrollments.filter((e) => {
                      const s = search.toLowerCase();
                      return (
                        (e.student_detail?.full_name || e.student_detail?.email || '').toLowerCase().includes(s) ||
                        (e.course_detail?.title || '').toLowerCase().includes(s)
                      );
                    }).map((e) => (
                      <motion.div key={e.id} layout
                        className="flex items-center justify-between p-4 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl hover:border-black/12 dark:hover:border-white/12 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-9 h-9 rounded-full bg-violet-700 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-xs font-bold">{((e.student_detail?.full_name || e.student_detail?.email) ?? '?').charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <div className="text-gray-900 dark:text-white font-medium text-sm">
                              {e.student_detail?.full_name || e.student_detail?.email || `Student #${e.student}`}
                            </div>
                            <div className="text-faint text-xs">
                              enrolled in <span className="text-sub">{e.course_detail?.title || `Course #${e.course}`}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {e.has_completed && (
                            <span className="px-2.5 py-1 rounded-full bg-cyan-100 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30 text-xs font-medium">Completed</span>
                          )}
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                            e.is_active
                              ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/30'
                              : 'bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/30'
                          }`}>{e.is_active ? 'Active' : 'Inactive'}</span>
                          <span className="text-faint text-xs">{new Date(e.created_at).toLocaleDateString()}</span>
                        </div>
                      </motion.div>
                    ))}
                    {enrollments.length === 0 && <div className="text-center py-20 text-faint">No enrollments yet.</div>}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {courseModal && (
          <CourseFormModal course={courseModal === 'create' ? null : courseModal} onClose={() => setCourseModal(null)} onSave={handleCourseSaved} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {instructorModal && (
          <InstructorFormModal instructor={instructorModal === 'create' ? null : instructorModal} onClose={() => setInstructorModal(null)} onSave={handleInstructorSaved} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {roleModal && (
          <RoleFormModal role={roleModal === 'create' ? null : roleModal} onClose={() => setRoleModal(null)} onSave={handleRoleSaved} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {permModal && (
          <PermissionPickerModal role={permModal} onClose={() => setPermModal(null)} onUpdated={handlePermUpdated} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {assignRoleModal && (
          <AssignRoleModal user={assignRoleModal} roles={roles} onClose={() => setAssignRoleModal(null)} onSaved={handleRoleAssigned} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {userEditModal && (
          <UserEditModal targetUser={userEditModal} onClose={() => setUserEditModal(null)} onSaved={handleUserSaved} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {createUserModal && (
          <AdminCreateUserModal
            roles={roles}
            onClose={() => setCreateUserModal(false)}
            onCreated={handleUserCreated}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
