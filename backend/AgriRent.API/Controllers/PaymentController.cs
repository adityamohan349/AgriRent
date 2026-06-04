using AgriRent.Application.DTOs.Payment;
using AgriRent.Application.Features.Payments.Commands;
using AgriRent.Application.Interfaces;
using AgriRent.Infrastructure.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace AgriRent.API.Controllers
{
    public class PaymentController : BaseController
    {
        private readonly RazorpaySettings _razorpaySettings;
        private readonly IUnitOfWork _unitOfWork;

        public PaymentController(
            IOptions<RazorpaySettings> razorpaySettings,
            IUnitOfWork unitOfWork)
        {
            _razorpaySettings = razorpaySettings.Value;
            _unitOfWork = unitOfWork;
        }

        // POST api/payment/create-order
        // Farmer initiates payment
        [HttpPost("create-order")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> CreateOrder(
            [FromBody] CreateOrderRequest request)
        {
            var result = await Mediator.Send(
                new CreatePaymentOrderCommand
                {
                    RentalRequestId = request.RentalRequestId,
                    FarmerId = request.FarmerId,
                    RazorpayKeyId = _razorpaySettings.KeyId,
                    RazorpayKeySecret = _razorpaySettings.KeySecret
                });
            return Ok(result);
        }

        // POST api/payment/verify
        // Verify payment after Razorpay callback
        [HttpPost("verify")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> VerifyPayment(
            [FromBody] VerifyPaymentDto dto)
        {
            var result = await Mediator.Send(
                new VerifyPaymentCommand
                {
                    RazorpayOrderId = dto.RazorpayOrderId,
                    RazorpayPaymentId = dto.RazorpayPaymentId,
                    RazorpaySignature = dto.RazorpaySignature,
                    KeySecret = _razorpaySettings.KeySecret
                });
            return Ok(result);
        }

        // GET api/payment/farmer/{farmerId}
        // Get farmer's payment history
        [HttpGet("farmer/{farmerId}")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> GetFarmerPayments(
            Guid farmerId)
        {
            var payments = await _unitOfWork.Payments
                .GetByFarmerIdAsync(farmerId);

            var result = payments.Select(p => new PaymentDto
            {
                Id = p.Id,
                RentalRequestId = p.RentalRequestId,
                EquipmentName = p.RentalRequest?.Equipment?.Name,
                Amount = p.Amount,
                Currency = p.Currency,
                Status = p.Status,
                RazorpayOrderId = p.RazorpayOrderId,
                RazorpayPaymentId = p.RazorpayPaymentId,
                PaidAt = p.PaidAt,
                CreatedAt = p.CreatedAt
            });

            return Ok(result);
        }

        // GET api/payment/rental/{rentalRequestId}
        // Get payment for a specific rental
        [HttpGet("rental/{rentalRequestId}")]
        [Authorize]
        public async Task<IActionResult> GetByRentalRequest(
            Guid rentalRequestId)
        {
            var payment = await _unitOfWork.Payments
                .GetByRentalRequestIdAsync(rentalRequestId);

            if (payment == null)
                return NotFound("No payment found for this rental.");

            return Ok(new PaymentDto
            {
                Id = payment.Id,
                RentalRequestId = payment.RentalRequestId,
                Amount = payment.Amount,
                Currency = payment.Currency,
                Status = payment.Status,
                RazorpayOrderId = payment.RazorpayOrderId,
                RazorpayPaymentId = payment.RazorpayPaymentId,
                PaidAt = payment.PaidAt,
                CreatedAt = payment.CreatedAt
            });
        }
    }

    // Request model
    public class CreateOrderRequest
    {
        public Guid RentalRequestId { get; set; }
        public Guid FarmerId { get; set; }
    }
}