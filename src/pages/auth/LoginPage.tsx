import { useState } from "react";
import { Alert, Button, Divider, Form, Input, message } from "antd";
import { ArrowLeft, Headphones, Laptop, Lock, LogIn, Smartphone, User, Watch, Zap } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { LoginRequestModel } from "../../model/Auth/LoginModel";

const ADMIN_ROLES = ["SuperAdmin", "Admin", "Manager"];

type Provider = "google" | "github";

// Change these to match your backend's OAuth routes
const API_URL = import.meta.env.VITE_API_URL ?? "";
const OAUTH_URLS: Record<Provider, string> = {
    google: `${API_URL}/api/auth/google`,
    github: `${API_URL}/api/auth/github`,
};

const FLOATING = [
    { icon: Laptop, pos: "left-[10%] top-[20%]", delay: "0s" },
    { icon: Smartphone, pos: "right-[12%] top-[16%]", delay: "-2s" },
    { icon: Headphones, pos: "left-[15%] bottom-[16%]", delay: "-4s" },
    { icon: Watch, pos: "right-[10%] bottom-[20%]", delay: "-1s" },
];

const STYLES = `
    @keyframes lp-float { 50% { transform: translateY(-22px) rotate(6deg); } }
    @keyframes lp-drift { 50% { transform: translate(60px, 40px) scale(1.2); } }
    @keyframes lp-rise { from { opacity: 0; transform: translateY(24px); } }
    @keyframes lp-spin { to { transform: rotate(360deg); } }
    .lp-float { animation: lp-float 6s ease-in-out infinite; }
    .lp-drift { animation: lp-drift 12s ease-in-out infinite; }
    .lp-rise { animation: lp-rise .7s cubic-bezier(.2,.8,.2,1) both; }
    .lp-spin { animation: lp-spin 6s linear infinite; }
    @media (prefers-reduced-motion: reduce) {
    .lp-float, .lp-drift, .lp-rise, .lp-spin { animation: none; }
    }
`;

const inputClass =
    "!h-12 !rounded-xl !border-pink-200 !bg-pink-50 hover:!border-pink-400 focus-within:!border-pink-500 focus-within:!bg-white focus-within:!shadow-[0_0_0_4px_rgba(236,72,153,0.2)] [&_input]:!bg-transparent";

const socialClass =
    "!h-12 !rounded-xl !text-sm !font-semibold !shadow-sm !transition-transform hover:!scale-[1.03] active:!scale-95";

