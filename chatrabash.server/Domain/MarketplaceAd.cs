using System;

namespace Domain;

public class MarketplaceAd
{
    public string Id { get; set; } = Guid.CreateVersion7().ToString();

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public ItemCondition Condition { get; set; } = ItemCondition.Used;
    public string Category { get; set; } = string.Empty;
    public MarketplaceAdStatus Status { get; set; } = MarketplaceAdStatus.Pending;

    // Boarder who posted the ad.
    public string SellerId { get; set; } = string.Empty;
    public User? Seller { get; set; }

    // Tenant: every ad belongs to exactly one hostel.
    public string HostelId { get; set; } = string.Empty;
    public Hostel? Hostel { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
