using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Application.Interfaces.Repositories;
using AgriRent.Domain.Common;
using AgriRent.Domain.Entities;
using AgriRent.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AgriRent.Infrastructure.Repositories
{
    public class UserRepository : Repository<User>, IUserRepository
    {
        public UserRepository(AgriRentDbContext context)
            : base(context) { }

        public async Task<User> GetByEmailAsync(string email)
        {
            return await _dbSet
                .FirstOrDefaultAsync(u =>
                    u.Email.ToLower() == email.ToLower());
        }

        public async Task<IEnumerable<User>> GetUnverifiedOwnersAsync()
        {
            return await _dbSet
                .Where(u => u.Role == Roles.Owner
                         && u.IsVerified == false)
                .OrderBy(u => u.CreatedAt)
                .ToListAsync();
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            return await _dbSet
                .AnyAsync(u => u.Email.ToLower() == email.ToLower());
        }
    }
}