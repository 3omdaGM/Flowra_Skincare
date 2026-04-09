using SkincareShop.Domain.Common;

namespace SkincareShop.Domain.Entities;

public class Review : BaseEntity
{
    public int ProductId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int Rating { get; set; }
    public string? Title { get; set; }
    public string? Body { get; set; }
    public bool IsVerifiedPurchase { get; set; } = false;
    public bool IsApproved { get; set; } = false;

    public Product Product { get; set; } = null!;
    public User User { get; set; } = null!;
}