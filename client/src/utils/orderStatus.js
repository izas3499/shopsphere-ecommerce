export const ORDER_STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

const orderStatusStyles = {
  PENDING: 'bg-slate-100 text-slate-700',
  PROCESSING: 'bg-amber-100 text-amber-800',
  SHIPPED: 'bg-sky-100 text-sky-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
}

const paymentStatusStyles = {
  PENDING: 'bg-amber-100 text-amber-800',
  PAID: 'bg-emerald-100 text-emerald-800',
  FAILED: 'bg-rose-100 text-rose-800',
}

const fallbackStatusStyle = 'bg-slate-100 text-slate-700'

export function getOrderStatusStyle(status) {
  return orderStatusStyles[status] || fallbackStatusStyle
}

export function getPaymentStatusStyle(status) {
  return paymentStatusStyles[status] || fallbackStatusStyle
}
