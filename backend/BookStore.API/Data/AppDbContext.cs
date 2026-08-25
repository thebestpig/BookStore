using BookStore.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BookStore.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Book> Books => Set<Book>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<ReviewReply> ReviewReplies => Set<ReviewReply>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<User>().HasIndex(u => u.Email).IsUnique();
        mb.Entity<User>().HasIndex(u => u.Username).IsUnique();

        mb.Entity<Review>()
            .HasOne(r => r.User).WithMany(u => u.Reviews).HasForeignKey(r => r.UserId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<Review>()
            .HasOne(r => r.Book).WithMany(b => b.Reviews).HasForeignKey(r => r.BookId).OnDelete(DeleteBehavior.Cascade);

        mb.Entity<ReviewReply>()
            .HasOne(r => r.Review).WithMany(rv => rv.Replies).HasForeignKey(r => r.ReviewId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<ReviewReply>()
            .HasOne(r => r.User).WithMany(u => u.Replies).HasForeignKey(r => r.UserId).OnDelete(DeleteBehavior.Cascade);

        mb.Entity<Order>()
            .HasOne(o => o.User).WithMany(u => u.Orders).HasForeignKey(o => o.UserId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<OrderItem>()
            .HasOne(i => i.Order).WithMany(o => o.Items).HasForeignKey(i => i.OrderId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<OrderItem>()
            .HasOne(i => i.Book).WithMany(b => b.OrderItems).HasForeignKey(i => i.BookId).OnDelete(DeleteBehavior.Restrict);

        mb.Entity<Book>().Property(b => b.Price).HasColumnType("numeric(10,2)");
        mb.Entity<Order>().Property(o => o.Total).HasColumnType("numeric(10,2)");
        mb.Entity<OrderItem>().Property(i => i.Price).HasColumnType("numeric(10,2)");
    }
}
