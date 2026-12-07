import { Form, Head, Link } from '@inertiajs/react';

export default function Login() {
    return (
        <>
            <Head title="Masuk" />

            <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 text-zinc-900">
                <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-semibold tracking-tight">Masuk ke Task Tracker</h1>
                        <p className="text-sm text-zinc-500">Kelola daftar pekerjaanmu di Laravel for Rust.</p>
                    </div>

                    <Form action="/login" method="post" className="flex flex-col gap-4">
                        {({ errors, processing }) => (
                            <>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="email" className="text-sm font-medium text-zinc-700">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        placeholder="nama@contoh.com"
                                        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                                    />
                                    {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="password" className="text-sm font-medium text-zinc-700">
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                                    />
                                    {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
                                </div>

                                <label className="flex items-center gap-2 text-sm text-zinc-600">
                                    <input
                                        name="remember"
                                        type="checkbox"
                                        value="1"
                                        className="size-4 rounded border-zinc-300 accent-zinc-900"
                                    />
                                    Ingat saya
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50"
                                >
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="text-center text-sm text-zinc-500">
                        Belum punya akun?{' '}
                        <Link href="/register" className="font-medium text-zinc-900 underline underline-offset-4">
                            Daftar sekarang
                        </Link>
                    </p>
                </div>
            </div>
        </>
    );
}

