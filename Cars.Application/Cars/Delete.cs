using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class Delete
{ 
    public class Command : IRequest<List<string>?>
    {
        public Guid Id { get; set; }
    }
    public class Handler : IRequestHandler<Command, List<string>?>
    {
        private readonly DataContext _context;
        public Handler(DataContext context)
        {
            _context = context;
        }
        public async Task<List<string>?> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await _context.Cars
                .Include(car => car.Photos)
                .FirstOrDefaultAsync(car => car.Id == request.Id, cancellationToken);
            if (car is null)
            {
                return null;
            }
            var photoFileNames = car.Photos.Select(photo => photo.FileName).ToList();
            _context.Cars.Remove(car);
            await _context.SaveChangesAsync(cancellationToken);
            return photoFileNames;
        }
    }
}
