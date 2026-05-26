using System;

namespace Domain;

public class Complaint
{
    public string Id { get; set; } = Guid.CreateVersion7().ToString();

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public ComplaintStatus Status { get; set; } = ComplaintStatus.Open;

    public string? ManagerResponse { get; set; }

    // Boarder who filed the complaint.
    public string BoarderId { get; set; } = string.Empty;
    public User? Boarder { get; set; }

    // Tenant: every complaint belongs to exactly one hostel.
    public string HostelId { get; set; } = string.Empty;
    public Hostel? Hostel { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? RespondedAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
}
