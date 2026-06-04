using AgriRent.Application.Interfaces.Repositories;
using AgriRent.Domain.Entities;
using AgriRent.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AgriRent.Infrastructure.Repositories
{
    public class PaymentRepository : Repository<Payment>,
                                     IPaymentRepository
    {
        public PaymentRepository(AgriRentDbContext context)
            : base(context) { }

        public async Task<Payment> GetByRentalRequestIdAsync(
            Guid rentalRequestId)
        {
            return await _dbSet
                .Include(p => p.Farmer)
                .Include(p => p.RentalRequest)
                .FirstOrDefaultAsync(p =>
                    p.RentalRequestId == rentalRequestId);
        }

        public async Task<IEnumerable<Payment>> GetByFarmerIdAsync(
            Guid farmerId)
        {
            return await _dbSet
                .Include(p => p.RentalRequest)
                    .ThenInclude(r => r.Equipment)
                .Where(p => p.FarmerId == farmerId)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }

        public async Task<Payment> GetByRazorpayOrderIdAsync(
            string orderId)
        {
            return await _dbSet
                .FirstOrDefaultAsync(p =>
                    p.RazorpayOrderId == orderId);
        }
    }
}