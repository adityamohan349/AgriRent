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
    public class EquipmentConfiguration : IEntityTypeConfiguration<Equipment>
    {
        public void Configure(EntityTypeBuilder<Equipment> builder)
        {
            builder.ToTable("Equipments");

            builder.HasKey(e => e.Id);

            builder.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(150);

            builder.Property(e => e.Description)
                .HasMaxLength(1000);

            builder.Property(e => e.Category)
                .IsRequired()
                // Store enum as int in DB
                .HasConversion<int>();

            builder.Property(e => e.PricePerDay)
                .IsRequired()
                // 2 decimal places for money
                .HasColumnType("decimal(10,2)");

            builder.Property(e => e.IsAvailable)
                .HasDefaultValue(true);

            builder.Property(e => e.ImageUrl)
                .HasMaxLength(500);

            // ---- Value Object: Location ----
            // Location has no table of its own
            // Its columns are stored directly in Equipments table
            builder.OwnsOne(e => e.Location, location =>
            {
                location.Property(l => l.Village)
                    .HasColumnName("Village")
                    .HasMaxLength(100);

                location.Property(l => l.District)
                    .HasColumnName("District")
                    .IsRequired()
                    .HasMaxLength(100);

                location.Property(l => l.State)
                    .HasColumnName("State")
                    .IsRequired()
                    .HasMaxLength(100);

                location.Property(l => l.Pincode)
                    .HasColumnName("Pincode")
                    .IsRequired()
                    .HasMaxLength(6);
            });

            // ---- Relationship: Equipment belongs to Owner ----
            builder.HasOne(e => e.Owner)
                .WithMany()
                .HasForeignKey(e => e.OwnerId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Ignore(e => e.DomainEvents);
        }
    }
}
