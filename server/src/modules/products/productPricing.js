const isProductDiscounted = (product) => {
  const price = Number(product?.price);
  const discountPrice = Number(product?.discountPrice);
  return Number.isFinite(price)
    && Number.isFinite(discountPrice)
    && discountPrice > 0
    && discountPrice < price;
};

const getEffectiveProductPrice = (product) => {
  if (isProductDiscounted(product)) return Number(product.discountPrice);
  const price = Number(product?.price);
  return Number.isFinite(price) ? price : 0;
};

const getDiscountedPriceExpression = () => ({
  $and: [
    { $gt: ['$discountPrice', 0] },
    { $lt: ['$discountPrice', '$price'] },
  ],
});

const getEffectivePriceExpression = () => ({
  $cond: [
    getDiscountedPriceExpression(),
    '$discountPrice',
    '$price',
  ],
});

module.exports = {
  isProductDiscounted,
  getEffectiveProductPrice,
  getDiscountedPriceExpression,
  getEffectivePriceExpression,
};
