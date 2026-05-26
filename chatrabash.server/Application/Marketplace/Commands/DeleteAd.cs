using Application.Core;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Marketplace.Commands;

// Manager use case: delete any rule-violating ad in their own hostel.
public class DeleteAd
{
    public class Command : IRequest<Result<Unit>>
    {
        public string AdId { get; set; } = string.Empty;

        // Injected by the controller from the manager's "HostelId" claim.
        public string HostelId { get; set; } = string.Empty;
    }

    public class Handler(AppDbContext context) : IRequestHandler<Command, Result<Unit>>
    {
        public async Task<Result<Unit>> Handle(Command request, CancellationToken cancellationToken)
        {
            // Tenant scoping: a manager can only delete ads inside their own hostel.
            var ad = await context.MarketplaceAds.FirstOrDefaultAsync(
                a => a.Id == request.AdId && a.HostelId == request.HostelId,
                cancellationToken);

            if (ad == null)
                return Result<Unit>.Failure("Ad not found in your hostel.", 404);

            context.MarketplaceAds.Remove(ad);

            var ok = await context.SaveChangesAsync(cancellationToken) > 0;
            if (!ok) return Result<Unit>.Failure("Failed to delete the ad.", 400);

            return Result<Unit>.Success(Unit.Value);
        }
    }
}
