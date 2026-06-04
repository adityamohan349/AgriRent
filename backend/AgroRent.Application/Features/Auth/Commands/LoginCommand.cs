using AgriRent.Application.DTOs.Auth;
using AgriRent.Application.Interfaces;
using AgriRent.Domain.Entities;
using MediatR;

namespace AgriRent.Application.Features.Auth.Commands
{
    public class LoginCommand : IRequest<AuthResponseDto>
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }

    public class LoginHandler : IRequestHandler<LoginCommand, AuthResponseDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IJwtTokenService _jwtTokenService;

        public LoginHandler(IUnitOfWork unitOfWork,
                           IJwtTokenService jwtTokenService)
        {
            _unitOfWork = unitOfWork;
            _jwtTokenService = jwtTokenService;
        }

        public async Task<AuthResponseDto> Handle(
            LoginCommand request,
            CancellationToken cancellationToken)
        {
            // 1. Find user by email
            var user = await _unitOfWork.Users
                .GetByEmailAsync(request.Email);

            if (user == null)
                throw new UnauthorizedAccessException(
                    "Invalid email or password.");

            // 2. Verify password against stored hash
            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                throw new UnauthorizedAccessException(
                    "Invalid email or password.");

            // 3. Generate JWT token
            var accessToken = _jwtTokenService.GenerateToken(user);

            // 4. Create and save refresh token
            var refreshToken = RefreshToken.Create(user.Id);
            await _unitOfWork.RefreshTokens.AddAsync(refreshToken);
            await _unitOfWork.SaveChangesAsync();

            return new AuthResponseDto
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken.Token,
                ExpiresAt = DateTime.UtcNow.AddHours(1),
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,
                IsVerified = user.IsVerified
            };
        }
    }
}