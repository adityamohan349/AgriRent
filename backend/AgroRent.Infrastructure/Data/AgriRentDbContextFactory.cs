using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace AgriRent.Infrastructure.Data
{
    public class AgriRentDbContextFactory
        : IDesignTimeDbContextFactory<AgriRentDbContext>
    {
        public AgriRentDbContext CreateDbContext(string[] args)
        {
            // Manually build configuration pointing to API project
            var configuration = new ConfigurationBuilder()
                .SetBasePath(Path.Combine(Directory.GetCurrentDirectory(),
                    "../AgriRent.API"))
                .AddJsonFile("appsettings.json")
                .Build();

            var optionsBuilder = new DbContextOptionsBuilder<AgriRentDbContext>();
            optionsBuilder.UseSqlServer(
                configuration.GetConnectionString("DefaultConnection"));

            return new AgriRentDbContext(optionsBuilder.Options);
        }
    }
}
