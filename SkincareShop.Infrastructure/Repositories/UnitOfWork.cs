using Microsoft.EntityFrameworkCore.Storage;
using SkincareShop.Application.Interfaces;
using SkincareShop.Domain.Entities;
using SkincareShop.Infrastructure.Data;

namespace SkincareShop.Infrastructure.Repositories;

public class UnitOfWork(AppDbContext context) : IUnitOfWork
{
    private IDbContextTransaction? _transaction;

    public IRepository<Product> Products { get; } = new Repository<Product>(context);
    public IRepository<ProductVariant> ProductVariants { get; } = new Repository<ProductVariant>(context);
    public IRepository<ProductImage> ProductImages { get; } = new Repository<ProductImage>(context);
    public IRepository<Category> Categories { get; } = new Repository<Category>(context);
    public IRepository<Order> Orders { get; } = new Repository<Order>(context);
    public IRepository<OrderItem> OrderItems { get; } = new Repository<OrderItem>(context);
    public IRepository<Cart> Carts { get; } = new Repository<Cart>(context);
    public IRepository<CartItem> CartItems { get; } = new Repository<CartItem>(context);
    public IRepository<Coupon> Coupons { get; } = new Repository<Coupon>(context);
    public IRepository<Review> Reviews { get; } = new Repository<Review>(context);
    public IRepository<Address> Addresses { get; } = new Repository<Address>(context);

    public Task<int> SaveChangesAsync(CancellationToken ct = default) =>
        context.SaveChangesAsync(ct);

    public async Task BeginTransactionAsync(CancellationToken ct = default) =>
        _transaction = await context.Database.BeginTransactionAsync(ct);

    public async Task CommitTransactionAsync(CancellationToken ct = default)
    {
        if (_transaction is not null)
            await _transaction.CommitAsync(ct);
    }

    public async Task RollbackTransactionAsync(CancellationToken ct = default)
    {
        if (_transaction is not null)
            await _transaction.RollbackAsync(ct);
    }

    public async ValueTask DisposeAsync()
    {
        if (_transaction is not null)
            await _transaction.DisposeAsync();
        await context.DisposeAsync();
    }
}