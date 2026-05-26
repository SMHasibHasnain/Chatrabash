using System;
using System.Dynamic;
using Microsoft.EntityFrameworkCore;
using Domain;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace Persistence;

public class AppDbContext(DbContextOptions options) : IdentityDbContext<User>(options)
{
    public required DbSet<Room> Rooms { get; set; } 
    public required DbSet<Hostel> Hostels { get; set; }
    public DbSet<MonthlyBill> MonthlyBills { get; set; }
    public DbSet<PaymentRecord> PaymentRecords { get; set; }
    public DbSet<Division> Divisions { get; set; }
    public DbSet<District> Districts { get; set; }
    public DbSet<Upazila> Upazilas { get; set; }
    public DbSet<SubscriptionPackage> SubscriptionPackages { get; set; }
    public DbSet<HostelPhoto> HostelPhotos { get; set; }
    public DbSet<ActivityLog> ActivityLogs { get; set; }
    public DbSet<HostelReview> HostelReviews { get; set; }
    public DbSet<ManagerPlatformPayment> ManagerPlatformPayments { get; set; }
    public DbSet<MarketplaceAd> MarketplaceAds { get; set; }
    public DbSet<Complaint> Complaints { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.Entity<HostelReview>()
            .HasIndex(r => new { r.UserId, r.HostelId })
            .IsUnique();

        builder.Entity<MarketplaceAd>(b =>
        {
            // Speeds up the two hot queries: tenant browse and moderation queue.
            b.HasIndex(a => new { a.HostelId, a.Status });

            // Restrict so deleting a hostel/boarder never silently cascades away
            // ads. Managers remove ads explicitly via the DeleteAd command, and
            // Restrict also avoids the multiple-cascade-path conflict between the
            // Hostel and Seller foreign keys.
            b.HasOne(a => a.Seller)
                .WithMany()
                .HasForeignKey(a => a.SellerId)
                .OnDelete(DeleteBehavior.Restrict);

            b.HasOne(a => a.Hostel)
                .WithMany()
                .HasForeignKey(a => a.HostelId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Complaint>(b =>
        {
            b.HasIndex(c => new { c.HostelId, c.Status });

            b.HasOne(c => c.Boarder)
                .WithMany()
                .HasForeignKey(c => c.BoarderId)
                .OnDelete(DeleteBehavior.Restrict);

            b.HasOne(c => c.Hostel)
                .WithMany()
                .HasForeignKey(c => c.HostelId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
