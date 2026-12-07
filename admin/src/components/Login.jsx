import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { AdminContext } from "../context/AdminContext";
// -------------Icons---------------
import { FaEyeSlash } from "react-icons/fa";
import { IoEyeSharp } from "react-icons/io5";
import adminAxios from "../utils/AdminAxios";

function Login() {
  const { setToken } = useContext(AdminContext);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChang = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const adminFormSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;
    setLoading(true);

    try {
      const response = await adminAxios.post(
        "/api/v1/admin/login",
        { email: formData.email.trim(), password: formData.password },
        {
          withCredentials: true,
        },
      );

      if (response.data.success && response.data.adminAccessToken) {
        localStorage.setItem(
          "adminAccessToken",
          response.data.adminAccessToken,
        );

        setToken(response.data.adminAccessToken);

        toast.success(response.data.message || "Login successful!");

        navigate("/dashboard", { replace: true });
      } else {
        toast.error(response.data.message || "Admin login failed.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Admin login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-100 px-4 py-8">
      {/* Login Card */}
      <div className="w-full max-w-sm sm:max-w-md bg-white rounded-2xl shadow-xl shadow-slate-300/50 border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-7 sm:py-8 text-center">
          <div className="w-12 h-12 mx-auto mb-3 flex items-center justify-center rounded-xl bg-[#b5e48c] text-slate-900 font-bold text-xl">
            SG
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-wide text-white">
            Admin Panel
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Sign in to manage your store
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={adminFormSubmit}
          className="px-5 sm:px-8 py-7 sm:py-8 flex flex-col"
        >
          {/* Email */}
          <div className="mb-5">
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Email Address
            </label>

            <input
              className="w-full px-4 py-3 text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 placeholder:text-slate-400"
              type="email"
              placeholder="your@gmail.com"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChang}
              autoComplete="username"
              required
            />
          </div>

          {/* Password */}
          <div className="mb-2">
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Password
            </label>

            <div className="relative">
              <input
                className="w-full px-4 py-3 pr-12 text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 placeholder:text-slate-400"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                name="password"
                id="password"
                value={formData.password}
                autoComplete="current-password"
                minLength={8}
                onChange={handleChang}
                required
              />

              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-3 flex items-center justify-center text-slate-500 hover:text-emerald-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
              >
                {showPassword ? (
                  <FaEyeSlash className="text-xl" />
                ) : (
                  <IoEyeSharp className="text-xl" />
                )}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            className="w-full mt-7 py-3 bg-slate-900 text-white text-sm sm:text-base font-semibold tracking-wider rounded-lg cursor-pointer transition-all duration-300 hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-700/20 active:scale-[0.98] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:shadow-none"
            type="submit"
            disabled={loading}
          >
            {loading ? "LOGGING IN..." : "LOGIN TO DASHBOARD"}
          </button>

          {/* Footer */}
          <div className="mt-7 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400 tracking-wider">
              FOREVER ECOMMERCE
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Authorized administrators only
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
