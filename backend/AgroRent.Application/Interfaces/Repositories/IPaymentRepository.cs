using AgriRent.Domain.Entities;

namespace AgriRent.Application.Interfaces.Repositories
{
    public interface IPaymentRepository : IRepository<Payment>
    {
        // Get payment by rental request id
        Task<Payment> GetByRentalRequestIdAsync(Guid rentalRequestId);

        // Get all payments by farmer
        Task<IEnumerable<Payment>> GetByFarmerIdAsync(Guid farmerId);

        // Get payment by Razorpay order id
        Task<Payment> GetByRazorpayOrderIdAsync(string orderId);
    }
}