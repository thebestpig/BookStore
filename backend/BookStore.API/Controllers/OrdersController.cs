using BookStore.API.Data;
using BookStore.API.DTOs;
using BookStore.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BookStore.API.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController(AppDbContext db) : ControllerBase
{
    [HttpGet("my")]
    public async Task<IActionResult> GetMy()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var orders = await db.Orders
            .Include(o => o.Items).ThenInclude(i => i.Book)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return Ok(orders.Select(ToDto));
    }

    [HttpPut("{id}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var order = await db.Orders.FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);
        if (order == null) return NotFound(new { message = "Заказ не найден" });
        if (order.Status == "cancelled") return BadRequest(new { message = "Заказ уже отменён" });
        if (order.Status == "delivered") return BadRequest(new { message = "Нельзя отменить доставленный заказ" });

        order.Status = "cancelled";
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateOrderRequest req)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        if (req.Items == null || req.Items.Count == 0)
            return BadRequest(new { message = "Корзина пуста" });

        var order = new Order { UserId = userId };
        foreach (var item in req.Items)
        {
            var book = await db.Books.FindAsync(item.BookId);
            if (book == null) continue;
            order.Items.Add(new OrderItem
            {
                BookId = item.BookId,
                Quantity = item.Quantity,
                Price = book.Price
            });
        }

        order.Total = order.Items.Sum(i => i.Price * i.Quantity);
        db.Orders.Add(order);
        await db.SaveChangesAsync();

        await db.Entry(order).Collection(o => o.Items).Query()
            .Include(i => i.Book).LoadAsync();

        return Ok(ToDto(order));
    }

    private static OrderDto ToDto(Order o) => new(
        o.Id, o.UserId,
        o.Items.Select(i => new OrderItemDto(
            i.BookId, i.Book.Title, i.Book.Author,
            i.Book.CoverUrl, i.Price, i.Quantity, i.Book.IsAvailable)).ToList(),
        o.Total, o.Status, o.CreatedAt);
}
