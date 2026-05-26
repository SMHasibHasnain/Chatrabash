using Application.Core;
using Application.Marketplace.Dtos;
using AutoMapper;
using Domain;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Marketplace.Commands;

// Manager use case: approve or reject a Pending ad in their own hostel.
public class ModerateAd
{
    public class Command : IRequest<Result<MarketplaceAdDto>>
    {
        public string AdId { get; set; } = string.Empty;

        // true => Approved, false => Rejected.
        public bool Approve { get; set; }

        // Injected by the controller from the manager's "HostelId" claim.
        public string HostelId { get; set; } = string.Empty;
    }

    public class Handler(AppDbContext context, IMapper mapper) : IRequestHandler<Command, Result<MarketplaceAdDto>>
    {
        public async Task<Result<MarketplaceAdDto>> Handle(Command request, CancellationToken cancellationToken)
        {
            // Tenant scoping: a manager can only moderate ads inside their own hostel.
            var ad = await context.MarketplaceAds
                .Include(a => a.Seller)
                .FirstOrDefaultAsync(
                    a => a.Id == request.AdId && a.HostelId == request.HostelId,
                    cancellationToken);

            if (ad == null)
                return Result<MarketplaceAdDto>.Failure("Ad not found in your hostel.", 404);

            if (ad.Status != MarketplaceAdStatus.Pending)
                return Result<MarketplaceAdDto>.Failure("Only pending ads can be approved or rejected.", 400);

            ad.Status = request.Approve ? MarketplaceAdStatus.Approved : MarketplaceAdStatus.Rejected;

            var ok = await context.SaveChangesAsync(cancellationToken) > 0;
            if (!ok) return Result<MarketplaceAdDto>.Failure("Failed to update the ad.", 400);

            return Result<MarketplaceAdDto>.Success(mapper.Map<MarketplaceAdDto>(ad));
        }
    }
}
