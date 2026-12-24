import { useState } from "react";
import { Alert, Button, Form, Input, message } from "antd";
import { ArrowLeft, Leaf, Lock, LogIn, ShoppingBasket, User } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { LoginRequestModel } from "../../model/Auth/LoginModel";

const ADMIN_ROLES = ["SuperAdmin", "Admin", "Manager"];

// ដាក់រូបភាពរបស់អ្នកនៅ public/images/login-bg.jpg (ឬប្តូរ path នេះ)
const BG_IMAGE = "https://i.pinimg.com/736x/5e/23/ed/5e23ed0be3caecf34fdf2de472c39167.jpg";

// Natural palette: oat #F6F1E7 · sand #EAE0CD · sage #7A9A7E · forest #3F5D45 · bark #2F3A2E
const inputClass = "!h-12 !rounded-2xl !border-[#E3D8C3] !bg-[#EFE7D7]/70 hover:!border-[#7A9A7E] focus-within:!border-[#3F5D45] focus-within:!bg-white focus-within:!shadow-[0_0_0_4px_rgba(122,154,126,0.25)]";

const LoginPage = () => {
    const { login, isAuthenticated, roles, loading } = useAuth();
    const [submitting, setSubmitting] = useState(false);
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

        message.success("ចូលប្រព័ន្ធបានជោគជ័យ!");

        const isAdmin = userRoles.some((r) => ADMIN_ROLES.includes(r));
        if (isAdmin) {
            navigate(from || "/dashboard", { replace: true });
        } else {
            const safeRedirect = from && !from.startsWith("/dashboard") ? from : "/";
            navigate(safeRedirect, { replace: true });
        }
        } catch (err) {
        const msg =
            typeof err === "string"
            ? err
            : "ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ";
        setErrorMsg(msg);
        } finally {
        setSubmitting(false);
        }
    };

    return (
        <div
            className="relative flex min-h-screen flex-col bg-[#7d6e5c] bg-cover bg-center"
            style={{ backgroundImage: `url(${BG_IMAGE})` }}
        >
            {/* Overlay ពណ៌ដី/បៃតងស្រាល ឱ្យរូបភាពទន់ និងអានអក្សរបាន */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#2F3A2E]/50 via-[#2F3A2E]/20 to-[#2F3A2E]/60" />

            {/* Top bar */}
            <header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-12">
                <div className="flex items-center gap-2 font-serif text-xl font-semibold text-[#F6F1E7]">
                    <ShoppingBasket size={22} />
                    <span>Smart Store</span>
                </div>
                <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F6F1E7]/40 px-4 py-2 text-sm font-medium text-[#F6F1E7] transition-colors hover:bg-[#F6F1E7]/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]"
                >
                    <ArrowLeft size={16} />
                    <span>Back</span>
                </Link>
            </header>

            {/* Card */}
            <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-6 pt-10">
                <div className="relative w-full max-w-[440px] rounded-[32px] bg-[#F6F1E7]/95 px-8 pb-9 pt-14 shadow-2xl shadow-black/30 backdrop-blur sm:px-10">
                    {/* ស្លឹកឈើលើគែមខាងលើ Card */}
                    <div className="absolute -top-8 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[#F6F1E7] bg-[#3F5D45] text-[#F6F1E7] shadow-lg">
                        <Leaf size={28} />
                    </div>

                    <div className="mb-8 text-center">
                        <h1 className="font-serif text-3xl font-semibold text-[#2F3A2E]">Welcome back</h1>
                        <p className="mt-1.5 text-sm text-[#6B7566]">Login to continue to your store</p>
                    </div>

                    {errorMsg && (
                        <Alert
                            type="error"
                            showIcon
                            title={errorMsg}
                            className="!mb-5 !rounded-2xl"
                            closable
                            onClose={() => setErrorMsg(null)}
                        />
                    )}

                    <Form<LoginRequestModel>
                        layout="vertical"
                        onFinish={onFinish}
                        autoComplete="off"
                        requiredMark={false}
                    >
                        <Form.Item
                            label={<span className="text-sm font-medium text-[#2F3A2E]">Username</span>}
                            name="username"
                            rules={[{ required: true, message: "Input Username!" }]}
                            className="!mb-5"
                        >
                            <Input
                                size="large"
                                prefix={<User size={18} className="mr-1.5 text-[#7A9A7E]" />}
                                placeholder="Enter your username"
                                className={inputClass}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span className="text-sm font-medium text-[#2F3A2E]">Password</span>}
                            name="password"
                            rules={[
                                { required: true, message: "សូមបញ្ចូលពាក្យសម្ងាត់!" },
                                { min: 6, message: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!" },
                            ]}
                            className="!mb-8"
                        >
                            <Input.Password
                                size="large"
                                prefix={<Lock size={18} className="mr-1.5 text-[#7A9A7E]" />}
                                placeholder="Enter your password"
                                className={inputClass}
                            />
                        </Form.Item>

                        <Form.Item className="!mb-0">
                            <Button
                                type="primary"
                                htmlType="submit"
                                size="large"
                                loading={submitting}
                                icon={<LogIn size={18} />}
                                block
                                className="!h-12 !rounded-2xl !border-0 !bg-[#3F5D45] !text-base !font-semibold !shadow-none transition-colors hover:!bg-[#2F4735]"
                            >
                                Login
                            </Button>
                        </Form.Item>
                    </Form>
                </div>
            </main>

            {/* Tagline ខាងក្រោម (អេក្រង់ធំ) */}
            <p className="relative z-10 hidden px-12 pb-8 font-serif text-2xl italic text-[#F6F1E7]/90 lg:block">
                Fresh finds, picked with care.
            </p>
        </div>
    );
};

export default LoginPage;