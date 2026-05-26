using Application.Marketplace.Dtos;
using AutoMapper;
using Domain;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Marketplace.Queries;

// Boarder use case: browse Approved ads within their own hostel,
// optionally filtered by category.
public class GetApprovedAds
{
    public class Query : IRequest<List<MarketplaceAdDto>>
    {
        // Injected by the controller from claims.
        public string HostelId { get; set; } = string.Empty;

        // Optional filter.
        public string? Category { get; set; }
    }

    public class Handler(AppDbContext context, IMapper mapper) : IRequestHandler<Query, List<MarketplaceAdDto>>
    {
        public async Task<List<MarketplaceAdDto>> Handle(Query request, CancellationToken cancellationToken)
        {
            // HostelId filtering happens here — boarders only ever see ads from
            // their own hostel, and only ones the manager has Approved.
            var query = context.MarketplaceAds
                .AsNoTracking()
                .Include(a => a.Seller)
                .Where(a => a.HostelId == request.HostelId
                            && a.Status == MarketplaceAdStatus.Approved);

            if (!string.IsNullOrWhiteSpace(request.Category))
                query = query.Where(a => a.Category == request.Category);

            var ads = await query
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync(cancellationToken);

            return mapper.Map<List<MarketplaceAdDto>>(ads);
        }
    }
}
