using AgriRent.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AgriRent.Infrastructure.Data.Configurations
{
    public class RefreshTokenConfiguration
        : IEntityTypeConfiguration<RefreshToken>
    {
        public void Configure(EntityTypeBuilder<RefreshToken> builder)
        {
            builder.ToTable("RefreshTokens");

            builder.HasKey(r => r.Id);

            builder.Property(r => r.Token)
                .IsRequired()
                .HasMaxLength(200);

            // Token must be unique
            builder.HasIndex(r => r.Token)
                .IsUnique();

            builder.Property(r => r.ExpiresAt)
                .IsRequired();

            builder.Property(r => r.IsRevoked)
                .HasDefaultValue(false);

            // Relationship — token belongs to a user
            builder.HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Ignore(r => r.DomainEvents);

            // IsActive is computed — not stored in DB
            builder.Ignore(r => r.IsActive);
        }
    }
}