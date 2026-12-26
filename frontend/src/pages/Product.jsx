import { useContext, useEffect, useMemo, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { useParams } from "react-router-dom";
import RelativeProduct from "../components/RelativeProduct";
import ReviewSection from "../components/ReviewSection";

function Products() {
  const { productId } = useParams();

  return <ProductDetails key={productId} productId={productId} />;
}

function ProductDetails({ productId }) {
  const {
    products,
    currency,
    addToCart,
    toggleWishList,
    isInWishList,
  } = useContext(ShopContext);

  const [reviewCount, setReviewCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [image, setImage] = useState(null);
  const [size, setSize] = useState("");
  const [activeTab, setActiveTab] = useState("description");

  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });

  const productData = useMemo(
    () => products.find((item) => item._id === productId),
    [products, productId]
  );

  const selectedVariant = useMemo(
    () =>
      productData?.variants?.find(
        (variant) => variant._id?.toString() === selectedVariantId
      ) || productData?.variants?.[0],
    [productData, selectedVariantId]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [productId]);

  const displayImage = image || selectedVariant?.images?.[0]?.url;

  const availableSizes =
    selectedVariant?.sizes?.filter(
      (item) => Number(item.stock) > 0
    ) || [];

  const selectedSizeData = selectedVariant?.sizes?.find(
    (item) => item.size === size
  );

  const isWishlisted = productData
    ? isInWishList(productData._id)
    : false;

 

  const handleColorChange = (variant) => {
    setSelectedVariantId(variant._id.toString());
    setImage(null);
    setSize("");
    setIsZoomed(false);
  };

  const handleWishlist = async () => {
    if (!productData || wishlistLoading) return;

    try {
      setWishlistLoading(true);

      await toggleWishList(
        productData._id,
        selectedVariant?._id
      );
    } catch (error) {
      console.error("Wishlist error:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (
      !productData ||
      !selectedVariant ||
      !size ||
      cartLoading
    ) {
      return;
    }

    try {
      setCartLoading(true);

      await addToCart(
        productData._id,
        selectedVariant._id,
        size
      );
    } catch (error) {
      console.error("Add to cart error:", error);
    } finally {
      setCartLoading(false);
    }
  };

  const updateZoomPosition = (clientX, clientY, element) => {
    const rect = element.getBoundingClientRect();

    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    setZoomPosition({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  };

  const handleTouchMove = (event) => {
    const touch = event.touches[0];

    if (touch) {
      updateZoomPosition(
        touch.clientX,
        touch.clientY,
        event.currentTarget
      );
    }
  };

  const showReviews = () => {
    setActiveTab("reviews");

    window.setTimeout(() => {
      document.getElementById("product-reviews")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  };

  if (!productData) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <p className="text-lg font-semibold text-gray-600">
          Product not found
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">

      {/* Product details */}
      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">

        {/* Product gallery */}
        <div className="min-w-0">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">

            {/* Thumbnails */}
            {selectedVariant?.images?.length > 0 && (
              <div className="grid grid-cols-4 gap-2 sm:flex sm:w-20 sm:shrink-0 sm:flex-col sm:gap-3">
                {selectedVariant.images.map((item, index) => (
                  <button
                    type="button"
                    key={item.public_id || item.url || index}
                    onClick={() => {
                      setImage(item.url);
                      setIsZoomed(false);
                    }}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={displayImage === item.url}
                    className={`overflow-hidden rounded-xl border-2 bg-white transition ${
                      displayImage === item.url
                        ? "border-green-700"
                        : "border-gray-100 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={`${productData.name} view ${index + 1}`}
                      className="aspect-3/4 w-full object-cover sm:aspect-square"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main image */}
            <div
              className="group relative aspect-4/5 min-w-0 flex-1 touch-pan-y overflow-hidden rounded-2xl bg-gray-50"
              onMouseEnter={() => {
                if (
                  window.matchMedia(
                    "(hover: hover) and (pointer: fine)"
                  ).matches
                ) {
                  setIsZoomed(true);
                }
              }}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={(event) => {
                if (
                  window.matchMedia(
                    "(hover: hover) and (pointer: fine)"
                  ).matches
                ) {
                  updateZoomPosition(
                    event.clientX,
                    event.clientY,
                    event.currentTarget
                  );
                }
              }}
              onTouchStart={() => setIsZoomed(true)}
              onTouchMove={handleTouchMove}
              onTouchEnd={() => setIsZoomed(false)}
              onTouchCancel={() => setIsZoomed(false)}
            >
              {displayImage ? (
                <img
                  src={displayImage}
                  alt={productData.name}
                  draggable="false"
                  className={`h-full w-full select-none object-contain transition-transform duration-200 ease-out ${
                    isZoomed ? "scale-125" : "scale-100"
                  }`}
                  style={{
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-sm text-gray-400">
                  No product image available
                </div>
              )}

              {/* Wishlist */}
              <button
                type="button"
                onClick={handleWishlist}
                disabled={wishlistLoading}
                aria-label={
                  isWishlisted
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                aria-pressed={isWishlisted}
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-xl shadow-md transition hover:scale-105 disabled:cursor-wait"
              >
                {wishlistLoading ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
                ) : (
                  <span
                    className={
                      isWishlisted ? "text-red-500" : "text-gray-700"
                    }
                  >
                    {isWishlisted ? "♥" : "♡"}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Product information */}
        <div className="min-w-0 lg:pt-1">

          <div className="border-b border-gray-100 pb-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-green-700">
              Forever Collection
            </p>

            <h1 className="text-2xl font-semibold leading-tight text-gray-900 sm:text-3xl">
              {productData.name}
            </h1>

            {/* Price and review summary */}
            <div className="mt-4">
              <p className="text-2xl font-bold tracking-tight text-gray-900">
                {currency} {productData.price}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-lg leading-none text-amber-500">
                  ★
                </span>

                <span className="font-semibold text-gray-800">
                  {averageRating.toFixed(1)}
                </span>

                <span className="text-gray-300">|</span>

                <button
                  type="button"
                  onClick={showReviews}
                  className="font-medium text-gray-500 underline decoration-gray-300 underline-offset-4 transition hover:text-green-700 hover:decoration-green-700"
                >
                  {reviewCount} {reviewCount === 1 ? "Review" : "Reviews"}
                </button>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-gray-600">
              {productData.shortDescription || productData.description}
            </p>
          </div>

          {/* Color selection */}
          <div className="border-b border-gray-100 py-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-gray-900">
                Select Color
              </h2>

              <span className="text-sm text-gray-500">
                {selectedVariant?.color?.name || "Choose a color"}
              </span>
            </div>

            {productData.variants?.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {productData.variants.map((variant) => {
                  const isSelected =
                    selectedVariant?._id?.toString() ===
                    variant._id?.toString();

                  return (
                    <button
                      type="button"
                      key={variant._id}
                      onClick={() => handleColorChange(variant)}
                      aria-pressed={isSelected}
                      aria-label={`Select ${
                        variant.color?.name || "color"
                      }`}
                      className={`rounded-xl border-2 p-1.5 transition ${
                        isSelected
                          ? "border-green-700 bg-green-50"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      {variant.images?.[0]?.url ? (
                        <img
                          src={variant.images[0].url}
                          alt={`${productData.name} - ${
                            variant.color?.name || "color"
                          }`}
                          className="h-20 w-16 rounded-lg object-cover sm:h-24 sm:w-20"
                        />
                      ) : (
                        <span
                          className="block h-20 w-16 rounded-lg sm:h-24 sm:w-20"
                          style={{
                            backgroundColor:
                              variant.color?.hex || "#FFFFFF",
                          }}
                        />
                      )}

                      <span className="mt-2 block max-w-20 truncate text-center text-xs font-medium text-gray-700">
                        {variant.color?.name || "Color"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No color variants available.
              </p>
            )}
          </div>

          {/* Size selection */}
          <div className="border-b border-gray-100 py-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-gray-900">
                Select Size
              </h2>

              {selectedSizeData && (
                <span className="text-xs font-medium text-green-700">
                  {Number(selectedSizeData.stock)} available
                </span>
              )}
            </div>

            {selectedVariant?.sizes?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedVariant.sizes.map((item) => {
                  const isOutOfStock = Number(item.stock) <= 0;
                  const isSelected = size === item.size;

                  return (
                    <button
                      type="button"
                      key={item.size}
                      disabled={isOutOfStock}
                      onClick={() => setSize(item.size)}
                      aria-pressed={isSelected}
                      className={`min-w-14 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                        isOutOfStock
                          ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-300 line-through"
                          : isSelected
                            ? "border-gray-900 bg-gray-900 text-white"
                            : "border-gray-200 bg-white text-gray-700 hover:border-gray-900"
                      }`}
                    >
                      {item.size}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                {selectedVariant
                  ? "No sizes available for this color."
                  : "No color variant available."}
              </p>
            )}

            {selectedVariant?.sizes?.length > 0 &&
              availableSizes.length === 0 && (
                <p className="mt-3 text-sm font-medium text-red-600">
                  Currently out of stock
                </p>
              )}
          </div>

          {/* Add to cart */}
          <div className="mt-6">
            <button
              type="button"
              disabled={!selectedVariant || !size || cartLoading}
              onClick={handleAddToCart}
              className="w-full rounded-xl bg-gray-900 px-6 py-4 text-sm font-semibold tracking-wider text-white shadow-sm transition hover:bg-green-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {cartLoading ? "ADDING TO CART..." : "ADD TO CART"}
            </button>

            {!size && availableSizes.length > 0 && (
              <p className="mt-2 text-center text-xs text-gray-400">
                Please select a size to continue
              </p>
            )}
          </div>

          {/* Store benefits */}
          <div className="mt-7 grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-600 sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <span className="font-bold text-green-700">✓</span>
              100% Original Product
            </p>

            <p className="flex items-center gap-2">
              <span className="font-bold text-green-700">✓</span>
              Cash on delivery available
            </p>

            <p className="flex items-center gap-2 sm:col-span-2">
              <span className="font-bold text-green-700">✓</span>
              Easy return and exchange within 7 days
            </p>
          </div>
        </div>
      </section>

      {/* Description and reviews */}
      <section
        id="product-reviews"
        className="mt-16 scroll-mt-24 sm:mt-20"
      >
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab("description")}
            aria-pressed={activeTab === "description"}
            className={`border-b-2 px-5 py-3 text-sm font-semibold transition outline-none ${
              activeTab === "description"
                ? "border-gray-900 text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            Description
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            aria-pressed={activeTab === "reviews"}
            className={`border-b-2 px-5 py-3 text-sm font-semibold transition outline-none ${
              activeTab === "reviews"
                ? "border-gray-900 text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            Reviews ({reviewCount})
          </button>
        </div>

        <div className="py-6 sm:py-8">

          {/* Description */}
          {activeTab === "description" && (
            <div className="space-y-8 text-sm leading-7 text-gray-600">
              {productData.description && (
                <p className="whitespace-pre-line">
                  {productData.description}
                </p>
              )}

              {productData.mediumDescription && (
                <div>
                  <h3 className="mb-3 text-lg font-semibold text-gray-900">
                    About This Product
                  </h3>

                  <p className="whitespace-pre-line">
                    {productData.mediumDescription}
                  </p>
                </div>
              )}

              {productData.features?.length > 0 && (
                <div>
                  <h3 className="mb-3 text-lg font-semibold text-gray-900">
                    Product Features
                  </h3>

                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {productData.features.map((feature, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 rounded-lg bg-gray-50 px-4 py-3"
                      >
                        <span className="font-bold text-green-700">
                          ✓
                        </span>

                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {/* Specifications */}
                <div>
                  <h3 className="mb-3 text-lg font-semibold text-gray-900">
                    Product Specifications
                  </h3>

                  {productData.specifications?.length > 0 ? (
                    <div className="overflow-hidden rounded-xl border border-gray-200">
                      {productData.specifications.map((spec, index) => (
                        <div
                          key={index}
                          className={`grid grid-cols-2 gap-4 px-4 py-3 ${
                            index % 2 === 0
                              ? "bg-gray-50"
                              : "bg-white"
                          }`}
                        >
                          <span className="font-medium text-gray-700">
                            {spec.name}
                          </span>

                          <span className="break-word text-gray-600">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">
                      No specifications available.
                    </p>
                  )}
                </div>

                {/* Care instructions */}
                <div>
                  <h3 className="mb-3 text-lg font-semibold text-gray-900">
                    Care Instructions
                  </h3>

                  <p className="whitespace-pre-line">
                    {productData.careInstructions || "Not available"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Reviews - ALWAYS MOUNTED */}
          <div
            className={
              activeTab === "reviews" ? "block" : "hidden"
            }
          >
            <ReviewSection
              productId={productData._id}
              onReviewCountChange={setReviewCount}
               onAverageRatingChange={setAverageRating}
            />
          </div>
        </div>
      </section>

      {/* Related products */}
      <section className="mt-8">
        <RelativeProduct
          category={productData.category}
          subCategory={productData.subCategory}
        />
      </section>
    </main>
  );
}

export default Products;