using Application.Core;
using Application.Marketplace.Dtos;
using AutoMapper;
using Domain;
using MediatR;
using Persistence;

namespace Application.Marketplace.Commands;

// Boarder use case: post a new ad. It always starts life as Pending and waits
// for the hostel manager to approve it before other boarders can see it.
public class CreateAd
{
    public class Command : IRequest<Result<MarketplaceAdDto>>
    {
        // Supplied by the client (request body).
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public ItemCondition Condition { get; set; } = ItemCondition.Used;
        public string Category { get; set; } = string.Empty;

        // Injected by the controller from the authenticated user's claims.
        // Never trust these from the body — the controller overwrites them.
        public string SellerId { get; set; } = string.Empty;
        public string HostelId { get; set; } = string.Empty;
    }

    public class Handler(AppDbContext context, IMapper mapper) : IRequestHandler<Command, Result<MarketplaceAdDto>>
    {
        public async Task<Result<MarketplaceAdDto>> Handle(Command request, CancellationToken cancellationToken)
        {
            // Tenant guard: a boarder must belong to a hostel to post.
            if (string.IsNullOrEmpty(request.HostelId))
                return Result<MarketplaceAdDto>.Failure("You must belong to a hostel to post an ad.", 400);

            var ad = mapper.Map<MarketplaceAd>(request);
            ad.Status = MarketplaceAdStatus.Pending;

            context.MarketplaceAds.Add(ad);
            var ok = await context.SaveChangesAsync(cancellationToken) > 0;
            if (!ok) return Result<MarketplaceAdDto>.Failure("Failed to create the ad.", 400);

            return Result<MarketplaceAdDto>.Success(mapper.Map<MarketplaceAdDto>(ad));
        }
    }
}
