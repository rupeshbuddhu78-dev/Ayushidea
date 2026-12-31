// What a customer sees of a booking.
export const forCustomer = ({ bookingId, bikeName, bikeSlug, bikeImage, pickupLocation, from, to, days, parts, total, deposit, status, note, createdAt, customer }) => ({ bookingId, bikeName, bikeSlug, bikeImage, pickupLocation, from, to, days, parts, total, deposit, status, note, createdAt, name: customer.name });
