using AgriRent.Domain.Common;

namespace AgriRent.Domain.Entities
{
    public class RefreshToken : BaseEntity
    {
        public string Token { get; private set; }
        public Guid UserId { get; private set; }
        public User User { get; private set; }
        public DateTime ExpiresAt { get; private set; }
        public bool IsRevoked { get; private set; }

        // Is token still valid?
        public bool IsActive => !IsRevoked && DateTime.UtcNow < ExpiresAt;

        private RefreshToken() { }

        public static RefreshToken Create(Guid userId, int expiryDays = 7)
        {
            return new RefreshToken
            {
                Token = Guid.NewGuid().ToString().Replace("-", "") +
                        Guid.NewGuid().ToString().Replace("-", ""),
                UserId = userId,
                ExpiresAt = DateTime.UtcNow.AddDays(expiryDays),
                IsRevoked = false
            };
        }

        public void Revoke()
        {
            IsRevoked = true;
            SetUpdatedAt();
        }
    }
}