import { IoMenu } from "react-icons/io5";
import { assets } from "../assets/products";

import { FaShoppingCart } from "react-icons/fa";
import { FaRegHeart } from "react-icons/fa6";

import { FaMagnifyingGlass } from "react-icons/fa6";
import { GoChevronRight } from "react-icons/go";

import { Link, NavLink, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";

function Navber() {
  const navigate = useNavigate();

  const [visibleMenu, setVisibleMenu] = useState(false);
  const [visibleProfile, setVisibleProfile] = useState(false);

  const { setShowSearch, getCartCount,getWishListCount, token, logout, user } = useContext(ShopContext);

  const [loading, setLoading] = useState(false);

  // ---------------------Logout Handler-----------------------
  const logoutHandler = async () => {
    if (loading) return;

    setLoading(true);

    try {
      // Call backend logout API

      const success = await logout();

      if (success) {
        navigate("/login", { replace: true });
      }

      // Clear frontend authentication data
    } catch (error) {
      console.error("Logout failed:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <nav className="bg-[#b5e48c]  rounded-sm flex items-center justify-between  p-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw] xl:px-[12vw] py-5 font-medium border-b-2 border-gray-500">
      <Link to="/">
        <h2 className="text-2xl font-bold text-gray-700 hover:text-[#ba181b]">
          SG Somiron
        </h2>
      </Link>

      {/* // Nav Links // */}

      <ul className=" hidden sm:flex gap-5 text-sm text-grey-700">
        <li>
          <NavLink
            className="flex flex-col items-center  gap-1 hover:text-[#ba181b]"
            to="/"
          >
            <p>HOME</p>
            <hr className=" hidden w-3/4 border-none h-[1.5px] bg-gray-700" />
          </NavLink>
        </li>

        <li>
          <NavLink
            className="flex flex-col items-center  gap-1 hover:text-[#ba181b]"
            to="/collection"
          >
            <p>COLLECTION</p>
            <hr className=" hidden w-3/4 border-none h-[1.5px] bg-gray-700" />
          </NavLink>
        </li>

        <li>
          <NavLink
            className="flex flex-col items-center  gap-1 hover:text-[#ba181b]"
            to="/about"
          >
            <p>ABOUT</p>
            <hr className="hidden w-3/4 border-none h-[1.5px] bg-gray-700" />
          </NavLink>
        </li>

        <li>
          {" "}
          <NavLink
            className="flex flex-col items-center  gap-1 hover:text-[#ba181b]"
            to="/contact"
          >
            <p>CONTACT</p>
            <hr className="hidden w-3/4 border-none h-[1.5px] bg-gray-700" />
          </NavLink>
        </li>
      </ul>
      <div className="flex items-center gap-6">
        {/* // Search Icon //  */}

        <FaMagnifyingGlass
          onClick={() => setShowSearch(true)}
          className="w-5 cursor-pointer"
        />

        {/* // User Profile // */}

        {/* // User Profile // */}
        <div className="relative">
          <div className="relative group">
            <img
              src={user?.profilePic || assets.userIcon}
              alt="Profile"
              className="w-5 h-5 rounded-full object-cover cursor-pointer"
              onClick={() => {
                if (!token) {
                  navigate("/login");
                } else {
                  setVisibleProfile((prev) => !prev);
                }
              }}
            />

            {token && (
              <div
                className={`absolute right-0 top-4 z-50 pt-2 ${
                  visibleProfile ? "block" : "hidden md:group-hover:block"
                }`}
              >
                <div className="flex flex-col gap-2 w-36 py-3 px-5 bg-slate-100 rounded-md shadow-md text-gray-500">
                  <NavLink
                    to="/profile"
                    onClick={() => setVisibleProfile(false)}
                  >
                    <p className="cursor-pointer hover:text-[#03045e]">
                      My Profile
                    </p>
                  </NavLink>

                  <NavLink
                    to="/orders"
                    onClick={() => setVisibleProfile(false)}
                  >
                    <p className="cursor-pointer hover:text-[#03045e]">
                      Orders
                    </p>
                  </NavLink>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={logoutHandler}
                    className="text-left cursor-pointer hover:text-[#03045e] disabled:opacity-50"
                  >
                    {loading ? "Logging out..." : "Logout"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cart Icons */}

        <Link to="/cart" className=" hidden sm:block relative">
          <FaShoppingCart className="w-5 min-w-5" />
          <p className="absolute -right-1.25 -bottom-1.25 w-4 text-center leading-4 bg-red-600 text-white aspect-square rounded-full text-[8px]">
            {getCartCount()}
          </p>
        </Link>

        {/* ----------Wishlist------------------- */}
          <Link to="/wishlist" className=" hidden sm:block relative">
          <FaRegHeart className="w-6 min-w-6"/>
          <p className="absolute -right-1.25 -bottom-1.25 w-4 text-center leading-4 bg-red-600 text-white aspect-square rounded-full text-[8px]">
            {getWishListCount()}
          </p>
        </Link>


        {/* // Menu Icons // */}
        <IoMenu
          onClick={() => setVisibleMenu(true)}
          className="w-6 h-6 font-bold text-black hover:cursor-pointer sm:hidden"
        />
      </div>

      {/* // Side bar for Small devices Screen // */}
      <div
        className={`fixed top-0 right-0 bottom-0 overflow-hidden bg-white transition-all z-50 ${visibleMenu ? "w-full " : "w-0"}`}
      >
        <div className="flex flex-col text-gray-800 m-5">
          <div className="flex items-center justify-between gap-4 p-3">
            <div onClick={() => setVisibleMenu(false)} className="flex ">
              <GoChevronRight className="h-5 w-5 rotate-180 cursor-pointer" />
              <p className="text-sm mr-1 ">Back</p>
            </div>

            {/* Cart Icons and Wishlist */}
           <div className="flex gap-3">
               <Link
              onClick={() => setVisibleMenu(false)}
              to="/cart"
              className="relative"
            >
              <FaShoppingCart className="w-5 min-w-5" />
              <p className="absolute -right-1.25 -bottom-1.25 w-4 text-center leading-4 bg-red-600 text-white aspect-square rounded-full text-[8px]">
                {getCartCount()}
              </p>
            </Link>

            <Link to="/wishlist" onClick = {() => setVisibleMenu(false)} className="relative">
          <FaRegHeart className="w-6 min-w-6"/>
          <p className="absolute -right-1.25 -bottom-1.25 w-4 text-center leading-4 bg-red-600 text-white aspect-square rounded-full text-[8px]">
            {getWishListCount()}
          </p>
        </Link>
           </div>
           
          </div>
          <div className=" small-device-link flex flex-col text-justify">
            <NavLink
              onClick={() => setVisibleMenu(false)}
              className="small-device-link py-2 pl-6 border-b border-gray-500"
              to="/"
            >
              HOME
            </NavLink>
            <NavLink
              onClick={() => setVisibleMenu(false)}
              className="small-device-link py-2 pl-6   border-b border-gray-500"
              to="/collection"
            >
              COLLECTION
            </NavLink>
            <NavLink
              onClick={() => setVisibleMenu(false)}
              className="small-device-link py-2 pl-6 border-b border-gray-500"
              to="/about"
            >
              ABOUT
            </NavLink>
            <NavLink
              onClick={() => setVisibleMenu(false)}
              className="small-device-link py-2 pl-6  border-b border-gray-500"
              to="/contact"
            >
              CONTACT
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navber;
