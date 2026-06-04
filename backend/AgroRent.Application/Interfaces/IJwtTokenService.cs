using AgriRent.Domain.Entities;

namespace AgriRent.Application.Interfaces
{
    public interface IJwtTokenService
    {
        string GenerateToken(User user);
    }
}