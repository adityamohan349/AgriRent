using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Domain.Entities;
using AgriRent.Domain.Enums;

namespace AgriRent.Application.Interfaces.Repositories
{
    public interface IEquipmentRepository : IRepository<Equipment>
    {
        // Get all equipment by a specific owner
        Task<IEnumerable<Equipment>> GetByOwnerIdAsync(Guid ownerId);

        // Get available equipment filtered by category
        Task<IEnumerable<Equipment>> GetAvailableByCategory(
            EquipmentCategory category);

        // Get equipment with its full rental history
        Task<Equipment> GetWithRentalRequestsAsync(Guid equipmentId);
        Task<IEnumerable<Equipment>> GetAllWithOwnerAsync();
    }
}