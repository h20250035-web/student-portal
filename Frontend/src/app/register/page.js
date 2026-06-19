"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldPlus, UserRound } from "lucide-react";
import { registerUser } from "../../services/authService";
import { trimPayload, validateAdminForm } from "../../utils/validation";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notification, setNotification] = useState({
    message: "",
    type: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    collegeName: "",
    department: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  const showNotification = (message, type = "error") => {
    setNotification({ message, type });

    setTimeout(() => {
      setNotification({
        message: "",
        type: "",
      });
    }, 4000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === "mobile") {
      newValue = value.replace(/\D/g, "");
    }

    if (name === "name" && value && !/^[A-Za-z ]*$/.test(value)) {
      return;
    }

    const next = {
      ...formData,
      [name]: newValue,
    };

    setFormData(next);
    setErrors(validateAdminForm(next));
  };

  const isFormValid = () => Object.keys(validateAdminForm(formData)).length === 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid()) {
      showNotification("Please fix validation errors");
      return;
    }

    try {
      setLoading(true);

      await registerUser(trimPayload({
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        collegeName: formData.collegeName,
        department: formData.department,
        password: formData.password,
      }));

      showNotification("Registration successful. Redirecting to login...", "success");

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (error) {
      showNotification(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `auth-field-3d w-full rounded-lg border bg-white/[0.055] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:ring-1 ${
      errors[field]
        ? "border-rose-400 focus:border-rose-300 focus:ring-rose-300"
        : "border-white/10 focus:border-teal-300 focus:ring-teal-300"
    }`;

  return (
    <div className="auth-3d-shell relative min-h-screen overflow-hidden px-4 py-8 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[0.78fr_1fr]">
        <section className="auth-card-3d auth-panel-3d relative hidden overflow-hidden rounded-lg border border-white/12 bg-slate-950/68 p-7 backdrop-blur-2xl lg:block">
          <div className="grid h-14 w-14 place-items-center rounded-lg bg-teal-300 text-teal-950">
            <ShieldPlus size={26} />
          </div>
          <h2 className="mt-8 text-3xl font-semibold">Admin onboarding</h2>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Create a department admin account and connect transportation workflows to the secure dashboard.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {["Access", "Reviews", "Reports", "Students"].map((label) => (
              <div key={label} className="rounded-lg border border-white/10 bg-white/[0.06] p-4 text-sm font-semibold text-slate-200 shadow-2xl">
                {label}
              </div>
            ))}
          </div>
          <div className="auth-cube absolute -right-6 bottom-9 h-24 w-24 rounded-lg border border-white/12 bg-white/[0.07]" />
        </section>

        <section className="auth-card-3d auth-panel-3d-right relative z-10 mx-auto w-full max-w-2xl overflow-hidden rounded-lg border border-white/12 bg-slate-950/78 p-7 backdrop-blur-2xl sm:p-8">
          <div className="mb-7">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-200 hover:text-teal-100">
              <ArrowLeft size={16} />
              Back to Portal
            </Link>
          </div>

          {notification.message && (
            <div
              className={`mb-5 rounded-lg border p-3 text-center text-sm font-medium ${
                notification.type === "success"
                  ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-200"
                  : "border-rose-300/30 bg-rose-400/10 text-rose-200"
              }`}
            >
              {notification.message}
            </div>
          )}

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-lg bg-teal-300 text-slate-950 shadow-[0_18px_38px_rgba(20,184,166,0.28)]">
              <ShieldPlus size={28} />
            </div>
            <h1 className="text-3xl font-semibold text-white sm:text-4xl">Transportation Department</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">Admin Registration Portal</p>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
            <Field icon={UserRound} title="Full Name" error={errors.name}>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className={`${inputClass("name")} pl-12`} />
            </Field>

            <Field icon={Mail} title="Email Address" error={errors.email}>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className={`${inputClass("email")} pl-12`} />
            </Field>

            <Field icon={Phone} title="Mobile Number" error={errors.mobile}>
              <input type="text" maxLength={10} name="mobile" value={formData.mobile} onChange={handleChange} className={`${inputClass("mobile")} pl-12`} />
            </Field>

            <Field icon={Building2} title="College Name">
              <input type="text" name="collegeName" value={formData.collegeName} onChange={handleChange} className={`${inputClass("collegeName")} pl-12`} />
            </Field>

            <Field icon={Building2} title="Department">
              <input type="text" name="department" value={formData.department} onChange={handleChange} className={`${inputClass("department")} pl-12`} />
            </Field>

            <div>
              <FieldLabel title="Password" />
              <PasswordField
                name="password"
                value={formData.password}
                show={showPassword}
                setShow={setShowPassword}
                onChange={handleChange}
                error={errors.password}
              />
            </div>

            <div className="sm:col-span-2">
              <FieldLabel title="Confirm Password" />
              <PasswordField
                name="confirmPassword"
                value={formData.confirmPassword}
                show={showConfirmPassword}
                setShow={setShowConfirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !isFormValid()}
              className="auth-button-3d rounded-lg bg-teal-400 py-4 font-bold text-slate-950 hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2"
            >
              {loading ? "Creating Admin..." : "Register Admin"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-amber-200 hover:text-amber-100">
              Sign In
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({ icon: Icon, title, error, children }) {
  return (
    <div>
      <FieldLabel title={title} />
      <div className="relative">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        {children}
      </div>
      <FieldError error={error} />
    </div>
  );
}

function FieldLabel({ title }) {
  return (
    <label className="mb-2 block text-xs font-semibold uppercase text-slate-400">
      {title}
      <span className="ml-1 text-rose-300">*</span>
    </label>
  );
}

function FieldError({ error }) {
  if (!error) return null;

  return <p className="mt-1 text-xs text-rose-300">{error}</p>;
}

function PasswordField({ name, value, show, setShow, onChange, error }) {
  return (
    <>
      <div className="relative">
        <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        <input
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          className={`auth-field-3d w-full rounded-lg border bg-white/[0.055] px-4 py-3 pl-12 pr-12 text-white outline-none placeholder:text-slate-500 focus:ring-1 ${
            error
              ? "border-rose-400 focus:border-rose-300 focus:ring-rose-300"
              : "border-white/10 focus:border-teal-300 focus:ring-teal-300"
          }`}
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-200"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      <FieldError error={error} />
    </>
  );
}
