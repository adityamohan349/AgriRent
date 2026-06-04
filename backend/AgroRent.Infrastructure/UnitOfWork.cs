using AgriRent.Application.Interfaces;
using AgriRent.Application.Interfaces.Repositories;
using AgriRent.Domain.Entities;
using AgriRent.Infrastructure.Data;
using AgriRent.Infrastructure.Repositories;

namespace AgriRent.Infrastructure
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly AgriRentDbContext _context;

        // Private backing fields — created only when first accessed
        private IUserRepository _users;
        private IEquipmentRepository _equipments;
        private IRentalRequestRepository _rentalRequests;
        private IRepository<Review> _reviews;
        private IRepository<Domain.Entities.RefreshToken> _refreshTokens;
        private IPaymentRepository _payments;


        public UnitOfWork(AgriRentDbContext context)
        {
            _context = context;
        }

        // Lazy initialization — repository created only when needed
        public IUserRepository Users =>
            _users ??= new UserRepository(_context);

        public IEquipmentRepository Equipments =>
            _equipments ??= new EquipmentRepository(_context);
        public IRepository<Domain.Entities.RefreshToken> RefreshTokens =>
            _refreshTokens ??= new Repository<Domain.Entities.RefreshToken>(_context);
        public IPaymentRepository Payments =>
            _payments ??= new PaymentRepository(_context);

        public IRentalRequestRepository RentalRequests =>
            _rentalRequests ??= new RentalRequestRepository(_context);

        public IRepository<Review> Reviews =>
            _reviews ??= new Repository<Review>(_context);

        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}