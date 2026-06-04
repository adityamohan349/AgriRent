using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using AgriRent.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AgriRent.Infrastructure.Data.Configurations
{
    public class RentalRequestConfiguration : IEntityTypeConfiguration<RentalRequest>
    {
        public void Configure(EntityTypeBuilder<RentalRequest> builder)
        {
            builder.ToTable("RentalRequests");

            builder.HasKey(r => r.Id);

            builder.Property(r => r.TotalPrice)
                .IsRequired()
                .HasColumnType("decimal(10,2)");

            builder.Property(r => r.Status)
                .IsRequired()
                .HasConversion<int>();

            builder.Property(r => r.FarmerNote)
                .HasMaxLength(500)
                .IsRequired(false); ;

            builder.Property(r => r.OwnerNote)
                .HasMaxLength(500)
                .IsRequired(false);

            // ---- Value Object: DateRange ----
            builder.OwnsOne(r => r.RentalPeriod, dateRange =>
            {
                dateRange.Property(d => d.StartDate)
                    .HasColumnName("StartDate")
                    .IsRequired();

                dateRange.Property(d => d.EndDate)
                    .HasColumnName("EndDate")
                    .IsRequired();
            });

            // ---- Relationship: Request belongs to Farmer ----
            builder.HasOne(r => r.Farmer)
                .WithMany()
                .HasForeignKey(r => r.FarmerId)
                .OnDelete(DeleteBehavior.Restrict);

            // ---- Relationship: Request belongs to Equipment ----
            builder.HasOne(r => r.Equipment)
                .WithMany(e => e.RentalRequests)
                .HasForeignKey(r => r.EquipmentId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Ignore(r => r.DomainEvents);
        }
    }
}
