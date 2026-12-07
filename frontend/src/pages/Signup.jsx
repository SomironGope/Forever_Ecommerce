import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { FaEyeSlash } from "react-icons/fa";
import { IoEyeSharp } from "react-icons/io5";
import api from "../utils/axiosInstance";

function Signup() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // -------------------Submit Handler--------------------
  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await api.post("/api/v1/user/register", formData);

      if (res.data.success) {
        localStorage.setItem("email", formData.email.trim().toLowerCase());
        toast.success(res.data.message);
        navigate("/verify");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
<form
      onSubmit={submitHandler}
      className="w-[90%] max-w-md mx-auto min-h-[75vh] flex items-center justify-center py-10 text-gray-800"
    >
      <div className="w-full bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-xl shadow-gray-200/70">

        {/* Header */}
        <div className="relative bg-[#b5e48c] px-6 py-8 text-center overflow-hidden">

          <div className="absolute -top-12 -right-10 w-36 h-36 rounded-full bg-white/20" />
          <div className="absolute -bottom-16 -left-10 w-40 h-40 rounded-full bg-white/20" />

          <div className="relative">
            <p className="text-xs font-semibold tracking-[3px] uppercase text-gray-700 mb-2">
              Join Forever
            </p>

            <h1 className="prata-regular text-3xl sm:text-4xl text-gray-900">
              Create Account
            </h1>

            <p className="text-sm text-gray-700 mt-3">
              Create an account and enjoy your shopping experience.
            </p>
          </div>
        </div>

        {/* Form Body */}
        <div className="px-5 sm:px-8 py-8">

          {/* First Name */}
          <div className="mb-4">
            <label
              htmlFor="firstName"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              First Name
            </label>

            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Enter your first name"
              autoComplete="given-name"
              required
              className="w-full px-4 py-3 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400"
            />
          </div>

          {/* Last Name */}
          <div className="mb-4">
            <label
              htmlFor="lastName"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Last Name
            </label>

            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Enter your last name"
              autoComplete="family-name"
              required
              className="w-full px-4 py-3 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400"
            />
          </div>

          {/* Email */}
          <div className="mb-4">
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
              value={formData.email}
              onChange={handleChange}
              placeholder="example@email.com"
              autoComplete="email"
              required
              className="w-full px-4 py-3 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400"
            />
          </div>

          {/* Password */}
          <div className="mb-4">
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={8}
                required
                className="w-full px-4 py-3 pr-12 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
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
              Password must contain at least 8 characters.
            </p>
          </div>

          {/* Signup Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-3 bg-gray-900 text-white text-sm font-semibold tracking-wider rounded-lg transition-all duration-300 hover:bg-green-700 hover:shadow-lg hover:shadow-green-700/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>

          {/* Login Link */}
          <div className="flex flex-wrap justify-center items-center gap-1 mt-7 text-sm">
            <p className="text-gray-500">
              Already have an account?
            </p>

            <Link
              to="/login"
              className="font-semibold text-green-700 hover:text-green-900 transition-colors"
            >
              Login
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
    </form>
  );
}

export default Signup;
