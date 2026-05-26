using System.Security.Claims;
using API.DTOs;
using Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Persistence;

namespace API.Controllers;

// Per-hostel complaint / ticketing system. Boarders file complaints under
// /api/complaints, managers respond and moderate under /api/complaints/manage.
// Multi-tenancy is enforced by filtering every query on the HostelId claim
// (same pattern as BillingController and MarketplaceController).
public class ComplaintsController : BaseController
{
    private static readonly HashSet<string> AllowedCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        "Maintenance", "Cleanliness", "Food", "Security", "Roommate", "Other"
    };

    private readonly AppDbContext _context;

    public ComplaintsController(AppDbContext context)
    {
        _context = context;
    }

    // ---------- Boarder ----------

    [HttpPost]
    [Authorize(Roles = "Boarder")]
    public async Task<IActionResult> Create([FromBody] CreateComplaintDto dto)
    {
        var hostelId = User.FindFirstValue("HostelId");
        var boarderId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(hostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);
        if (string.IsNullOrEmpty(boarderId))
            return ErrorResponse("User ID missing in token.", StatusCodes.Status401Unauthorized);

        if (string.IsNullOrWhiteSpace(dto.Title))
            return ErrorResponse("Title is required.");
        if (string.IsNullOrWhiteSpace(dto.Description))
            return ErrorResponse("Description is required.");
        if (dto.Title.Length > 150)
            return ErrorResponse("Title must be 150 characters or fewer.");
        if (dto.Description.Length > 2000)
            return ErrorResponse("Description must be 2000 characters or fewer.");
        if (string.IsNullOrWhiteSpace(dto.Category) || !AllowedCategories.Contains(dto.Category))
            return ErrorResponse("Invalid category.");

        var complaint = new Complaint
        {
            Title = dto.Title.Trim(),
            Description = dto.Description.Trim(),
            Category = dto.Category,
            Status = ComplaintStatus.Open,
            BoarderId = boarderId,
            HostelId = hostelId
        };

        _context.Complaints.Add(complaint);
        await _context.SaveChangesAsync();

        var created = await ProjectToDto(complaint.Id);
        return SuccessResponse("Complaint submitted successfully.", created);
    }

    [HttpGet("mine")]
    [Authorize(Roles = "Boarder")]
    public async Task<IActionResult> GetMine()
    {
        var hostelId = User.FindFirstValue("HostelId");
        var boarderId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(hostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var complaints = await Project(_context.Complaints
                .AsNoTracking()
                .Where(c => c.HostelId == hostelId && c.BoarderId == boarderId)
                .OrderByDescending(c => c.CreatedAt))
            .ToListAsync();

        return SuccessResponse("Complaints fetched successfully.", complaints);
    }

    // ---------- Manager ----------

    [HttpGet("manage")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> GetForHostel(
        [FromQuery] ComplaintStatus? status,
        [FromQuery] string? category)
    {
        var hostelId = User.FindFirstValue("HostelId");
        if (string.IsNullOrEmpty(hostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var query = _context.Complaints.AsNoTracking().Where(c => c.HostelId == hostelId);

        if (status.HasValue)
            query = query.Where(c => c.Status == status.Value);

        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(c => c.Category == category);

        var complaints = await Project(query.OrderByDescending(c => c.CreatedAt)).ToListAsync();

        return SuccessResponse("Hostel complaints fetched successfully.", complaints);
    }

    [HttpPut("manage/{complaintId}/respond")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> Respond(string complaintId, [FromBody] RespondComplaintDto dto)
    {
        var hostelId = User.FindFirstValue("HostelId");
        if (string.IsNullOrEmpty(hostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        if (string.IsNullOrWhiteSpace(dto.ManagerResponse))
            return ErrorResponse("Response text is required.");
        if (dto.ManagerResponse.Length > 2000)
            return ErrorResponse("Response must be 2000 characters or fewer.");

        var complaint = await _context.Complaints
            .FirstOrDefaultAsync(c => c.Id == complaintId && c.HostelId == hostelId);

        if (complaint == null)
            return ErrorResponse("Complaint not found.", StatusCodes.Status404NotFound);

        var firstResponse = string.IsNullOrEmpty(complaint.ManagerResponse);
        complaint.ManagerResponse = dto.ManagerResponse.Trim();
        if (firstResponse)
            complaint.RespondedAt = DateTime.UtcNow;

        if (dto.Status.HasValue)
            ApplyStatusChange(complaint, dto.Status.Value);

        await _context.SaveChangesAsync();

        var updated = await ProjectToDto(complaint.Id);
        return SuccessResponse("Response saved.", updated);
    }

    [HttpPut("manage/{complaintId}/status")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> UpdateStatus(string complaintId, [FromBody] UpdateComplaintStatusDto dto)
    {
        var hostelId = User.FindFirstValue("HostelId");
        if (string.IsNullOrEmpty(hostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var complaint = await _context.Complaints
            .FirstOrDefaultAsync(c => c.Id == complaintId && c.HostelId == hostelId);

        if (complaint == null)
            return ErrorResponse("Complaint not found.", StatusCodes.Status404NotFound);

        ApplyStatusChange(complaint, dto.Status);
        await _context.SaveChangesAsync();

        var updated = await ProjectToDto(complaint.Id);
        return SuccessResponse("Status updated.", updated);
    }

    [HttpDelete("manage/{complaintId}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> Delete(string complaintId)
    {
        var hostelId = User.FindFirstValue("HostelId");
        if (string.IsNullOrEmpty(hostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var complaint = await _context.Complaints
            .FirstOrDefaultAsync(c => c.Id == complaintId && c.HostelId == hostelId);

        if (complaint == null)
            return ErrorResponse("Complaint not found.", StatusCodes.Status404NotFound);

        _context.Complaints.Remove(complaint);
        await _context.SaveChangesAsync();

        return SuccessResponse("Complaint deleted.");
    }

    // ---------- Helpers ----------

    // Stamps ResolvedAt the first time a complaint transitions into a terminal state,
    // and clears it if the manager reopens. Allows any transition the manager picks.
    private static void ApplyStatusChange(Complaint complaint, ComplaintStatus next)
    {
        var wasTerminal = complaint.Status == ComplaintStatus.Resolved || complaint.Status == ComplaintStatus.Rejected;
        var isTerminal = next == ComplaintStatus.Resolved || next == ComplaintStatus.Rejected;

        complaint.Status = next;

        if (isTerminal && !wasTerminal)
            complaint.ResolvedAt = DateTime.UtcNow;
        else if (!isTerminal && wasTerminal)
            complaint.ResolvedAt = null;
    }

    private static IQueryable<ComplaintResponseDto> Project(IQueryable<Complaint> source)
    {
        return source.Select(c => new ComplaintResponseDto
        {
            Id = c.Id,
            Title = c.Title,
            Description = c.Description,
            Category = c.Category,
            Status = c.Status.ToString(),
            ManagerResponse = c.ManagerResponse,
            BoarderId = c.BoarderId,
            BoarderName = c.Boarder != null ? (c.Boarder.DisplayName ?? c.Boarder.UserName) : null,
            CreatedAt = c.CreatedAt,
            RespondedAt = c.RespondedAt,
            ResolvedAt = c.ResolvedAt
        });
    }

    private Task<ComplaintResponseDto?> ProjectToDto(string id)
    {
        return Project(_context.Complaints.AsNoTracking().Where(c => c.Id == id))
            .FirstOrDefaultAsync();
    }
}
