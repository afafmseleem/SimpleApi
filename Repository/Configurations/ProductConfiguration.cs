using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Repository.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("Products");

        builder.HasKey(p => p.Id);

        builder.Property(p => p.Name).IsRequired().HasMaxLength(100);
        builder.Property(p => p.Description).HasMaxLength(500);
        builder.Property(p => p.Price).HasPrecision(18, 2);
        builder.Property(p => p.CreatedAt).HasDefaultValueSql("GETUTCDATE()");

        // Seed data
        builder.HasData(
            new Product { Id = 1, Name = "Laptop", Description = "Dell Latitude 5440", Price = 25000m, Stock = 10, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) ,CategoryId = 2},
            new Product { Id = 2, Name = "Mouse", Description = "Logitech M185", Price = 350m, Stock = 50, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) ,CategoryId = 3},
            new Product { Id = 3, Name = "Keyboard", Description = "Mechanical keyboard", Price = 1200m, Stock = 25, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) ,CategoryId = 3}
        );
    }
}
