using global::Cars.Application.Cars.DTOs;
using global::Cars.Domain;

namespace Cars.Application.Cars.Mappers;

public static class CarMapper
{
    public static CarDto ToDto(Car car) => new()
    {
        Id = car.Id,
        Brand = car.Brand,
        Model = car.Model,
        DoorsNumber = car.DoorsNumber,
        LuggageCapacity = car.LuggageCapacity,
        EngineCapacity = car.EngineCapacity,
        FuelType = car.FuelType,
        ProductionDate = car.ProductionDate,
        AverageFuelConsumption = car.AverageFuelConsumption,
        BodyType = car.BodyType,
        Photos = car.Photos
            .OrderByDescending(photo => photo.IsMain)
            .ThenBy(photo => photo.CreatedAtUtc)
            .Select(photo => new CarPhotoDto(photo.Id, photo.Url, photo.IsMain))
            .ToList(),
        Features = car.Features
            .OrderBy(feature => feature.Name)
            .Select(feature => new FeatureDto(feature.Id, feature.Name))
            .ToList()
    };
}
