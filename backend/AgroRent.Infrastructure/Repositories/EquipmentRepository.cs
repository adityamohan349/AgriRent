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
    public class EquipmentRepository : Repository<Equipment>,
                                       IEquipmentRepository
    {
        public EquipmentRepository(AgriRentDbContext context)
            : base(context) { }

        public async Task<IEnumerable<Equipment>> GetByOwnerIdAsync(
            Guid ownerId)
        {
            return await _dbSet
                .Where(e => e.OwnerId == ownerId)
                .Include(e => e.Owner)
                .OrderByDescending(e => e.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<Equipment>> GetAllWithOwnerAsync()
        {
            return await _dbSet
                .Include(e => e.Owner)
                .OrderByDescending(e => e.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<Equipment>> GetAvailableByCategory(
            EquipmentCategory category)
        {
            return await _dbSet
                .Where(e => e.IsAvailable == true
                         && e.Category == category)
                .Include(e => e.Owner)
                .OrderByDescending(e => e.CreatedAt)
                .ToListAsync();
        }

        public async Task<Equipment> GetWithRentalRequestsAsync(
            Guid equipmentId)
        {
            return await _dbSet
                .Include(e => e.Owner)
                .Include(e => e.RentalRequests)
                    .ThenInclude(r => r.Farmer)
                .FirstOrDefaultAsync(e => e.Id == equipmentId);
        }
    }
}
