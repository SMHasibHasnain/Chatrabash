using System;

namespace Application.Marketplace.Dtos;

public class MarketplaceAdDto
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string Condition { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string SellerId { get; set; } = string.Empty;
    public string? SellerName { get; set; }
    public string HostelId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
