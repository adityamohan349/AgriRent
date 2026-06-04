namespace AgriRent.Application.DTOs.Payment
{
    public class PaymentDto
    {
        public Guid Id { get; set; }
        public Guid RentalRequestId { get; set; }
        public string EquipmentName { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; }
        public string Status { get; set; }
        public string RazorpayOrderId { get; set; }
        public string RazorpayPaymentId { get; set; }
        public DateTime? PaidAt { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateOrderResponseDto
    {
        public string OrderId { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; }
        public string KeyId { get; set; }
        public string FarmerName { get; set; }
        public string FarmerEmail { get; set; }
        public string EquipmentName { get; set; }
    }

    public class VerifyPaymentDto
    {
        public string RazorpayOrderId { get; set; }
        public string RazorpayPaymentId { get; set; }
        public string RazorpaySignature { get; set; }
    }
}