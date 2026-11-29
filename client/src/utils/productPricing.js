export function isProductDiscounted(product) {
  const price = Number(product?.price)
  const discountPrice = Number(product?.discountPrice)
  return Number.isFinite(price)
    && Number.isFinite(discountPrice)
    && discountPrice > 0
    && discountPrice < price
}

export function getEffectiveProductPrice(product) {
  if (isProductDiscounted(product)) return Number(product.discountPrice)
  const price = Number(product?.price)
  return Number.isFinite(price) ? price : 0
}

export function getProductDiscountPercentage(product) {
  if (!isProductDiscounted(product)) return 0
  return Math.round(((Number(product.price) - Number(product.discountPrice)) / Number(product.price)) * 100)
}
