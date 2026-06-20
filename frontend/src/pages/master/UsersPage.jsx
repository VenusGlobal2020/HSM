import { useState, useEffect, useCallback } from 'react';
import { Users, Calendar } from 'lucide-react';
import { api } from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import ListShell from '../../components/ui/ListShell';
import Badge from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/Feedback';

export default function UsersPage() {
    const nav = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchUsers = useCallback(async (pageToFetch) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page: pageToFetch, limit, search });
            const { data } = await api.get(`/master/get-all-users?${params}`);
            setUsers(data.users || []);
            setTotal(data.total || 0);
            setTotalPages(data.totalPages || 0);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    }, [limit, search]);

    useEffect(() => {
        const debounce = setTimeout(() => {
            setPage(1);
            fetchUsers(1);
        }, 400);
        return () => clearTimeout(debounce);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return (
        <div className="mx-auto max-w-5xl">
            <PageHeader icon={Users} title="User Management" subtitle="View every account across the system" />

            <ListShell
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search by username"
                loading={loading}
                page={page}
                totalPages={totalPages}
                totalItems={total}
                itemLabel="users"
                onPageChange={(p) => { setPage(p); fetchUsers(p); }}
            >
                {users.length === 0 ? (
                    <div className="p-6">
                        <EmptyState icon={Users} title="No users found" description="Try adjusting your search." />
                    </div>
                ) : (
                    <div className="divide-y divide-ink-200 dark:divide-ink-800">
                        {users.map((u) => (
                            <div
                                key={u._id}
                                onClick={() => nav(`/user-info/profile-page-user-watch/${u._id}`)}
                                className="flex cursor-pointer flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-ink-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-ink-800/50"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-100 font-semibold text-accent-700 dark:bg-accent-900/30 dark:text-accent-300">
                                        {u.username?.charAt(0).toUpperCase()}
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">{u.username}</p>
                                        <Badge variant="accent" className="mt-1 capitalize">{u.role?.replace('_', ' ')}</Badge>
                                    </div>
                                </div>
                                {u.expiry && (
                                    <span className="flex items-center gap-1.5 text-xs text-ink-500 dark:text-ink-400">
                                        <Calendar size={13} /> {u.expiry?.substring(0, 10)}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </ListShell>
        </div>
    );
}
