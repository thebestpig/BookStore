using BookStore.API.Data;
using BookStore.API.DTOs;
using BookStore.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookStore.API.Controllers;

[ApiController]
[Route("api/books")]
public class BooksController(AppDbContext db) : ControllerBase
{
    [HttpGet("genres")]
    public async Task<IActionResult> GetGenres()
    {
        var books = await db.Books.Select(b => b.Genres).ToListAsync();
        var genres = books.SelectMany(g => g).Distinct().OrderBy(g => g).ToList();
        return Ok(genres);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? genre)
    {
        var query = db.Books.Include(b => b.Reviews).AsQueryable();
        if (!string.IsNullOrEmpty(genre))
            query = query.Where(b => b.Genres.Contains(genre));

        var books = await query.OrderBy(b => b.Title).ToListAsync();
        return Ok(books.Select(ToDto));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var book = await db.Books.Include(b => b.Reviews).FirstOrDefaultAsync(b => b.Id == id);
        if (book == null) return NotFound(new { message = "Книга не найдена" });
        return Ok(ToDto(book));
    }

    [HttpPost, Authorize(Roles = "admin")]
    public async Task<IActionResult> Create(CreateBookRequest req)
    {
        var book = new Book
        {
            Title = req.Title, Author = req.Author, Year = req.Year,
            Genres = req.Genres, Description = req.Description,
            Price = req.Price, CoverUrl = req.CoverUrl, IsAvailable = req.IsAvailable
        };
        db.Books.Add(book);
        await db.SaveChangesAsync();
        return Ok(ToDto(book));
    }

    [HttpPut("{id}"), Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(int id, UpdateBookRequest req)
    {
        var book = await db.Books.FindAsync(id);
        if (book == null) return NotFound(new { message = "Книга не найдена" });

        if (req.Title != null) book.Title = req.Title;
        if (req.Author != null) book.Author = req.Author;
        if (req.Year != null) book.Year = req.Year.Value;
        if (req.Genres != null) book.Genres = req.Genres;
        if (req.Description != null) book.Description = req.Description;
        if (req.Price != null) book.Price = req.Price.Value;
        if (req.CoverUrl != null) book.CoverUrl = req.CoverUrl;
        if (req.IsAvailable != null) book.IsAvailable = req.IsAvailable.Value;

        await db.SaveChangesAsync();
        return Ok(ToDto(book));
    }

    [HttpPut("{id}/deactivate"), Authorize(Roles = "admin")]
    public async Task<IActionResult> Deactivate(int id)
    {
        var book = await db.Books.FindAsync(id);
        if (book == null) return NotFound(new { message = "Книга не найдена" });
        book.IsAvailable = false;
        await db.SaveChangesAsync();
        return Ok(ToDto(book));
    }

    [HttpDelete("{id}/force"), Authorize(Roles = "admin")]
    public async Task<IActionResult> ForceDelete(int id)
    {
        var book = await db.Books.FindAsync(id);
        if (book == null) return NotFound(new { message = "Книга не найдена" });

        var orderItems = await db.OrderItems.Where(i => i.BookId == id).ToListAsync();
        db.OrderItems.RemoveRange(orderItems);
        await db.SaveChangesAsync();

        var emptyOrders = await db.Orders.Where(o => !o.Items.Any()).ToListAsync();
        db.Orders.RemoveRange(emptyOrders);

        db.Books.Remove(book);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}"), Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var book = await db.Books.FindAsync(id);
        if (book == null) return NotFound(new { message = "Книга не найдена" });

        var hasOrders = await db.OrderItems.AnyAsync(i => i.BookId == id);
        if (hasOrders)
        {
            book.IsAvailable = false;
            await db.SaveChangesAsync();
            return Ok(new { message = "Книга снята с продажи (есть в истории заказов)" });
        }

        db.Books.Remove(book);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static BookDto ToDto(Book b) => new(
        b.Id, b.Title, b.Author, b.Year, b.Genres, b.Description,
        b.Price, b.CoverUrl, b.IsAvailable,
        b.Reviews.Count > 0 ? b.Reviews.Average(r => r.Rating) : 0,
        b.Reviews.Count);
}
