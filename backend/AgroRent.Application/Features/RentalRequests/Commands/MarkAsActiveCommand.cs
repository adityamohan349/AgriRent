using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.RentalRequests.Commands
{
    public class MarkAsActiveCommand : IRequest<bool>
    {
        public Guid RentalRequestId { get; set; }
    }

    public class MarkAsActiveHandler
        : IRequestHandler<MarkAsActiveCommand, bool>
    {
        private readonly IUnitOfWork _unitOfWork;

        public MarkAsActiveHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(
            MarkAsActiveCommand request,
            CancellationToken cancellationToken)
        {
            var rentalRequest = await _unitOfWork.RentalRequests
                .GetByIdAsync(request.RentalRequestId);

            if (rentalRequest == null)
                throw new KeyNotFoundException(
                    "Rental request not found.");

            // Domain enforces — only Approved can go Active
            rentalRequest.MarkAsActive();

            _unitOfWork.RentalRequests.Update(rentalRequest);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}