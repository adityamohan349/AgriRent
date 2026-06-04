using AgriRent.Application.DTOs.Payment;
using AgriRent.Application.Interfaces;
using MediatR;
using System.Security.Cryptography;
using System.Text;

namespace AgriRent.Application.Features.Payments.Commands
{
    public class VerifyPaymentCommand : IRequest<PaymentDto>
    {
        public string RazorpayOrderId { get; set; }
        public string RazorpayPaymentId { get; set; }
        public string RazorpaySignature { get; set; }
        public string KeySecret { get; set; }
    }

    public class VerifyPaymentHandler
        : IRequestHandler<VerifyPaymentCommand, PaymentDto>
    {
        private readonly IUnitOfWork _unitOfWork;

        public VerifyPaymentHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<PaymentDto> Handle(
            VerifyPaymentCommand request,
            CancellationToken cancellationToken)
        {
            // 1. Verify signature — security check
            var isValid = VerifySignature(
                request.RazorpayOrderId,
                request.RazorpayPaymentId,
                request.RazorpaySignature,
                request.KeySecret);

            if (!isValid)
                throw new InvalidOperationException(
                    "Payment verification failed. Invalid signature.");

            // 2. Find payment record
            var payment = await _unitOfWork.Payments
                .GetByRazorpayOrderIdAsync(request.RazorpayOrderId);

            if (payment == null)
                throw new KeyNotFoundException("Payment record not found.");

            // 3. Mark payment as completed
            payment.MarkAsCompleted(
                request.RazorpayPaymentId,
                request.RazorpaySignature);

            _unitOfWork.Payments.Update(payment);
            await _unitOfWork.SaveChangesAsync();

            // 4. Get equipment name for response
            var rentalRequest = await _unitOfWork.RentalRequests
                .GetByIdAsync(payment.RentalRequestId);
            var equipment = await _unitOfWork.Equipments
                .GetByIdAsync(rentalRequest?.EquipmentId ?? Guid.Empty);

            return new PaymentDto
            {
                Id = payment.Id,
                RentalRequestId = payment.RentalRequestId,
                EquipmentName = equipment?.Name,
                Amount = payment.Amount,
                Currency = payment.Currency,
                Status = payment.Status,
                RazorpayOrderId = payment.RazorpayOrderId,
                RazorpayPaymentId = payment.RazorpayPaymentId,
                PaidAt = payment.PaidAt,
                CreatedAt = payment.CreatedAt
            };
        }

        // Verify Razorpay signature — prevents fraud
        private bool VerifySignature(
            string orderId, string paymentId,
            string signature, string keySecret)
        {
            var payload = $"{orderId}|{paymentId}";
            var key = Encoding.UTF8.GetBytes(keySecret);
            var message = Encoding.UTF8.GetBytes(payload);

            using var hmac = new HMACSHA256(key);
            var hash = hmac.ComputeHash(message);
            var generatedSignature = BitConverter
                .ToString(hash)
                .Replace("-", "")
                .ToLower();

            return generatedSignature == signature;
        }
    }
}