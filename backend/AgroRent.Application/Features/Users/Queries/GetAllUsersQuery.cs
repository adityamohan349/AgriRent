using AgriRent.Application.DTOs.User;
using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.Users.Queries
{
    // Get all users — Admin only
    public class GetAllUsersQuery : IRequest<IEnumerable<UserDto>>
    {
        public string? Role { get; set; } // Optional filter by role
    }

    public class GetAllUsersHandler
        : IRequestHandler<GetAllUsersQuery, IEnumerable<UserDto>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public GetAllUsersHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<UserDto>> Handle(
            GetAllUsersQuery request,
            CancellationToken cancellationToken)
        {
            var users = await _unitOfWork.Users.GetAllAsync();

            // Optional role filter
            if (!string.IsNullOrWhiteSpace(request.Role))
                users = users.Where(u => u.Role == request.Role);

            return users.Select(u => new UserDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                PhoneNumber = u.PhoneNumber,
                Role = u.Role,
                IsVerified = u.IsVerified,
                CreatedAt = u.CreatedAt
            });
        }
    }

    // Get unverified owners — Admin dashboard
    public class GetUnverifiedOwnersQuery
        : IRequest<IEnumerable<UserDto>>
    {
    }

    public class GetUnverifiedOwnersHandler
        : IRequestHandler<GetUnverifiedOwnersQuery, IEnumerable<UserDto>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public GetUnverifiedOwnersHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<UserDto>> Handle(
            GetUnverifiedOwnersQuery request,
            CancellationToken cancellationToken)
        {
            var owners = await _unitOfWork.Users
                .GetUnverifiedOwnersAsync();

            return owners.Select(u => new UserDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                PhoneNumber = u.PhoneNumber,
                Role = u.Role,
                IsVerified = u.IsVerified,
                CreatedAt = u.CreatedAt
            });
        }
    }
}