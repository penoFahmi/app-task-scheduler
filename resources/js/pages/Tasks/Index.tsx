import { Form, Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

type TaskStatus = 'todo' | 'in_progress' | 'done';

interface AuthUser {
    id: number;
    name: string;
    email: string;
}

interface Task {
    id: number;
    title: string;
    description: string | null;
    status: TaskStatus;
}

interface TaskCounts {
    total: number;
    todo: number;
    in_progress: number;
    done: number;
}

interface Props {
    user: AuthUser;
    tasks: Task[];
    counts: TaskCounts;
    activeStatus: TaskStatus | null;
}

const statusOptions: { value: TaskStatus; label: string; badgeClass: string }[] = [
    { value: 'todo', label: 'To Do', badgeClass: 'bg-zinc-100 text-zinc-700 ring-zinc-200' },
    { value: 'in_progress', label: 'In Progress', badgeClass: 'bg-amber-50 text-amber-700 ring-amber-200' },
    { value: 'done', label: 'Done', badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
];

export default function Index({ user, tasks, counts, activeStatus }: Props) {
    const { toast } = usePage().flash;

    return (
        <>
            <Head title="Dashboard Task" />

            <div className="min-h-screen bg-zinc-50 text-zinc-900">
                <nav className="border-b border-zinc-200 bg-white">
                    <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <Link href="/tasks" className="text-base font-semibold tracking-tight">
                                Task Tracker
                            </Link>
                            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
                                Laravel for Rust
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-sm font-medium text-zinc-900">{user.name}</p>
                                <p className="text-xs text-zinc-500">{user.email}</p>
                            </div>

                            <Form action="/logout" method="post">
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50"
                                    >
                                        Keluar
                                    </button>
                                )}
                            </Form>
                        </div>
                    </div>
                </nav>

                <main className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-8">
                    {typeof toast === 'string' && (
                        <div
                            role="status"
                            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
                        >
                            {toast}
                        </div>
                    )}

                    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <FilterCard label="Semua" count={counts.total} href="/tasks" active={activeStatus === null} />
                        <FilterCard
                            label="To Do"
                            count={counts.todo}
                            href="/tasks?status=todo"
                            active={activeStatus === 'todo'}
                        />
                        <FilterCard
                            label="In Progress"
                            count={counts.in_progress}
                            href="/tasks?status=in_progress"
                            active={activeStatus === 'in_progress'}
                        />
                        <FilterCard
                            label="Done"
                            count={counts.done}
                            href="/tasks?status=done"
                            active={activeStatus === 'done'}
                        />
                    </section>

                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
                        <h2 className="text-base font-semibold">Tambah Task Baru</h2>

                        <Form action="/tasks" method="post" resetOnSuccess className="mt-4 flex flex-col gap-4">
                            {({ errors, processing }) => (
                                <>
                                    <div className="grid gap-4 sm:grid-cols-3">
                                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                                            <label htmlFor="title" className="text-xs font-medium text-zinc-600">
                                                Judul Task
                                            </label>
                                            <input
                                                id="title"
                                                name="title"
                                                type="text"
                                                required
                                                placeholder="Contoh: Pelajari Ownership di Rust"
                                                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                                            />
                                            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="status" className="text-xs font-medium text-zinc-600">
                                                Status
                                            </label>
                                            <select
                                                id="status"
                                                name="status"
                                                defaultValue="todo"
                                                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                                            >
                                                {statusOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.status && <p className="text-xs text-red-600">{errors.status}</p>}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="description" className="text-xs font-medium text-zinc-600">
                                            Deskripsi (opsional)
                                        </label>
                                        <textarea
                                            id="description"
                                            name="description"
                                            rows={2}
                                            placeholder="Catatan singkat atau langkah yang perlu dikerjakan..."
                                            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                                        />
                                        {errors.description && (
                                            <p className="text-xs text-red-600">{errors.description}</p>
                                        )}
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50"
                                        >
                                            {processing ? 'Menyimpan...' : 'Tambah Task'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </section>

                    <section className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold">Daftar Task</h2>
                            <span className="text-xs text-zinc-500">Menampilkan {tasks.length} task</span>
                        </div>

                        {tasks.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
                                <p className="text-sm font-medium text-zinc-700">Belum ada task di filter ini.</p>
                                <p className="mt-1 text-xs text-zinc-500">
                                    Tambahkan task pertamamu lewat formulir di atas.
                                </p>
                            </div>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {tasks.map((task) => (
                                    <TaskCard key={task.id} task={task} />
                                ))}
                            </ul>
                        )}
                    </section>
                </main>
            </div>
        </>
    );
}

function FilterCard({ label, count, href, active }: { label: string; count: number; href: string; active: boolean }) {
    return (
        <Link
            href={href}
            preserveScroll
            className={`flex flex-col gap-1 rounded-xl border p-4 transition ${
                active
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300'
            }`}
        >
            <span className={`text-xs font-medium ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>{label}</span>
            <span className="text-2xl font-semibold tracking-tight">{count}</span>
        </Link>
    );
}

function TaskCard({ task }: { task: Task }) {
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const form = useForm({
        title: task.title,
        description: task.description ?? '',
        status: task.status,
    });

    function handleStatusChange(nextStatus: TaskStatus) {
        router.patch(`/tasks/${task.id}`, { status: nextStatus }, { preserveScroll: true });
    }

    function handleSave(event: React.FormEvent) {
        event.preventDefault();
        form.patch(`/tasks/${task.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
        });
    }

    function handleDelete() {
        setDeleting(true);
        router.delete(`/tasks/${task.id}`, {
            preserveScroll: true,
            onFinish: () => setDeleting(false),
        });
    }

    if (editing) {
        return (
            <li className="rounded-xl border border-zinc-300 bg-white p-4 shadow-2xs">
                <form onSubmit={handleSave} className="flex flex-col gap-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="flex flex-col gap-1 sm:col-span-2">
                            <input
                                type="text"
                                required
                                value={form.data.title}
                                onChange={(event) => form.setData('title', event.target.value)}
                                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm outline-none focus:border-zinc-900"
                            />
                            {form.errors.title && <p className="text-xs text-red-600">{form.errors.title}</p>}
                        </div>

                        <select
                            value={form.data.status}
                            onChange={(event) => form.setData('status', event.target.value as TaskStatus)}
                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-zinc-900"
                        >
                            {statusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <textarea
                        rows={2}
                        value={form.data.description}
                        onChange={(event) => form.setData('description', event.target.value)}
                        placeholder="Deskripsi (opsional)"
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm outline-none focus:border-zinc-900"
                    />
                    {form.errors.description && <p className="text-xs text-red-600">{form.errors.description}</p>}

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                form.reset();
                                setEditing(false);
                            }}
                            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan'}
                        </button>
                    </div>
                </form>
            </li>
        );
    }

    const currentStatus = statusOptions.find((option) => option.value === task.status) ?? statusOptions[0];

    return (
        <li className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3
                        className={`font-medium ${task.status === 'done' ? 'text-zinc-400 line-through' : 'text-zinc-900'}`}
                    >
                        {task.title}
                    </h3>
                    <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${currentStatus.badgeClass}`}
                    >
                        {currentStatus.label}
                    </span>
                </div>
                {task.description && <p className="text-sm text-zinc-500">{task.description}</p>}
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <select
                    aria-label={`Ubah status ${task.title}`}
                    value={task.status}
                    onChange={(event) => handleStatusChange(event.target.value as TaskStatus)}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-900"
                >
                    {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100"
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                    {deleting ? '...' : 'Hapus'}
                </button>
            </div>
        </li>
    );
}
