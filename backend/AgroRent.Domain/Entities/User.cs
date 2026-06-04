using AgriRent.Domain.Common;

namespace AgriRent.Domain.Entities
{
    public class User : BaseEntity
    {
        public string FullName { get; private set; }
        public string Email { get; private set; }
        public string PhoneNumber { get; private set; }
        public string Role { get; private set; }
        public bool IsVerified { get; private set; }
        public string PasswordHash { get; private set; }  // ← Add this

        private User() { }

        public static User Create(string fullName, string email,
                                  string phoneNumber, string role,
                                  string passwordHash)          // ← Add this
        {
            if (string.IsNullOrWhiteSpace(fullName))
                throw new ArgumentException("Full name is required.");

            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email is required.");

            if (role != Roles.Farmer && role != Roles.Owner && role != Roles.Admin)
                throw new ArgumentException($"Invalid role: {role}.");

            return new User
            {
                FullName = fullName,
                Email = email,
                PhoneNumber = phoneNumber,
                Role = role,
                IsVerified = false,
                PasswordHash = passwordHash   // ← Add this
            };
        }

        public void Verify() => IsVerified = true;

        public void UpdateProfile(string fullName, string phoneNumber)
        {
            FullName = fullName;
            PhoneNumber = phoneNumber;
            SetUpdatedAt();
        }
    }
}