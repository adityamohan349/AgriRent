using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Application.Interfaces.Repositories;

namespace AgriRent.Application.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        // All repositories accessible from one place
        IUserRepository Users { get; }
        IEquipmentRepository Equipments { get; }
        IRentalRequestRepository RentalRequests { get; }
        IRepository<Domain.Entities.Review> Reviews { get; }
        IRepository<Domain.Entities.RefreshToken> RefreshTokens { get; }
        IPaymentRepository Payments { get; }

        // Save ALL pending changes to database in one transaction
        Task<int> SaveChangesAsync();
    }
}
