using SkincareShop.Domain.Common;

namespace SkincareShop.Domain.Entities;

public class Cart : BaseEntity
{
    public string UserId { get; set; } = string.Empty;
    public User User { get; set; } = null!;
    public ICollection<CartItem> Items { get; set; } = [];
}