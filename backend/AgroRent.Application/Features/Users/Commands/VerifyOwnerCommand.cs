using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.Users.Commands
{
    public class VerifyOwnerCommand : IRequest<bool>
    {
        public Guid OwnerId { get; set; }
    }

    public class VerifyOwnerHandler
        : IRequestHandler<VerifyOwnerCommand, bool>
    {
        private readonly IUnitOfWork _unitOfWork;

        public VerifyOwnerHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(
            VerifyOwnerCommand request,
            CancellationToken cancellationToken)
        {
            var user = await _unitOfWork.Users
                .GetByIdAsync(request.OwnerId);

            if (user == null)
                throw new KeyNotFoundException("User not found.");

            if (user.Role != Domain.Common.Roles.Owner)
                throw new InvalidOperationException(
                    "Only owners can be verified.");

            if (user.IsVerified)
                throw new InvalidOperationException(
                    "Owner is already verified.");

            // Domain entity controls its own state
            user.Verify();

            _unitOfWork.Users.Update(user);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}