using AgriRent.Application.DTOs.Payment;
using AgriRent.Application.Interfaces;
using MediatR;
using Razorpay.Api;

namespace AgriRent.Application.Features.Payments.Commands
{
    public class CreatePaymentOrderCommand : IRequest<CreateOrderResponseDto>
    {
        public Guid RentalRequestId { get; set; }
        public Guid FarmerId { get; set; }
        public string RazorpayKeyId { get; set; }
        public string RazorpayKeySecret { get; set; }
    }

    public class CreatePaymentOrderHandler
        : IRequestHandler<CreatePaymentOrderCommand, CreateOrderResponseDto>
    {
        private readonly IUnitOfWork _unitOfWork;

        public CreatePaymentOrderHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<CreateOrderResponseDto> Handle(
            CreatePaymentOrderCommand request,
            CancellationToken cancellationToken)
        {
            // 1. Get rental request
            var rentalRequest = await _unitOfWork.RentalRequests
                .GetByIdAsync(request.RentalRequestId);

            if (rentalRequest == null)
                throw new KeyNotFoundException(
                    "Rental request not found.");

            if (rentalRequest.Status !=
                Domain.Enums.RentalStatus.Approved)
                throw new InvalidOperationException(
                    "Payment can only be made for approved requests.");

            if (rentalRequest.FarmerId != request.FarmerId)
                throw new UnauthorizedAccessException(
                    "You can only pay for your own requests.");

            // 2. Check if payment already exists
            var existingPayment = await _unitOfWork.Payments
                .GetByRentalRequestIdAsync(request.RentalRequestId);

            if (existingPayment != null &&
                existingPayment.Status == Domain.Entities.Payment.StatusCompleted)
                throw new InvalidOperationException(
                    "Payment already completed for this rental.");

            // 3. Get farmer details
            var farmer = await _unitOfWork.Users
                .GetByIdAsync(request.FarmerId);

            // 4. Get equipment details
            var equipment = await _unitOfWork.Equipments
                .GetByIdAsync(rentalRequest.EquipmentId);

            // 5. Create Razorpay order
            var client = new RazorpayClient(
                request.RazorpayKeyId,
                request.RazorpayKeySecret);

            var options = new Dictionary<string, object>
            {
                // Razorpay amount is in paise (1 INR = 100 paise)
                { "amount", (int)(rentalRequest.TotalPrice * 100) },
                { "currency", "INR" },
                { "receipt", $"rent_{request.RentalRequestId.ToString().Substring(0, 8)}" },
                { "notes", new Dictionary<string, string>
                    {
                        { "rentalRequestId",
                          request.RentalRequestId.ToString() },
                        { "farmerId", request.FarmerId.ToString() }
                    }
                }
            };

            var order = client.Order.Create(options);
            var orderId = order["id"].ToString();

            // 6. Save payment record
            var payment = Domain.Entities.Payment.Create(
                request.RentalRequestId,
                request.FarmerId,
                rentalRequest.TotalPrice,
                orderId);

            await _unitOfWork.Payments.AddAsync(payment);
            await _unitOfWork.SaveChangesAsync();

            return new CreateOrderResponseDto
            {
                OrderId = orderId,
                Amount = rentalRequest.TotalPrice,
                Currency = "INR",
                KeyId = request.RazorpayKeyId,
                FarmerName = farmer?.FullName,
                FarmerEmail = farmer?.Email,
                EquipmentName = equipment?.Name
            };
        }
    }
}