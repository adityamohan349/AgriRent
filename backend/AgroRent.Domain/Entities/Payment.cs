using AgriRent.Domain.Common;

namespace AgriRent.Domain.Entities
{
    public class Payment : BaseEntity
    {
        public Guid RentalRequestId { get; private set; }
        public RentalRequest RentalRequest { get; private set; }

        public Guid FarmerId { get; private set; }
        public User Farmer { get; private set; }

        public decimal Amount { get; private set; }
        public string Currency { get; private set; }
        public string Status { get; private set; }

        // Razorpay specific fields
        public string RazorpayOrderId { get; private set; }
        public string RazorpayPaymentId { get; private set; }
        public string RazorpaySignature { get; private set; }

        public DateTime? PaidAt { get; private set; }

        // Payment status constants
        public const string StatusPending = "Pending";
        public const string StatusCompleted = "Completed";
        public const string StatusFailed = "Failed";

        private Payment() { }

        public static Payment Create(
            Guid rentalRequestId,
            Guid farmerId,
            decimal amount,
            string razorpayOrderId)
        {
            return new Payment
            {
                RentalRequestId = rentalRequestId,
                FarmerId = farmerId,
                Amount = amount,
                Currency = "INR",
                Status = StatusPending,
                RazorpayOrderId = razorpayOrderId,
            };
        }

        public void MarkAsCompleted(
            string razorpayPaymentId,
            string razorpaySignature)
        {
            Status = StatusCompleted;
            RazorpayPaymentId = razorpayPaymentId;
            RazorpaySignature = razorpaySignature;
            PaidAt = DateTime.UtcNow;
            SetUpdatedAt();
        }

        public void MarkAsFailed()
        {
            Status = StatusFailed;
            SetUpdatedAt();
        }
    }
}