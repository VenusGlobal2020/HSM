import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, Users as UsersIcon, Calendar, KeyRound, Eye, EyeOff } from "lucide-react";
import { toast } from "react-hot-toast";
import { api } from "../../utils/api";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { InputField } from "../ui/Form";
import ListShell from "../ui/ListShell";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import { EmptyState } from "../ui/Feedback";
import PageHeader from "../ui/PageHeader";

/**
 * Generic "create + manage accounts" page used by every role in the
 * hierarchy (master -> super_admin -> base_admin -> admin -> view_admin).
 * Each caller just supplies its own endpoints/labels - this removes ~4
 * near-identical 500+ line page files that previously had to be kept in
 * sync by hand.
 */
export default function RoleUserManager({
  entityLabel,
  entityLabelPlural,
  createEndpoint,
  listEndpoint,
  showExpiry = false,
  passwordChange = null, // { endpoint, idField }
  icon: Icon = UsersIcon,
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("create");
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({ username: "", password: "", expiry: "" });

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });

  const [expiryModal, setExpiryModal] = useState({ open: false, id: "", newExpiry: "" });
  const [passwordModal, setPasswordModal] = useState({ open: false, id: "", newPassword: "", show: false });
  const [savingModal, setSavingModal] = useState(false);

  const fetchUsers = useCallback(
    async (page = pagination.page) => {
      setLoadingUsers(true);
      try {
        const res = await api.get(`${listEndpoint}?search=${search}&page=${page}&limit=${pagination.limit}`);
        setUsers(res.data.superAdmins || res.data.users || []);
        setPagination({
          page: res.data.page ?? page,
          limit: res.data.limit ?? pagination.limit,
          total: res.data.total ?? 0,
          totalPages: res.data.totalPages ?? 0,
        });
      } catch {
        toast.error(`Failed to load ${entityLabelPlural.toLowerCase()}`);
      } finally {
        setLoadingUsers(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [listEndpoint, search, pagination.limit]
  );

  useEffect(() => {
    if (activeTab === "users") fetchUsers(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password || (showExpiry && !formData.expiry)) {
      toast.error("Please fill in all required fields");
      return;
    }
    setCreating(true);
    try {
      await api.post(createEndpoint, formData);
      toast.success(`${entityLabel} created successfully`);
      setFormData({ username: "", password: "", expiry: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to create ${entityLabel.toLowerCase()}`);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateExpiry = async () => {
    if (!expiryModal.newExpiry) return toast.error("Select an expiry date");
    setSavingModal(true);
    try {
      await api.put("/super-admin/update-expiry", {
        superAdminId: expiryModal.id,
        expiry: expiryModal.newExpiry,
      });
      toast.success("Expiry updated");
      setExpiryModal({ open: false, id: "", newExpiry: "" });
      fetchUsers(pagination.page);
    } catch {
      toast.error("Failed to update expiry");
    } finally {
      setSavingModal(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordModal.newPassword || passwordModal.newPassword.length < 4) {
      return toast.error("Enter a password with at least 4 characters");
    }
    setSavingModal(true);
    try {
      await api.put(passwordChange.endpoint, {
        [passwordChange.idField]: passwordModal.id,
        newPassword: passwordModal.newPassword,
      });
      toast.success("Password updated");
      setPasswordModal({ open: false, id: "", newPassword: "", show: false });
    } catch {
      toast.error("Failed to update password");
    } finally {
      setSavingModal(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader icon={Icon} title={`Manage ${entityLabelPlural}`} subtitle={`Create and oversee ${entityLabelPlural.toLowerCase()} accounts`} />

      <div className="mb-5 flex gap-2 rounded-xl bg-ink-100 p-1 dark:bg-ink-800">
        <button
          onClick={() => setActiveTab("create")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
            activeTab === "create" ? "bg-white text-accent-700 shadow-sm dark:bg-ink-900 dark:text-accent-300" : "text-ink-500 dark:text-ink-400"
          }`}
        >
          <UserPlus size={16} /> Create
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
            activeTab === "users" ? "bg-white text-accent-700 shadow-sm dark:bg-ink-900 dark:text-accent-300" : "text-ink-500 dark:text-ink-400"
          }`}
        >
          <UsersIcon size={16} /> {entityLabelPlural}
        </button>
      </div>

      {activeTab === "create" && (
        <Card className="p-6">
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Username"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="e.g. lucknow_admin"
            />
            <InputField
              label="Password"
              type="text"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Temporary password"
            />
            {showExpiry && (
              <InputField
                label="Account expiry"
                type="date"
                required
                value={formData.expiry}
                onChange={(e) => setFormData({ ...formData, expiry: e.target.value })}
              />
            )}
            <div className="sm:col-span-2">
              <Button type="submit" icon={UserPlus} loading={creating} className="w-full sm:w-auto">
                Create {entityLabel}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {activeTab === "users" && (
        <ListShell
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by username"
          loading={loadingUsers}
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          itemLabel={entityLabelPlural.toLowerCase()}
          onPageChange={(p) => fetchUsers(p)}
        >
          {users.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={UsersIcon} title={`No ${entityLabelPlural.toLowerCase()} found`} description="Try adjusting your search." />
            </div>
          ) : (
            <div className="divide-y divide-ink-200 dark:divide-ink-800">
              {users.map((u) => (
                <div
                  key={u._id}
                  onClick={() => navigate(`/user-info/profile-page-user-watch/${u._id}`)}
                  className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-ink-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-ink-800/50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-100 font-semibold text-accent-700 dark:bg-accent-900/30 dark:text-accent-300">
                      {u.username?.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">{u.username}</p>
                      <Badge variant="accent" className="mt-1 capitalize">{u.role?.replace("_", " ")}</Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {u.expiry && (
                      <span className="flex items-center gap-1.5 text-xs text-ink-500 dark:text-ink-400">
                        <Calendar size={13} /> {u.expiry?.substring(0, 10)}
                      </span>
                    )}
                    {showExpiry && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpiryModal({ open: true, id: u._id, newExpiry: u.expiry?.substring(0, 10) || "" });
                        }}
                      >
                        Change expiry
                      </Button>
                    )}
                    {passwordChange && (
                      <Button
                        size="sm"
                        variant="outline"
                        icon={KeyRound}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPasswordModal({ open: true, id: u._id, newPassword: "", show: false });
                        }}
                      >
                        Password
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ListShell>
      )}

      {/* Expiry modal */}
      <Modal open={expiryModal.open} onClose={() => setExpiryModal({ open: false, id: "", newExpiry: "" })} title="Update account expiry" icon={Calendar}>
        <InputField
          label="New expiry date"
          type="date"
          value={expiryModal.newExpiry}
          onChange={(e) => setExpiryModal({ ...expiryModal, newExpiry: e.target.value })}
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setExpiryModal({ open: false, id: "", newExpiry: "" })}>Cancel</Button>
          <Button onClick={handleUpdateExpiry} loading={savingModal}>Save</Button>
        </div>
      </Modal>

      {/* Password modal */}
      <Modal open={passwordModal.open} onClose={() => setPasswordModal({ open: false, id: "", newPassword: "", show: false })} title="Change password" icon={KeyRound}>
        <div className="relative">
          <InputField
            label="New password"
            type={passwordModal.show ? "text" : "password"}
            value={passwordModal.newPassword}
            onChange={(e) => setPasswordModal({ ...passwordModal, newPassword: e.target.value })}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setPasswordModal({ ...passwordModal, show: !passwordModal.show })}
            className="absolute right-3 top-9 text-ink-400 hover:text-accent-600"
          >
            {passwordModal.show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setPasswordModal({ open: false, id: "", newPassword: "", show: false })}>Cancel</Button>
          <Button onClick={handleChangePassword} loading={savingModal}>Update</Button>
        </div>
      </Modal>
    </div>
  );
}
