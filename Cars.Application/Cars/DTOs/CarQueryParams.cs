using Cars.Domain;

namespace Cars.Application.Cars.DTOs;

public class CarQueryParams
{
    public string? Search { get; set; }
    public FuelType? FuelType { get; set; }
    public BodyType? BodyType { get; set; }
    public List<Guid> FeatureIds { get; set; } = [];
    public string? SortBy { get; set; } = "brand";
    public string? SortDirection { get; set; } = "asc";
    public int? PageNumber { get; set; } = 1;
    public int? PageSize { get; set; } = 10;
}