const label = (text: string) => <span className="text-sm font-medium text-slate-700">{text}</span>;

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` });

const LoginPage = () => {
    const { login, isAuthenticated, roles, loading } = useAuth();
    const [submitting, setSubmitting] = useState(false);
    const [redirecting, setRedirecting] = useState<Provider | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

    // បើ Login រួចហើយ មិនបាច់ឱ្យនៅទំព័រ Login ទៀតទេ
    if (isAuthenticated && !loading) {
        const isAdmin = roles.some((r) => ADMIN_ROLES.includes(r));
        return <Navigate to={isAdmin ? "/dashboard" : "/"} replace />;
    }

    const onFinish = async (values: LoginRequestModel) => {
        setErrorMsg(null);
        setSubmitting(true);

        try {
            const userRoles = await login({
                username: values.username.trim(),
                password: values.password,
            });

            message.success("Login Success!");

            const isAdmin = userRoles.some((r) => ADMIN_ROLES.includes(r));
            if (isAdmin) {
                navigate(from || "/dashboard", { replace: true });
            } else {
                const safeRedirect = from && !from.startsWith("/dashboard") ? from : "/";
                navigate(safeRedirect, { replace: true });
            }
        } catch (err) {
            setErrorMsg(typeof err === "string" ? err : "ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ");
        } finally {
            setSubmitting(false);
        }
    };

    const handleOAuth = (provider: Provider) => {
        setErrorMsg(null);
        setRedirecting(provider);
        window.location.assign(OAUTH_URLS[provider]);
    };

    const busy = submitting || redirecting !== null;

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-pink-200 via-pink-300 to-rose-300 px-4 py-2">
            <style>{STYLES}</style>

            {/* Glowing background */}
            <div className="lp-drift absolute -left-32 -top-32 h-96 w-96 rounded-full bg-fuchsia-400/50 blur-3xl" />
            <div className="lp-drift absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/60 blur-3xl" style={delay(-6)} />

            {/* Floating gadgets */}
            {FLOATING.map(({ icon: Icon, pos, delay: d }, i) => (
                <div
                    key={i}
                    aria-hidden
                    className={`lp-float absolute hidden rounded-2xl border border-white/60 bg-white/40 p-5 text-pink-600 backdrop-blur md:block ${pos}`}
                    style={{ animationDelay: d }}
                >
                    <Icon size={40} className="stroke-[1.5]" />
                </div>
            ))}

            <Link to="/" className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/40 px-4 py-2 text-sm font-medium text-pink-800 transition hover:-translate-x-1 hover:bg-white/70">
                <ArrowLeft size={16} />
                Back
            </Link>

            {/* Card with rotating border */}
            <main className="lp-rise relative w-full max-w-md overflow-hidden rounded-3xl p-px">
                <div aria-hidden className="lp-spin absolute -inset-[50%] bg-[conic-gradient(transparent_55%,#ec4899,#a855f7,transparent_95%)]" />
                <div className="relative rounded-[23px] bg-white/95 p-8 sm:p-10">
                    <div className="lp-rise mb-4 text-center" style={delay(0.15)}>
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 to-rose-600 text-white shadow-lg shadow-pink-500/40">
                            <Zap size={30} />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900">Welcome back</h1>
                        <p className="mt-2 text-slate-500">Login to Smart Store</p>
                    </div>

                    {errorMsg && (
                        <Alert
                            type="error"
                            showIcon
                            title={errorMsg}
                            className="lp-rise !mb-5 !rounded-xl"
                            closable
                            onClose={() => setErrorMsg(null)}
                        />
                    )}

                    <div className="lp-rise" style={delay(0.3)}>
                        <Form<LoginRequestModel> layout="vertical" onFinish={onFinish} requiredMark={false}>
                            <Form.Item
                                label={label("Username")}
                                name="username"
                                rules={[{ required: true, whitespace: true, message: "សូមបញ្ចូលឈ្មោះគណនី!" }]}
                            >
                                <Input
                                    autoComplete="username"
                                    autoFocus
                                    prefix={<User size={18} className="mr-1.5 text-pink-500" />}
                                    placeholder="Enter your username"
                                    className={inputClass}
                                />
                            </Form.Item>

                            <Form.Item
                                label={label("Password")}
                                name="password"
                                rules={[
                                    { required: true, message: "សូមបញ្ចូលពាក្យសម្ងាត់!" },
                                    { min: 6, message: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!" },
                                ]}
                                className="!mb-8"
                            >
                                <Input.Password
                                    autoComplete="current-password"
                                    prefix={<Lock size={18} className="mr-1.5 text-pink-500" />}
                                    placeholder="Enter your password"
                                    className={inputClass}
                                />
                            </Form.Item>

                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={submitting}
                                disabled={redirecting !== null}
                                icon={<LogIn size={18} />}
                                block
                                className="!h-12 !rounded-xl !border-0 !bg-gradient-to-r !from-pink-500 !to-rose-600 !text-base !font-semibold !shadow-lg !shadow-pink-500/30 !transition-transform hover:!scale-[1.03] active:!scale-95"
                            >
                                Login
                            </Button>

                            <Divider plain>
                                <span className="text-slate-400">or continue with</span>
                            </Divider>

                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    htmlType="button"
                                    onClick={() => handleOAuth("google")}
                                    loading={redirecting === "google"}
                                    disabled={busy}
                                    icon={<FcGoogle size={20} />}
                                    block
                                    className={`${socialClass} !border !border-slate-200 !bg-white !text-slate-700`}
                                >
                                    Google
                                </Button>

                                <Button
                                    htmlType="button"
                                    onClick={() => handleOAuth("github")}
                                    loading={redirecting === "github"}
                                    disabled={busy}
                                    icon={<FaGithub size={20} />}
                                    block
                                    className={`${socialClass} !border-0 !bg-slate-900 !text-white`}
                                >
                                    GitHub
                                </Button>
                            </div>

                            <p className="mt-6 text-center text-sm text-slate-600">
                                Don&apos;t have an account?{" "}
                                <Link
                                    to="/register"
                                    className="font-semibold text-pink-600 hover:text-pink-700 hover:underline"
                                >
                                    Register
                                </Link>
                            </p>
                        </Form>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LoginPage;