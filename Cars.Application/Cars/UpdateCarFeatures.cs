using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class UpdateCarFeatures
{
    public enum Result { Updated, CarNotFound, UnknownFeatures }

    public class Command : IRequest<Result>
    {
        public Guid CarId { get; set; }
        public List<Guid> FeatureIds { get; set; } = [];
    }

    public class Handler(DataContext context) : IRequestHandler<Command, Result>
    {
        public async Task<Result> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await context.Cars
                .Include(car => car.Features)
                .FirstOrDefaultAsync(car => car.Id == request.CarId, cancellationToken);

            if (car is null) return Result.CarNotFound;

            var ids = request.FeatureIds.Distinct().ToList();
            var features = await context.Features
                .Where(feature => ids.Contains(feature.Id))
                .ToListAsync(cancellationToken);

            if (features.Count != ids.Count) return Result.UnknownFeatures;

            car.Features.Clear();
            foreach (var feature in features) car.Features.Add(feature);

            await context.SaveChangesAsync(cancellationToken);
            return Result.Updated;
        }
    }
}
