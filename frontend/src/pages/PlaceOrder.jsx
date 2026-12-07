import { useContext, useState } from "react";
import CartTotal from "../components/CartTotal";
import Title from "../components/Title";
import { ShopContext } from "../context/ShopContext";
import api from "../utils/axiosInstance";
import { toast } from "react-toastify";

function PlaceOrder() {
  const [method, setMethod] = useState("ONLINE");
  const { navigate, cartItems, token, setCartItems } = useContext(ShopContext);
  const [loading, setLoading] = useState(false);

  const [address, setAddress] = useState({
    firstName: "",
    lastName: "",
    street: "",
    city: "",
    postalCode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (e) => {
    const { name, value } = e.target;

    setAddress((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const submitPlaceOrder = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Please login before placing an order");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      // ------------------Convert cartItems object into order items array-------------------
const orderItems = [];

for (const productId in cartItems) {
  for (const variantId in cartItems[productId]) {
    for (const size in cartItems[productId][variantId]) {
      const quantity = cartItems[productId][variantId][size];

      if (quantity > 0) {
        orderItems.push({
          productId,
          variantId,
          size,
          quantity,
        });
      }
    }
  }
}

      // ----------------------Check cart-----------------------

      if (orderItems.length === 0) {
        toast.error("Your cart is empty");
        navigate("/cart");
        return;
      }

      const response = await api.post(`/api/v1/order`, {
        items: orderItems,
        address,
        paymentMethod: method,
      });

      if (response.data.success) {
        const orderId = response.data.order._id;
        // ---------------COD------------------
        if (method === "COD") {
          await api.delete(`/api/v1/cart/clear`);

          // ------------------Clear frontend cart ---------------------
          setCartItems({});

          toast.success("Order placed successfully");

          //--------------- Go to orders page ---------------------------
          navigate("/orders");
        }

        // --------------------SSLCOMMERZ-----------------------------------
        else if (method === "ONLINE") {
          // Redirect to Moyasar checkout
          const paymentResponse = await api.post(
            `/api/v1/payment/moyasar/create`,
            {
              orderId,
            },
          );

          if (paymentResponse.data.success) {
            // Redirect customer to Moyasar
            window.location.href = paymentResponse.data.transactionUrl;
          } else {
            toast.error(
              paymentResponse.data.message || "Failed to start Moyasar payment",
            );
          }
        }
      }
    } catch (error) {
      console.error("Place Order Error:", error);

      toast.error(error.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submitPlaceOrder}
      className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min:h-[80vh]"
    >
      {/* Left Side */}
      <div className="flex flex-col gap-4 w-full sm:max-w-120">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1={"DELIVERY"} text2={"INFORMATION"} />
        </div>
        <div className="flex gap-3">
          <input
            onChange={onChangeHandler}
            name="firstName"
            value={address.firstName}
            className="border border-gray-400  text-base  rounded py-1 px-3 w-full outline-none focus:border-green-600 "
            type="text"
            placeholder="First name"
            required
          />
          <input
            onChange={onChangeHandler}
            name="lastName"
            value={address.lastName}
            className="border border-gray-400  text-base rounded py-1 px-3 w-full outline-none focus:border-green-600 "
            type="text"
            placeholder="Last name"
            required
          />
        </div>

        <input
          onChange={onChangeHandler}
          name="street"
          value={address.street}
          className="border border-gray-400 text-base rounded py-1 px-3 w-full outline-none focus:border-green-600 "
          type="text"
          placeholder="Street"
          required
        />
        <div className="flex gap-3">
          <input
            onChange={onChangeHandler}
            name="city"
            value={address.city}
            className="border border-gray-400 text-base rounded py-1 px-3 w-full outline-none focus:border-green-600 "
            type="text"
            placeholder="City"
            required
          />
        </div>
        <div className="flex gap-3">
          <input
            onChange={onChangeHandler}
            name="postalCode"
            value={address.postalCode}
            className="border border-gray-400 text-base rounded py-1 px-3 w-full outline-none focus:border-green-600 "
            type="number"
            placeholder="PostalCode"
            required
          />
          <input
            onChange={onChangeHandler}
            name="country"
            value={address.country}
            className="border border-gray-400 text-base rounded py-1 px-3 w-full outline-none focus:border-green-600 "
            type="text"
            placeholder="Country"
            required
          />
        </div>
        <input
          onChange={onChangeHandler}
          name="phone"
          value={address.phone}
          className="border border-gray-400 text-base rounded py-1 px-3 w-full outline-none focus:border-green-600 "
          type="tel"
          placeholder="Phone"
          required
        />
      </div>

      {/* ------------------------------------Right Side ------------------------------- */}
      <div className="mt-8">
        <div className="mt-8 min-w-80">
          <CartTotal />
        </div>
        <div className="mt-12">
          <Title text1={"PAYMENT"} text2={"METHOD"} />

          {/* ------------------------PAYMENT Method Selection -----------------------*/}
          <div className="flex gap-3 flex-col lg:flex-row">
            {/* --------------------------Moyasar Payment Gateway----------------------- */}

            <div
              onClick={() => setMethod("ONLINE")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${method === "ONLINE" ? "bg-green-400" : ""}`}
              ></p>

              <p className="text-gray-500 text-sm font-medium mx-4">ONLINE</p>
            </div>

            {/* ---------------------------CASH ON DELIVERY------------------------ */}

            <div
              onClick={() => setMethod("COD")}
              className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${method === "COD" ? "bg-green-400" : ""}`}
              ></p>
              <p className="text-gray-500 text-sm font-medium mx-4">
                CASH ON DELIVERY
              </p>
            </div>
          </div>
        </div>
        <div className="w-full text-end mt-8">
          <button
            type="submit"
            disabled={loading}
            className="bg-black text-white px-6 py-3 text-sm cursor-pointer rounded-md hover:opacity-70 transition"
          >
            {loading ? "PLACE ORDER..." : "PLACE ORDER"}{" "}
          </button>
        </div>
      </div>
    </form>
  );
}

export default PlaceOrder;
