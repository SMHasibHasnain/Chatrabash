using Domain;

namespace API.DTOs;

public class RespondComplaintDto
{
    public string ManagerResponse { get; set; } = string.Empty;
    // Optional — manager often responds and moves to InProgress (or directly Resolved) in one call.
    public ComplaintStatus? Status { get; set; }
}
