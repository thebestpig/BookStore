namespace BookStore.API.Models;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "user";
    public bool IsBanned { get; set; } = false;
    public bool CanReview { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Review> Reviews { get; set; } = [];
    public ICollection<Order> Orders { get; set; } = [];
    public ICollection<ReviewReply> Replies { get; set; } = [];
}
