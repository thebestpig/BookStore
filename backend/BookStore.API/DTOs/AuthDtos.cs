namespace BookStore.API.DTOs;

public record RegisterRequest(string Username, string Email, string Password);
public record LoginRequest(string Email, string Password);

public record AuthResponse(UserDto User, string Token);

public record UserDto(
    int Id, string Username, string Email,
    string Role, bool IsBanned, bool CanReview, DateTime CreatedAt);
