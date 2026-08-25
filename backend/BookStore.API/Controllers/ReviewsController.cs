using BookStore.API.Data;
using BookStore.API.DTOs;
using BookStore.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BookStore.API.Controllers;

[ApiController]
[Route("api/reviews")]
public class ReviewsController(AppDbContext db) : ControllerBase
{
    [HttpGet("book/{bookId}")]
    public async Task<IActionResult> GetByBook(int bookId)
    {
        var reviews = await db.Reviews
            .Include(r => r.User)
            .Include(r => r.Replies).ThenInclude(rp => rp.User)
            .Where(r => r.BookId == bookId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        var userIds = reviews.Select(r => r.UserId).Distinct().ToList();
        var purchasedUserIds = await db.OrderItems
            .Include(i => i.Order)
            .Where(i => i.BookId == bookId
                && userIds.Contains(i.Order.UserId)
                && i.Order.Status != "cancelled")
            .Select(i => i.Order.UserId)
            .Distinct()
            .ToListAsync();

        return Ok(reviews.Select(r => ToDto(r, purchasedUserIds.Contains(r.UserId))));
    }

    [HttpGet("my"), Authorize]
    public async Task<IActionResult> GetMy()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var reviews = await db.Reviews
            .Include(r => r.User)
            .Include(r => r.Book)
            .Include(r => r.Replies).ThenInclude(rp => rp.User)
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        var bookIds = reviews.Select(r => r.BookId).Distinct().ToList();
        var purchasedBookIds = await db.OrderItems
            .Include(i => i.Order)
            .Where(i => bookIds.Contains(i.BookId)
                && i.Order.UserId == userId
                && i.Order.Status != "cancelled")
            .Select(i => i.BookId)
            .Distinct()
            .ToListAsync();

        return Ok(reviews.Select(r => new
        {
            review = ToDto(r, purchasedBookIds.Contains(r.BookId)),
            bookTitle = r.Book.Title,
            bookId = r.BookId,
        }));
    }

    [HttpPost, Authorize]
    public async Task<IActionResult> Create(CreateReviewRequest req)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await db.Users.FindAsync(userId);

        if (user == null || user.IsBanned) return Forbid();
        if (!user.CanReview) return BadRequest(new { message = "Вам запрещено оставлять отзывы" });

        var review = new Review
        {
            BookId = req.BookId, UserId = userId,
            Text = req.Text, Rating = Math.Clamp(req.Rating, 1, 5)
        };

        db.Reviews.Add(review);
        await db.SaveChangesAsync();
        await db.Entry(review).Reference(r => r.User).LoadAsync();

        var isPurchased = await db.OrderItems
            .Include(i => i.Order)
            .AnyAsync(i => i.BookId == req.BookId
                && i.Order.UserId == userId
                && i.Order.Status != "cancelled");

        return Ok(ToDto(review, isPurchased));
    }

    [HttpDelete("{id}"), Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var role = User.FindFirstValue(ClaimTypes.Role);
        var review = await db.Reviews.FindAsync(id);
        if (review == null) return NotFound(new { message = "Отзыв не найден" });
        if (review.UserId != userId && role != "admin") return Forbid();
        db.Reviews.Remove(review);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("replies"), Authorize]
    public async Task<IActionResult> CreateReply(CreateReplyRequest req)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await db.Users.FindAsync(userId);
        if (user == null || user.IsBanned) return Forbid();
        if (!user.CanReview) return BadRequest(new { message = "Вам запрещено оставлять комментарии" });

        var review = await db.Reviews.FindAsync(req.ReviewId);
        if (review == null) return NotFound(new { message = "Отзыв не найден" });

        var reply = new ReviewReply { ReviewId = req.ReviewId, UserId = userId, Text = req.Text };
        db.ReviewReplies.Add(reply);
        await db.SaveChangesAsync();
        await db.Entry(reply).Reference(r => r.User).LoadAsync();

        return Ok(new ReviewReplyDto(reply.Id, reply.ReviewId, reply.UserId, reply.User.Username, reply.Text, reply.CreatedAt));
    }

    [HttpDelete("replies/{id}"), Authorize]
    public async Task<IActionResult> DeleteReply(int id)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var role = User.FindFirstValue(ClaimTypes.Role);
        var reply = await db.ReviewReplies.FindAsync(id);
        if (reply == null) return NotFound(new { message = "Ответ не найден" });
        if (reply.UserId != userId && role != "admin") return Forbid();
        db.ReviewReplies.Remove(reply);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static ReviewReplyDto ToReplyDto(ReviewReply r) =>
        new(r.Id, r.ReviewId, r.UserId, r.User.Username, r.Text, r.CreatedAt);

    private static ReviewDto ToDto(Review r, bool isPurchased) => new(
        r.Id, r.BookId, r.UserId, r.User.Username,
        r.Text, r.Rating, r.CreatedAt, isPurchased,
        r.Replies.OrderBy(rp => rp.CreatedAt).Select(ToReplyDto).ToList());
}
