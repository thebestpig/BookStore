namespace BookStore.API.DTOs;

public record BookDto(
    int Id, string Title, string Author, int Year,
    string[] Genres, string Description, decimal Price,
    string CoverUrl, bool IsAvailable,
    double Rating, int ReviewCount);

public record CreateBookRequest(
    string Title, string Author, int Year,
    string[] Genres, string Description, decimal Price,
    string CoverUrl, bool IsAvailable);

public record UpdateBookRequest(
    string? Title, string? Author, int? Year,
    string[]? Genres, string? Description, decimal? Price,
    string? CoverUrl, bool? IsAvailable);
