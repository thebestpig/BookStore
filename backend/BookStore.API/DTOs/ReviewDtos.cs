namespace BookStore.API.DTOs;

public record ReviewReplyDto(int Id, int ReviewId, int UserId, string Username, string Text, DateTime CreatedAt);
public record CreateReplyRequest(int ReviewId, string Text);

public record ReviewDto(
    int Id, int BookId, int UserId, string Username,
    string Text, int Rating, DateTime CreatedAt, bool IsPurchased,
    List<ReviewReplyDto> Replies);

public record CreateReviewRequest(int BookId, string Text, int Rating);
