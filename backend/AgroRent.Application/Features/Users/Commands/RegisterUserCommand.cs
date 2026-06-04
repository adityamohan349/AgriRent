using AgriRent.Application.DTOs.User;
using AgriRent.Application.Interfaces;
using AgriRent.Domain.Common;
using AgriRent.Domain.Entities;
using MediatR;

namespace AgriRent.Application.Features.Users.Commands
{
    public class RegisterUserCommand : IRequest<UserDto>
    {
        public string FullName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string Role { get; set; } // Roles.Farmer or Roles.Owner
        public string Password { get; set; }
    }

    public class RegisterUserHandler
        : IRequestHandler<RegisterUserCommand, UserDto>
    {
        private readonly IUnitOfWork _unitOfWork;

        public RegisterUserHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<UserDto> Handle(
            RegisterUserCommand request,
            CancellationToken cancellationToken)
        {
            // 1. Check email already exists
            var emailExists = await _unitOfWork.Users
                .EmailExistsAsync(request.Email);

            var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

            if (emailExists)
                throw new InvalidOperationException(
                    "A user with this email already exists.");


            // 2. Validate role — only Farmer or Owner can self-register
            if (request.Role != Roles.Farmer && request.Role != Roles.Owner)
                throw new InvalidOperationException(
                    "Invalid role. Only Farmer or Owner can register.");

            // 3. Create User domain entity
            var user = User.Create(
                request.FullName,
                request.Email,
                request.PhoneNumber,
                request.Role,
                passwordHash);

            // 4. Save to database
            await _unitOfWork.Users.AddAsync(user);
            await _unitOfWork.SaveChangesAsync();

            // 5. Return DTO
            return new UserDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Role = user.Role,
                IsVerified = user.IsVerified,
                CreatedAt = user.CreatedAt
            };
        }
    }
}