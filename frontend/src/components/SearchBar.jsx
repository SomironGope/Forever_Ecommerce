import { assets } from "../assets/products";
import { useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";

function SearchBar() {
  const { search, setSearch, showSearch, setShowSearch } =
    useContext(ShopContext);

  const location = useLocation();

  const visible =
    location.pathname === "/" || location.pathname.includes("collection");

  useEffect(() => {
    setSearch("");
    setShowSearch(false);
  }, [location.pathname, setSearch, setShowSearch]);

  if (!showSearch || !visible) {
    return null;
  }

  return showSearch && visible ? (
    <div className="text-center mt-0 outline-none border-none mb-3">
      <div className="inline-flex bg-white border border-green-600   items-center justify-center px-5 py-2 my-1 mx-3 rounded-full w-3/4 sm:w-1/2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-1 outline-none py-1 mr-1 rounded-md text-sm "
          type="text"
          placeholder="Search"
        />
        <img className="w-4" src={assets.searchIcon} alt="Search" />
      </div>
      <img
        onClick={() => setShowSearch(false)}
        className="inline w-5 sm:w-6 cursor-pointer"
        src={assets.crossIcon}
        alt="Close"
      />
    </div>
  ) : null;
}

export default SearchBar;
