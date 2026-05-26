using Application.Core;
using Application.Marketplace.Dtos;
using AutoMapper;
using Domain;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Marketplace.Commands;

// Boarder use case: mark one's own ad as Sold.
public class MarkAsSold
{
    public class Command : IRequest<Result<MarketplaceAdDto>>
    {
        public string AdId { get; set; } = string.Empty;

        // Injected by the controller from claims.
        public string SellerId { get; set; } = string.Empty;
        public string HostelId { get; set; } = string.Empty;
    }

    public class Handler(AppDbContext context, IMapper mapper) : IRequestHandler<Command, Result<MarketplaceAdDto>>
    {
        public async Task<Result<MarketplaceAdDto>> Handle(Command request, CancellationToken cancellationToken)
        {
            // Tenant + ownership scoping happens right here: the ad must be in the
            // caller's hostel AND owned by the caller. A boarder can never touch
            // another hostel's ad or someone else's ad.
            var ad = await context.MarketplaceAds.FirstOrDefaultAsync(
                a => a.Id == request.AdId
                     && a.HostelId == request.HostelId
                     && a.SellerId == request.SellerId,
                cancellationToken);

            if (ad == null)
                return Result<MarketplaceAdDto>.Failure("Ad not found in your hostel, or you are not the seller.", 404);

            if (ad.Status == MarketplaceAdStatus.Sold)
                return Result<MarketplaceAdDto>.Failure("This ad is already marked as sold.", 400);

            if (ad.Status != MarketplaceAdStatus.Approved)
                return Result<MarketplaceAdDto>.Failure("Only approved ads can be marked as sold.", 400);

            ad.Status = MarketplaceAdStatus.Sold;

            var ok = await context.SaveChangesAsync(cancellationToken) > 0;
            if (!ok) return Result<MarketplaceAdDto>.Failure("Failed to update the ad.", 400);

            return Result<MarketplaceAdDto>.Success(mapper.Map<MarketplaceAdDto>(ad));
        }
    }
}
