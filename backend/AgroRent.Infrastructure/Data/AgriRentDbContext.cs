using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AgriRent.Infrastructure.Data
{
    public class AgriRentDbContext : DbContext
    {
        public AgriRentDbContext(DbContextOptions<AgriRentDbContext> options)
            : base(options)
        {
        }

        // Each DbSet = one table in the database
        public DbSet<User> Users { get; set; }
        public DbSet<Equipment> Equipments { get; set; }
        public DbSet<RentalRequest> RentalRequests { get; set; }
        public DbSet<Review> Reviews { get; set; }
        public DbSet<RefreshToken> RefreshTokens { get; set; }
        public DbSet<Payment> Payments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Auto-apply all configurations from this assembly
            modelBuilder.ApplyConfigurationsFromAssembly(
                typeof(AgriRentDbContext).Assembly);
        }
    }
}