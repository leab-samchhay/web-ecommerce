import { useState } from "react";
import { Alert, Button, Form, Input, message } from "antd";
import { Lock, LogIn, Store, User } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { LoginRequestModel } from "../../model/Auth/LoginModel";

const ADMIN_ROLES = ["SuperAdmin", "Admin", "Manager"];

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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/5">
        {/* Header / Logo */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30">
            <Store size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">ចូលប្រើប្រាស់ប្រព័ន្ធ</h1>
          <p className="mt-1 text-sm text-slate-500">
            សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់របស់អ្នក
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <Alert
            type="error"
            showIcon
            title={errorMsg}
            className="mb-4"
            closable
            onClose={() => setErrorMsg(null)}
          />
        )}

        {/* Form */}
        <Form<LoginRequestModel>
          layout="vertical"
          onFinish={onFinish}
          autoComplete="off"
          requiredMark={false}
        >
          <Form.Item
            label={<span className="font-medium text-slate-700">Username ឬ Email</span>}
            name="username"
            rules={[{ required: true, message: "សូមបញ្ចូល Username ឬ Email!" }]}
          >
            <Input
              size="large"
              prefix={<User size={16} className="mr-1 text-slate-400" />}
              placeholder="បញ្ចូល Username ឬ Email"
            />
          </Form.Item>

          <Form.Item
            label={<span className="font-medium text-slate-700">ពាក្យសម្ងាត់ (Password)</span>}
            name="password"
            rules={[
              { required: true, message: "សូមបញ្ចូលពាក្យសម្ងាត់!" },
              { min: 6, message: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!" },
            ]}
          >
            <Input.Password
              size="large"
              prefix={<Lock size={16} className="mr-1 text-slate-400" />}
              placeholder="••••••••"
            />
          </Form.Item>

          <Form.Item className="mb-3 mt-6">
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={submitting}
              icon={<LogIn size={18} />}
              block
              className="h-11 rounded-xl font-semibold"
            >
              ចូលប្រព័ន្ធ (Login)
            </Button>
          </Form.Item>
        </Form>

        {/* Back to Store */}
        <div className="mt-4 text-center text-sm text-slate-500">
          <Link to="/" className="font-medium text-blue-600 hover:text-blue-700 hover:underline">
            ត្រឡប់ទៅទំព័រហាងវិញ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;