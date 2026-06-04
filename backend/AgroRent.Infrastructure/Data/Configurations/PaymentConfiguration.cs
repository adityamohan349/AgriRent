using AgriRent.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AgriRent.Infrastructure.Data.Configurations
{
    public class PaymentConfiguration
        : IEntityTypeConfiguration<Payment>
    {
        public void Configure(EntityTypeBuilder<Payment> builder)
        {
            builder.ToTable("Payments");

            builder.HasKey(p => p.Id);

            builder.Property(p => p.Amount)
                .IsRequired()
                .HasColumnType("decimal(10,2)");

            builder.Property(p => p.Currency)
                .IsRequired()
                .HasMaxLength(10);

            builder.Property(p => p.Status)
                .IsRequired()
                .HasMaxLength(20);

            builder.Property(p => p.RazorpayOrderId)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(p => p.RazorpayPaymentId)
                .HasMaxLength(100)
                .IsRequired(false);

            builder.Property(p => p.RazorpaySignature)
                .HasMaxLength(500)
                .IsRequired(false);

            builder.Property(p => p.PaidAt)
                .IsRequired(false);

            // Relationship — payment belongs to rental request
            builder.HasOne(p => p.RentalRequest)
                .WithMany()
                .HasForeignKey(p => p.RentalRequestId)
                .OnDelete(DeleteBehavior.Restrict);

            // Relationship — payment made by farmer
            builder.HasOne(p => p.Farmer)
                .WithMany()
                .HasForeignKey(p => p.FarmerId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Ignore(p => p.DomainEvents);
        }
    }
}