import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/axiosInstance";
import { toast } from "react-toastify";

// -------------------------Icons-------------------------
import { FaEyeSlash } from "react-icons/fa";
import { IoEyeSharp } from "react-icons/io5";

function ChangePassword() {
  const { email } = useParams();

  const [newPassword, setNewPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const submitChangePassword = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("All fields are required");

      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Password do not match");
      return;
    }
    try {
      setLoading(true);

      const response = await api.post(
        `/api/v1/user/forgot-password/change-password/${encodeURIComponent(email)}`,
        {
          newPassword,
          confirmPassword,
        },
      );

      if (response.data.success) {
        toast.success(response.data.message || "Password changed successfully");
        navigate("/login");
      } else {
        toast.error(response.data.message || "Failed to change password");
      }
    } catch (error) {
      console.log("Change Password Error:", error);

      toast.error(error.response?.data?.message || "Failed to Change Password");
    } finally {
      setLoading(false);
    }
  };

  
return (
  <div className="min-h-screen w-full flex items-center justify-center px-4 py-10 bg-gray-50 rounded-md">

    {/* Main Card */}
    <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-xl shadow-gray-200/70">

      {/* Header */}
      <div className="relative bg-[#b5e48c] px-6 py-9 text-center overflow-hidden">

        {/* Decorative Circles */}
        <div className="absolute -top-12 -right-10 w-36 h-36 rounded-full bg-white/20" />
        <div className="absolute -bottom-16 -left-10 w-40 h-40 rounded-full bg-white/20" />

        <div className="relative">
          <p className="text-xs font-semibold tracking-[3px] uppercase text-gray-700 mb-2">
            Account Security
          </p>

          <h1 className="prata-regular text-3xl sm:text-4xl text-gray-900">
            Change Password
          </h1>

          <p className="text-sm text-gray-700 mt-3 max-w-xs mx-auto leading-relaxed">
            Create a new secure password to protect your Forever account.
          </p>
        </div>
      </div>

      {/* Form Body */}
      <div className="px-5 sm:px-8 py-8">

        <form onSubmit={submitChangePassword} className="space-y-5">

          {/* New Password */}
          <div>
            <label
              htmlFor="newPassword"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              New Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="newPassword"
                name="newPassword"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
                autoComplete="new-password"
                className="w-full px-4 py-3 pr-12 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400 disabled:opacity-50"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide new password" : "Show new password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-3 flex items-center justify-center text-gray-500 hover:text-green-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 rounded"
              >
                {showPassword ? (
                  <FaEyeSlash className="text-xl" />
                ) : (
                  <IoEyeSharp className="text-xl" />
                )}
              </button>
            </div>

            <p className="text-xs text-gray-400 mt-2">
              Use at least 8 characters for your password.
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Confirm Password
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
                autoComplete="new-password"
                className="w-full px-4 py-3 pr-12 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400 disabled:opacity-50"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                aria-pressed={showConfirmPassword}
                className="absolute inset-y-0 right-3 flex items-center justify-center text-gray-500 hover:text-green-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 rounded"
              >
                {showConfirmPassword ? (
                  <FaEyeSlash className="text-xl" />
                ) : (
                  <IoEyeSharp className="text-xl" />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 bg-gray-900 text-white text-sm font-semibold tracking-wider rounded-lg transition-all duration-300 hover:bg-green-700 hover:shadow-lg hover:shadow-green-700/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "UPDATING PASSWORD..." : "CHANGE PASSWORD"}
          </button>

        </form>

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

export default ChangePassword;
