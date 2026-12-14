using Cars.Domain;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.Sqlite;

namespace Cars.Infrastructure;

public class DataContext
    : IdentityDbContext<AppUser, IdentityRole, string>
{
    public DataContext(DbContextOptions<DataContext> options)
        : base(options)
    {
        // SQLite's built-in lower() only folds ASCII, e.g. it leaves Š in Škoda intact.
        if (Database.GetDbConnection() is SqliteConnection connection)
            connection.CreateFunction<string, string, bool>(
                nameof(ContainsIgnoreCase), ContainsIgnoreCase, isDeterministic: true);
    }

    [DbFunction]
    public static bool ContainsIgnoreCase(string value, string search) =>
        value.Contains(search, StringComparison.OrdinalIgnoreCase);

    public DbSet<Car> Cars => Set<Car>();
    public DbSet<CarPhoto> CarPhotos => Set<CarPhoto>();
    public DbSet<Feature> Features => Set<Feature>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Car>()
            .HasMany(car => car.Features)
            .WithMany(feature => feature.Cars)
            .UsingEntity(join => join.ToTable("CarFeatures"));
    }
}
