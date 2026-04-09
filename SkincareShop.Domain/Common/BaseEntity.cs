// SkincareShop.Domain/Common/BaseEntity.cs
namespace SkincareShop.Domain.Common;

/// <summary>
/// Every entity inherits this. Soft-delete + full audit trail out of the box.
/// CreatedBy/UpdatedBy store user IDs — resolved in AppDbContext via ICurrentUserService.
/// </summary>
public abstract class BaseEntity
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public string? UpdatedBy { get; set; }
    public bool IsDeleted { get; set; } = false;
    public DateTime? DeletedAt { get; set; }
}