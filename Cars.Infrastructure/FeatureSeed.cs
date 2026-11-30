using Cars.Domain;
using Microsoft.EntityFrameworkCore;

namespace Cars.Infrastructure;

public static class FeatureSeed
{
    public static async Task SeedAsync(DataContext context)
    {
        if (await context.Features.AnyAsync()) return;

        var names = new[]
        {
            "ABS", "ESP", "Klimatyzacja", "Nawigacja", "Tempomat",
            "Kamera cofania", "Czujniki parkowania", "Podgrzewane fotele"
        };

        context.Features.AddRange(names.Select(name => new Feature { Name = name }));
        await context.SaveChangesAsync();
    }
}
