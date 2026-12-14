using Cars.Application.Cars.DTOs;
using Cars.Application.Cars.Mappers;
using Cars.Application.Common;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class GetCarsList
{
    public record Query(CarQueryParams Params) : IRequest<PagedResult<CarDto>>;

    public class Handler(DataContext context) : IRequestHandler<Query, PagedResult<CarDto>>
    {
        public async Task<PagedResult<CarDto>> Handle(Query request, CancellationToken cancellationToken)
        {
            var parameters = request.Params;
            var pageNumber = Math.Max(1, parameters.PageNumber ?? 1);
            var pageSize = parameters.PageSize is > 0 ? Math.Min(parameters.PageSize.Value, 50) : 10;
            var query = context.Cars.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(parameters.Search))
            {
                var search = parameters.Search.Trim();
                query = query.Where(car => DataContext.ContainsIgnoreCase(car.Brand, search)
                    || DataContext.ContainsIgnoreCase(car.Model, search));
            }

            if (parameters.FuelType is { } fuel)
                query = query.Where(car => car.FuelType == fuel);
            if (parameters.BodyType is { } body)
                query = query.Where(car => car.BodyType == body);

            foreach (var featureId in parameters.FeatureIds.Distinct())
                query = query.Where(car => car.Features.Any(feature => feature.Id == featureId));

            var totalCount = await query.CountAsync(cancellationToken);
            var offset = (long)(pageNumber - 1) * pageSize;
            if (offset >= totalCount)
                return new PagedResult<CarDto>([], pageNumber, pageSize, totalCount);

            var descending = string.Equals(parameters.SortDirection, "desc", StringComparison.OrdinalIgnoreCase);
            var sorted = parameters.SortBy?.ToLowerInvariant() switch
            {
                "model" => descending ? query.OrderByDescending(c => c.Model) : query.OrderBy(c => c.Model),
                "productiondate" => descending
                    ? query.OrderByDescending(c => c.ProductionDate)
                    : query.OrderBy(c => c.ProductionDate),
                "averagefuelconsumption" => descending
                    ? query.OrderByDescending(c => c.AverageFuelConsumption)
                    : query.OrderBy(c => c.AverageFuelConsumption),
                _ => descending ? query.OrderByDescending(c => c.Brand) : query.OrderBy(c => c.Brand),
            };

            var cars = await sorted.ThenBy(car => car.Id)
                .Skip((int)offset)
                .Take(pageSize)
                .Include(car => car.Photos)
                .Include(car => car.Features)
                .AsSplitQuery()
                .ToListAsync(cancellationToken);

            var items = cars.Select(CarMapper.ToDto).ToList();
            return new PagedResult<CarDto>(items, pageNumber, pageSize, totalCount);
        }
    }
}
