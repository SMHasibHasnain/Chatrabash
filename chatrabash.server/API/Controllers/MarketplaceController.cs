using System.Security.Claims;
using Application.Core;
using Application.Marketplace.Commands;
using Application.Marketplace.Queries;
using Domain;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

// Hostel-wise marketplace. Boarder endpoints live under /api/marketplace/ads,
// manager (moderation) endpoints under /api/marketplace/manage/ads. Tenant
// isolation is enforced inside the MediatR handlers using the HostelId claim.
public class MarketplaceController : BaseController
{
    private string? HostelId => User.FindFirstValue("HostelId");
    private string? UserId => User.FindFirstValue(ClaimTypes.NameIdentifier);

    // ---------- Boarder ----------

    [HttpPost("ads")]
    [Authorize(Roles = "Boarder")]
    public async Task<IActionResult> CreateAd([FromBody] CreateAd.Command command)
    {
        if (string.IsNullOrEmpty(HostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        // Bind identity from the token, never from the body.
        command.SellerId = UserId!;
        command.HostelId = HostelId!;

        var result = await Mediator.Send(command);
        return Translate(result, "Ad submitted and is awaiting manager approval.");
    }

    [HttpGet("ads")]
    [Authorize(Roles = "Boarder")]
    public async Task<IActionResult> GetApprovedAds([FromQuery] string? category)
    {
        if (string.IsNullOrEmpty(HostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var ads = await Mediator.Send(new GetApprovedAds.Query
        {
            HostelId = HostelId!,
            Category = category
        });

        return SuccessResponse("Approved ads fetched successfully.", ads);
    }

    [HttpPut("ads/{adId}/sold")]
    [Authorize(Roles = "Boarder")]
    public async Task<IActionResult> MarkAsSold(string adId)
    {
        if (string.IsNullOrEmpty(HostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var result = await Mediator.Send(new MarkAsSold.Command
        {
            AdId = adId,
            SellerId = UserId!,
            HostelId = HostelId!
        });

        return Translate(result, "Ad marked as sold.");
    }

    // ---------- Manager ----------

    [HttpGet("manage/ads")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> GetHostelAds(
        [FromQuery] MarketplaceAdStatus? status,
        [FromQuery] string? category)
    {
        if (string.IsNullOrEmpty(HostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var ads = await Mediator.Send(new GetHostelAds.Query
        {
            HostelId = HostelId!,
            Status = status,
            Category = category
        });

        return SuccessResponse("Hostel ads fetched successfully.", ads);
    }

    [HttpPut("manage/ads/{adId}/approve")]
    [Authorize(Roles = "Manager")]
    public Task<IActionResult> ApproveAd(string adId) => Moderate(adId, approve: true, "Ad approved.");

    [HttpPut("manage/ads/{adId}/reject")]
    [Authorize(Roles = "Manager")]
    public Task<IActionResult> RejectAd(string adId) => Moderate(adId, approve: false, "Ad rejected.");

    [HttpDelete("manage/ads/{adId}")]
    [Authorize(Roles = "Manager")]
    public async Task<IActionResult> DeleteAd(string adId)
    {
        if (string.IsNullOrEmpty(HostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var result = await Mediator.Send(new DeleteAd.Command
        {
            AdId = adId,
            HostelId = HostelId!
        });

        if (!result.IsSuccess)
            return ErrorResponse(result.Error ?? "Request failed.", result.Code == 0 ? 400 : result.Code);

        return SuccessResponse("Ad deleted.");
    }

    // ---------- Helpers ----------

    private async Task<IActionResult> Moderate(string adId, bool approve, string successMessage)
    {
        if (string.IsNullOrEmpty(HostelId))
            return ErrorResponse("Hostel ID missing in token.", StatusCodes.Status401Unauthorized);

        var result = await Mediator.Send(new ModerateAd.Command
        {
            AdId = adId,
            Approve = approve,
            HostelId = HostelId!
        });

        return Translate(result, successMessage);
    }

    private IActionResult Translate<T>(Result<T> result, string successMessage)
    {
        if (!result.IsSuccess)
            return ErrorResponse(result.Error ?? "Request failed.", result.Code == 0 ? 400 : result.Code);

        return SuccessResponse(successMessage, result.Value);
    }
}
