import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { toast } from "react-toastify";
import api from "../utils/axiosInstance";

import { FaEyeSlash } from "react-icons/fa";
import { IoEyeSharp } from "react-icons/io5";

function Login() {
  const navigate = useNavigate();

  const { setToken } = useContext(ShopContext);

  const [showPassword, setPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handlChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const response = await api.post("/api/v1/user/login", formData, {
        withCredentials: true,
      });

      const data = response.data;

      // Validate login response
      if (!data.success || !data.accessToken) {
        toast.error(data.message || "Login failed.");
        return;
      }

      // 1. Store access token first.
      // Axios can now read it from localStorage for the merge request.
      localStorage.setItem("accessToken", data.accessToken);

      // 2. Read guest cart
      try {
        const savedCart = localStorage.getItem("guestCart");
        const guestCart = savedCart ? JSON.parse(savedCart) : {};

        // 3. Convert guest cart object into the array
        // expected by the backend mergeGuestCart controller.
        const guestItems = Object.entries(guestCart).flatMap(
          ([productId, variants]) =>
            Object.entries(variants).flatMap(([variantId, sizes]) =>
              Object.entries(sizes).map(([size, quantity]) => ({
                productId,
                variantId,
                size,
                quantity,
              })),
            ),
        );

        // 4. Merge only when guest cart has items.
        if (guestItems.length > 0) {
          try {
            const mergeResponse = await api.post("/api/v1/cart/merge", {
              items: guestItems,
            });

            if (mergeResponse.data.success) {
              // Delete guest cart only after successful backend merge.
              localStorage.removeItem("guestCart");
            }
          } catch (mergeError) {
            console.error(
              "Guest cart merge error:",
              mergeError.response?.data || mergeError.message,
            );

            // Keep guestCart in localStorage if merge fails.
            toast.warning(
              mergeError.response?.data?.message ||
                "Login successful, but cart merge failed. Your guest cart is saved.",
            );
          }
        }
      } catch (cartError) {
        console.error("Guest cart processing error:", cartError);
        toast.warning(
          "Login successful, but guest cart could not be processed.",
        );
      }

      // 5. Update global authentication state AFTER merge attempt.
      setToken(data.accessToken);

      toast.success(data.message || "Login successful.");
      navigate("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again.",
      );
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

    {/* Green Header */}
    <div className="relative bg-[#b5e48c] px-6 py-8 text-center overflow-hidden">

      <div className="absolute -top-12 -right-10 w-36 h-36 rounded-full bg-white/20" />
      <div className="absolute -bottom-16 -left-10 w-40 h-40 rounded-full bg-white/20" />

      <div className="relative">
        <p className="text-xs font-semibold tracking-[3px] uppercase text-gray-700 mb-2">
          Welcome Back
        </p>

        <h1 className="prata-regular text-3xl sm:text-4xl text-gray-900">
          Login
        </h1>

        <p className="text-sm text-gray-700 mt-3">
          Sign in to continue shopping with Forever.
        </p>
      </div>
    </div>

    {/* Form Body */}
    <div className="px-5 sm:px-8 py-8">

      {/* Email */}
      <div className="mb-5">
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
          autoComplete="email"
          required
          onChange={handlChange}
          placeholder="example@email.com"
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
            onChange={handlChange}
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            className="w-full px-4 py-3 pr-12 text-base bg-gray-50 border border-gray-200 rounded-lg outline-none transition-all duration-200 focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-100 placeholder:text-gray-400"
          />

          <button
            type="button"
            onClick={() => setPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-3 flex items-center justify-center text-gray-500 hover:text-green-700 transition-colors"
          >
            {showPassword ? (
              <FaEyeSlash className="text-xl" />
            ) : (
              <IoEyeSharp className="text-xl" />
            )}
          </button>
        </div>
      </div>

      {/* Forgot Password */}
      <div className="flex justify-end mb-6">
        <Link
          to="/forgot-password"
          className="text-sm font-medium text-gray-600 hover:text-green-700 transition-colors"
        >
          Forgot password?
        </Link>
      </div>

      {/* Login Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-gray-900 text-white text-sm font-semibold tracking-wider rounded-lg transition-all duration-300 hover:bg-green-700 hover:shadow-lg hover:shadow-green-700/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "LOGGING IN..." : "LOGIN"}
      </button>

      {/* Signup */}
      <div className="flex flex-wrap justify-center items-center gap-1 mt-7 text-sm">
        <p className="text-gray-500">
          Don't have an account?
        </p>

        <Link
          to="/signup"
          className="font-semibold text-green-700 hover:text-green-900 transition-colors"
        >
          Create Account
        </Link>
      </div>

      {/* Bottom Decoration */}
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

export default Login;
