using BookStore.API.Data;
using BookStore.API.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookStore.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "admin")]
public class AdminController(AppDbContext db) : ControllerBase
{
    [HttpGet("users")]
    public async Task<IActionResult> GetUsers()
    {
        var users = await db.Users.OrderBy(u => u.CreatedAt).ToListAsync();
        return Ok(users.Select(u => new UserDto(
            u.Id, u.Username, u.Email, u.Role, u.IsBanned, u.CanReview, u.CreatedAt)));
    }

    [HttpPut("users/{id}/ban")]
    public async Task<IActionResult> BanUser(int id, BanRequest req)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "Пользователь не найден" });
        if (user.Role == "admin") return BadRequest(new { message = "Нельзя заблокировать администратора" });

        user.IsBanned = req.IsBanned;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("users/{id}/review-permission")]
    public async Task<IActionResult> SetReviewPermission(int id, ReviewPermissionRequest req)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "Пользователь не найден" });
        if (user.Role == "admin") return BadRequest(new { message = "Нельзя изменить права администратора" });

        user.CanReview = req.CanReview;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "Пользователь не найден" });
        if (user.Role == "admin") return BadRequest(new { message = "Нельзя удалить администратора" });

        db.Users.Remove(user);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
