using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Domain.Entities;
using AgriRent.Domain.Enums;

namespace AgriRent.Application.Interfaces.Repositories
{
    public interface IRentalRequestRepository : IRepository<RentalRequest>
    {
        // Get all requests made by a farmer
        Task<IEnumerable<RentalRequest>> GetByFarmerIdAsync(Guid farmerId);

        // Get all requests for equipment owned by an owner
        Task<IEnumerable<RentalRequest>> GetByOwnerIdAsync(Guid ownerId);

        // Get pending requests for a specific equipment
        Task<IEnumerable<RentalRequest>> GetPendingByEquipmentIdAsync(
            Guid equipmentId);

        // Check if equipment is already booked for given dates
        Task<bool> HasOverlappingRequestAsync(Guid equipmentId,
          DateTime startDate, DateTime endDate,
          Guid? excludeRequestId = null);
    }
}