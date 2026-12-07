import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../utils/axiosInstance";

function Forgot_Password() {
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      toast.error("Email is required");

      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/v1/user/forgot-password", {
        email: trimmedEmail,
      });

      if (response.data.success) {
        toast.success(response.data.message || "OTP sent successfully");
        navigate(
          `/forgot-password/verify-otp/${encodeURIComponent(trimmedEmail)}`,
        );
      } else {
        toast.error(response.data.message || "Failed to send OTP");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Something went wrong.Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };


return (
  <div className="min-h-screen w-full flex items-center justify-center px-4 py-10 bg-gray-50 rounded-lg">

    {/* Main Card */}
    <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-xl shadow-gray-200/70">

      {/* Header */}
      <div className="relative bg-[#b5e48c] px-6 py-9 text-center overflow-hidden">

        {/* Decorative Circles */}
        <div className="absolute -top-12 -right-10 w-36 h-36 rounded-full bg-white/20" />
        <div className="absolute -bottom-16 -left-10 w-40 h-40 rounded-full bg-white/20" />

        <div className="relative">
          <p className="text-xs font-semibold tracking-[3px] uppercase text-gray-700 mb-2">
            Account Recovery
          </p>

          <h1 className="prata-regular text-3xl sm:text-4xl text-gray-900">
            Forgot Password?
          </h1>

          <p className="text-sm text-gray-700 mt-3 max-w-xs mx-auto leading-relaxed">
            Don't worry! Enter your registered email address and we'll send you an OTP to reset your password.
          </p>
        </div>
      </div>

      {/* Form Body */}
      <div className="px-5 sm:px-8 py-8">

        <form onSubmit={handleSubmit}>

          {/* Email */}
          <div className="mb-6">
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Email Address
            </label>

            <input
              type="email"
              id="email"
              name="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={loading}
              required
              className="w-full px-4 py-3 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400 disabled:opacity-50"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gray-900 text-white text-sm font-semibold tracking-wider rounded-lg transition-all duration-300 hover:bg-green-700 hover:shadow-lg hover:shadow-green-700/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "SENDING OTP..." : "SEND OTP"}
          </button>

        </form>

        {/* Back to Login */}
        <div className="flex justify-center mt-6">
          <Link
            to="/login"
            className="text-sm font-semibold text-green-700 hover:text-green-900 transition-colors"
          >
            ← Back to Login
          </Link>
        </div>

        {/* Footer */}
        <div className="mt-7 pt-5 border-t border-gray-100 text-center">
          <p className="text-xs tracking-widest text-gray-400 uppercase">
            Forever Ecommerce
          </p>
        </div>

      </div>
    </div>
  </div>
);

}

export default Forgot_Password;
