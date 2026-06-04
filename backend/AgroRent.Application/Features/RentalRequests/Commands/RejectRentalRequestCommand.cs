using AgriRent.Application.Interfaces;
using MediatR;

namespace AgriRent.Application.Features.RentalRequests.Commands
{
    public class RejectRentalRequestCommand : IRequest<bool>
    {
        public Guid RentalRequestId { get; set; }
        public string OwnerNote { get; set; }
    }

    public class RejectRentalRequestHandler
        : IRequestHandler<RejectRentalRequestCommand, bool>
    {
        private readonly IUnitOfWork _unitOfWork;

        public RejectRentalRequestHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(
            RejectRentalRequestCommand request,
            CancellationToken cancellationToken)
        {
            var rentalRequest = await _unitOfWork.RentalRequests
                .GetByIdAsync(request.RentalRequestId);

            if (rentalRequest == null)
                throw new KeyNotFoundException("Rental request not found.");

            rentalRequest.Reject(request.OwnerNote);

            _unitOfWork.RentalRequests.Update(rentalRequest);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }

    // ---- Cancel Command ----
    public class CancelRentalRequestCommand : IRequest<bool>
    {
        public Guid RentalRequestId { get; set; }
    }

    public class CancelRentalRequestHandler
        : IRequestHandler<CancelRentalRequestCommand, bool>
    {
        private readonly IUnitOfWork _unitOfWork;

        public CancelRentalRequestHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(
            CancelRentalRequestCommand request,
            CancellationToken cancellationToken)
        {
            var rentalRequest = await _unitOfWork.RentalRequests
                .GetByIdAsync(request.RentalRequestId);

            if (rentalRequest == null)
                throw new KeyNotFoundException("Rental request not found.");

            rentalRequest.Cancel();

            _unitOfWork.RentalRequests.Update(rentalRequest);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}