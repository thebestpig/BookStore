namespace BookStore.API.Models;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public int Year { get; set; }
    public string[] Genres { get; set; } = [];
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string CoverUrl { get; set; } = string.Empty;
    public bool IsAvailable { get; set; } = true;

    public ICollection<Review> Reviews { get; set; } = [];
    public ICollection<OrderItem> OrderItems { get; set; } = [];
}
