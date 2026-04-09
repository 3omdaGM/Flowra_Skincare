export const DiscountType = {
  Percentage: 0,
  FixedAmount: 1,
}

export const formatPrice = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount || 0)
}

export const formatDiscount = (type, value) => {
  if (type === DiscountType.Percentage) return `${value}% OFF`
  return `$${value} OFF`
}