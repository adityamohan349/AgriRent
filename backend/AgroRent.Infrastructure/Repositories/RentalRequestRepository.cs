using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Application.Interfaces.Repositories;
using AgriRent.Domain.Entities;
using AgriRent.Domain.Enums;
using AgriRent.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AgriRent.Infrastructure.Repositories
{
    public class RentalRequestRepository : Repository<RentalRequest>,
                                           IRentalRequestRepository
    {
        public RentalRequestRepository(AgriRentDbContext context)
            : base(context) { }

        public async Task<IEnumerable<RentalRequest>> GetByFarmerIdAsync(
            Guid farmerId)
        {
            return await _dbSet
                .Where(r => r.FarmerId == farmerId)
                .Include(r => r.Equipment)
                .Include(r => r.Farmer)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<RentalRequest>> GetByOwnerIdAsync(
            Guid ownerId)
        {
            return await _dbSet
                .Where(r => r.Equipment.OwnerId == ownerId)
                .Include(r => r.Equipment)
                .Include(r => r.Farmer)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<RentalRequest>> GetPendingByEquipmentIdAsync(
            Guid equipmentId)
        {
            return await _dbSet
                .Where(r => r.EquipmentId == equipmentId
                         && r.Status == RentalStatus.Pending)
                .Include(r => r.Farmer)
                .ToListAsync();
        }

        public async Task<bool> HasOverlappingRequestAsync(
         Guid equipmentId, DateTime startDate, DateTime endDate,
         Guid? excludeRequestId = null)   // ← Add this parameter
        {
            return await _dbSet.AnyAsync(r =>
                r.EquipmentId == equipmentId &&
                r.Id != excludeRequestId &&   // ← Exclude current request
                (r.Status == RentalStatus.Approved ||
                 r.Status == RentalStatus.Active) &&
                r.RentalPeriod.StartDate < endDate &&
                r.RentalPeriod.EndDate > startDate);
        }
    }
}
