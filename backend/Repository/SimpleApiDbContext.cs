using Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Repository;

public class SimpleApiDbContext : DbContext
{
    public SimpleApiDbContext(DbContextOptions<SimpleApiDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Every IEntityTypeConfiguration under Configurations/
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SimpleApiDbContext).Assembly);

        base.OnModelCreating(modelBuilder);
    }
}
