using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Domain.Entities;

namespace AgriRent.Application.Interfaces.Repositories
{
    public interface IUserRepository : IRepository<User>
    {
        // Find user by email — used during login
        Task<User> GetByEmailAsync(string email);

        // Get all unverified owners — for admin panel
        Task<IEnumerable<User>> GetUnverifiedOwnersAsync();

        // Check if email already exists — during registration
        Task<bool> EmailExistsAsync(string email);
    }
}
