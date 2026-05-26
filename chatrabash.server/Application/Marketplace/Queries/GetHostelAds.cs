using Application.Marketplace.Dtos;
using AutoMapper;
using Domain;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace Application.Marketplace.Queries;

// Manager use case: see every ad in their hostel, including Pending ones,
// with optional status/category filters for the moderation queue.
public class GetHostelAds
{
    public class Query : IRequest<List<MarketplaceAdDto>>
    {
        // Injected by the controller from the manager's "HostelId" claim.
        public string HostelId { get; set; } = string.Empty;

        // Optional filters.
        public MarketplaceAdStatus? Status { get; set; }
        public string? Category { get; set; }
    }

    public class Handler(AppDbContext context, IMapper mapper) : IRequestHandler<Query, List<MarketplaceAdDto>>
    {
        public async Task<List<MarketplaceAdDto>> Handle(Query request, CancellationToken cancellationToken)
        {
            // HostelId filtering happens here. Note: no Status restriction by
            // default, so managers see Pending/Approved/Sold/Rejected alike.
            var query = context.MarketplaceAds
                .AsNoTracking()
                .Include(a => a.Seller)
                .Where(a => a.HostelId == request.HostelId);

            if (request.Status.HasValue)
                query = query.Where(a => a.Status == request.Status.Value);

            if (!string.IsNullOrWhiteSpace(request.Category))
                query = query.Where(a => a.Category == request.Category);

            var ads = await query
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync(cancellationToken);

            return mapper.Map<List<MarketplaceAdDto>>(ads);
        }
    }
}
