using Cars.Application.Cars;
using Cars.Domain;
using Cars.Application.Common;
using Cars.Application.Cars.DTOs;
using Cars.Application.Cars.Mappers;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace Cars.API.Controllers;

[Authorize]
public class CarsController : BaseApiController
{
    private readonly ISender _sender;
    private readonly IWebHostEnvironment _environment;

    public CarsController(ISender sender, IWebHostEnvironment environment)
    {
        _sender = sender;
        _environment = environment;
    }

    private string GetPhotoPath(string fileName)
    {
        var webRootPath = _environment.WebRootPath
            ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        return Path.Combine(webRootPath, "uploads", "cars", Path.GetFileName(fileName));
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<CarDto>>> GetCars(
        [FromQuery] CarQueryParams parameters, CancellationToken cancellationToken)
    {
        return await _sender.Send(new GetCarsList.Query(parameters), cancellationToken);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CarDto>> GetCar(Guid id)
    {
        var car = await _sender.Send(new Details.Query { Id = id });

        if (car is null)
        {
            return NotFound();
        }

        return car;
    }

    [HttpPost]
    public async Task<ActionResult<CarDto>> CreateCar(Car car)
    {
        var result = await _sender.Send(new Create.Command { Car = car });

        return CreatedAtAction(
            nameof(GetCar),
            new { id = result.Id },
            CarMapper.ToDto(result));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateCar(Guid id, Car car)
    {
        var result = await _sender.Send(new Edit.Command
        {
            Id = id,
            Car = car
        });

        if (!result)
        {
            return NotFound();
        }

        return NoContent();
    }
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteCar(Guid id)
    {
        var photoFileNames = await _sender.Send(new Delete.Command { Id = id });

        if (photoFileNames is null)
        {
            return NotFound();
        }

        foreach (var fileName in photoFileNames)
        {
            var filePath = GetPhotoPath(fileName);
            if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath);
        }

        return NoContent();
    }

    [HttpPut("{id:guid}/features")]
    public async Task<IActionResult> UpdateFeatures(Guid id, UpdateCarFeaturesDto dto)
    {
        var result = await _sender.Send(new UpdateCarFeatures.Command
        {
            CarId = id,
            FeatureIds = dto.FeatureIds
        });

        return result switch
        {
            UpdateCarFeatures.Result.CarNotFound => NotFound(),
            UpdateCarFeatures.Result.UnknownFeatures =>
                BadRequest("Niektóre elementy wyposażenia nie istnieją."),
            _ => NoContent()
        };
    }

    [HttpPost("{id:guid}/photos")]
    [RequestSizeLimit(5_000_000)]
    public async Task<ActionResult<CarPhotoDto>> UploadPhoto(
        Guid id, [FromForm] IFormFile? file, CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
            return BadRequest("Nie przesłano pliku.");

        if (file.Length > 5_000_000)
            return BadRequest("Plik jest zbyt duży.");

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (extension is not (".jpg" or ".jpeg" or ".png" or ".webp"))
            return BadRequest("Dozwolone są tylko pliki JPG, JPEG, PNG i WebP.");

        var fileName = $"{Guid.NewGuid()}{extension}";
        var uploadDirectory = Path.GetDirectoryName(GetPhotoPath(fileName))!;
        Directory.CreateDirectory(uploadDirectory);

        var filePath = GetPhotoPath(fileName);
        try
        {
            await using (var stream = System.IO.File.Create(filePath))
                await file.CopyToAsync(stream, cancellationToken);

            var url = $"{Request.Scheme}://{Request.Host}/uploads/cars/{fileName}";
            var photo = await _sender.Send(new AddCarPhoto.Command
            {
                CarId = id,
                FileName = fileName,
                Url = url
            }, cancellationToken);

            if (photo is null)
            {
                System.IO.File.Delete(filePath);
                return NotFound();
            }

            return CreatedAtAction(nameof(GetCar), new { id }, photo);
        }
        catch
        {
            if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath);
            throw;
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}/photos/{photoId:guid}")]
    public async Task<IActionResult> DeletePhoto(
        Guid id, Guid photoId, CancellationToken cancellationToken)
    {
        var fileName = await _sender.Send(new DeleteCarPhoto.Command
        {
            CarId = id,
            PhotoId = photoId
        }, cancellationToken);

        if (fileName is null) return NotFound();

        var filePath = GetPhotoPath(fileName);

        if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath);
        return NoContent();
    }
}
