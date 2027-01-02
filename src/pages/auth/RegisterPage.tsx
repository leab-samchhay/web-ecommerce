import { useState } from "react";
import { Alert, Button, Form, Input, message } from "antd";
import {
  ArrowLeft,
  Headphones,
  Laptop,
  Lock,
  Mail,
  Phone,
  Smartphone,
  User,
  UserPlus,
  Watch,
  Zap,
} from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { RegisterRequestModel } from "../../model/Auth/RegisterModel";
import { AuthUserService } from "../../services/auth/AuthUserService";
import { extractApiErrorMessage } from "../../utils/apiError";

const ADMIN_ROLES = ["SuperAdmin", "Admin", "Manager"];

type RegisterFormValues = RegisterRequestModel & {
  confirmPassword: string;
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
  "!h-11 !rounded-xl !border-pink-200 !bg-pink-50 hover:!border-pink-400 focus-within:!border-pink-500 focus-within:!bg-white focus-within:!shadow-[0_0_0_4px_rgba(236,72,153,0.2)] [&_input]:!bg-transparent";

const label = (text: string) => (
  <span className="text-sm font-medium text-slate-700">{text}</span>
);

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` });

const RegisterPage = () => {
  const { isAuthenticated, roles, loading } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  if (isAuthenticated && !loading) {
    const isAdmin = roles.some((r) => ADMIN_ROLES.includes(r));
    return <Navigate to={isAdmin ? "/dashboard" : "/"} replace />;
  }

  const onFinish = async (values: RegisterFormValues) => {
    setErrorMsg(null);
    setSubmitting(true);

    try {
      await AuthUserService.register({
        username: values.username.trim(),
        email: values.email?.trim() || undefined,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        contactPhone: values.contactPhone.trim(),
        password: values.password,
      });

      message.success("Register Success! Please login.");
      navigate("/login", { replace: true });
    } catch (err) {
      setErrorMsg(
        extractApiErrorMessage(err, "ការចុះឈ្មោះមិនបានជោគជ័យ សូមព្យាយាមម្តងទៀត")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-pink-200 via-pink-300 to-rose-300 px-4 py-16">
      <style>{STYLES}</style>

      {/* Glowing background */}
      <div className="lp-drift absolute -left-32 -top-32 h-96 w-96 rounded-full bg-fuchsia-400/50 blur-3xl" />
      <div
        className="lp-drift absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/60 blur-3xl"
        style={delay(-6)}
      />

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

      <Link
        to="/login"
        className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/40 px-4 py-2 text-sm font-medium text-pink-800 transition hover:-translate-x-1 hover:bg-white/70"
      >
        <ArrowLeft size={16} />
        Back to Login
      </Link>

      {/* Card with rotating border */}
      <main className="lp-rise relative w-full max-w-lg overflow-hidden rounded-3xl p-px">
        <div
          aria-hidden
          className="lp-spin absolute -inset-[50%] bg-[conic-gradient(transparent_55%,#ec4899,#a855f7,transparent_95%)]"
        />
        <div className="relative rounded-[23px] bg-white/95 p-8 sm:p-10">
          <div className="lp-rise mb-6 text-center" style={delay(0.15)}>
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 to-rose-600 text-white shadow-lg shadow-pink-500/40">
              <Zap size={28} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Create Account</h1>
            <p className="mt-1.5 text-slate-500">Register for Smart Store</p>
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
            <Form<RegisterFormValues>
              layout="vertical"
              onFinish={onFinish}
              requiredMark={false}
            >
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <Form.Item
                  label={label("First Name")}
                  name="firstName"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "សូមបញ្ចូលនាមខ្លួន!",
                    },
                  ]}
                >
                  <Input
                    autoFocus
                    placeholder="First name"
                    className={inputClass}
                  />
                </Form.Item>

                <Form.Item
                  label={label("Last Name")}
                  name="lastName"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "សូមបញ្ចូលនាមត្រកូល!",
                    },
                  ]}
                >
                  <Input placeholder="Last name" className={inputClass} />
                </Form.Item>
              </div>

              <Form.Item
                label={label("Username")}
                name="username"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "សូមបញ្ចូលឈ្មោះគណនី!",
                  },
                ]}
              >
                <Input
                  autoComplete="username"
                  prefix={<User size={18} className="mr-1.5 text-pink-500" />}
                  placeholder="Enter your username"
                  className={inputClass}
                />
              </Form.Item>

              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <Form.Item
                  label={label("Email")}
                  name="email"
                  rules={[
                    {
                      type: "email",
                      message: "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវ!",
                    },
                  ]}
                >
                  <Input
                    autoComplete="email"
                    prefix={<Mail size={18} className="mr-1.5 text-pink-500" />}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </Form.Item>

                <Form.Item
                  label={label("Phone Number")}
                  name="contactPhone"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "សូមបញ្ចូលលេខទូរស័ព្ទ!",
                    },
                  ]}
                >
                  <Input
                    autoComplete="tel"
                    prefix={
                      <Phone size={18} className="mr-1.5 text-pink-500" />
                    }
                    placeholder="012 345 678"
                    className={inputClass}
                  />
                </Form.Item>
              </div>

              <Form.Item
                label={label("Password")}
                name="password"
                rules={[
                  { required: true, message: "សូមបញ្ចូលពាក្យសម្ងាត់!" },
                  {
                    min: 6,
                    message: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!",
                  },
                ]}
              >
                <Input.Password
                  autoComplete="new-password"
                  prefix={<Lock size={18} className="mr-1.5 text-pink-500" />}
                  placeholder="Create a password"
                  className={inputClass}
                />
              </Form.Item>

              <Form.Item
                label={label("Confirm Password")}
                name="confirmPassword"
                dependencies={["password"]}
                rules={[
                  { required: true, message: "សូមបញ្ជាក់ពាក្យសម្ងាត់!" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue("password") === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error("ពាក្យសម្ងាត់ទាំងពីរមិនត្រូវគ្នាទេ!")
                      );
                    },
                  }),
                ]}
                className="!mb-6"
              >
                <Input.Password
                  autoComplete="new-password"
                  prefix={<Lock size={18} className="mr-1.5 text-pink-500" />}
                  placeholder="Confirm your password"
                  className={inputClass}
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                icon={<UserPlus size={18} />}
                block
                className="!h-12 !rounded-xl !border-0 !bg-gradient-to-r !from-pink-500 !to-rose-600 !text-base !font-semibold !shadow-lg !shadow-pink-500/30 !transition-transform hover:!scale-[1.03] active:!scale-95"
              >
                Register
              </Button>

              <p className="mt-6 text-center text-sm text-slate-600">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-pink-600 hover:text-pink-700 hover:underline"
                >
                  Login
                </Link>
              </p>
            </Form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;
